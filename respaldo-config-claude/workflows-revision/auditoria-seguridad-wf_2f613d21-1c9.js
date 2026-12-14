export const meta = {
  name: 'auditoria-seguridad',
  description: 'Auditoria de ciberseguridad SOLO LECTURA de la PC, proyectos, cuentas y respaldos de Alejandro; hallazgos verificados y priorizados',
  phases: [
    { title: 'Mapa', detail: 'como esta conectado todo (cuentas, servicios, llaves)' },
    { title: 'Hallazgos', detail: '14 revisores en paralelo, uno por area' },
    { title: 'Consolidar', detail: 'quitar duplicados y normalizar' },
    { title: 'Verificar', detail: 'refutacion adversarial de cada hallazgo' },
    { title: 'Huecos', detail: 'critico de completitud + revisores extra' },
    { title: 'Informe', detail: 'borrador del informe en espanol' },
  ],
}

const FECHA = args && args.fecha ? args.fecha : '2026-09-28'

const REGLAS = `
REGLAS OBLIGATORIAS (auditoria de ciberseguridad encargada por el dueno, Alejandro, sobre SU propia computadora, SUS proyectos y SUS cuentas):
1. SOLO LECTURA. Prohibido: Write, Edit, NotebookEdit, git add/commit/push/fetch/pull/checkout/stash, npm install, cualquier herramienta MCP que cree/modifique/borre (apply_migration, deploy_edge_function, execute_sql con INSERT/UPDATE/DELETE/DDL, create_*, update_*, delete_*, trash_file, share_file, buy_*, etc.), cambiar configuracion de Windows, borrar archivos, vaciar papeleras. Comandos de shell solo de consulta. Si dudas, no lo hagas.
2. NUNCA escribas en tu salida el VALOR de un secreto (contrasenas, tokens, API keys, claves privadas, JWT, cookies). Reporta solo: ruta/archivo, tipo de secreto, servicio al que pertenece, fecha, y si esta en texto plano o cifrado. Para detectar patrones usa grep en modo conteo o "archivos que coinciden"; no imprimas las lineas con el valor. No abras ni descifres bovedas (.7z, .enc, .vault.json, .dpapi) ni leas el Administrador de credenciales de Windows.
3. CARPETA FUERA DE ALCANCE Y CANDADO: la carpeta de "publicidad de Mercado Libre" del Escritorio esta fuera de alcance. Un candado (hook) cancela cualquier herramienta cuya ENTRADA (comando, ruta, patron, texto) contenga: (a) ese nombre de carpeta; (b) la secuencia de letras p-u-b-l-i seguida de mas letras y luego un asterisco o un signo de interrogacion (lo disparan, por ejemplo, el prefijo de variables NEXT_PUBLIC_ seguido de un asterisco como comodin, o una pregunta que termina en la palabra publico y el signo de interrogacion); (c) "desktop/" seguido de una ruta con asterisco o interrogacion. Por eso: escribe NEXT_PUBLIC_ sin asterisco (usa grep -i "next_public_" o Grep con patron NEXT_PUBLIC_[A-Z_]+); no pongas signos de interrogacion justo despues de palabras que empiecen por publi; no uses comodines en rutas que empiecen por Desktop/ (usa la herramienta Glob con el parametro path, o find/Get-ChildItem sin comodin en la ruta base). Si un listado te muestra esa carpeta (tambien existe su copia dentro de Drive), saltala sin nombrarla. Tampoco intentes leer conversaciones de otras sesiones. Si el candado te cancela una herramienta, reformula sin el texto que lo dispara; no insistas igual.
4. No modifiques nada "para probar". No hagas ataques activos (fuerza bruta, POST, escaneo de puertos a terceros). Contra los servicios propios del dueno solo consultas GET/lectura.
5. Se concreto y honesto: cada hallazgo con evidencia verificable (ruta:linea, comando y resultado resumido, o documento y seccion). Si algo no lo pudiste comprobar, dilo como "no verificado". No inventes. No infles severidades.
6. Severidad: critica = compromiso directo de dinero, clientes reales o control total de cuentas con poco esfuerzo; alta = exposicion real de secretos/datos o brecha explotable; media = debilidad que facilita un ataque o perdida; baja = higiene; info = contexto util sin riesgo directo.
7. Contexto: Alejandro es emprendedor, no programador. Proyectos: CheckPro (SaaS asistencia, clientes reales, codigo en C:\\claude\\checkpro-live), Revision de Tickets (Documents\\Claude\\Projects\\revisión de tickets, Supabase tickets-se, Vercel), sitio WordPress santaelenacoffeeroasters.com, app restaurante Firebase (C:\\Proyectos), POS nuevo (Desktop\\SANTA ELENA APP), Wings Palace planificador (Meta/IG), WhatsApp agent, despacho abogado (Documents\\Claude\\Projects\\abogado, datos sensibles), Cuentas Santa Elena y Cuentas Wings Palace (trabajados por ChatGPT/Antigravity, solo leer). Respaldo en Google Drive G:\\Mi unidad\\00 PARA RECONECTAR AGENTES y Respaldo Escritorio; boveda cifrada de llaves ahi. Docs maestros: C:\\Users\\koach\\Documents\\Claude\\RECUPERACION.md, DIRECTORIO_CUENTAS.md, MAPA_RECUPERACION.md.
Fecha de hoy: ${FECHA}.
`

const FINDINGS = {
  type: 'object',
  properties: {
    area: { type: 'string' },
    resumen_area: { type: 'string', description: 'Que revisaste, con que comandos/archivos, y que NO pudiste revisar' },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          titulo: { type: 'string' },
          severidad: { type: 'string', enum: ['critica', 'alta', 'media', 'baja', 'info'] },
          categoria: { type: 'string', description: 'ej. secretos-en-disco, cuentas-2fa, codigo-auth, rls, host-windows, respaldo, agentes-ia, supply-chain, datos-personales' },
          evidencia: { type: 'string', description: 'ruta:linea, comando y resultado resumido, o doc y seccion. SIN valores de secretos' },
          impacto: { type: 'string', description: 'que puede pasar, en lenguaje simple' },
          recomendacion: { type: 'string', description: 'que hacer, concreto' },
          esfuerzo: { type: 'string', enum: ['minutos', 'horas', 'dias'] },
          confianza: { type: 'string', enum: ['alta', 'media', 'baja'] },
        },
        required: ['titulo', 'severidad', 'categoria', 'evidencia', 'impacto', 'recomendacion', 'esfuerzo', 'confianza'],
      },
    },
  },
  required: ['area', 'resumen_area', 'findings'],
}

