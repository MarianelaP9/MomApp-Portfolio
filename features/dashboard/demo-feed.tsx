"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/icons";

const entries = [
  { id: "meal", category: "Alimentación", author: "Integrante de ejemplo A", initials: "A", color: "sand", title: "Un almuerzo por coordinar", text: "Ejemplo de una necesidad compartida. Cada persona podrá ofrecerse voluntariamente.", status: "Ejemplo · pendiente", icon: "meal" as const },
  { id: "care", category: "Cuidados", author: "Integrante de ejemplo B", initials: "B", color: "lilac", title: "Un cuidado compartido con la familia", text: "Una novedad mostrará quién la registró, su fuente y la fecha del hecho. Esta tarjeta no confirma un cuidado realizado.", status: "Ejemplo · sin registro real", icon: "heart" as const },
  { id: "supply", category: "Insumos", author: "Integrante de ejemplo C", initials: "C", color: "forest", title: "Algo que podría hacer falta", text: "La disponibilidad y el compromiso de comprar se mostrarán por separado. Planificar una compra no confirma la reposición.", status: "Ejemplo · por confirmar", icon: "leaf" as const },
];

export function RegistrationButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  return <><button className="button primary register-button" onClick={() => dialog.current?.showModal()}><Icon name="plus" size={24} />Registrar</button><dialog ref={dialog} className="demo-dialog" aria-labelledby="register-title"><form method="dialog"><button className="dialog-close" aria-label="Cerrar ventana"><Icon name="close" size={24} /></button></form><span className="pill">Demostración</span><h2 id="register-title">Un lugar para cada cuidado</h2><p>Los registros se habilitarán más adelante. Estas son las categorías; todavía no se guardan datos.</p><div className="category-grid">{["Medicamentos", "Baño y cuidados", "Comida", "Salud", "Insumos", "Cita"].map(category => <span key={category}><Icon name="plus" size={18} />{category}</span>)}</div><form method="dialog"><button className="button primary wide">Entendido</button></form></dialog></>;
}

export function DemoFeed() {
  const [filter, setFilter] = useState("Todo");
  return <><div className="filter-row" aria-label="Filtrar novedades de demostración">{["Todo", "Cuidados", "Alimentación", "Insumos"].map(label => <button key={label} className={filter === label ? "filter selected" : "filter"} aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>)}</div><div className="feed-list" aria-live="polite">{entries.filter(entry => filter === "Todo" || entry.category === filter).map(entry => <article className="feed-card" key={entry.id}><div className="feed-author"><span className={`avatar ${entry.color}`}>{entry.initials}</span><div><strong>{entry.author}</strong><p>{entry.category} · Sin fecha de hecho real</p></div><span className="feed-symbol"><Icon name={entry.icon} size={24} /></span></div><h3>{entry.title}</h3><p>{entry.text}</p><div className="feed-footer"><span className="status-tag">{entry.status}</span><span>Fuente: demostración</span></div></article>)}</div><p className="feed-end"><Icon name="check" size={20} />Estas son todas las novedades de ejemplo.</p></>;
}
