# AGD_RULES_MARKETPLACE.md — Reglas del AGD Logistics Marketplace
> Versión 1.0 | Políticas de uso, roles, contenido, operación logística, auditoría y gobernanza de la plataforma

**Proyecto:** AGD Logistics Marketplace  
**Referencia base adaptada de:** `Rules.md` (Marketplace Industrial) + `05_TARGET_USERS_AND_ROLES_MASTER.md` + `04_AGD_SIDUNEA_GOVERNANCE_MODEL.md` + `32_AUTH_RBAC_SECURITY_MASTER.md`

---

## 1. REGLAS GENERALES DE LA PLATAFORMA

### 1.1 Principios Fundamentales

1. **Veracidad:** Toda información publicada — servicios, tarifas, capacidades, datos de expedientes, transcripciones SIDUNEA — debe ser verdadera, precisa y verificable.
2. **Trazabilidad:** Cada acción operativa relevante debe quedar registrada en el audit trail. Ningún evento crítico puede ocurrir sin registro.
3. **Transparencia:** Tarifas, condiciones, estados de expedientes y resultados de auditoría deben estar claramente accesibles para las partes vinculadas.
4. **Legalidad:** La plataforma opera como sistema de gobernanza privado complementario al proceso aduanero oficial. No sustituye ni modifica documentos oficiales del Estado.
5. **Confidencialidad:** Los datos operativos, documentales y fiscales de los expedientes son confidenciales y solo accesibles para los actores vinculados y el equipo autorizado del marketplace.
6. **Separación de capas:** La plataforma distingue claramente entre capa comercial (marketplace), capa operativa (TOS/WMS) y capa documental (SIDUNEA espejo). Ninguna capa puede simular autoridad sobre las demás.

### 1.2 Prohibiciones Universales

- Utilizar la plataforma para registrar documentos oficiales con el fin de evadir controles del Estado.
- Falsificar datos de transcripción SIDUNEA espejo (pesos, bultos, valores, regímenes).
- Crear expedientes ficticios para simular operaciones logísticas inexistentes.
- Activar o desactivar soft-locks sin autorización registrada.
- Publicar datos personales de funcionarios aduaneros u operadores en el directorio público.
- Realizar transacciones fuera de la plataforma para evadir comisiones (evasión de plataforma).
- Manipular el sistema de reseñas (reseñas falsas o inducidas sobre operadores logísticos).
- Crear cuentas duplicadas o suplantar la identidad de otro actor del ecosistema.
- Usar la plataforma para lavado de dinero, fraude aduanero o evasión fiscal.
- Hacer spam o enviar comunicaciones masivas no autorizadas a través del sistema.

---

## 2. REGLAS POR ROL

---

### 2.1 IMPORTADOR / EXPORTADOR

#### Registro y Verificación

- El importador/exportador debe registrarse con: razón social, identificación fiscal (RIF/RUC/NIT), dirección comercial, al menos 1 representante legal identificado y email verificado.
- El proceso de verificación básica toma **3 a 5 días hábiles**.
- Los actores no verificados pueden crear expedientes en modo borrador pero no pueden reservar citas TOS ni cargar documentos vinculantes.
- La verificación otorga el badge "Actor Verificado" visible en el expediente.

#### Uso de la Plataforma

- El importador puede crear expedientes logísticos, cargar documentos (B/L, factura, packing list), reservar citas TOS, consultar estados de WMS y recibir alertas de auditoría.
- Puede guardar hasta 20 operadores logísticos en su lista de favoritos.
- Las solicitudes de cotización deben ser genuinas; el abuso del sistema resulta en suspensión.
- Un importador no puede tener más de 50 expedientes activos simultáneamente en el plan base.

#### Documentos

- El importador es responsable de cargar el **B/L Comercial** con información veraz: bultos, peso declarado, descripción de carga y valor FOB.
- Los documentos cargados no pueden modificarse una vez vinculados a un expediente con gate-in registrado. Solo se permiten nuevas versiones con justificación.
- El importador tiene **48 horas** tras la recepción WMS para reportar discrepancias con el operador AGD.

#### Comportamiento Prohibido

