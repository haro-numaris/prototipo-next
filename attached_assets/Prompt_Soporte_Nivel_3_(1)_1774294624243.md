# Prompt: Soporte Nivel 3 — Adaptación de la Sección de Tickets para el Usuario Final

## Contexto del Sistema Existente

La plataforma ya tiene **dos capas funcionales** dentro del mismo proyecto React:

1. **Next-admin (Nivel 2)**: Panel de administración con layout `NextAdminLayout`. Rutas bajo `/support`, `/settings/support/*`. Ya implementado: lista de tickets (tabla/kanban), detalle con chat bidireccional, sidebar con tabs (Info, Actividad, Cambios, Notas internas), SLA con countdowns, prioridad interna (P1-P4), motor de asignación completo, reglas configurables.

2. **Numaris — Plataforma de usuario (Nivel 3)**: Layout `UsersModuleLayout` + `TopNavigation` con la barra de navegación Numaris (Monitoreo, Unidades, Dispositivos, Zonas, Eventos, Reportes, Usuarios). Ya implementado: layout completo, sidebar de configuración, navegación con módulos, logo Numaris. Las rutas del usuario viven bajo `/usuarios/*` y `/contenido/*`.

### Infraestructura existente que se debe reutilizar

| Componente | Ubicación | Descripción |
|---|---|---|
| `UsersModuleLayout` | `client/src/components/layout/UsersModuleLayout.tsx` | Layout del usuario Numaris. Ya maneja `isFullWidthPage` para rutas como `/soporte/nueva` (sin sidebar). Sidebar izq con secciones: General, Usuarios y permisos, Avanzado. |
| `TopNavigation` | `client/src/components/layout/TopNavigation.tsx` | Barra superior Numaris. Ya tiene: botón `?` → dropdown "Solicitar soporte" → `navigate('/usuarios/soporte/nueva')`. Modal de soporte que muestra ticket activo con opciones "Ver ticket" y "Cerrar". |
| `supportSessionsStore` | `client/src/lib/supportSessionsStore.ts` | Store Zustand con tipo `SupportSession` que incluye: `id`, `sessionCode`, `subject`, `status`, `priority`, `category`, `description`, `messages[]`, `logs[]`, `changes[]`, `attendedBy`, `createdBy`. Métodos: `addSession()`, `updateSession()`, `addMessage()`, `addLog()`, `logTicketChange()`. Ya genera `sessionCode` automáticamente con prefijo por categoría (`INC-`, `CFG-`, `DAT-`, etc.). **Datos mock incluidos.** |
| `TopNavigation` modal | Líneas 153-218 | Modal que muestra sesión activa con sessionCode, subject, status, último activity. Botones "Ver ticket" → `/usuarios/soporte/:id` y "Cerrar". Si no hay ticket activo: "No hay tickets abiertos" + CTA "Crear nuevo ticket". |
| `App.tsx` rutas | Líneas 127-226 | Rutas admin dentro de `<NextAdminLayout>`. **No existen aún** las rutas del usuario para soporte (`/usuarios/soporte/*`). Hay que agregarlas dentro del bloque de `UsersModuleLayout` o como rutas independientes. |
| Schema DB (`support_tickets`) | `shared/schema.ts:236-265` | Tabla con todos los campos necesarios: `type`, `subject`, `description`, `status`, `priority`, `priorityInternal`, `module`, `impactScope`, `blockedOperation`, `workaround`, `organizationId`, `orgUserId`, `createdBy`, SLA timestamps, `assignedTo`, `assignedTeamId`. |
| Schema DB (`ticket_messages`) | `shared/schema.ts:276-290` | Tabla de mensajes: `ticketId`, `senderId`, `senderType` (platform/user), `message`, `createdAt`. |

### Lo que falta implementar

Solo faltan **3 páginas** que se conectan a la infraestructura existente:
1. Lista de tickets del usuario ("Mis Tickets")
2. Formulario de creación de ticket (con preguntas de impacto para cálculo automático de prioridad)
3. Detalle del ticket (vista usuario)

---

## Design System (ya aplicado en todo el proyecto)

