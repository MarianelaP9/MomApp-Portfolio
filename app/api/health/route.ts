import { localConfig } from "@/lib/config";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const { serverUrl } = localConfig();
    const response = await fetch(`${serverUrl}/auth/v1/health`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    if (!response.ok) throw new Error("Dependency unavailable");
    return Response.json({ status: "ok", environment: "local" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
