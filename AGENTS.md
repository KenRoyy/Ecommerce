AGENTS.md
Instrucciones para agentes de desarrollo

Proyecto: Tienda Online de Productos Físicos
Documento de referencia: SDD.md
Versión: 1.0

1. Regla principal

Antes de realizar cualquier modificación o escribir código, debes leer completamente el archivo SDD.md.

Este documento define la arquitectura, tecnologías, funcionalidades, reglas de negocio y fases de desarrollo.

El archivo SDD.md es la fuente principal de verdad del proyecto.

No debes implementar funcionalidades que contradigan sus especificaciones.

Si existe una contradicción, ambigüedad o información insuficiente, debes detenerte y comunicarla antes de tomar decisiones importantes.

2. Stack tecnológico obligatorio

Utiliza exclusivamente el stack definido para el proyecto:

Next.js.
React.
TypeScript.
Tailwind CSS.
Supabase.
PostgreSQL.
Supabase Auth.
Supabase RLS.
Mercado Pago.
Git.
GitHub.

No introduzcas frameworks, bibliotecas o servicios adicionales sin justificar su necesidad y solicitar aprobación.

Puedes proponer dependencias auxiliares cuando sean necesarias, pero no debes incorporarlas automáticamente si modifican significativamente la arquitectura.

3. Arquitectura

Debes respetar la separación de responsabilidades.

Frontend

Responsable de:

Interfaces.
Componentes.
Navegación.
Formularios.
Interacciones.
Visualización de datos.

El frontend no debe calcular ni decidir información comercial definitiva.

Backend

Responsable de:

Validaciones.
Autorización.
Reglas de negocio.
Operaciones críticas.
Comunicación con servicios externos.
Gestión de pedidos.
Gestión de pagos.
Base de datos

Responsable de:

Persistencia.
Relaciones.
Integridad.
Restricciones.
Seguridad mediante RLS.
Operaciones transaccionales.

No mezcles responsabilidades ni coloques lógica crítica exclusivamente en componentes visuales.

4. Organización del código

Mantén una estructura modular, clara y escalable.

La estructura inicial recomendada es:

text
project/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (store)/
│   │   ├── admin/
│   │   └── api/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   ├── features/
│   │   ├── auth/
│   │   ├── products/
│   │   ├── categories/
│   │   ├── cart/
│   │   ├── orders/
│   │   ├── payments/
│   │   └── admin/
│   ├── lib/
│   │   ├── supabase/
│   │   ├── validations/
│   │   └── utils/
│   ├── services/
│   ├── types/
│   └── config/
├── supabase/
│   ├── migrations/
│   ├── seed.sql
│   └── tests/
├── public/
├── tests/
├── .env.example
├── .gitignore
├── AGENTS.md
├── SDD.md
└── package.json


Esta estructura es una propuesta inicial. Puedes adaptarla a las convenciones de Next.js, siempre que conserves la separación de responsabilidades.

No crees carpetas o archivos innecesarios.

5. Reglas de programación

Debes cumplir las siguientes reglas:

Utilizar TypeScript.
Evitar el uso de any.
Definir tipos e interfaces cuando corresponda.
Mantener componentes pequeños y reutilizables.
Evitar duplicación de código.
Separar lógica de negocio de la interfaz.
Centralizar validaciones.
Gestionar errores explícitamente.
Utilizar nombres descriptivos.
Mantener un código legible y mantenible.
Evitar funciones innecesariamente complejas.
No utilizar datos simulados como sustituto de funcionalidades reales sin autorización.

Utiliza las convenciones de Next.js para Server Components, Client Components, Route Handlers y Server Actions según corresponda.

No conviertas componentes en Client Components si no necesitan interactividad del navegador.

6. Seguridad obligatoria

La seguridad no es opcional.

