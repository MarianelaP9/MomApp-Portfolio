import type { Metadata } from "next";
import { UiPreferences } from "@/components/ui-preferences";
import "./globals.css";

export const metadata: Metadata = { title: "MomApp · Cuidar juntos", description: "Un espacio privado para coordinar el cuidado familiar.", robots: { index: false, follow: false } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es-CL"><body><UiPreferences /><a href="#contenido" className="skip-link">Saltar al contenido</a>{children}</body></html>;
}
