# AGD_TABLAS_SISTEMA.md — Tablas del AGD Logistics Marketplace
> Versión 2.0 | Modelo relacional MySQL con referencia conceptual Odoo, tablas propias AGD mínimas y módulos funcionales por Sprint

**Proyecto:** AGD Logistics Marketplace  
**Fuentes:** `LISTADO_TABLAS_AGD_LOGISTICS_MARKETPLACE.md` · `28_MYSQL_RELATIONAL_MODEL_MASTER.md` · `SPRINT_00→17` · `00→50_MASTER_DOCS` · Infografías AGD  
**Stack:** React.js · NestJS · MySQL 8+ · TypeORM · Zod · JSON Schema  
**Principio rector:** Odoo como referencia conceptual de normalización — sin integración directa. MySQL propio como fuente relacional operativa. FUR como núcleo canónico. Cero hardcoding.

---

## 1. Regla principal

| Decisión | Regla final |
|---|---|
| ¿Primero se usan convenciones Odoo? | Sí. Como referencia conceptual de normalización y nomenclatura. |
| ¿Cuándo se crea tabla propia AGD? | Solo cuando la lógica logística específica (TOS, WMS, SIDUNEA espejo, auditoría, soft-lock) no tiene equivalente en Odoo. |
| ¿Se integra Odoo? | No. Solo se usa su nomenclatura y normalización como guía de diseño. |
| ¿Dónde vive la base de datos? | En MySQL propio del proyecto AGD. No en Odoo. |
| ¿FUR reemplaza a Odoo? | No. FUR es contrato funcional canónico; Odoo es referencia de organización de datos. |
| ¿FUR reemplaza a MySQL? | No. MySQL almacena; FUR estructura la ficha funcional de cada entidad. |
| ¿Se integra SIDUNEA World por API? | Nunca. SIDUNEA espejo es transcripción manual privada para gobernanza interna y conciliación. |
| ¿Se hardcodean tipos, estados, reglas? | Nunca. Todo proviene de `core_catalog_items`, `core_statuses`, `aud_rules` o `fur_schemas`. |

---

## 2. Prefijos de dominio — Convención de tablas MySQL AGD

| Prefijo | Dominio funcional |
|---|---|
| `core_` | Catálogos base, parámetros, workflows, estados, feature flags |
| `fur_` | Fichas Únicas de Registro — entidad canónica configurable |
| `auth_` | Autenticación, RBAC, ABAC, roles, permisos, scopes, sesiones |
| `mkt_` | Marketplace comercial — actores, tiendas, productos, órdenes, reseñas |
| `log_` | Expediente logístico — caso central operativo |
| `tos_` | Terminal Operating System — citas, slots, gate, patio, romana |
| `wms_` | Warehouse Management System — recepción, inventario, ubicación |
| `doc_` | Documentos genéricos, versiones, adjuntos, relaciones, validaciones |
| `sid_` | SIDUNEA espejo — transcripción manual de documentos aduaneros oficiales |
| `aud_` | Auditoría cruzada — reglas, semáforo, discrepancias, conciliación |
| `lock_` | Soft-lock — bloqueos lógicos, desbloqueos autorizados |
| `fin_` | Finanzas — facturas, pagos, comisiones, liquidaciones |
| `seo_` | SEO y directorio público — páginas, JSON-LD, slugs, sitemap |
| `rep_` | Reportes y exportaciones controladas |

---

## 3. Tabla de FUR — Fichas Únicas de Registro (núcleo del sistema)

| Código FUR | Entidad | Tabla principal | Sprints |
|---|---|---|---|
| `FUR-U` | Usuario del sistema | `auth_users` | Sprint 02, 04 |
| `FUR-ACTOR` | Actor logístico (empresa/participante) | `mkt_actors` | Sprint 02, 04, 06 |
| `FUR-STORE` | Tienda AGD / almacén / patio | `mkt_stores` | Sprint 03, 04 |
| `FUR-CAT` | Categoría de servicios, carga o documentos | `mkt_categories` | Sprint 01, 03, 04 |
| `FUR-PROD` | Servicio logístico publicable | `mkt_products` | Sprint 03, 04 |
| `FUR-PROMO` | Promoción / oferta comercial | `mkt_promotions` | Sprint 13 |
| `FUR-DOC-MKT` | Documento marketplace logístico | `doc_records` | Sprint 05, 06 |
| `FUR-DOC-SID` | Documento SIDUNEA espejo | `doc_records` + `sid_*` | Sprint 09 |
| `FUR-TOS` | Cita / slot / gate / patio | `tos_appointments` | Sprint 07 |
| `FUR-WMS` | Recepción / inventario / romana | `wms_receipts` | Sprint 08 |
| `FUR-AUD` | Regla de auditoría / semáforo / soft-lock | `aud_rules` | Sprint 10 |
| `FUR-FIN` | Orden / factura / comisión / pago | `fin_invoices` | Sprint 14 |

---

## 4. Tablas con referencia Odoo (implementadas en MySQL AGD)

### 4.1 Usuarios, actores y contactos
*(Referencia Odoo: `res.users`, `res.partner`, `res.partner.category`)*

| Tabla MySQL AGD | Referencia Odoo | Uso funcional en Marketplace AGD | Sprints |
|---|---|---|---|
| `auth_users` | `res.users` | Usuarios: importador, exportador, agente, AGD, transportista, auditor, finanzas, superadmin | Sprint 00, 02, 04 |
| `auth_user_profiles` | `res.partner` (perfil) | Perfil extendido del usuario | Sprint 02, 04 |
| `mkt_actors` | `res.partner` | Empresas y participantes del ecosistema logístico AGD | Sprint 02, 04, 06 |
| `mkt_actor_contacts` | `res.partner` (hijo) | Contactos operativos por actor | Sprint 04, 06 |
| `mkt_actor_users` | `res.users` + `res.partner` | Relación usuario–actor con rol interno | Sprint 02, 04 |

