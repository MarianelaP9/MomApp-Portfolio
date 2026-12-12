export function localConfig() {
  if (process.env.MOMAPP_LOCAL_ONLY !== "true") throw new Error("MomApp requiere configuración local explícita.");
  const publicUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const serverUrl = process.env.SUPABASE_SERVER_URL ?? publicUrl;
  const origin = process.env.APP_ORIGIN ?? "http://127.0.0.1:5300";
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
  for (const value of [publicUrl, origin]) {
    const url = new URL(value);
    if (url.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(url.hostname)) throw new Error("Solo se admite desarrollo local.");
  }
  const internal = new URL(serverUrl);
  if (internal.protocol !== "http:" || !["127.0.0.1", "localhost", "supabase_kong_momapp-portfolio"].includes(internal.hostname)) throw new Error("Servidor Supabase no local.");
  if (!publicKey) throw new Error("Falta la clave pública local.");
  return { publicUrl, serverUrl, origin, publicKey };
}
