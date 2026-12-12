import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
const demo = JSON.parse(readFileSync(".env.demo", "utf8"));
async function login(page: Page, account = "caregiver") {
  await page.goto("/acceso");
  await page.getByLabel("Correo electrónico").fill(demo.users[account].email);
  await page.getByLabel("Clave", { exact: true }).fill(demo.users[account].password);
  await page.getByRole("button", { name: "Ingresar a mi familia" }).click();
  await expect(page.getByRole("heading", { name: "Tu día en familia" })).toBeVisible();
}
test("acceso privado, feed y navegación responsive", async ({ page }, testInfo) => {
  await page.goto("/"); await expect(page).toHaveURL(/\/acceso$/);
  await login(page);
  await expect(page.getByText("Estás en una demostración")).toBeVisible();
  await expect(page.getByText("Persona de ejemplo A", { exact: true })).toBeVisible();
  await expect(page.getByText("Persona de ejemplo B", { exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: `test-results/inicio-${testInfo.project.name}.png`, fullPage: testInfo.project.name !== "mobile", scale: "css" });
  await page.getByRole("button", { name: "Cuidados", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByRole("button", { name: "Registrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Entendido" }).click();
  await page.getByRole("button", { name: "Todo", exact: true }).click();
  await page.goto(`/integrantes?grupo=${demo.groups.a}`);
  await expect(page.getByRole("heading", { name: "Tu grupo familiar." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Invitar a una persona" })).toHaveCount(0);
  await page.goto(`/?grupo=${demo.groups.b}`); await expect(page).toHaveURL(/sin-acceso/);
  await page.goto("/sesion"); await page.getByRole("button", { name: "Cerrar sesión en mis dispositivos" }).click();
  await expect(page).toHaveURL(/acceso\?sesion=cerrada/);
  await page.goto("/"); await expect(page).toHaveURL(/\/acceso$/);
});
test("administración sin lectura clínica e invitación local confirmada", async ({ page }) => {
  await login(page, "admin");
  await expect(page.getByText("Persona de ejemplo A", { exact: true })).toHaveCount(0);
  await expect(page.getByText("La consulta de información de cuidado no está habilitada para tu acceso.")).toBeVisible();
  await page.goto(`/integrantes?grupo=${demo.groups.a}`);
  await page.getByLabel("Nombre visible", { exact: true }).fill("Integrante de prueba visual");
  await page.getByLabel("Correo de demostración").fill(`visual-${randomUUID()}@momapp.test`);
  await page.getByRole("button", { name: "Enviar invitación local" }).click();
  await expect(page.getByRole("status")).toContainText("Invitación registrada");
  const pending = page.getByRole("heading", { name: "Invitaciones pendientes" }).locator("..");
  const row = pending.getByRole("listitem").filter({ hasText: "Integrante de prueba visual" }).first();
  await row.getByRole("checkbox").check();
  await row.getByRole("button", { name: "Cancelar invitación" }).click();
  await expect(row).toHaveCount(0);
});
test("recuperación de acceso no revela existencia de cuenta", async ({ page }) => {
  await page.goto("/acceso/recuperar");
  await page.getByLabel("Correo electrónico").fill(`unknown-${randomUUID()}@momapp.test`);
  await page.getByRole("button", { name: "Solicitar enlace de acceso" }).click();
  await expect(page.getByRole("status")).toContainText("Si existe una cuenta");
  await page.goto("/auth/confirm?token_hash=invalid&type=recovery");
  await expect(page.getByRole("alert").filter({ hasText: "El enlace no es válido" })).toContainText("El enlace no es válido");
});

async function localEmailLink(address: string, type: "invite" | "recovery") {
  let link: string | undefined;
  await expect.poll(async () => {
    const response = await fetch("http://127.0.0.1:55324/api/v1/messages");
    const result = await response.json();
    for (const message of result.messages ?? []) {
      if (!(message.To ?? []).some((to: { Address: string }) => to.Address === address)) continue;
      const detail = await (await fetch(`http://127.0.0.1:55324/api/v1/message/${message.ID}`)).json();
      const candidate = (detail.HTML as string).match(/href="([^"]+)"/)?.[1]?.replaceAll("&amp;", "&");
      if (candidate && new URL(candidate).searchParams.get("type") === type) { link = candidate; return true; }
    }
    return false;
  }, { timeout: 20000 }).toBe(true);
  if (!link || new URL(link).origin !== "http://127.0.0.1:5300") throw new Error("No se obtuvo un enlace local válido.");
  return link;
}

test("invitación, aceptación humana, recuperación y revocación completas", async ({ page, browser }) => {
  test.setTimeout(120000);
  const address = `lifecycle-${randomUUID()}@momapp.test`;
  const name = `Cuenta ${randomUUID().slice(0, 8)}`;
  await login(page, "admin");
  await page.goto(`/integrantes?grupo=${demo.groups.a}`);
  await page.getByLabel("Nombre visible", { exact: true }).fill(name);
  await page.getByLabel("Correo de demostración").fill(address);
  await page.getByRole("button", { name: "Enviar invitación local" }).click();
  await expect(page.getByRole("status")).toContainText("Invitación registrada");
  const context = await browser.newContext();
  const invited = await context.newPage();
  await invited.goto(await localEmailLink(address, "invite"));
  await expect(invited.getByRole("heading", { name: "Elige una nueva clave." })).toBeVisible();
  const firstPassword = `SyntheticA1${randomUUID()}`;
  await invited.getByLabel("Nueva clave", { exact: true }).fill(firstPassword);
  await invited.getByLabel("Repite la nueva clave").fill(firstPassword);
  await invited.getByRole("button", { name: "Guardar mi nueva clave" }).click();
  await expect(invited.getByRole("heading", { name: "Tus invitaciones." })).toBeVisible();
  await invited.getByRole("checkbox").check();
  await invited.getByRole("button", { name: "Aceptar y unirme" }).click();
  await expect(invited.getByRole("heading", { name: "Tu día en familia" })).toBeVisible();
  await expect(invited.getByText("Persona de ejemplo A", { exact: true })).toHaveCount(0);
  await invited.goto("/sesion");
  await invited.getByRole("button", { name: "Cerrar sesión en mis dispositivos" }).click();
  await invited.goto("/acceso/recuperar");
  await invited.getByLabel("Correo electrónico").fill(address);
  await invited.getByRole("button", { name: "Solicitar enlace de acceso" }).click();
  await expect(invited.getByRole("status")).toContainText("Si existe una cuenta");
  await invited.goto(await localEmailLink(address, "recovery"));
  const secondPassword = `RecoveryA1${randomUUID()}`;
  await invited.getByLabel("Nueva clave", { exact: true }).fill(secondPassword);
  await invited.getByLabel("Repite la nueva clave").fill(secondPassword);
  await invited.getByRole("button", { name: "Guardar mi nueva clave" }).click();
  await expect(invited.getByRole("heading", { name: "Tus invitaciones." })).toBeVisible();
  await page.reload();
  const member = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name, exact: true }) });
  await member.getByText("Revisar revocación de acceso").click();
  await member.getByRole("checkbox").check();
  await member.getByRole("button", { name: "Revocar acceso al grupo" }).click();
  await expect(member).toContainText("Acceso revocado");
  await invited.goto("/"); await expect(invited).toHaveURL(/sin-acceso/);
  await context.close();
});

test("accesibilidad de acceso, inicio e integrantes y ancho mínimo", async ({ page }) => {
  await page.goto("/acceso");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeFocused();
  for (const phase of ["acceso", "inicio", "integrantes"]) {
    if (phase === "inicio") await login(page);
    if (phase === "integrantes") await page.goto(`/integrantes?grupo=${demo.groups.a}`);
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(result.violations.map(violation => ({ id: violation.id, impact: violation.impact, elements: violation.nodes.map(node => node.target) })), phase).toEqual([]);
  }
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  for (const button of await page.getByRole("button").all()) {
    if (!await button.isVisible()) continue;
    const bounds = await button.boundingBox();
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
  }
});
