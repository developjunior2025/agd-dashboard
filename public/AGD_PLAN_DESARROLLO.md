# AGD_PLAN_DESARROLLO.md — Plan de Desarrollo: AGD Logistics Marketplace
> Hoja de ruta técnica completa para que Antigravity / IA de desarrollo implemente el marketplace logístico de extremo a extremo. Incluye arquitectura, stack tecnológico, estructura de datos, fases de desarrollo, módulos Nest.js, estructura frontend React.js y criterios de aceptación.

**Proyecto:** AGD Logistics Marketplace  
**Versión:** 1.0  
**Principios:** Mínimo código · Cero hardcoding · FUR como núcleo · Catálogos parametrizados · SIDUNEA espejo sin API directa · Auditoría documental · Soft-lock · Semáforo  
**Documentos base:** `00_MASTER_PROJECT_OVERVIEW.md` → `50_GLOSSARY_AND_APPENDIX_MASTER.md` · `SPRINT_00` → `SPRINT_17`

---

## 1. Visión General del Sistema

### 1.1 Descripción

Plataforma web multiperfil para coordinar operaciones logísticas y documentales entre importadores, exportadores, agentes de aduana, almacenes generales de depósito (AGD), transportistas y administradores del marketplace. Opera simultáneamente como:

- **Portal comercial Yelp-style:** directorio público para descubrir, comparar y contratar servicios logísticos.
- **Backoffice operativo TOS/WMS:** control de citas, gate-in, gate-out, recepción, romana, inventario y ubicación.
- **Mesa de auditoría documental:** conciliación de documentos marketplace vs. SIDUNEA espejo con semáforo y soft-lock.

### 1.2 Objetivos Técnicos

- Alta disponibilidad (99.9% uptime en producción).
- Tiempo de carga inicial < 2.5 segundos (LCP).
- Soporte para múltiples usuarios concurrentes por rol.
- SEO-optimizado para el directorio público logístico.
- Cero hardcoding: tipos, estados, documentos, reglas, permisos y flujos provienen de catálogos y FUR.
- Arquitectura preparada para Antigravity / Google AI Studio desde Sprint 00.

---

## 2. Stack Tecnológico

### 2.1 Frontend

```
Framework:        React.js 18+ (SPA con React Router v6)
Lenguaje:         TypeScript
Estilos:          Tailwind CSS + CSS Variables (tokens AGD)
Componentes:      shadcn/ui (base) + componentes custom AGD
Estado global:    Zustand
Formularios:      React Hook Form + Zod (validación dinámica por FUR)
Peticiones HTTP:  TanStack Query / React Query v5
Gráficas:         Recharts
Tablas:           TanStack Table
Editor rich text: Tiptap (para descripciones de tiendas y productos)
Mapas:            Leaflet + OpenStreetMap (ubicación de AGD y patio)
Internacl.:       i18next (español como idioma base)
Animaciones:      Framer Motion
Íconos:           Lucide React
Imágenes:         Optimización via CDN configurado en DevOps
Testing:          Vitest + React Testing Library + Playwright
```

### 2.2 Backend

```
Framework:        Node.js con NestJS (TypeScript)
API:              REST + WebSockets (notificaciones en tiempo real)
ORM:              TypeORM (con MySQL)
Validación:       class-validator + class-transformer + Zod (FUR schemas)
Autenticación:    JWT (access + refresh tokens) + Passport.js
2FA:              TOTP para SuperAdmin y niveles críticos
Email:            Nodemailer + SendGrid (o Resend)
Archivos:         Multer + S3-compatible (adjuntos documentales)
Cache:            Redis (sesiones, feature flags, catálogos frecuentes)
Queue / Jobs:     Bull (Redis-based) para notificaciones, auditoría y exports
Testing:          Jest + Supertest
```

### 2.3 Base de Datos

```
Principal:        MySQL 8+
Cache:            Redis 7+
Archivos:         S3-compatible (adjuntos, evidencias, documentos)
Search futuro:    MeiliSearch (directorio público logístico)
```

### 2.4 Infraestructura

```
Hosting Backend:  Railway / Render / AWS ECS / Docker
Base de datos:    MySQL managed (PlanetScale, AWS RDS o propio)
CDN:              Cloudflare (assets, imágenes, adjuntos)
CI/CD:            GitHub Actions
Monitoreo:        Sentry (errores) + Grafana/Prometheus (métricas)
Logs:             Winston + Logtail / Datadog
SSL:              Let's Encrypt / Cloudflare
Contenedores:     Docker + Docker Compose para desarrollo local
```

---

## 3. Arquitectura del Sistema

### 3.1 Diagrama de Alto Nivel

```
┌──────────────────────────────────────────────────────────────────┐
│                          USUARIOS                                │
│  Importador/Exportador │ Agente Aduana │ AGD │ Transportista     │
│  Auditor │ Finanzas │ Superadmin │ Visitante Público             │
└──────────────────────────────────────────────────────────────────┘
                                │
                        [CDN / Load Balancer]
                                │
┌──────────────────────────────────────────────────────────────────┐
│                     API LAYER (NestJS)                           │
│  CoreModule │ FurModule │ AuthModule │ MarketplaceModule         │
│  LogisticsCaseModule │ TosModule │ WmsModule │ DocumentsModule   │
│  SiduneaMirrorModule │ AuditModule │ SoftLockModule              │
│  FinanceModule │ SeoModule │ ReportsModule │ NotificationsModule │
└──────────────────────────────────────────────────────────────────┘
         │                │               │               │
      [MySQL]           [Redis]        [S3/CDN]        [Bull Queue]
         │                │
   [TypeORM]        [Cache / Sessions]
                          │
                  [Workers / Job Processors]
                  (emails, auditoría, exports, notificaciones)
```