| Propiedad | Valor |
|---|---|
| Color primario | `#1867FF` |
| Font | `"Source Sans 3"` |
| Border radius global | `6px` (configurado en `App.tsx` → `ConfigProvider`) |
| Tamaño mínimo de texto | **14px** — nunca menor en todo el proyecto |
| Iconos | **Lucide React exclusivamente** — `@ant-design/icons` está **PROHIBIDO** en páginas nuevas. Nota: `TopNavigation.tsx` aún usa algunos iconos de Ant Design por legado, pero las páginas nuevas deben usar solo Lucide |
| Framework | Ant Design v6 |
| Idioma | **Todo en español** |
| Cards | `background: #fff`, `border: 1px solid #f0f0f0`, `borderRadius: 10px`, `padding: 16px 18px` |
| Fondo de página | `#fafafa` |
| Colores de texto | Principal `#1a1a1a`, Secundario `#595959`, Terciario `#8c8c8c`, Muted `#bfbfbf` |
| Estados de ticket | Abierto `#1867FF`/`#e6f7ff`, En progreso `#d48806`/`#fffbe6`, Escalado `#d4380d`/`#fff2e8`, En espera `#d48806`/`#fffbe6`, Resuelto `#389e0d`/`#f6ffed`, Cerrado `#595959`/`#f5f5f5` |

---

## 1. Rutas a agregar en `App.tsx`

Las rutas del usuario para soporte deben agregarse **dentro del bloque de `UsersModuleLayout`** o como un bloque independiente que use el mismo layout. La estructura debe ser:

```
/usuarios/soporte          → Lista de tickets del usuario (MyTickets)
/usuarios/soporte/nueva    → Formulario de creación (NewTicket) — ya referenciada en TopNavigation
/usuarios/soporte/:id      → Detalle del ticket (UserTicketDetail) — ya referenciada en TopNavigation modal
```

`UsersModuleLayout` ya reconoce `/soporte/nueva` como `isFullWidthPage` (línea 119), por lo que el formulario de creación se mostrará sin sidebar automáticamente.

---

## 2. Lista de Tickets — "Mis Tickets" (`/usuarios/soporte`)

**Archivo**: `client/src/pages/user/MyTickets.tsx`

### Datos
- Lee del `supportSessionsStore` las sesiones del usuario (en prototipo, mostrar todas las sesiones mock).
- Cada tarjeta de ticket usa los datos de `SupportSession`.

### Diseño
- **Header**: Título "Soporte" (fontSize 20px, fontWeight 600) + botón primario "Nuevo ticket" (esquina derecha) → `navigate('/usuarios/soporte/nueva')`.
- **Tabs horizontales**: "Abiertos" | "Resueltos" | "Todos" — filtran por `status`.
- **Lista de tarjetas** (NO tabla), centrada con `maxWidth: 720px`:
  - Cada tarjeta:
    - Fila superior: `sessionCode` (izquierda, fontSize 14px, color `#8c8c8c`) + `<Tag>` de estado (derecha)
    - Fila del asunto: `subject` en negrita (fontSize 15px)
    - Fila inferior: categoría + "·" + fecha relativa ("hace 2 horas")
    - Si hay mensajes del agente no leídos: dot azul (`#1867FF`) de 8px
  - Estilos de tarjeta: `background: #fff`, `border: 1px solid #f0f0f0`, `borderRadius: 12px`, `padding: 16px`, `cursor: pointer`
  - Hover: `boxShadow: '0 2px 8px rgba(0,0,0,0.06)'`
  - Click → `navigate('/usuarios/soporte/${session.id}')`
- **Empty state** (cuando no hay tickets): ícono Lucide `MessageSquare` grande (48px, color `#d9d9d9`) + "No tienes tickets abiertos" + botón "Crear ticket"

### Sidebar
- Agregar entrada "Soporte" en el sidebar de `UsersModuleLayout` dentro del grupo "General", con key `/usuarios/soporte`.

---

## 3. Formulario de Creación — "Nuevo ticket de soporte" (`/usuarios/soporte/nueva`)

**Archivo**: `client/src/pages/user/NewTicket.tsx`

### Principio de diseño: Prioridad automática

