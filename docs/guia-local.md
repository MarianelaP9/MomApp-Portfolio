# Guía breve de la demostración de MomApp

## Ingresar

Abrir MomApp en `http://127.0.0.1:5300`. Usar una de las cuentas ficticias generadas en el archivo local `.env.demo`. Cada cuenta tiene su propia clave; no se comparte una cuenta familiar.

«Cuidador Uno» permite ver el perfil sintético de su grupo. «Administración Bosque» puede gestionar integrantes e invitaciones, pero no tiene lectura de información de cuidado. Esta separación es intencional. Las tarjetas del feed son ejemplos compartidos por la demo y no consultan hechos clínicos.

## Conocer el inicio

Inicio muestra el grupo familiar, una advertencia de demostración y tarjetas que se pueden filtrar por categoría. «Registrar» explica las categorías futuras y no guarda registros. Los turnos se muestran sin configurar; no hay calendario real, pauta médica ni hechos de cuidado inventados.

En móvil, la navegación aparece abajo: Inicio, Integrantes, Invitaciones y Mi cuenta. En escritorio, aparece a la izquierda. No hace falta instalar una PWA para usar esta versión.

## Invitar y aceptar

Con la cuenta de administración del grupo, abrir Integrantes y escribir nombre ficticio y correo terminado en `.test`. Enviar la invitación local. La persona no obtiene membresía hasta aceptarla.

Los correos no salen a Internet. Abrir Mailpit local en `http://127.0.0.1:55324`, buscar el mensaje y abrir su enlace. La persona elige clave, revisa el nombre del grupo y confirma que quiere incorporarse. Si la cuenta ya existe, puede ingresar con su clave y revisar Invitaciones. Una invitación vencida o cancelada no incorpora al grupo.

La incorporación inicial no otorga lectura ni registro de cuidado. La etapa 01 no incluye una pantalla para asignar permisos médicos o cambiar roles. Solo las cuentas sintéticas del bootstrap tienen capacidades predefinidas para probar la separación.

## Recuperar acceso y cerrar sesión

En Acceso, elegir «Necesito recuperar mi acceso». El mensaje de respuesta no confirma si existe una cuenta con ese correo. Para una cuenta existente, el enlace se encuentra en Mailpit, permite elegir una clave nueva y vence tras el plazo configurado.

Desde Mi cuenta se puede cerrar sesión. La aplicación espera confirmación del servicio; si hay un error de conexión, muestra el problema y permite reintentar. No da por confirmada una operación que falló.

## Revocar acceso

La administración abre Integrantes, revisa la revocación de una persona y confirma el cambio. La aplicación verifica permiso y versión vigente. No permite revocar al último administrador activo. Una membresía revocada deja de permitir consultas del grupo aunque la cuenta siga autenticada o pertenezca a otra familia.

No introducir nombres familiares reales, notas de salud, fotografías, medicamentos ni claves reales en esta demostración. Las decisiones sobre datos reales y los módulos de cuidado requieren una etapa posterior autorizada.


## Ajustar la lectura y el menú

El selector «Tamaño de texto» permite Normal, Grande y Muy grande, también desde la pantalla de acceso. El cambio se recuerda en este navegador. En escritorio, «Contraer menú» libera espacio y «Expandir menú» recupera sus textos; los iconos muestran etiquetas al pasar el puntero o recibir foco.

En celular, «Menú» abre la navegación deslizante. Se puede cerrar con su botón o Escape; la navegación inferior sigue disponible para las funciones principales. Estas preferencias son visuales y no cambian los permisos ni guardan información de cuidado.
