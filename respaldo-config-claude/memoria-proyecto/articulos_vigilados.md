---
name: articulos-vigilados
description: "10-oct-2026 idea Alejandro - interruptor Vigilar por articulo: siempre a Por revisar, sigue contando normal; en produccion desde 16-oct"
metadata:
  node_type: memory
  type: project
  originSessionId: 75dd7d3b-772d-4b2b-bfe2-31950590f40c
  modified: 2026-10-10T20:27:16.548Z
---

"Vigilar: mandar siempre a revision" (Catalogo > Editar > Opciones avanzadas) + motivo opcional. Para articulos FRECUENTES de los que de pronto hay dudas (ej. "Gas compras"): siguen contando en gasto, Stock y precios, pero cada ticket que los trae va a **Por revisar** (Alejandro eligio Por revisar, NO Fraude). El segundo revisor IA nunca lo aprueba. Es aparte de `uso` (Ocasional saca de Stock/precios; No autorizado va a Fraude).

Estado 16-oct: TODO EN PRODUCCION (migraciones 099 + 100, edge functions procesar v61 / reprocesar v29 / revisor-ia v8, pantalla en main). La 100 hace que unificar conserve Vigilar.

**Why:** Alejandro quiere monitorear compras puntuales sin sacarlas del inventario ni marcarlas como fraude.
**How to apply:** la regla vive en `_shared/uso-articulos.ts` (alerta `articulo_vigilado`); cualquier flujo nuevo que apruebe tickets solo debe respetarla. Huecos menores en PENDIENTES_APP.md #15. Ver [[articulos-no-autorizados]] y [[desplegar-desde-produccion]].
