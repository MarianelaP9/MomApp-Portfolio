import { groupContext } from "@/lib/auth/context";
import { Shell } from "@/components/shell";
import { Icon } from "@/components/icons";
import { DemoFeed, RegistrationButton } from "@/features/dashboard/demo-feed";
import { CarePreview, UpcomingPreview } from "@/features/dashboard/care-preview";
import { allowed } from "@/lib/validation";

export const dynamic = "force-dynamic";
export default async function Home({ searchParams }: { searchParams: Promise<{ grupo?: string }> }) {
  const { grupo } = await searchParams;
  const { client, membership, group } = await groupContext(grupo);
  const { data: recipients, error } = await client.from("recipients").select("id,display_name").eq("group_id", group.id);
  if (error) throw new Error("No pudimos actualizar la información. Intenta nuevamente.");
  const canRead = allowed(membership, "read");
  const today = new Date();
  const dateLabel = new Intl.DateTimeFormat("es-CL", { timeZone: "America/Santiago", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(today);
  return <Shell group={group} name={membership.display_name}>
    <header className="dashboard-heading"><div><p className="today-date"><Icon name="calendar" size={20} /><time dateTime={today.toISOString()}>{dateLabel}</time></p><h1>Tu día en familia</h1><p className="welcome-note"><Icon name="leaf" size={20} />Cuidar juntos, con claridad.</p></div><span className="pill">Demostración</span></header>
    {canRead ? <>
      <section className="person-card" aria-labelledby="person-title"><span className="person-icon"><Icon name="heart" size={28} /></span><div><h2 id="person-title">Persona cuidada</h2>{recipients?.length ? recipients.map(recipient => <strong key={recipient.id}>{recipient.display_name}</strong>) : <p>Sin información disponible</p>}<p className="field-help">Perfil sintético · {group.name}</p></div></section>
      <section className="shift-section" aria-label="Responsables de hoy y mañana"><div className="shift-card"><span className="small-icon"><Icon name="people" size={24} /></span><div><h2>Responsable de hoy</h2><strong>Sin configurar</strong></div><span className="status-tag">Por confirmar</span></div><div className="shift-card"><span className="small-icon lavender"><Icon name="calendar" size={24} /></span><div><h2>Responsable de mañana</h2><strong>Sin configurar</strong></div><span className="status-tag">Por confirmar</span></div></section>
      <CarePreview />
      <section className="registration-bar" aria-label="Registro de demostración"><div><h2>Comparte una novedad</h2><p>Un lugar para cada cuidado. Por ahora, solo ejemplos.</p></div><RegistrationButton /></section>
      <div className="dashboard-grid"><section className="dashboard-main" aria-labelledby="feed-title"><div className="section-heading"><h2 id="feed-title">Novedades familiares</h2><span className="field-help">Ejemplos</span></div><DemoFeed /></section><UpcomingPreview /></div>
    </> : <section className="restricted-care-card" aria-labelledby="restricted-title"><span className="small-icon"><Icon name="heart" size={24} /></span><h2 id="restricted-title">Tu acceso al grupo</h2><p>La consulta de información de cuidado no está habilitada para tu acceso.</p><p className="muted">Puedes revisar los integrantes y las invitaciones desde el menú. Administrar el grupo no concede acceso a información de cuidado.</p></section>}
  </Shell>;
}
