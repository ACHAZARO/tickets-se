# Revision de Tickets -- CLAUDE.md

## Descripcion
Web app movil para que gerentes de restaurantes (Santa Elena) suban fotos de tickets de gastos operacionales. Backend en Edge Functions (Deno) procesa imagenes con Gemini (vision) **en segundo plano**, extrae **multiples productos por ticket**, auto-categoriza cada renglon y vuelca los datos a Google Sheets. Un admin web audita el costo vs ventas **por sucursal**.

> **Estado de hoy: `PROJECT_STATE.md`** (corto, se reescribe). Este archivo es la guia estable. Historia de sesiones: `BITACORA_SESIONES.md` (consulta puntual, no de arranque).

## Agentes en este repo (Codex retirado 2026-07-28)
- **Claude es el unico agente activo**: edita codigo, despliega edge functions y aplica migraciones (Supabase MCP). El frontend lo despliega Vercel solo al hacer push a `main`. La antigua colaboracion Claude+Codex y su bitacora en `AGENTS.md` quedan SOLO como historial.
- Antes de cambiar codigo: leer `CLAUDE.md`, `PROJECT_STATE.md` y el archivo especifico a tocar.
- `CLAUDE.md` es la unica guia; `AGENTS.md` solo apunta aqui (desde 2026-11-12 ya no se mantienen dos copias). `PROJECT_STATE.md` manda para el estado de hoy, pendientes y decisiones vigentes.
- Deuda o bugs sin corregir en la sesion: una linea en `PROJECT_STATE.md` (o un punto en `PENDIENTES_APP.md`) con fecha y siguiente accion; la evidencia y el detalle van en `BITACORA_SESIONES.md`.
- No pisar cambios no propios. Revisar `git status` antes de editar, usar paths especificos al stagear y nunca commitear secretos.

## Stack
- **Frontend**: Next.js 14 (Vercel), optimizado para movil + panel `/admin`
- **DB + Storage**: Supabase (`tickets-se`, ref: `dlmqqmvrgkilptawllep`)
- **Backend IA**: Supabase Edge Functions (Deno/TypeScript) + **Gemini 2.5-flash** (configurable via secret `GEMINI_MODEL`; el 1.5-flash fue retirado por Google). Procesamiento **async** (`EdgeRuntime.waitUntil`).
- **Destino datos**: Google Sheets API (service account), una fila por renglon
- **Repo**: GitHub `ACHAZARO/tickets-se`, monorepo (`/frontend` + `/backend`)

---

## Estructura del proyecto (mapa corto; el detalle se ve en las carpetas)

- `frontend/` -- app Next.js (Vercel la despliega; root `./frontend`). `app/sucursal/[slug]/` es el flujo del gerente (PIN -> `subir/`) y `app/admin/` el panel. `lib/supabase.ts` usa la anon key. `.env.local` NUNCA se commitea (plantilla: `.env.local.example`).
- `backend/supabase/functions/` -- una carpeta por edge function; **la lista real es esa carpeta**. `_shared/` trae lo comun (`cors.ts`, `google-sheets.ts`, `renglones.ts`).
  `verificar-pin` (POST {slug, pin} -> JWT de sesion) · `procesar-ticket` (POST multipart -> Gemini -> DB) · `confirmar-admin` (el admin confirma tickets revisados) · `reprocesar-ticket` (el admin relanza la IA y reemplaza renglones) · `confirmar-ticket` (**legacy** del gerente: POST {registro_id} -> Sheets + archivo) · `enviar-alerta-email` (Resend, alertas criticas) · `crear-cuenta` (alta de un negocio con invitacion, enlace de un solo uso) · `api-cuentas` (API **SOLO LECTURA** + conector MCP para IAs, llave `tk_...`; ver `API_CUENTAS.md` y `PLAN_IA_CLIENTE.md`) · `revisor-ia` (segundo revisor IA, en prueba) · `revisar-precio`, `avisos-gerente`, `conteo-gerente`.