El usuario **NO elige prioridad directamente**. En su lugar, responde preguntas de impacto y el sistema calcula la prioridad internamente usando las reglas configuradas por el admin (nivel 1). Esto evita que los usuarios inflen la prioridad y alimenta al motor de asignación con datos reales.

### Layout
- Página **full-width** (sin sidebar — ya manejado por `UsersModuleLayout`).
- Encabezado: flecha `←` (ArrowLeft de Lucide) + título "Nuevo ticket de soporte" (fontSize 18px, fontWeight 600) + subtítulo "Abre un ticket para comunicarte con soporte y dar seguimiento al caso." (fontSize 14px, color `#595959`).
- Esquina superior derecha: "Cancelar" (botón default) + "Crear ticket" (botón primary azul).

### Formulario — Stepper de 2 pasos

Progress indicator: 2 pasos con labels "Información" y "Impacto". Diseño: 2 círculos conectados por línea (●—○ / ●—●), paso activo en `#1867FF`, inactivo en `#d9d9d9`.

#### Paso 1: "Información del ticket"

Dentro de una tarjeta (`background: #fff`, `border: 1px solid #f0f0f0`, `borderRadius: 10px`, `padding: 24px`):

| Campo | Tipo | Requerido | Detalles |
|---|---|---|---|
| **Categoría** | Selector visual (3 cards en fila) | ✅ | Incidencia / Soporte / Tarea |
| **Módulo afectado** | `Select` | ✅ | Monitoreo, Reportes, Reglas/Eventos, Unidades, Dispositivos, Configuración, General |
| **Asunto** | `Input` | ✅ | Ancho completo. `maxLength: 120`. Placeholder dinámico según categoría |
| **Descripción** | `Input.TextArea` | ✅ | Ancho completo. `autoSize={{ minRows: 4, maxRows: 8 }}`. `maxLength: 500`. Contador `{length} / 500` alineado derecha |

**Diseño de las 3 cards de categoría:**
- Fila horizontal, cada card ~200px ancho
- Icono Lucide grande (28px) centrado arriba:
  - Incidencia: `Bug` — "Algo no funciona como debería"
  - Soporte: `HelpCircle` — "Necesito ayuda o tengo una pregunta"
  - Tarea: `CheckSquare` — "Solicitar un cambio o configuración"
- Card seleccionada: `border: 2px solid #1867FF`, `background: #f0f5ff`
- Card no seleccionada: `border: 1px solid #f0f0f0`, `background: #fff`

**Placeholder del Asunto cambia según categoría seleccionada:**
- Incidencia: "Ej: Error al generar reporte de consumo de combustible"
- Soporte: "Ej: ¿Cómo configuro alertas de geocerca?"
- Tarea: "Ej: Agregar 15 dispositivos nuevos Teltonika FMB120"

**Footer paso 1:** Botón "Continuar" (primary, derecha), deshabilitado hasta completar los 4 campos obligatorios.

#### Paso 2: "Impacto y urgencia"

Estas preguntas alimentan el cálculo automático de prioridad interna. El usuario **no ve** la prioridad resultante.

Dentro de una tarjeta con el mismo estilo:

| Campo | Tipo | Requerido | Detalles |
|---|---|---|---|
| **¿A cuántos usuarios afecta?** | Radio group visual (3 cards apiladas) | ✅ | Ver diseño abajo |
| **¿Bloquea la operación?** | Toggle switch con label | ✅ | "Sí, no puedo continuar trabajando" / "No, puedo seguir con limitaciones" |
| **¿Tienes una alternativa temporal?** | Toggle switch con label | Condicional | Solo aparece si categoría = Incidencia. "Sí, tengo un workaround" / "No, no tengo alternativa" |

**Diseño del radio group de impacto (3 opciones apiladas verticalmente):**
Cada opción es una card con icono a la izquierda:
- **Solo a mí**: icono `User` (color `#8c8c8c`), descripción "El problema me afecta únicamente a mí" → mapea a `impactScope: 'solo_yo'`
- **A varios usuarios**: icono `Users` (color `#d46b08`), descripción "Otros usuarios de mi organización también están afectados" → mapea a `impactScope: 'varios'`
- **A toda la organización**: icono `Building2` (color `#cf1322`), descripción "Nadie en la organización puede usar esta función" → mapea a `impactScope: 'todos'`
- Seleccionada: `border: 2px solid #1867FF`, `background: #f0f5ff`
- No seleccionada: `border: 1px solid #f0f0f0`, `background: #fff`

