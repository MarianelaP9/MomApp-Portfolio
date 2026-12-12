import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { AuthPanel } from "@/components/auth-panel";
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; sesion?: string }> }) {
  const params = await searchParams;
  return <AuthPanel title="Bienvenida, bienvenido." description="Ingresa para encontrarte con tu grupo familiar.">{params.error ? <p role="alert" className="notice error">El enlace no es válido o ya venció. Solicita uno nuevo.</p> : null}{params.sesion === "cerrada" ? <p role="status" className="notice success">Cerraste tu sesión.</p> : null}<AuthForm mode="login" /><Link className="text-link recover-link" href="/acceso/recuperar">Necesito recuperar mi acceso</Link></AuthPanel>;
}
