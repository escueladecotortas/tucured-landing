---
trigger: model_decision
description: "Activar para tareas pesadas de cómputo/GPU (FFmpeg batch, ETL Python/Pandas, embeddings, inferencia) o uso del servidor MCP colab-mcp."
---
# Cloud Worker Google Colab (colab-mcp — Nexus OS v16)

- **Disponibilidad bajo demanda:** El servidor MCP `colab-mcp` (configurado en `mcp_config.json`) opera como **Cloud Worker GPU T4** bajo demanda para cargas pesadas: procesamiento FFmpeg batch, ETL Python/Pandas, generación de embeddings e inferencia.
- **Aislamiento de salidas:** Persistir todo artefacto o resultado exclusivamente en `MyDrive/NEXUS_WORKERS/<satelite>/` sin mezclar datos entre satélites ni entornos.
- **Sesión única activa:** Operar siempre con una única pestaña activa de Google Colab conectada para evitar conflictos de contexto en `colab-mcp`.