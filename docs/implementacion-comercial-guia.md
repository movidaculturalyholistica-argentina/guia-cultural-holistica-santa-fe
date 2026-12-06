# Implementación comercial — Guía Cultural y Holística de Santa Fe

Documento de trabajo para la rama `comercial-pagos-video`. No desplegar a producción hasta completar pruebas y aprobación.

## Formularios públicos: exactamente dos

1. **Presencia Básica**: conservar el formulario y su envío actual sin cambios funcionales.
2. **Contratación comercial**: un único formulario para estas tres opciones:
   - Presencia Destacada: ARS 20.000/mes o ARS 200.000/12 meses.
   - Movida en Video: ARS 50.000, pago único.
   - Presencia Destacada + Video: ARS 65.000 el primer mes; desde el segundo mes ARS 20.000/mes.

No crear formularios separados por cada plan.

## Campos condicionales del formulario comercial

- Datos profesionales y autorización legal, reutilizando los campos ya existentes donde sea posible.
- Modalidad y periodicidad (la periodicidad solo aplica a Presencia Destacada y al componente Destacada del combo).
- Medio de pago: QR de Mercado Pago, transferencia bancaria, MODO y, si se decide habilitarlo, tarjeta mediante Mercado Pago. La tarjeta se presenta como una opción neutral; nunca se comunican al público costos o preferencias internas de Movida.
- Comprobante: carga obligatoria para los medios que se verifiquen manualmente (QR, transferencia y MODO). Adjuntar comprobante NO confirma el pago.
- Video: campo de archivo visible y obligatorio solo para Movida en Video y Presencia Destacada + Video. No mostrar ni exigir video en Presencia Destacada.
- Aceptación expresa de condiciones y autorización.

## Reglas de archivos

- Video del profesional: MP4 recomendado; duración máxima 5 minutos. Definir límite de tamaño en servidor después de revisar capacidad real de almacenamiento y límites del proxy.
- Comprobante: JPG, PNG o PDF; límite de tamaño validado en servidor.
- Validar MIME real/extensión, tamaño y autorización; generar nombres aleatorios; guardar fuera del directorio público; no confiar en el nombre enviado por el navegador.
- Rechazar tipos inesperados y limpiar archivos temporales si falla la creación de la solicitud.
- Los archivos deben quedar asociados a la solicitud comercial y accesibles únicamente desde el panel autenticado.

## Flujo administrativo

1. Recibir solicitud y archivos en estado pendiente.
2. Revisar solicitud y material.
3. Aprobar o rechazar la contratación comercial.
4. Verificar el ingreso real del dinero en la cuenta de Movida.
5. Marcar pago confirmado manualmente.
6. Publicar únicamente cuando estén aprobados el perfil y la contratación, y el pago esté confirmado (o no corresponda por ser Básica).

La carga de comprobante nunca cambia `payment_status` a `confirmed`.

## Contrato técnico pendiente de implementar y probar

El backend actual de la Guía crea solicitudes comerciales y dispone de acciones administrativas separadas para aprobar contratación, confirmar pago y publicar. Sin embargo, la inspección existente encontró que el middleware de carga actual solo acepta imágenes de perfil (JPEG/PNG/WebP) y que la tabla comercial no registra medio de pago ni referencias a archivos de comprobante/video.

Antes de conectar el segundo formulario se requiere:
- Migración aditiva para registrar medio de pago y referencias/metadata de archivos comerciales, sin modificar ni borrar datos existentes.
- Endpoint multipart dedicado para la contratación comercial; no reutilizar el endpoint JSON de Presencia Básica.
- Almacenamiento privado de archivos y descarga autenticada desde Movida Gestión.
- Mostrar en el panel el medio de pago, el comprobante y el video (cuando corresponda), además de las acciones ya disponibles.
- Mantener intactas las rutas y el comportamiento del formulario Básico.
- Pruebas de integración para las tres modalidades, todos los medios de pago, archivos ausentes/incorrectos, pagos pendientes y publicación bloqueada hasta confirmación.

## Estado

- Rama de trabajo creada: `comercial-pagos-video`.
- No se modificó el sitio publicado, el VPS ni la base de datos.
- No se implementó aún el endpoint de carga ni la interfaz de administración de archivos.
- No configurar un QR ni datos bancarios hasta que Movida proporcione y confirme los datos exactos.

## Auditoría del frontend existente (06/12/2026)

