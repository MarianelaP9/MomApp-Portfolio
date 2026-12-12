# Validación de la revisión inicial de MomApp

Fecha local: 29 de noviembre de 2026. Este informe corresponde a revisión documental, no a una aplicación implementada.

## Inventario del repositorio

Se ejecutaron `Get-Location`, `rg --files` y `Get-ChildItem -Force`. Al comenzar solo estaba `MomApp_Overleaf_v1_0.pdf`; no había código ni configuración. `git status --short` y `git rev-parse --show-toplevel` devolvieron «not a git repository». No se inicializó Git ni se sobrescribió trabajo previo.

## Lectura de la especificación

Se extrajeron y leyeron las 14 páginas con `pypdf` del Python incluido en el runtime de Codex. Se renderizaron con `pdftoppm` y revisaron visualmente portada y páginas físicas 3, 11 y 14, que contienen personas/permisos, modelo y estado de aprobación.

El `pdftotext` de MiKTeX falló por configuración inicial y acceso al registro de Windows. El binario alternativo `pdftotext` no estaba incluido en la carpeta de Poppler localizada. La extracción con `pypdf` sí terminó con código 0. No se modificó MiKTeX ni se solicitaron privilegios del sistema.

Los artefactos temporales derivados del PDF contienen los nombres de la fuente y se retiraron al terminar la revisión. La documentación nueva no replica los nombres familiares. El PDF original permanece intacto.

## Lint

No ejecutado: no existe `package.json`, configuración de lint ni código de aplicación. No se afirma que lint haya pasado. Se definirá y ejecutará con la implementación de etapa 01.

## Comprobación de tipos

No ejecutada: no existe proyecto TypeScript ni `tsconfig.json`. No se afirma que tipos hayan pasado.

## Pruebas de aplicación y autorización

No ejecutadas: no hay aplicación, migraciones, suite ni base Supabase local configurada. CA-09, aislamiento de grupos, RLS, navegación responsive y demás criterios siguen pendientes. La etapa 01 no se considera completada.

## Comprobaciones documentales

Se ejecutó una comprobación con la biblioteca estándar de Python mediante un script enviado por stdin (`@' ... '@ | python -`). Comparó los identificadores extraídos de la fuente con las filas de la matriz, validó enlaces locales y buscó los nombres de la tabla familiar únicamente en los seis documentos nuevos.

Resultado real, código de salida 0:

- RF: 37/37, sin duplicados.
- RNF: 13/13, sin duplicados.
- CA: 10/10, sin duplicados.
- Seis documentos revisados y cinco enlaces locales válidos.
- Cero nombres familiares de la tabla de la fuente replicados en estos documentos.
- Ausencia confirmada de `package.json`, `tsconfig.json` y `supabase/config.toml`.

Huella de referencia del PDF al finalizar: SHA-256 `5b84759b02344f8e98a789b24579428cce9a81f9a59b4fa3793344eae8461380`, tamaño 183174 bytes, igual al tamaño observado en el inventario inicial. No se registró una huella al inicio, por lo que no se presenta como una comparación criptográfica antes/después. Ninguna operación de escritura tuvo como destino el PDF.

## Archivos creados

- `README.md`: estado y entrada a documentación.
- `docs/requisitos.md`: resumen y ampliación a grupos familiares.
- `docs/trazabilidad.md`: requisitos, módulos, etapas y escenarios de prueba.
- `docs/arquitectura.md`: plan, esquema, migraciones y autorización propuestos.
- `docs/decisiones.md`: revisión necesaria antes de implementar.
- `docs/validacion.md`: comandos, resultados y límites de esta entrega.

## Próximo paso

Confirmar la fuente aprobada para etapa 01 y la matriz general de acceso propuesta en `docs/arquitectura.md`. Después implementar exclusivamente etapa 01 con datos sintéticos, sin despliegue, sin producción y sin servicios de pago. Las demás decisiones se resuelven antes de su módulo o del uso de datos reales, sin pedir información clínica para construir una demo.