### 4.2 Roles, permisos y seguridad
*(Referencia Odoo: `res.groups`, `ir.model.access`, `ir.rule`)*

| Tabla MySQL AGD | Referencia Odoo | Uso funcional | Sprints |
|---|---|---|---|
| `auth_roles` | `res.groups` | Roles parametrizados — nunca hardcodeados | Sprint 00, 02 |
| `auth_permissions` | `ir.model.access` | Permisos atómicos CRUD por recurso | Sprint 02 |
| `auth_role_permissions` | `ir.model.access` | Relación rol–permiso | Sprint 02 |
| `auth_user_roles` | `res.groups` (users) | Roles asignados a usuarios | Sprint 02 |
| `auth_scopes` | `ir.rule` | Alcances: empresa, tienda, expediente, módulo | Sprint 02 |
| `auth_user_scopes` | `ir.rule` | Scopes asignados a usuarios | Sprint 02 |
| `auth_policy_rules` | `ir.rule` | Reglas ABAC dinámicas | Sprint 02 |
| `auth_sessions` | — | Sesiones activas con control de expiración | Sprint 02 |
| `auth_api_tokens` | — | Tokens internos para integraciones | Sprint 02 |

### 4.3 Tiendas logísticas AGD y capacidades
*(Referencia Odoo: `res.partner`, `stock.warehouse`, `stock.location`)*

| Tabla MySQL AGD | Referencia Odoo | Uso funcional | Sprints |
|---|---|---|---|
| `mkt_stores` | `res.partner` | Tiendas logísticas: AGD, patios, almacenes generales de depósito | Sprint 03, 04 |
| `mkt_store_locations` | `res.partner` (dirección) | Ubicaciones físicas del operador logístico | Sprint 03, 04 |
| `mkt_store_capabilities` | `stock.warehouse` | Capacidades operativas: romana, patio, refrigerado, hazmat | Sprint 03, 04 |
| `mkt_badges` | — | Badges verificables: certificado, verificado, destacado | Sprint 03 |
| `mkt_store_badges` | — | Badges asignados a tiendas AGD | Sprint 03 |
| `mkt_reviews` | `rating.rating` | Reseñas públicas verificadas por transacción | Sprint 03 |
| `mkt_ratings` | `rating.rating` | Calificaciones por expediente o servicio | Sprint 03 |

### 4.4 Servicios logísticos y categorías
*(Referencia Odoo: `product.template`, `product.product`, `product.category`, `product.attribute`)*

| Tabla MySQL AGD | Referencia Odoo | Uso funcional | Sprints |
|---|---|---|---|
| `mkt_categories` | `product.category` | Taxonomía: almacenaje, despacho, transporte, zona franca, patio | Sprint 01, 03, 04 |
| `mkt_products` | `product.template` | Servicios logísticos publicables: almacenaje, romana, despacho | Sprint 03, 04 |
| `mkt_product_variants` | `product.product` | Variantes de servicio por modalidad o tipo de carga | Sprint 04 |
| `mkt_price_rules` | `product.pricelist.item` | Tarifas parametrizadas por tonelada, m², m³, operación | Sprint 13 |
| `mkt_promotions` | `product.pricelist` | Promociones y ofertas comerciales activas | Sprint 13 |
| `mkt_promotion_rules` | `product.pricelist.item` | Condiciones de aplicación de promociones | Sprint 13 |

### 4.5 Órdenes y cotizaciones marketplace
*(Referencia Odoo: `sale.order`, `sale.order.line`)*

| Tabla MySQL AGD | Referencia Odoo | Uso funcional | Sprints |
|---|---|---|---|
| `mkt_orders` | `sale.order` | Órdenes marketplace por expediente logístico | Sprint 06, 14 |
| `mkt_order_lines` | `sale.order.line` | Líneas de servicio contratado | Sprint 06, 14 |
| `mkt_quotes` | `sale.order` (cotización) | Cotizaciones de servicio logístico | Sprint 06, 13 |
| `mkt_quote_lines` | `sale.order.line` | Líneas de cotización | Sprint 06, 13 |

### 4.6 CRM y seguimiento operativo
*(Referencia Odoo: `crm.lead`, `project.project`, `project.task`)*

| Tabla MySQL AGD | Referencia Odoo | Uso funcional | Sprints |
|---|---|---|---|
| `log_case_events` | `project.task` | Eventos operativos del expediente (gate-in, recepción, auditoría) | Sprint 06, 11 |
| `log_case_checklist` | `project.task` | Checklist documental y operativo por expediente | Sprint 06 |

### 4.7 Mensajería y notificaciones
*(Referencia Odoo: `mail.message`, `mail.notification`, `mail.activity`, `mail.template`)*

| Tabla MySQL AGD | Referencia Odoo | Uso funcional | Sprints |
|---|---|---|---|
| `doc_review_tasks` | `mail.activity` | Tareas de revisión documental | Sprint 05, 09, 10 |
| `core_notification_events` | `mail.notification` | Eventos de notificación transaccional | Sprint 11 |
| `core_notification_templates` | `mail.template` | Plantillas de notificación por canal y evento | Sprint 11 |

### 4.8 Documentos y adjuntos
*(Referencia Odoo: `ir.attachment`, `mail.tracking.value`)*

