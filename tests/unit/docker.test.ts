import { describe, expect, it } from "vitest";
// @ts-expect-error Host tooling is deliberately a standalone Node module.
import { restrictBindings } from "../../scripts/docker-loopback.mjs";
describe("publicación de servicios locales", () => {
  it("restringe todas las interfaces antes de crear contenedores", () => {
    const config={Labels:{"com.supabase.cli.project":"momapp-portfolio"},HostConfig:{PortBindings:{"8000/tcp":[{HostIp:"",HostPort:"55321"}],"3000/tcp":[{HostIp:"::",HostPort:"55323"}]}}};
    const result=restrictBindings(config,"supabase_kong_momapp-portfolio");
    for(const bindings of Object.values(result.HostConfig.PortBindings) as {HostIp:string}[][]) for(const binding of bindings) expect(binding.HostIp).toBe("127.0.0.1");
  });
  it("rechaza intervenir en otros proyectos", () => {
    expect(()=>restrictBindings({Labels:{"com.supabase.cli.project":"other"}},"supabase_db_other")).toThrow();
    expect(()=>restrictBindings({Labels:{"com.supabase.cli.project":"momapp-portfolio"}},"unrelated_database")).toThrow();
  });
});
