// Archivo: .agent/kanban.md
# Kanban Master — tucured-landing

- **Producción:** `https://tucured.ar` · HEAD `d67cb26` · Deploy `6b2554158fcb0ebb5552992f` · MP `production` · GA4 `G-BBB4N4TG4S` · Catálogo 25 (20 exclusivas + 2 Generales + 3 Fiestas)
- **Histórico completo:** [.agent/kanban_archive.md](.agent/kanban_archive.md) · **Ideas:** [.agent/ideas.md](.agent/ideas.md)

## [TODO]

*(Sin tareas activas en TODO — ver BACKLOG)*

## [BACKLOG]

- [ ] **[TASK-102]** [Comercial / Growth / PR] (Prioridad #1) Inicio de fase comercial, campañas de captación, lanzamiento `@tucured.ar` y prospección sobre plataforma productiva (San Miguel de Tucumán / Yerba Buena + mensaje PR a Rubén Orlando).
- [ ] **[QA-FINANCIERO-PROD]** (Postergado / opcional pre-pauta) 1 prueba financiera real de `$4.999` en `https://tucured.ar/empezar.html` con tarjeta/cuenta de tercero + devolución 100% inmediata en Mercado Pago.
- [ ] **[TASK-115]** Vencimiento automático de ventana de seña (Fase 3 Backend/BFF).

## [DONE_RECIENTES] (Últimos 5 — histórico en kanban_archive.md)

* ✅ **[COVERS-25-GENERALES-CARRUSEL]** (18/12/2026): Rubro Generales exclusiva, pill Generales (2), carrusel alto contraste 40x40/44x44 y ?v=20261218b (`d67cb26` · Netlify `6b2554158fcb0ebb5552992f` · `16/16` local + `14/14` smoke vivo).
* ✅ **[QA-OPS-COVERS-E2E]** (18/12/2026): Pruebas online E2E en `https://tucured.ar/empezar.html` (Desktop `1280x800` y Mobile `375x667`) con portadas reales de `/ops` (`salud-anochecer-0a80` video+foto y `servicios-desayuno-8e54` foto fija), carga `/media/covers/*` (`720x1280`, `naturalWidth > 0`) y catálogo dinámico HTTP 200.
* ✅ **[COVERS-23-FASE4B-PROD]** Catálogo 23/23 (20 exclusivas + 3 Edición Fiestas compartida en `/empezar.html`), posters `.webp` HD + 17 loops pulidos en paridad SHA-256 1:1 con `tucured-engine`, limpieza de `mascot/raw` (-11.50 MB), consumo dinámico `/api/portal/covers/catalog` + `/media/` y soporte Solo Foto Fija (`3180469` → `ad17d5b`, Deploy Netlify `6b24cfab3e5232266754a4c6`, `9/9` smoke vivo).
* ✅ **[GA4-FASE1A-PROD]** Instrumentación modular GA4 `G-BBB4N4TG4S` sin PII (`public/js/tucu_analytics.js` 104L) en páginas públicas de captación/onboarding (`6cc6b13`, Deploy Netlify `6b2329b54277efe4c1795a86`, `20/20` local, `14/14` smoke vivo).
* ✅ **[QA-CHROME-ANDROID-CACHE]** Verificación de renovación de caché en Chrome Android normal (sin incógnito) tras `?v=20261215` + higiene Git gobernanza NEXUS OS v16 y untrack de `.netlify/` (commit `37e7d1a`, `[skip ci]`, `0` cambios productivos).
