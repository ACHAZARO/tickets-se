# PENDIENTES_APP.md — Mejoras de la app (para la rama `rediseno-pistache` antes del push a `main`)

> Lista viva de mejoras que salieron al revisar tickets reales. Cada punto dice QUE pasa hoy, POR QUE importa y QUE hacer.
> Al terminar uno, marcarlo con fecha y moverlo al final ("Hecho"). Estado general del proyecto: `PROJECT_STATE.md`.

## Pendientes

> **03-nov-2026:** hechos en la rama `beta-amigos` #1 (confirmar pregunta si esta en Fraude), #2, #3, #5, #6, #7, #8, #9, #11, #12 y #14, y "Cerrar mes" y sugerencias de precios. Quedan: #13 (proveedor declarado, no urge para la beta), #16 (previews de Vercel: copiar variables), y correos a otros negocios: hace falta verificar un dominio en Resend y poner el secret `ALERTAS_REMITENTE`. Prender en Supabase (Authentication) la proteccion de contrasenas filtradas: lo tiene que hacer Alejandro.
> **Tickets faltantes (03-nov):** publicada con 6 reportes reales cargados (SE ago-oct, WP jul-sep). Falta el veredicto de Alejandro y subir octubre de Wings, que no estaba en el Escritorio.

### 1. Confirmar un ticket debe cerrar su revision de Fraude (06-oct-2026, Alejandro)
- **Hoy:** si un ticket esta en Fraude (`sospecha_estado = 'abierta'`) y el admin lo confirma desde Tickets, queda confirmado
  PERO sigue en la pestana Fraude. Paso varias veces con septiembre de Wings Palace.
- **Hacer:** al confirmar (boton "Guardar y confirmar ticket"), si hay sospecha abierta, preguntar "Este ticket esta en Fraude.
  ¿Lo das por bueno?" -> Si: `sospecha_estado = 'descartada'`, `sospechoso = false`. No cerrarla en silencio (evidencia).
- **Ojo:** `confirmar-admin` es el que confirma; la pregunta va en la pantalla, la escritura puede ir en la misma llamada.

### 2. Rechazar UN renglon dentro de un ticket desde Fraude / Tickets (06-oct-2026)
- **Caso:** Farmacia Guadalajara 18-sep $165.50: galleta Sevillano $7 no es del negocio, los aromatizantes si.
- **Hoy (produccion):** la BD ya lo soporta (094/097: `ticket_items.autorizacion = 'rechazado'` -> el renglon no cuenta en
  oficiales ni en el desglose y queda "por justificar"), pero la pantalla publicada no tiene el boton; se hizo por SQL.
- **Hacer:** en el detalle del ticket, por renglon: "No cuenta (no es del negocio)" -> `autorizacion = 'rechazado'`, y que el
  ticket se pueda confirmar con el resto. Revisar si el boton de la rama (articulos no autorizados) ya cubre este caso
  para cualquier renglon, no solo para articulos marcados `no_autorizado`.

### 3. Instrucciones al gerente: UN comprobante por foto (06-oct-2026)
- **Caso:** Guiot 05-sep y X24 Tecajetes 06-sep: el ticket estaba bien, pero debajo se veia OTRA nota con otro total; la IA
  los mando a Fraude ("total escrito distinto del impreso"). Xallapan 04-sep igual con la "hoja de respaldo".
- **Ya se hizo (IA):** regla en `_shared/gemini.ts`: leer solo el comprobante principal e ignorar otros papeles.
- **Hacer (app):** en la pantalla de subir, un aviso corto antes de la camara: "Una foto por ticket. Que no se vea otro
  papel debajo o al lado." Con un dibujo simple de bien / mal. Es la mejor defensa: la IA nunca es perfecta con papeles encimados.

### 4. Recompensas y bonificaciones de tiendas grandes (06-oct-2026)
- **Caso:** Sam's 04-sep: RECOMPENSA -$1,071.99 + DESCUENTO PAGO -$24.65 -> total $0 (se pago con recompensas). Fue a Fraude.
- **Ya se hizo (IA):** regla en el prompt (recompensa, bonificacion, monedero, puntos, cupon = renglon Descuento; total $0 por
  recompensas no es sospecha) + sinonimos en el articulo DESCUENTO de WP.