- `supabase/migrations/` -- migraciones SQL numeradas (en la raiz, NO dentro de `backend/`). Que hizo cada una: `reglas/migraciones-y-comandos.md`.
- `scripts/` -- setup y pruebas, no produccion: `create-sheet.js` (no se usa), `setup-sheet.js` (encabezados del Sheet), `test-migraciones-esquemas.mjs` (prueba del candado de esquemas).

---

## Servicios externos y credenciales

### Supabase
| Campo | Valor |
|---|---|
| Proyecto | tickets-se |
| Ref | `dlmqqmvrgkilptawllep` |
| Region | us-east-1 |
| Plan | Pro |
| URL | `https://dlmqqmvrgkilptawllep.supabase.co` |
| Edge Functions | `https://dlmqqmvrgkilptawllep.functions.supabase.co` |

### Vercel
| Campo | Valor |
|---|---|
| Proyecto | tickets-se |
| Team | achazaros-projects (`team_vuQfWgevRwXGKr6Jq5IAHt41`) |
| URL produccion | `https://tickets-se.vercel.app` |
| Root directory | `./frontend` |

### Google Cloud
| Campo | Valor |
|---|---|
| Proyecto GCP | tickets-se (ID: `606044108682`) |
| Service Account | `tickets-sheets@tickets-se.iam.gserviceaccount.com` |
| APIs habilitadas | Sheets API, Drive API |
| Spreadsheet ID | `1jAV80R_HYPKozGFTtoMAi7R9zyd-ws0CoVi6ES98zao` |

### GitHub
| Campo | Valor |
|---|---|
| Repo | `ACHAZARO/tickets-se` (privado) |
| Branch principal | `main` |

---

## Base de datos (schema)

### Tablas
- **`sucursales`** -- slug URL-safe para QR/rutas. RLS: sin lectura publica desde la migracion `110` (la pagina del gerente lee por la funcion `sucursal_publica`).
- **`empleados`** -- PIN hasheado con bcrypt (pgcrypto). Nunca texto plano.
- **`sucursal_empleados`** -- relacion N:M entre sucursales y empleados.
- **`registros_tickets`** -- auditoria completa + campos Gemini + hash anti-dupes + `sheets_row_id`.

### Columnas clave de `registros_tickets`
| Columna | Tipo | Uso |
|---|---|---|
| `storage_path_original` | TEXT | Ruta en bucket `por-revisar` |
| `storage_path_archivo` | TEXT | Ruta en bucket `archivo` (post-confirmacion) |
| `gemini_raw` | JSONB | Respuesta completa del modelo |
| `hash_imagen` | TEXT | SHA-256 para deteccion de duplicados |
| `estado` | TEXT | `pendiente` -> `confirmado` / `rechazado` / `archivado` |
| `sheets_row_id` | TEXT | Rango de fila insertada en Google Sheets |

### Funcion SQL
`verificar_pin(p_slug, p_pin)` -- SECURITY DEFINER, valida PIN sin exponer logica al cliente. Retorna `empleado_id` (UUID) o NULL.

### Buckets de Storage
- **`por-revisar`** -- imagenes recien subidas, pendientes de confirmacion
- **`archivo`** -- imagenes confirmadas, organizadas por `YYYY-MM/`

---

## Flujo principal (happy path) — ASYNC, multi-producto

```
1. Gerente escanea QR -> /sucursal/[slug]
2. Ingresa PIN -> verificar-pin -> session_token (JWT HMAC propio, 1hr) en sessionStorage
3. Toma/elige UNA O VARIAS fotos -> "Enviar"
   (opcional) escribe una NOTA para quien revisa: se guarda en `registros_tickets.nota`, NUNCA se manda a la IA
4. procesar-ticket (con Authorization: Bearer session_token):
   a. Deriva sucursal/empleado del JWT (no confia en el cliente)
   b. Sube imagen a por-revisar, SHA-256 anti-duplicado
   c. Inserta registros_tickets (encabezado, estado: pendiente)
   d. RESPONDE YA {recibido:true}  ->  "¡Enviado! Gracias" (no espera a la IA)
5. EN SEGUNDO PLANO (EdgeRuntime.waitUntil):
   a. Gemini 2.5-flash extrae LISTA de renglones + auto-categoria (catalogo de la sucursal como contexto)
   b. Inserta N ticket_items (un renglon por producto)
   c. Alertas SOLO por excepcion (ilegible / producto_no_reconocido / sin_unidad / duplicado)
   d. Si NO hay alertas -> AUTO-CONFIRMA: mueve a archivo/AAAA-MM/, 1 fila por item a Sheets, estado=confirmado
   e. Si hay alertas -> queda pendiente para revision del admin
6. Admin (/admin) revisa alertas, corrige por renglon y ensena sinonimos. Audita por sucursal.
```

