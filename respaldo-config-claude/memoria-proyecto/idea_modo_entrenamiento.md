---
name: idea-modo-entrenamiento
description: "05-oct (diseño acordado, sin construir): modo entrenamiento por cuenta para clientes nuevos; IA acepta todo y aprende catálogo/comercios/categorías"
metadata:
  node_type: memory
  type: project
  originSessionId: 099fa0e1-76f1-4f7e-acd5-12ddf678a5ae
  modified: 2026-10-05T22:27:04.340Z
---

Modo entrenamiento (idea de Alejandro, 2026-10-05, en diseño, aún NO construido):
- Al primer ingreso al admin: "¿Deseas iniciar la configuración?". Interruptor en Configuración → Opciones; pestaña "Entrenamiento" al final de Configuración. Por cuenta (ver [[app-para-vender-aislamiento]]).
- En entrenamiento la IA NO manda a revisión ni a fraude: acepta todo y crea artículos/comercios/categorías. Por eso se avisa: sube SOLO tickets ya verificados por el administrador. Después, lo que no esté en la base de entrenamiento va a revisión/fraude.
- Pasos: sucursal+gerente, formas de pago, giro → plantilla de categorías palomeadas (marcar/desmarcar/crear; "otro" = categorías contables genéricas; "puedes agregar más después"), artículos (A lista de insumos primero / B la IA arma catálogo con nombres del ticket y se renombran), subir tickets de un mes o periodo (sin conteo mínimo), revisar Cerebro, aviso "terminaste, ¿desactivar?".

- Decidido 05-oct: es RECOMENDACION, no candado: "usa tu PIN de administrador y toma tú las fotos; sin fraude y solo artículos de la operación habitual". Hoy NO existe PIN de admin: el paso 2 lo crea (el admin se da de alta como empleado). Riesgos 1, 2 y 4 van con la recomendación: duplicado exacto se ignora, ilegible va a revisión, marca "aceptado en entrenamiento".

**Why:** que un cliente nuevo arranque sin cientos de alertas y la IA conozca su negocio.
**How to apply:** antes de construir, resolver los riesgos pendientes (duplicados exactos, ilegibles, quién sube durante entrenamiento, marcar tickets como de entrenamiento). Ver [[revisor-ia-segundo]], [[evidencia-siempre]].
