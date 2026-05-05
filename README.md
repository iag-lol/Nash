# Maison Privée - Plataforma premium de contenido privado

Aplicación full-stack con Next.js + Supabase + Flow para suscripciones, compras individuales y donaciones.

## Stack

- Next.js (App Router) + TypeScript
- Supabase Auth (email/password + Google OAuth)
- PostgreSQL + RLS
- Supabase Storage privado + signed URLs
- Flow API (checkout + webhook)

## Funcionalidades implementadas

- Landing premium y feed tipo red social privada
- Registro, login, Google login y recuperación de contraseña
- Perfil de creadora y secciones públicas
- Checkout unificado para:
  - Suscripción mensual
  - Compra individual
  - Donación
- Webhook Flow para validar pago y activar acceso
- Panel privado de creadora con métricas y gestión base
- Esquema SQL completo con RLS y políticas
- Endpoint de signed URL con autorización backend

## Requisitos

- Node.js 20+
- Cuenta Supabase
- Cuenta Flow (sandbox o producción)

## Variables de entorno

Copia `.env.example` a `.env.local` y completa:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
FLOW_API_KEY=
FLOW_SECRET_KEY=
FLOW_BASE_URL=https://sandbox.flow.cl/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Base de datos y seguridad

1. Crea tu proyecto en Supabase.
2. Ejecuta la migración SQL:
   - `supabase/migrations/20260505_init_private_content_platform.sql`
3. Verifica que RLS quede activo en tablas y que exista bucket privado `private_media`.

## Configuración Auth

En Supabase Auth:

- Habilita proveedor Google.
- Configura Redirect URL:
  - `http://localhost:3000/auth/callback`
  - `https://tu-dominio.com/auth/callback`

## Configuración Flow

- Usa `FLOW_BASE_URL=https://sandbox.flow.cl/api` para pruebas.
- El endpoint webhook es:
  - `https://tu-dominio.com/api/flow/webhook`
- Flow enviará `token` por POST; backend consulta `payment/getStatus` y actualiza:
  - `payments`
  - `subscriptions` (si pago de suscripción)
  - `purchases` (si pago individual)
  - `donations` (si donación)

## Ejecutar

```bash
npm install
npm run dev
```

Abrir: `http://localhost:3000`

## Seed demo real en Supabase

Cuando configures tu `NEXT_PUBLIC_SUPABASE_URL` real (no `example.supabase.co`), ejecuta:

```bash
npm run seed:demo
```

Esto crea:

- Perfil de creadora con portada/avatar
- Publicaciones demo con imágenes y video
- Usuario admin
- Usuario premium con suscripción activa

Credenciales creadas por el seed:

- Admin: `admin@maisonprivee.local` / `AdminPro123!`
- Premium: `premium@maisonprivee.local` / `Premium123!`

## Rutas principales

- `/`
- `/login`
- `/register`
- `/profile`
- `/feed`
- `/post/[id]`
- `/subscribe`
- `/checkout`
- `/payment/success`
- `/payment/error`
- `/account`
- `/account/subscription`
- `/account/purchases`
- `/creator/dashboard`
- `/creator/posts`
- `/creator/posts/new`
- `/creator/payments`
- `/creator/subscribers`
- `/creator/settings`

## Seguridad implementada

- RLS por tabla con políticas por usuario/rol
- Control de acceso de contenido en backend
- Storage privado y signed URLs temporales
- Protección de rutas privadas con middleware
- Flujo de pagos validado por webhook

## Nota anti-copia

La app aplica medidas razonables (context menu off, drag off, overlays, URLs temporales),
pero no existe bloqueo 100% efectivo contra capturas de pantalla en navegadores.

## Pendientes recomendados para producción

- Watermark dinámica por usuario en imágenes/video
- Moderación avanzada de comentarios
- Colas/retries para webhook
- Auditoría y alertas de fraude/pagos
- Tests E2E de flujos de acceso y checkout