---

## Edge Functions -- env vars requeridos

Configurados como Supabase Secrets (`npx supabase secrets set`):

| Variable | Descripcion |
|---|---|
| `SUPABASE_URL` | Auto-provisto por Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Auto-provisto por Supabase |
| `JWT_SECRET` | Secret para firmar/verificar tokens de sesion (HMAC SHA-256) |
| `GEMINI_API_KEY` | API key de Google AI Studio para Gemini 2.5 Flash |
| `GEMINI_MODEL` | Opcional; override del modelo Gemini sin redeploy |
| `GOOGLE_SERVICE_ACCOUNT_KEY` | JSON completo de la service account key |
| `GOOGLE_SHEETS_ID` | `1jAV80R_HYPKozGFTtoMAi7R9zyd-ws0CoVi6ES98zao` |

---

## Convenciones de codigo

### Edge Functions (Deno)
- Imports desde URLs (deno.land, esm.sh) -- NO `npm:`
- TypeScript estricto; evitar `any` explicitos salvo wrappers pequenos para Supabase/Edge con `deno-lint-ignore` localizado
- CORS headers en `_shared/cors.ts` -- incluir en TODAS las respuestas
- Errores de Google Sheets son **non-blocking**: el ticket se confirma aunque Sheets falle
- Siempre validar JWT de sesion antes de operar

### Frontend (Next.js)
- Next.js 14 con App Router
- Config en `next.config.mjs` (NO `.ts` -- Next 14 no lo soporta)
- Tailwind CSS, dark theme por defecto
- Optimizado para movil (dvh, safe-area, touch targets)
- Session en `sessionStorage` (no cookies, no Supabase Auth)
- Componentes en `/app` (no `/components` separado por ahora)

### Git
- Commits en espanol o ingles, conventional commits
- NUNCA `git add .` -- siempre paths especificos
- NUNCA force-push, NUNCA `--no-verify`
- NUNCA commitear `.env.local` ni keys de service account

---

## Skills disponibles (ya instaladas)

### Para este proyecto
| Skill | Cuando usarla |
|---|---|
| `superpowers:systematic-debugging` | Bugs en edge functions o frontend |
| `superpowers:verification-before-completion` | Antes de cerrar cualquier feature |
| `superpowers:brainstorming` | Antes de disenar features nuevas |
| `superpowers:writing-plans` | Tareas multi-paso |
| `superpowers:executing-plans` | Seguir un plan aprobado |
| `code-reviewer` | Despues de cambios significativos; 2do pase sobre el diff en commits >200 LOC |
| `historial` | Historial de sesiones viejas (base propia: `auto.py` guarda solo; claude-mem esta apagado desde el 2026-11-30) |
| `frontend-design` | Redisenos grandes de UI |
| `anthropic-skills:pdf` / `xlsx` | Si necesitan reportes |
| Conector de Vercel (claude.ai) | Problemas de deployment y verificar builds (el plugin `vercel` se desinstaló el 2026-11-12) |

### NO usar en este proyecto
- `gws-*` -- No usamos Google Workspace directamente
- `ruflo-*` -- Over-engineering
- `checkpro-codex` / `session-budget` -- ELIMINADOS 2026-07-28 (ya no existen; no recrear)
- `wings-palace` -- Solo para Wings Palace

---

## Workflow de sesion

