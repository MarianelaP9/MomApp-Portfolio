# MomApp etapa 01.1 de UX y accesibilidad

> Registro histórico de la versión privada, anterior a esta copia de portafolio. Para los resultados y puertos de esta edición consulta [VERIFICACION-PORTFOLIO](VERIFICACION-PORTFOLIO.md).

Iteración visual y de usabilidad sobre `codex/etapa-01`, en la rama `codex/etapa-01-ui`. Se mantiene el entorno local, los datos sintéticos y el alcance de etapa técnica 01. No se habilitan operaciones reales de cuidado ni se avanza a etapa 02.

## Navegación

El menú lateral ocupa 240 px expandido y 72 px contraído. El botón visible permite cambiar entre ambos; el contenido recupera los 168 px liberados. Los enlaces contraídos conservan nombres accesibles y muestran tooltips con foco o puntero, que permiten mover el puntero sobre ellos y se pueden cerrar con Escape, incluso si el foco permanece en otro control.

Por debajo de 768 px, un botón «Menú» abre un panel deslizante modal. Conserva el foco entre sus controles y lo devuelve al botón al cerrar. Se puede cerrar con su botón, Escape, un enlace, el fondo o al pasar a escritorio. La navegación inferior mantiene Inicio, Integrantes, Invitaciones y Mi cuenta.

## Lectura y preferencias

La escala normal usa texto principal de 18 px, secundario de 16 px y auxiliar de al menos 14 px, con títulos de tarjetas entre 20 y 22 px y títulos principales entre 28 y 32 px. Son valores nominales con la fuente base habitual de 16 px: los tamaños se expresan en rem y porcentajes para respetar la configuración del navegador. Los botones y selectores tienen al menos 48 px de altura; las casillas conservan una etiqueta clicable de al menos 48 px.

El selector «Tamaño de texto» está disponible tanto en el acceso como dentro de la aplicación. Normal, Grande y Muy grande aplican escalas de 100 %, 112.5 % y 125 %. El texto principal resulta nominalmente de 18, 20.25 y 22.5 px, respectivamente.

`localStorage` guarda únicamente `momapp.ui.v1` con versión, estado del menú y tamaño de texto. Es una preferencia por navegador/dispositivo, sin identificación de cuenta o familia. No guarda nombres, información de cuidado, tokens ni permisos. Los valores se validan antes de usarlos y la interfaz continúa funcionando si el almacenamiento está bloqueado. El menú móvil no persiste abierto.

## Dashboard

El orden de lectura es fecha y persona cuidada, responsables de hoy y mañana, cuidados y pendientes, registro, novedades y próximas actividades. El gran banner de bienvenida se sustituye por una línea breve de identidad. Los márgenes son 24 px en escritorio y 16 px en móvil, y las columnas utilizan el ancho disponible; los párrafos largos conservan una longitud cómoda.

Las tarjetas de Medicamentos, Alimentación, Higiene y Horas médicas dicen expresamente «Ejemplo». No contienen pautas, horas médicas reales, fechas ancla ni hechos de cuidado. «Registrar» sigue abriendo una explicación de demostración, sin guardar registros.

La presentación comprueba en servidor la capacidad de lectura ya existente. Una cuenta sin ese permiso no recibe en la vista el nombre de la persona cuidada, las tarjetas de cuidado, el feed ni el botón de registro. No se cambia la definición de capacidades, RLS ni las acciones de servidor.

## Comparación visual

Capturas del mismo perfil sintético, en 1440 × 1000 px y 390 × 844 px, con texto normal.

### Escritorio antes

![Escritorio antes de la iteración](capturas/etapa-01-ui/antes-escritorio.png)

### Escritorio después

![Escritorio después de la iteración](capturas/etapa-01-ui/despues-escritorio.png)

### Celular antes

![Celular antes de la iteración](capturas/etapa-01-ui/antes-movil.png)

### Celular después

![Celular después de la iteración](capturas/etapa-01-ui/despues-movil.png)

También se incluyen el [menú contraído con tooltip](capturas/etapa-01-ui/despues-escritorio-contraido.png) y el [menú móvil abierto](capturas/etapa-01-ui/despues-movil-menu.png).

## Validación

