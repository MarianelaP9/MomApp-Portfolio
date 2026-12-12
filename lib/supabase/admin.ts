import "server-only";
import { createClient } from "@supabase/supabase-js";
import { localConfig } from "@/lib/config";
export function localAdminClient() {
  const config = localConfig();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Falta configuración local de invitaciones.");
  return createClient(config.serverUrl, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