| Tabla MySQL AGD | Referencia Odoo | Uso funcional | Sprints |
|---|---|---|---|
| `doc_attachments` | `ir.attachment` | Adjuntos físicos y digitales por documento | Sprint 05, 06, 09 |
| `doc_records` | `ir.attachment` + `mail.message` | Documento principal versionado | Sprint 05, 06 |
| `doc_versions` | `mail.tracking.value` | Versiones históricas del documento | Sprint 05 |

### 4.9 Configuración, logs y catálogos
*(Referencia Odoo: `ir.config_parameter`, `ir.logging`, `ir.cron`, `ir.actions.report`)*

| Tabla MySQL AGD | Referencia Odoo | Uso funcional | Sprints |
|---|---|---|---|
| `core_settings` | `ir.config_parameter` | Parámetros globales del sistema | Sprint 00, 01 |
| `core_feature_flags` | `ir.config_parameter` | Encendido/apagado de módulos por fase o rol | Sprint 00, 01 |
| `core_catalogs` | `ir.config_parameter` | Catálogos maestros agrupados | Sprint 01 |
| `core_catalog_items` | `ir.config_parameter` | Ítems configurables de catálogos | Sprint 01 |
| `core_statuses` | — | Estados globales parametrizados por entidad | Sprint 01 |
| `core_workflows` | `ir.cron` | Definición de flujos por entidad | Sprint 01 |
| `core_workflow_steps` | — | Pasos de cada flujo | Sprint 01 |
| `core_transition_rules` | — | Transiciones permitidas entre estados | Sprint 01 |
| `core_sequences` | — | Secuencias de documentos y expedientes | Sprint 01 |
| `rep_export_jobs` | `ir.actions.report` | Exportaciones controladas CSV/XLSX/PDF | Sprint 12 |
| `rep_report_definitions` | `ir.actions.report` | Definición de reportes por rol | Sprint 12 |

### 4.10 Website y SEO
*(Referencia Odoo: `website`, `website.page`, `website.menu`)*

| Tabla MySQL AGD | Referencia Odoo | Uso funcional | Sprints |
|---|---|---|---|
| `seo_public_pages` | `website.page` | Páginas públicas del directorio Yelp-style | Sprint 03, 12 |
| `seo_jsonld_blocks` | `website.page` | Bloques JSON-LD para SEO estructurado | Sprint 03, 12 |
| `seo_meta_templates` | `website.page` | Plantillas de metadatos por tipo de página | Sprint 12 |
| `seo_directory_indexes` | `website.menu` | Índices del directorio logístico público | Sprint 03, 12 |
| `seo_slug_registry` | — | Registro único de slugs | Sprint 03 |

### 4.11 Finanzas y pagos
*(Referencia Odoo: `account.move`, `account.move.line`, `payment.provider`, `payment.transaction`)*

| Tabla MySQL AGD | Referencia Odoo | Uso funcional | Sprints |
|---|---|---|---|
| `fin_invoices` | `account.move` | Facturas comerciales del marketplace | Sprint 14 |
| `fin_invoice_lines` | `account.move.line` | Líneas de factura | Sprint 14 |
| `fin_payments` | `payment.transaction` | Pagos registrados | Sprint 14 |
| `fin_commissions` | — | Comisiones marketplace por operación | Sprint 14 |
| `fin_settlements` | — | Liquidaciones a operadores logísticos | Sprint 14 |
| `fin_wallets` | — | Saldos internos si aplica | Sprint 14 |
| `fin_tax_profiles` | `account.move` | Perfiles fiscales comerciales | Sprint 14 |
| `fin_accounting_events` | — | Eventos contables parametrizados | Sprint 14 |

---

## 5. Tablas propias AGD reducidas al mínimo

| Tabla propia AGD | Justificación | ¿Por qué no basta Odoo? | Prioridad |
|---|---|---|---|
| `auth_scopes` | Ownership multi-actor: usuario en múltiples tiendas, expedientes y roles simultáneamente | `res.groups` no modela scopes operativos multi-tienda logísticos | P0 |
| `core_feature_flags` | Activa/desactiva módulos (SIDUNEA espejo, soft-lock, auditoría) por fase, rol o ambiente | `ir.config_parameter` no modela banderas funcionales con alcance de producto | P0 |
| `core_catalogs` + `core_catalog_items` | Catálogos para tipos de actor, documentos, regímenes DUA, canales SIDUNEA, causales de soft-lock, tolerancias | Odoo no modela catálogos operativos logísticos aduaneros | P0 |
| `fur_records` + `fur_schemas` | FUR como entidad canónica: toda entidad principal se registra como FUR con JSON Schema/Zod | Odoo no tiene el concepto de Ficha Única de Registro parametrizable | P0 |
| `log_cases` | Expediente logístico central que agrupa actores, documentos, TOS, WMS, SIDUNEA espejo, auditoría, semáforo y soft-lock | `sale.order` no modela expedientes operativos multi-módulo con semáforo y soft-lock | P0 |
| `tos_appointments` + `tos_gate_events` | Citas TOS, slots, gate-in, gate-out y control de patio logístico portuario | Odoo no tiene TOS logístico portuario | P0 |
| `tos_scale_tickets` | Tickets de romana asociados a cita de entrada | Odoo no modela pesaje en puerta de almacén | P0 |
| `wms_receipts` + `wms_weight_records` | Acta de recepción WMS con romana y conciliación de bultos vs. BL declarado | `stock.*` de Odoo no modela romana ni conciliación WMS vs. documentos espejo | P0 |
| `sid_*` (todas las tablas espejo) | Transcripción manual de documentos SIDUNEA: manifiesto, DUA, ARR/ACT, P-SAL, boletín, selectividad | Odoo no modela gemelo documental aduanero espejo sin API | P0 |
| `aud_rules` + `aud_cross_check_runs` | Motor de auditoría cruzada parametrizable: compara documentos marketplace vs. SIDUNEA espejo | Odoo no tiene motor de conciliación documental parametrizable | P0 |
| `aud_semaphore_states` | Semáforo operativo Verde/Amarillo/Rojo por expediente, calculado desde reglas FUR-AUD | No existe en Odoo | P0 |
| `lock_records` + `lock_release_requests` | Soft-lock comercial: bloquea emisión de P-SAL-C ante discrepancias críticas | Odoo no modela soft-lock logístico con flujo de desbloqueo autorizado | P0 |
| `doc_records` + `doc_versions` | Documentos versionados con esquema dinámico por tipo (BL-C, Cita, Acta WMS, P-SAL-C) | `ir.attachment` no versiona ni valida esquemas documentales | P1 |
| `seo_jsonld_blocks` + `seo_slug_registry` | JSON-LD estructurado y slugs únicos para directorio público Yelp-style | `website.page` de Odoo no genera JSON-LD parametrizable | P1 |
| `core_audit_trail` | Trazabilidad forense append-only de eventos críticos del sistema | `ir.logging` no es append-only ni modela trazabilidad operativa logística | P1 |
| `rep_export_jobs` | Exportaciones controladas por permisos con tiempo de descarga limitado | `ir.actions.report` no modela jobs de export seguros multi-rol | P2 |
| `core_notification_events` | Notificaciones por evento operativo (soft-lock activado, semáforo rojo, gate-in registrado) | `mail.notification` no modela eventos logísticos específicos | P2 |

