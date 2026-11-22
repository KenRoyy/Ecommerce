Software Design Document (SDD)
Tienda Online de Productos Físicos

Versión: 1.0
Estado: Documento inicial
Tipo de proyecto: Académico con visión comercial

1. Descripción del proyecto
1.1. Objetivo

Desarrollar una tienda online para la comercialización de productos físicos, permitiendo a los usuarios consultar un catálogo, gestionar un carrito de compras, realizar pedidos y efectuar pagos electrónicos.

El proyecto tiene un propósito académico, pero se diseñará siguiendo buenas prácticas de arquitectura, seguridad, escalabilidad y mantenibilidad para permitir una futura implementación comercial.

1.2. Alcance funcional

El sistema contempla los siguientes módulos:

Registro e inicio de sesión de usuarios.
Gestión de perfiles y roles.
Catálogo de productos.
Clasificación por categorías.
Consulta de disponibilidad e inventario.
Carrito de compras.
Creación y seguimiento de pedidos.
Integración con Mercado Pago.
Confirmación de pagos mediante webhooks.
Panel administrativo.
Gestión de productos, categorías e inventario.
Consulta y administración de pedidos.
1.3. Fuera del alcance inicial

No se implementarán funcionalidades que no estén definidas en este documento.

En particular, quedan pendientes de especificación:

Integración con empresas transportadoras.
Cálculo automático de tarifas de envío.
Programas de fidelización.
Cupones y descuentos.
Suscripciones.
Aplicación móvil.
Integraciones con ERP o CRM.

Estas funcionalidades solo podrán incorporarse mediante una modificación explícita del alcance.

2. Stack tecnológico
2.1. Frontend
Next.js.
React.
TypeScript.
Tailwind CSS.

Responsabilidades:

Renderización de interfaces.
Navegación.
Visualización del catálogo.
Gestión de interacciones del usuario.
Formularios.
Experiencia de compra.
Comunicación con servicios del backend.

Se utilizarán componentes reutilizables y una estructura organizada por funcionalidades.

2.2. Backend y base de datos
Supabase.
PostgreSQL.
Supabase Auth.
Supabase Row Level Security (RLS).
Supabase Storage, si se requiere almacenamiento de imágenes.

Responsabilidades:

Autenticación.
Persistencia de información.
Autorización.
Control de acceso.
Consultas y operaciones de datos.
Ejecución de operaciones protegidas.
2.3. Pagos
Mercado Pago.

Responsabilidades:

Creación de preferencias o sesiones de pago.
Redirección al proceso de pago.
Recepción de notificaciones.
Validación de notificaciones.
Actualización del estado de los pagos.
Prevención de pagos duplicados.
2.4. Control de versiones
Git.
GitHub.

Se utilizará Git para el control de versiones y GitHub como repositorio central del proyecto.

3. Arquitectura del sistema
3.1. Arquitectura general

El sistema utilizará una arquitectura organizada por responsabilidades.

Se distinguirán cuatro componentes principales:

Frontend.
Backend mediante Supabase.
API y funciones de servidor.
Servicios externos.
3.2. Frontend

Implementado con Next.js, React y TypeScript.

Responsabilidades:

Presentar la tienda.
Mostrar productos y categorías.
Administrar la interacción con el carrito.
Permitir el registro y autenticación.
Presentar información de pedidos.
Facilitar las operaciones administrativas según los permisos del usuario.

El frontend nunca será considerado una fuente confiable para validar precios, inventario, permisos o estados de pago.

3.3. Backend mediante Supabase

Supabase será responsable de:

Autenticación de usuarios.
Base de datos PostgreSQL.
Políticas RLS.
Persistencia de información.
Funciones de base de datos.
Operaciones transaccionales.

Las operaciones sensibles deberán ejecutarse mediante mecanismos seguros del servidor o funciones controladas en PostgreSQL.

3.4. API y funciones de servidor

Next.js dispondrá de Route Handlers y funciones de servidor para centralizar operaciones que requieran validación y control.

Responsabilidades:

Validar datos recibidos.
Comprobar permisos.
Consultar información.
Ejecutar operaciones de negocio.
Crear pedidos.
Gestionar solicitudes de pago.
Procesar webhooks.
Registrar errores y eventos relevantes.

No se permitirá confiar en datos críticos enviados directamente por el navegador.

3.5. Servicios externos

Mercado Pago

Será el proveedor externo encargado de procesar los pagos.

La comunicación con Mercado Pago deberá realizarse exclusivamente desde el servidor cuando involucre credenciales privadas.

4. Base de datos

La base de datos utilizará PostgreSQL mediante Supabase.

Se priorizará la integridad referencial, la normalización y el uso de restricciones para proteger la información.

4.1. Usuarios

Se utilizará Supabase Auth para administrar las credenciales y sesiones.

