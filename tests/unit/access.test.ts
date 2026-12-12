import { describe, expect, it } from "vitest";
import { allowed, displayName, email, password, uuid } from "../../lib/validation";
import { localConfig } from "../../lib/config";
describe("permisos independientes", () => {
  const admin = { role: "group_admin", status: "active", can_read_care: false, can_record_care: false };
  it("administrar no concede lectura ni registro de cuidado", () => { expect(allowed(admin,"admin")).toBe(true); expect(allowed(admin,"read")).toBe(false); expect(allowed(admin,"record")).toBe(false); });
  it("consulta no concede registro ni administración", () => { const reader={...admin,role:"member",can_read_care:true}; expect(allowed(reader,"read")).toBe(true); expect(allowed(reader,"record")).toBe(false); expect(allowed(reader,"admin")).toBe(false); });
  it("revocación bloquea todas las capacidades", () => { for(const op of ["read","record","admin"] as const) expect(allowed({...admin,status:"revoked",can_read_care:true,can_record_care:true},op)).toBe(false); });
  it("ausencia de membresía deniega", () => expect(allowed(undefined,"read")).toBe(false));
});
describe("entradas no confiables", () => {
  it("rechaza correos reales o mal formados", () => { for(const value of ["real@example.com","a@b.test\nother@example.com",null,"a@@b.test"]) expect(()=>email(value)).toThrow(); expect(email(" Uno@Momapp.test ")).toBe("uno@momapp.test"); });
  it("rechaza IDs manipulados", () => { expect(()=>uuid("../otro-grupo")).toThrow(); expect(()=>uuid(null)).toThrow(); expect(uuid("10000000-0000-4000-8000-000000000001")).toContain("10000000"); });
  it("limita nombres y claves", () => { expect(()=>displayName("x".repeat(81))).toThrow(); expect(()=>displayName("\n")).toThrow(); expect(()=>password("pequeña")).toThrow(); expect(password("SinteticaA12345")).toBe("SinteticaA12345"); });
});
describe("configuración local obligatoria", () => {
  it("no admite Supabase remoto aunque tenga una clave", () => {
    const original={...process.env};
    try { process.env.MOMAPP_LOCAL_ONLY="true"; process.env.NEXT_PUBLIC_SUPABASE_URL="https://not-allowed.supabase.co"; process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="placeholder"; expect(()=>localConfig()).toThrow(); }
    finally { process.env=original; }
  });
});
