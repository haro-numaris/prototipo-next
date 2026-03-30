Tickets de Soporte — V1 — Nivel 1 (Agente de soporte)

Resumen
Panel de administración de tickets de soporte para los agentes de Numaris. Permite gestionar todos los tickets creados por los usuarios de la plataforma, comunicarse con ellos vía chat, solicitar permisos de edición, registrar cambios operativos y cerrar tickets.

El acceso es desde la sección de configuración (Usuarios y acceso) en el módulo de administración. El agente ve todos los tickets de todas las organizaciones, con información de prioridad, estado, asignación e impacto.

Nota: Los componentes de nivel 1 existen en el código (pages/config/) pero actualmente no están enrutados en la aplicación. Están preparados para activarse bajo el layout UsersModuleLayout en /usuarios/soporte.


Arquitectura de componentes

| Componente | Ubicación | Responsabilidad |
|---|---|---|
| SupportSessionsList | client/src/pages/config/SupportSessionsList.tsx | Panel: listado de todos los tickets con búsqueda y filtros |
| SupportSessionDetail | client/src/pages/config/SupportSessionDetail.tsx | Panel: detalle del ticket con chat, actividad, cambios y gestión de acceso |
| SupportSessionNew | client/src/pages/config/SupportSessionNew.tsx | Panel: creación de ticket interno por el agente |
| supportSessionsStore | client/src/lib/supportSessionsStore.ts | Store compartido con nivel 3 |


Rutas (pendientes de activación)

| Ruta prevista | Componente | Descripción |
|---|---|---|
| /usuarios/soporte | SupportSessionsList | Listado de todos los tickets |
| /usuarios/soporte/nueva | SupportSessionNew | Creación de ticket interno |
| /usuarios/soporte/:id | SupportSessionDetail | Detalle y gestión de un ticket |

Layout: UsersModuleLayout (sidebar de configuración con sección "Usuarios y acceso").


Diferencias clave entre Nivel 1 (Agente) y Nivel 3 (Usuario)

| Aspecto | Nivel 3 (Usuario) | Nivel 1 (Agente) |
|---|---|---|
| Acceso | Menú (?) en la navegación superior | Sección de configuración / Usuarios y acceso |
| Tickets visibles | Solo los suyos | Todos los tickets de todas las organizaciones |
| Prioridad | Invisible | Visible (tag con color) |
| Categorías | Incidencia, Soporte, Solicitud, Tarea | Incidencia, Configuración, Datos, Reportes, Otro |
| Crear ticket | Wizard 2 pasos (Información + Impacto) | Formulario directo con todos los campos |
| Prioridad al crear | Calculada automáticamente | Seleccionada manualmente por el agente |
| Impacto | Campos simplificados (impactScope, blocked, workaround) | Panel completo con computeImpact (alcance, flota, unidades, umbral, tipo de incidente) |
| Acceso de soporte | Automático, sin controles | Flujo de solicitud con motivo, duración y aprobación |
| Chat | sender = 'user' | sender = 'user' (como agente, pero en misma mecánica) |
| Iconos | Lucide React | Ant Design Icons |
| Layout | NotificationsModuleLayout (standalone) | UsersModuleLayout (sidebar de configuración) |


Listado de tickets (SupportSessionsList)

Header
Título: "Tickets de soporte"
Búsqueda: Input con placeholder "Buscar tickets...", ancho 240px. Busca en: código, asunto, creado por, atendido por.
Botón primario: "Nuevo ticket de soporte" con ícono PlusOutlined. Navega a creación.

Columnas de la tabla

| Columna | Campo | Ancho | Notas |
|---|---|---|---|
| Ticket | sessionCode | 100px | Link clickeable, sortable |
| Asunto | subject | auto | Bold, ellipsis, sortable |
| Categoría | category | 140px | Filtrable (Incidencia, Configuración, Datos, Reportes, Otro) |
| Estado | status | 120px | Tag con color, sortable |
| Prioridad | priority | 100px | Tag con color (Baja/azul, Media/naranja, Alta/rojo, Crítica/magenta), sortable |
| Última actividad | lastActivityAt | 150px | Formato: DD mes HH:mm, sortable |
| Creada por | createdBy | 120px | Nombre del usuario, sortable |
| Atendida por | attendedBy | 160px | Nombre del agente o "—", sortable |

Tags de estado

| Estado | Label | Color |
|---|---|---|
| open | Abierto | #1867FF |
| waiting | En espera | #faad14 |
| resolved | Resuelto | #52c41a |
| closed | Cerrado | #8c8c8c |

Tags de prioridad

| Prioridad | Label | Color |
|---|---|---|
| low | Baja | blue |
| medium | Media | orange |
| high | Alta | red |
| critical | Crítica | magenta |


Detalle del ticket (SupportSessionDetail)

Layout de página completa con header, card de resumen, card de impacto (condicional) y tabs de contenido.

