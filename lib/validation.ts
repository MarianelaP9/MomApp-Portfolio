export function email(value: FormDataEntryValue | null): string {
  if (typeof value !== "string") throw new Error("Escribe un correo de demostración válido.");
  const normalized = value.trim().toLowerCase();
  if (normalized.length > 254 || !/^[^\s@]+@[^\s@]+\.test$/.test(normalized)) throw new Error("Usa un correo sintético terminado en .test.");
  return normalized;
}
export function uuid(value: FormDataEntryValue | null): string {
  if (typeof value !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) throw new Error("La solicitud no es válida. Vuelve a abrir la pantalla.");
  return value;
}
export function displayName(value: FormDataEntryValue | null): string {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 80 || Array.from(value).some(character => character.charCodeAt(0) < 32)) throw new Error("Escribe un nombre visible de 1 a 80 caracteres.");
  return value.trim();
}
export function password(value: FormDataEntryValue | null): string {
  if (typeof value !== "string" || value.length < 12 || value.length > 128 || !/[a-z]/.test(value) || !/[A-Z]/.test(value) || !/\d/.test(value)) throw new Error("Usa entre 12 y 128 caracteres, con mayúscula, minúscula y número.");
  return value;
}
export type Access = { role: string; status: string; can_read_care: boolean; can_record_care: boolean };
export function allowed(member: Access | undefined, operation: "admin" | "read" | "record"): boolean {
  if (!member || member.status !== "active") return false;
  if (operation === "admin") return member.role === "group_admin";
  if (operation === "read") return member.can_read_care;
  return member.can_read_care && member.can_record_care;
}
