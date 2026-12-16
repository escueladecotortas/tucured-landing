---
trigger: model_decision
description: "Activar al depurar runtime, ejecutar pruebas de humo, verificar UI en Desktop/Mobile o reiniciar servicios/PM2."
---
# Validación Empírica, UI & Servicios (Nexus OS v16)

- **Kill & Reload verificado:** Tras modificar código de servidor o workers en segundo plano, reiniciar únicamente el proceso afectado para eliminar instancias zombi y validar respuesta real del endpoint/puerto.
- **Pruebas de humo y visibilidad efectiva:** Verificar flujos críticos y renderizado visual en **Desktop (`1280x800`)** y **Mobile (`375x667`)** garantizando `0` overflow horizontal y `0` errores en consola/red.
- **Aislamiento de servicios PM2 / Gateways:** Al reiniciar servicios gestionados (ej. PM2 o nodos WhatsApp/Baileys), operar exclusivamente por nombre/PID del proceso objetivo sin reiniciar ni afectar gateways hermanos.
