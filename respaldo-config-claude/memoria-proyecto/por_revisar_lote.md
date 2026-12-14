---
name: por-revisar-lote
description: "03-nov: como se reparte lo que ve el dueno: pasa solo, en lote o uno por uno; por que no se usa el revisor IA para eso"
metadata:
  node_type: memory
  type: project
  originSessionId: 5540273a-46da-45c3-aa9a-a4e463f03559
  modified: 2026-11-03T17:36:48.779Z
---

Alejandro pidio dejarle "lo minimo". Reparto, con reglas fijas y no con el revisor IA (aprobo un monto mal y 11 que debia ver el dueno):
- Pasa solo: ticket impreso o factura sin alertas, o que solo trae articulos nuevos o sin unidad con categoria (desde 03-nov, pedido de Alejandro; se aprenden al aprobar).
- Se ven bien (lote, un toque): nota a mano o remision sin nada mas, o solo articulos nuevos con categoria. Sigue cumpliendo la decision del 07-oct ("notas siempre las ve una persona"): las ve y las aprueba, solo que juntas.
- Uno por uno: lo que pide decidir, con la pregunta en palabras claras.

**Why:** en la auditoria de 116 tickets casi todas las alertas eran falsas (fecha, precio por presentacion, unidad). Medido al releer: 47 solos, 41 lote, 28 uno por uno.
**How to apply:** una alerta nueva es dura por defecto; solo es suave si no pide decidir nada (`SUAVES` en `por-revisar.tsx`). Los papeles repetidos NO se cierran solos (regla 18-sep, [[envios-y-motos]]): se quedan en Fraude con el que cuenta ya marcado. `pago_distinto` se apaga por tarjeta con "Conozco la tarjeta". Medir cambios con `medir_ia.py`. Relacionado: [[beta-amigos]], [[revisor-ia-segundo]].

01-dic: Alejandro delego la revision de noviembre ("apruebalos segun tu criterio, solo deja estrictamente lo que un usuario tendria que evaluar"). Funciono: comparar cada foto contra la lectura, corregir y aprobar; solo quedan envios altos, montos sin cifra segura, conceptos desconocidos y alteraciones reales. Errores repetidos se arreglan con filas en `reglas_ia` y se miden con `reprocesar-ticket simular:true` (`_trabajo_beta/scripts/reglas_01dic.py`). Antes de lanzar un workflow de varios agentes, preguntar.