const MAPA_SCHEMA = {
  type: 'object',
  properties: {
    mapa_markdown: { type: 'string', description: 'Mapa en markdown: cuentas -> servicios -> proyectos -> donde vive cada llave; puntos unicos de falla; quien mas tiene acceso' },
    puntos_unicos_de_falla: { type: 'array', items: { type: 'string' } },
    preguntas_abiertas: { type: 'array', items: { type: 'string' } },
  },
  required: ['mapa_markdown', 'puntos_unicos_de_falla', 'preguntas_abiertas'],
}

const VERDICT = {
  type: 'object',
  properties: {
    es_real: { type: 'boolean' },
    severidad_sugerida: { type: 'string', enum: ['critica', 'alta', 'media', 'baja', 'info', 'descartar'] },
    justificacion: { type: 'string' },
    evidencia_adicional: { type: 'string' },
    recomendacion_ajustada: { type: 'string' },
  },
  required: ['es_real', 'severidad_sugerida', 'justificacion', 'evidencia_adicional', 'recomendacion_ajustada'],
}

const CONSOLIDADO = {
  type: 'object',
  properties: {
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          titulo: { type: 'string' },
          severidad: { type: 'string', enum: ['critica', 'alta', 'media', 'baja', 'info'] },
          categoria: { type: 'string' },
          areas: { type: 'array', items: { type: 'string' } },
          evidencia: { type: 'string' },
          impacto: { type: 'string' },
          recomendacion: { type: 'string' },
          esfuerzo: { type: 'string', enum: ['minutos', 'horas', 'dias'] },
        },
        required: ['id', 'titulo', 'severidad', 'categoria', 'areas', 'evidencia', 'impacto', 'recomendacion', 'esfuerzo'],
      },
    },
    notas: { type: 'string' },
  },
  required: ['findings', 'notas'],
}

const GAPS = {
  type: 'object',
  properties: {
    huecos: {
      type: 'array',
      items: {
        type: 'object',
        properties: { titulo: { type: 'string' }, prompt: { type: 'string', description: 'instrucciones completas para un revisor nuevo, solo lectura' } },
        required: ['titulo', 'prompt'],
      },
    },
    comentarios: { type: 'string' },
  },
  required: ['huecos', 'comentarios'],
}

const DOCS = [
  'C:\\Users\\koach\\Documents\\Claude\\RECUPERACION.md',
  'C:\\Users\\koach\\Documents\\Claude\\DIRECTORIO_CUENTAS.md',
  'C:\\Users\\koach\\Documents\\Claude\\MAPA_RECUPERACION.md',
  'C:\\Users\\koach\\Documents\\Claude\\CLAUDE.md',
  'C:\\Users\\koach\\.claude\\CLAUDE.md',
  'C:\\Users\\koach\\Documents\\Claude\\Projects\\revisión de tickets\\CLAUDE.md, DIRECTORIO_CUENTAS.md, RECUPERACION.md, API_CUENTAS.md, AUDITORIA_EVIDENCIA.md',
  'C:\\Users\\koach\\Documents\\Claude\\Projects\\Checkpro\\CLAUDE.md, RECUPERACION.md, NEXT_STEPS.md, PROJECT_STATE.md',
  'C:\\Users\\koach\\Documents\\Claude\\Projects\\Sitio Web Santa Elena\\CLAUDE.md, RECUPERACION.md, PROJECT_STATE.md',
  'C:\\Users\\koach\\Documents\\Claude\\Projects\\whats app agent\\CLAUDE.md, PROJECT_STATE.md',
  'C:\\Users\\koach\\Documents\\Claude\\Projects\\planificador semanal wings palace\\CLAUDE.md',
  'C:\\Users\\koach\\Documents\\Claude\\Projects\\abogado\\CLAUDE.md',
  'C:\\Users\\koach\\Desktop\\Cuentas Santa Elena\\RECUPERACION_ACCESOS_API.md, RECUPERACION_DEL_PROYECTO.md, DIRECTORIO_CUENTAS_E_INTEGRACIONES.md',
  'C:\\Users\\koach\\Desktop\\Cuentas Wings Palace\\RECUPERACION_CUENTAS_WINGS_PALACE_2026-09-23.md, MANUAL_DE_RECUPERACION_Y_NUEVO_MES.md',
  'C:\\Proyectos\\Santa Elena APP\\rest-app\\CLAUDE.md',
  'C:\\Users\\koach\\Desktop\\SANTA ELENA APP\\SANTA ELENA APP CLAUDE (busca su CLAUDE.md / RECUPERACION.md)',
].join('\n- ')