---

## 6. Inventario completo de tablas por dominio

### 6.1 Dominio Core Paramétrico — Sprint 00, 01

| Tabla | Propósito funcional |
|---|---|
| `core_tenants` | Espacios lógicos multi-tenant |
| `core_catalogs` | Catálogos maestros agrupados |
| `core_catalog_items` | Ítems configurables de cada catálogo |
| `core_statuses` | Estados parametrizados por entidad |
| `core_workflows` | Flujos operativos por entidad |
| `core_workflow_steps` | Pasos de cada flujo |
| `core_transition_rules` | Transiciones permitidas entre estados |
| `core_settings` | Configuraciones globales |
| `core_feature_flags` | Encendido/apagado de módulos |
| `core_sequences` | Secuencias de documentos y expedientes |
| `core_audit_trail` | Trazabilidad forense append-only |
| `core_notification_events` | Eventos de notificación |
| `core_notification_templates` | Plantillas de notificación |

### 6.2 Dominio FUR — Sprint 04

| Tabla | Propósito funcional |
|---|---|
| `fur_records` | Registro canónico de cualquier FUR |
| `fur_record_types` | Tipos: FUR-U, FUR-STORE, FUR-PROD, FUR-DOC-SID, etc. |
| `fur_schemas` | JSON Schema / Zod activo por tipo FUR |
| `fur_versions` | Versiones históricas de una FUR |
| `fur_field_values` | Valores estructurados si se requiere pivotado |
| `fur_relations` | Relaciones entre FURs |
| `fur_validation_results` | Resultados de validación de una FUR |
| `fur_public_cards` | Datos resumidos para cards públicas del directorio |

### 6.3 Dominio Seguridad RBAC/ABAC — Sprint 02

| Tabla | Propósito funcional |
|---|---|
| `auth_users` | Usuarios del sistema por rol |
| `auth_user_profiles` | Perfil extendido del usuario |
| `auth_roles` | Roles parametrizados (no hardcodeados) |
| `auth_permissions` | Permisos atómicos CRUD por recurso |
| `auth_role_permissions` | Relación rol–permiso |
| `auth_user_roles` | Roles asignados a usuarios |
| `auth_scopes` | Alcances: empresa, tienda, expediente, módulo |
| `auth_user_scopes` | Scopes asignados a usuarios |
| `auth_sessions` | Sesiones activas con control de expiración |
| `auth_api_tokens` | Tokens internos |
| `auth_policy_rules` | Reglas ABAC dinámicas |

### 6.4 Dominio Marketplace Comercial — Sprint 03, 04, 06, 13

| Tabla | Propósito funcional |
|---|---|
| `mkt_actors` | Empresas y participantes del ecosistema AGD |
| `mkt_actor_contacts` | Contactos por actor |
| `mkt_actor_users` | Relación usuario–actor con rol |
| `mkt_stores` | Tiendas logísticas AGD, patios, almacenes |
| `mkt_store_locations` | Ubicaciones físicas de operadores |
| `mkt_store_capabilities` | Capacidades: romana, patio, refrigerado, hazmat |
| `mkt_categories` | Taxonomía de servicios, carga y documentos |
| `mkt_products` | Servicios logísticos publicables |
| `mkt_product_variants` | Variantes de servicios |
| `mkt_price_rules` | Tarifas parametrizadas |
| `mkt_promotions` | Promociones y ofertas |
| `mkt_promotion_rules` | Condiciones de promociones |
| `mkt_reviews` | Reseñas públicas verificadas |
| `mkt_ratings` | Calificaciones por transacción |
| `mkt_badges` | Badges verificables |
| `mkt_store_badges` | Badges asignados a tiendas |
| `mkt_orders` | Órdenes marketplace |
| `mkt_order_lines` | Líneas de servicio contratado |
| `mkt_quotes` | Cotizaciones de servicio |
| `mkt_quote_lines` | Líneas de cotización |

### 6.5 Dominio Expediente Logístico — Sprint 06

