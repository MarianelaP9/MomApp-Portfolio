import Link from "next/link";
import { authenticated } from "@/lib/auth/context";
import { AuthPanel } from "@/components/auth-panel";
import { logout } from "@/features/auth/actions";
export default async function NoAccess() { await authenticated(); return <AuthPanel title="Este espacio es privado." description="No tienes una membresía activa para el grupo solicitado. Puedes revisar tus invitaciones o pedir ayuda a quien administra tu grupo."><Link className="button primary wide" href="/invitaciones">Revisar mis invitaciones</Link><Link className="text-link block" href="/">Volver a mi inicio</Link><form action={logout}><button className="text-button">Cerrar sesión</button></form></AuthPanel>; }