### Hallazgos verificados en la rama

- La página presenta cuatro tarjetas comerciales/participativas: Básica, Destacada, Movida en Video y Presencia integral.
- Los enlaces de las cuatro tarjetas y los CTA de la sección audiovisual usan actualmente `data-plan` y abren el mismo modal `#formulario-inscripcion`.
- En `app.js`, ese único formulario construye un JSON y envía todas las solicitudes a `POST /api/professionals`.
- El envío actual no usa `FormData` como cuerpo multipart ni adjunta archivos. Por lo tanto, todavía no puede enviar comprobante ni video.
- El catálogo del frontend traduce los cuatro rótulos a `basic`, `featured_monthly`, `video_once` y `featured_video_combo`.
- El formulario compartido contiene campos de perfil y autorización que sirven como referencia para el nuevo formulario comercial.

### Estrategia de separación segura

1. Mantener el modal y el manejador actuales como recorrido exclusivo de Presencia Básica, sin cambiar sus campos, validaciones, payload ni endpoint.
2. Crear un segundo modal independiente para contratación comercial, con un solo formulario que atienda las tres modalidades pagas.
3. Cambiar únicamente los disparadores de las tres tarjetas pagas y los CTA comerciales/audiovisuales para abrir el nuevo modal y preseleccionar el plan correspondiente.
4. El nuevo formulario comercial enviará multipart a un endpoint nuevo y dedicado. No se conectará hasta que ese endpoint exista y haya sido probado en el backend.
5. En el formulario comercial, mostrar periodicidad solo cuando corresponda; mostrar y exigir video solo en Video y Destacada + Video; mantener el comprobante separado y el pago siempre pendiente hasta la confirmación administrativa.
6. No cambiar textos, campos ni comportamiento del recorrido Básico durante esta separación.

### Criterio de aceptación del frontend

- Hay exactamente dos formularios públicos.
- Básica abre únicamente el formulario original y conserva su recorrido.
- Las tres opciones pagas abren el mismo formulario comercial, con el plan correcto preseleccionado.
- No aparece un tercer formulario ni se duplica el formulario comercial por modalidad.
- La interfaz no afirma que un pago quedó confirmado por el solo hecho de adjuntar un comprobante.
- Los formularios no se consideran listos para producción hasta que el endpoint multipart y la revisión administrativa de archivos estén implementados y probados.

## Decisión de almacenamiento y capacidad (06/12/2026)

- Disco del VPS: 96 GB totales, 21 GB usados y 76 GB disponibles al momento de la inspección.
- El contenedor `movida-gestion-api` monta `/opt/movida-private/guia-cultural-holistica` en `/app/uploads/guia`.
- La carpeta privada de la Guía ocupa actualmente 4 KB (prácticamente vacía).
- Nginx tiene configurado actualmente `client_max_body_size 70M`; este valor es un límite general de recepción, no una cuota que deba aprovechar la Guía.
- **Decisión de producto:** no alojar videos de profesionales en el VPS. El formulario comercial solicitará un enlace externo al video ya grabado y editado.
- Los comprobantes serán los únicos adjuntos comerciales previstos para almacenamiento temporal privado, con límite reducido, acceso administrativo y política de eliminación/retención definida antes de habilitar la carga.
- No aumentar el límite global de Nginx ni reservar espacio adicional para la Guía sin una necesidad técnica demostrada y aprobación de Movida.
- La capacidad libre del VPS debe preservarse para el crecimiento de Movida Gestión y sus demás módulos.

## Interfaz comercial preparada en rama (06/12/2026)

- Se agregó un segundo modal y un segundo formulario comercial; el HTML ahora contiene exactamente dos formularios.
- El formulario existente quedó limitado a Presencia Básica. Su manejador, payload JSON y endpoint actual no se modificaron.
- Los CTA de Destacada, Movida en Video y Destacada + Video abren el mismo modal comercial y preseleccionan la modalidad.
- Periodicidad aparece solo para Destacada y el combo; el enlace externo al video aparece y es obligatorio solo para Video y el combo.
- Se incorporaron campos de medio de pago y comprobante como estructura visual.
- **El envío comercial permanece deshabilitado** porque todavía no existe el endpoint multipart ni el soporte administrativo de comprobantes en Movida Gestión.
- Esta preparación está únicamente en la rama de trabajo; no se publicó ni se desplegó.
