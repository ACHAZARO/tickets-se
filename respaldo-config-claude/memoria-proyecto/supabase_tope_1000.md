---
name: supabase-tope-1000
description: Supabase/PostgREST corta cada respuesta a 1000 filas aunque el codigo pida .limit(8000); usar traerTodo() en tandas
metadata:
  node_type: memory
  type: project
  originSessionId: 1a857d6e-5fab-4dfb-89a8-bf76d1f1d35b
  modified: 2026-10-04T17:52:49.861Z
---

Verificado 2026-10-04 en tickets-se: pedir `ticket_items?limit=8000` devuelve exactamente 1000 filas. Junio (1066) y
julio (1150) 2026 con "Todas las sucursales" salian CORTOS en Gasto/Precios/Entradas/Stock/Cerebro y en el escaneo de
fraude. Arreglado en la rama `rediseno-pistache` con `frontend/lib/traer-todo.ts` (tandas de 1000 ordenadas por `id`).

**Why:** el error era silencioso: las pantallas mostraban numeros plausibles pero incompletos.
**How to apply:** toda consulta del frontend que pueda pasar de 1000 filas usa `traerTodo(() => consulta)`; nunca
confiar en `.limit(N)` con N > 1000. Las RPC que devuelven `jsonb` (resumen_tickets, reporte_tickets,
desglose_categoria) NO se cortan. Ver [[subidos-vs-oficiales-api]].
