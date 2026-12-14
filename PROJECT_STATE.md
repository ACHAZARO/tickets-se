# PROJECT_STATE.md — Revision de Tickets (estado de hoy)

> Foto del estado de HOY. **Se reescribe en cada cierre de sesion; no se alarga.** Lo que paso en cada sesion va al inicio de `BITACORA_SESIONES.md` y a una nota de `historial`.
> Cambio de computadora / recuperacion: `RECUPERACION.md` y `DIRECTORIO_CUENTAS.md`.
>
> **Ultima actualizacion:** 2026-12-13 (documentos verificados contra la base y GitHub, y subidos a `beta-amigos`; noviembre cerrado; diciembre por revisar).

## Produccion

- **EN PRODUCCION, funcional de punta a punta**, con dos negocios reales: Santa Elena y Wings Palace.
- **Codigo: `main` y `beta-amigos` traen el MISMO codigo.** Se fusionaron el 2026-11-13 (`7e148fb`: documentacion, candado de esquemas y `api-cuentas`; sin cambios de frontend). Desde entonces `beta-amigos` solo suma commits de **documentos** y va adelante de `main` (se comprueba con `git diff --stat main...beta-amigos`: nada de `frontend/`, `backend/` ni `supabase/`). Ultimo cambio de pantallas: `bc3f9ba` (2026-11-08, Fraude se cierra desde el detalle). Vercel publica produccion solo desde `main`: esta READY en `2112025` (verificado en Vercel el 2026-12-13).
- **Documentos:** desde el 13-nov los commits de solo documentos se han subido a `beta-amigos` (es la practica de las sesiones, no una regla que haya dictado Alejandro). Empujar a `main` vuelve a publicar la app, asi que `main` se pone al dia solo con su OK. **Ojo:** `main` es la rama por defecto de GitHub: un clon nuevo baja los documentos del 13-nov hasta hacer `git checkout beta-amigos` o poner `main` al dia. Cada push a `beta-amigos` arma un preview en Vercel; los previews usan la MISMA base de datos que produccion.
- **Ramas:** solo quedan `main` y `beta-amigos`, las dos al parejo de GitHub (las cuatro viejas se borraron el 2026-11-13, local y GitHub, junto con la copia de trabajo `entrenamiento`).
- **Migraciones aplicadas:** hasta la 117 (verificado con `list_migrations` el 2026-12-13). En `supabase/migrations/` hay 118 archivos porque el numero `097` se uso dos veces (en la base tambien).
- **Edge functions (verificado en Supabase el 2026-12-13):** 12 activas, las mismas 12 carpetas de `backend/supabase/functions/`. `api-cuentas` publicada = **v14 del 2026-11-13** (con OK de Alejandro; antes se comparo lo publicado con `origin/main`: iguales); ninguna otra se ha publicado desde el 2026-11-03. `api-cuentas` ya manda la forma de pago en `/bandeja`, en `/desglose?detalle=1` y en el conector MCP: `_trabajo_beta/scripts/qa_api_pagos.py` paso esos puntos contra produccion (ultima corrida: 13-nov).
- **Base compartida (2026-11-12):** el proyecto de Supabase aloja tickets y POS, un esquema por sistema, con candado contra los esquemas `pos` y `bot_whatsapp` (`node scripts/test-migraciones-esquemas.mjs` pasa, 2026-12-13). Detalle en `CLAUDE.md`.
- **Acceso a los datos (verificado en la base el 2026-12-13):** 35 tablas en `public`, las 35 con RLS y ninguna policy para anon. Llaves de API activas, las dos de solo lectura: `Programa de revision de cuentas` y `ChatGPT`.
- **Por revisar hoy (consulta del 2026-12-13):** 35 tickets de Santa Elena (subidos del 1 al 12 de diciembre) y 49 de Wings Palace (del 3 al 13). Noviembre quedo cerrado el 02-dic. En la sucursal de prueba `vale` quedan 2 viejos del 24-sep.

## Ultimas sesiones (detalle en la bitacora)

- **2026-12-13** — Solo documentos: guia recortada y `reglas/migraciones-y-comandos.md` subidas a `beta-amigos` tras un segundo pase de revision; lista de migraciones completada (faltaban 17 numeros); este estado y `RECUPERACION.md` al dia; kit `respaldo-config-claude/` refrescado en disco.
- **2026-12-12** — Solo documentos: guia `CLAUDE.md` recortada; migraciones y comandos CLI movidos a `reglas/migraciones-y-comandos.md`.
- **2026-12-05** — Llave de API aparte para ChatGPT (`api_keys`, solo lectura).
- **2026-12-01 y 02** — Noviembre revisado contra foto: 149 aprobados, 1 rechazado (hoja resumen) y 5 para Alejandro: 4 resueltos el 02-dic (c8132270 comprobado en la base el 13-dic) y 1 por confirmar con el (7036e7c8, abajo). Reglas nuevas en `reglas_ia` (Costco, verdura, aceite, mes, transferencias Wings). Parmesano de Wings separado por tamano.
- **2026-11-13** — Guias adelgazadas, `api-cuentas` v14 publicada y `beta-amigos` fusionada a `main`.
- **2026-11-08** — Fraude: los originales de tickets resubidos ya se pueden cerrar desde el detalle.
- **2026-11-06** — Tickets resubidos por duda quedan como duplicado SIN Fraude. Credito de Gemini.
- **2026-11-05** — La API de cuentas manda la forma de pago en todo ticket: el codigo quedo sin publicar hasta el 13-nov.
- **2026-11-04** — Tickets con el mismo encabezado en todas las pestanas; «Tortilla» unificada en Wings; migracion 116; pantalla de Tickets faltantes RETIRADA.
- **2026-11-03** — Beta para negocios de amigos publicada (multi-negocio, alta de cuentas, alertas nuevas, QA 63 de 63). Plan: `PLAN_BETA_AMIGOS.md`.