Autenticación
Utiliza Supabase Auth.
Comprueba las sesiones en el servidor.
Protege las rutas privadas.
No confíes únicamente en las comprobaciones del frontend.
Autorización
Implementa roles.
Verifica permisos en el servidor.
Protege las operaciones administrativas.
No permitas que los clientes modifiquen sus propios privilegios.
RLS
Habilita RLS en las tablas expuestas.
Crea políticas específicas.
Evita políticas demasiado permisivas.
Comprueba los permisos de lectura, inserción, actualización y eliminación.
Credenciales

Nunca debes:

Exponer SUPABASE_SERVICE_ROLE_KEY.
Exponer MERCADOPAGO_ACCESS_TOKEN.
Exponer secretos de webhooks.
Guardar credenciales reales en Git.
Incluir claves privadas en código del frontend.
Validación

Valida siempre los datos en el servidor.

No confíes en:

Precios enviados por el navegador.
Totales calculados por el frontend.
Roles enviados por el cliente.
Cantidades de inventario enviadas por el cliente.
Estados de pago enviados por el cliente.
7. Reglas críticas de negocio

Estas reglas deben cumplirse en todos los módulos relacionados.

Inventario
Nunca permitir existencias negativas.
Nunca vender productos sin disponibilidad.
Controlar operaciones concurrentes.
Utilizar transacciones o funciones PostgreSQL para operaciones críticas.
Evitar descuentos duplicados de inventario.
Pedidos
Validar los productos desde la base de datos.
Calcular los precios en el servidor.
Calcular los totales en el servidor.
Guardar los precios históricos.
Evitar pedidos duplicados mediante idempotencia.
Pagos
Utilizar Mercado Pago.
Mantener las credenciales en el servidor.
Verificar la relación entre pago y pedido.
Validar importes y moneda.
Evitar pagos duplicados.
No confiar en las redirecciones del navegador para confirmar pagos.
Webhooks
Validar la autenticidad de las notificaciones.
Evitar procesar eventos repetidos.
Consultar el estado real del pago cuando corresponda.
Registrar los eventos recibidos.
Controlar las transiciones de estado.
Gestionar errores y reintentos.

No implementes estas reglas únicamente mediante validaciones visuales.

8. Gestión de base de datos

Toda modificación estructural deberá realizarse mediante migraciones versionadas.

Debes:

Crear migraciones SQL.
Mantener las relaciones.
Implementar restricciones.
Definir índices necesarios.
Habilitar RLS.
Documentar las funciones SQL.
Evitar cambios manuales no registrados.

Nunca elimines tablas, columnas o datos existentes sin comprobar las dependencias y solicitar autorización cuando exista riesgo de pérdida de información.

No modifiques directamente la base de datos de producción durante el desarrollo.

9. Desarrollo por fases

Debes trabajar estrictamente en el siguiente orden:

Configuración del proyecto.
Base de datos.
Autenticación.
Catálogo.
Carrito.
Pedidos.
Pagos.
Administración.
Pruebas y despliegue.
Regla de avance

No debes comenzar una fase nueva hasta cumplir los criterios de aceptación de la fase actual.

Al finalizar cada fase debes:

Resumir lo implementado.
Enumerar los archivos creados o modificados.
Explicar las decisiones técnicas importantes.
Ejecutar las pruebas correspondientes.
Informar los resultados.
Identificar errores pendientes.
Confirmar si la fase puede considerarse terminada.

No marques una fase como completada si existen errores críticos o pruebas relevantes sin ejecutar.

10. Pruebas obligatorias

Debes probar cada módulo antes de continuar.

Prioriza las pruebas de:

Autenticación.
Autorización.
Acceso entre usuarios.
RLS.
Validaciones.
Inventario.
Pedidos.
Idempotencia.
Pagos.
Webhooks.

Para operaciones críticas, considera escenarios de concurrencia y reintentos.

No elimines pruebas para conseguir que una implementación pase artificialmente.

No afirmes que algo funciona si no has ejecutado las comprobaciones correspondientes.

11. Gestión de errores

Debes implementar un manejo consistente de errores.

