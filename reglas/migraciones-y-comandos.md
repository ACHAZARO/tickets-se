# Migraciones aplicadas y comandos CLI -- Revision de Tickets

> Movido tal cual desde `CLAUDE.md` el 2026-12-12: antes se cargaba en cada sesion, ahora se lee cuando hace falta. El 2026-12-13 se anoto la `117` y se completaron los numeros que la lista nunca habia descrito (`061`-`067`, `073`, `074`, `080`, `088`-`093` y la segunda `097`), a partir del comentario inicial de cada archivo de `supabase/migrations/`.
> **Leer antes de tocar el esquema.** Cada migracion nueva se anota aqui, al final de la lista, y se sube el numero en `CLAUDE.md` y en `PROJECT_STATE.md`.

## Migraciones aplicadas (001–117; son 118 archivos porque el `097` se uso dos veces)
- `001` schema base (sucursales, empleados, registros_tickets, verificar_pin)
- `002` fix search_path pgcrypto · `003` tablas backoffice · `004` columnas registros · `005` seed categorias
- `006` auth/RLS admin · `007` RLS read empleados · `008` ventas + objetivos_costo
- `009` admin sucursales/empleados + RPC admin_guardar_empleado · `010` ticket_items (multi-producto)
- `011` RLS storage (fotos para admin) · `012` pg_cron limpiar imagenes +1 año
- `013` categorias y catalogo por sucursal (sucursal_id NULL=global)
- `014` eliminar tickets admin · `015` categoria cuenta_operativo · `016` comercios conocidos
- `017` cerebro/huerfanos + RPC ligar_huerfano · `018` precios/equivalencias
- `019` consumo_inventario · `020` backfill productos en limbo · `021` descuentos
- `022` tipos de alerta para flujo unificado en Tickets (`sin_fecha`, `precio_anomalo`)
- `023` RLS admin-only (`admin_users`/`is_admin()`) · `024` grants de RPC (hardening)
- `025` equivalencia 2 niveles (`contiene_sub_cantidad`/`contiene_sub_unidad`): caja → pz → ml
- `026` revision de fraude (`sospechoso`, `sospecha_motivo`/`origen`/`grupo`/`estado`)
- `027` hardening RPC grants v2 · `028` `ticket_items.orden` · `029` storage admin-only
- `030`–`055`: ver `BITACORA_SESIONES.md` (IA de lectura, revision contra foto, envios, Bodega, etc.)
- `056` `resumen_tickets` (subidos vs oficiales) + `api_keys` + `sucursales.es_prueba` · `057` motivo fraude primero · `058` ajustes de revision (duplicado confirmado cuenta $0; solo sucursales activas) · `059` cinta de empaque a Bodega · `060` `cuentas` + llaves de API atadas a una cuenta (la API nunca es global) · `061` Adan Melchor 19-sep: la factura y una hoja a mano eran la MISMA compra; se queda la factura, desglosada (no es fraude ni gasto doble) · `062`-`064` el playo para emplayar pasa a Bodega (Reyma de Adan Melchor y Polpusa de 1000 pies) y se limpia su catalogo; el clingfilm de cocina NO se toca · `065` papel que dice "Bodega" a mano va a Bodega (se mueve ese renglon, no el producto) · `066` un duplicado sin monto propio cuenta $0, no el monto de su original · `067` el envio de una entrega que solo traia material de Bodega tambien es Bodega; si mezcla, se queda en Otros gastos operativos · `068` `desglose_categoria` (API `/desglose`: una categoria por producto, ej. Bodega) · `069` unidades en minusculas en el desglose · `070`-`072` unificar productos del catalogo (motor con respaldo, detector `sugerir_unificaciones`, descartados) · `073` REGLAS POR NEGOCIO: lo propio de cada negocio sale del codigo compartido y vive como dato (`reglas_ia`, `sucursales.nombres_cliente`) · `074` CERO productos globales: los 21 que habia se repartieron por sucursal (lo que aprende un negocio no le aparece a otro) · `075` indices por producto + detector rapido (65 ms) · `076`-`079` INSUMOS (un insumo = varias presentaciones; Entradas y Stock suman juntas) · `080` guantes: el paquete de Walmart se registra en piezas, estimadas por precio (20 pz) · `081`-`082` `reporte_tickets` (API `/tickets` + hoja Tickets del Excel: ticket por ticket con estado y desglose) · `083` NOTAS del gerente al subir (`registros_tickets.nota` / `nota_para_ia`): solo para humanos, NUNCA se mandan a Gemini; salen en `reporte_tickets` (`notas`), la API y el Excel · `084`-`086` FORMAS DE PAGO: `formas_pago` por cuenta (las crea el admin en Sucursales; `sale_de_caja`; se apagan, no se borran) + `ticket_pagos` (una forma = todo el ticket, monto NULL; varias = monto por forma; sin filas = no registrado, antes del 03-oct-2026); obligatorio al subir; alerta `pagos_no_cuadran` si un mixto no suma el total (no se aprueba solo); `reporte_tickets` con `pagos`, `forma_pago_texto`, `importe_caja/otros`, `motivo_rechazo`, `moneda`, `actualizado` · `087` `revisor_ia_pruebas` (bitacora del SEGUNDO REVISOR IA en prueba; ver `PLAN_REVISOR_IA.md`) · `088` STOCK por conteo fisico (`conteos_inventario`) + `cuenta_opciones` (ajustes de cada negocio: `usa_stock`, `gerente_conteo`) · `089` el admin puede leer el nombre de las cuentas (solo SELECT; RLS sigue limitando a `is_admin()`) · `090`-`091` `clasificar_renglones`: quien revisa dice que articulo es un renglon sin clasificar (nombre limpio; el texto del ticket queda como sinonimo); ignora tickets rechazados · `092` `precios_revisados`: lo decidido sobre una alerta de precio por par de renglones, para no volver a alarmar (lo propone la funcion `revisar-precio`) · `093` `recalcular_precios_ticket`: al corregir un renglon se rehace el historial de precios de ese ticket (solo confirmados) · `094`-`096` articulos Ocasional / No autorizado (`catalogo_productos.uso`, `ticket_items.autorizacion`) · `097` (dos archivos con ese numero) `097_resolver_fraude`: resolver un grupo de Fraude con una sola accion; `097_aprobar_con_categoria`: al aprobar un renglon no autorizado se elige la categoria · `098` modo entrenamiento · `099` ARTICULOS VIGILADOS (`catalogo_productos.vigilar` + `vigilar_motivo`; alerta `articulo_vigilado` a Por revisar, el revisor IA nunca la aprueba) · `100` unificar productos conserva Vigilar · `101` aislamiento por cuenta (RLS, `mi_cuenta()`, `cuenta_usuarios`) · `102`-`103` alertas `pago_distinto` y `nota_a_mano` · `104` invitaciones, alta de cuenta, tope por mes, panel de negocios · `105` historial de precios en la unidad del articulo (en la base hay ademas `105b_precios_recalculo`, sin archivo en el repo) · `106` categorias de la cuenta de prueba · `107`-`108` tarjetas conocidas · `109` cerrar mes y `salidas_caja` (tickets faltantes; la pantalla se retiro el 2026-11-04 y la tabla quedo vacia) · `110` sucursal de prueba por cuenta y fin de la politica anon de sucursales · `111` cualquier renglon puede no contar · `112` funciones de trigger sin permiso de ejecucion · `113`-`114` `salidas_caja.tickets_extra` y `no_es` (una salida con varios tickets; "no es este") · `115` `tarjeta_repone_caja`: el gerente paga con su tarjeta y toma de la caja, ese papel ya no se pregunta · `116` unificar conserva la marca mas estricta (no_autorizado > ocasional > normal) y la decision de cada renglon · `117` (aplicada el 2026-11-08) Fraude: al resolver la copia de un papel repetido, la original que la app marco sola ("Tiene una copia ...") sale de Fraude si en su grupo ya no queda nada abierto (`cerrar_originales_huerfanos`, la llama `resolver_fraude`)

---

## Comandos CLI de referencia

> Seccion heredada del flujo con Codex (retirado 2026-07-28). Los comandos siguen siendo utiles como referencia manual; Claude normalmente despliega con Supabase MCP y Vercel auto-deploya desde GitHub.

```bash
# Supabase
npx supabase functions deploy verificar-pin --project-ref dlmqqmvrgkilptawllep
npx supabase functions deploy procesar-ticket --project-ref dlmqqmvrgkilptawllep
npx supabase functions deploy confirmar-ticket --project-ref dlmqqmvrgkilptawllep
npx supabase functions deploy confirmar-admin --project-ref dlmqqmvrgkilptawllep
npx supabase functions deploy reprocesar-ticket --project-ref dlmqqmvrgkilptawllep
npx supabase functions deploy enviar-alerta-email --project-ref dlmqqmvrgkilptawllep
npx supabase migration new <nombre>
npx supabase db push --project-ref dlmqqmvrgkilptawllep

# Vercel (desde /frontend)
cd frontend && npx vercel --prod

# Google Sheets (no hay CLI, usar scripts/setup-sheet.js como referencia)
```