- **Decidido (Alejandro, 07-oct):** el ticket cuenta **$0** en el total, pero las **entradas a inventario si cuentan** (con su
  precio real). Asi funciona ya: cada producto conserva su monto y cantidad, y la recompensa va en un renglon Descuento aparte
  (gasto neto $0). Requisito: que cada renglon tenga cantidad (ver punto 14).

### 5. Renombrar "BOLSA X24 GRANDE 1 PZ" (06-oct-2026)
- El buscador de productos lo liga a CUALQUIER renglon que diga "bolsa" (es su unica palabra util): "bolsa N. 16" de papel
  quedo ligada ahi. Renombrar a algo con mas palabras ("Bolsa X24 grande de tienda") o revisar la regla del buscador.

### 6. Modo entrenamiento: no avisar "se creara" por cada articulo (05-oct-2026)
- Ver `PLAN_MODO_ENTRENAMIENTO.md`.

### 7. Articulos que se aprueban pero NO son frecuentes: siempre a revision (07-oct-2026, Alejandro)
- **Caso:** "Gas compras" $1,200 (30-sep) se aprobo porque el gerente lo comprobo, pero ese tipo de gasto debe pasar SIEMPRE por un
  humano (en julio un "Gas compras Aps" $1,350 fue fraude). Igual la tablet de Empeno Facil, pirotecnia, etc.
- **Ya existe en la BD:** `catalogo_productos.uso = 'ocasional'` (094) -> cuenta como gasto pero cada vez que aparece el ticket va a
  Por revisar (alerta `articulo_ocasional`). Falta en el remake: que al aprobar un articulo raro la pantalla ofrezca "Aprobar, pero
  revisarlo siempre" y que la IA lo trate como dudoso. Candidatos en WP: Gasolina para compras, Tablet para operar, Vela magica.
- **10-oct:** para lo que SI es frecuente ya existe "Vigilar" (punto 15): "Gasolina para compras" se puede marcar Vigilado y sigue
  contando normal. Falta aun el atajo "Aprobar, pero revisarlo siempre" al aprobar un articulo raro.

### 8. Impuestos en remisiones (PIAYS) (06-oct-2026)
- **Caso:** PIAYS 08 y 22-sep: subtotal + IVA + IEPS = total, pero los renglones venian sin impuesto -> "no cuadra". Se repartio a mano.
- **Hacer:** `impuestosPorRenglon` (procesar-ticket) no se aplico porque `tipo_documento = 'remision'`; aplicarlo tambien a remisiones
  que traen IVA/IEPS desglosado. (Ojo: `procesar-ticket` publicado trae el modo entrenamiento sin commitear.)

### 9. Descuento contado dos veces en facturas (06-oct-2026)
- **Caso:** Cervezas y Refrescos 03 y 08-sep: los precios de los renglones YA traian el descuento y la IA ademas puso un renglon
  "Descuento" -$44.29. Senal: subtotal impreso = suma de renglones + descuento.
- **Hacer:** regla en prompt o en codigo: si la suma de renglones (sin el descuento) + IVA = total, el renglon de descuento sobra.

### 11. Abreviaturas en notas a mano ("Hvo", "Hgdo") (06-oct-2026)
- Las faltas de ortografia ya se corrigen solas (hecho, abajo); las abreviaturas no. Idea: que Gemini devuelva tambien
  `producto_catalogo` (el articulo que cree que es) y usarlo solo si el buscador no encontro nada. Probar A/B como se hizo con el prompt.

### 12. Fecha "asumida" que si era correcta (06-oct-2026)
- **Caso:** Sam's 04-sep y Adan 14-sep salian "fecha asumida" aunque la fecha estaba bien. Hacer: en el detalle, boton "La fecha es
  correcta" que quite la marca (hoy se hizo por SQL: `gemini_raw._fecha_verificada`). Y si la fecha esta tachada (nota "1 Gal Tamar"),
  pedirla al gerente en lugar de usar la de subida.

### 13. Notas a mano de mercado: que se SIGAN revisando, pero con proveedor identificado (07-oct-2026, Alejandro)
- **Decidido:** NO bajar las alertas de las notas a mano; esta bien que la IA sospeche de la escritura a mano. Nada de
  "proveedor de confianza" que pase solo (misma regla que el 18-sep: sin proveedores de confianza).