### Al iniciar
1. Lee este `CLAUDE.md`
2. Lee `PROJECT_STATE.md` para ver el estado actual
3. Identifica la tarea y el area afectada (frontend/backend/schema)

### Durante el trabajo
- Commits frecuentes con mensajes descriptivos
- Push a GitHub despues de cada commit significativo
- Si cambias schema: crear nueva migracion SQL
- Si cambias edge functions: desplegarlas (lo normal es con Supabase MCP; los comandos CLI estan en `reglas/migraciones-y-comandos.md`)
- Si cambias frontend: Vercel auto-deploya desde GitHub

### Al cerrar sesion (OBLIGATORIO)
1. **REESCRIBE `PROJECT_STATE.md`** (no lo alargues; maximo 1-2 paginas): que hay en produccion, que sigue, que espera a Alejandro, decisiones vigentes.
   **Lo que paso en la sesion** (que se hizo, decisiones tecnicas, errores y como se resolvieron, respaldos, datos corregidos) va como entrada NUEVA al inicio de `BITACORA_SESIONES.md` y como nota de cierre con la skill `historial`.
2. **Commit y push** de los cambios a GitHub
3. **Guarda memoria** si hubo decisiones no-obvias
4. **Sesion sustancial:** actualiza `RECUPERACION.md` (secciones 2, 3 y 4) y refresca las copias de `respaldo-config-claude/` (comandos en su README) y corre despues el respaldo a Google Drive (`Documents\Claude\respaldar_claude_a_drive.ps1`, acceso directo `RESPALDO A DRIVE.cmd` en el Escritorio). `DIRECTORIO_CUENTAS.md` se toca solo si cambio una cuenta, correo o llave (nunca con valores)

---

## Migraciones y comandos CLI

- **Migraciones aplicadas: 001–117.** Que hizo cada una (trae reglas de negocio: formas de pago, notas del gerente que NUNCA van a la IA, articulos vigilados, llaves de API atadas a una cuenta): `reglas/migraciones-y-comandos.md`. **Leelo antes de tocar el esquema.** Cada migracion nueva se anota ALLA; aqui solo se sube el numero.
- **Comandos CLI de referencia** (deploy manual de edge functions, `db push`, Vercel): mismo archivo. Lo normal sigue siendo Supabase MCP para funciones y migraciones, y que Vercel despliegue solo al hacer push a `main`.

## Base compartida: un esquema por sistema (2026-11-12)
El proyecto de Supabase `tickets-se` (`dlmqqmvrgkilptawllep`) aloja Tickets y, mas adelante, el POS (a futuro seran uno):

| Esquema | Sistema | Carpeta / repo |
|---|---|---|
| `public` | **Tickets** (este proyecto, sin cambios) | `Documents\Claude\Projects\revisión de tickets` · `ACHAZARO/tickets-se` |
| `pos` | **POS** del restaurante (mudanza PENDIENTE, la hace el hermano del dueño) | `C:\Proyectos\santa-elena-pos` · `ACHAZARO/santa-elena-pos` |

El **bot de WhatsApp NO vive aqui**: tendra su propio proyecto de Supabase (el viejo `santa-elena-pos`, que se renombrara "bot-whatsapp").
**Regla:** cada sistema solo crea o cambia objetos en SU esquema; leer de los otros si se puede. Desde aqui nunca se escribe en `pos`.
**Candados:** hook `.claude/hooks/candado_esquemas.py` (bloquea `apply_migration`/`execute_sql` que escriban mencionando `pos.`; `bot_whatsapp.` tambien, por si acaso) y prueba `node scripts/test-migraciones-esquemas.mjs` (falla si una migracion de `supabase/migrations/` los menciona).

## Tickets faltantes: RETIRADO (2026-11-04)
Alejandro lo quito: comparar contra la caja solo tiene sentido cuando la app tenga su propia caja conectada. No exponerlo por API: confundiria a su sistema de contabilidad (`api-cuentas` no lo lee). Pantalla guardada en `frontend/app/admin/_faltantes/` (carpeta con `_`: Next no la publica) con `frontend/lib/faltantes.mjs`. "Cerrar mes" vivia en esa pantalla y se fue con ella. Los 6 reportes cargados (1,735 salidas) se borraron el 04-nov: el bot de contabilidad de Alejandro ya aclara la caja, y hoy seria redundante. La tabla `salidas_caja` queda vacia para cuando se conecte el POS propio; respaldo local en `_trabajo_beta/rev/salidas_caja_antes.json`.