### 3.2 Arquitectura de Doble Capa

El sistema opera con dos capas paralelas que se concilian documentalmente:

```
CAPA COMERCIAL MARKETPLACE          CAPA OPERATIVA AGD
──────────────────────               ──────────────────────
mkt_stores (tiendas AGD)             tos_appointments (citas)
mkt_products (servicios)             tos_gate_events (gate-in/out)
mkt_orders (órdenes)                 wms_receipts (recepción)
doc_records tipo BL-C                wms_weight_records (romana)
fin_invoices (facturas)              wms_locations (inventario)

           ↓ AUDITORÍA CRUZADA ↓
    aud_rules + aud_cross_check_runs
    aud_semaphore_states (Verde/Amarillo/Rojo)
    lock_records (soft-lock)

           ↓ SIDUNEA ESPEJO ↓
    sid_manifest_headers (CAR_MAST)
    sid_dua_headers (DUA)
    sid_arr_act_headers (ARR/ACT)
    sid_psal_headers (P-SAL)
```

### 3.3 Módulos del Backend (Nest.js)

```
src/
├── core/             — Catálogos, parámetros, workflows, feature flags, audit trail
├── fur/              — FUR records, schemas, versiones, validaciones
├── auth/             — JWT, 2FA, RBAC/ABAC, scopes, sesiones
├── marketplace/      — Actores, tiendas, productos, órdenes, cotizaciones, reseñas
├── logistics-case/   — Expediente logístico central
├── tos/              — Citas, slots, gate-in, gate-out, patio, romana
├── wms/              — Recepción, inventario, ubicación, movimientos
├── documents/        — Documentos genéricos, versiones, adjuntos
├── sidunea-mirror/   — Transcripción SIDUNEA espejo (sin API directa)
├── audit/            — Motor auditoría cruzada, semáforo, discrepancias
├── soft-lock/        — Bloqueos lógicos, solicitudes, aprobaciones
├── finance/          — Facturas, pagos, comisiones, liquidaciones
├── seo/              — Directorio público, JSON-LD, slugs, sitemap
├── reports/          — Reportes por rol, exports seguros, KPIs
├── notifications/    — Eventos transaccionales, plantillas, preferencias
└── common/           — Utilidades, filtros, interceptors, DTOs compartidos
```

---

## 4. Modelo de Datos — Entidades Principales

> **Principio:** Ningún tipo, estado, rol, documento ni regla se hardcodea. Todo proviene de `core_catalog_items`, `core_statuses`, `fur_schemas` o `auth_roles`.

### 4.1 auth_users — Usuario del sistema

```typescript
// Referencia conceptual Odoo: res.users
interface AuthUser {
  id:                 bigint           // ID interno
  public_id:          string           // ID público externo
  fur_record_id:      bigint           // FUR-U asociada
  email:              string           // Único
  password_hash:      string | null
  display_name:       string
  phone:              string | null
  status_id:          bigint           // → core_statuses (parametrizado)
  last_login_at:      Date | null
  metadata_json:      JSON | null
  created_at:         Date
  updated_at:         Date
  deleted_at:         Date | null
  // Relaciones:
  // auth_user_roles → auth_roles
  // auth_user_scopes → auth_scopes
  // mkt_actor_users → mkt_actors
}
// Estados via core_statuses: PENDING_VERIFICATION, ACTIVE, SUSPENDED, BANNED
// Roles via auth_roles: importador, exportador, agente_aduana, operador_agd,
//                       operador_wms, transportista, auditor, finanzas, superadmin
```

### 4.2 mkt_actors — Actor logístico (empresa/participante)

```typescript
// Referencia conceptual Odoo: res.partner
interface MktActor {
  id:                     bigint
  public_id:              string
  fur_record_id:          bigint           // FUR-ACTOR
  actor_type_id:          bigint           // → core_catalog_items (importador, exportador, etc.)
  legal_name:             string           // Razón social
  trade_name:             string | null    // Nombre comercial
  tax_id:                 string           // RIF/RUC/NIT
  country_id:             bigint
  status_id:              bigint
  verification_status_id: bigint
  metadata_json:          JSON | null
  created_at:             Date
  // Tipos via catálogo: importador, exportador, agente_aduana,
  //                     agd, almacen, patio, transportista
}
```

### 4.3 mkt_stores — Tienda logística AGD

```typescript
// Referencia conceptual Odoo: res.partner (empresa con perfil operativo)
interface MktStore {
  id:                     bigint
  public_id:              string
  fur_record_id:          bigint           // FUR-STORE
  actor_id:               bigint           // → mkt_actors
  store_type_id:          bigint           // agd, almacen, patio, operador_logistico
  name:                   string
  slug:                   string           // URL pública Yelp-style
  description:            string | null
  status_id:              bigint
  public_visibility:      boolean
  verification_status_id: bigint
  payload_json:           JSON | null      // Capacidades, servicios, tarifas
  created_at:             Date
}
```

### 4.4 log_cases — Expediente logístico

```typescript
// Entidad operativa central — sin equivalente directo en Odoo
interface LogCase {
  id:                     bigint
  public_id:              string
  case_number:            string           // Secuencia de core_sequences
  case_type_id:           bigint           // importacion, exportacion, transito, deposito
  importer_actor_id:      bigint | null
  exporter_actor_id:      bigint | null
  agd_store_id:           bigint
  customs_agent_actor_id: bigint | null
  transporter_actor_id:   bigint | null
  status_id:              bigint           // Estado operativo
  audit_status_id:        bigint           // Estado auditoría
  semaphore_state_id:     bigint           // Verde / Amarillo / Rojo
  soft_lock_active:       boolean
  metadata_json:          JSON | null
  created_at:             Date
  // Relaciones:
  // tos_appointments, wms_receipts, doc_records, sid_*,
  // aud_cross_check_runs, lock_records, fin_invoices
}
```