const AREAS = [
  {
    key: 'secretos-disco',
    prompt: `Area: SECRETOS EN TEXTO PLANO EN DISCO. Barre estas raices buscando llaves, tokens, contrasenas y credenciales sin cifrar: C:\\Users\\koach\\Documents\\Claude, C:\\claude, C:\\Proyectos, C:\\Users\\koach\\Desktop (incluye SANTA ELENA APP, Cuentas Santa Elena, Cuentas Wings Palace, credenciales, archivos sueltos CSD_ y BOVEDA), C:\\Users\\koach\\.claude (settings, scheduled-tasks, skills, hooks, se-*.txt, memoria, .credentials.json: solo existencia y permisos), C:\\Users\\koach\\AppData\\Roaming y AppData\\Local (busca carpetas de CLIs: com.vercel.cli, gcloud, supabase, gh, npm/.npmrc, SantaElena\\credenciales, firebase, git-credentials), C:\\Users\\koach (.gitconfig, .git-credentials, .npmrc, .ssh, .aws, .azure). Patrones: .env*, *.pem, *.key, *.pfx, *.p12, id_rsa, serviceAccount*.json, *token*, *secret*, *credential*, sk_live_, sk_test_, whsec_, AKIA, ghp_, github_pat_, eyJ (JWT), -----BEGIN, xox, AIza, 'password' en .md/.txt/.json/.ps1/.py. Excluye node_modules, .git, venv, __pycache__. Para cada hallazgo: ruta, tipo, servicio, fecha de modificacion, si esta en texto plano, y si esta cubierto por alguna exclusion de respaldo (.gitignore, respaldar_claude_a_drive.ps1). Revisa tambien permisos NTFS raros (icacls) en carpetas con llaves y si el disco tiene cifrado (solo consulta). Ojo con la regla 3 (comodines en Desktop): usa Glob con path o find sin comodin en la ruta base.`,
  },
  {
    key: 'agentes-ia',
    prompt: `Area: CONFIGURACION DE CLAUDE CODE Y AGENTES DE IA (superficie de ataque por prompt injection y por permisos). Revisa C:\\Users\\koach\\.claude\\settings.json y settings.local.json (permisos, modo bypass/omitir permisos, allow/deny, hooks, env, plugins habilitados, marketplaces), .claude/ dentro de cada proyecto, .mcp.json en proyectos, C:\\Users\\koach\\.claude\\hooks, scheduled-tasks (SKILL.md con tokens incrustados: checkpro-bug-pipeline), skills instaladas de terceros en ~\\.claude\\skills y ~\\.agents\\skills (supply chain: scripts, llamadas de red), plugins en ~\\.claude\\plugins (que servidores MCP tienen poder de escritura: Supabase apply_migration/execute_sql, Vercel buy_*, Google Drive share/trash, computer-use), claude-mem (C:\\Users\\koach\\.claude-mem, transcripts con posibles secretos tecleados), memoria (~\\.claude\\projects\\*\\memory) con secretos, config de Claude Desktop (AppData\\Roaming\\Claude\\claude_desktop_config.json), Cowork, Codex/Antigravity/ChatGPT configs (AppData, .codex, .antigravity). Evalua: que pasa si una foto de ticket, una pagina web o un archivo con texto malicioso llega a una sesion con permisos omitidos y MCPs de escritura conectados; que controles existen (el hook de aislamiento, el blindaje de la app de tickets) y cuales faltan. NO leas contenido de .credentials.json ni transcripts completos: solo existencia, tamano y grep en conteo.`,
  },
  {
    key: 'host-windows',
    prompt: `Area: SEGURIDAD DEL EQUIPO WINDOWS 11 HOME (solo consultas, usa PowerShell o Bash). Revisa: version/build y ultimas actualizaciones (Get-HotFix, Get-ComputerInfo -Property OsVersion,OsBuildNumber,OsLastBootUpTime); Windows Defender (Get-MpComputerStatus: tiempo real, firmas, ultimo escaneo; Get-MpPreference exclusiones); firewall por perfil (Get-NetFirewallProfile); cifrado de disco (Get-BitLockerVolume o Get-CimInstance -Namespace root/cimv2/security/microsoftvolumeencryption -ClassName Win32_EncryptableVolume; si pide admin, dilo); usuarios locales y administradores (Get-LocalUser, Get-LocalGroupMember Administrators, whoami /groups: si la cuenta diaria es admin); UAC (registro EnableLUA, ConsentPromptBehaviorAdmin); RDP (fDenyTSConnections), SMB1 (Get-SmbServerConfiguration si se puede), uso compartido de carpetas (Get-SmbShare); puertos a la escucha y procesos (Get-NetTCPConnection -State Listen con OwningProcess -> nombre de proceso); autologon (Winlogon AutoAdminLogon/DefaultPassword: solo si existe la clave, NUNCA su valor); bloqueo de pantalla/tiempo de inactividad; programas de inicio (Win32_StartupCommand, carpetas Startup) y tareas programadas de terceros (Get-ScheduledTask no-Microsoft); software instalado y versiones (registro Uninstall de HKLM y HKCU: Node, Python, Git, 7-Zip, Chrome, Google Drive, Claude, Antigravity, VS Code) y si hay versiones viejas conocidas; PowerShell ExecutionPolicy; Windows Hello/passkeys (solo lo documentado); herramientas de acceso remoto instaladas (AnyDesk, TeamViewer, Zoom, etc.); red (perfil de red publico/privado, WiFi guardadas: netsh wlan show profiles SIN key=clear). Reporta lo que no pudiste consultar por falta de permisos.`,
  },
  {
    key: 'git-github',
    prompt: `Area: REPOSITORIOS GIT Y GITHUB. Repos locales a revisar: C:\\Users\\koach\\Documents\\Claude\\Projects\\revisión de tickets, C:\\claude\\checkpro-live (y las demas carpetas de C:\\claude con .git: checkpro-fixes, checkpro-reportes, checkpro-consultas, checkpro-vac, wt), C:\\Users\\koach\\Desktop\\SANTA ELENA APP (busca .git con Glob), C:\\Proyectos, C:\\Users\\koach\\Documents\\Claude (es repo?), Documents\\Claude\\Projects\\Sitio Web Santa Elena y planificador (si tienen .git). Para cada repo: remotes, rama, archivos rastreados sensibles (git ls-files | grep -iE 'env|secret|key|credential|token|serviceaccount|pem'), .gitignore, historial con secretos SIN imprimir valores (git log --all --oneline -G'sk_live_|whsec_|ghp_|github_pat_|AKIA|BEGIN (RSA|PRIVATE)|service_role|eyJhbGci' y git log --all --diff-filter=A --name-only -- '*.env' '*.env.local' 'serviceAccount*.json' '*.pem' '*.key'), commits sin subir. Con gh (solo lectura): gh auth status; gh api user (campo two_factor_authentication); gh repo list ACHAZARO --json name,visibility,isPrivate; por repo: gh api repos/ACHAZARO/<repo> (security_and_analysis: secret_scanning, push_protection, dependabot), gh api repos/ACHAZARO/<repo>/branches/main/protection (404 = sin proteccion), collaborators, deploy keys (gh api .../keys), webhooks (.../hooks: solo URL host y eventos), actions secrets (solo nombres), dependabot alerts abiertos (gh api .../dependabot/alerts?state=open: cuenta por severidad), code scanning alerts. Tambien: ~\\.gitconfig (credential helper), ~\\.git-credentials (solo existencia), tokens de gh (gh auth token NO ejecutar). Reporta que repos no pudiste ver.`,
  },
  {
    key: 'supabase',
    prompt: `Area: SUPABASE (base de datos y backend). Usa las herramientas MCP de Supabase de SOLO lectura (cargalas con ToolSearch: list_projects, get_project, list_tables, list_extensions, list_edge_functions, list_migrations, get_advisors, execute_sql SOLO con SELECT, query_logs). Para cada proyecto que veas (tickets-se dlmqqmvrgkilptawllep y cualquier otro, por ejemplo CheckPro o wings-palace-stories si aparecen): get_advisors type=security y type=performance (lista cada aviso con nombre y objeto); list_tables con rls_enabled por tabla y esquema; SELECT sobre pg_policies (tablas sin policies, policies con USING true para anon/authenticated, roles); funciones SECURITY DEFINER sin search_path fijo (pg_proc + proconfig); grants a anon/authenticated sobre tablas y funciones (information_schema.role_table_grants, routine_privileges); buckets de storage con acceso abierto (storage.buckets.public) y sus policies; pg_cron jobs; extensiones; tablas con datos personales (empleados, PIN hash, clientes) y su exposicion; api_keys (que solo haya hash); admin_users; usuarios de auth (SELECT count(*), last_sign_in, si MFA factors existen en auth.mfa_factors); configuracion de auth que puedas ver (signups, email confirm) en get_project o docs; edge functions con verify_jwt=false (justificado si validan JWT propio: compruebalo en el codigo de backend/supabase/functions de la carpeta de tickets: comparacion de HMAC en tiempo constante, expiracion, algoritmo fijo, secreto de longitud adecuada), rate limiting de verificar-pin (en memoria, se resetea), exposicion de logs. Cruza con los docs: Projects\\revisión de tickets\\DIRECTORIO_CUENTAS.md §8 (MFA desactivado, login por GitHub), CLAUDE.md. NO ejecutes nada que escriba.`,
  },
  {
    key: 'codigo-tickets',
    prompt: `Area: CODIGO DE LA APP DE TICKETS (C:\\Users\\koach\\Documents\\Claude\\Projects\\revisión de tickets: backend/supabase/functions y frontend/). Revisa como auditor de aplicaciones: autenticacion (verificar-pin: bcrypt, rate limit en memoria, enumeracion de sucursales/empleados, JWT HMAC propio: secreto, expiracion, comparacion constante, alg), autorizacion por sucursal/tenant (que un token de una sucursal no pueda subir a otra), validacion de subida de imagenes (tipo MIME, tamano, limite de fotos, hash anti-duplicado), inyeccion de prompt hacia Gemini (que mitigaciones hay en _shared/inyeccion.ts y donde no aplican), inyeccion de formulas en Google Sheets (fix 2026-06-14: sigue), CORS (_shared/cors.ts: origen abierto), manejo de errores que filtre detalles, api-cuentas (llave tk_: hash, comparacion, alcance por cuenta, rate limit, CSV injection en /tickets, MCP), confirmar-admin/reprocesar-ticket (quien puede llamarlas: admin JWT de Supabase Auth), enviar-alerta-email (Resend: quien puede disparar, spam), frontend /admin (auth con Supabase Auth, sessionStorage, exposicion de anon key, rutas sin guard, XSS por dangerouslySetInnerHTML, dependencias), next.config headers de seguridad (CSP, HSTS, X-Frame-Options), package.json versiones y npm audit --json en frontend (solo lectura). Cita archivo:linea.`,
  },
  {
    key: 'codigo-checkpro',
    prompt: `Area: CODIGO DE CHECKPRO (C:\\claude\\checkpro-live; SaaS multi-tenant de asistencia con clientes reales: es el de mayor impacto de negocio). Lee primero su CLAUDE.md y Documents\\Claude\\Projects\\Checkpro\\NEXT_STEPS.md, RECUPERACION.md (ahi se menciona una auditoria de seguridad de 2026-09 en la rama fix/auditoria-2026-09: que quedo pendiente de aplicar en main). Revisa en main: aislamiento por tenant (RLS en supabase/migrations, filtros por organizacion en queries, IDs adivinables), autenticacion y roles (admin/empleado/kiosko, PIN de kiosko, sesiones), API routes y server actions sin verificacion de auth, uso de service_role en cliente o en rutas expuestas, variables NEXT_PUBLIC_ con secretos, geofence y calculo de nomina manipulables desde el cliente (confiar en coordenadas/hora del cliente), subida de archivos, exportes (CSV injection), emails (Resend), middleware, headers de seguridad, cron/jobs, webhooks, logs con datos personales, dependencias (npm audit --json solo lectura), .env.example vs variables reales, migraciones sin aplicar documentadas. Compara ramas fix/auditoria-2026-09 y feat/dashboard-reportes con main solo con git log/diff --stat (sin checkout). Cita archivo:linea.`,
  },
  {
    key: 'firebase-pos',
    prompt: `Area: APP RESTAURANTE FIREBASE (C:\\Proyectos\\Santa Elena APP\\rest-app: cliente/staff/functions, proyecto cafe-santa-elena) y POS NUEVO (C:\\Users\\koach\\Desktop\\SANTA ELENA APP, incluye SANTA ELENA APP CLAUDE y su carpeta apps; repo ACHAZARO/santa-elena-pos). Revisa: firestore.rules y storage.rules (reglas abiertas allow read, write: if true; reglas por rol; validacion de datos), functions (auth en callables/HTTP, CORS, secretos en codigo, serviceAccount.json en disco: solo existencia y si esta en .gitignore), config de firebase en cliente (API key restringida o no), App Check, hosting headers, dependencias (npm audit --json solo lectura), .env.local con variables NEXT_PUBLIC_ (que contienen: solo nombres de variables), Supabase/otros backends del POS (RLS, auth, PIN), pagos (Mercado Pago/Stripe en POS: donde viven las llaves, si hay webhooks sin firma), datos de clientes/empleados. Cita archivo:linea. Recuerda la regla 3: sin comodines en rutas del Escritorio (usa Glob con path).`,
  },
  {
    key: 'wordpress',
    prompt: `Area: SITIO WEB WORDPRESS (santaelenacoffeeroasters.com, WooCommerce, Namecheap cPanel, staging). Fuentes: Documents\\Claude\\Projects\\Sitio Web Santa Elena (CLAUDE.md, RECUPERACION.md, PROJECT_STATE.md, DESIGN_SYSTEM.md, migracion/, snippets-backup/, velocidad/), C:\\Users\\koach\\.claude\\se-*.txt (contrasenas de aplicacion: solo existencia y para que usuario/sitio), Documents\\Claude\\DIRECTORIO_CUENTAS.md. Reconocimiento externo SOLO GET con curl -sS -I / -L (sin POST, sin fuerza bruta, maximo ~15 peticiones) sobre el sitio vivo y, si esta documentada, la URL de staging: cabeceras (Server, X-Powered-By, HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy), redireccion http->https, /wp-json/wp/v2/users (enumeracion de usuarios), /?rest_route=/wp/v2/users, /xmlrpc.php (habilitado o no), /readme.html, /license.txt, /wp-login.php (accesible, captcha/2FA visible en el HTML), /wp-content/uploads/ (listado de directorios), /wp-content/debug.log, /.git/HEAD, /wp-config.php.bak, meta generator (version de WP) y versiones de plugins visibles en HTML (?ver=), cookies Secure/HttpOnly, si staging es accesible desde internet e indexable (robots, noindex, proteccion por contrasena). Revisa en los docs: plugins y sus versiones, usuarios admin, 2FA, respaldos UpdraftPlus (cadencia, donde), LiteSpeed, contrasenas de aplicacion vivas, snippets con llaves de Stripe (stripe-settings-pre-amazon-2026-09-16.json: modo live), migracion pendiente, hosting suspendido por CPU. Cita fuente.`,
  },
  {
    key: 'cuentas-accesos',
    prompt: `Area: CUENTAS, IDENTIDAD Y ACCESOS (la capa mas importante: quien puede entrar a que). Fuentes: Documents\\Claude\\DIRECTORIO_CUENTAS.md (todas las secciones), RECUPERACION.md (§1, §2, §7, pendientes de passkeys), Projects\\revisión de tickets\\DIRECTORIO_CUENTAS.md §8, Projects\\Checkpro\\RECUPERACION.md, Desktop\\Cuentas Santa Elena\\DIRECTORIO_CUENTAS_E_INTEGRACIONES.md y RECUPERACION_ACCESOS_API.md, Desktop\\Cuentas Wings Palace\\RECUPERACION_CUENTAS_WINGS_PALACE_2026-09-23.md. Comprueba en vivo lo que puedas (solo lectura): gh api user -> two_factor_authentication; Vercel MCP (cargar con ToolSearch: list_teams, list_team_members, list_projects, get_project: protection/deployment protection, filter_project_envs SOLO nombres/targets, NUNCA decrypt); Supabase MCP list_organizations/get_organization (miembros, plan); Google Drive MCP (cargar con ToolSearch: search_files por '00 PARA RECONECTAR AGENTES', 'Respaldo Escritorio', 'Boveda cifrada', 'UpdraftPlus' y get_file_permissions de esas carpetas: compartidas con alguien, enlaces abiertos a cualquiera con el enlace). Evalua por cuenta/servicio: 2FA/MFA y de que tipo (SMS vs app vs passkey), correo de recuperacion, telefono, gestor de contrasenas, contrasenas reutilizadas (solo si los docs lo dicen), cuentas compartidas entre negocios (alepolch@gmail.com maneja Drive+GCP+Gemini+Sheets+admin tickets; koach700 maneja GitHub+Vercel+Supabase+Resend+Claude), 'llave maestra' (GitHub sin 2FA da Supabase y Vercel), OAuth apps de terceros con acceso (TikTok, Amazon SP-API, Mercado Libre, Meta), service accounts y su alcance (tickets-sheets@), API keys de Gemini (topes de gasto, restricciones), Resend, Namecheap, Meta Business, WhatsApp, Mercado Pago/Libre, SAT/e.firma (CSD en Escritorio y Drive), quien mas tiene acceso (hermano, empleados, gerentes con PIN, ex-colaboradores como Codex/Antigravity con tokens), tokens de larga vida sin rotacion, procesos de baja. Distingue 'documentado' de 'verificado en vivo'.`,
  },
  {
    key: 'respaldo-recuperacion',
    prompt: `Area: RESPALDOS, RECUPERACION Y RESILIENCIA (ransomware, perdida de PC, perdida de cuenta). Fuentes: Documents\\Claude\\RECUPERACION.md, MAPA_RECUPERACION.md, respaldar_claude_a_drive.ps1, respaldar_config_claude.ps1, boveda_claude.ps1, cifrar_boveda.ps1, Desktop\\_respaldo_drive.ps1 y RESPALDO A DRIVE.cmd, Projects\\*\\RECUPERACION.md. Verifica en disco G:\\Mi unidad (solo lectura): que hay en 00 PARA RECONECTAR AGENTES, Respaldo Escritorio, Respaldo CheckPro BD, UpdraftPlus, Santa Elena - Backups Sitio Web, Radar Precios; secretos en texto plano dentro de Drive (find por .env, *.key, *.pfx, serviceAccount*.json, stripe-settings*.json, 'Login Data', *.dpapi, .credenciales-*; la lista 🧹 de RECUPERACION.md §1: siguen ahi; dentro de Drive existe una copia de la carpeta de publicidad ML: NO la nombres en comandos, solo saltala); datos personales sensibles sin cifrar (Projects\\abogado\\Datos, credenciales fiscales, INE, RFC, CSD, listas de clientes de Cuentas Santa Elena, PIN/empleados exportados); bovedas: BOVEDA_2026-09-28_1320.7z (no abrir; verifica cifrado de nombres con 7z l sin contrasena: debe fallar), bodega_segura y boveda_chatgpt de Wings, BOVEDA_CREDENCIALES_SANTA_ELENA.vault.json y su .sin-pista-*: revisa el CODIGO de los scripts que las crean (gestionar_bodega.py, gestionar_boveda_chatgpt.py, integraciones/boveda-portatil.ps1, boveda_claude.ps1): algoritmo, KDF e iteraciones, sal, IV, autenticacion, donde queda el descifrado, si escriben la contrasena o los valores a disco/log/pantalla, y si la pista en los MD es demasiado obvia. Evalua: copia unica en un solo Drive (sin disco externo, sin versionado offline: ransomware que cifra G:\\ se sincroniza), regla 3-2-1, historial de versiones de Drive, papelera, que NO se respalda (DPAPI, claude-mem, perfiles de navegador, tokens), pruebas de restauracion nunca hechas, dependencia de un solo correo (alepolch), respaldo de BD de CheckPro y tickets (frecuencia, PITR de Supabase segun plan), respaldo de Firebase/Firestore, del sitio WordPress, de Google Sheets, y del contenido de los otros agentes.`,
  },
  {
    key: 'otros-agentes',
    prompt: `Area: CARPETAS DE OTROS AGENTES (ChatGPT/Codex y Antigravity) — SOLO LEER, no modificar ni un byte. Carpetas: C:\\Users\\koach\\Desktop\\Cuentas Santa Elena y C:\\Users\\koach\\Desktop\\Cuentas Wings Palace (y sus subcarpetas, incluidas las ocultas .credenciales-locales, .credenciales-mercadopago, _trabajo, integraciones, historial, output, tmp). Busca: secretos en texto plano (.env, tokens en .md/.json/.py/.ps1/.mjs, exports de API con datos, cookies, sesiones), datos personales de clientes/empleados/proveedores sin proteccion (nombres, telefonos, cuentas bancarias, estados de cuenta Santander, OCR de banco, nomina), scripts que se conectan a APIs (que credenciales usan y de donde las leen, si mandan datos a terceros, si hay endpoints/tuneles abiertos como los mencionados 'tunel 39495/34014', 'representing-albums-equal-dairy'), instrucciones a agentes que permitan escritura peligrosa (AGENTS.md, ANTIGRAVITY_INICIO_*.md: 'save:true', permisos), calidad de sus bovedas (ver codigo: gestionar_bodega.py, gestionar_boveda_chatgpt.py, boveda-portatil.ps1; archivos .sin-pista-* y README con pistas), .gitignore, repos git dentro, node_modules con paquetes raros, archivos ejecutables o descargados. Reporta tambien si alguna practica de esos agentes contradice la politica del dueno (llaves solo cifradas en Drive; nunca contrasenas en el chat). Recuerda la regla 3: rutas del Escritorio sin comodines en comandos (usa Glob con path o find sin comodin en la ruta base).`,
  },
  {
    key: 'navegador-sesiones',
    prompt: `Area: NAVEGADORES, SESIONES GUARDADAS Y PERFILES DE AUTOMATIZACION. Sin leer contenido de bases de datos de cookies ni contrasenas (solo existencia, tamano, fecha y a que sitios pertenecen por nombre de carpeta o docs). Revisa: perfiles persistentes de Playwright/Chromium con sesiones iniciadas: Documents\\Claude\\Projects\\Checkpro\\mobile-audit\\profile, C:\\Users\\koach\\.claude\\se-perfiles, cualquier otro (Glob de 'Login Data', 'Cookies', 'Local State' bajo Documents\\Claude, .claude, .playwright-cli, AppData\\Local\\ms-playwright); a que cuentas dan acceso sin contrasena (admin CheckPro, WordPress, Google, Mercado Libre); si estan en el respaldo a Drive (revisa exclusiones de respaldar_claude_a_drive.ps1 y _respaldo_drive.ps1) y si alguna vez se subieron ('Login Data' en G:\\); perfiles de Chrome del usuario (AppData\\Local\\Google\\Chrome\\User Data: cuantos perfiles, cuentas por nombre en Local State: solo emails, extensiones instaladas con permisos amplios, incluida 'Claude in Chrome'); Edge; si Chrome guarda contrasenas (solo si existe 'Login Data' con tamano > 0); tokens de CLIs en AppData (vercel auth.json, gcloud, gh hosts.yml, supabase access-token, firebase-tools, npm): existencia, fecha, permisos; MCP de Google Drive/Canva conectados a Claude (que alcance). Evalua el riesgo de que un malware o un agente con permisos omitidos use esas sesiones.`,
  },
  {
    key: 'wings-whatsapp-meta',
    prompt: `Area: WINGS PALACE PLANIFICADOR + WHATSAPP AGENT + META + ABOGADO + TAREAS PROGRAMADAS + ARCHIVOS VIEJOS. Carpetas: Documents\\Claude\\Projects\\planificador semanal wings palace (autopublicacion\\.env: solo nombres de variables y fecha; scripts que suben stories a IG/FB: que token usan, vida del token, permisos/scopes, si el token queda en logs; Supabase wings-palace-stories: donde esta la llave, RLS), Documents\\Claude\\Projects\\whats app agent (BOT-FUENTES, reglas-agente: hay datos personales de clientes, numeros, precios internos; instrucciones del agente vulnerables a prompt injection por clientes; tokens de Meta), Documents\\Claude\\Projects\\abogado (Datos/ es 'ALTAMENTE SENSIBLE': que contiene por nombre de archivo, esta en Drive sin cifrar, quien tiene acceso), Documents\\Claude\\Scheduled y ~\\.claude\\scheduled-tasks (tareas que corren solas: con que credenciales, que pueden hacer, tokens incrustados como en checkpro-bug-pipeline), Documents\\Claude\\_archive y C:\\claude\\_archive (secretos o datos viejos olvidados). Reporta por nombre, nunca valores.`,
  },
]

