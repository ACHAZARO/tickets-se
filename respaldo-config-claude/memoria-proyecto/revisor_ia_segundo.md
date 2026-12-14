---
name: revisor-ia-segundo
description: "03-oct: segundo revisor IA (Gemini juzga, no solo lee) para bajar la revision humana; criterios de venta aprobados; v2 cumple en seco; falta OK para modo sombra"
metadata:
  node_type: memory
  type: project
  originSessionId: c59c0e1e-829c-44a1-82d4-c9285aabde61
  modified: 2026-10-04T01:36:35.718Z
---

Alejandro quiere que la app tenga "el criterio de Claude" para que al humano le llegue poco (si revisa mucho, siente que es lo mismo que a mano y no se justifica pagar). Decidio usar Gemini (misma llave) porque la app se va a vender. Plan, 7 criterios de "listo para venta" y resultados en `PLAN_REVISOR_IA.md`.

**Why:** 43-56% de tickets iban a humano y >95% de alertas se cerraban sin correccion; el problema era la programacion (reglas fijas), no el modelo.

**How to apply:** Alejandro decidio NO mover la app: la fase sombra son RONDAS por conversacion (el avisa "hay tickets nuevos" -> Claude corre revisor-ia, AUDITA contra foto y entrega tabla -> Alejandro decide). Procedimiento y marcador en la seccion "Rondas" de `PLAN_REVISOR_IA.md`. Fases: seco -> rondas -> activado -> venta. La prueba en seco se corre desde el admin logueado (Chrome del usuario ya tiene sesion) llamando `revisor-ia`; resultados en tabla `revisor_ia_pruebas` (filtrar por `version_prompt`). Lecciones v1->v2: los papeles repetidos sin alerta de duplicado solo se atrapan dandole "tickets parecidos" (mismo folio o total +-2% a +-7 dias); candados en codigo para lo que la IA no decide sola. Cuidar el tope de la llave Gemini (MX$100/mes). Respeta [[app-para-vender-aislamiento]] y [[notas-gerente]] (la nota nunca va a Gemini).

**Ronda 03-nov (116 tickets contra foto):** aprobo 11 que debia ver el dueno y un monto mal ($270 en vez de $210). No cumple para aprobar solo y tampoco se muestra en pantalla: el lote se decide con reglas fijas. Ver [[por-revisar-lote]].