- Cargar B/L con pesos o bultos falsificados.
- Intentar contactar operadores AGD fuera de la plataforma para evadir comisiones.
- Solicitar cotizaciones con información falsa o para expedientes inexistentes.
- Intentar acceder a expedientes de otros importadores.

---

### 2.2 AGENTE DE ADUANA

#### Registro y Verificación

- El agente debe registrarse con: credencial profesional vigente, número de colegiatura o código SENIAT/SUNAT, empresa a la que representa y expedientes asignados.
- Solo los agentes verificados pueden transcribir datos SIDUNEA espejo.
- Un agente puede estar vinculado a múltiples importadores y expedientes simultáneamente, según los scopes asignados.

#### Transcripción SIDUNEA Espejo

- El agente es el único rol autorizado para registrar datos en las tablas `sid_*` (manifiesto, DUA, ARR/ACT, P-SAL).
- Toda transcripción debe realizarse manualmente desde los documentos y pantallas oficiales de SIDUNEA World. **Está prohibido automatizar la extracción de SIDUNEA por cualquier medio técnico.**
- El agente debe indicar la fuente de cada transcripción (documento físico, pantalla SIDUNEA, comprobante oficial).
- Las transcripciones tienen un log de cambios inmutable. Cada corrección queda registrada con: usuario, timestamp, campo modificado, valor anterior y valor nuevo.
- El agente tiene **24 horas** desde el gate-in para completar la transcripción del manifiesto y DUA espejo.
- El agente tiene **12 horas** desde la recepción WMS para completar la transcripción del ARR/ACT espejo.

#### Responsabilidades de Auditoría

- El agente debe responder observaciones de auditoría en un plazo de **24 horas hábiles**.
- Si existe una discrepancia detectada por el motor de auditoría, el agente puede adjuntar evidencias y solicitar desbloqueo, pero no puede aprobar el desbloqueo propio.
- El agente puede reportar inconsistencias entre datos SIDUNEA y datos WMS al auditor responsable.

#### Comportamiento Prohibido

- Transcribir datos fabricados o diferentes a los documentos oficiales de SIDUNEA.
- Intentar modificar transcripciones anteriores sin dejar registro de cambio.
- Aprobar o desactivar soft-locks sin autorización.
- Compartir credenciales de acceso con terceros no registrados.

---

### 2.3 OPERADOR AGD / ALMACÉN / PATIO

#### Registro y Verificación

- El operador AGD debe registrarse con: habilitación operativa vigente como AGD o almacén, dirección física del depósito, capacidad declarada, servicios disponibles y representante operativo.
- La verificación incluye validación de la habilitación oficial como Almacén General de Depósito.
- Los operadores no verificados pueden tener perfil público pero **no pueden recibir citas TOS ni registrar recepciones WMS**.

#### Publicación de Servicios Logísticos

- Cada servicio publicado debe incluir: nombre, categoría, capacidad, unidad de precio (por tonelada, m², m³, operación), precio base o indicación "Cotizar", condiciones operativas.
- Los servicios no pueden incluir información de contacto directo (teléfono, WhatsApp) en la descripción visible públicamente.
- **Prohibido** publicar capacidades infladas o no verificables.

#### Gestión de Citas TOS

- El operador debe confirmar o rechazar citas en un plazo máximo de **4 horas hábiles** desde la solicitud.
- El operador puede configurar slots disponibles, ventanas horarias y capacidad máxima por turno.
- El gate-in debe registrarse en la plataforma dentro de los **15 minutos** de la entrada real del vehículo al patio.
- El gate-out debe registrarse en la plataforma dentro de los **15 minutos** de la salida real.
- Los registros de gate-in y gate-out son **irreversibles**. Cualquier corrección requiere justificación documentada y aprobación del supervisor.

#### Gestión WMS

- El operador WMS debe registrar la recepción dentro de las **2 horas** posteriores al gate-in.
- El pesaje de romana es **obligatorio** para toda recepción. El peso debe registrarse en kilogramos con dos decimales.
- El conteo de bultos recibidos debe coincidir con lo declarado en el B/L. Cualquier diferencia activa una alerta de auditoría automática.
- La ubicación de la mercancía en el almacén debe registrarse antes de cerrar el acta de recepción.
- El operador no puede modificar datos de recepción una vez que el expediente está en estado de auditoría activa.