**Diseño de los toggle switches:**
- Estilo inline: label a la izquierda, `Switch` de Ant Design a la derecha
- Descripción explicativa debajo del label en color `#8c8c8c`, fontSize 14px
- Contenedor: `padding: 14px 16px`, `background: #fafafa`, `borderRadius: 10px`, `border: 1px solid #f0f0f0`

**Footer paso 2:** "Atrás" (botón default, izquierda) + "Enviar ticket" (botón primary, derecha).

### Cálculo automático de prioridad (al enviar)

Con las respuestas del usuario, el sistema calcula `priorityInternal` internamente:

| Categoría | Bloquea | Impacto | Workaround | → Prioridad Interna |
|---|---|---|---|---|
| Incidencia | ✅ Sí | Todos | — | **P1** (Máxima) |
| Incidencia | ✅ Sí | Varios | — | **P2** (Alta) |
| Incidencia | ❌ No | Todos | ❌ No | **P2** (Alta) |
| Incidencia | ❌ No | Varios | — | **P3** (Media) |
| Incidencia | ❌ No | Solo yo | — | **P3** (Media) |
| Incidencia | ✅ Sí | Solo yo | — | **P3** (Media) |
| Soporte | ✅ Sí | — | — | **P3** (Media) |
| Soporte | ❌ No | — | — | **P4** (Baja) |
| Tarea | — | — | — | **P4** (Baja) |

Esta tabla corresponde a las reglas configuradas en el nivel 1 (admin). El cálculo se hace en el frontend al momento de enviar y se guarda en el campo `priorityInternal` del ticket. El usuario nunca ve P1/P2/P3/P4.

### Mapeo de campos al store

Al enviar, se llama `addSession()` con:
- `subject`: valor del campo
- `description`: valor del campo
- `category`: de la card seleccionada (Incidencia→`INC`, Configuración→`CFG`, etc.)
- `priority`: calculada automáticamente y mapeada (P1→`high`, P2→`high`, P3→`medium`, P4→`low`) — este campo es la prioridad visible del sistema
- `status: 'open'`
- `profileId`: del usuario actual
- `profileName`: del usuario actual
- `createdBy`: nombre del usuario actual
- `accessRules`: `{ allowed: [], restricted: [] }`

Adicionalmente, guardar en el ticket (ampliar `SupportSession` si es necesario):
- `module`: valor del select de módulo
- `impactScope`: 'solo_yo' | 'varios' | 'todos'
- `blockedOperation`: boolean
- `workaround`: boolean (solo para Incidencia)
- `priorityInternal`: 'P1' | 'P2' | 'P3' | 'P4' (calculado, no visible al usuario)

### Post-submit
1. El store genera `sessionCode` automáticamente (ej: `INC-002`).
2. Redirigir a `/usuarios/soporte/:id` con el ID retornado.
3. `message.success('Ticket creado exitosamente')`.

### Comportamiento "Cancelar"
- `navigate(-1)` o `navigate('/usuarios/soporte')`.
- Si hay datos parciales: Modal.confirm "¿Seguro que deseas salir? Los datos no guardados se perderán."

---

## 4. Detalle del Ticket — Vista Usuario (`/usuarios/soporte/:id`)

**Archivo**: `client/src/pages/user/UserTicketDetail.tsx`

### Datos
- Lee la sesión del `supportSessionsStore` por ID del parámetro de ruta.
- Mensajes vienen de `session.messages[]`.
- Logs vienen de `session.logs[]`.
- Cambios vienen de `session.changes[]`.

### Layout (coincide con el screenshot existente)