- **Problema real:** las notas de verduleria llegan "sin comercio" (talonario generico), asi no se puede comparar por proveedor
  ni ver su historial. Y la misma verdura viene en "pz" o "kg" segun quien escribe (ruido en alertas de precio).
- **Wings Palace (aclarado 07-oct):** la operacion se queda COMO ESTABA: no se le pide nada nuevo al gerente ni al vendedor, y la IA
  tampoco las da por buenas: las notas de verduleria siguen yendo a revision como hasta hoy.
- **DISENO ACORDADO (07-oct):**
  1. Si la nota no trae comercio, el gerente lo ELIGE al subir de la lista de proveedores de la cuenta; el admin puede crear
     proveedores (ej. "Verduleria"). Guardar aparte `comercio_leido` (del papel) y `comercio_declarado` (lo eligio el gerente);
     en revision y reportes se ve cual es cual. El declarado es dato para humanos y para agrupar: NUNCA prueba nada y no se manda a
     la IA como instruccion.
  2. Lo que decide si se revisa es el TIPO DE PAPEL, no el nombre: ticket impreso de caja / factura puede aprobarse solo si cuadra;
     **nota a mano o remision de talonario SIEMPRE a revision** (traiga o no comercio, aunque el gerente lo elija).
  3. Senales de fraude con proveedor declarado (contra el historial de ESE proveedor): productos que no son los suyos (elige
     "Verduleria" y trae jamon), precio por kg fuera de rango vs ese proveedor y los demas, frecuencia/montos raros (3 notas el mismo
     dia, montos redondos, mes al doble del promedio), mas lo de hoy (suma vs total, total corregido, foto repetida).
  4. Configuracion por cuenta: (a) "Notas a mano siempre a revision" ENCENDIDA por defecto; (b) "Aprobar solas notas a mano de un
     proveedor elegido si monto < $X, productos de siempre y precios en rango" APAGADA (prenderla con 2-3 meses de historial);
     (c) "Tope mensual por proveedor elegido" APAGADA; (d) "El gerente puede crear un comercio nuevo escribiendo el nombre" APAGADA
     por defecto (solo elige de la lista que crea el admin). Si se prende: el comercio creado por el gerente queda marcado "creado
     por gerente, falta aprobar" hasta que el admin lo acepte, y sus tickets van a revision. NO ofrecer "no revisar tickets con
     comercio" (en nota a mano se inventa).
  5. Unidades: cada articulo del catalogo define su unidad (jitomate/cebolla/zanahoria kg; lechuga/aguacate/pina pz); importa la
     consistencia, no que todo sea kg. La conversion por presentacion del 06-oct no cubre verdura suelta (pz <-> kg).

### 14. Renglones sin cantidad no entran a inventario (07-oct-2026)
- **Caso:** Sam's 04-sep: 5 de 6 productos con `cantidad` vacia (el ticket no imprime "1") -> no sumaban a Stock/Entradas. Corregido.
- **Quedan:** 22 renglones confirmados en WP ($~7k, may-sep) y 3 en SE con cantidad vacia. Revisar contra foto (no siempre es 1).
- **Hacer:** regla en el prompt: en tickets impresos, si el renglon no muestra cantidad, es 1. Y alerta si un renglon ligado a un
  articulo de inventario queda sin cantidad.

### 15. Articulos vigilados: huecos menores (10-oct-2026, Alejandro)
- **EN PRODUCCION desde 16-oct** (pantalla + migraciones 099 y 100). Ver PROJECT_STATE 2026-10-10.
- **Huecos conocidos (no urgentes):** (a) la regla vive en las edge functions (procesar/reprocesar), no en un trigger: si el admin
  liga a mano un renglon a un articulo vigilado no sale el aviso (no se aprueba solo: confirmar es manual); (b) el revisor IA no
  considera la alerta `articulo_ocasional` (no esta en ALERTAS_AUTO; existia antes); (c) `api-cuentas` no traduce los tipos
  `articulo_vigilado` / `articulo_ocasional` / `articulo_no_autorizado` (salen con su id crudo); (d) idea: al aprobar un renglon,
  atajo "Aprobar y vigilar este articulo".