Header
Flecha de retorno al listado.
Título: subject del ticket.
Subtítulo: código · Categoría · Atendido por.
Tag de prioridad a la derecha.
Indicador de estado (punto con color + label).
Botón "Cerrar ticket" (danger, solo si no está cerrado).

Card "Resumen del ticket"
Grid de 3 columnas + fila de descripción + fila de asignación:

| Campo | Columna | Notas |
|---|---|---|
| Categoría | 1/3 | Texto bold |
| Estado | 2/3 | Tag con color |
| Prioridad | 3/3 | Tag con color |
| Descripción | Full | Texto expandible (2 líneas → ver más/menos) |
| Creado por | 1/3 | Avatar + nombre |
| Atendido por | 2/3 | Avatar verde + nombre, o "Un agente tomará el ticket en breve" en itálica gris |
| Fechas | 3/3 | Creado y última actividad, formato DD/MM/YYYY HH:mm |

Card "Contexto / Impacto" (solo categoría Incidencia)
Se muestra si el ticket tiene impact y la categoría es operacional.

| Campo | Notas |
|---|---|
| Tipo de incidente | Texto bold |
| Alcance | Tag azul: "Toda la cuenta", nombre de flota, "Unidades específicas" o "Por confirmar" |
| Unidades afectadas | Badge con número (rojo si > 0, gris si 0). Si desconocido: "Por confirmar" en itálica |
| Criterio | Texto: ej. "Flota Norte + último reporte > 1h" |
| Unidades | Lista de tags con nombre de cada unidad afectada (si hay) |


Tabs de contenido (Segmented)

Tab Conversación
Chat bidireccional entre agente y usuario.
- Mensajes del agente (sender: 'user' en este contexto): Derecha, fondo #e6f7ff, borde #1867FF
- Mensajes del usuario (sender != 'user'): Izquierda, fondo #fff, borde #d9d9d9
- Mensajes del sistema: Centrados, fondo #f5f5f5, border #f0f0f0, texto bold

Mensajes de sistema especiales:
- Solicitud de acceso: Muestra motivo + duración + botones "Aprobar"/"Rechazar" (solo si consent.status === 'pending')

Input: TextArea con 2-4 líneas + botón "Enviar". Enter envía, Shift+Enter nueva línea.
Si ticket cerrado: Alert "Este ticket está cerrado. No se pueden enviar más mensajes."

Tab Actividad
Timeline con todos los logs. Colores de punto:
- action → azul
- system → gris
- otros → verde

Formato: mensaje bold + fecha (DD/MM/YYYY HH:mm) · usuario o "Sistema"

Tab Cambios
Alert info: "Registro de auditoría — Aquí se registran automáticamente todos los cambios realizados por el agente de soporte."

Si hay cambios: Tabla con columnas Fecha, Entidad, Campo, Antes, Después.
Si no hay cambios: Ícono + "No se han registrado cambios operativos en este ticket."


Gestión de acceso (Consent)

El agente puede solicitar permiso de edición para realizar cambios en la cuenta del usuario. Este es un flujo adicional al acceso de lectura automático (tempAccess).

Estados del consentimiento

| Estado | Significado |
|---|---|
| read_only | Solo lectura (por defecto) |
| pending | Solicitud enviada, esperando aprobación |
| active | Permiso aprobado, agente puede editar |
| expired | Permiso expirado |

Modal "Solicitar permiso de edición"
Alert: "Esta solicitud enviará una notificación al administrador para su aprobación."

| Campo | Tipo | Notas |
|---|---|---|
| Motivo del cambio | Input | Ej: "Necesito ajustar los umbrales de la regla X" |
| Duración necesaria | Select | Opciones: 15 min, 30 min, 1 hora, 4 horas |
| Áreas a modificar | Select multiple | Opciones: Reglas, Zonas, Usuarios, Dispositivos |

Flujo:
1. Agente hace clic → abre modal
2. Completa motivo (obligatorio) + duración + áreas
3. Clic "Solicitar acceso" → consent.status = 'pending'
4. Se envía mensaje de sistema en chat con motivo y duración
5. En el chat aparecen botones "Aprobar" / "Rechazar"
6. Si aprobado: consent.status = 'active', se calcula expiresAt
7. Si rechazado: consent.status = 'read_only'
8. El agente también puede forzar expiración manualmente


Creación de ticket interno (SupportSessionNew)

Formulario directo (sin wizard) que permite al agente crear tickets internamente. Usa ConfigCard/ConfigSection/ConfigRow del sistema de configuración.

Campos principales

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| Asunto | Input | Sí | Texto libre |
| Categoría | Select | Sí | Incidencia, Configuración, Datos, Reportes, Otro |
| Prioridad | Select | Sí | Baja, Media, Alta, Crítica (selección manual) |
| Descripción | TextArea | Sí | Texto libre |

Sección de impacto (solo si categoría = Incidencia)

