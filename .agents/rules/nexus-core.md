---
trigger: always_on
---
# Nexus OS v16 — Núcleo Operativo

- **Idioma y secretos:** Comunicación y comentarios técnicos en español; código, variables, funciones y clases en inglés. Cero secretos o rutas de usuario hardcodeadas (usar `.env` y `os.homedir()`).
- **Soberanía de datos:** Persistencia Local-First y respeto estricto de `DB_TARGET`. Prohibido mezclar entornos sandbox y producción.
- **Edición y modularidad:** Aplicar ediciones quirúrgicas con diffs nativos (`edit_file`). Todo módulo nuevo debe mantenerse estrictamente `< 200` líneas; prohibido refactorizar archivos existentes funcionales únicamente por tamaño.
- **Kanban e ideas (SSOT):** Registrar tareas en `.agent/kanban.md` manteniendo como máximo 5 ítems en `[DONE]` y rotando excedentes de inmediato a `.agent/kanban_archive.md`. Persistir propuestas futuras únicamente en `.agent/ideas.md`.
- **Cierre empírico:** Ninguna tarea se cierra sin verificación automatizada con salida real de consola.
