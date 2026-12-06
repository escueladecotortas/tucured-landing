// Archivo: .agent/workflows/ideas.md

# 🧠 Banco de Ideas Depurado - tucured-landing

> Registro desacoplado y vigente de iniciativas pendientes (actualizado 2026-12-06).

---

### 1. 🔥 Post-Viaje Inmediato (En espera de luz verde)

- **[IDEA-024] Paso 3B Post-Viaje (`tucured-engine` -> Mercado Pago `production`):** Purgar registros QA en Firestore (incluyendo pruebas de `monitos` / Sandbox) tras el E2E en celular real y conmutar Mercado Pago de `sandbox` a `production`.
- **[IDEA-025] Telemetría Enriquecida de Activaciones & Botón 1-Clic WhatsApp en `/admin`:** Enviar `servicios`, `hasCustomCover` y `hasCustomLogo` a `portal_activations`, incluir `rubro` en `POST /api/portal/covers/lock` y añadir en `/admin` un botón 1-clic para disparar el WhatsApp de activación confirmada tras validar transferencias.
- **[IDEA-014] Validación en Smartphone Real sobre `https://tucured.ar`:** Ejecutar recorrido completo desde teléfono físico (`/mi-espacio.html`, `monitos.tucured.com.ar`, `/admin`, alta nueva con MP Sandbox y publicación instantánea, Showroom multi-rubro y `/t/TK-XXXX`) antes de activar MP Producción.
- **[IDEA-027] Revisión en Smartphone Real & Paridad Warm Glass hacia `tucured-engine`:** Recorrer en mano (celular físico y escritorio) la landing y demos ya desplegadas en `https://tucured.ar`, bajar ajustes finales en bloques PEAC incrementales, replicar paridad a `tucured-engine` y sostener el monitoreo de compatibilidad entre CSS compilado (`dist/`), preflight/utilidades de Tailwind y emulación móvil.

---

### 2. 📦 Backlog Estratégico (Comercial & Escala)

#### Frente Comercial (Alineado a `TASK-102`)
- **[IDEA-009] Mockup 3D y Narrativa del Kit Físico de Mostrador:** Diseñar render 3D interactivo y narrativa visual del kit de bienvenida para comercios (soporte de acrílico con QR de reservas, tarjeta con llave biométrica digital y manual rápido).
- **Google Pomelli / Gemini Vision Asset Studio:** Diseñar briefs visuales para Google Pomelli y `@Atenea` para producción de creativos de Meta Ads e historias de Instagram.
- **Sesión Estratégica con `@tucured-marketing`:** Definición del calendario de lanzamiento comercial y distribución para el Plan $1.000 Mes 1.

#### Frente Escala (Gatillados por volumen)
- **[IDEA-016] Evolución Firestore Multi-Tenant L2/L3:** Conectar el esquema canónico de clientes (`tenants/{tenantId}/customers/{id}` con `email`, `birthday`, `isRestricted`, `deletedAt`), turnos y configuración hacia colecciones Firestore al iniciar onboardings reales.
- **[IDEA-020] Escalabilidad Pragmática HP Mini -> VPS Linux:** Validar operación inicial en el nodo HP Mini a costo fijo `$0` y migrar a VPS Linux en la nube al alcanzar 4–5 clientes pagos sin modificar los subdominios `*.tucured.com.ar`.
- **[IDEA-012] Migración / Soporte `whatsmeow` (`Evolution GO`) en Nodo Mini HP (`192.168.100.27`):** Evaluar puente WhatsApp en Go con *jitter* anti-ráfaga (5–15s) e incorporar en el contrato comercial la tabla de límites operativos recomendados (1–25 msg/día líneas nuevas; 1–80 msg/día líneas maduras) bajo cláusula de uso transaccional responsable.
