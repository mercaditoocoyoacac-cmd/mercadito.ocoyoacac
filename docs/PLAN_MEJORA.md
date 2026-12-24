# Plan de mejora Mercadito Ocoyoacac

Estado de avance. Actualizar al cerrar cada tanda.

## Fase 0 · Seguridad urgente

| Tarea | Estado | Notas |
|---|---|---|
| IP de confianza con `x-real-ip` o último salto de `x-forwarded-for` | Hecho en código | Helper `src/lib/client-ip.ts`, usado en 10 puntos |
| Contraseña mínima de restablecimiento en 8 caracteres | Hecho en código | Igual que el registro. Subir a 12 requiere decisión de producto |
| Validación de estado en entrega de pedidos con envío | Hecho en código | Recoger: `CONFIRMED` o `READY`. Entregar: `OUT_FOR_DELIVERY` |
| Overrides de dependencias vulnerables | Hecho en código | `pnpm-workspace.yaml`. Altas y críticas de 48 a 2 |
| Dependencias altas restantes `deepmerge-ts` y `effect` | Pendiente | Vienen de Prisma. Requiere actualizar Prisma en tanda propia |
| Upstash Redis configurado en Vercel | **Pendiente, acción del dueño** | Plan gratuito. Variables `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` |
| Rotar contraseña de Neon | **Pendiente, acción del dueño** | Tras el incidente de cuota |
| Alerta de presupuesto en Upstash, Resend y Sentry | **Pendiente, acción del dueño** | Antes de pasar a planes de pago |
| Content-Security-Policy | Diferido a Fase 1 | Requiere un endpoint de reportes |

Verificación: `tsc` sin errores, `next build` compilado, `pnpm audit --prod` con 0 críticas y 0 altas en código de la app.

## Fase 1 · Red de pruebas
- Pruebas unitarias: totales del carrito, reglas de cancelación, validación de códigos, guardado de variantes.
- End-to-end con Playwright: compra, entrega, cancelación, respuesta de soporte.
- Base de datos para pruebas local (Docker), no Neon, para no gastar CU-horas.
- CI en GitHub Actions: `tsc`, lint, pruebas.
- Meta: lint sin errores.

## Fase 2 · Refactor
- Un solo formulario de producto para admin y vendedor.
- Un solo módulo de límites de intentos (`src/lib/rate-limit.ts`; eliminar `src/server/rateLimit.ts` cuando no tenga usos).
- Eliminar código muerto (`src/components/delivery/DeliveryOrders.tsx`) y el `OfflineDetector` duplicado.
- Dividir componentes de más de 700 líneas.

## Fase 3 · Experiencia y operación
- Nombres distintos para el código de la tienda y el del cliente.
- Correo transaccional configurado.
- Monitoreo de errores.
- Auditoría de accesibilidad con axe.

## Historial de tandas
- Fase 0, tanda 1: cambios listos sin commit. Pendiente decidir commit, push y deploy.