### 4.5 tos_appointments — Cita TOS

```typescript
// Sin equivalente Odoo — TOS logístico portuario
interface TosAppointment {
  id:                 bigint
  public_id:          string
  fur_record_id:      bigint           // FUR-TOS
  case_id:            bigint           // → log_cases
  store_id:           bigint           // → mkt_stores
  slot_id:            bigint           // → tos_appointment_slots
  appointment_type_id: bigint          // entrada, salida
  vehicle_plate:      string
  driver_id:          bigint | null    // → tos_driver_registry
  scheduled_at:       Date
  gate_in_at:         Date | null
  gate_out_at:        Date | null
  status_id:          bigint
  yard_area_id:       bigint | null
  metadata_json:      JSON | null
  created_at:         Date
  // Estados via catálogo: PENDIENTE, CONFIRMADA, GATE_IN, EN_PATIO,
  //                       GATE_OUT, COMPLETADA, CANCELADA
}
```

### 4.6 wms_receipts — Acta de Recepción Interna

```typescript
// Sin equivalente Odoo — WMS logístico con romana y conciliación
interface WmsReceipt {
  id:                 bigint
  public_id:          string
  fur_record_id:      bigint           // FUR-WMS
  case_id:            bigint
  store_id:           bigint
  appointment_id:     bigint | null    // → tos_appointments
  receipt_number:     string
  received_by_id:     bigint           // → auth_users
  received_at:        Date
  declared_packages:  number | null    // Bultos declarados en BL
  received_packages:  number | null    // Bultos realmente recibidos
  declared_weight_kg: number | null    // Peso declarado BL
  actual_weight_kg:   number | null    // Peso real romana
  weight_variance_pct: number | null   // Variación calculada
  status_id:          bigint
  metadata_json:      JSON | null
  // Relaciones:
  // wms_receipt_lines, wms_weight_records, wms_container_records
}
```

### 4.7 doc_records — Documento marketplace o SIDUNEA espejo

```typescript
// Referencia conceptual Odoo: ir.attachment + mail.message
interface DocRecord {
  id:               bigint
  public_id:        string
  fur_record_id:    bigint           // FUR-DOC-MKT o FUR-DOC-SID
  doc_type_id:      bigint           // → doc_types (BL-C, CITA, ACTA-WMS, P-SAL-C, FACTURA)
  case_id:          bigint | null
  store_id:         bigint | null
  title:            string
  doc_number:       string | null
  status_id:        bigint
  current_version:  number
  is_sidunea_mirror: boolean         // true = transcripción espejo
  payload_json:     JSON | null      // Campos del documento por tipo
  schema_version:   string
  issued_at:        Date | null
  created_by:       bigint
  created_at:       Date
  // Relaciones:
  // doc_versions, doc_attachments, doc_fields, doc_validation_results
}
// Tipos de documento via catálogo:
// BL-C (B/L Comercial), CITA-TOS, ACTA-WMS, P-SAL-C (Pase Salida Comercial),
// FACTURA, DUA-ESP, MANIFIESTO-ESP, ARR-ACT-ESP, P-SAL-ESP
```

### 4.8 sid_dua_headers — DUA espejo

```typescript
// Sin equivalente Odoo — Gemelo documental SIDUNEA (solo transcripción manual)
interface SidDuaHeader {
  id:                   bigint
  public_id:            string
  case_id:              bigint
  mirror_session_id:    bigint           // → sid_mirror_sessions
  doc_record_id:        bigint           // → doc_records tipo DUA-ESP
  dua_number:           string | null    // Número DUA transcrito
  regime_code_id:       bigint           // → sid_regime_codes (IM4, EX4, etc.)
  customs_office:       string | null
  declarant_name:       string | null
  consignee_name:       string | null
  country_origin_id:    bigint | null
  country_destiny_id:   bigint | null
  fob_value:            number | null
  fob_currency_id:      bigint | null
  gross_weight_kg:      number | null
  packages_count:       number | null
  selectivity_channel:  string | null    // Verde, Amarillo, Rojo
  transcribed_by:       bigint           // → auth_users (agente aduana)
  transcribed_at:       Date
  status_id:            bigint
  metadata_json:        JSON | null
  // IMPORTANTE: estos datos son transcripción manual privada.
  // No reemplazan ni modifican el DUA oficial en SIDUNEA World.
}
```

### 4.9 aud_rules — Regla de auditoría cruzada

```typescript
// Sin equivalente Odoo — Motor de auditoría AGD
interface AudRule {
  id:                 bigint
  fur_record_id:      bigint           // FUR-AUD
  rule_set_id:        bigint           // → aud_rule_sets
  name:               string
  description:        string | null
  source_doc_type_id: bigint           // Documento fuente (BL-C, WMS, etc.)
  target_doc_type_id: bigint           // Documento a comparar (DUA-ESP, ARR-ACT, etc.)
  field_source:       string           // Campo a comparar en fuente
  field_target:       string           // Campo a comparar en destino
  operator_id:        bigint           // IGUAL, DIFERENCIA_PCT, MAYOR_QUE, etc.
  tolerance_type_id:  bigint           // ABSOLUTA, PORCENTUAL
  tolerance_value:    number | null
  severity_id:        bigint           // CRITICA, ADVERTENCIA, INFO
  on_fail_action_id:  bigint           // SOFT_LOCK, SEMAFORO_ROJO, ALERTA
  is_active:          boolean
  metadata_json:      JSON | null
  // Reglas nunca hardcodeadas. Todas configuradas desde Superadmin.
}
```

