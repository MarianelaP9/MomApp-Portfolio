"use client";
export default function ErrorPage({ reset }: { reset: () => void }) { return <main id="contenido" className="status-page"><h1>No pudimos cargar tu espacio.</h1><p>Revisa la conexión e intenta nuevamente. No se confirmó ningún cambio.</p><button className="button primary" onClick={reset}>Intentar nuevamente</button></main>; }
