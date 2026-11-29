# Tienda Online

Tienda online de productos físicos construida con Next.js, React, TypeScript,
Tailwind CSS, Supabase (PostgreSQL, Auth y RLS) y Mercado Pago.

La especificación completa está en [SDD.md](./SDD.md) y las reglas de desarrollo
en [AGENTS.md](./AGENTS.md).

## Requisitos

- Node.js 20 o superior
- npm

## Puesta en marcha

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Crear el archivo de variables de entorno a partir del ejemplo:

   ```bash
   cp .env.example .env.local
   ```

   Completar los valores reales. Ningún archivo `.env` con credenciales debe
   confirmarse en Git.

3. Iniciar el servidor de desarrollo:

   ```bash
   npm run dev
   ```

   La aplicación queda disponible en http://localhost:3000.

## Comandos

| Comando             | Descripción                          |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Servidor de desarrollo               |
| `npm run build`     | Compilación de producción            |
| `npm run start`     | Servidor de producción               |
| `npm run lint`      | Análisis con ESLint                  |
| `npm run typecheck` | Verificación de tipos con TypeScript |

## Base de datos local

La base de datos se desarrolla con Supabase local, que requiere Docker Desktop
en ejecución. La CLI se usa mediante `npx`, sin añadir dependencias al proyecto.

| Comando                     | Descripción                                      |
| --------------------------- | ------------------------------------------------ |
| `npx supabase start`        | Levanta PostgreSQL, Auth, Storage y Studio local |
| `npx supabase status`       | Muestra URLs y claves del entorno local          |
| `npx supabase db reset`     | Reconstruye la base y aplica migraciones y seed  |
| `npx supabase test db`      | Ejecuta las pruebas SQL de `supabase/tests`      |
| `npx supabase stop`         | Detiene los contenedores                         |

Las migraciones están en `supabase/migrations` y se aplican en orden. No se
modifica la base de datos manualmente: todo cambio estructural debe quedar en
una migración versionada.

## Autenticación (Fase 3)

La aplicación usa Supabase Auth con correo y contraseña.

- Los formularios y las protecciones de rutas se implementan en el servidor.
- El trigger `on_auth_user_created` crea el perfil y asigna el rol `customer`.
- Las rutas privadas (`/account`, `/admin`, `/cart`, `/orders`) se validan con
  `requireUser` y `requireAdmin` en el servidor.
- El proxy de Next.js (`src/proxy.ts`) refresca la sesión y redirige las rutas
  privadas no autenticadas.

Variables de entorno para desarrollo local:

```bash
cp .env.example .env.local
# o, para desarrollo local:
# NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
# NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable local>
# SUPABASE_SERVICE_ROLE_KEY=<secret local>
# NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Para desarrollo local se recomienda usar `.env.development.local`; en producción
deben configurarse las variables reales sin exponer secretos.

### Asignación manual de administrador

El primer administrador no debe asignarse mediante registro público. Tras el
registro de `davidcocoj@gmail.com`, ejecutar manualmente en SQL:

```sql
insert into public.user_roles (user_id, role_id)
select u.id, r.id
from auth.users u
join public.roles r on r.name = 'admin'
where u.email = 'davidcocoj@gmail.com'
on conflict (user_id, role_id) do nothing;
```

## Catálogo (Fase 4)

- `/products` lista los productos activos y permite filtrar por categoría.
- `/products/[slug]` muestra el detalle del producto activo.
- `/categories` lista las categorías activas.
- `/admin/products` lista los productos visibles para administradores.

## Carrito (Fase 5)

- `/cart` requiere sesión y muestra los artículos del usuario autenticado.
- El detalle de producto permite agregar unidades al carrito.
- La cantidad se valida en el servidor y se contrasta con el inventario.
- Las políticas RLS impiden escribir en carritos ajenos, agregar productos
  inactivos o superar la disponibilidad.
- Los subtotales y el total se calculan en el servidor con los precios actuales;
  el pedido volverá a validar precios y existencias en la siguiente fase.

## Pedidos (Fase 6)

- `/cart` permite confirmar un pedido cuando todos los artículos están disponibles.
- La creación se ejecuta en la función PostgreSQL `create_order_from_cart`.
- El inventario se descuenta de forma transaccional al crear el pedido.
- Los pedidos guardan los nombres y precios históricos de los productos.
- El total se calcula en el servidor a partir de los precios de la base de datos.
- La idempotencia se aplica con una clave única por usuario y por operación.
- `/orders` lista los pedidos del usuario y `/orders/[id]` muestra su detalle.
- Los pedidos se crean en estado `pending`; la confirmación del pago corresponde
  a la fase de pagos.
- La liberación de inventario para pedidos cancelados o pagos rechazados se
  implementará en la fase de pagos.

## Estructura

```text
src/
├── app/          Rutas, layouts y Route Handlers
├── components/   Componentes de interfaz reutilizables
├── features/     Módulos por funcionalidad
├── lib/          Clientes, validaciones y utilidades
├── services/     Acceso a datos y lógica de servidor
├── types/        Tipos compartidos
└── config/       Configuración de la aplicación
supabase/
├── migrations/   Migraciones SQL versionadas
├── tests/        Pruebas de base de datos
└── seed.sql      Datos de desarrollo
tests/            Pruebas de la aplicación
```

## Estado

- Fase 1 (Configuración del proyecto): completada.
- Fase 2 (Base de datos): completada.
- Fase 3 (Autenticación): completada.
- Fase 4 (Catálogo): completada.
- Fase 5 (Carrito): completada.
- Fase 6 (Pedidos): completada en local; pendiente de validación visual en
  navegador y de despliegue.

Las fases siguientes se desarrollan de forma incremental según el SDD.
