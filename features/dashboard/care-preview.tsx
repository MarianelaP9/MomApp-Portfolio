import { Icon } from "@/components/icons";

const previews = [
  { id: "medication", title: "Medicamentos", icon: "pill" as const, color: "forest", state: "Sin confirmar", description: "Las tomas aparecerán aquí cuando se configure una pauta." },
  { id: "meals", title: "Alimentación", icon: "meal" as const, color: "sand", state: "Por coordinar", description: "El menú previsto y lo que se comió se mostrarán por separado." },
  { id: "hygiene", title: "Higiene", icon: "droplet" as const, color: "blue", state: "Sin registro real", description: "Un cuidado previsto no confirma que ya se haya realizado." },
  { id: "appointments", title: "Horas médicas", icon: "calendar" as const, color: "lilac", state: "Sin cita real", description: "Las próximas horas se verán con su fecha y lugar." },
];

export function CarePreview() {
  return <section className="care-preview" aria-labelledby="care-preview-title"><div className="section-heading"><h2 id="care-preview-title">Cuidados y pendientes</h2><span className="field-help">Solo ejemplos</span></div><div className="demo-banner"><Icon name="spark" size={22} /><p><strong>Estás en una demostración.</strong> No hay registros de cuidado reales ni se guardan cambios.</p></div><div className="care-grid">{previews.map(preview => <section className="care-card" key={preview.id} aria-labelledby={`preview-${preview.id}`}><div className="care-card-heading"><span className={`category-icon ${preview.color}`}><Icon name={preview.icon} size={26} /></span><span className="example-label">Ejemplo</span></div><h3 id={`preview-${preview.id}`}>{preview.title}</h3><p className="care-state">{preview.state}</p><p className="secondary-text">{preview.description}</p></section>)}</div></section>;
}

export function UpcomingPreview() {
  return <aside className="upcoming-panel" aria-labelledby="upcoming-title"><div className="section-heading"><h2 id="upcoming-title">Próximas actividades y citas</h2></div><section className="upcoming-card"><span className="category-icon lilac"><Icon name="calendar" size={26} /></span><div><span className="example-label">Ejemplo</span><h3>Hora médica</h3><p>Sin fecha programada</p><p className="field-help">No hay una cita real registrada.</p></div></section><section className="upcoming-card"><span className="category-icon sand"><Icon name="meal" size={26} /></span><div><span className="example-label">Ejemplo</span><h3>Almuerzo compartido</h3><p>Por coordinar</p><p className="field-help">Los compromisos serán voluntarios.</p></div></section><p className="upcoming-note"><Icon name="heart" size={22} />Acompañar, sin presionar.</p></aside>;
}
