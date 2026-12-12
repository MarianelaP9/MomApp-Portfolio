"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Icon } from "@/components/icons";

type TextSize = "normal" | "large" | "extra-large";
type Preferences = { version: 1; collapsed: boolean; textSize: TextSize };
const key = "momapp.ui.v1";
const defaults: Preferences = { version: 1, collapsed: false, textSize: "normal" };
let snapshot = defaults;
const listeners = new Set<() => void>();

function readPreferences(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    if (saved?.version === 1 && typeof saved.collapsed === "boolean" && ["normal", "large", "extra-large"].includes(saved.textSize)) {
      return { version: 1, collapsed: saved.collapsed, textSize: saved.textSize };
    }
  } catch { /* Storage can be unavailable; the interface remains usable. */ }
  return defaults;
}

function notify() { for (const listener of listeners) listener(); }
function refresh() {
  const next = readPreferences();
  if (next.collapsed !== snapshot.collapsed || next.textSize !== snapshot.textSize) {
    snapshot = next;
    notify();
  }
}
function subscribe(listener: () => void) {
  const firstSubscriber = listeners.size === 0;
  listeners.add(listener);
  if (firstSubscriber) { refresh(); window.addEventListener("storage", onStorage); }
  return () => { listeners.delete(listener); if (listeners.size === 0) window.removeEventListener("storage", onStorage); };
}
function onStorage(event: StorageEvent) { if (event.key === key || event.key === null) refresh(); }
function update(change: Partial<Pick<Preferences, "collapsed" | "textSize">>) {
  snapshot = { ...snapshot, ...change };
  try { localStorage.setItem(key, JSON.stringify(snapshot)); } catch { /* Keep the current session preference. */ }
  notify();
}
export function useUiPreferences() {
  const preferences = useSyncExternalStore(subscribe, () => snapshot, () => defaults);
  return { ...preferences, setCollapsed: (collapsed: boolean) => update({ collapsed }), setTextSize: (textSize: TextSize) => update({ textSize }) };
}
export function UiPreferences() {
  const { textSize } = useUiPreferences();
  useEffect(() => { document.documentElement.dataset.textSize = textSize; }, [textSize]);
  return null;
}
export function TextSizeControl() {
  const { textSize, setTextSize } = useUiPreferences();
  return <label className="text-size-control"><span><Icon name="text" size={22} />Tamaño de texto</span><span className="select-wrap"><select aria-label="Tamaño de texto" value={textSize} onChange={event => setTextSize(event.target.value as TextSize)}>
    <option value="normal">Normal</option><option value="large">Grande</option><option value="extra-large">Muy grande</option>
  </select><Icon name="chevronDown" size={18} /></span></label>;
}