La información adicional del usuario se almacenará en una tabla de perfiles.

4.2. Tablas principales
profiles

Almacena información adicional de los usuarios.

Campos propuestos:

id: UUID, relacionado con auth.users.
full_name: nombre completo.
phone: teléfono.
created_at: fecha de creación.
updated_at: fecha de actualización.
roles

Define los roles disponibles.

Campos:

id.
name.
description.

Roles iniciales:

customer.
admin.

La asignación de roles deberá estar protegida y no podrá ser modificada libremente por el usuario.

user_roles

Relaciona usuarios con sus roles.

Campos:

user_id.
role_id.
created_at.
categories

Almacena las categorías de productos.

Campos:

id.
name.
slug.
description.
is_active.
created_at.
updated_at.
products

Almacena los productos disponibles en la tienda.

Campos:

id.
category_id.
name.
slug.
description.
price.
image_url.
is_active.
created_at.
updated_at.

Los precios deberán almacenarse utilizando un tipo numérico apropiado, nunca números de punto flotante para cálculos monetarios.

inventory

Controla las existencias.

Campos:

id.
product_id.
quantity_available.
updated_at.

La cantidad disponible nunca podrá ser negativa.

carts

Representa el carrito de un usuario.

Campos:

id.
user_id.
status.
created_at.
updated_at.
cart_items

Contiene los productos agregados al carrito.

Campos:

id.
cart_id.
product_id.
quantity.
created_at.
updated_at.

La cantidad deberá ser un entero positivo.

orders

Representa los pedidos realizados.

Campos:

id.
user_id.
status.
subtotal.
total.
idempotency_key.
created_at.
updated_at.

Los pedidos deberán conservar una copia de los datos comerciales relevantes al momento de la compra.

order_items

Almacena los productos asociados a cada pedido.

Campos:

id.
order_id.
product_id.
product_name.
unit_price.
quantity.
subtotal.

Los precios y nombres deberán representar los valores confirmados al crear el pedido, no los valores actuales del catálogo.

payments

Almacena la información de los pagos.

Campos:

id.
order_id.
provider.
provider_payment_id.
status.
amount.
currency.
idempotency_key.
created_at.
updated_at.

Se deberá establecer una estrategia de unicidad para evitar registrar dos veces el mismo pago externo.

webhook_events

Registra los eventos recibidos de proveedores externos.

Campos:

id.
provider.
event_id.
event_type.
processing_status.
payload.
received_at.
processed_at.

Se deberá garantizar la unicidad del identificador de evento cuando el proveedor lo proporcione.

4.3. Relaciones principales
Un usuario puede tener un perfil.
Un usuario puede tener uno o varios roles.
Una categoría puede tener muchos productos.
Un producto tiene un registro de inventario.
Un usuario puede tener carritos.
Un carrito contiene múltiples productos.
Un usuario puede realizar múltiples pedidos.
Un pedido contiene múltiples elementos.
Un pedido puede tener registros de pagos.
Un proveedor puede generar múltiples eventos de webhook.
4.4. Integridad de datos

Se implementarán:

Claves primarias.
Claves foráneas.
Restricciones UNIQUE.
Restricciones CHECK.
Índices para consultas frecuentes.
Restricciones de cantidades y valores monetarios.
Operaciones transaccionales para procesos críticos.

Las operaciones que involucren inventario y creación de pedidos deberán garantizar consistencia ante solicitudes concurrentes.

5. Seguridad

La seguridad deberá aplicarse tanto en el frontend como en el backend y la base de datos.

5.1. Autenticación

Se utilizará Supabase Auth.

Se deberá:

Validar sesiones.
Proteger las rutas privadas.
Gestionar correctamente el cierre de sesión.
Verificar la identidad del usuario en operaciones protegidas.
5.2. Autorización

Se utilizará un sistema de roles.

Customer:

Consultar productos activos.
Administrar su carrito.
Crear pedidos.
Consultar sus propios pedidos.

Admin:

Administrar productos.
Administrar categorías.
Gestionar inventario.
Consultar pedidos.
Ejecutar operaciones administrativas autorizadas.

Los permisos deberán comprobarse en el servidor y mediante políticas RLS cuando corresponda.

5.3. Row Level Security

RLS deberá habilitarse en todas las tablas expuestas mediante la API de Supabase.

Principios:

Los usuarios solo pueden consultar sus propios datos privados.
Los clientes no pueden modificar sus roles.
Los clientes no pueden alterar directamente el inventario.
Los clientes no pueden modificar el estado de sus pagos.
Los clientes no pueden cambiar los totales de pedidos confirmados.
Las operaciones administrativas requieren autorización explícita.

No se considerará que ocultar botones en el frontend sea una medida de seguridad.

5.4. Validación del servidor

