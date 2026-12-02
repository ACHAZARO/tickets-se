# Plan — Modo aprendizaje (idea, sin construir)

> Idea de Alejandro (02-dic-2026), nacida de la revision de noviembre: Claude resolvio 149 de 155 tickets comparando cada nota con lo ya aprobado en meses anteriores. Este modo es la version automatica de ese criterio. Pendiente #18 (y cumple el #17) en `PENDIENTES_APP.md`. **Nada construido todavia.**

## Que resuelve

Hoy toda nota a mano o remision la ve una persona, aunque sea la pipa de siempre por el monto de siempre. El dueno pierde tiempo en lo obvio. El modo aprendizaje deja pasar solo lo que el negocio ya aprueba siempre, y sigue mandando a revision lo que se sale de lo normal.

## El miedo que hay que atender

"Si ya vio que cierto tipo de nota siempre la acepto, la va a dejar pasar aunque un dia venga inflada." Por eso el modo trae **candados de alerta** que no dependen de la costumbre: aunque un proveedor ya pase solo, si un ticket se sale de su promedio, regresa a revision con el motivo en claro.

## Como funciona

1. **Se prende en Configuracion** (por negocio; apagado = todo como hoy).
2. **Aprende durante un plazo** que elige el usuario: 3, 6 o 12 meses. Mientras aprende, todo se sigue revisando igual; la IA solo observa que se aprueba, que se corrige y que se rechaza.
3. **Al terminar, propone; no decide sola:** "Estas notas las apruebas siempre sin cambios: ¿que pasen solas?". El usuario palomea proveedor por proveedor o por tipo de papel (nota, remision, transferencia).
4. **Lo que pasa solo queda marcado** "aprobado por aprendizaje", con lista para revisar y revertir (regla de evidencia).

## Candados de alerta (sub-opciones con interruptor)

Cada proveedor o tipo que pasa solo tiene sus candados. La app **recomienda el valor** y el usuario lo puede cambiar:

| Candado | Ejemplo | Valor recomendado |
|---|---|---|
| **Sale del promedio** (monto del ticket) | Pipa de $1,500 cuando siempre es $1,160 (+29%) | Segun que tan parejo es ese proveedor: si casi nunca varia (pipa), 10%; si varia mucho (verdura), 25-30%. La app lo calcula con su historia. |
| **Precio por articulo** | Lechuga a $35 cuando sale a $20 | Igual que la alerta de precios que ya existe (hoy 1.4x). |
| **Tope fijo** | Ninguna nota de moto arriba de $250 | Lo pone el usuario; la app sugiere el maximo que ya aprobo. |
| **Mas seguido de lo normal** | Dos pipas en la misma semana cuando es una | Frecuencia aprendida (semanal, mensual). |
| **Suma del mes** | Verdura del mes 20% arriba de lo normal aunque cada nota sea chica | Evita el truco de inflar poquito en muchas notas. |

Siempre van a revision, aunque el modo este prendido (no se apagan): proveedor o concepto nuevo, monto tachado o total a mano distinto del impreso, papel repetido, articulo No autorizado o Vigilado.

La alerta dice el porque en palabras: "Pipa Ramirez: $1,500. Normalmente $1,160 (+29%). Tu limite es 10%."

## Ventas estables

El modo funciona mejor cuando el negocio ya tiene un ritmo: si un mes vende $10,000 y el siguiente $1,000,000, el gasto tambien brinca y todo pareceria "fuera de lo normal".

- **Medirlo:** con las ventas que ya se capturan en la app (modulo de costo vs ventas), la app ve cuanto varian las ventas mes a mes.
- **Al prenderlo avisa:** "Tus ventas aun cambian mucho de un mes a otro; el modo va a dar mas falsas alarmas. Te recomendamos esperar a tener X meses parejos." No bloquea, solo recomienda.
- **Comparar contra ventas, no solo en pesos:** la suma del mes se compara como porcentaje de las ventas (verdura = 3% de lo vendido). Si el negocio crece, el gasto puede crecer sin que salte alarma; si el gasto crece y las ventas no, si salta.
- **Temporadas:** diciembre o vacaciones se comparan con el mismo mes del ano pasado cuando ya haya un ano de datos.

## Aviso honesto al prenderlo

"Entre mas tiempo aprenda, mejor decide. No evita todo el fraude: la unica forma segura es revisar ticket por ticket. En nuestras pruebas acerto en el X% de los casos."
El X se mide antes de publicarlo, corriendo el modo en "solo observar" sobre meses ya revisados a mano (base: noviembre 2026, Santa Elena y Wings).

## Decisiones tomadas (Alejandro, 02-dic-2026)

1. **Se agrupa por proveedor** (Pipas Ramirez, verdura de tal senor). El usuario palomea proveedor por proveedor.
2. **Promedio: ultimos 6 meses, con minimo de datos.** Razon estadistica: con 3 meses un proveedor mensual (transferencias de fin de mes) da solo 3 datos y el promedio brinca con uno raro; con 6 hay datos suficientes y aun sigue los cambios de precio. Regla: si el proveedor tiene menos de 8 tickets en 6 meses, se usan hasta 12 meses; si aun asi no llega a 8, **no se le ofrece pasar solo** (no hay con que comparar). Para promediar se usa la **mediana** (el valor de en medio), no el promedio simple: un ticket raro no la mueve.
   - En pantalla, junto al valor, un **"?"** que explica: "Comparamos contra lo que aprobaste en los ultimos 6 meses. Usamos el valor de en medio para que un ticket raro no cambie lo normal. Si el proveedor tiene pocos tickets, miramos hasta 12 meses."
3. **Una alerta manda el ticket a Por revisar.** Sin correo por ahora.
4. **Re-aprender:**
   - **Sube (fuera del limite):** al aprobarlo la PRIMERA vez, la app pregunta: "¿El nuevo precio ($1,500) queda como normal, o el anterior ($1,160) sigue siendo el normal?". Si elige el nuevo, desde ahi se compara contra $1,500; si elige el anterior, la siguiente vez vuelve a avisar.
   - **Baja:** se reajusta solo, sin preguntar (mas barato no es riesgo). Detalle para no dar sustos: si despues regresa al precio de antes, la alerta lo dice en claro ("regreso a $1,160, su precio de antes") y se puede aprobar con un toque.
   - Cada cambio de "normal" queda en el rastro (quien, cuando, de cuanto a cuanto).
5. **Quien puede prenderlo:** el dueno. Un gerente solo si el dueno le da el permiso "prender/apagar modo aprendizaje" (nuevo permiso por usuario). El gerente nunca cambia los limites de los candados salvo que ese mismo permiso lo incluya (definir al construir).

## Base tecnica (cuando se construya)

- Logica usada a mano: `_trabajo_beta/scripts/nov_01dic_aplicar2.py` y el barrido de notas infladas del 01-dic en `BITACORA_SESIONES.md` (precio contra la mediana de meses anteriores, umbral 1.3x y $25 de impacto).
- Va por cuenta y en tablas de configuracion, nunca en codigo compartido (regla de aislamiento).
- Relacionado: `PLAN_MODO_ENTRENAMIENTO.md` (clientes nuevos; este es para clientes con historia), alerta de precios (`_shared/precios.ts`), envio alto (`envioMuyAlto`).
