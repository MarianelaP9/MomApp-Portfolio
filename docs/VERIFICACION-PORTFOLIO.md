# Verificación de MomApp Portfolio

Estado: en desarrollo. Origen avanzado `69714d6`; interfaz y funcionalidades conservadas. Se mantienen las dependencias directas y se actualiza únicamente minimatch transitivo a 11.0.12 para resolver el [aviso de baja severidad GHSA-3924-r96c-gp9w](https://github.com/advisories/GHSA-3924-r96c-gp9w); npm audit queda sin hallazgos en esta revisión. Los únicos ajustes de ejecución de esta edición separan nombre de proyecto/red/DNS y puertos para evitar interferir con el entorno privado.

Los informes `validacion-etapa-01.md` y `ui-etapa-01-1.md` conservan resultados históricos del original: 10 unitarias, 13 de integración HTTP, 49 comprobaciones RLS/pgTAP y 23 de navegador/accesibilidad. No se presentan como una nueva ejecución de esta copia.

La publicación se revisa con Gitleaks y una búsqueda de los valores de los entornos privados, sin imprimir secretos. Los archivos `.env.local`, `.env.demo`, dependencias instaladas, cachés y datos de servicios quedan fuera de Git.

## Resultado de esta edición

[GitHub Actions aprobado](https://github.com/MarianelaP9/MomApp-Portfolio/actions/runs/49031997575), código `4c0f72b`. npm ci y auditoría sin hallazgos; Gitleaks sin secretos; lint y TypeScript aprobados; **12 unitarias, 13 de integración HTTP, 49 comprobaciones RLS/pgTAP y 23 pruebas de navegador/accesibilidad aprobadas**. Compilación Next.js aprobada. Se usó Supabase real local e independiente en un runner Ubuntu efímero, con datos sintéticos y puertos verificados en loopback, sin despliegues.

Se corrigieron metadatos de dependencias opcionales para instalación limpia y el arranque de Supabase en Linux: la red dedicada limita los puertos y se verifican antes de sembrar datos. Windows conserva el transporte de named pipe para Docker Desktop. Los contenedores transitorios sin puertos publicados pasan sin modificaciones; los servicios publicados requieren la identidad del proyecto. El comprobador de recuperación distingue el aviso visible del anunciador de Next.js; no se modificó la pantalla.

Las capturas existentes de UX corresponden al origen avanzado; las capturas actuales del CI se conservan como evidencia privada de esta publicación. La documentación posterior no cambia el código probado. Esta edición no se ejecutó en teléfonos físicos ni representa una validación de producción.
