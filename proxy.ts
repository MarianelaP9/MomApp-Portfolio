import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { localConfig } from "@/lib/config";
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const config = localConfig();
  const client = createServerClient(config.serverUrl, config.publicKey, {
    cookieOptions: { name: "momapp-auth", sameSite: "lax", httpOnly: true, secure: false, path: "/" },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (updates) => {
        for (const { name, value } of updates) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of updates) response.cookies.set(name, value, options);
      },
    },
  });
  // Verify identity with Auth; never trust a cookie or user metadata as authorization.
  await client.auth.getUser();
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  return response;
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|api/health|.*\\.svg$).*)"] };