// ---------- Fase 1: mapa ----------
phase('Mapa')
const mapa = await agent(`${REGLAS}
Tu tarea: construir el MAPA DE CONEXIONES del ecosistema del dueno leyendo estos documentos (todos existen; lee completos los tres primeros y lo relevante del resto):
- ${DOCS}
Entrega: (1) mapa en markdown: por cada CUENTA (correo/identidad) -> servicios que controla -> proyectos que dependen -> donde vive cada llave/token (disco, boveda, DPAPI, Administrador de Windows, Drive) y si esta cifrada; (2) puntos unicos de falla (una cuenta, un correo, un telefono, una PC, un Drive); (3) preguntas abiertas que los docs no responden. No emitas hallazgos de seguridad aqui (eso lo hacen otros); solo el mapa fiel y con fuentes (doc y seccion).`,
  { label: 'mapa:conexiones', phase: 'Mapa', schema: MAPA_SCHEMA, effort: 'high' })

// ---------- Fase 2: hallazgos por area ----------
phase('Hallazgos')
const porArea = await parallel(AREAS.map(a => () =>
  agent(`${REGLAS}\n${a.prompt}\n\nMetodo: primero inventaria (que existe), luego revisa, luego reporta. Se exhaustivo dentro de tu area; no te salgas de ella. Devuelve TODOS los hallazgos reales que encuentres (no solo los peores), cada uno con evidencia concreta. Si no encuentras problemas en algo que revisaste, dilo en resumen_area (eso tambien es valioso).`,
    { label: `revisar:${a.key}`, phase: 'Hallazgos', schema: FINDINGS, effort: 'high' })
    .then(r => r ? { ...r, key: a.key } : null)
))
const areasOk = porArea.filter(Boolean)
const areasCaidas = AREAS.filter((a, i) => !porArea[i]).map(a => a.key)
if (areasCaidas.length) log(`Areas sin resultado (agente caido o saltado): ${areasCaidas.join(', ')}`)
const brutos = areasOk.flatMap(r => r.findings.map(f => ({ ...f, area: r.key })))
log(`Hallazgos brutos: ${brutos.length} en ${areasOk.length} areas`)