### 16. Previews de Vercel de las ramas fallan (16-oct-2026)
- **Desde el 07-oct** todo build de rama (Preview) falla con `supabaseUrl is required` al prerenderizar /admin: las variables
  NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY solo estan en el entorno Production de Vercel. Produccion construye bien.
- **RESUELTO 12-nov-2026:** Alejandro pidio arreglarlo. Se copiaron al entorno Preview (todas las ramas) las tres variables
  publicas: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY y NEXT_PUBLIC_SUPABASE_EDGE_FUNCTIONS_URL (`vercel env add ... preview`).
  Redeploy de `beta-amigos` (2adbfd7) quedo READY. Ojo: los previews usan la MISMA base de datos que produccion.

### 17. Que cada negocio decida que pasa solo (01-dic-2026, Alejandro)
Hoy la regla es fija en el codigo (`papelPideRevision`): toda nota a mano o remision la ve una persona. Alejandro quiere que cada usuario de la app elija, por proveedor o por tipo de papel (nota, remision, transferencia), si pasa solo cuando no trae otra alerta. Excepcion que no se apaga: una nota con gasto arriba de lo normal para ese proveedor o articulo siempre se revisa (ahi se ven las notas infladas). En Santa Elena y Wings se siguen viendo todas por ahora. Va en la configuracion por cuenta (tabla nueva o columna en comercios/formas), nunca en codigo compartido.

