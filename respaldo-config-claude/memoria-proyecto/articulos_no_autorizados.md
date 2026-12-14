---
name: articulos-no-autorizados
description: "05-oct-2026 decision Alejandro - articulos Ocasional / No autorizado, se decide por renglon, regla en la BD (094-096)"
metadata:
  node_type: memory
  type: project
  originSessionId: 1a857d6e-5fab-4dfb-89a8-bf76d1f1d35b
  modified: 2026-10-05T16:59:22.794Z
---

Etiquetas de articulo (catalogo_productos.uso): normal (sin etiqueta), **ocasional**, **no_autorizado** (en pantalla "No autorizado"; Alejandro prefirio ese nombre a "No lo usamos").

- Ocasional: cuenta como gasto; fuera de Stock/Entradas/precios/sugerencias; si reaparece el ticket va a Por revisar (un clic "Esta bien"); si va 3+ veces en 2 meses sugiere volverlo normal.
- No autorizado: SIEMPRE a Fraude aunque antes se haya aprobado. Se decide SOLO EL RENGLON (ticket_items.autorizacion pendiente/aprobado/rechazado). Aprobado = gasto extra (cuenta_opciones.categoria_extra_id o "Extras"). No aprobado = no cuenta, queda por justificar. Pendiente tampoco cuenta hasta decidir.
- Al marcar se ofrece revisar compras ANTERIORES (por si un admin nuevo hereda la operacion y el anterior no era honrado).
- Opcion por negocio: avisar al gerente en su siguiente sesion (edge avisos-gerente); texto con "reponer o se tomara como hurto" lo pidio Alejandro.
- La regla vive en la BD (trigger 096), no en pantallas. La IA sigue reconociendo el articulo; la regla lo manda a revision.

**Why:** cachar compras que no son de la operacion y compras de una vez sin ensuciar inventario ni precios.
**How to apply:** cualquier suma nueva de gasto debe filtrar `autorizacion in ('normal','aprobado')`; stock/precios filtran `uso = 'normal'`. Ver [[evidencia-siempre]] y [[subidos-vs-oficiales-api]].
