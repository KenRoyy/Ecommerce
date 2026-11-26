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
- Fase 2 (Base de datos): en desarrollo.

Las fases siguientes se desarrollan de forma incremental según el SDD.
