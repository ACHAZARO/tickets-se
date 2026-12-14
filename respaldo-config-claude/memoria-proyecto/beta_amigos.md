---
name: beta-amigos
description: "03-nov: beta para negocios de amigos; como operar y probar produccion sin navegador; que queda sin probar"
metadata:
  node_type: memory
  type: project
  originSessionId: 5540273a-46da-45c3-aa9a-a4e463f03559
  modified: 2026-11-03T17:36:41.903Z
---

Alejandro pidio (24-oct, /loop) dejar la app lista para negocios de amigos. Estado y decisiones en `PLAN_BETA_AMIGOS.md` y `PROJECT_STATE.md`.

Lo que no esta en el repo:
- Operar sin navegador: la CLI de Supabase tiene sesion (`npx supabase@latest functions deploy <fn> --project-ref dlmqqmvrgkilptawllep --use-api --workdir <proyecto>/backend --yes`; pide `--yes` por ser agente). `--no-verify-jwt` en procesar-ticket, api-cuentas, revisor-ia, verificar-pin, conteo-gerente, avisos-gerente, enviar-alerta-email, crear-cuenta.
- Scripts y resultados de trabajo en `_trabajo_beta/` (gitignored; Windows borra la carpeta temporal): `lib_ops.py` pide las llaves a la CLI y nunca las imprime; `medir_ia.py` mide la IA contra la auditoria; `qa_total.py` prueba alta y aislamiento; `carga.py` y `carga_ia.py`.
- QA visual: cuenta es_prueba creada por API; la sesion se inyecta en localStorage desde `frontend/public/_qa_sesion.json` (gitignored) solo en localhost. Claude no teclea contrasenas ni PINs en el navegador; esos pasos se prueban por API.
- `next build` rompe el servidor de desarrollo que este corriendo (borrar `.next` y reiniciar).
- En Bash los heredocs danan las diagonales inversas: scripts con Write.

Sin probar hasta la primera invitacion real: teclear el registro contra produccion y el correo real de "olvide mi contrasena". Correos de alerta a otros negocios no llegan hasta verificar un dominio en Resend (`ALERTAS_REMITENTE`).

Relacionado: [[por-revisar-lote]], [[tickets-faltantes]], [[revisor-ia-segundo]], [[envios-y-motos]].
