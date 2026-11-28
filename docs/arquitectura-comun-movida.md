# Arquitectura común de inscripciones — Movida

Documento de trabajo. Esta definición organiza el desarrollo sin modificar el VPS ni los servicios de producción.

## Decisión central

Movida Gestión es el centro administrativo único. Las páginas públicas pueden vivir en GitHub Pages, WordPress o en el VPS, pero todas las inscripciones deben terminar en el mismo circuito administrativo.

No se construye un sistema distinto por proyecto: se reutiliza un único motor de formularios y solicitudes, parametrizado por proyecto.

## Proyectos que usarán el circuito

- Guía Cultural y Holística de Santa Fe
- SEMILLA
- Mercado Raíz presencial
- Mercado Raíz Online
- Navidad Holística México
- Red Semilla Latinoamerica

Cada proyecto conserva su identidad, su página, sus textos y sus condiciones comerciales.

## Formulario base reutilizable

Campos generales:
- Nombre
- Apellido
- Email
- WhatsApp
- País
- Provincia/estado
- Localidad
- Tipo de participante (profesional, emprendimiento, espacio comercial u otra opción definida para el proyecto)
- Nombre público de la propuesta/actividad
- Área o rubro
- Descripción breve
- Redes y sitio web
- Aceptación de condiciones y autorización para publicar los datos acordados

Configuración por proyecto:
- Nombre del proyecto/evento
- Modalidad: presencial u online
- Fecha/lugar, cuando corresponda
- Tipo de participación y campos específicos imprescindibles
- Precio, moneda y periodicidad, o participación gratuita
- Condiciones y política de cancelación

No pedir datos que no sean necesarios para ese proyecto. Los campos generales se reutilizan; las opciones y campos condicionales se configuran.

## Flujo administrativo común

1. La persona completa el formulario en la página del proyecto.
2. La solicitud se registra con identificador único y proyecto de origen.
3. Movida Gestión la muestra como Pendiente de revisión.
4. La administración aprueba o rechaza.
5. Si corresponde un pago, se crea una orden asociada a esa solicitud.
6. El proveedor de pagos confirma el resultado mediante una notificación servidor-a-servidor verificada.
7. Con aprobación y requisitos de pago cumplidos, queda habilitada para publicación.
8. La publicación se envía a la página del proyecto correspondiente.
9. Se registra el historial de cambios y acciones.

Estados mínimos:
- Pendiente de revisión
- Aprobada
- Rechazada
- Pago pendiente
- Pago confirmado
- Publicada
- Cancelada

Una solicitud gratuita omite el paso de cobro, pero conserva aprobación y publicación. Aprobar no debe equivaler automáticamente a publicar si falta un requisito.

## Datos y seguridad

- Cada solicitud conserva proyecto de origen, modalidad, condiciones comerciales aceptadas y fecha.
- No almacenar números completos de tarjetas ni códigos de seguridad.
- No considerar un pago confirmado por el simple retorno del navegador.
- Validar notificaciones del proveedor, importe, moneda, referencia e idempotencia.
- Registrar quién aprobó/rechazó y cuándo.
- Proteger el panel administrativo con autenticación y permisos.
- No exponer datos privados en endpoints públicos.
- Las páginas públicas consultan únicamente perfiles/eventos publicados.

## Integración de Movida Ticket

Movida Ticket se conserva y se audita; no se reconstruye desde cero. Su responsabilidad principal es eventos, órdenes de entradas, emisión de tickets, QR y check-in. Debe integrarse con el circuito de pagos y compartir con Movida Gestión la información administrativa necesaria, evitando duplicar registros y cobros.

## Decisiones de infraestructura

- GitHub: código fuente y desarrollo de Agenda Semilla y Guía Cultural y Holística Santa Fe; nuevos frontends se versionan allí cuando corresponda.
- VPS: Movida Gestión y servicios centrales existentes.
- WordPress: se conservan las páginas actuales, incluyendo Mercado Raíz Online y Movida Ticket, y se conectan mediante API cuando corresponda.
- Navidad Holística México: se conserva el desarrollo existente.
- No mover ni reescribir una página que ya funciona solo por unificar tecnología.

## Orden de implementación

1. Completar el circuito de la Guía como primer caso real.
2. Generalizar el formulario y la administración para que sean configurables por proyecto.
3. Crear los frontends de SEMILLA y Mercado Raíz presencial conectados al mismo circuito.
4. Conectar Mercado Raíz Online y Navidad Holística México sin reconstruir sus páginas.
5. Auditar y completar Movida Ticket.
6. Completar y probar pagos, publicaciones, renovaciones y reportes.

## Restricción operativa vigente

No modificar Movida Gestión ni el VPS de producción antes del lanzamiento de Navidad Holística México del 1 de diciembre de 2026. Durante este período se permite documentar, diseñar y trabajar en repositorios aislados sin desplegar cambios de producción. Todo cambio posterior en producción requiere respaldo, revisión y pruebas.
