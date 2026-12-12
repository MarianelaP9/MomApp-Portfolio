import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authenticated } from "@/lib/auth/context";
import { AuthPanel } from "@/components/auth-panel";
import { AuthForm } from "@/components/auth-form";
export default async function PasswordPage() {
  await authenticated();
  if ((await cookies()).get("momapp-password-flow")?.value !== "allowed") redirect("/acceso?error=enlace");
  return <AuthPanel title="Elige una nueva clave." description="Una clave personal protege el espacio de tu familia."><AuthForm mode="password" /></AuthPanel>;
}
