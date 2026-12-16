---
trigger: glob
globs: "**/src/**/*.js, **/src/**/*.jsx, **/src/**/*.ts, **/src/**/*.tsx, **/system_core/dashboard/**/*.js, **/package.json"
---
# Stack Oficial & Resiliencia Frontend (Nexus OS v16)

- **Stack oficial:**
  - **Master HUD (`system_core/dashboard/`):** Vanilla JS ES6+ modular (aislado con IIFE o módulos limpios para evitar colisiones de scope global), sin bundler.
  - **Satélites web:** Next.js 15 (App Router, `'use client'` solo cuando sea indispensable) o Vite para SPAs livianas, Tailwind CSS v4 (variables CSS nativas) e iconos `lucide-react`.
- **Red y timeouts:** Toda llamada `fetch` debe usar `AbortController` con timeout explícito y manejo de errores degradado sin congelar la UI.
- **Zero-Alert Policy:** Prohibido usar diálogos bloqueantes nativos del navegador (`alert()`, `confirm()`, `prompt()`); usar modales/toasts propios no bloqueantes.
- **Lista negra de dependencias:** Prohibido introducir Bootstrap, Material UI, Chakra UI, Redux, jQuery, FontAwesome o Express innecesario cuando Node HTTP nativo o el framework ya resuelven la capa.