### 4.10 lock_records — Soft-lock

```typescript
// Sin equivalente Odoo — Bloqueo lógico comercial AGD
interface LockRecord {
  id:               bigint
  public_id:        string
  case_id:          bigint
  lock_reason_id:   bigint           // → lock_reasons (parametrizado)
  locked_entity:    string           // 'expediente', 'inventario', 'salida', 'documento'
  locked_entity_id: bigint
  locked_by_rule_id: bigint | null   // → aud_rules (auto-lock)
  locked_by_user_id: bigint | null   // Lock manual
  locked_at:        Date
  is_active:        boolean
  released_at:      Date | null
  released_by:      bigint | null
  metadata_json:    JSON | null
  // El soft-lock impide emitir P-SAL-C o factura hasta resolución.
  // El desbloqueo requiere autorización y genera audit trail.
}
```

---

## 5. API Endpoints Principales

### 5.1 Autenticación — `/api/auth`

```
POST   /auth/register              — Registro por rol (importador, agente, agd, etc.)
POST   /auth/login                 — Login email+password
POST   /auth/logout                — Cerrar sesión
POST   /auth/refresh               — Renovar access token
POST   /auth/verify-email          — Verificar email con token
POST   /auth/forgot-password       — Solicitar recuperación
POST   /auth/reset-password        — Establecer nueva contraseña
POST   /auth/2fa/setup             — Configurar 2FA (SuperAdmin obligatorio)
POST   /auth/2fa/verify            — Verificar código 2FA
```

### 5.2 Directorio Público — `/api/public`

```
GET    /public/stores              — Listado Yelp-style de AGD y operadores
GET    /public/stores/:slug        — Perfil público de tienda AGD
GET    /public/categories          — Categorías de servicios logísticos
GET    /public/stores/:slug/reviews — Reseñas públicas verificadas
```

### 5.3 Expediente Logístico — `/api/cases`

```
POST   /cases                      — Crear expediente [IMPORTADOR/EXPORTADOR]
GET    /cases/:id                  — Ver expediente [partes vinculadas]
PATCH  /cases/:id/status           — Actualizar estado [rol autorizado]
GET    /cases/:id/timeline         — Timeline de eventos
GET    /cases/:id/checklist        — Checklist documental
GET    /cases/:id/audit-summary    — Resumen de auditoría y semáforo
```

### 5.4 TOS — Citas y Patio — `/api/tos`

```
GET    /tos/slots                  — Slots disponibles [AGD/IMPORTADOR]
POST   /tos/appointments           — Crear cita de entrada [IMPORTADOR/TRANSPORTISTA]
PATCH  /tos/appointments/:id       — Actualizar cita [AGD]
POST   /tos/appointments/:id/gate-in  — Registrar gate-in [OPERADOR_AGD]
POST   /tos/appointments/:id/gate-out — Registrar gate-out [OPERADOR_AGD]
GET    /tos/appointments           — Listar citas [por rol y tienda]
```

### 5.5 WMS — Recepción e Inventario — `/api/wms`

```
POST   /wms/receipts               — Crear acta de recepción [OPERADOR_WMS]
PATCH  /wms/receipts/:id           — Actualizar recepción
POST   /wms/receipts/:id/weight    — Registrar pesaje romana [OPERADOR_WMS]
GET    /wms/inventory              — Consultar inventario [AGD/IMPORTADOR]
POST   /wms/movements              — Registrar movimiento interno [OPERADOR_WMS]
GET    /wms/locations              — Mapa de ubicaciones [AGD]
```

### 5.6 Documentos — `/api/documents`

```
POST   /documents                  — Crear documento [por rol y tipo]
GET    /documents/:id              — Ver documento [partes vinculadas]
POST   /documents/:id/versions     — Nueva versión [autor]
POST   /documents/:id/attachments  — Adjuntar archivo [autor]
PATCH  /documents/:id/status       — Cambiar estado [rol autorizado]
GET    /documents/case/:caseId     — Documentos por expediente
```

### 5.7 SIDUNEA Espejo — `/api/sidunea`

```
POST   /sidunea/sessions           — Abrir sesión de transcripción [AGENTE_ADUANA]
POST   /sidunea/manifest           — Transcribir manifiesto
POST   /sidunea/dua                — Transcribir DUA
POST   /sidunea/arr-act            — Transcribir ARR/ACT
POST   /sidunea/psal               — Transcribir P-SAL
PATCH  /sidunea/:type/:id          — Corregir transcripción [AGENTE_ADUANA]
GET    /sidunea/case/:caseId       — Documentos espejo por expediente
```

### 5.8 Auditoría — `/api/audit`

```
POST   /audit/run/:caseId          — Ejecutar auditoría cruzada [AUDITOR/SISTEMA]
GET    /audit/results/:caseId      — Resultados de auditoría
GET    /audit/semaphore/:caseId    — Estado del semáforo
GET    /audit/discrepancies/:caseId — Discrepancias detectadas
POST   /audit/resolve/:discrepancyId — Registrar resolución [AUDITOR]
```

### 5.9 Soft-Lock — `/api/locks`

```
GET    /locks/case/:caseId         — Locks activos por expediente
POST   /locks/release-request      — Solicitar desbloqueo [AGENTE/IMPORTADOR]
PATCH  /locks/release/:requestId   — Aprobar/rechazar desbloqueo [AUDITOR/ADMIN]
```

