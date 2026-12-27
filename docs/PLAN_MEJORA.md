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

| Tarea | Estado | Notas |
|---|---|---|
| Vitest con pruebas unitarias | Hecho en código | `pnpm test`. 25 pruebas en `tests/unit/` |
| Reglas de cancelación | Hecho | `orderCancellation.test.ts` |
| Reglas de códigos de entrega | Hecho | Extraída a `src/lib/deliveryCodeRules.ts` |
| IP de confianza | Hecho | `clientIp.test.ts` |
| Distancia, tarifa y zona | Hecho | `geo.test.ts` |
| Dominio canónico | Hecho | `appUrl.test.ts` |
| CI en GitHub Actions | Hecho en código | `.github/workflows/ci.yml`: `tsc` y pruebas. Lint fuera hasta bajar sus errores |
| Precios y totales del checkout | Hecho en código | `src/lib/pricing.ts`, 13 pruebas. Checkout y vista previa de cupón usan la misma regla |
| Guardado de variantes | Hecho en código | `src/server/productVariants.ts`, 6 pruebas. Admin y vendedor usan la misma función dentro de una transacción |
| Pruebas end-to-end con Playwright | Hecho en código | `pnpm test:e2e`, 6 pruebas de solo lectura en `tests/e2e/`. Por defecto `localhost:3000`; con `PLAYWRIGHT_BASE_URL` corren contra producción |
| Restablecimiento: mínimo 8 caracteres en la página | Hecho en código | Quedaba `minLength={6}` del paso de Fase 0 |
| Meta: lint sin errores | Pendiente | 68 errores y 118 advertencias. Se atiende en Fase 2 |

Fase 1 cerrada en código: 44 pruebas unitarias y 6 end-to-end. Pendiente de subir: el workflow de CI (`.github/workflows/ci.yml`) por el permiso `workflow` del token.

Nota: `brace-expansion` se quitó de los overrides porque la versión 5 rompía ESLint (`minimatch` 3 la necesita en la versión anterior).

## Fase 2 · Refactor

| Tarea | Estado | Notas |
|---|---|---|
| Un solo módulo de límites de intentos | Hecho en código | `src/lib/rate-limit.ts`. Checkout y distancia de envío migrados; `src/server/rateLimit.ts` eliminado |
| Código muerto y duplicado | Hecho en código | Eliminados `DeliveryOrders.tsx` (sin usos) y el stub `OfflineDetector` de `ui/`. Queda el real en `layout.tsx` |
| Errores de lint sin regla de React | Hecho en código | `jsx-key` en carrito, `purity` en supervisión (ahora con reloj de estado), 8 comillas en JSX |
| Regla `react-hooks/set-state-in-effect` | Decisión | Bajada a advertencia. Son cargas de datos al montar (patrón válido). Refactor a fondo queda para una tanda propia |
| `any` (31 errores) | Hecho en código | Tipos de Prisma en `informes.ts` y pedidos; `Toast`, `PWA`, `geo`, `Dialog` tipados |
| Bug: respuesta de `POST /api/vendor/store` vacía | Hecho en código | El `select` no traía los campos que la respuesta devolvía; el `as any` lo ocultaba. Ahora coinciden |
| `HelpTip` duplicado (3 copias) | Hecho en código | `src/components/ui/HelpTip.tsx` |
| Un solo formulario de producto para admin y vendedor | Pendiente | Tres formularios: `admin/productos` (`ProductForm`), `vendor/productos/nuevo` y `vendor/productos/[id]`. Requiere unificar campos y guardado; probar en navegador |
| Archivos de más de 700 líneas | Hecho en código | Ningún archivo de `src` pasa de 700 líneas. Cortes en `src/components/cart/` (carrito), `src/components/layout/` (NavBar), `src/components/admin/informes/`, `admin/cupones/`, `admin/delivery/`, `admin/productos/` y `vendor/productos/` (tipos y piezas internas) |

Estado: lint 0 errores (138 advertencias); `tsc` sin errores; 44 pruebas unitarias en verde. Pendiente para una tanda propia: el formulario unificado de producto (requiere probar guardado en navegador). Los cortes de archivos grandes no tienen pruebas interactivas; conviene revisar carrito, NavBar y formularios en producción.

## Fase 3 · Experiencia y operación
- Nombres distintos para el código de la tienda y el del cliente.
- Correo transaccional configurado.
- Monitoreo de errores.
- Auditoría de accesibilidad con axe.

## Historial de tandas
- Fase 0, tanda 1: commit `c3bd21c`, desplegada (`dpl_EGnjun6mL6zURZgsNobzhhoEmGR2`).
- Fase 1, tanda 1: commit `c5ea3a7`, desplegada (`dpl_6htBk1en6MFH9zGY3urAPwPahWEb`).
- Fase 1, tanda 2: precios del checkout en función pura y vista previa de cupón alineada con el checkout (antes ignoraba promociones). Sin commit todavía.
- CI: el commit `e41622e` (workflow) está solo en local porque el token no tiene el permiso `workflow`.