#### Reputación y Reseñas

- El operador **no puede solicitar ni inducir** reseñas positivas de sus clientes.
- Puede responder públicamente a cada reseña (una sola respuesta por reseña).
- Un rating promedio inferior a **3.0 estrellas** (con ≥ 10 reseñas) activa revisión automática de cuenta.

#### Planes y Límites por Suscripción

| Regla | Básico | Operativo | Empresa |
|---|---|---|---|
| Slots TOS por día | 10 | 50 | Ilimitado |
| Almacenes registrables | 1 | 3 | Ilimitado |
| Zonas WMS configurables | 5 | 20 | Ilimitado |
| Expedientes activos | 20 | 100 | Ilimitado |
| Acceso a analytics | Básico | Avanzado | Custom |
| Soporte | Email | Chat | Dedicado |
| Acceso API | No | No | Sí |

---

### 2.4 TRANSPORTISTA

#### Registro y Verificación

- El transportista debe registrarse con: razón social, flota declarada (placas, tipos de vehículo, capacidades), zona de operación y representante responsable.
- Solo vehículos registrados pueden obtener pases de entrada (tos_visit_passes).
- El transportista puede tener múltiples conductores registrados, cada uno con sus credenciales.

#### Uso de la Plataforma

- El transportista puede consultar citas asignadas, registrar gate-in/gate-out de vehículos propios (si el AGD lo autoriza) y consultar el estado de sus expedientes en tránsito.
- Las placas de vehículo declaradas en la cita TOS deben coincidir exactamente con las del vehículo que se presenta. Discrepancias bloquean el gate-in automáticamente.
- El transportista tiene **30 minutos** de tolerancia antes y después del horario de cita reservado. Las citas fuera de ventana requieren reconfirmación del AGD.

#### Comportamiento Prohibido

- Presentar vehículos con placas no registradas o alteradas.
- Sub-contratar transporte sin notificar al importador y al AGD en la plataforma.
- Registrar pesos o datos físicos en la plataforma sin que correspondan a la operación real.

---

### 2.5 AUDITOR

#### Acceso y Responsabilidades

- El auditor accede exclusivamente a expedientes asignados a su alcance (scope).
- Puede ejecutar auditorías cruzadas, revisar discrepancias, aprobar o rechazar desbloqueos y emitir observaciones documentales.
- El auditor **no puede** modificar transcripciones SIDUNEA espejo ni datos WMS directamente.
- Cada decisión de desbloqueo debe documentarse con justificación obligatoria.

#### Gestión de Discrepancias

- Las discrepancias detectadas deben ser evaluadas en un plazo de **48 horas hábiles** desde su activación.
- El auditor puede solicitar evidencias adicionales al agente de aduana o al operador AGD.
- El auditor puede escalar una discrepancia al nivel de SuperAdmin si supera los umbrales definidos en las reglas FUR-AUD.
- Los desbloqueos aprobados quedan registrados en el audit trail con: auditor, timestamp, justificación y evidencias adjuntas.

#### Reglas de Semáforo

- El semáforo se calcula automáticamente desde las reglas FUR-AUD configuradas. El auditor no puede cambiar el color del semáforo manualmente.
- El auditor puede solicitar la ejecución de una nueva auditoría cruzada tras la corrección de documentos.
- Un semáforo Rojo con soft-lock activo requiere aprobación del auditor para desbloquearse. No puede desbloquearse automáticamente.

---

### 2.6 SUPERADMINISTRADOR

#### Acceso y Seguridad

- El acceso al panel SuperAdmin requiere **autenticación de dos factores (2FA) obligatoria**.
- Cada acción crítica queda registrada en el audit trail (append-only, no eliminable).
- El SuperAdmin no puede eliminar ni modificar registros del audit trail.
- Las sesiones del SuperAdmin expiran a los **20 minutos** de inactividad.
- Acceso desde IPs no autorizadas requiere confirmación adicional por 2FA.
- Niveles de SuperAdmin: Moderador / Operador / Admin / Root (con permisos escalonados).

#### Gestión de Catálogos y Parámetros

