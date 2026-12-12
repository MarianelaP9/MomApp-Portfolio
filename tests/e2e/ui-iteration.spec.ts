import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

const demo = JSON.parse(readFileSync(".env.demo", "utf8"));
const sizes = [{ value: "normal", scale: 1 }, { value: "large", scale: 1.125 }, { value: "extra-large", scale: 1.25 }];
async function login(page: Page, account = "caregiver") {
  await page.goto("/acceso");
  await page.getByLabel("Correo electrónico").fill(demo.users[account].email);
  await page.getByLabel("Clave", { exact: true }).fill(demo.users[account].password);
  await page.getByRole("button", { name: "Ingresar a mi familia" }).click();
  await expect(page.getByRole("heading", { name: "Tu día en familia", exact: true })).toBeVisible();
}
async function noOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({ width: window.innerWidth, scroll: document.documentElement.scrollWidth }));
  expect(metrics.scroll).toBeLessThanOrEqual(metrics.width);
}
async function accessible(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(result.violations.map(violation => ({ id: violation.id, impact: violation.impact, targets: violation.nodes.map(node => node.target) }))).toEqual([]);
}

for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test(`dashboard a ${width}px con tres tamaños de texto`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
    await login(page);
    for (const size of sizes) {
      await page.getByRole("combobox", { name: "Tamaño de texto" }).selectOption(size.value);
      await expect(page.locator("html")).toHaveAttribute("data-text-size", size.value);
      expect(await page.locator("body").evaluate(element => parseFloat(getComputedStyle(element).fontSize))).toBeCloseTo(18 * size.scale, 1);
      await noOverflow(page);
      expect(await page.locator(".page-content").evaluate(element => parseFloat(getComputedStyle(element).paddingLeft))).toBe(width < 768 ? 16 : 24);
      for (const button of await page.getByRole("button").all()) {
        if (!await button.isVisible()) continue;
        expect((await button.boundingBox())?.height).toBeGreaterThanOrEqual(48);
      }
      await expect(page.getByRole("heading", { name: "Medicamentos", exact: true })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Alimentación", exact: true })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Higiene", exact: true })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Horas médicas", exact: true })).toBeVisible();
      if (size.value !== "large") await accessible(page);
      if (size.value === "normal" && [390, 1440].includes(width)) {
        await page.screenshot({ path: `docs/capturas/etapa-01-ui/despues-${width === 390 ? "movil" : "escritorio"}.png`, fullPage: false, scale: "css" });
      }
      if (width >= 768) {
        await page.getByRole("button", { name: "Contraer menú", exact: true }).click();
        await expect.poll(async () => (await page.locator(".sidebar").boundingBox())?.width).toBe(72);
        await noOverflow(page);
        await page.getByRole("button", { name: "Expandir menú", exact: true }).click();
        await expect.poll(async () => (await page.locator(".sidebar").boundingBox())?.width).toBe(240);
      } else {
        await expect(page.getByRole("navigation", { name: "Navegación móvil", exact: true })).toBeVisible();
      }
    }
  });
}

test("menú contraíble, tooltips y preferencias persisten al recargar y navegar", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await login(page);
  const initialWidth = (await page.locator(".app-content").boundingBox())!.width;
  await page.getByRole("button", { name: "Contraer menú", exact: true }).click();
  await expect.poll(async () => (await page.locator(".sidebar").boundingBox())?.width).toBe(72);
  expect((await page.locator(".app-content").boundingBox())!.width).toBe(initialWidth + 168);
  const navigation = page.getByRole("navigation", { name: "Navegación principal", exact: true });
  await navigation.getByRole("link", { name: "Integrantes", exact: true }).focus();
  await expect(page.getByRole("tooltip", { name: "Integrantes", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await navigation.getByRole("link", { name: "Inicio", exact: true }).hover();
  await expect(page.getByRole("tooltip", { name: "Inicio", exact: true })).toBeVisible();
  await page.getByRole("tooltip", { name: "Inicio", exact: true }).hover();
  await expect(page.getByRole("tooltip", { name: "Inicio", exact: true })).toBeVisible();
  await page.screenshot({ path: "docs/capturas/etapa-01-ui/despues-escritorio-contraido.png", fullPage: false, scale: "css" });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page.getByRole("heading", { name: "Tu día en familia", exact: true }).click();
  await page.getByRole("combobox", { name: "Tamaño de texto" }).selectOption("extra-large");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "extra-large");
  await expect(page.getByRole("button", { name: "Expandir menú", exact: true })).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("momapp.ui.v1") ?? "null"));
  expect(saved).toEqual({ version: 1, collapsed: true, textSize: "extra-large" });
  await navigation.getByRole("link", { name: "Integrantes", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Tu grupo familiar." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Expandir menú", exact: true })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Tamaño de texto" })).toHaveValue("extra-large");
});

test("menú móvil desliza, retiene foco y cierra con Escape, enlace y fondo", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page);
  const opener = page.getByRole("button", { name: "Menú", exact: true });
  const drawer = page.getByRole("dialog", { name: "Menú de MomApp", exact: true });
  await opener.click();
  await expect(drawer).toBeVisible();
  await expect.poll(async () => (await drawer.boundingBox())?.x).toBe(0);
  await expect(drawer.getByRole("button", { name: "Cerrar menú", exact: true })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  expect(await drawer.evaluate(element => element.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Tab");
  expect(await drawer.evaluate(element => element.contains(document.activeElement))).toBe(true);
  await accessible(page);
  await page.screenshot({ path: "docs/capturas/etapa-01-ui/despues-movil-menu.png", fullPage: false, scale: "css" });
  await page.keyboard.press("Escape");
  await expect(drawer).not.toBeVisible();
  await expect(opener).toBeFocused();
  await opener.click();
  await drawer.getByRole("link", { name: "Inicio", exact: true }).click();
  await expect(drawer).not.toBeVisible();
  await opener.click();
  await page.mouse.click(385, 300);
  await expect(drawer).not.toBeVisible();
  await opener.click();
  await page.setViewportSize({ width: 1024, height: 1000 });
  await expect(drawer).not.toBeVisible();
});

test("sin lectura autorizada no aparecen persona, tarjetas ni registros de cuidado", async ({ page }) => {
  await login(page, "admin");
  await expect(page.getByText("La consulta de información de cuidado no está habilitada para tu acceso.")).toBeVisible();
  for (const title of ["Medicamentos", "Alimentación", "Higiene", "Horas médicas", "Persona de ejemplo A"]) await expect(page.getByText(title, { exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Registrar", exact: true })).toHaveCount(0);
  await expect(page.locator(".feed-list")).toHaveCount(0);
});

test("almacenamiento bloqueado no impide usar la interfaz", async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(Storage.prototype, "getItem", { value() { throw new Error("Storage blocked"); } }); Object.defineProperty(Storage.prototype, "setItem", { value() { throw new Error("Storage blocked"); } }); });
  await login(page);
  await page.getByRole("combobox", { name: "Tamaño de texto" }).selectOption("large");
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "large");
  await page.getByRole("button", { name: "Contraer menú", exact: true }).click();
  await expect(page.getByRole("button", { name: "Expandir menú", exact: true })).toBeVisible();
});

for (const width of [320, 390]) test(`texto al 200 por ciento a ${width}px sin desplazamiento horizontal`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  await login(page);
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  await noOverflow(page);
  await expect(page.getByRole("button", { name: "Menú", exact: true })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Tamaño de texto" })).toBeVisible();
  await accessible(page);
});