### 5.10 Superadmin — `/api/admin`

```
# Usuarios
GET    /admin/users                — Listar usuarios con filtros
PATCH  /admin/users/:id/status     — Cambiar estado
GET    /admin/users/:id/activity   — Log de actividad

# Tiendas y actores
GET    /admin/stores               — Listar tiendas
GET    /admin/stores/pending       — Tiendas pendientes de verificación
PATCH  /admin/stores/:id/verify    — Verificar tienda
PATCH  /admin/stores/:id/reject    — Rechazar con razón

# Catálogos y parámetros
GET    /admin/catalogs             — Listar catálogos
POST   /admin/catalogs/:id/items   — Agregar ítem
PATCH  /admin/catalogs/:id/items/:itemId — Editar ítem

# Reglas de auditoría
GET    /admin/audit/rules          — Listar reglas FUR-AUD
POST   /admin/audit/rules          — Crear regla
PATCH  /admin/audit/rules/:id      — Editar regla

# Feature flags
GET    /admin/feature-flags        — Estado de módulos
PATCH  /admin/feature-flags/:key   — Activar/desactivar

# Reportes y KPIs
GET    /admin/analytics/overview   — KPIs globales operativos
GET    /admin/analytics/audit      — Métricas de auditoría
GET    /admin/analytics/tos        — Métricas TOS
GET    /admin/analytics/wms        — Métricas WMS
```

---

## 6. Estructura del Proyecto Frontend

```
src/
├── app/
│   ├── (public)/
│   │   ├── page.tsx                    — Landing page / Home Yelp-style
│   │   ├── directorio/
│   │   │   ├── page.tsx                — Directorio logístico público
│   │   │   └── [categoria]/page.tsx    — Por tipo de servicio
│   │   └── tienda/
│   │       └── [slug]/page.tsx         — Perfil público de AGD
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── registro/page.tsx           — Multi-rol (importador, agente, agd, etc.)
│   ├── (portal)/
│   │   ├── importador/                 — Portal Importador/Exportador
│   │   │   ├── dashboard/
│   │   │   ├── expedientes/
│   │   │   └── documentos/
│   │   ├── agente/                     — Portal Agente de Aduana
│   │   │   ├── dashboard/
│   │   │   ├── expedientes/
│   │   │   └── sidunea/
│   │   ├── agd/                        — Portal AGD / Almacén
│   │   │   ├── dashboard/
│   │   │   ├── tos/
│   │   │   └── wms/
│   │   ├── transportista/              — Portal Transportista
│   │   │   ├── dashboard/
│   │   │   └── citas/
│   │   └── auditor/                    — Portal Auditoría
│   │       ├── dashboard/
│   │       ├── expedientes/
│   │       └── semaforo/
│   └── (admin)/
│       └── superadmin/                 — Backoffice SuperAdmin
│
├── components/
│   ├── ui/                             — Componentes base (shadcn + AGD custom)
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── Sidebar.tsx                 — Sidebar por rol
│   │   └── MobileNav.tsx
│   ├── fur/
│   │   ├── FurDynamicForm.tsx          — Formulario dinámico por FUR schema
│   │   └── FurCard.tsx
│   ├── store/
│   │   ├── StoreCard.tsx               — Card Yelp-style de AGD
│   │   ├── StoreGrid.tsx
│   │   └── StoreDetail.tsx
│   ├── case/
│   │   ├── CaseSummaryCard.tsx
│   │   ├── CaseTimeline.tsx
│   │   └── CaseChecklist.tsx
│   ├── tos/
│   │   ├── AppointmentCalendar.tsx
│   │   ├── AppointmentCard.tsx
│   │   └── GateEventForm.tsx
│   ├── wms/
│   │   ├── ReceiptForm.tsx
│   │   ├── WeightRecordForm.tsx
│   │   └── WmsLocationMap.tsx
│   ├── documents/
│   │   ├── DocumentDynamicForm.tsx
│   │   ├── DocumentCard.tsx
│   │   └── EvidenceUploader.tsx
│   ├── sidunea/
│   │   ├── ManifestForm.tsx
│   │   ├── DuaForm.tsx
│   │   ├── ArrActForm.tsx
│   │   └── PsalForm.tsx
│   ├── audit/
│   │   ├── SemaphoreBadge.tsx
│   │   ├── AuditMatrixTable.tsx
│   │   └── DiscrepancyCard.tsx
│   ├── soft-lock/
│   │   ├── SoftLockBanner.tsx
│   │   └── ReleaseRequestForm.tsx
│   └── admin/
│       ├── CatalogEditor.tsx
│       ├── AuditRuleEditor.tsx
│       ├── FeatureFlagPanel.tsx
│       └── UserTable.tsx
│
├── hooks/
│   ├── useAuth.ts
│   ├── useFur.ts
│   ├── useCases.ts
│   ├── useTos.ts
│   ├── useWms.ts
│   ├── useDocuments.ts
│   ├── useSidunea.ts
│   ├── useAudit.ts
│   └── useSoftLock.ts
│
├── stores/
│   ├── authStore.ts
│   ├── caseStore.ts
│   └── uiStore.ts
│
├── lib/
│   ├── api.ts                          — Cliente HTTP (axios + interceptors)
│   ├── auth.ts                         — Helpers JWT + RBAC
│   ├── fur.ts                          — Motor FUR dinámico
│   ├── utils.ts
│   └── validations/                    — Zod schemas por FUR
│
└── types/
    ├── api.ts                          — Tipos respuesta API
    ├── models.ts                       — Interfaces de entidades
    └── fur.ts                          — Tipos FUR y schemas
```