| Tabla | Propósito funcional |
|---|---|
| `log_cases` | Expediente logístico principal — entidad operativa central |
| `log_case_parties` | Actores vinculados: importador, agente, AGD, transportista |
| `log_case_services` | Servicios contratados por expediente |
| `log_case_status_history` | Historial de estados del expediente |
| `log_case_events` | Eventos operativos registrados |
| `log_case_references` | Referencias externas e internas (BL, DUA, manifiesto) |
| `log_case_checklist` | Checklist documental y operativo |

### 6.6 Dominio TOS — Citas, Patio y Gate — Sprint 07

| Tabla | Propósito funcional |
|---|---|
| `tos_appointments` | Citas de entrada/salida (Cita TOS) |
| `tos_appointment_slots` | Slots disponibles por ventana horaria |
| `tos_gate_events` | Eventos gate-in / gate-out |
| `tos_yard_areas` | Áreas de patio asignadas |
| `tos_yard_positions` | Posiciones de patio |
| `tos_vehicle_registry` | Vehículos registrados |
| `tos_driver_registry` | Conductores registrados |
| `tos_visit_passes` | Pases de visita |
| `tos_queue_events` | Cola operativa del patio |
| `tos_scale_tickets` | Tickets de romana asociados a cita |

### 6.7 Dominio WMS — Recepción e Inventario — Sprint 08

| Tabla | Propósito funcional |
|---|---|
| `wms_warehouses` | Almacenes del operador AGD |
| `wms_zones` | Zonas internas del almacén |
| `wms_locations` | Ubicaciones, racks, celdas, patios |
| `wms_inventory_units` | Unidades de inventario |
| `wms_inventory_lots` | Lotes de mercancía |
| `wms_receipts` | Actas de Recepción Interna WMS |
| `wms_receipt_lines` | Líneas de recepción (bultos, descripciones) |
| `wms_movements` | Movimientos internos de inventario |
| `wms_movement_lines` | Detalles de movimientos |
| `wms_container_records` | Contenedores recibidos |
| `wms_seal_records` | Precintos registrados |
| `wms_weight_records` | Pesajes de romana (Kg reales) |
| `wms_inventory_status_history` | Historial de estados de inventario |

### 6.8 Dominio Documental — Sprint 05, 06

| Tabla | Propósito funcional |
|---|---|
| `doc_types` | Tipos de documento (BL-C, Cita, Acta WMS, P-SAL-C, Factura) |
| `doc_templates` | Plantillas documentales por tipo |
| `doc_records` | Documento principal (marketplace o SIDUNEA espejo) |
| `doc_versions` | Versiones del documento |
| `doc_fields` | Campos estructurados por documento y versión |
| `doc_attachments` | Adjuntos físicos y digitales |
| `doc_relations` | Relaciones entre documentos del expediente |
| `doc_signatures` | Firmas lógicas o aprobaciones |
| `doc_review_tasks` | Tareas de revisión documental |
| `doc_validation_results` | Resultados de validación por esquema |

### 6.9 Dominio SIDUNEA Espejo — Sprint 09

> **Principio:** Sin API directa. Transcripción manual privada del agente de aduana para gobernanza interna y auditoría cruzada. Estas tablas no reemplazan ni modifican los documentos oficiales de SIDUNEA World.

| Tabla | Propósito funcional |
|---|---|
| `sid_mirror_sessions` | Sesiones de transcripción manual por agente |
| `sid_manifest_headers` | Manifiesto de Carga CAR_MAST espejo |
| `sid_manifest_transport_docs` | Documentos de transporte del manifiesto |
| `sid_manifest_containers` | Contenedores declarados en manifiesto |
| `sid_manifest_seals` | Precintos del manifiesto |
| `sid_dua_headers` | Cabecera DUA espejo (DEC_HEAD) |
| `sid_dua_items` | Ítems DUA espejo (DEC_ITEM) |
| `sid_tax_ledgers` | Boletín de liquidación TAX_LEDG espejo |
| `sid_arr_act_headers` | ARR/ACT — Acta de Recepción espejo |
| `sid_arr_act_lines` | Líneas de recepción oficial espejo |
| `sid_psal_headers` | P-SAL / Pase de Salida Electrónico espejo |
| `sid_selectivity_events` | Canal de selectividad: Verde / Amarillo / Rojo |
| `sid_regime_codes` | Regímenes aduaneros parametrizados (IM4, EX4, etc.) |
| `sid_additional_codes` | Códigos adicionales y tratamiento tributario |
| `sid_mirror_change_log` | Log inmutable de cambios de transcripción |

### 6.10 Dominio Auditoría Cruzada — Sprint 10

| Tabla | Propósito funcional |
|---|---|
| `aud_rule_sets` | Conjuntos de reglas de auditoría configurables |
| `aud_rules` | Reglas individuales (FUR-AUD) |
| `aud_rule_conditions` | Condiciones de cada regla |
| `aud_cross_check_runs` | Ejecuciones de auditoría por expediente |
| `aud_cross_check_results` | Resultados por regla ejecutada |
| `aud_discrepancies` | Discrepancias detectadas entre documentos |
| `aud_resolution_actions` | Acciones de resolución de discrepancias |
| `aud_semaphore_states` | Estado del semáforo: Verde / Amarillo / Rojo |
| `aud_evidence_links` | Evidencias vinculadas a resultados |
| `aud_cross_check_log` | Bitácora append-only forense de auditoría |

### 6.11 Dominio Soft-Lock — Sprint 10

| Tabla | Propósito funcional |
|---|---|
| `lock_records` | Bloqueos activos e históricos |
| `lock_reasons` | Razones parametrizadas de bloqueo |
| `lock_targets` | Entidades bloqueadas: expediente, inventario, salida, documento |
| `lock_release_requests` | Solicitudes de desbloqueo |
| `lock_release_approvals` | Aprobaciones con trazabilidad |
| `lock_policy_rules` | Reglas de bloqueo/desbloqueo parametrizadas |
| `lock_status_history` | Historial del bloqueo |

