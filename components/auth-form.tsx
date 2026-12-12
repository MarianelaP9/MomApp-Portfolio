"use client";
import { useActionState } from "react";
import { login, recover, updatePassword } from "@/features/auth/actions";
export function AuthForm({ mode }: { mode: "login" | "recover" | "password" }) {
  const action = mode === "login" ? login : mode === "recover" ? recover : updatePassword;
  const [state, formAction, pending] = useActionState(action, {});
  return <form action={formAction} className="form-stack">
    {mode !== "password" ? <label>Correo electrónico<input name="email" type="email" required autoComplete="email" placeholder="tu.correo@momapp.test" maxLength={254} /></label> : null}
    {mode !== "recover" ? <label>{mode === "password" ? "Nueva clave" : "Clave"}<input name="password" type="password" required autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={12} maxLength={128} aria-describedby="password-help" /></label> : null}
    {mode === "password" ? <label>Repite la nueva clave<input name="confirmPassword" type="password" required autoComplete="new-password" minLength={12} maxLength={128} /></label> : null}
    {mode !== "recover" ? <p className="field-help" id="password-help">Al menos 12 caracteres, con mayúscula, minúscula y número.</p> : null}
    {state.error ? <p className="notice error" role="alert">{state.error}</p> : null}
    {state.success ? <p className="notice success" role="status">{state.success}</p> : null}
    <button className="button primary wide" disabled={pending}>{pending ? "Un momento…" : mode === "login" ? "Ingresar a mi familia" : mode === "recover" ? "Solicitar enlace de acceso" : "Guardar mi nueva clave"}</button>
  </form>;
}
