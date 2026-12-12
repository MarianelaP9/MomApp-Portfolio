import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { localConfig } from "@/lib/config";
export async function serverClient() {
  const jar = await cookies();
  const config = localConfig();
  return createServerClient(config.serverUrl, config.publicKey, {
    cookieOptions: { name: "momapp-auth", sameSite: "lax", httpOnly: true, secure: false, path: "/" },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (updates) => {
        try { for (const { name, value, options } of updates) jar.set(name, value, options); }
        catch { /* Server Components are read-only; proxy refreshes the session. */ }
      },
    },
  });
}
