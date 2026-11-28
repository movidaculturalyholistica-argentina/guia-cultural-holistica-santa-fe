# Formulario de inscripción — Guía Cultural y Holística de Santa Fe

Estado: especificación funcional para implementar en una rama de trabajo. No está conectado ni publicado todavía.

## Objetivo

Reemplazar los enlaces de consulta por WhatsApp de las cuatro modalidades por un formulario online que registre una solicitud para revisión de Movida. La persona no queda publicada automáticamente.

## Formulario común reutilizable

### Datos de la persona
- Nombre
- Apellido
- Email
- WhatsApp
- País
- Provincia
- Localidad

### Datos de la propuesta
- Tipo de perfil: profesional o espacio
- Nombre público / nombre del espacio
- Área: Cultural, Holística o Ambas
- Disciplinas o rubro
- Descripción breve
- Sitio web (opcional)
- Instagram (opcional)
- Facebook (opcional)

### Selección de participación
La Guía configura estas opciones, que ya aparecen en la página pública actual:
- Presencia Básica
- Presencia Destacada
- Movida en Video
- Presencia integral (Destacada + Video)

La gratuidad o el importe se deben mostrar según la configuración vigente del proyecto. Antes de activar cobros automáticos, Movida debe confirmar los importes, moneda, periodicidad y proveedor de pago que efectivamente se utilizarán.

### Consentimientos
- Aceptación de las condiciones de participación.
- Autorización expresa para publicar los datos profesionales seleccionados en el perfil público.
- Confirmación de que la información enviada es correcta.

No se deben publicar email, teléfono ni otros datos privados por defecto. Los medios de contacto públicos deben depender de la modalidad contratada y de la autorización correspondiente.

## Resultado esperado

Al enviar:
1. Validar campos obligatorios y formato de email.
2. Enviar la solicitud al servicio central de Movida Gestión.
3. Guardar proyecto de origen: guia-cultural-holistica-santa-fe.
4. Guardar modalidad elegida, datos, consentimientos y fecha.
5. Mostrar confirmación de recepción, sin prometer aprobación ni publicación.
6. Crear en Movida Gestión una solicitud pendiente de revisión.

## Reglas administrativas — aprobación exclusiva de Movida

La aprobación manual es una regla institucional obligatoria para **todas** las solicitudes, sin excepción:

- Toda solicitud, gratuita o paga, llega a Movida Gestión y queda pendiente de revisión.
- Ninguna solicitud se aprueba, activa ni publica automáticamente.
- La aprobación o el rechazo los decide exclusivamente la responsable de Movida, después de revisar la información completa y los consentimientos.
- **Participación gratuita:** no requiere pago, pero igualmente queda pendiente de revisión y aprobación expresa de Movida.
- **Participación paga:** debe quedar disponible en Movida Gestión la información completa de la solicitud y el comprobante de pago para que Movida pueda verificarlo. Recibir un comprobante o confirmar un pago no equivale a aprobar la participación.
- La solicitud paga solo puede pasar a aprobación final cuando Movida haya podido revisar los datos, los consentimientos, la modalidad y el comprobante.
- El pago nunca dispara aprobación ni publicación automática.
- Solo después de la aprobación expresa de Movida, y una vez cumplidos los requisitos de pago cuando correspondan, podrá publicarse el perfil.
- Los consentimientos aceptados, su fecha y versión deben quedar registrados y visibles para la revisión.
- Toda aprobación, rechazo o pedido de corrección debe quedar registrado en Movida Gestión.

Los estados del sistema deben distinguir, como mínimo, entre solicitud recibida, pendiente de comprobante/verificación de pago (cuando corresponda), pendiente de aprobación de Movida, aprobada y rechazada. Ningún estado previo a «aprobada» habilita la publicación.

## Contrato de integración pendiente de verificar

La página actual consume el endpoint GET https://gestion.movidaculturalyholistica.com.ar/api/professionals/public para mostrar perfiles publicados.

Ese endpoint es de lectura pública; no debe reutilizarse para enviar información personal.

Antes de programar el envío hay que inspeccionar en el backend de Movida Gestión:
- Ruta de creación de solicitudes, si ya existe.
- Esquema real de datos y validaciones.
- Autenticación o protección antiabuso aplicable.
- Respuesta y manejo de errores.
- CORS y dominios permitidos.
- Estados y mecanismo de aprobación/publicación.

No se debe inventar una ruta POST ni desplegar una integración hasta verificar ese contrato en el backend. La conexión final requiere pruebas de extremo a extremo en un entorno seguro.

## Criterios de aceptación

- El formulario funciona en móvil y escritorio.
- Los errores se explican junto al campo correspondiente.
- No se duplica una solicitud por doble clic.
- La confirmación informa que la solicitud queda sujeta a revisión.
- Los datos privados no aparecen en la API pública.
- La solicitud llega a Movida Gestión y puede aprobarse o rechazarse.
- Si hay cobro, el estado se confirma desde el proveedor mediante notificación verificada, nunca solo por el retorno del navegador.
- El perfil aprobado aparece en la Guía sin intervención manual sobre el HTML.

## Restricción vigente

Esta especificación y el desarrollo aislado en GitHub no autorizan cambios en el VPS ni en la web publicada antes del lanzamiento de Navidad Holística México del 1 de diciembre de 2026.