## Que sigue

1. Lo que reporte Alejandro al revisar tickets reales va primero. Hoy hay 84 de diciembre por revisar (arriba).
2. Lista viva de mejoras de la app: **`PENDIENTES_APP.md`**. Nuevos del 02-dic: #20 a #24; **#23 (mismo articulo en otro tamano no es aumento de precio) es prioridad alta** y #24 es eliminar un ticket que no debio subirse. Siguen, entre otros, #17 (cada negocio decide que proveedor o tipo de papel pasa solo; nota arriba de lo normal siempre se revisa), #13 proveedor declarado y #4 recompensas de tiendas grandes.
3. Planes abiertos, cada uno en su archivo: `PLAN_MODO_APRENDIZAJE.md` (idea con decisiones tomadas, 02-dic; sin construir), `PLAN_BETA_AMIGOS.md`, `PLAN_REVISOR_IA.md` (segundo revisor IA, en prueba), `PLAN_MODO_ENTRENAMIENTO.md`, `PLAN_IA_CLIENTE.md`, `MULTI_NEGOCIO.md`.
4. **Respaldo a Drive:** la ultima corrida es del 2026-12-09. Los documentos del 12 y 13 de diciembre y el kit refrescado entran en la siguiente (la corre Alejandro: `RESPALDO A DRIVE.cmd` del Escritorio).

## Esperando a Alejandro

- **Correos a otros negocios:** verificar un dominio en Resend y poner el secret `ALERTAS_REMITENTE`. Sin eso la beta no puede mandar alertas a los amigos.
- **Supabase:** prender la proteccion de contrasenas filtradas (Authentication). Solo el puede.
- **Primera invitacion real de la beta:** con ella se prueba lo que no se probo a mano (registro tecleado en el navegador contra produccion y el correo de «olvide mi contrasena»).
- **Poner `main` al dia:** decidir si `main` se iguala a `beta-amigos` (solo documentos; vuelve a publicar la app con el mismo codigo, como el 13-nov). Mientras no, un clon nuevo de GitHub trae la guia y el estado del 13-nov.
- **Ticket 7036e7c8 (Santa Elena, $380):** en la base esta confirmado desde el 02-dic 09:05 como «Obleas», con categoria y articulo y sin alertas abiertas. El estado del 02-dic (09:28) lo seguia listando como «Blas, sin concepto». Si «Obleas» es correcto, no hay nada que hacer.
- **Boveda:** la llave de ChatGPT (`_secretos/llave-api-chatgpt.txt`, 05-dic) es posterior a la ultima boveda (`BOVEDA_2026-11-27_1219.7z`): entra cuando corra `BOVEDA CLAUDE.cmd` → Actualizar. Mientras, esa llave solo existe en esta computadora (se puede generar otra).
- **`respaldo-config-claude/` (version refrescada):** en GitHub esta la version del 2026-09-26 (38 archivos, repo privado). La refrescada del 2026-12-13 (guia global, metodo, agentes, `settings.json` sin secretos y la memoria del proyecto) esta solo en disco: el 03-nov el permiso automatico de Claude Code bloqueo subirla y desde entonces la decision es suya.

## Decisiones vigentes del dueno (no re-preguntar)

- Tarjeta en el papel + efectivo declarado es correcto en Wings y Santa Elena (lo paga la moto o el gerente y toma de la caja).
- Nota a mano o remision: siempre la ve una persona, pero se aprueba en lote.
- Reenviar un ticket por duda NO es fraude: duplicado sin Fraude.
- Recompensas de tiendas grandes: el ticket cuenta $0, las entradas a inventario si cuentan.
- Salsas de Wings ($26,670) se registran FUERA de la app a proposito.
- Tickets faltantes: retirado; solo tendria sentido con la caja de la app propia.

## Donde esta la referencia tecnica

- Flujo, stack, schema, edge functions, convenciones: `CLAUDE.md`. Que hizo cada migracion y comandos CLI: `reglas/migraciones-y-comandos.md`.
- «Como funciona al momento», secciones del admin y tablas (version de junio-septiembre 2026): al final de `BITACORA_SESIONES.md`. Verificar contra el codigo antes de fiarse.
- API para el programa de cuentas: `API_CUENTAS.md`. Diseno: `DESIGN.md`. Producto: `PRODUCT.md`.