La corrida definitiva de `npm run test:e2e` terminó con **23 pruebas aprobadas**, código de salida 0. Incluye los diez escenarios existentes de acceso/navegación y trece específicos de esta iteración. Las pruebas no sustituyen la revisión con personas usuarias ni dispositivos físicos.

### Lint

`npm run lint`: código 0, sin errores ni advertencias.

### Tipos

`npm run typecheck`: código 0, con TypeScript estricto.

### Navegación

Se comprobaron acceso privado, cierre de sesión, invitaciones, recuperación, navegación entre pantallas y ausencia de contenido de cuidado para una cuenta sin lectura autorizada. El menú móvil retiene el foco y cierra con botón, Escape, enlace y fondo; cambiar a escritorio lo cierra. Los tooltips se verificaron con teclado y puntero, incluyendo mover el puntero sobre su contenido y cerrarlos con Escape desde otro control.

### Accesibilidad

La suite final ejecutó 23 análisis axe con reglas A/AA hasta WCAG 2.2, sin infracciones detectadas. Verificó además foco visible, ciclo de foco modal, controles de al menos 48 px en el dashboard y textos escalables. Esto no es una certificación completa de WCAG ni una validación con personas mayores.

### Responsive

Se verificó Inicio en 320, 375, 390, 768, 1024, 1440 y 1920 px con los tres tamaños de texto. En escritorio se repitió la comprobación de ancho con el menú contraído. No se detectó desplazamiento horizontal. Se comprobaron por separado fuentes raíz al 200 % en 320 y 390 px; es una simulación de ampliación de texto, no un ensayo de zoom nativo en todos los navegadores.

### Persistencia

La contracción del menú y el texto Muy grande se conservaron tras recargar y navegar a Integrantes. Se comprobó que el objeto guardado contiene únicamente versión, contracción y tamaño de texto, y que bloquear el almacenamiento no impide utilizar los controles durante la sesión.

### Compilación

`npm run build`: compilación Next.js y comprobación de tipos completadas en Windows. Docker continúa usando el código montado con hot reload; no hubo cambios de imágenes, dependencias ni configuración de Supabase en esta iteración.

### Seguridad y entorno

La comparación de Git con `codex/etapa-01` confirmó ausencia de cambios en `supabase/`, `lib/auth/`, `lib/supabase/`, `lib/validation.ts`, `features/auth/`, `features/groups/`, `proxy.ts` y `compose.yaml`. Se mantienen las políticas y capacidades existentes. Las tarjetas y el feed de demostración se omiten en servidor para quien no tiene lectura de cuidado.

Las suites unitarias, de integración y SQL/RLS de etapa 01 no se repitieron en esta iteración visual.

`git diff --check` terminó sin errores. El servicio Docker se mantiene saludable en `127.0.0.1:3000`; las pruebas usaron únicamente Auth y datos sintéticos locales.

### Hallazgos corregidos durante la revisión

La primera revisión detectó un selector de texto demasiado alto por una dirección flex heredada, una etiqueta de cuenta que no coincidía con su texto visible y la necesidad de cerrar explícitamente el ciclo de foco del menú modal. Se corrigieron antes de la corrida final. Una ejecución durante Fast Refresh interrumpió un flujo de invitación; con código estable y rutas preparadas el flujo completo pasó en escritorio y móvil, sin modificar su lógica de autenticación.

## Archivos principales

- `components/app-chrome.tsx`: navegación de escritorio, tooltips y menú modal móvil.
- `components/ui-preferences.tsx`: selector y preferencias locales validadas.
- `app/page.tsx`: prioridades del dashboard y presentación según la lectura autorizada existente.
- `features/dashboard/`: ejemplos, registro de demostración y próximas actividades.
- `app/globals.css`: escala de lectura, controles, distribución y responsive.
- `components/auth-panel.tsx`, `components/icons.tsx`, `components/shell.tsx` y `app/layout.tsx`: presentación y composición.
- `tests/e2e/ui-iteration.spec.ts`: comportamiento visual, preferencias y accesibilidad.
- `tests/e2e/private-access.spec.ts`: flujos existentes adaptados al nuevo título, con capturas temporales fuera de los antecedentes de etapa 01.

La aplicación queda disponible en `http://127.0.0.1:3000`. La PR se presenta contra `codex/etapa-01`, sin fusionar ni modificar main. La revisión familiar, Safari real y pruebas en celulares físicos siguen pendientes.