// ---------- Fase 3: consolidar (barrera justificada: dedup cruzado) ----------
phase('Consolidar')
const cons = await agent(`${REGLAS}
Tu tarea: CONSOLIDAR hallazgos de ${areasOk.length} revisores. Une duplicados (mismo problema visto por varias areas: conserva la mejor evidencia y anota todas las areas), separa los que mezclan dos problemas, normaliza severidades con la escala de las reglas, quita los que no son hallazgos (texto vago sin evidencia) y asigna ids S-001, S-002... ordenados por severidad (critica primero). No inventes hallazgos nuevos ni pierdas ninguno real. Manten la evidencia SIN valores de secretos.
HALLAZGOS BRUTOS (JSON):
${JSON.stringify(brutos)}`,
  { label: 'consolidar', phase: 'Consolidar', schema: CONSOLIDADO, effort: 'high' })
const lista = cons ? cons.findings : brutos.map((f, i) => ({ ...f, id: `S-${String(i + 1).padStart(3, '0')}`, areas: [f.area] }))
log(`Consolidados: ${lista.length}`)

// ---------- Fase 4: verificar (pipeline por hallazgo) ----------
phase('Verificar')
const LENTES = {
  refutar: 'Intenta REFUTARLO: comprueba en vivo (solo lectura) la evidencia; existe de verdad; ya esta mitigado por otro control; esta desactualizado respecto al disco/servicio. Si no puedes comprobarlo, di es_real=true solo si la evidencia citada es concreta y verificable por otro; si es vaga, marca descartar.',
  explotar: 'Evalua EXPLOTABILIDAD e IMPACTO real para ESTE dueno (que tendria que pasar para que alguien lo aproveche, que perderia: dinero, clientes, cuentas, datos de terceros, tiempo), y si la severidad y la recomendacion son las correctas. Ajusta la recomendacion a algo que un no-programador pueda ejecutar o pedir.',
}
function lentesPara(f) {
  if (f.severidad === 'critica' || f.severidad === 'alta') return ['refutar', 'explotar']
  if (f.severidad === 'media') return ['refutar']
  return []
}
const verificados = await pipeline(lista,
  async (f) => {
    const lentes = lentesPara(f)
    if (!lentes.length) return { ...f, verificado: false, veredictos: [] }
    const vs = await parallel(lentes.map(l => () =>
      agent(`${REGLAS}\nEres un verificador independiente y esceptico. Hallazgo a verificar:\n${JSON.stringify(f)}\n\nLente: ${LENTES[l]}\nNo repitas el trabajo completo del area: ve directo a comprobar ESTE hallazgo. Sin valores de secretos en tu salida.`,
        { label: `verificar:${f.id}:${l}`, phase: 'Verificar', schema: VERDICT, effort: 'high' })
        .then(v => v ? { lente: l, ...v } : null)))
    return { ...f, verificado: true, veredictos: vs.filter(Boolean) }
  })
