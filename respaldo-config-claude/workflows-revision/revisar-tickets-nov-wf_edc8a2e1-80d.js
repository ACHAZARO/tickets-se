export const meta = {
  name: 'revisar-tickets-nov',
  description: 'Revisar 155 tickets pendientes de noviembre contra su foto, en 8 tandas',
  phases: [{ title: 'Revisar' }],
}
const DIR = 'C:\\Users\\koach\\Documents\\Claude\\Projects\\revisión de tickets\\_trabajo_beta\\rev\\pend_01dic'
const SCHEMA = {
  type: 'object',
  properties: {
    tickets: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          corto: { type: 'string' },
          veredicto: { type: 'string', enum: ['ok', 'corregir', 'humano'] },
          problemas: { type: 'string', description: 'qué no cuadra contra la foto; vacío si ok' },
          correcciones: { type: 'string', description: 'cambios concretos: fecha, total, renglón X cantidad/unidad/monto, renglón faltante, etc.' },
          pregunta_dueno: { type: 'string', description: 'si veredicto=humano: la pregunta en palabras simples para el dueño' },
        },
        required: ['corto', 'veredicto', 'problemas', 'correcciones', 'pregunta_dueno'],
      },
    },
  },
  required: ['tickets'],
}
const PROMPT = (n) => `Eres revisor de tickets de gastos de dos restaurantes en Xalapa (Santa Elena = cafeteria, Wings Palace = bar de alitas). Trabajo SOLO DE LECTURA: no edites nada.

Lee el archivo ${DIR}\\tanda${n}.json (con la herramienta Read). Cada entrada es un ticket pendiente con lo que leyo la IA: tipo, fecha, comercio, total, folio, nota_gerente, forma_pago, alertas, renglones (descripcion, cantidad, unidad, monto, categoria, articulo), subido (fecha de subida), sospechoso, suma (suma de renglones), mismo_monto (otros tickets con el mismo monto: posible duplicado).
Para CADA ticket abre su foto (campo "foto", con Read; es una imagen) y compara contra el papel:
1. El total del papel = total leido, y la suma de renglones = total. Si hay total escrito a mano distinto del impreso, dilo.
2. Cada renglon: cantidad, unidad y monto bien leidos; ningun renglon del papel falta (ojo descuentos, envio, propina, IVA).
3. Fecha: si la fecha leida no es de noviembre 2026 (o 30-nov / 1-dic), la regla es usar la fecha de subida. Reportalo como correccion.
4. Categoria/articulo razonable para un restaurante (ej. no meter carne en Limpieza).
5. Posible duplicado: si mismo_monto trae un ticket del mismo comercio y fecha cercana, marcalo humano y dilo.
6. sospechoso=true: mira si el papel tiene alteraciones reales (total tachado, monto a mano que no cuadra). Si la explicacion es inocente y obvia (ej. renglon de ajo agregado a mano por el proveedor y el total a mano lo suma), dilo y di cual total es el correcto.

Reglas del dueno ya decididas (NO las cuestiones):
- Nota a mano o remision cuyo contenido cuadra con la lectura = "ok" (la alerta nota_a_mano sola NO es motivo de humano).
- Producto no reconocido / sin unidad con categoria razonable = "ok" o "corregir" (no humano).
- precio_anomalo: si el precio coincide con el papel y es por presentacion distinta (caja vs pieza, kg vs pz), es "ok" o "corregir cantidad/unidad". Solo humano si el precio realmente es raro.
- Transferencias a Pollonon (alas), Javier Ochoa (pechugas), Sofia Uriarte (papa) son gasto real; sin cantidad/articulo esta bien.
- Tarjeta en el papel con efectivo declarado es correcto. Compras de Elsy con tarjeta: no corregir.
- Envio de moto ("c/envio") es Moto envio. envio_alto: solo "ok" si el monto de envio es normal (≈ $30-80); si es alto, humano.
- monto_anomalo o cuenta_a_mano: si tras ver la foto sabes el total correcto y como cuadran los renglones, "corregir" con el detalle exacto; si no, humano.

Veredicto: "ok" = todo cuadra, aprobar tal cual. "corregir" = cuadra tras cambios concretos y seguros (pon EXACTAMENTE que cambiar, renglon por renglon, con numeros). "humano" = solo si de verdad necesita una decision del dueno (posible fraude real, duplicado probable, papel ilegible, monto que no se puede reconstruir).
Se estricto con lo que ves en el papel; no inventes. Devuelve una entrada por cada ticket de la tanda, usando el campo corto.`
phase('Revisar')
const res = await parallel([1,2,3,4,5,6,7,8].map(n => () => agent(PROMPT(n), { label: `tanda${n}`, phase: 'Revisar', schema: SCHEMA, model: 'sonnet' })))
return res.map((r, i) => ({ tanda: i + 1, tickets: r ? r.tickets : null }))
