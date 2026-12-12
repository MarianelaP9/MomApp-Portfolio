import "server-only";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { allowed } from "@/lib/validation";
export type Membership = { group_id: string; user_id: string; display_name: string; role: "group_admin" | "member"; status: "active" | "revoked"; can_read_care: boolean; can_record_care: boolean; version: number };
export async function authenticated() {
  const client = await serverClient();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) redirect("/acceso");
  return { client, user: data.user };
}
export async function groupContext(groupId?: string, adminOnly = false) {
  const { client, user } = await authenticated();
  const { data, error } = await client.from("memberships").select("group_id,user_id,display_name,role,status,can_read_care,can_record_care,version").eq("user_id", user.id).eq("status", "active").order("group_id");
  if (error) throw new Error("No pudimos consultar tu acceso. Intenta nuevamente.");
  const memberships = (data ?? []) as Membership[];
  const membership = groupId ? memberships.find(m => m.group_id === groupId) : memberships[0];
  if (!membership || (adminOnly && !allowed(membership, "admin"))) redirect("/sin-acceso");
  const { data: group, error: groupError } = await client.from("care_groups").select("id,name,timezone").eq("id", membership.group_id).single();
  if (groupError || !group) redirect("/sin-acceso");
  return { client, user, membership, group };
}
