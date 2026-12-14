---
name: idea-sugerencias-precios
description: "Idea pendiente (4-oct): en Precios comparar por unidad base del insumo y que la IA sugiera tamano/comercio mas barato"
metadata:
  node_type: memory
  type: project
  originSessionId: 1a857d6e-5fab-4dfb-89a8-bf76d1f1d35b
  modified: 2026-10-04T19:02:28.306Z
---

Alejandro (2026-10-04), "lo dejamos para despues": en Precios, la alerta de "subida" engana cuando cambia el tamano.
Ej. Harina de trigo 1 kg a $37.50 vs 4 kg a $85.82 ($21.45/kg = 43% MAS BARATA) -> hoy sale como subida.

**Why:** el precio por presentacion no sirve para decidir compras; el por kg/lt/pz del insumo si.
**How to apply:** cuando se retome: (1) en Precios agrupar por insumo (076) y comparar en unidad base (lib/stock.mjs
baseDeRenglon/aUnidadBase); (2) la alerta de precio anomalo en procesar-ticket tambien deberia comparar por unidad base;
(3) seccion "Sugerencias" (IA): "compra la presentacion de 4 kg", "X sale mas barato en <comercio>". Ya existe la
comparacion por comercio en Configuracion > Comercios (rama rediseno-pistache). Ver [[insumos-presentaciones]].