const conVeredicto = verificados.filter(Boolean)
function resolver(f) {
  if (!f.veredictos.length) return { ...f, estado: 'sin-verificar', severidad_final: f.severidad }
  const ref = f.veredictos.find(v => v.lente === 'refutar')
  const exp = f.veredictos.find(v => v.lente === 'explotar')
  if (ref && !ref.es_real) return { ...f, estado: 'descartado', severidad_final: 'descartar' }
  const sev = (exp && exp.severidad_sugerida !== 'descartar') ? exp.severidad_sugerida : (ref ? ref.severidad_sugerida : f.severidad)
  return { ...f, estado: 'confirmado', severidad_final: sev === 'descartar' ? f.severidad : sev }
}
let finales = conVeredicto.map(resolver)
log(`Verificados: ${finales.filter(f => f.estado === 'confirmado').length} confirmados, ${finales.filter(f => f.estado === 'descartado').length} descartados, ${finales.filter(f => f.estado === 'sin-verificar').length} sin verificar (baja/info)`)

// ---------- Fase 5: huecos ----------
phase('Huecos')
const critico = await agent(`${REGLAS}
Eres el critico de completitud de una auditoria de ciberseguridad. Mapa del ecosistema:
${mapa ? mapa.mapa_markdown : '(sin mapa)'}
Areas revisadas y su resumen (que se reviso y que no):
${JSON.stringify(areasOk.map(r => ({ area: r.key, resumen: r.resumen_area })))}
Areas caidas: ${areasCaidas.join(', ') || 'ninguna'}
Hallazgos confirmados (titulos): ${JSON.stringify(finales.filter(f => f.estado !== 'descartado').map(f => f.id + ' ' + f.titulo))}
Pregunta: que falta (una superficie no revisada, un servicio del mapa sin auditar, un 'no pude verificar' que si se puede con otro metodo de solo lectura, un area caida que hay que repetir). Devuelve maximo 6 huecos, cada uno con un prompt COMPLETO y autosuficiente para un revisor nuevo (incluye rutas, comandos sugeridos de solo lectura, y recuerda la regla 3 del candado). Si no falta nada relevante, devuelve lista vacia.`,
  { label: 'critico:completitud', phase: 'Huecos', schema: GAPS, effort: 'high' })
