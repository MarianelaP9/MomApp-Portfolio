import { authenticated } from "@/lib/auth/context";
import { AuthPanel } from "@/components/auth-panel";
import { logout } from "@/features/auth/actions";
import Link from "next/link";
export default async function SessionPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { user } = await authenticated();
  const { error } = await searchParams;
  return <AuthPanel title="Tu cuenta personal." description="Tu correo solo se muestra en tu propia cuenta."><p>{user.email}</p>{error ? <p role="alert" className="notice error">No pudimos confirmar el cierre. Revisa la conexión y vuelve a intentarlo.</p> : null}<form action={logout}><button className="button primary wide">Cerrar sesión en mis dispositivos</button></form><Link className="text-link block" href="/">Volver al inicio</Link></AuthPanel>;
}