---

## 7. Fases de Desarrollo por Sprint

### Sprint 00 — Setup y Arquitectura Base (Semana 1–2)

**Objetivo:** Andamiaje técnico inicial preparado para Antigravity.

#### Backend
- [ ] Setup monorepo NestJS + TypeORM + MySQL
- [ ] Módulo Core: catálogos, parámetros, feature flags, audit trail
- [ ] Health check endpoint
- [ ] Configuración por ambiente (dev/staging/prod)
- [ ] Docker Compose local
- [ ] Logging estructurado (Winston)

#### Frontend
- [ ] Setup React.js + TypeScript + Tailwind + shadcn
- [ ] Sistema de diseño AGD (tokens, tipografía, colores)
- [ ] Componentes UI base (Button, Input, Card, Modal, Badge)
- [ ] Estructura de rutas por rol
- [ ] Cliente HTTP con interceptors

**Entregable:** Base técnica funcional. Health check verde.

---

### Sprint 01 — Catálogos y Parámetros (Semana 2–3)

**Objetivo:** Motor de catálogos, estados y workflows sin hardcoding.

- [ ] CRUD `core_catalogs` + `core_catalog_items`
- [ ] CRUD `core_statuses`
- [ ] Motor `core_workflows` + `core_workflow_steps` + `core_transition_rules`
- [ ] Seeder de catálogos iniciales (tipos de actor, documentos, regímenes)
- [ ] `CatalogService` reutilizable en todos los módulos
- [ ] Panel admin básico de catálogos

**Entregable:** Sistema sin ningún valor de negocio hardcodeado.

---

### Sprint 02 — Auth, RBAC y ABAC (Semana 3–4)

**Objetivo:** Autenticación y autorización completa por rol y scope.

- [ ] `auth_users`, `auth_roles`, `auth_permissions`, `auth_role_permissions`
- [ ] `auth_user_roles`, `auth_scopes`, `auth_user_scopes`
- [ ] JWT access + refresh tokens
- [ ] Guards NestJS por rol y permiso
- [ ] 2FA para SuperAdmin
- [ ] `PermissionPolicyService` RBAC/ABAC
- [ ] Registro multi-rol con aprobación

**Entregable:** Acceso controlado por rol. Sin bypass posible.

---

### Sprint 03 — Directorio Público Yelp-style (Semana 4–5)

**Objetivo:** Portal público de búsqueda y descubrimiento de operadores logísticos.

- [ ] `mkt_stores`, `mkt_store_locations`, `mkt_store_capabilities`
- [ ] `mkt_categories`, `mkt_badges`, `mkt_reviews`, `mkt_ratings`
- [ ] `seo_public_pages`, `seo_slug_registry`, `seo_jsonld_blocks`
- [ ] StoreCard Yelp-style con badge, rating, servicios y ubicación
- [ ] Filtros dinámicos (tipo de almacén, capacidades, ciudad)
- [ ] Perfil público de tienda AGD

**Entregable:** Directorio público navegable sin login.

---

### Sprint 04 — FUR y Diccionario de Datos (Semana 5–6)

**Objetivo:** FUR como entidad canónica del sistema.

- [ ] `fur_records`, `fur_schemas`, `fur_record_types`, `fur_versions`
- [ ] `fur_validation_results`, `fur_public_cards`
- [ ] `FurRegistryService`, `FurSchemaService`
- [ ] `FurDynamicForm` en React (formulario generado desde JSON Schema)
- [ ] Vinculación FUR a actores, tiendas y productos

**Entregable:** Todo objeto principal tiene FUR. Formularios dinámicos funcionando.

---

### Sprint 05 — Almacenamiento y Documentos (Semana 6–7)

**Objetivo:** Sistema documental genérico y versionado.

- [ ] `doc_types`, `doc_records`, `doc_versions`, `doc_attachments`
- [ ] `doc_templates`, `doc_fields`, `doc_validation_results`
- [ ] Upload seguro a S3
- [ ] `DocumentVersionService`, `DocumentRelationService`
- [ ] `EvidenceUploader` en React

**Entregable:** Sistema documental versionado con adjuntos.

---

### Sprint 06 — Portal Importador/Exportador y Expediente (Semana 7–8)

**Objetivo:** Expediente logístico central y portal de importadores.

- [ ] `log_cases`, `log_case_parties`, `log_case_services`
- [ ] `log_case_status_history`, `log_case_checklist`
- [ ] `mkt_orders`, `mkt_quotes`
- [ ] Portal importador: crear expediente, cargar BL, solicitar servicio
- [ ] Timeline de expediente
- [ ] Checklist documental

**Entregable:** Importador puede crear expediente y vincular documentos.

---

### Sprint 07 — TOS: Citas, Slots y Gate-In (Semana 8–9)

**Objetivo:** Terminal Operating System para control de patio.

- [ ] `tos_appointments`, `tos_appointment_slots`, `tos_gate_events`
- [ ] `tos_yard_areas`, `tos_vehicle_registry`, `tos_scale_tickets`
- [ ] Calendario de citas con slots disponibles
- [ ] Flujo gate-in / gate-out
- [ ] `TosAppointmentService`

**Entregable:** Citas creadas, gate-in registrado, vehículo en patio.

---

### Sprint 08 — WMS: Recepción, Romana e Inventario (Semana 9–10)

**Objetivo:** Recepción física, pesaje y gestión de inventario.

- [ ] `wms_receipts`, `wms_weight_records`, `wms_receipt_lines`
- [ ] `wms_locations`, `wms_inventory_units`, `wms_movements`
- [ ] `wms_container_records`, `wms_seal_records`
- [ ] Acta de Recepción Interna WMS
- [ ] Romana: peso real vs. declarado
- [ ] Mapa de ubicaciones WMS
- [ ] `WmsInventoryService`