- El SuperAdmin es el único rol que puede crear, editar y eliminar ítems de catálogos (`core_catalog_items`).
- El SuperAdmin puede administrar reglas de auditoría FUR-AUD: crear, editar, activar/desactivar reglas. Las reglas no se pueden eliminar, solo desactivar, para mantener trazabilidad histórica.
- El SuperAdmin puede configurar tolerancias de peso, canales de semáforo, causales de soft-lock y acciones ante discrepancias desde el panel de configuración.
- Ningún valor de negocio puede hardcodearse en código. Todo debe administrarse desde catálogos.

#### Gestión de Usuarios y Operadores

- El SuperAdmin puede verificar, suspender o eliminar cuentas de actores y operadores.
- Puede emitir advertencias formales con registro.
- Puede forzar verificación de identidad adicional.
- Puede ver toda la actividad de cualquier cuenta.
- El SuperAdmin **no puede** modificar transcripciones SIDUNEA espejo ya registradas sin respaldo documental y registro de cambio.
- El SuperAdmin **no puede** aprobar desbloqueos de soft-lock sin justificación registrada.

#### Moderación de Contenido

- Toda publicación reportada debe revisarse en **48 horas**.
- Los operadores con 3 reportes independientes quedan en revisión automática.
- Las eliminaciones de contenido deben tener categoría de motivo registrada:
  - Información falsa
  - Capacidades no verificables
  - Violación de políticas de precios
  - Perfil duplicado
  - Otro (requiere descripción)

#### Configuración Global

- Solo el nivel Root puede modificar:
  - Comisiones de la plataforma
  - Estructura de planes y precios
  - Políticas del sistema
  - Integraciones de pago
  - Feature flags de módulos críticos (SIDUNEA espejo, auditoría, soft-lock)
- Los cambios en configuración global requieren aprobación de al menos **2 administradores Root**.
- Cualquier cambio de configuración entra en vigor con **24 horas** de anticipación (excepto emergencias de seguridad).

---

## 3. REGLAS DEL SISTEMA DOCUMENTAL

### 3.1 Documentos Marketplace (Capa Comercial)

| Documento | Quién lo crea | Estado inicial | Vinculación |
|---|---|---|---|
| B/L Comercial (BL-C) | Importador/Exportador | BORRADOR | Obligatorio antes de reservar TOS |
| Cita de Entrada TOS | Importador/Transportista | PENDIENTE | Requiere BL-C activo |
| Acta de Recepción Interna WMS | Operador AGD/WMS | EN_PROCESO | Se crea en gate-in |
| Pase de Salida Comercial (P-SAL-C) | Sistema / AGD (autorizado) | BLOQUEADO | Requiere auditoría verde |
| Factura Comercial | Operador AGD | BORRADOR | Requiere P-SAL-C emitido |

### 3.2 Documentos SIDUNEA Espejo (Capa Documental)

| Documento | Quién lo transcribe | Plazo máximo | Tabla MySQL |
|---|---|---|---|
| Manifiesto CAR_MAST | Agente Aduana | 24h desde gate-in | `sid_manifest_headers` |
| DUA (DEC_HEAD + DEC_ITEM) | Agente Aduana | 24h desde gate-in | `sid_dua_headers` + `sid_dua_items` |
| Acta Recepción ARR/ACT | Agente Aduana | 12h desde recepción WMS | `sid_arr_act_headers` |
| Boletín TAX_LEDG | Agente Aduana | 48h desde DUA | `sid_tax_ledgers` |
| Pase de Salida P-SAL | Agente Aduana | 4h desde P-SAL oficial | `sid_psal_headers` |

**Principio fundamental SIDUNEA espejo:**
> Los documentos SIDUNEA espejo son transcripción manual privada para gobernanza interna. No reemplazan ni modifican los documentos oficiales del sistema SIDUNEA World. No existe integración API directa con SIDUNEA.

### 3.3 Estándares de Calidad Documental

- Todo documento debe incluir: número de referencia, fecha de creación, actor responsable, estado y versión.
- Los documentos no pueden eliminarse, solo archivarse. El historial de versiones es inmutable.
- Los adjuntos deben ser: PDF, JPG, PNG o WebP. Tamaño máximo 25 MB por archivo.
- Los adjuntos de documentos SIDUNEA espejo deben ser escaneados de los documentos oficiales o capturas de pantalla de SIDUNEA World. No se aceptan recreaciones.