```
┌─────────────────────────────────────────────────────────────────────┐
│ ← Título del ticket                              • Estado  [Cerrar ticket] │
│   INC-001 • Categoría: Incidencia • Atendido por: Agente Numaris #12        │
├─────────────────────────────────────────────────────────────────────┤
│ Tipo de incidente        │ Alcance              │ Unidades afectadas │
│ Pérdida de comunicación  │ [Flota Norte]        │ 🔴 (hace 2h)      │
│                          │                      │                    │
│ Criterio                                                             │
│ Flota Norte + último reporte > 1h                                    │
│                                                                      │
│ Unidades                                                             │
│ [Camión NRT-101] [Camión NRT-102] [Camión NRT-103] [Camión NRT-105]│
├──────────────────────────────────────────────────────────────────────┤
│ [Conversación]  [Actividad]  [Cambios]                               │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│       Hola, tengo problemas con los GPS de la flota norte. ◀ (user)  │
│                                                     Tú • 00:30       │
│                                                                      │
│ (agent) ▶ Hola Carlos, entiendo. Voy a revisar la configuración.     │
│           Agente de Soporte • 00:45                                  │
│                                                                      │
├──────────────────────────────────────────────────────────────────────┤
│ [Escribe un mensaje...                              ] [Enviar]       │
└──────────────────────────────────────────────────────────────────────┘
```

### Encabezado
- **Flecha ←** (ArrowLeft Lucide): vuelve a `/usuarios/soporte`.
- **Título**: `session.subject`, fontSize 20px, fontWeight 600.
- **Subtítulo**: `session.sessionCode` + " • Categoría: " + `session.category` + (si tiene `attendedBy`: " • Atendido por: " + `session.attendedBy`). fontSize 14px, color `#595959`.
- **Esquina derecha**: Tag de estado + botón "Cerrar ticket" (borde rojo, texto rojo). El botón solo aparece si `status !== 'closed' && status !== 'resolved'`.
- **NO se muestra la prioridad** (ni la del usuario ni la interna) — el usuario no necesita ver este dato.

### Panel de Contexto (solo para tickets de tipo Incidencia)
- Tarjeta gris clara con información contextual.
- Si `session.category === 'Incidencia'`: mostrar los campos de contexto como en el screenshot (tipo, alcance, unidades afectadas, criterio, lista de unidades en tags).
- Para otras categorías: omitir este panel o mostrar solo categoría + módulo afectado.
- Datos mock para el panel (ya incluidos en `MOCK_SESSIONS`): el ticket INC-001 tiene `accessRules.allowed: ['Zona Norte', 'Flota Premium']` que se pueden usar como "alcance".

### Pestañas
3 pestañas horizontales centradas: **Conversación** (activa por default) | **Actividad** | **Cambios**

#### Pestaña "Conversación"
- Flujo de chat con burbujas.
- Primer mensaje: la `description` del ticket, mostrado como mensaje del usuario.
- **Mensajes del usuario** (`sender: 'user'`): alineados a la derecha, `background: #f0f5ff`, borderRadius 10px.
  - Debajo: "Tú • " + hora formateada.
- **Mensajes del agente** (`sender: 'agent'`): alineados a la izquierda, `background: #fff`, `border: 1px solid #f0f0f0`.
  - Debajo: nombre del agente + " • " + hora.
- **Mensajes del sistema** (`sender: 'system'`): centrados, fontSize 14px, color `#8c8c8c`, sin burbuja.
- Si el ticket está resuelto/cerrado: banner en la zona de chat "Este ticket ha sido resuelto." con botón "Reabrir" que llama `updateSession(id, { status: 'open' })`.

#### Pestaña "Actividad"
- Timeline vertical con los `session.logs[]`.
- Cada entrada: ícono según `type` + `message` + timestamp formateado.
- Usar ícono Lucide según tipo: `created` → Plus, `assigned` → UserCheck, `system` → Info, `ended` → XCircle.

#### Pestaña "Cambios"
- Lista de `session.changes[]`.
- Formato por cambio: `entity` → `field`: `before` → `after` + timestamp.
- Si no hay cambios: "No hay cambios registrados."

### Barra de Chat (fija en el fondo)
- `Input` con `placeholder: "Escribe un mensaje..."`, borderRadius 10px, height 40px.
- Botón "Enviar" (primary, azul, borderRadius 10px).
- Al enviar: `addMessage(session.id, { sender: 'user', text: messageText })`.
- Disabled si el ticket está cerrado o resuelto (mostrar solo el banner de reabrir).

