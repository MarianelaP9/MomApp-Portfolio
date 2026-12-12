import { AuthForm } from "@/components/auth-form";
import { AuthPanel } from "@/components/auth-panel";
export default function RecoverPage() { return <AuthPanel title="Recuperemos tu acceso." description="Escribe el correo de tu cuenta. Te ayudaremos a elegir una nueva clave."><AuthForm mode="recover" /></AuthPanel>; }