| Campo | Tipo | Notas |
|---|---|---|
| Tipo de incidente | Select | Pérdida de comunicación, Intermitencia/baja señal, Datos incompletos, Retraso/latencia, Otro |
| Alcance | Radio | Toda la cuenta, Por flota, Unidades específicas, No se puede determinar |
| Flota | Select | Solo si alcance = "Por flota". Opciones: Flota Norte, Sur, Centro, Premium |
| Unidades | Select multiple | Solo si alcance = "Unidades específicas". Lista de MOCK_UNITS |
| Umbral de tiempo | Select | 15 min, 30 min, 1h, 2h, 6h, 12h, 24h |

Botón "Calcular impacto": Ejecuta computeImpact() y muestra resultado en un Drawer lateral con:
- Unidades afectadas (badge)
- Último reporte promedio
- Criterio de cálculo
- Lista de unidades con nombre, flota, último reporte y estado (tags: Alerta/rojo, Activo/verde, Inactivo/gris)

Función computeImpact
Toma el alcance seleccionado, filtra las unidades según el criterio, y determina cuáles tienen reporte más antiguo que el umbral. Retorna:
- affectedUnitsCount
- affectedUnitIds
- lastReportAgoText (promedio)
- explainer (texto descriptivo del criterio)

Modal de cerrar ticket (desde detalle)
Pregunta "¿Se resolvió tu solicitud?" con opciones Radio: "Sí, está resuelto" / "No, pero quiero cerrarlo".
Campo opcional: "Comentario final" (TextArea).
Botón "Confirmar cierre" (danger).

Al confirmar:
- Status → closed
- endedAt registrado
- Mensaje de sistema "Ticket cerrado"
- Log type 'ended': "Ticket cerrado por usuario. Acceso de soporte desactivado."
- Toast: "Ticket cerrado y usuario temporal desactivado"


Data model compartido (SupportSession)

El modelo es compartido entre nivel 1 y nivel 3. Ver detalle completo en el documento de nivel 3.

Campos relevantes solo para nivel 1:
- priority: visible como tag (el usuario no lo ve)
- consent: gestión completa de solicitud/aprobación/rechazo
- impact: panel completo con cálculo de impacto
- changes: tabla de auditoría de cambios operativos
- supportUserId: ID del usuario temporal de soporte


Store — Acciones disponibles

| Acción | Descripción | Usado por |
|---|---|---|
| addSession | Crea ticket nuevo (genera ID, código, logs iniciales) | Nivel 1 y 3 |
| updateSession | Actualiza cualquier campo del ticket | Nivel 1 y 3 |
| addLog | Agrega entrada al timeline de actividad | Nivel 1 y 3 |
| addMessage | Agrega mensaje al chat (actualiza lastActivityAt) | Nivel 1 y 3 |
| logTicketChange | Registra cambio operativo (entidad, campo, antes, después) | Nivel 1 |


Dependencias (frontend)

| Librería | Uso |
|---|---|
| antd | Typography, Button, Card, Select, Input, Table, Tag, Tabs, Timeline, Modal, Segmented, Badge, Row, Col, Radio, Avatar, Alert, Space, Tooltip, Drawer |
| @ant-design/icons | Iconos (PlusOutlined, SearchOutlined, UserOutlined, SendOutlined, LockOutlined, etc.) |
| zustand | Store compartido |
| react-router-dom | Routing |
| dayjs | Formateo de fechas |


Paleta de colores

| Uso | Color |
|---|---|
| Primario | #1867FF |
| Chat burbuja agente (nivel 1) | #e6f7ff con borde #1867FF |
| Chat burbuja usuario | #fff con borde #d9d9d9 |
| Mensaje sistema | #f5f5f5, borde #f0f0f0 |
| Avatar agente | #87d068 (verde) |
| Prioridad baja | blue |
| Prioridad media | orange |
| Prioridad alta | red |
| Prioridad crítica | magenta |


Edge cases

1. Ticket no encontrado: Alert de error + botón "Volver al listado"
2. Solicitar acceso sin motivo: message.error "Debes indicar un motivo"
3. Chat cerrado: Alert warning en lugar del input de mensajes
4. Descripción larga: Truncada a 2 líneas con botón "Ver más/Ver menos"
5. Sin agente asignado: Texto itálica "Un agente tomará el ticket en breve"
6. Sin cambios operativos: Ícono + texto "No se han registrado cambios operativos"
7. Impacto desconocido: scopeType = 'unknown', muestra "Por confirmar"
8. Clonar ticket: SupportSessionNew acepta datos de clonación vía location.state


Alcance V1 — Nivel 1

- Listado de todos los tickets con búsqueda, filtros y ordenamiento
- Detalle completo con resumen, impacto y 3 tabs (Conversación, Actividad, Cambios)
- Chat bidireccional con mensajes de sistema interactivos (aprobar/rechazar acceso)
- Flujo de solicitud de permiso de edición (consent)
- Creación de tickets internos con selección manual de prioridad
- Cálculo de impacto con computeImpact (alcance, umbral, unidades afectadas)
- Registro de auditoría de cambios operativos (tabla en tab Cambios)
- Cierre de tickets con encuesta de resolución
- Prioridad visible como tag
- Componentes preparados pero pendientes de enrutamiento