Todos los datos recibidos deberán validarse en el servidor.

Se deberán comprobar:

Tipos de datos.
Campos obligatorios.
Formatos.
Cantidades.
Existencias.
Precios.
Propiedad de los recursos.
Permisos.
Estados permitidos.

El precio enviado por el cliente nunca será utilizado como precio definitivo de una compra.

5.5. Protección de credenciales

Las credenciales deberán almacenarse en variables de entorno.

Nunca se deberá:

Exponer la clave service_role de Supabase.
Exponer el access token de Mercado Pago.
Publicar secretos en GitHub.
Incluir credenciales privadas en componentes del frontend.
6. Reglas de negocio
6.1. Inventario
No se podrán vender productos sin existencias.
La cantidad solicitada deberá ser positiva.
El inventario no podrá quedar negativo.
Las modificaciones de inventario deberán realizarse en operaciones controladas.
Las compras concurrentes deberán manejarse de forma transaccional.
6.2. Pedidos
Un pedido debe pertenecer a un usuario.
Un pedido debe contener al menos un producto.
Los precios se obtendrán desde la base de datos.
El total será calculado en el servidor.
No se permitirán pedidos duplicados por reintentos de una misma operación.
Los pedidos deberán conservar los datos históricos de los productos comprados.
6.3. Idempotencia

Las operaciones críticas deberán implementar mecanismos de idempotencia.

Se aplicará especialmente a:

Creación de pedidos.
Creación de pagos.
Procesamiento de webhooks.
Confirmación de transacciones.

Las claves de idempotencia deberán almacenarse y tener restricciones de unicidad dentro de su ámbito correspondiente.

Una solicitud repetida con la misma clave no deberá generar una nueva operación comercial.

6.4. Pagos
Los pagos se procesarán mediante Mercado Pago.
El estado del pago no podrá ser definido por el frontend.
La confirmación deberá proceder de una notificación validada o de una consulta autenticada al proveedor.
Se deberá comprobar que el importe y la moneda coincidan con el pedido.
No se podrán registrar dos veces los mismos pagos externos.
Los cambios de estado deberán respetar las transiciones permitidas.

Estados iniciales propuestos:

pending.
approved.
rejected.
cancelled.
refunded.
6.5. Webhooks

Los webhooks deberán:

Recibir la notificación.
Validar su autenticidad mediante el mecanismo oficial de Mercado Pago.
Identificar el evento.
Evitar procesamientos duplicados.
Consultar la información del pago al proveedor cuando corresponda.
Verificar el importe y la relación con el pedido.
Actualizar el estado mediante una operación controlada.
Registrar el resultado del procesamiento.

La recepción de un webhook nunca deberá considerarse, por sí sola, prueba suficiente de que un pago fue aprobado.

6.6. Consistencia transaccional

La creación de pedidos y la modificación del inventario deberán tratarse como operaciones atómicas.

Se utilizarán funciones PostgreSQL o mecanismos transaccionales equivalentes para garantizar que:

No se creen pedidos incompletos.
No se descuenten existencias dos veces.
No se produzcan cantidades negativas.
No se confirmen compras sin disponibilidad.

La política de reserva y liberación de inventario deberá definirse antes de implementar el flujo definitivo de pagos.

7. Fases de desarrollo

El proyecto se desarrollará de forma incremental.

No se deberá comenzar una fase nueva hasta comprobar que la anterior funciona correctamente.

Fase 1. Configuración

Objetivos:

Crear el proyecto Next.js.
Configurar React y TypeScript.
Configurar Tailwind CSS.
Configurar ESLint.
Configurar variables de entorno.
Crear el repositorio Git.
Configurar la conexión con GitHub.

Criterios de aceptación:

El proyecto inicia correctamente.
TypeScript funciona.
Tailwind funciona.
El repositorio está configurado.
No existen secretos en el repositorio.
Fase 2. Base de datos

Objetivos:

Crear el proyecto Supabase.
Diseñar las migraciones.
Crear las tablas.
Definir relaciones.
Implementar restricciones.
Configurar índices.
Configurar RLS.

Criterios de aceptación:

Las migraciones se ejecutan correctamente.
Las relaciones son consistentes.
Las políticas RLS están verificadas.
No existen accesos no autorizados conocidos.
Fase 3. Autenticación

Objetivos:

Integrar Supabase Auth.
Implementar registro.
Implementar inicio de sesión.
Implementar cierre de sesión.
Crear perfiles.
Implementar roles.
Proteger rutas.

Criterios de aceptación:

Los usuarios pueden autenticarse.
Las sesiones se gestionan correctamente.
Las rutas protegidas verifican la sesión.
Los permisos se comprueban en el servidor.
Fase 4. Catálogo

Objetivos:

Listar productos.
Mostrar detalles.
Consultar categorías.
Implementar filtros básicos.
Implementar vistas administrativas para productos.