### 6.12 Dominio Finanzas — Sprint 14

| Tabla | Propósito funcional |
|---|---|
| `fin_invoices` | Facturas comerciales |
| `fin_invoice_lines` | Líneas de factura |
| `fin_payments` | Pagos registrados |
| `fin_commissions` | Comisiones marketplace |
| `fin_settlements` | Liquidaciones a operadores |
| `fin_wallets` | Saldos internos |
| `fin_tax_profiles` | Perfiles fiscales comerciales |
| `fin_accounting_events` | Eventos contables parametrizados |

### 6.13 Dominio SEO y Directorio Público — Sprint 03, 12

| Tabla | Propósito funcional |
|---|---|
| `seo_public_pages` | Páginas públicas del directorio Yelp-style |
| `seo_jsonld_blocks` | Bloques JSON-LD estructurados |
| `seo_meta_templates` | Plantillas de metadatos |
| `seo_directory_indexes` | Índices del directorio logístico |
| `seo_slug_registry` | Registro único de slugs |

### 6.14 Dominio Reportes y Exportaciones — Sprint 12

| Tabla | Propósito funcional |
|---|---|
| `rep_report_definitions` | Definición de reportes por rol |
| `rep_export_jobs` | Jobs de exportación controlados |
| `rep_saved_filter_views` | Vistas/filtros guardados por usuario |
| `rep_kpi_snapshots` | Snapshots de KPIs operativos |

---

## 7. Mapeo funcional completo: módulo → tablas → sprint

| # | Módulo / Funcionalidad | Tablas principales | Tablas propias AGD | Sprint |
|---|---|---|---|---|
| 1 | Setup y arquitectura base | `core_settings`, `core_feature_flags`, `core_sequences` | `core_catalogs`, `core_catalog_items` | Sprint 00 |
| 2 | Catálogos y parámetros | `core_catalogs`, `core_catalog_items`, `core_statuses` | `core_workflows`, `core_transition_rules` | Sprint 01 |
| 3 | Auth, RBAC y ABAC | `auth_users`, `auth_roles`, `auth_permissions`, `auth_user_roles` | `auth_scopes`, `auth_user_scopes`, `auth_policy_rules` | Sprint 02 |
| 4 | Directorio público Yelp-style | `mkt_stores`, `mkt_store_locations`, `mkt_categories`, `mkt_products` | `seo_public_pages`, `seo_slug_registry`, `seo_jsonld_blocks` | Sprint 03 |
| 5 | FUR y diccionario de datos | `fur_records`, `fur_schemas`, `fur_record_types`, `fur_versions` | `fur_field_values`, `fur_relations`, `fur_validation_results`, `fur_public_cards` | Sprint 04 |
| 6 | Almacenamiento y documentos | `doc_records`, `doc_versions`, `doc_attachments`, `doc_types` | `doc_templates`, `doc_fields`, `doc_relations`, `doc_signatures` | Sprint 05 |
| 7 | Portal Importador/Exportador | `log_cases`, `log_case_parties`, `log_case_services`, `mkt_orders`, `mkt_quotes`, `doc_records` | `log_case_checklist`, `log_case_references`, `log_case_status_history` | Sprint 06 |
| 8 | TOS — Citas, Slots, Gate-In | `tos_appointments`, `tos_appointment_slots`, `tos_gate_events`, `tos_vehicle_registry` | `tos_yard_areas`, `tos_yard_positions`, `tos_driver_registry`, `tos_scale_tickets`, `tos_visit_passes`, `tos_queue_events` | Sprint 07 |
| 9 | WMS — Recepción, Romana, Inventario | `wms_receipts`, `wms_receipt_lines`, `wms_weight_records`, `wms_locations`, `wms_inventory_units` | `wms_zones`, `wms_inventory_lots`, `wms_movements`, `wms_movement_lines`, `wms_container_records`, `wms_seal_records`, `wms_inventory_status_history` | Sprint 08 |
| 10 | SIDUNEA Espejo | `sid_manifest_headers`, `sid_manifest_containers`, `sid_dua_headers`, `sid_dua_items`, `sid_arr_act_headers`, `sid_arr_act_lines`, `sid_psal_headers` | `sid_mirror_sessions`, `sid_selectivity_events`, `sid_tax_ledgers`, `sid_regime_codes`, `sid_additional_codes`, `sid_mirror_change_log` | Sprint 09 |
| 11 | Auditoría, Semáforo, Soft-Lock | `aud_rules`, `aud_rule_conditions`, `aud_cross_check_runs`, `aud_cross_check_results`, `aud_semaphore_states`, `lock_records` | `aud_discrepancies`, `aud_resolution_actions`, `aud_evidence_links`, `aud_cross_check_log`, `lock_reasons`, `lock_targets`, `lock_release_requests`, `lock_policy_rules`, `lock_status_history` | Sprint 10 |
| 12 | Notificaciones y Audit Trail | `core_notification_events`, `core_audit_trail`, `core_notification_templates` | `doc_review_tasks`, `log_case_events` | Sprint 11 |
| 13 | Reportes y Dashboards | `rep_report_definitions`, `rep_export_jobs`, `rep_kpi_snapshots` | `rep_saved_filter_views` | Sprint 12 |
| 14 | Pricing y Tarifas | `mkt_price_rules`, `mkt_promotions`, `mkt_promotion_rules`, `mkt_quotes` | `core_catalog_items` (unidades, monedas) | Sprint 13 |
| 15 | Finanzas, Pagos, Facturación | `fin_invoices`, `fin_invoice_lines`, `fin_payments`, `fin_commissions`, `fin_settlements` | `fin_wallets`, `fin_tax_profiles`, `fin_accounting_events` | Sprint 14 |
| 16 | QA, Hardening y Seguridad | `core_audit_trail`, `auth_sessions`, `auth_policy_rules` | `rep_export_jobs` (validación permisos) | Sprint 15 |
| 17 | Deployment y DevOps | `core_feature_flags`, `core_settings` | — | Sprint 16 |
| 18 | Evolución Post-MVP | `sid_*`, `aud_*`, `lock_*`, `fin_*` (ampliación) | Tablas por definir por fase | Sprint 17 |