const huecos = critico ? critico.huecos.slice(0, 6) : []
log(`Huecos detectados: ${huecos.length}`)
if (huecos.length) {
  const extra = await pipeline(huecos,
    (h) => agent(`${REGLAS}\nArea: ${h.titulo}\n${h.prompt}\n\nDevuelve TODOS los hallazgos reales con evidencia; si no hay, dilo en resumen_area.`,
      { label: `hueco:${h.titulo.slice(0, 30)}`, phase: 'Huecos', schema: FINDINGS, effort: 'high' }),
    async (r, h, i) => {
      if (!r) return []
      const out = []
      for (const f of r.findings) {
        const id = `H-${String(i + 1).padStart(2, '0')}-${String(out.length + 1).padStart(2, '0')}`
        const base = { ...f, id, areas: ['hueco:' + h.titulo], area: 'hueco' }
        const lentes = lentesPara(f)
        if (!lentes.length) { out.push({ ...base, verificado: false, veredictos: [] }); continue }
        const vs = await parallel(lentes.map(l => () =>
          agent(`${REGLAS}\nEres un verificador independiente y esceptico. Hallazgo a verificar:\n${JSON.stringify(base)}\n\nLente: ${LENTES[l]}\nSin valores de secretos.`,
            { label: `verificar:${id}:${l}`, phase: 'Huecos', schema: VERDICT, effort: 'high' })
            .then(v => v ? { lente: l, ...v } : null)))
        out.push({ ...base, verificado: true, veredictos: vs.filter(Boolean) })
      }
      return out
    })
  const extras = extra.filter(Boolean).flat().map(resolver)
  log(`Hallazgos extra desde huecos: ${extras.length}`)
  finales = finales.concat(extras)
}

