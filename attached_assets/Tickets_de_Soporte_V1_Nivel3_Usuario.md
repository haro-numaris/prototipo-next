Tickets de Soporte — V1 — Nivel 3 (Usuario)

Resumen
Módulo de tickets de soporte para los usuarios de la plataforma Numaris/NEXT. Permite reportar incidencias, solicitar ayuda, pedir cambios o asignar tareas al equipo de soporte. El acceso es desde el menú de ayuda (?) en la navegación superior > "Tickets de soporte".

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

Layout: Las rutas usan NotificationsModuleLayout (standalone, sin sidebar de configuración).


Punto de acceso
Menú de ayuda (?) en la barra de navegación superior (TopNavigation). El dropdown contiene un único ítem: "Tickets de soporte", que navega a /soporte.

El ícono (?) cambia a color primario (#1867FF) cuando la ruta actual comienza con /soporte.


Flujo completo del usuario

1. Acceso: Clic en ícono (?) → dropdown → "Tickets de soporte" → /soporte
2. Listado: Ve sus tickets, filtra por abiertos/resueltos, busca por texto, clic en fila → detalle
3. Crear ticket: Botón "Nuevo ticket" → wizard 2 pasos → modal confirmación → ticket creado → redirige a detalle
4. Chat: Envía mensajes, adjunta archivos, recibe respuestas del agente
5. Transparencia: En la tab "Actividad" del detalle, ve todo lo que el agente de soporte hace en su cuenta
6. Cerrar/reabrir: Botón "Cerrar ticket" (revoca acceso) o "Reabrir" (reactiva acceso)

Lo que el usuario NO ve ni controla:
- La prioridad (se calcula sola internamente)
- El acceso de soporte (se activa/revoca automáticamente)
- No hay toggles, duraciones ni permisos manuales


Listado de tickets (MyTickets)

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

Estructura general
Header: Flecha de retorno + "Nuevo ticket de soporte". Al hacer clic, si hay datos parciales se muestra modal de confirmación de salida.
Stepper: 2 pasos: [1] Información, [2] Impacto.
Contenido: maxWidth 896px centrado. Cada paso es un SectionCard con header gris (#F9FAFB) con ícono y título.
Footer: Botón "Anterior" (deshabilitado en paso 1), "Cancelar" y botón primario dinámico.

Layout de campos
Todos los campos usan layout horizontal: label a la izquierda (40% de ancho) e input a la derecha (flex: 1). Gap de 24px entre label e input.


Paso 1 — Información del ticket

SectionCard header: Ícono Bug, título "Información del ticket", subtítulo "Describe tu solicitud o problema".

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| Categoría | Select (dropdown) | Sí | Opciones: Incidencia, Soporte, Solicitud, Tarea |
| Módulo afectado | Select (dropdown) | Sí | Opciones: Monitoreo, Reportes, Reglas/Eventos, Unidades, Dispositivos, Zonas/Geocercas, Configuración, General |
| Asunto | Select (dropdown) o Input | Sí | Si el módulo tiene opciones predefinidas, muestra dropdown. Si selecciona "Otro", aparece input libre. Si no hay opciones, input directo |
| Descripción | TextArea | Sí | minRows: 4, maxRows: 8, maxLength: 500, contador visible |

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

Si se selecciona asunto predefinido (no "Otro"), su label se usa como subject del ticket. Si "Otro", el texto libre se usa como subject.

Validaciones paso 1: categoría seleccionada, módulo seleccionado, asunto no vacío, descripción no vacía.


Paso 2 — Contexto e impacto

SectionCard header: Ícono Users, título "Contexto e impacto", subtítulo "Información adicional y alcance del problema".

Campos de contexto (condicionales según módulo)

Contexto de Unidades (módulos: monitoreo, unidades)

| Campo | Tipo | Notas |
|---|---|---|
| Unidades afectadas | Select + Button | "Todas las unidades" / "Unidades seleccionadas". Si selecciona unidades, botón abre modal Transfer |

Modal de selección: Ancho 640px, Transfer con búsqueda, footer con contador + Cancelar/Guardar.
Banner verde automático: "Último reporte observado: hace Xh" si hay unidades seleccionadas.

Contexto de Reportes (módulo: reportes)

| Campo | Tipo |
|---|---|
| Tipo de reporte | Select: Resumen Diario, Traslados y Paradas, Última Ubicación, Conectividad, Condiciones, Snapshot, Otro |
| Rango de fechas | DatePicker.RangePicker |
| Mensaje de error (opcional) | Input texto libre |

Contexto de Zonas (módulo: zonas)

| Campo | Tipo |
|---|---|
| Zona afectada | Select: Centro de distribución Norte/Sur, Bodega Central, Planta de producción, Oficinas corporativas, Ruta metropolitana |
| Evento esperado vs. real | TextArea minRows: 2, maxRows: 4 |

Campos de impacto (siempre visibles)

| Campo | Tipo | Obligatorio |
|---|---|---|
| ¿A cuántos usuarios afecta? | Select: Solo a mí, A varios usuarios, A toda la organización | Sí |
| ¿Bloquea la operación? | Checkbox: "No puedo continuar trabajando" | No |
| ¿Tienes alternativa temporal? | Checkbox: "Sí, tengo un workaround" (solo si categoría = Incidencia) | No |

Validación paso 2: impacto debe estar seleccionado.


Modal de confirmación

Título: "Confirmar envío de ticket"
Contenido: "Al enviar este ticket, autorizas a soporte a acceder a la información necesaria para investigar el problema mientras el ticket esté abierto. El acceso se revoca automáticamente al cerrarlo."
OK: "Enviar ticket" (#1867FF)
Cancel: "Cancelar"

Al confirmar:
1. Calcula prioridad interna
2. Crea ticket con tempAccess activo
3. Toast: "Ticket creado exitosamente"
4. Redirige a /soporte/:id


Prioridad (calculada internamente — invisible para el usuario)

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


Código de ticket (sessionCode)

Formato: {PREFIX}-{NNN}

| Categoría | Prefijo |
|---|---|
| Incidencia | INC |
| Soporte | SUP |
| Tarea | TAR |
| Solicitud | SOL |
| Configuración | CFG |
| Datos | DAT |
| Reportes | REP |
| Otro | OTR |


Acceso de soporte (tempAccess)

Al crear un ticket, el acceso se activa automáticamente:
- enabled: true
- status: 'active'
- modules: [módulo seleccionado]
- duration: 0 (ilimitado mientras el ticket esté abierto)
- activatedAt: fecha de creación

El usuario no tiene controles manuales. El acceso se revoca automáticamente al cerrar el ticket.


Detalle del ticket (UserTicketDetail)

Layout: Sidebar izquierdo (459px fijo) + área de chat (flex: 1).

Header
Botón de retorno (flecha) a /soporte. Título: subject del ticket.
Botones:
- Ticket abierto/en espera: botón "Cerrar ticket" (danger)
- Ticket cerrado/resuelto: botón "Reabrir"

Cerrar ticket: Modal confirma, advierte revocación de acceso. Status → closed, endedAt registrado, mensaje sistema, log 'ended'.
Reabrir ticket: Modal confirma. Status → open, mensaje sistema, log 'system'.


Sidebar — 3 tabs

Tab Información
Card "Resumen": Estado (tag), Módulo, Categoría, ID (con botón copiar), Creado (avatar + nombre + fecha)
Card "Asignación": Atendido por (avatar + nombre) o "Sin asignar" (amarillo)
Card "Contexto / Impacto" (solo Incidencia): Unidades afectadas (número + link "Ver unidades"), Último reporte, Tipo de incidente

Tab Actividad
Timeline con todos los logs del ticket, cronológicamente.

| Tipo | Ícono | Color | Ejemplo |
|---|---|---|---|
| created | Plus | — | Ticket creado |
| assigned | UserCheck | — | Ticket asignado a Laura Martínez |
| system | Info | — | Acceso de soporte activado automáticamente |
| action | Eye | #1867FF | Agente ingresó a la plataforma |
| ended | XCircle | — | Ticket cerrado |

Logs de actividad del agente (type: 'action'):
Dan transparencia al usuario sobre las acciones del agente en su cuenta:
- Agente ingresó a la plataforma
- Agente consultó módulo de Monitoreo
- Agente revisó estado de unidad TRK-001
- Agente modificó configuración de geocercas
- Agente reinició conexión remota del dispositivo GPS-2053
- Agente generó reporte de combustible por flota (Q4)

Tab Cambios
Lista de cambios con: entidad (tag), campo, antes → después, timestamp.
Si no hay cambios: "No hay cambios registrados."


Área de chat

Mensajes del usuario: Derecha, fondo #f0f5ff, borderRadius 10px 10px 2px 10px, avatar azul (#1867FF)
Mensajes del agente: Izquierda, fondo #f5f5f5, borderRadius 10px 10px 10px 2px, avatar verde (#52c41a)
Mensajes del sistema: Centrados, itálica gris (#8c8c8c)

Metadata: Nombre · Rol (Cliente/Soporte) · Hora (HH:mm)
La descripción del ticket es el primer mensaje del chat.

Input (solo si ticket no cerrado/resuelto):
- Botón adjuntar (Paperclip)
- Input texto, placeholder "Escribe un mensaje..."
- Botón enviar (Send), deshabilitado si vacío
- Acepta: imágenes, PDF, DOC, DOCX, XLS, XLSX, TXT, CSV


Dependencias (frontend)

| Librería | Uso |
|---|---|
| antd | Typography, Button, Select, Input, Table, Tag, Tabs, Timeline, Modal, Steps, Transfer, DatePicker, Checkbox, Space, Alert, Tooltip |
| lucide-react | Iconos (ArrowLeft, Bug, HelpCircle, Plus, Users, Eye, Send, Paperclip, etc.) |
| zustand | Store de tickets |
| react-router-dom | Routing |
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

1. Cancelar con datos parciales: Modal.confirm "¿Seguro que deseas salir?"
2. Módulo cambia en paso 1: asunto (need) se resetea
3. Asunto predefinido vs. libre: label de opción se usa como subject si no es "Otro"
4. Prioridad invisible: calculada internamente (P1-P4), nunca visible
5. Acceso automático sin controles: se activa al crear, se revoca al cerrar
6. Cerrar ticket revoca acceso: modal advierte
7. Reabrir ticket reactiva acceso: implícitamente
8. Chat deshabilitado en tickets cerrados: input no se muestra
9. Ticket no encontrado: Alert de error + botón volver


Alcance V1 — Nivel 3

- Creación de tickets con wizard de 2 pasos (Información + Impacto)
- 4 categorías: Incidencia, Soporte, Solicitud, Tarea
- 8 módulos con opciones de asunto predefinidas
- Campos de contexto condicionales (unidades, reportes, zonas)
- Cálculo automático de prioridad interna (P1-P4), invisible para el usuario
- Acceso de soporte automático (sin controles manuales)
- Listado con tabs (Abiertos/Resueltos), búsqueda y filtros
- Detalle con chat bidireccional y adjuntos
- Sidebar con información, actividad (timeline con logs de agente) y cambios
- Transparencia: el usuario ve qué hizo el agente en su cuenta
- Cerrar/reabrir tickets con gestión automática de acceso
- Modal de confirmación al crear ticket
- Todo en español (es-MX)