## Por revisar, lote y alertas suaves (2026-11-03)
Tickets abre en Por revisar. `nota_a_mano`, `producto_no_reconocido` y `sin_unidad` son suaves: si el ticket no trae nada mas y todos sus renglones tienen articulo o categoria, se aprueba en lote (`frontend/app/admin/tickets/por-revisar.tsx`, `seVeBien`). Al subir, un impreso o factura con todo en categoria y solo articulos nuevos o sin unidad se aprende y se aprueba solo. Lo demas se abre uno por uno. Notas y remisiones NUNCA se autoconfirman fuera de entrenamiento. Subir y releer arman los renglones con `_shared/renglones.ts`. Medir la IA sin escribir: `reprocesar-ticket` con `simular: true`.

## Segundo revisor IA (2026-10-03, en prueba)
Edge function `revisor-ia` (admin-only, hoy SOLO modo prueba: no cambia tickets). Juzga tickets con alertas como lo haria un revisor humano y decide `aprobar`/`humano`. Plan, criterios de "listo para venta" y resultados: `PLAN_REVISOR_IA.md`.

## API para el programa de cuentas (2026-09-19)
Edge function `api-cuentas` (solo lectura, `verify_jwt=false` con llave propia `tk_...`, solo hash en `api_keys`). Guia y ejemplos: `API_CUENTAS.md`.
La llave vive en `_secretos/llave-api-programa-cuentas.txt` (gitignored). Los totales salen de la RPC `resumen_tickets`, la MISMA que usa la tarjeta
"Subidos / Oficiales / Por justificar" de `/admin/tickets`: subidos = todo (duplicados incluidos), oficiales = confirmados, por justificar = la diferencia.
Tickets de sucursales reales NO se eliminan (se rechazan) para no perder evidencia.

---

## Notas tecnicas importantes

1. **`next.config.mjs`** -- Next.js 14 NO soporta `.ts`. Usar `.mjs`.
2. **`date_trunc` no es IMMUTABLE** -- filtrar por mes con rangos explicitos, no con funciones.
3. **SHA-256 anti-dupes** -- campo `hash_imagen` en `registros_tickets`.
4. **Google Sheets tabs** -- se crean automaticamente por mes (`2026-06`). El codigo en `_shared/google-sheets.ts` maneja la creacion.
5. **Rate limiting** -- `verificar-pin` tiene rate limit en memoria (5 intentos/minuto por slug). Se resetea en cold start.
6. **RLS** -- activo en todas las tablas (35, verificado en la base el 2026-12-13). Ya no hay ninguna policy publica: la de `sucursales` se quito en la migracion `110`. Las policies que hay son solo para `authenticated`; todo lo demas requiere service_role.

---

**Ultima actualizacion:** 2026-07-28 — Codex retirado del flujo (Claude unico agente); skills estandar actualizadas; claude-mem reactivado. (Anterior 2026-06-08: Tickets concentra revision, renglones y relectura IA. Detalle en `BITACORA_SESIONES.md`.) 2026-11-12: una sola guia (AGENTS.md apunta aqui), estado corto que se reescribe y bitacora aparte. 2026-11-28: seccion de historial al dia (claude-mem restaurado el 2026-11-18). 2026-12-12: estructura resumida a un mapa corto; migraciones y comandos CLI movidos tal cual a `reglas/migraciones-y-comandos.md`; seccion de historial retirada (claude-mem apagado el 2026-11-30; manda `~\.claude\CLAUDE.md`). 2026-12-13: migracion `117` anotada, RLS corregido contra la base (ya no hay lectura publica de `sucursales`), lista de migraciones completada en `reglas/` y documentos subidos a `beta-amigos`.
