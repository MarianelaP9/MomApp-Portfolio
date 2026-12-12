import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { serverClient } from "@/lib/supabase/server";
import { localConfig } from "@/lib/config";
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const origin = localConfig().origin;
  if (token && token.length <= 256 && (type === "invite" || type === "recovery")) {
    const client = await serverClient();
    const { error } = await client.auth.verifyOtp({ token_hash: token, type });
    if (!error) {
      (await cookies()).set("momapp-password-flow", "allowed", { httpOnly: true, sameSite: "lax", secure: false, maxAge: 1800, path: "/" });
      return NextResponse.redirect(new URL("/acceso/nueva-clave", origin));
    }
  }
  return NextResponse.redirect(new URL("/acceso?error=enlace", origin));
}