Criterios de aceptación:

Se muestran productos activos.
Los datos proceden de Supabase.
Los usuarios no autorizados no pueden administrar el catálogo.
Fase 5. Carrito

Objetivos:

Agregar productos.
Modificar cantidades.
Eliminar productos.
Consultar el carrito.
Calcular subtotales.

Criterios de aceptación:

Se valida la cantidad.
Se comprueba la disponibilidad.
Los datos del carrito pertenecen al usuario.
Los precios definitivos se verifican en el servidor.
Fase 6. Pedidos

Objetivos:

Crear pedidos.
Generar elementos del pedido.
Calcular totales.
Controlar inventario.
Implementar idempotencia.

Criterios de aceptación:

No se venden productos sin existencias.
No se crean pedidos duplicados.
Los totales se calculan en el servidor.
El inventario se actualiza de manera transaccional.
Fase 7. Pagos

Objetivos:

Integrar Mercado Pago.
Crear operaciones de pago.
Gestionar respuestas.
Implementar webhooks.
Validar eventos.
Actualizar estados.

Criterios de aceptación:

Las credenciales permanecen en el servidor.
Los pagos se relacionan correctamente con los pedidos.
Los webhooks se validan.
Los eventos repetidos no duplican operaciones.
Los importes se verifican.
Fase 8. Administración

Objetivos:

Crear panel administrativo.
Gestionar productos.
Gestionar categorías.
Gestionar inventario.
Consultar pedidos.
Consultar pagos.

Criterios de aceptación:

Solo administradores autorizados acceden al panel.
Las operaciones se validan en el servidor.
Los cambios quedan correctamente registrados.
Fase 9. Pruebas y despliegue

Objetivos:

Ejecutar pruebas unitarias.
Ejecutar pruebas de integración.
Ejecutar pruebas de seguridad.
Probar flujos completos.
Configurar producción.
Desplegar la aplicación.

Criterios de aceptación:

Los módulos principales funcionan.
Las operaciones críticas están probadas.
Las migraciones están controladas.
Las variables de entorno están configuradas.
No existen errores críticos conocidos.
8. Estrategia de pruebas

Se deberán implementar pruebas para:

Autenticación
Registro.
Inicio de sesión.
Cierre de sesión.
Acceso no autorizado.
Catálogo
Consulta de productos.
Productos inactivos.
Categorías.
Permisos administrativos.
Carrito
Agregar productos.
Actualizar cantidades.
Eliminar productos.
Validar existencias.
Pedidos
Creación correcta.
Inventario insuficiente.
Solicitudes concurrentes.
Reintentos.
Idempotencia.
Pagos
Pago aprobado.
Pago rechazado.
Notificación inválida.
Webhook repetido.
Importe incorrecto.
Identificador de pago duplicado.
Seguridad
Acceso entre usuarios.
Escalada de privilegios.
Modificación no autorizada de roles.
Exposición de información privada.
Acceso indebido a operaciones administrativas.
9. Despliegue y configuración

El entorno de desarrollo deberá utilizar variables de entorno independientes del entorno de producción.

Variables iniciales propuestas:

NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
MERCADOPAGO_ACCESS_TOKEN
MERCADOPAGO_WEBHOOK_SECRET
NEXT_PUBLIC_APP_URL

Las variables privadas nunca deberán utilizar el prefijo NEXT_PUBLIC_.

Se deberá mantener un archivo .env.example sin credenciales reales.

Las migraciones deberán mantenerse versionadas en Git.

10. Decisiones arquitectónicas

Las siguientes decisiones son obligatorias:

Next.js será el framework principal.
TypeScript será el lenguaje de desarrollo.
Supabase será la plataforma backend.
PostgreSQL será la base de datos.
RLS protegerá el acceso a los datos.
Las operaciones críticas se ejecutarán en el servidor o en funciones transaccionales de base de datos.
Mercado Pago será el proveedor de pagos.
Los webhooks deberán validarse.
Los pedidos y pagos deberán implementar idempotencia.
El inventario deberá mantener integridad transaccional.
El frontend no será una fuente confiable de información comercial.
Las funcionalidades adicionales deberán aprobarse antes de implementarse.
11. Criterio de finalización

El proyecto se considerará funcionalmente terminado cuando:

Los usuarios puedan registrarse e iniciar sesión.
El catálogo permita consultar productos.
El carrito permita gestionar compras.
El sistema cree pedidos correctamente.
El inventario se mantenga consistente.
Mercado Pago procese pagos.
Los webhooks se validen.
Se eviten pedidos y pagos duplicados.
El administrador pueda gestionar la tienda.
Las pruebas principales estén aprobadas.
La aplicación pueda desplegarse en un entorno de producción.

Fin del documento SDD.