### Lo que el usuario NO ve (diferencias con admin)
- ❌ Prioridad (ni interna P1-P4, ni el selector de prioridad visible)
- ❌ Notas internas
- ❌ SLA timers / countdowns
- ❌ Motor de asignación / reasignación
- ❌ Botones de escalar, recalcular, archivar
- ❌ Sidebar con tabs (Info, Actividad, Cambios, Notas) — en su lugar, las pestañas están en el área principal

---

## 5. Actualización del Modal de Soporte en `TopNavigation`

El modal existente (líneas 153-218 de `TopNavigation.tsx`) ya funciona pero usa iconos de Ant Design. **Cambios sugeridos**:

1. Reemplazar `CustomerServiceOutlined` → `Headphones` de Lucide
2. Reemplazar `ClockCircleOutlined` → `Clock` de Lucide
3. Reemplazar `EyeOutlined` → `Eye` de Lucide
4. Reemplazar `StopOutlined` → `XCircle` de Lucide
5. Reemplazar `PlusOutlined` → `Plus` de Lucide

Estos cambios mantienen la consistencia con la regla de solo Lucide en todo el proyecto.

---

## 6. Actualización del Sidebar en `UsersModuleLayout`

Agregar "Soporte" como ítem en el sidebar del grupo "General":

```typescript
{
  key: '/usuarios/soporte',
  label: 'Soporte',
  onClick: () => navigate('/usuarios/soporte')
}
```

---

## 7. Ampliación del `SupportSession` en `supportSessionsStore.ts`

Agregar campos al tipo `SupportSession` para soportar los datos de impacto:

```typescript
// Agregar a la interfaz SupportSession:
module?: string;              // "monitoreo" | "reportes" | "reglas_eventos" | "unidades" | "dispositivos" | "configuracion" | "general"
impactScope?: string;         // "solo_yo" | "varios" | "todos"
blockedOperation?: boolean;   // ¿Bloquea la operación?
workaround?: boolean;         // ¿Tiene alternativa temporal? (solo Incidencia)
priorityInternal?: string;    // "P1" | "P2" | "P3" | "P4" (calculado, no visible al usuario)
```

Actualizar `CATEGORY_PREFIXES` para incluir las nuevas categorías si es necesario:
```typescript
const CATEGORY_PREFIXES: Record<string, string> = {
  'Incidencia': 'INC',
  'Soporte': 'SUP',
  'Tarea': 'TAR',
  'Configuración': 'CFG',
  'Datos': 'DAT',
  'Reportes': 'REP',
  'Otro': 'OTR'
};
```

---

## 8. Archivos a Crear/Modificar

| Archivo | Acción |
|---|---|
| `client/src/pages/user/MyTickets.tsx` | **Crear** — Lista de tickets del usuario con tarjetas |
| `client/src/pages/user/NewTicket.tsx` | **Crear** — Formulario stepper de 2 pasos (Información + Impacto), sin selector de prioridad |
| `client/src/pages/user/UserTicketDetail.tsx` | **Crear** — Detalle con chat, actividad y cambios (sin mostrar prioridad) |
| `client/src/App.tsx` | **Modificar** — Agregar rutas `/usuarios/soporte`, `/usuarios/soporte/nueva`, `/usuarios/soporte/:id` |
| `client/src/components/layout/UsersModuleLayout.tsx` | **Modificar** — Agregar "Soporte" al sidebar |
| `client/src/components/layout/TopNavigation.tsx` | **Modificar** — Migrar iconos de Ant Design a Lucide React |
| `client/src/lib/supportSessionsStore.ts` | **Modificar** — Agregar campos `module`, `impactScope`, `blockedOperation`, `workaround`, `priorityInternal` al tipo `SupportSession` |

### NO tocar
- `shared/schema.ts` — No requiere cambios (ya tiene los campos necesarios en la tabla SQL)
- `server/routes.ts` — Los endpoints de la API ya existen
- `client/src/lib/api.ts` — Ya tiene las funciones necesarias
- Ningún archivo del admin (`/support/*`, `/settings/support/*`)
