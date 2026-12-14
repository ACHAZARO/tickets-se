---
name: decisiones-revision-octubre
description: "03-nov: reglas de Alejandro al revisar octubre: reenvio por falla de la app no es fraude; fecha rara en nota = fecha de subida; transferencias sin cantidad"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 5540273a-46da-45c3-aa9a-a4e463f03559
  modified: 2026-11-04T00:43:30.341Z
---

Al revisar los pendientes de octubre Alejandro decidio:
- Mismo papel subido otra vez porque le fallo la app a la gerente: se queda una copia, la otra se rechaza como duplicado, SIN Fraude. Matiza la regla de papel repetido de [[envios-y-motos]]: esa sigue para lo que no tiene esa explicacion.
- Nota con mes que no cuadra: se ignora el papel y va la fecha de subida, porque los gerentes suben por dia.
- Transferencias de Ale a proveedores (Javier Ochoa = pechugas, Pollonon = alas, Sofia Uriarte = papa) son gasto real, no fraude. El comprobante no trae cantidad: quedan en Insumos Alimentos sin articulo ni cantidad, para no ensuciar el historial de precios.

- Papel con tarjeta y efectivo declarado es correcto: lo paga la moto o el gerente y toma de la caja (opcion `tarjeta_repone_caja`).
- Hoja a mano engrapada "compra + envio = total": resume varios tickets. El total no cuenta; solo se agrega Moto envio a un ticket. Para verificar una vuelta: los tickets de la misma tanda suman la compra, y compra + envio es la salida de caja.

- Transferencias a Fer: efectivo para compras, NO son gasto (las compras ya traen ticket; contarian doble). Transferencia a la hermana por salsas: no hay comprobante; sigue sin decidir si cuenta.
- Licor 43 de Santa Elena: se usa para carajillos, no es del bar de Wings.
- Cajas de envase de cerveza: monto chico, se aprueban; articulo con Vigilar para ver si se vuelve seguido.

- Salsas $26,670 (transferencia a la hermana): gasto real de Wings, sin ticket; Alejandro lo registra fuera de la app.
- Tortilla en Wings no es de la operacion: un solo articulo No autorizado + regla para otras marcas (04-nov).

**Why:** son gastos reales y el gerente ya habia avisado de la falla.
**How to apply:** preguntar si hubo falla antes de mandar un repetido a Fraude. Respaldo de lo que cambio en `_trabajo_beta/rev/octubre_antes_1.json`.

05-nov, forma de pago en Santa Elena: las "Compras de la semana (Elsy)" SI son Tarjeta, aunque un papel diga efectivo (ej. hoja de aguacate $5): no corregir. Marcado Efectivo con papel de tarjeta puede ser compra de moto: la paga el de la moto con su tarjeta y no es compra del negocio como tal. No modificar esos tickets ni tratarlos como error.

06-nov: resubir un papel "por si no se subio" tampoco es fraude: la copia se rechaza como duplicado y se descarta su Fraude.
