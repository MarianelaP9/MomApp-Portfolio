"use client";
import { useActionState } from "react";
import type { FormState } from "@/features/auth/actions";
export function ActionForm({ action, children, label, secondary = false }: { action: (previous: FormState, form: FormData) => Promise<FormState>; children: React.ReactNode; label: string; secondary?: boolean }) {
  const [state, formAction, pending] = useActionState(action, {});
  return <form action={formAction} className="form-stack">{children}{state.error ? <p role="alert" className="notice error">{state.error}</p> : null}{state.success ? <p role="status" className="notice success">{state.success}</p> : null}<button className={`button ${secondary ? "secondary" : "primary"}`} disabled={pending}>{pending ? "Un momento…" : label}</button></form>;
}