---

## 8. Conciliaciones documentales — tablas involucradas por tipo
*(Fuente: Infografías AGD Logistics Marketplace)*

| Conciliación | Documentos comparados | Tablas fuente | Motor |
|---|---|---|---|
| **Conciliación Bulto-Peso** | BL-C (`doc_records`) vs. WMS (`wms_weight_records`, `wms_receipt_lines`) vs. Manifiesto SIDUNEA (`sid_manifest_headers`) | `doc_records`, `wms_receipts`, `wms_weight_records`, `sid_manifest_headers` | `aud_rules` + `aud_cross_check_runs` |
| **Conciliación Documental** | BL-C vs. DUA Espejo vs. ARR/ACT Espejo | `doc_records`, `sid_dua_headers`, `sid_dua_items`, `sid_arr_act_headers`, `sid_arr_act_lines` | `aud_rule_sets` + `aud_cross_check_results` |
| **Validación de Salida** | P-SAL-C (`mkt_orders`) vs. P-SAL SIDUNEA (`sid_psal_headers`) vs. Factura (`fin_invoices`) | `mkt_orders`, `sid_psal_headers`, `fin_invoices` | `aud_semaphore_states` + `lock_records` |

---

## 9. Módulos Nest.js por dominio de tablas

| Módulo Nest.js | Prefijo tablas | Sprints principales |
|---|---|---|
| `CoreModule` | `core_*` | Sprint 00, 01 |
| `FurModule` | `fur_*` | Sprint 04 |
| `AuthModule` | `auth_*` | Sprint 02 |
| `MarketplaceModule` | `mkt_*` | Sprint 03, 04, 06 |
| `LogisticsCaseModule` | `log_*` | Sprint 06 |
| `DocumentsModule` | `doc_*` | Sprint 05, 06 |
| `SiduneaMirrorModule` | `sid_*` | Sprint 09 |
| `TosModule` | `tos_*` | Sprint 07 |
| `WmsModule` | `wms_*` | Sprint 08 |
| `AuditModule` | `aud_*` | Sprint 10 |
| `SoftLockModule` | `lock_*` | Sprint 10 |
| `FinanceModule` | `fin_*` | Sprint 14 |
| `SeoModule` | `seo_*` | Sprint 03, 12 |
| `ReportsModule` | `rep_*` | Sprint 12 |

---

## 10. Servicios reutilizables obligatorios

| Servicio | Responsabilidad |
|---|---|
| `FurRegistryService` | CRUD y validación de FURs |
| `FurSchemaService` | Carga y validación de JSON Schema / Zod por FUR |
| `CatalogService` | Lectura de catálogos, ítems y parámetros |
| `WorkflowEngineService` | Evaluación de flujos y transiciones |
| `DocumentVersionService` | Creación y consulta de versiones documentales |
| `DocumentRelationService` | Relaciones entre documentos del expediente |
| `SiduneaMirrorService` | Gestión de transcripción manual SIDUNEA espejo |
| `TosAppointmentService` | Creación y gestión de citas TOS |
| `WmsInventoryService` | Recepción, romana y movimientos WMS |
| `AuditRuleEngineService` | Evaluación de reglas de auditoría cruzada |
| `SoftLockService` | Gestión de soft-locks y solicitudes de desbloqueo |
| `PermissionPolicyService` | Evaluación RBAC/ABAC por acción y contexto |
| `AuditTrailService` | Registro forense append-only |
| `NotificationEventService` | Despacho de notificaciones transaccionales |

---

## 11. Reglas finales de implementación

| Decisión | Regla final |
|---|---|
| ¿Se usan convenciones Odoo? | Sí, como referencia conceptual. Las tablas reales son las del proyecto AGD. |
| ¿Expediente se modela con `sale.order`? | No. Se usa `log_cases` con relación a `mkt_orders`. `sale.order` es referencia conceptual. |
| ¿SIDUNEA espejo se conecta por API? | No. Solo transcripción manual en tablas `sid_*`. |
| ¿Semáforo se hardcodea Verde/Amarillo/Rojo? | No. Proviene de `aud_semaphore_states` calculado por `aud_rules`. |
| ¿Soft-lock se activa por código duro? | No. Proviene de `lock_policy_rules` evaluadas por `SoftLockService`. |
| ¿Tipos de actor, documento, estado se hardcodean? | Nunca. Provienen de `core_catalog_items` o `core_statuses`. |
| ¿Tienda AGD se modela con `res.partner`? | Conceptualmente sí. La tabla real es `mkt_stores`. |
| ¿Servicio logístico se modela con `product.template`? | Conceptualmente sí. La tabla real es `mkt_products`. |
| ¿Documentos se modelan con `ir.attachment`? | Conceptualmente sí. La tabla real es `doc_records` + `doc_attachments`. |
| ¿Facturas se modelan con `account.move`? | Conceptualmente sí. La tabla real es `fin_invoices`. |
| ¿CRM de seguimiento se modela con `project.task`? | Conceptualmente sí. Las tablas reales son `log_case_events` y `log_case_checklist`. |
| ¿Odoo se integra directamente? | No. Solo su nomenclatura como guía de diseño. |
| ¿Checkout/pagos se implementa en MVP base? | `fin_payments` queda preparado; implementación completa en Sprint 14. |

