---
name: boveda-con-pista
description: "Llaves de Claude = BOVEDA.7z cifrada en Drive + pista en RECUPERACION.md §10; se abre con BOVEDA CLAUDE.cmd, contrasena solo en la terminal"
metadata:
  node_type: memory
  type: project
  originSessionId: f73a32f9-2386-4d59-b769-dd0141d7fac0
  modified: 2026-09-28T17:28:24.022Z
---

Decision 28-sep-2026: las llaves pueden vivir en Drive SOLO cifradas. Boveda = `G:\Mi unidad\00 PARA RECONECTAR AGENTES\Boveda cifrada\BOVEDA.7z` (7-Zip AES-256). Pista de la contrasena en `Documents\Claude\RECUPERACION.md` §10 (solo Alejandro y su hermano la entienden).
Script `Documents\Claude\boveda_claude.ps1` + `BOVEDA CLAUDE.cmd`: abrir (a %TEMP%), cerrar, actualizar (agrega lista `$nuevas`, misma contrasena, sale en Escritorio sin pisar la de Drive), estado.

**Why:** reconectar en PC nueva con "abre la boveda, esta es la pista", como hizo con Antigravity.
**How to apply:** NUNCA pedir ni aceptar la contrasena en el chat (el chat queda en disco). Llave nueva en un proyecto => agregarla a `$nuevas` y pedir a Alejandro correr "Actualizar". Ver [[cuentas-wings-fuera-de-claude]], [[respaldo-drive-recuperacion]].