No mostrar información sensible al usuario.
Registrar errores relevantes en el servidor.
Diferenciar errores de validación y errores internos.
Evitar exponer consultas SQL, secretos o trazas internas.
Proporcionar respuestas controladas desde la API.

No ocultes errores utilizando bloques catch vacíos.

12. Dependencias

Antes de instalar una dependencia:

Comprueba si realmente es necesaria.
Verifica si el stack actual ya ofrece esa funcionalidad.
Evalúa su compatibilidad con Next.js y TypeScript.
Evita instalar paquetes redundantes.
Explica su propósito.

No actualices dependencias principales sin comprobar su impacto.

13. Git y control de versiones

Mantén un historial organizado.

Utiliza commits descriptivos, por ejemplo:

feat: implement authentication
feat: add product catalog
feat: implement shopping cart
feat: create order management
feat: integrate Mercado Pago
fix: prevent duplicate orders
test: add inventory transaction tests
refactor: improve product services

No incluyas:

Archivos .env.
Credenciales.
Tokens.
Información sensible.
Archivos temporales innecesarios.

No realices operaciones destructivas sobre ramas o commits sin autorización.

14. Restricciones de implementación

Está prohibido:

Inventar funcionalidades.
Cambiar el stack sin autorización.
Omitir validaciones de seguridad.
Desactivar RLS para simplificar el desarrollo.
Exponer claves privadas.
Confiar en el frontend para operaciones críticas.
Simular pagos como si fueran reales.
Confirmar pedidos sin validar existencias.
Confirmar pagos sin verificar al proveedor.
Duplicar operaciones por falta de idempotencia.
Saltar fases de desarrollo.
Continuar cuando existan errores críticos sin resolver.

Si una funcionalidad no está especificada en el SDD, debes solicitar aclaración antes de implementarla.

15. Forma de trabajar

En cada tarea debes seguir este procedimiento:

Paso 1. Analizar
Leer el SDD.
Leer este archivo.
Revisar la estructura existente.
Identificar la fase actual.
Revisar las implementaciones relacionadas.
Paso 2. Planificar
Identificar el objetivo.
Definir los archivos afectados.
Determinar las dependencias.
Identificar riesgos.
Proponer una implementación.
Paso 3. Implementar
Trabajar únicamente en el alcance autorizado.
Respetar la arquitectura.
Seguir las reglas de seguridad.
Evitar modificaciones innecesarias.
Paso 4. Probar
Ejecutar las pruebas pertinentes.
Ejecutar verificaciones de TypeScript.
Ejecutar ESLint.
Corregir los errores encontrados.
Paso 5. Informar

Entregar un resumen con:

Funcionalidad implementada.
Archivos modificados.
Decisiones técnicas.
Pruebas ejecutadas.
Resultados.
Problemas pendientes.
Estado de la fase.
16. Comportamiento ante dudas

Si encuentras una decisión que no está definida:

No inventes una solución comercial.
No cambies la arquitectura por iniciativa propia.
Identifica la información faltante.
Explica las alternativas técnicas.
Solicita aprobación antes de implementar cambios que afecten al diseño o las reglas de negocio.

Puedes tomar decisiones menores de implementación que no alteren el alcance, siempre que respeten las convenciones existentes.

17. Instrucción inicial para OpenCode

Al iniciar el proyecto:

Lee completamente SDD.md.
Lee completamente AGENTS.md.
Inspecciona el repositorio.
Identifica qué fases están completadas y cuáles están pendientes.
No implementes funcionalidades todavía.
Presenta un diagnóstico inicial.
Propón el plan de trabajo correspondiente a la primera fase.

Espera la confirmación del usuario antes de iniciar la implementación.

Regla final: La prioridad es construir una tienda online segura, consistente y mantenible. La velocidad de desarrollo nunca debe estar por encima de la integridad de los datos, la seguridad o las reglas de negocio.

Fin de las instrucciones para agentes.