---

## 12. Resumen ejecutivo de tablas

### 12.1 Tablas con referencia Odoo (implementadas en MySQL AGD)

| Grupo | Tablas clave AGD |
|---|---|
| Usuarios / Roles | `auth_users`, `auth_user_profiles`, `auth_roles`, `auth_permissions`, `auth_role_permissions`, `auth_user_roles` |
| Actores / Empresas | `mkt_actors`, `mkt_actor_contacts`, `mkt_actor_users` |
| Tiendas / AGD | `mkt_stores`, `mkt_store_locations`, `mkt_store_capabilities` |
| Servicios / Productos | `mkt_categories`, `mkt_products`, `mkt_product_variants` |
| Órdenes / Cotizaciones | `mkt_orders`, `mkt_order_lines`, `mkt_quotes`, `mkt_quote_lines` |
| Documentos / Adjuntos | `doc_records`, `doc_versions`, `doc_attachments`, `doc_types` |
| Configuración | `core_settings`, `core_feature_flags`, `core_catalogs`, `core_catalog_items`, `core_statuses` |
| Finanzas | `fin_invoices`, `fin_invoice_lines`, `fin_payments`, `fin_commissions` |
| SEO / Website | `seo_public_pages`, `seo_jsonld_blocks`, `seo_slug_registry` |
| Reportes | `rep_report_definitions`, `rep_export_jobs` |

### 12.2 Tablas propias AGD (sin equivalente Odoo)

| Dominio | Tablas propias AGD |
|---|---|
| Seguridad / Scopes | `auth_scopes`, `auth_user_scopes`, `auth_policy_rules` |
| FUR | `fur_records`, `fur_schemas`, `fur_record_types`, `fur_versions`, `fur_field_values`, `fur_relations`, `fur_validation_results`, `fur_public_cards` |
| Expediente | `log_cases`, `log_case_parties`, `log_case_services`, `log_case_status_history`, `log_case_checklist`, `log_case_events`, `log_case_references` |
| TOS | `tos_appointments`, `tos_appointment_slots`, `tos_gate_events`, `tos_scale_tickets`, `tos_yard_areas`, `tos_yard_positions`, `tos_driver_registry`, `tos_visit_passes`, `tos_queue_events` |
| WMS | `wms_receipts`, `wms_receipt_lines`, `wms_weight_records`, `wms_locations`, `wms_zones`, `wms_inventory_lots`, `wms_movements`, `wms_movement_lines`, `wms_container_records`, `wms_seal_records`, `wms_inventory_status_history` |
| SIDUNEA Espejo | `sid_manifest_headers`, `sid_manifest_transport_docs`, `sid_manifest_containers`, `sid_manifest_seals`, `sid_dua_headers`, `sid_dua_items`, `sid_tax_ledgers`, `sid_arr_act_headers`, `sid_arr_act_lines`, `sid_psal_headers`, `sid_selectivity_events`, `sid_mirror_sessions`, `sid_regime_codes`, `sid_additional_codes`, `sid_mirror_change_log` |
| Auditoría | `aud_rule_sets`, `aud_rules`, `aud_rule_conditions`, `aud_cross_check_runs`, `aud_cross_check_results`, `aud_discrepancies`, `aud_resolution_actions`, `aud_semaphore_states`, `aud_evidence_links`, `aud_cross_check_log` |
| Soft-Lock | `lock_records`, `lock_reasons`, `lock_targets`, `lock_release_requests`, `lock_policy_rules`, `lock_release_approvals`, `lock_status_history` |
| Trazabilidad | `core_audit_trail` |
| Notificaciones | `core_notification_events`, `core_notification_templates` |

---

## 13. Conclusión

El Marketplace Logístico AGD debe diseñarse usando **Odoo como referencia conceptual principal** de normalización y creando tablas propias únicamente cuando la lógica logística específica — TOS, WMS, SIDUNEA espejo, auditoría cruzada, semáforo y soft-lock — no tenga equivalente en el modelo Odoo.

La decisión final:

> Usar primero la normalización Odoo: `res.partner` → `mkt_actors`/`mkt_stores`, `product.template` → `mkt_products`, `sale.order` → `mkt_orders`, `ir.attachment` → `doc_records`, `account.move` → `fin_invoices`, `project.task` → `log_case_events`/`log_case_checklist`.  
> Crear tablas propias AGD únicamente para: FUR como núcleo canónico, expediente logístico completo, TOS, WMS, SIDUNEA espejo, auditoría cruzada, semáforo, soft-lock, audit trail forense, scopes multi-actor y feature flags.

La combinación correcta es:

```
FUR + MySQL normalizado + Catálogos + JSON Schema/Zod + Nest.js + React.js
+ TOS + WMS + SIDUNEA Espejo + Auditoría Cruzada + Soft-Lock + Semáforo
```

Con este enfoque, Antigravity construye el marketplace logístico con **mínimo código, sin hardcoding y con capacidad de evolución por configuración.**

---

*Documento generado a partir de: `LISTADO_TABLAS_AGD_LOGISTICS_MARKETPLACE.md` · `00_MASTER_PROJECT_OVERVIEW.md` → `50_GLOSSARY_AND_APPENDIX_MASTER.md` · `SPRINT_00` → `SPRINT_17` · `28_MYSQL_RELATIONAL_MODEL_MASTER.md` · Infografías AGD Logistics Marketplace v1.0. Versión 2.0*
