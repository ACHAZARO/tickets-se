---
name: tickets-faltantes
description: "03-nov: pantalla que coteja el reporte de caja contra tickets; que significa 'tickets faltantes' para Alejandro"
metadata:
  node_type: memory
  type: project
  originSessionId: 5540273a-46da-45c3-aa9a-a4e463f03559
  modified: 2026-11-03T17:36:54.300Z
---

**RETIRADO 04-nov por Alejandro:** no se muestra ni se consulta por API. Su bot de contabilidad ya aclara la caja: consulta esta app y luego otras bases, asi que hoy seria redundante. Tendra sentido cuando Alejandro conecte Tickets al POS que esta haciendo: ahi se revisan las salidas del POS sin ticket. No reactivar sin que lo pida. Las 1,735 salidas que Claude cargo del Escritorio se borraron el 04-nov (tabla vacia; respaldo en `_trabajo_beta/rev/salidas_caja_antes.json`); las cifras de abajo son historia.

"Tickets faltantes" = dinero que salio y no tiene comprobante: salidas de la caja sin ticket, y cuentas a mano de la gerente cuya "compra total" no alcanza con los tickets subidos. Antes Claude lo cotejaba a mano cada mes (`Desktop\Cuentas Santa Elena\<mes>\Cotejo...`). Ahora es la pantalla Revisar > Tickets faltantes.

El reporte es el CSV de Loyverse (payins-payouts, "pagos de entrada y salida": Fecha, Tienda, TPV, Numero del cierre, Tipo, Empleado, Comentario, Cantidad). OJO: Tipo `Depositar` es dinero que ENTRA; `Pago de salida` es lo que sale.

Regla: mejor un faltante de mas, que se aclara con un toque, que uno escondido. Con datos reales, empatar por suma daba empates falsos ("gas" + "dias de Luis" = ticket de Coca-Cola); lo que solo cuadra por la suma se SUGIERE y el dueno confirma.

03-nov: cargados en produccion 6 reportes reales (SE ago-oct, WP jul-sep; 1,735 salidas): con ticket 789 $444,796.87; no llevan 527 $284,391.30; faltan 419 $390,572.73 (53 con sugerencia). Faltan incluye "Polo"/"extra Ale" de SE ($45,000) y "pendientes" de WP ($81,929.50), que Alejandro aclara con un toque si no llevan ticket. Octubre de WP y julio de SE no estaban en el Escritorio.

**Why:** Alejandro lo revisa al final para ver si le hace la vida facil; aun no da su veredicto (03-nov).
**How to apply:** ajustes al empate en `frontend/lib/faltantes.mjs`; medir contra datos reales sin escribir con `_trabajo_beta/scripts/caja_bajar.py` + `caja_cotejar.mjs detalle` (lista empates y sugerencias para revisarlos a ojo). Relacionado: [[beta-amigos]], [[subidos-vs-oficiales-api]].
