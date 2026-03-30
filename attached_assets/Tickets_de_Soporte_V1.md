Tickets de Soporte — V1

Resumen
Módulo de tickets de soporte para que los usuarios de la plataforma Numaris/NEXT reporten incidencias, soliciten ayuda, pidan cambios o asignen tareas al equipo de soporte. El acceso es desde el menú de ayuda (?) en la navegación superior > "Tickets de soporte".

El módulo tiene 3 vistas: listado de tickets (MyTickets), wizard de creación (NewTicket, 2 pasos) y detalle del ticket (UserTicketDetail) con chat en tiempo real y panel lateral de información/actividad/cambios.

Al confirmar la creación, se muestra un modal de confirmación que informa al usuario sobre el acceso automático de soporte. El ticket se crea, se redirige al detalle y el acceso de soporte se activa automáticamente mientras el ticket esté abierto.


Arquitectura de componentes

| Componente | Ubicación | Responsabilidad |
|---|---|---|
| MyTickets | client/src/pages/user/MyTickets.tsx | Listado de tickets con tabs, búsqueda y tabla |
| NewTicket | client/src/pages/user/NewTicket.tsx | Wizard de creación (2 pasos) |
| UserTicketDetail | client/src/pages/user/UserTicketDetail.tsx | Detalle del ticket: chat, sidebar con info/actividad/cambios |
| supportSessionsStore | client/src/lib/supportSessionsStore.ts | Store Zustand para tickets, mensajes, logs y cambios |
| TopNavigation | client/src/components/layout/TopNavigation.tsx | Menú de ayuda (?) con acceso a "Tickets de soporte" |


Rutas

| Ruta | Componente | Descripción |
|---|---|---|
| /soporte | MyTickets | Listado de todos los tickets del usuario |
| /soporte/nueva | NewTicket | Wizard de creación de nuevo ticket |
| /soporte/:id | UserTicketDetail | Detalle y chat de un ticket específico |


Punto de acceso
Menú de ayuda (?) en la barra de navegación superior (TopNavigation). El dropdown contiene un único ítem: "Tickets de soporte", que navega a /soporte.

