---
name: desplegar-desde-produccion
description: "Antes de publicar una edge function, descargar lo publicado y comparar; otras sesiones publican sin commitear"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 9865bbb8-cbfb-4894-af50-dc9cd75b51ab
  modified: 2026-10-07T01:06:59.297Z
---

El 06-oct-2026 el procesar-ticket publicado (v57) traia el MODO ENTRENAMIENTO de otra sesion que no estaba en git local. Publicar desde la carpeta local lo habria borrado.

**Why:** varias sesiones de Claude trabajan en tickets-se a la vez y publican edge functions con la CLI/MCP antes de commitear.
**How to apply:** antes de `functions deploy`, correr `npx supabase functions download <fn> --project-ref dlmqqmvrgkilptawllep --use-api` en el scratchpad, comparar con lo local y publicar desde la copia descargada + solo el archivo cambiado. Respetar verify_jwt (procesar-ticket va con `--no-verify-jwt`; reprocesar-ticket con verificacion). Relacionado: [[revision-lote-contra-foto]].