### 18. Modo aprendizaje: la IA aprende que aprueba el dueno (02-dic-2026, Alejandro)
**Plan completo y actualizado: `PLAN_MODO_APRENDIZAJE.md`** (candados de alerta por proveedor, ventas estables, las 5 decisiones ya tomadas el 02-dic). Lo de abajo es la primera version.
Idea nacida de la revision de noviembre (01-dic), donde Claude aprobo 149 de 155 comparando cada nota con lo ya aprobado en meses anteriores. Es la version automatica de ese criterio y la forma de cumplir el #17.
- **Donde:** Configuracion de la cuenta, interruptor prendido/apagado. Apagado = todo igual que hoy (las notas las ve una persona).
- **Plazo de aprendizaje:** el usuario elige 3, 6 o 12 meses (o los que la app estime con sus datos). Mientras aprende, todo se sigue revisando como hoy; la IA solo observa que se aprueba, que se corrige y que se rechaza.
- **Que aprende (por proveedor o tipo de papel):** precio normal de cada articulo y su rango, monto normal por proveedor (ej. pipa siempre $1,160; moto $60-80), frecuencia (semanal, mensual), y que proveedores nunca han tenido un problema.
- **Al terminar el plazo:** propone, no impone: "Estas notas las apruebas siempre sin cambios: ¿que pasen solas?". El usuario palomea proveedor por proveedor (enlaza con #17).
- **Siempre a revision aunque este activo:** gasto o precio arriba de lo normal (nota inflada), proveedor o concepto nuevo, monto tachado o total a mano distinto del impreso, papel repetido, articulo No autorizado o Vigilado.
- **Aviso honesto al prenderlo (texto corto):** "Entre mas tiempo aprenda, mejor decide. No evita todo el fraude: la unica forma segura es revisar ticket por ticket. En nuestras pruebas acerto en el X% de los casos." El X sale de medir contra lo revisado a mano (base: noviembre 2026, 149 de 155 resueltos sin el dueno y 0 notas infladas aprobadas); medirlo antes de publicar la cifra.
- **Rastro:** cada ticket aprobado por este modo queda marcado "aprobado por aprendizaje" (regla de evidencia) y el dueno puede ver la lista y revertir.
- **Base tecnica:** la logica usada a mano esta en `_trabajo_beta/scripts/nov_01dic_aplicar2.py` y en el barrido de notas infladas de la bitacora del 01-dic (precio por articulo contra la mediana de meses anteriores, umbral 1.3x y $25 de impacto). Va por cuenta, nunca en codigo compartido. Relacionado: `PLAN_MODO_ENTRENAMIENTO.md` (ese es para clientes nuevos; este es para clientes con historia).

### 19. El mes elegido se queda al cambiar de pestana o seccion (02-dic-2026, Alejandro)
Hoy cada pantalla del admin arranca en el mes actual: `frontend/app/admin/periodo.tsx` (`SelectorPeriodo`) guarda el periodo con `useState` dentro de cada pagina, asi que al navegar se pierde. Arreglo: guardar desde/hasta en un lugar compartido (contexto en `admin/layout.tsx` o `sessionStorage`) y que todas las paginas lo lean de ahi. Probar en Tickets (todas sus pestanas), Dashboard, Stock, Inventario y Comercios.

### 20. Editar el total del ticket y avisar si no cuadra (02-dic-2026, Alejandro)
Hoy en el detalle se editan los renglones pero no el total. Pedido: que el total se pueda cambiar igual que un renglon y que al Guardar, si los renglones no suman el total, avise: "Tus articulos suman $X y el total dice $Y. ¿Continuar?". Debe entender el IVA o impuestos que vienen desglosados aparte (si la diferencia es el IVA del papel, no avisar; ver regla de gastos con IVA del 18-sep). Caso real: remision de pan SE 17-nov (fdbd4dcf), total a mano $1,230 cuando era $1,060 + $70 de envio. Ademas: al corregir un renglon el cambio de Alejandro no se guardo (arandano 90 -> 80 seguia en 90): revisar si Guardar falla en silencio cuando la suma no cuadra.

### 21. Guia para tomar fotos de tickets (02-dic-2026, Alejandro)
Para los gerentes, en la pantalla de subir o en sus instrucciones: un ticket por foto, sobre fondo liso y oscuro; nada de papeles detras ni debajo; no escribir en el reverso de otro ticket (la IA lee lo impreso que se transparenta); que se vea completo y derecho. Ejemplo de que no hacer: papelitos de "Envio moto" escritos en el reverso de tickets de nuestra propia caja (18-nov, 19930bb7), la IA tomo los chilaquiles como gasto y leyo $569.92 en vez de $69.92.

### 22. Foto "no disponible" si el ticket se aprueba mientras esta abierto (02-dic-2026)
Al confirmar, la foto pasa de `por-revisar` a `archivo/AAAA-MM/`; quien tenia el detalle abierto sigue con la ruta vieja y ve "foto no disponible" hasta recargar. Arreglo: si la URL firmada falla, volver a leer `storage_path_archivo` y reintentar.

### 23. Mismo articulo, otro tamano: no es aumento de precio (02-dic-2026, Alejandro) — PRIORIDAD ALTA
**Caso real:** WP Sam's 24-nov (671f6397) salto "Queso parmesano Kraft $693.59, normalmente $224.03". No subio: es el bote de 2.04 kg. El articulo mezclaba 3 tamanos, cada uno con su codigo: `981040331 QSO PARME KR` 2.04 kg (Sam's, $693.59), `981050173 KRAFT PARMES` 453 g (Sam's, $105-133), `686491 KRAFT PARMESAN 680` 680 g (Costco, $183-224). Resuelto a mano 02-dic: 3 presentaciones del insumo "Queso parmesano Kraft" (kg), renglones e historial de precios movidos por codigo (`_trabajo_beta/scripts/parmesano_02dic.py`, respaldo en `rev/parmesano_02dic/`).

**Lluvia de ideas (para decidir antes de construir):**
- **Caso A, el papel SI es distinto (Sam's, Costco, facturas):** es lo mas comun y lo mas facil. El codigo o el nombre impreso ya dice que es otra presentacion. Hoy la app los junta porque el sinonimo se pego al articulo equivocado. Arreglo: cuando el precio brinca y el renglon trae un codigo/nombre distinto al de las compras anteriores, en vez de "aumento de precio" preguntar: **"¿Es otro tamano del mismo articulo?"** con 3 botones: *Otro tamano* (crea la presentacion y la agrupa en el insumo; pide el tamano y sugiere uno: "$693.59 al precio de siempre por kg ≈ 2.1 kg"), *Subio de precio*, *Es otro articulo*.
- **Caso B, el papel dice EXACTAMENTE lo mismo y el tamano cambia (notas a mano, "queso parmesano" a secas):** idea de Alejandro, la recomiendo: **medida por renglon**. En el ticket, el renglon tiene un campo "esta compra trae: 2.04 kg" que vale solo para esa compra; no cambia el articulo. El inventario suma lo capturado (453 g + 2.04 kg = 2.49 kg) y el precio se compara **por kg**, no por pieza, asi no salta alarma falsa.
- **Comparar precios por unidad base siempre que se sepa el tamano** ($/kg, $/lt). Sirve para A y B, y de paso deja ver que tamano conviene (enlaza con la idea de sugerencias de precios: 453 g sale a ~$265/kg, 2.04 kg a ~$340/kg).
- **La app recuerda que un articulo viene en varios tamanos:** si el precio nuevo cuadra con un tamano ya conocido (± 10%), propone ese tamano sin preguntar de mas.
- **Lo ideal es que el papel venga distinto, si.** En tiendas grandes ya pasa (codigo). En notas a mano se puede pedir al gerente que escriba el tamano (entra en la guia #21), pero la app no debe depender de eso: por eso el campo por renglon.

**Decisiones pendientes:** (1) ¿la pregunta de "otro tamano" la ve solo el dueno al revisar, o tambien el gerente al subir? Recomendacion: solo al revisar. (2) ¿Comparar por $/kg reemplaza la alerta actual por pieza o conviven? Recomendacion: reemplaza cuando hay tamano; por pieza solo si no se sabe.

### 24. Eliminar un ticket que no debio subirse (02-dic-2026, Alejandro)
**Caso real:** nota a mano WP "Ice y etiquetas" $2,086 (c8132270) en Fraude; el gerente explico que subio despues el comprobante de Mercado Libre por lo mismo (965fc28f, aprobado). Para sacarla, Alejandro borro sus renglones y la confirmo en $0: sale de las sumas, pero queda como "confirmada" y no dice por que.
**Hoy existe:** Rechazar (sale de las sumas, queda como evidencia, cuenta en Subidos), Quitar de Fraude (en "Mas opciones") y Eliminar SOLO en sucursales de prueba. No es obvio cual usar para un repetido.

**Lluvia de ideas:**
- **Boton "Eliminar ticket"** en el detalle, para el dueno (y el gerente si el dueno le da el permiso). Pregunta el motivo, obligatorio: *Repetido* (elige cual es el bueno), *Subido por error*, *Prueba*, *Otro* (con texto).
- **Que NO borre de verdad (recomendado):** lo manda a una seccion "Eliminados": sale de todas las sumas, listas, Excel y API, pero se guarda con foto, quien, cuando y por que, y se puede recuperar. Mensaje: "Se quita de todas las cuentas. Queda en Eliminados por si lo necesitas; no se borra para siempre." Razon: si un gerente pudiera borrar para siempre, podria subir una nota inflada y desaparecerla; la regla de evidencia y "Subidos vs Oficiales" dependen de que nada se pierda.
- **Diferencia clara con Rechazar:** Rechazar = "el gasto no vale" (cuenta contra el gerente en Subidos). Eliminar = "este papel no debio estar" (repetido o error): no cuenta contra nadie.
- **Borrado para siempre**, solo dueno y con doble confirmacion ("¿Seguro? Se borra para siempre, incluida la foto. No se puede recuperar."): sucursales de prueba (como hoy) y fotos que no son tickets (una foto personal subida por error, por privacidad).
- **Atajo para repetidos:** cuando la app ya detecta un papel repetido, ofrecer en el mismo aviso "Eliminar este, el bueno es el otro".

**Decisiones pendientes:** (1) ¿cuanto tiempo se guardan los Eliminados? Recomendacion: siempre (pesan poco; la limpieza de fotos de +1 ano ya existe). (2) ¿El gerente con permiso puede eliminar solo lo que el subio? Recomendacion: si, y nunca un ticket que este en Fraude.

## Hecho
- 06-oct: la IA corrige faltas de ortografia ("zanaboria", "xanahoria", "huebo") -> `_shared/catalog.ts`.
- 06-oct: precios por presentacion ("HIELO 5 KG" leido como 1 pz / 1 kg / 5 kg) -> `_shared/precios.ts`; sin falsas alarmas x5 / x20.
- 06-oct: prompt con menos falsas alarmas de Fraude (otros papeles, ano mal leido, recompensas, correcciones en notas) -> `_shared/gemini.ts`.