---

## 4. REGLAS DE AUDITORÍA CRUZADA

### 4.1 Conciliaciones Obligatorias

El sistema ejecuta automáticamente las siguientes conciliaciones cuando los documentos están disponibles:

| Conciliación | Documentos comparados | Resultado en falla |
|---|---|---|
| **Bulto-Peso BL vs WMS** | BL-C (bultos, peso declarado) vs Acta WMS (bultos recibidos, romana) | Semáforo Amarillo / Rojo según tolerancia |
| **Conciliación Documental BL vs DUA** | BL-C (descripción, valor FOB) vs DUA espejo (nomenclatura, valor FOB) | Semáforo Amarillo con observación |
| **Conciliación WMS vs ARR/ACT** | Acta WMS (peso real) vs ARR/ACT espejo (peso SIDUNEA) | Semáforo Rojo si diferencia > tolerancia |
| **Validación de Salida P-SAL-C vs P-SAL** | Pase Salida Comercial vs P-SAL espejo | Soft-Lock en P-SAL-C si no coincide |

### 4.2 Tolerancias

- Las tolerancias de peso son **parametrizables** desde el panel SuperAdmin. No están hardcodeadas.
- Valor de referencia inicial (configurable): variación de peso hasta **1.5%** = Semáforo Verde; 1.5%–3% = Amarillo; > 3% = Rojo con soft-lock.
- Las tolerancias pueden configurarse por: tipo de carga, régimen aduanero, ruta o acuerdo comercial.

### 4.3 Soft-Lock

- El soft-lock es un bloqueo **lógico y comercial**. No es un bloqueo físico del almacén.
- El soft-lock impide la emisión del P-SAL-C (Pase de Salida Comercial) y la factura.
- El soft-lock no impide el acceso operativo al expediente ni a los documentos.
- El desbloqueo requiere:
  1. Solicitud formal registrada por el agente o importador.
  2. Adjuntar evidencias que justifiquen la discrepancia.
  3. Aprobación del auditor autorizado.
  4. Registro en audit trail con justificación y usuario aprobador.
- Un soft-lock no puede desactivarse automáticamente ni por expiración de tiempo.

---

## 5. REGLAS DE TRANSACCIONES Y PAGOS

### 5.1 Cotizaciones

- El operador AGD tiene **24 horas hábiles** para responder una solicitud de cotización recibida.
- No responder 3 cotizaciones consecutivas sin justificación resulta en advertencia.
- El precio ofertado en una cotización es vinculante por **72 horas** desde el envío.
- El operador puede rechazar cotizaciones, pero debe indicar el motivo registrado.

### 5.2 Órdenes

- Las órdenes se generan desde cotizaciones aceptadas por el importador.
- Una orden confirmada genera automáticamente el expediente logístico si no existe.
- El importador puede cancelar sin costo hasta **24 horas** antes de la fecha de la cita TOS confirmada.
- El operador AGD puede cancelar una orden, pero pierde el **5% del monto** si cancela después de confirmar la cita TOS.

### 5.3 Pagos y Liquidaciones

- Los pagos se procesan dentro de la plataforma.
- Los fondos se liquidan al operador AGD **5 días hábiles** después de emitido el P-SAL-C.
- En caso de soft-lock activo, el pago queda retenido hasta resolución.
- El operador debe emitir factura oficial al importador en un plazo de **48 horas** tras la emisión del P-SAL-C.
- El incumplimiento en la entrega del servicio puede resultar en penalidades del **10% del monto**.

---

## 6. SANCIONES

| Infracción | Primera vez | Segunda vez | Tercera vez |
|---|---|---|---|
| Datos falsos en B/L o transcripción SIDUNEA | Advertencia + corrección obligatoria | Suspensión 15 días | Baja permanente |
| Evasión de plataforma (transacciones externas) | Advertencia + suspensión 15 días | Suspensión 30 días | Baja permanente |
| Activar/desactivar soft-lock sin autorización | Suspensión inmediata 30 días | Baja permanente | — |
| No registrar gate-in/gate-out en tiempo | Advertencia | Penalización tarifaria | Suspensión TOS |
| No completar transcripción SIDUNEA en plazo | Advertencia | Restricción de expedientes | Suspensión 7 días |
| No responder cotizaciones (operador) | Advertencia | Desprioritización en búsqueda | Suspensión catálogo |
| Reseña falsa o manipulada | Eliminación + advertencia | Suspensión 30 días | Baja permanente |
| Fraude documental confirmado | Baja permanente + retención de fondos | — | — |
| Compartir credenciales de acceso | Advertencia + reset 2FA | Suspensión 30 días | Baja permanente |