// ---------- Fase 6: informe ----------
phase('Informe')
const activos = finales.filter(f => f.estado !== 'descartado')
const orden = { critica: 0, alta: 1, media: 2, baja: 3, info: 4 }
activos.sort((a, b) => (orden[a.severidad_final] ?? 9) - (orden[b.severidad_final] ?? 9))
const informe = await agent(`${REGLAS}
Redacta el INFORME DE AUDITORIA DE CIBERSEGURIDAD en espanol, en markdown, para Alejandro (emprendedor, no programador): lenguaje simple, sin jerga innecesaria, pero con la evidencia tecnica exacta para que cualquier tecnico o agente pueda actuar. Sin valores de secretos. Estructura:
1. Resumen ejecutivo (10 lineas: estado general, los 5 riesgos que mas importan, que hacer esta semana).
2. Mapa de como esta conectado todo (usa el mapa dado, resumido) y puntos unicos de falla.
3. Hallazgos por severidad (critica, alta, media, baja, info): tabla por severidad con id, titulo, area, esfuerzo; y debajo de cada tabla el detalle de cada hallazgo: evidencia, impacto en lenguaje simple, recomendacion concreta, y una linea "Verificacion:" con lo que dijeron los verificadores (confirmado/ajustado y por que).
4. Hallazgos descartados por los verificadores (id, titulo, por que se descarto) para transparencia.
5. Plan de accion: (a) hoy/esta semana (minutos, alto impacto), (b) 30 dias, (c) 90 dias; cada punto con quien lo hace (Alejandro / Claude / otro agente) y que necesita.
6. Como avanzar seguro de aqui en adelante: reglas de higiene para trabajar con agentes de IA (permisos, MCPs, prompt injection, secretos nunca en chat), para llaves y bovedas, para respaldos, para cuentas (2FA, passkeys, gestor), para codigo en produccion (revision antes de main, RLS, dependencias), y una rutina mensual de 20 minutos.
7. Limites de esta auditoria: que NO se reviso o no se pudo verificar y por que (usa los resumenes de area, las areas caidas y las preguntas abiertas del mapa).
MAPA: ${mapa ? mapa.mapa_markdown : '(sin mapa)'}
PUNTOS UNICOS DE FALLA: ${JSON.stringify(mapa ? mapa.puntos_unicos_de_falla : [])}
PREGUNTAS ABIERTAS: ${JSON.stringify(mapa ? mapa.preguntas_abiertas : [])}
RESUMENES DE AREA: ${JSON.stringify(areasOk.map(r => ({ area: r.key, resumen: r.resumen_area })))}
AREAS CAIDAS: ${JSON.stringify(areasCaidas)}
HALLAZGOS ACTIVOS (ordenados): ${JSON.stringify(activos)}
HALLAZGOS DESCARTADOS: ${JSON.stringify(finales.filter(f => f.estado === 'descartado').map(f => ({ id: f.id, titulo: f.titulo, veredictos: f.veredictos })))}
Devuelve SOLO el markdown del informe.`,
  { label: 'informe:borrador', phase: 'Informe', effort: 'high' })

return {
  informe_markdown: informe,
  mapa,
  resumen: {
    areas_ok: areasOk.map(r => r.key),
    areas_caidas: areasCaidas,
    brutos: brutos.length,
    consolidados: lista.length,
    confirmados: activos.filter(f => f.estado === 'confirmado').length,
    sin_verificar: activos.filter(f => f.estado === 'sin-verificar').length,
    descartados: finales.filter(f => f.estado === 'descartado').length,
    por_severidad: activos.reduce((acc, f) => { acc[f.severidad_final] = (acc[f.severidad_final] || 0) + 1; return acc }, {}),
    huecos: huecos.map(h => h.titulo),
  },
  hallazgos: activos.map(f => ({ id: f.id, titulo: f.titulo, severidad: f.severidad_final, estado: f.estado, areas: f.areas, categoria: f.categoria, esfuerzo: f.esfuerzo, evidencia: f.evidencia, impacto: f.impacto, recomendacion: f.recomendacion, veredictos: f.veredictos })),
  descartados: finales.filter(f => f.estado === 'descartado').map(f => ({ id: f.id, titulo: f.titulo, veredictos: f.veredictos })),
  resumenes_area: areasOk.map(r => ({ area: r.key, resumen: r.resumen_area })),
}