**Entregable:** Recepción completa con romana y ubicación de mercancía.

---

### Sprint 09 — SIDUNEA Espejo (Semana 10–11)

**Objetivo:** Gemelo documental de transcripción manual sin API directa.

- [ ] `sid_mirror_sessions`, `sid_manifest_headers`, `sid_dua_headers`
- [ ] `sid_arr_act_headers`, `sid_psal_headers`, `sid_selectivity_events`
- [ ] `sid_tax_ledgers`, `sid_mirror_change_log`
- [ ] Formularios de transcripción por tipo de documento
- [ ] `SiduneaMirrorService`
- [ ] Log de cambios de transcripción

**Entregable:** Agente puede transcribir Manifiesto, DUA, ARR/ACT y P-SAL.

---

### Sprint 10 — Auditoría, Semáforo y Soft-Lock (Semana 11–12)

**Objetivo:** Motor de auditoría cruzada y bloqueo lógico.

- [ ] `aud_rule_sets`, `aud_rules`, `aud_cross_check_runs`, `aud_cross_check_results`
- [ ] `aud_discrepancies`, `aud_semaphore_states`, `aud_cross_check_log`
- [ ] `lock_records`, `lock_reasons`, `lock_release_requests`, `lock_policy_rules`
- [ ] `AuditRuleEngineService`, `SoftLockService`
- [ ] Semáforo Verde/Amarillo/Rojo en expediente
- [ ] SoftLockBanner bloqueando P-SAL-C
- [ ] Flujo de desbloqueo autorizado

**Entregable:** Conciliación BL vs WMS vs SIDUNEA con semáforo y soft-lock.

---

### Sprint 11 — Notificaciones y Audit Trail (Semana 12–13)

**Objetivo:** Trazabilidad forense y notificaciones transaccionales.

- [ ] `core_audit_trail` append-only
- [ ] `core_notification_events`, `core_notification_templates`
- [ ] `AuditTrailService`, `NotificationEventService`
- [ ] Timeline de eventos críticos
- [ ] Notificaciones: email, in-app, WebSocket

**Entregable:** Todo evento crítico registrado. Notificaciones activas por rol.

---

### Sprint 12 — Reportes y Dashboards (Semana 13–14)

**Objetivo:** Reportes por rol y exports seguros.

- [ ] `rep_report_definitions`, `rep_export_jobs`, `rep_kpi_snapshots`
- [ ] Dashboards por rol (importador, AGD, auditor, admin)
- [ ] Exports CSV/XLSX/PDF con control de permisos
- [ ] KPIs: operativos, documentales, de auditoría

**Entregable:** Cada rol tiene su dashboard. Exports funcionando.

---

### Sprints 13–17 — Pricing, Finanzas, QA, Deployment y Post-MVP

Ver documentos: `SPRINT_13_PRICING_TARIFFS_STORAGE_QUOTATIONS_MASTER.md` → `SPRINT_17_POST_MVP_EVOLUTION_ADVANCED_INTEGRATIONS_MASTER.md`

---

## 8. Flujos de Usuario — Paso a Paso

### 8.1 Flujo Completo de Importación (flujo mínimo MVP)

```
1.  Importador se registra y crea su actor (FUR-ACTOR)
2.  Importador crea expediente logístico (log_cases)
3.  Importador carga B/L Comercial (doc_records tipo BL-C)
4.  Importador reserva cita TOS en AGD (tos_appointments)
5.  Transportista se presenta — Operador AGD registra gate-in
6.  Operador WMS recibe mercancía: bultos + romana (wms_receipts)
7.  Agente Aduana transcribe DUA y ARR/ACT en SIDUNEA espejo
8.  Sistema ejecuta auditoría cruzada automática (aud_cross_check_runs)
9.  Si variación de peso > tolerancia → Semáforo Rojo + Soft-Lock activado
10. Agente adjunta evidencia y solicita desbloqueo
11. Auditor aprueba desbloqueo (lock_release_approvals)
12. Semáforo Verde → Sistema autoriza emisión P-SAL-C
13. AGD registra gate-out → Expediente cerrado
14. Factura generada (fin_invoices) → Liquidación al operador
```

### 8.2 Transcripción SIDUNEA Espejo (Agente Aduana)

```
1. Agente abre sesión de transcripción (sid_mirror_sessions)
2. Ingresa datos del Manifiesto desde pantalla SIDUNEA
3. Ingresa datos del DUA (régimen, nomenclatura, FOB, bultos, peso)
4. Ingresa datos del ARR/ACT (fecha recepción, peso real AGD)
5. Confirma canal de selectividad (Verde/Amarillo/Rojo)
6. Sistema valida campos obligatorios (FUR-DOC-SID schema)
7. Documentos quedan disponibles para auditoría cruzada
8. Log de cambios registra toda corrección posterior
```

### 8.3 Gestión de Discrepancias (Auditor)

```
1. Auditor recibe alerta: "Variación peso 3.2% — por encima de tolerancia"
2. Accede a matriz de auditoría del expediente
3. Semáforo Amarillo → revisa evidencias
4. Si se confirma error → solicita corrección al agente
5. Agente corrige transcripción → nueva ejecución de auditoría
6. Si variación persiste → Semáforo Rojo + Soft-Lock
7. Se documenta la discrepancia con evidencias
8. Auditor autoriza desbloqueo con justificación
9. Expediente continúa → P-SAL-C habilitado
```

---

