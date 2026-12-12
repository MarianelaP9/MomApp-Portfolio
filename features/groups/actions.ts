"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authenticated, groupContext } from "@/lib/auth/context";
import { localAdminClient } from "@/lib/supabase/admin";
import { localConfig } from "@/lib/config";
import { displayName, email, uuid } from "@/lib/validation";
import type { FormState } from "@/features/auth/actions";
function inputError(error: unknown): FormState { return { error: error instanceof Error ? error.message : "Revisa los datos de la solicitud." }; }
function databaseError(code?: string): FormState {
  if (code === "40001") return { error: "La información cambió o el reintento tiene otro contenido. Recarga la pantalla y vuelve a revisar." };
  if (code === "23514") return { error: "El grupo necesita al menos un administrador activo. No se realizó el cambio." };
  return { error: "No se pudo realizar la operación. Revisa tu permiso, el estado actual y la conexión antes de reintentar." };
}
export async function inviteMember(_previous: FormState, form: FormData): Promise<FormState> {
  let groupId: string, address: string, name: string, requestId: string;
  try { groupId = uuid(form.get("group")); address = email(form.get("email")); name = displayName(form.get("displayName")); requestId = uuid(form.get("request")); } catch (error) { return inputError(error); }
  const { client } = await groupContext(groupId, true);
  const { data: invitationId, error } = await client.rpc("create_group_invitation", { p_group: groupId, p_email: address, p_display_name: name, p_request: requestId });
  if (error || !invitationId) return databaseError(error?.code);
  const { data: invitation, error: readError } = await client.from("group_invitations").select("id,delivery_state,email,status").eq("group_id", groupId).eq("id", invitationId).single();
  if (readError || !invitation || invitation.status !== "pending") return { error: "La invitación ya no está disponible. Actualiza la pantalla." };
  if (invitation.delivery_state === "pending") {
    try {
      const { error: mailError } = await localAdminClient().auth.admin.inviteUserByEmail(invitation.email, { redirectTo: `${localConfig().origin}/auth/confirm` });
      const existing = mailError && ["email_exists", "user_already_exists"].includes(mailError.code ?? "");
      if (mailError && !existing) return { error: "La invitación quedó registrada, pero el correo local no pudo confirmarse. Puedes reintentar; no se duplicará la membresía." };
      const { error: stateError } = await client.rpc("mark_invitation_delivery", { p_group: groupId, p_invitation: invitationId, p_state: existing ? "account_exists" : "sent" });
      if (stateError) return { error: "El correo se procesó, pero no pudimos confirmar su estado. Actualiza la pantalla antes de reintentar." };
    } catch { return { error: "La invitación quedó pendiente. Revisa Supabase local y vuelve a intentarlo." }; }
  }
  revalidatePath("/integrantes");
  return { success: "Invitación registrada. La persona debe aceptarla. Si es una cuenta nueva, el enlace está en Mailpit; si ya tiene cuenta, verá la invitación al ingresar." };
}
export async function revokeMember(_previous: FormState, form: FormData): Promise<FormState> {
  let groupId: string, userId: string, requestId: string;
  const version = Number(form.get("version"));
  try { groupId = uuid(form.get("group")); userId = uuid(form.get("user")); requestId = uuid(form.get("request")); if (!Number.isSafeInteger(version) || version < 1) throw new Error("Actualiza la pantalla antes de cambiar el acceso."); if (form.get("confirm") !== "yes") throw new Error("Confirma que deseas revocar este acceso."); } catch (error) { return inputError(error); }
  const { client } = await groupContext(groupId, true);
  const { error } = await client.rpc("revoke_group_member", { p_group: groupId, p_user: userId, p_version: version, p_request: requestId });
  if (error) return databaseError(error.code);
  revalidatePath("/integrantes");
  return { success: "Acceso revocado para este grupo. Los otros grupos de la cuenta mantienen sus propios permisos." };
}
export async function cancelInvitation(_previous: FormState, form: FormData): Promise<FormState> {
  let groupId: string, invitationId: string, requestId: string;
  try { groupId = uuid(form.get("group")); invitationId = uuid(form.get("invitation")); requestId = uuid(form.get("request")); if (form.get("confirm") !== "yes") throw new Error("Confirma la cancelación de esta invitación."); } catch (error) { return inputError(error); }
  const { client } = await groupContext(groupId, true);
  const { error } = await client.rpc("cancel_group_invitation", { p_group: groupId, p_invitation: invitationId, p_request: requestId });
  if (error) return databaseError(error.code);
  revalidatePath("/integrantes");
  return { success: "Invitación cancelada. Ya no permite incorporarse al grupo." };
}
export async function acceptInvitation(_previous: FormState, form: FormData): Promise<FormState> {
  let invitationId: string, requestId: string;
  try { invitationId = uuid(form.get("invitation")); requestId = uuid(form.get("request")); if (form.get("confirm") !== "yes") throw new Error("Confirma que deseas unirte a este grupo familiar."); } catch (error) { return inputError(error); }
  const { client } = await authenticated();
  const { data: groupId, error } = await client.rpc("accept_group_invitation", { p_invitation: invitationId, p_request: requestId });
  if (error || !groupId) return databaseError(error?.code);
  revalidatePath("/");
  redirect(`/?grupo=${encodeURIComponent(groupId)}`);
}
