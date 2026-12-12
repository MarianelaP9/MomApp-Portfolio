import { randomUUID } from "node:crypto";
import Link from "next/link";
import { authenticated } from "@/lib/auth/context";
import { AuthPanel } from "@/components/auth-panel";
import { ActionForm } from "@/components/action-form";
import { acceptInvitation } from "@/features/groups/actions";
import { logout } from "@/features/auth/actions";
export default async function InvitationsPage({ searchParams }: { searchParams: Promise<{ clave?: string }> }) {
  const { client } = await authenticated();
  const { data, error } = await client.rpc("pending_group_invitations");
  if (error) throw new Error("No pudimos consultar las invitaciones.");
  const invitations = (data ?? []) as { id: string; group_name: string; expires_at: string }[];
  const { clave } = await searchParams;
  return <AuthPanel title="Tus invitaciones." description="Tú eliges si quieres incorporarte a un grupo familiar.">{clave === "actualizada" ? <p className="notice success" role="status">Tu nueva clave quedó guardada.</p> : null}{invitations.length ? invitations.map(invitation => <section key={invitation.id} className="invitation-card"><h3>{invitation.group_name}</h3><p>Podrás ver los nombres necesarios para coordinar. Los permisos de información de cuidado son independientes.</p><ActionForm action={acceptInvitation} label="Aceptar y unirme"><input name="invitation" type="hidden" value={invitation.id} /><input name="request" type="hidden" value={randomUUID()} /><label className="check-label"><input type="checkbox" name="confirm" value="yes" required />Quiero incorporarme a este grupo familiar.</label></ActionForm></section>) : <p className="notice">No tienes invitaciones pendientes. Si esperabas una, consulta a quien administra tu grupo.</p>}<Link className="button secondary wide" href="/">Ir a mi inicio</Link><form action={logout}><button className="text-button">Cerrar sesión</button></form></AuthPanel>;
}
