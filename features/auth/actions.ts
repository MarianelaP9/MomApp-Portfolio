"use server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { serverClient } from "@/lib/supabase/server";
import { authenticated } from "@/lib/auth/context";
import { localConfig } from "@/lib/config";
import { email, password } from "@/lib/validation";
export type FormState = { error?: string; success?: string };
export async function login(_previous: FormState, form: FormData): Promise<FormState> {
  let address: string; let secret: string;
  try { address = email(form.get("email")); secret = password(form.get("password")); }
  catch (error) { return { error: error instanceof Error ? error.message : "Revisa los datos." }; }
  try {
    const client = await serverClient();
    const { error } = await client.auth.signInWithPassword({ email: address, password: secret });
    if (error) return { error: "No pudimos ingresar. Revisa tu correo y clave, o recupera tu acceso." };
  } catch { return { error: "No pudimos conectar. Revisa que Supabase local esté iniciado e intenta nuevamente." }; }
  redirect("/");
}
export async function recover(_previous: FormState, form: FormData): Promise<FormState> {
  let address: string;
  try { address = email(form.get("email")); } catch (error) { return { error: error instanceof Error ? error.message : "Revisa el correo." }; }
  try {
    const client = await serverClient();
    const { error } = await client.auth.resetPasswordForEmail(address, { redirectTo: `${localConfig().origin}/auth/confirm` });
    if (error) return { error: "No pudimos solicitar el correo. Espera un momento e intenta nuevamente." };
  } catch { return { error: "No pudimos conectar con el servicio local. Intenta nuevamente." }; }
  return { success: "Si existe una cuenta con ese correo, encontrarás un enlace en el buzón local Mailpit. No se envió correo por Internet." };
}
export async function updatePassword(_previous: FormState, form: FormData): Promise<FormState> {
  const { client } = await authenticated();
  const jar = await cookies();
  if (jar.get("momapp-password-flow")?.value !== "allowed") return { error: "Abre primero un enlace válido de invitación o recuperación." };
  let secret: string;
  try { secret = password(form.get("password")); } catch (error) { return { error: error instanceof Error ? error.message : "Revisa tu clave." }; }
  if (secret !== form.get("confirmPassword")) return { error: "Las claves deben ser iguales." };
  const { error } = await client.auth.updateUser({ password: secret });
  if (error) return { error: "No pudimos cambiar la clave. Solicita un enlace nuevo e intenta otra vez." };
  jar.delete("momapp-password-flow");
  redirect("/invitaciones?clave=actualizada");
}
export async function logout() {
  const client = await serverClient();
  const { error } = await client.auth.signOut({ scope: "global" });
  if (error) redirect("/sesion?error=cierre");
  (await cookies()).delete("momapp-password-flow");
  redirect("/acceso?sesion=cerrada");
}