## 9. Seguridad — Checklist de Implementación

### 9.1 Autenticación y Autorización
- [ ] Guards de rol en todos los endpoints privados
- [ ] Validación de ownership: usuario solo accede a sus expedientes
- [ ] RBAC: rol define acciones permitidas
- [ ] ABAC: contexto (expediente, semáforo, soft-lock) define acciones situacionales
- [ ] 2FA obligatorio para SuperAdmin y Auditor
- [ ] Tokens de corta duración con refresh seguro
- [ ] Revocación de tokens en logout y cambio de contraseña
- [ ] Rate limiting por IP y por usuario

### 9.2 Datos e Integridad
- [ ] Validación de inputs en backend (independiente del frontend)
- [ ] Sanitización contra XSS en campos de texto
- [ ] Protección SQL injection (via TypeORM con parámetros)
- [ ] Audit trail append-only para eventos críticos (no se puede borrar)
- [ ] Soft-lock no puede ser desactivado sin autorización y registro
- [ ] Documentos SIDUNEA espejo con log de cambios inmutable

### 9.3 Infraestructura
- [ ] HTTPS forzado
- [ ] Headers de seguridad (HSTS, CSP, X-Frame-Options)
- [ ] CORS configurado correctamente
- [ ] Secrets en variables de entorno (nunca en código)
- [ ] Backups automáticos MySQL
- [ ] Logs de auditoría para acciones críticas de admin

---

## 10. Variables de Entorno Requeridas

### Backend (.env)

```bash
# Base de datos
DATABASE_URL="mysql://user:password@host:3306/agd_marketplace"
REDIS_URL="redis://host:6379"

# JWT
JWT_SECRET="[secret-muy-largo-y-aleatorio]"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"

# Email
SMTP_HOST="smtp.sendgrid.net"
SMTP_PORT=587
SMTP_USER="apikey"
SMTP_PASS="[sendgrid-api-key]"
EMAIL_FROM="noreply@agd-marketplace.com"

# Storage S3-compatible
S3_ENDPOINT="https://s3.amazonaws.com"
S3_ACCESS_KEY="[key]"
S3_SECRET_KEY="[secret]"
S3_BUCKET_NAME="agd-marketplace-docs"
S3_REGION="us-east-1"

# App
NODE_ENV="production"
PORT=3001
FRONTEND_URL="https://agd-marketplace.com"

# Feature flags iniciales
FEATURE_SIDUNEA_MIRROR="true"
FEATURE_SOFT_LOCK="true"
FEATURE_AUDIT_ENGINE="true"
FEATURE_PAYMENTS="false"        # Habilitar en Sprint 14
```

### Frontend (.env.local)

```bash
VITE_API_URL="https://api.agd-marketplace.com"
VITE_SITE_URL="https://agd-marketplace.com"
VITE_MAPS_TILE_URL="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
```

---

## 11. Criterios de Aceptación por Módulo

### Auth y Roles
- Un usuario puede registrarse por rol y recibir verificación de email
- Los endpoints protegidos retornan 401 sin token válido
- Los endpoints retornan 403 si el rol no tiene el permiso
- SuperAdmin requiere 2FA activo para acceder al backoffice
- No existe ningún rol hardcodeado en código

### Directorio Público
- Un visitante puede buscar y filtrar operadores logísticos sin login
- El perfil de tienda muestra servicios, capacidades, rating y badges
- Los slugs son únicos y generados desde `seo_slug_registry`

### Expediente y Documentos
- El expediente vincula actores, documentos, TOS, WMS, SIDUNEA espejo y auditoría
- Los documentos se versionan y tienen historial de cambios
- Los tipos de documento provienen de catálogos, no de código

### TOS
- Una cita puede crearse, confirmarse, registrar gate-in y gate-out
- Los slots disponibles provienen de la configuración del AGD
- El sistema impide crear citas en slots ya ocupados

### WMS
- Una recepción registra bultos, peso de romana y los compara con lo declarado
- La variación de peso se calcula automáticamente
- El inventario refleja la ubicación real de la mercancía

### SIDUNEA Espejo
- El agente puede transcribir Manifiesto, DUA, ARR/ACT y P-SAL
- Las transcripciones no se conectan a SIDUNEA por API
- Toda corrección queda registrada en el log de cambios

### Auditoría y Soft-Lock
- El motor ejecuta reglas configuradas (no hardcodeadas) contra los documentos
- El semáforo refleja el resultado: Verde/Amarillo/Rojo
- El soft-lock bloquea emisión de P-SAL-C cuando existe discrepancia crítica
- El desbloqueo requiere aprobación y queda en audit trail

### Superadmin
- El admin puede gestionar catálogos sin tocar código
- Las reglas de auditoría se crean y editan desde el panel
- Los feature flags activan/desactivan módulos por ambiente

---

## 12. Métricas de Éxito

### Performance
- Lighthouse Score > 90 en Performance, Accessibility, SEO
- TTFB < 200ms
- LCP < 2.5s

### Operativo (primeros 3 meses)
- Tasa de expedientes sin discrepancias críticas > 80%
- Tiempo promedio de respuesta a cotización < 24h
- Tiempo promedio gate-in a recepción WMS < 4h
- Porcentaje de documentos SIDUNEA espejo transcritos antes del gate-out > 90%

### Técnico
- Cobertura de tests > 70%
- Tiempo de build < 3 minutos
- Zero downtime deployments
- RTO < 1 hora
- Ningún valor de negocio hardcodeado en código (verificable por audit de catálogos)

---

*Documento generado a partir del conjunto completo de documentos maestros AGD (00→50) y sprints (00→17). Versión 1.0.*