---

## 7. REGLAS DE DIRECTORIO PÚBLICO

### 7.1 Tipos de Operadores Permitidos

- Almacenes Generales de Depósito (AGD) habilitados oficialmente.
- Patios logísticos y de contenedores.
- Operadores de zona primaria y secundaria aduanera.
- Transportistas y empresas de carga terrestre.
- Agentes de aduana registrados y colegiados.
- Operadores de zonas francas y regímenes especiales.

### 7.2 Contenido Prohibido en el Directorio

- Publicitar servicios que impliquen evasión de controles aduaneros.
- Publicar tarifas que incluyan conceptos ilegales o no declarables.
- Perfiles de operadores sin habilitación oficial vigente.
- Información de contacto de funcionarios gubernamentales sin su consentimiento.

### 7.3 Estándares de Calidad del Perfil

- Cada perfil de tienda AGD debe incluir: nombre, tipo de operador, ubicación, al menos 1 servicio con tarifa o indicación "Cotizar", y al menos 2 imágenes del depósito.
- La imagen principal debe ser fotografía real del almacén o patio. No se aceptan imágenes genéricas de stock.
- La capacidad declarada debe ser verificable por el equipo de moderación.

---

## 8. PRIVACIDAD Y DATOS

- La plataforma cumple con legislaciones locales de protección de datos aplicables.
- Los datos de expedientes, transcripciones SIDUNEA y documentos aduaneros son **confidenciales** y solo accesibles para los actores vinculados y el equipo autorizado.
- Los operadores no tienen acceso a datos de otros expedientes que no les correspondan.
- Los datos de transacciones y documentos se conservan por **7 años** por requisitos fiscales y aduaneros.
- Los datos del audit trail son permanentes e inalterables.
- Los usuarios pueden solicitar la eliminación de su perfil y datos no vinculantes en cualquier momento. Los datos de expedientes activos o históricos no pueden eliminarse por requerimiento de trazabilidad.
- Los datos de los usuarios nunca son vendidos a terceros.
- Ningún dato de SIDUNEA espejo transcrito en la plataforma es transmitido a SIDUNEA World ni a sistemas oficiales del Estado.

---

## 9. REGLAS TÉCNICAS DE LA PLATAFORMA

### 9.1 Cero Hardcoding

- Ningún tipo, estado, rol, documento, tarifa, tolerancia, régimen, canal de semáforo, causal de soft-lock o regla de auditoría puede estar hardcodeado en el código.
- Todo valor de negocio proviene de `core_catalog_items`, `core_statuses`, `auth_roles`, `aud_rules`, `lock_reasons` o `core_settings`.
- Los formularios dinámicos se generan desde `fur_schemas` (JSON Schema / Zod). No existen formularios con campos hardcodeados.

### 9.2 FUR como Contrato Funcional

- Toda entidad principal del sistema debe tener una FUR asociada.
- Las FUR definen: estructura de datos, campos obligatorios, validaciones, permisos por rol y comportamiento del flujo.
- Las FUR son versionables. Los cambios en FUR no rompen datos históricos.

### 9.3 Audit Trail Forense

- El audit trail (`core_audit_trail`) es **append-only**. Ningún registro puede modificarse o eliminarse.
- Los eventos registrados incluyen: login/logout, creación/modificación de expedientes, carga de documentos, transcripciones SIDUNEA, ejecuciones de auditoría, activaciones de soft-lock, aprobaciones de desbloqueo, cambios de configuración.
- El audit trail es accesible para SuperAdmin y Auditor en sus respectivos scopes.

---

*Estas reglas son vinculantes para todos los usuarios y actores del AGD Logistics Marketplace. Su incumplimiento puede resultar en suspensión, baja definitiva o reporte a autoridades competentes. Versión 1.0.*