El ícono (?) cambia a color primario (#1867FF) cuando la ruta actual comienza con /soporte.


Listado de tickets (MyTickets)

Página principal del módulo con header, buscador, botón primario y tabla de tickets.

Header
Título: "Tickets de soporte"
Búsqueda: Input con placeholder "Buscar tickets...", ancho 240px. Busca en: código de ticket, asunto, categoría, creado por, atendido por.
Botón primario: "Nuevo ticket" con ícono Plus. Navega a /soporte/nueva.

Tabs de filtrado
Dos tabs: "Abiertos" y "Resueltos".
- Abiertos: muestra tickets con status open o waiting.
- Resueltos: muestra tickets con status resolved o closed.

Columnas de la tabla

| Columna | Campo | Ancho | Notas |
|---|---|---|---|
| Ticket | sessionCode | 100px | Texto bold, sortable |
| Asunto | subject | auto | Color #1867FF, ellipsis, clickeable |
| Categoría | category | 120px | Filtrable (Incidencia, Soporte, Tarea) |
| Asignado | attendedBy | 180px | Avatar circular con iniciales + nombre. "Sin asignar" en gris si no hay agente |
| Estado | status | 120px | Tag con color, filtrable |
| Creada | createdAt | 180px | Formato DD MMM YYYY, HH:mm. Sortable, orden descendente por defecto |

Tags de estado

| Estado | Label | Color texto | Fondo |
|---|---|---|---|
| open | Abierto | #1867FF | #e6f7ff |
| waiting | En espera | #d48806 | #fffbe6 |
| resolved | Resuelto | #389e0d | #f6ffed |
| closed | Cerrado | #595959 | #f5f5f5 |

Sin borde, borderRadius: 4.

Clic en cualquier fila navega a /soporte/:id.


Wizard de creación (NewTicket)

Página de creación accesible desde /soporte/nueva. Layout full-page con header fijo, stepper y footer con botones de navegación.

Estructura general
Header: Flecha de retorno + "Nuevo ticket de soporte". Al hacer clic, si hay datos parciales se muestra modal de confirmación de salida.
Stepper: 2 pasos: [1] Información, [2] Impacto.
Contenido: maxWidth 896px centrado. Cada paso es un SectionCard con header gris (#F9FAFB) con ícono y título.
Footer: Botón "Anterior" (deshabilitado en paso 1), "Cancelar" y botón primario dinámico.

Layout de campos
Todos los campos usan layout horizontal: label a la izquierda (40% de ancho) e input a la derecha (flex: 1). Gap de 24px entre label e input.

Para campos con texto multilínea (Descripción, Evento esperado vs. real), el label incluye una descripción secundaria debajo y el alineamiento vertical es al inicio (paddingTop: 4).


Paso 1 — Información del ticket

SectionCard header: Ícono Bug, título "Información del ticket", subtítulo "Describe tu solicitud o problema".

Campos:

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| Categoría | Select (dropdown) | Sí | Opciones: Incidencia, Soporte, Solicitud, Tarea |
| Módulo afectado | Select (dropdown) | Sí | Opciones: Monitoreo, Reportes, Reglas/Eventos, Unidades, Dispositivos, Zonas/Geocercas, Configuración, General |
| Asunto | Select (dropdown) o Input | Sí | Si el módulo tiene opciones predefinidas (NEED_OPTIONS), muestra dropdown. Si el usuario selecciona "Otro", aparece un input libre debajo. Si el módulo no tiene opciones, se muestra input directo |
| Descripción | TextArea | Sí | minRows: 4, maxRows: 8, maxLength: 500. Contador de caracteres visible. Label secundario: "Se utilizará como primer mensaje para explicar tu consulta" |

Asuntos predefinidos por módulo (NEED_OPTIONS)

| Módulo | Opciones |
|---|---|
| Monitoreo | No se actualiza la posición, Datos incorrectos en el mapa, Unidad no aparece en monitoreo, Otro |
| Reportes | Error al generar reporte, Datos incompletos en reporte, Reporte no disponible, Otro |
| Reglas/Eventos | Regla no se dispara, Falsos positivos, Ayuda para configurar regla, Otro |
| Unidades | Agregar nuevas unidades, Editar datos de unidad, Unidad sin señal, Otro |
| Dispositivos | Activar dispositivo, Dispositivo offline, Reemplazar dispositivo, Otro |
| Zonas | Crear geocerca, Geocerca no genera alertas, Editar geocerca existente, Otro |
| Configuración | Problemas con permisos, Gestión de usuarios, Integraciones externas, Otro |
| General | Consulta general, Otro |

Si el usuario selecciona un asunto predefinido (no "Otro"), el label de esa opción se usa como subject del ticket. Si selecciona "Otro", el texto del input libre se usa como subject.

Validaciones del paso 1
Al hacer clic en "Siguiente":
- Categoría debe estar seleccionada
- Módulo debe estar seleccionado
- Si hay opciones de asunto: debe seleccionarse una. Si es "Otro", el input libre no puede estar vacío
- Si no hay opciones de asunto: el input de asunto no puede estar vacío
- Descripción no puede estar vacía

Si hay errores, se marcan los campos con status error y no avanza.


Paso 2 — Contexto e impacto

SectionCard header: Ícono Users, título "Contexto e impacto", subtítulo "Información adicional y alcance del problema".

Campos de contexto (condicionales según módulo)

Estos campos aparecen al inicio del paso 2, antes del campo de impacto. Son opcionales y dependen del módulo seleccionado en el paso 1.

Contexto de Unidades (módulos: monitoreo, unidades)

| Campo | Tipo | Notas |
|---|---|---|
| Unidades afectadas | Select + Button | Select con opciones "Todas las unidades" / "Unidades seleccionadas". Si selecciona "Unidades seleccionadas", aparece un botón a la derecha que abre modal de Transfer |

Modal de selección de unidades: Ancho 640px. Componente Transfer de AntDesign con búsqueda. Footer muestra contador de unidades seleccionadas + botones Cancelar/Guardar. Las unidades son mock data (18 unidades en 4 flotas).

Si hay unidades seleccionadas, se muestra un banner verde con el texto "Último reporte observado: hace Xh" calculado automáticamente de la unidad con el reporte más antiguo.

Contexto de Reportes (módulo: reportes)

| Campo | Tipo | Notas |
|---|---|---|
| Tipo de reporte | Select (dropdown) | Opciones: Resumen Diario, Traslados y Paradas, Última Ubicación, Conectividad, Condiciones, Snapshot, Otro |
| Rango de fechas | DatePicker.RangePicker | Selector de rango de fechas |
| Mensaje de error (opcional) | Input | Texto libre |

Contexto de Zonas (módulo: zonas)

| Campo | Tipo | Notas |
|---|---|---|
| Zona afectada | Select (dropdown) | Opciones: Centro de distribución Norte/Sur, Bodega Central, Planta de producción, Oficinas corporativas, Ruta metropolitana |
| Evento esperado vs. real | TextArea | minRows: 2, maxRows: 4 |

Campos de impacto (siempre visibles)

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| ¿A cuántos usuarios afecta? | Select (dropdown) | Sí | Opciones: Solo a mí, A varios usuarios, A toda la organización |
| ¿Bloquea la operación? | Checkbox | No | Label: "No puedo continuar trabajando" |
| ¿Tienes alternativa temporal? | Checkbox | No | Solo visible si categoría = Incidencia. Label: "Sí, tengo un workaround" |

Validaciones del paso 2
Al hacer clic en "Enviar ticket":
- Impacto (¿A cuántos usuarios afecta?) debe estar seleccionado

Si válido, se abre el modal de confirmación.


Modal de confirmación

Al pasar las validaciones del paso 2, se muestra un modal (Ant Design Modal):

Título: "Confirmar envío de ticket"
Contenido: "Al enviar este ticket, autorizas a soporte a acceder a la información necesaria para investigar el problema mientras el ticket esté abierto. El acceso se revoca automáticamente al cerrarlo."
Botón OK: "Enviar ticket" (color primario #1867FF)
Botón Cancel: "Cancelar"

Al confirmar:
1. Se calcula la prioridad interna (ver sección de prioridad)
2. Se crea el ticket con acceso de soporte automático (tempAccess activo)
3. Se muestra toast: "Ticket creado exitosamente"
4. Se redirige a /soporte/:id (detalle del ticket recién creado)

Footer del wizard

| Botón | Posición | Visible | Notas |
|---|---|---|---|
| Anterior | Izquierda | Siempre | Deshabilitado en paso 1 |
| Cancelar | Derecha | Siempre | Muestra confirmación si hay datos parciales |
| Siguiente / Enviar ticket | Derecha | Siempre | Texto dinámico: "Siguiente" en paso 1, "Enviar ticket" en paso 2. Color primario #1867FF |


Prioridad (calculada internamente)

La prioridad se calcula automáticamente. El usuario nunca ve la prioridad ni tiene control sobre ella. Se almacena como priority (low/medium/high/critical) y priorityInternal (P1-P4).

Reglas de cálculo

| Categoría | Impacto | Bloquea | Resultado |
|---|---|---|---|
| Tarea | cualquiera | — | P4 (low) |
| Solicitud | cualquiera | — | P4 (low) |
| Soporte | cualquiera | No | P4 (low) |
| Soporte | cualquiera | Sí | P3 (medium) |
| Incidencia | Todos + bloquea | Sí | P1 (high) |
| Incidencia | Varios + bloquea | Sí | P2 (high) |
| Incidencia | Todos + sin workaround | No | P2 (high) |
| Incidencia | Varios | No | P3 (medium) |
| Incidencia | Solo yo | — | P3 (medium) |
| Incidencia | Solo yo + bloquea | Sí | P3 (medium) |


Código de ticket (sessionCode)

Formato: {PREFIX}-{NNN}

Prefijos por categoría:

| Categoría | Prefijo |
|---|---|
| Incidencia | INC |
| Soporte | SUP |
| Tarea | TAR |
| Configuración | CFG |
| Datos | DAT |
| Reportes | REP |
| Otro | OTR |

El número secuencial (NNN) se calcula contando los tickets existentes de la misma categoría + 1, con padding de 3 dígitos.


Acceso de soporte (tempAccess)

Al crear un ticket, el acceso de soporte se activa automáticamente:

```
tempAccess: {
  enabled: true,
  status: 'active',
  modules: [módulo seleccionado],
  duration: 0,
  activatedAt: fecha de creación
}
```

El acceso se deriva del estado del ticket:
- Ticket abierto/en espera → Acceso activo
- Ticket cerrado/resuelto → Acceso revocado

No hay controles manuales del usuario para activar/desactivar el acceso. Es completamente automático.


Detalle del ticket (UserTicketDetail)

Layout dividido en 2 paneles: sidebar izquierdo (459px fijo) y área de chat (flex: 1).

Header del detalle
Botón de retorno (flecha) a /soporte.
Título: subject del ticket.
Botones de acción:
- Si ticket abierto/en espera: botón "Cerrar ticket" (danger)
- Si ticket cerrado/resuelto: botón "Reabrir"

Cerrar ticket
Modal de confirmación: "¿Cerrar este ticket?" con advertencia de revocación de acceso.
Al confirmar:
- Status → closed
- Se registra endedAt
- Se agrega mensaje de sistema en el chat
- Se agrega log type 'ended'

Reabrir ticket
Modal de confirmación: "¿Reabrir este ticket?"
Al confirmar:
- Status → open
- Se agrega mensaje de sistema
- Se agrega log type 'system'


Sidebar — 3 tabs

Tab Información
Tres cards con información del ticket:

Card "Resumen":
- Estado (tag con color)
- Módulo
- Categoría
- ID (código con botón copiar)
- Creado (avatar + nombre + fecha)

Card "Asignación":
- Atendido por: avatar verde + nombre del agente. "Sin asignar" en amarillo si no hay agente.

Card "Contexto / Impacto" (solo para categoría Incidencia):
- Unidades afectadas (número + link "Ver unidades" que abre modal con lista)
- Último reporte
- Tipo de incidente

Tab Actividad
Timeline (Ant Design) con todos los logs del ticket, ordenados cronológicamente.

Tipos de log e íconos:

| Tipo | Ícono | Color | Ejemplo |
|---|---|---|---|
| created | Plus | — | Ticket creado |
| assigned | UserCheck | — | Ticket asignado a Laura Martínez |
| system | Info | — | Acceso de soporte activado automáticamente |
| action | Eye | #1867FF | Agente ingresó a la plataforma |
| ended | XCircle | — | Ticket cerrado |

Cada entrada muestra: mensaje en bold, fecha (DD/MM/YYYY HH:mm) y usuario o "Sistema".

Logs de actividad del agente (type: 'action'):
Registran las acciones del agente de soporte dentro de la plataforma del cliente. Ejemplos:
- Agente ingresó a la plataforma
- Agente consultó módulo de Monitoreo
- Agente revisó estado de unidad TRK-001
- Agente modificó configuración de geocercas
- Agente reinició conexión remota del dispositivo GPS-2053
- Agente generó reporte de combustible por flota (Q4)

Estos logs dan transparencia al usuario sobre qué hizo el agente de soporte en su cuenta.

Tab Cambios
Lista de cambios registrados con: entidad (tag), campo, valor anterior → valor nuevo, timestamp.
Si no hay cambios: "No hay cambios registrados."


Área de chat

Panel derecho con fondo #fafafa.

Mensajes del usuario (sender: 'user'):
- Alineados a la derecha
- Fondo #f0f5ff
- Borde redondeado: 10px 10px 2px 10px
- Avatar azul (#1867FF) con iniciales

Mensajes del agente (sender: 'agent'):
- Alineados a la izquierda
- Fondo #f5f5f5
- Borde redondeado: 10px 10px 10px 2px
- Avatar verde (#52c41a) con iniciales

Mensajes del sistema (sender: 'system'):
- Centrados
- Texto itálico en gris (#8c8c8c)

Metadata bajo cada mensaje: Nombre · Rol (Cliente/Soporte) · Hora (HH:mm)

La descripción del ticket se muestra como primer mensaje del usuario en el chat.

Input de mensajes (solo visible si ticket no está cerrado/resuelto):
- Botón adjuntar archivo (Paperclip) que abre selector de archivos
- Input de texto con placeholder "Escribe un mensaje..."
- Botón enviar (Send) deshabilitado si input vacío
- Archivos adjuntos se muestran como chips sobre el input
- Acepta: imágenes, PDF, DOC, DOCX, XLS, XLSX, TXT, CSV


Data model (SupportSession)

```typescript
interface SupportSession {
  id: string;
  sessionCode: string;         // INC-001, SUP-002, etc.
  subject: string;
  status: 'open' | 'waiting' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  category: string;            // Incidencia, Soporte, Solicitud, Tarea
  description: string;
  profileId: string;
  profileName: string;
  accessRules: { allowed: string[]; restricted: string[] };
  createdBy: string;
  createdAt: string;           // ISO 8601
  lastActivityAt: string;
  attendedBy?: string;         // Nombre del agente asignado
  supportUserId?: string;
  endedAt?: string;
  module?: string;             // monitoreo, reportes, etc.
  impactScope?: string;        // solo_yo, varios, todos
  blockedOperation?: boolean;
  workaround?: boolean;
  priorityInternal?: string;   // P1, P2, P3, P4
  messages: TicketMessage[];
  consent: ConsentState;
  logs: SessionLog[];
  changes: SessionChange[];
  impact?: TicketImpact;
  tempAccess?: TempAccessConsent;
  context?: TicketContext;
}
```


Dependencias (frontend)

| Librería | Uso |
|---|---|
| antd | Typography, Button, Select, Input, Table, Tag, Tabs, Timeline, Modal, Steps, Transfer, DatePicker, Checkbox, Space, Alert, Tooltip |
| lucide-react | Iconos en páginas de usuario (ArrowLeft, Bug, HelpCircle, Plus, Users, Eye, etc.) |
| zustand | Store de tickets (supportSessionsStore) |
| wouter / react-router-dom | Routing (/soporte, /soporte/nueva, /soporte/:id) |
| dayjs | Formateo de fechas |


Data test IDs relevantes

| Elemento | data-testid |
|---|---|
| Buscador de tickets | input-search |
| Tabla de tickets | table-tickets |
| Fila de ticket | row-ticket-{id} |
| Tabs de filtrado | tabs-filter |
| Selector de categoría | select-category |
| Selector de módulo | select-module |
| Selector de asunto | select-need |
| Input de asunto libre | input-subject |
| Input de descripción | input-description |
| Selector de impacto | select-impact-scope |
| Checkbox bloquea operación | checkbox-blocked |
| Checkbox workaround | checkbox-workaround |
| Selector de alcance unidades | select-context-unit-scope |
| Botón seleccionar unidades | button-select-units |
| Botón guardar unidades | button-save-units |
| Selector tipo de reporte | select-context-report-type |
| DatePicker rango | datepicker-context-range |
| Input error | input-context-error |
| Selector zona | select-context-zone |
| Input esperado vs real | input-context-expected |
| Stepper | step-indicator |
| Botón anterior | button-previous |
| Botón cancelar | button-cancel |
| Botón siguiente/enviar | button-next |
| Botón retorno (detail) | button-back |
| Botón cerrar ticket | button-close-ticket |
| Botón reabrir | button-reopen |
| Botón copiar código | button-copy-code |
| Tab información | tab-info |
| Tab actividad | tab-activity |
| Tab cambios | tab-changes |
| Link ver unidades | link-view-units |
| Input mensaje chat | input-message |
| Botón enviar mensaje | button-send-message |


Paleta de colores

| Uso | Color |
|---|---|
| Primario | #1867FF |
| SectionCard borde | #E4E7EC |
| SectionCard header fondo | #F9FAFB |
| SectionCard ícono fondo | #F2F4F7 |
| Texto principal | #1D2939 |
| Texto secundario | #667085 |
| Texto muted | #8c8c8c |
| Chat burbuja usuario | #f0f5ff |
| Chat burbuja agente | #f5f5f5 |
| Avatar usuario | #1867FF |
| Avatar agente | #52c41a |


Edge cases

1. Cancelar con datos parciales
Si el usuario tiene datos ingresados y hace clic en "Cancelar" o la flecha de retorno, se muestra Modal.confirm: "¿Seguro que deseas salir? Los datos no guardados se perderán."

2. Módulo cambia en paso 1
Al cambiar el módulo, el asunto (need) se resetea automáticamente. Los campos de contexto se ocultan/muestran según el nuevo módulo.

3. Asunto predefinido vs. libre
Si hay opciones de asunto para el módulo y el usuario selecciona una (no "Otro"), el label de la opción se usa como subject. El input libre solo aparece si selecciona "Otro".

4. Prioridad invisible
El usuario nunca ve la prioridad. Se calcula internamente basada en categoría + impacto + bloqueo + workaround y se almacena como priorityInternal (P1-P4).

5. Acceso automático sin controles
No hay toggle, selector de duración ni ningún control de acceso manual. El acceso se activa al crear el ticket y se revoca al cerrarlo. Es transparente para el usuario.

6. Cerrar ticket revoca acceso
Al cerrar un ticket, el modal de confirmación advierte: "Al cerrar el ticket, el acceso de soporte se revocará automáticamente."

7. Reabrir ticket reactiva acceso
Al reabrir, el ticket vuelve a status open y el acceso se reactiva implícitamente.

8. Chat deshabilitado en tickets cerrados
El input de mensajes no se muestra si el ticket está cerrado o resuelto. Solo se muestra el historial.

9. Ticket no encontrado
Si el ID en la URL no corresponde a ningún ticket, se muestra Alert de error con botón para volver al listado.


Alcance V1

- Creación de tickets de soporte con wizard de 2 pasos
- Acceso desde menú de ayuda (?) > "Tickets de soporte"
- 4 categorías: Incidencia, Soporte, Solicitud, Tarea
- 8 módulos con opciones de asunto predefinidas
- Campos de contexto condicionales (unidades, reportes, zonas)
- Cálculo automático de prioridad interna (P1-P4)
- Acceso de soporte automático (sin controles manuales)
- Listado con tabs, búsqueda y filtros
- Detalle con chat bidireccional y adjuntos
- Sidebar con información, actividad (timeline con logs de agente) y cambios
- Logs de actividad del agente de soporte (transparencia)
- Cerrar/reabrir tickets con gestión automática de acceso
- Modal de confirmación al crear ticket
- Todo el texto en español (es-MX)
