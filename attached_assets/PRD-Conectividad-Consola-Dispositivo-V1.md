# PRD — Conectividad en Consola de Dispositivo — V1

## Resumen

Visualización del historial de conectividad de un dispositivo de rastreo mediante un heatmap interactivo. El acceso es desde la **Consola de Dispositivo** (modal), pestaña **Conectividad**. La consola se abre desde la sección de Monitoreo (sidebar de unidades o detalle de dispositivo).

El heatmap muestra 10 días de datos en intervalos de 30 minutos (48 slots por día), clasificados en 4 estados: tiempo real, histórico recuperado, sin información y futuro. Cada celda es interactiva y muestra un popover con detalle de latencia al hacer hover.


## Arquitectura de componentes

| Componente | Ubicación | Responsabilidad |
|---|---|---|
| DeviceConsoleModal | `client/src/pages/monitoring/DeviceConsoleModal.tsx` | Modal principal de la consola: tabs Comandos, Actividad, Conectividad |
| ConnectivityHeatmap | (mismo archivo, componente interno) | Heatmap de conectividad: grid de celdas, estadísticas, leyenda |
| ConnectivityPopoverContent | (mismo archivo, componente interno) | Popover con detalle de cada celda (estado, rango horario, latencia) |
| MonitoringSidebar | `client/src/pages/monitoring/MonitoringSidebar.tsx` | Sidebar que dispara la apertura de la consola |
| DeviceDetail | `client/src/pages/content/DeviceDetail.tsx` | Página de detalle de dispositivo que también abre la consola |


## Flujo completo

### Apertura de la consola

El modal `DeviceConsoleModal` se abre al hacer clic en el icono de consola desde la lista de unidades del sidebar de monitoreo o desde la página de detalle de dispositivo.

- Ancho: **880px**, centrado (`centered`).
- Título: "Consola de Dispositivo".
- Fuente global: `'Source Sans 3', sans-serif`.
- `destroyOnClose` implícito vía `ConfigProvider`.


### Layout del modal

El modal se divide en dos paneles:

**Panel izquierdo (200px):** Fondo `#f9fafb`, borde derecho `#f0f0f0`.
- ID del dispositivo (link azul `#1867FF`, 13px).
- Nombre/label de la unidad (14px, `#1f2937`).
- Sección "Herramientas" (13px, 600 weight).
- Tabs de navegación vertical:
  1. **Comandos** (icono `Send` de Lucide)
  2. **Actividad** (icono `Monitor` de Lucide)
  3. **Conectividad** (icono `Wifi` de Lucide)
- Tab activo: fondo `#e8e8e8`, `fontWeight: 500`.
- Tab inactivo: fondo transparente, `fontWeight: 400`.
- Cada tab: `borderRadius: 4`, margin horizontal `8px`, padding `8px 16px`.

**Panel derecho (flex: 1):** Padding `20px 24px`. Muestra el contenido del tab seleccionado.


### Pestaña de Conectividad

Al seleccionar la pestaña "Conectividad":

**Header del contenido:**
- Título: "Conectividad" (16px, `fontWeight: 600`, color `#1f2937`).
- Descripción: "Visualiza si el dispositivo transmitió información en tiempo real por intervalo de 30 minutos." (14px, color `#667085`, `lineHeight: 1.5`).

**Contenedor del heatmap:**
- Borde: `1px solid #e5e7eb`, `borderRadius: 8`, padding `20px`.
- Overflow: auto (horizontal y vertical).

**Nota inferior:**
- "La información histórica recuperada no cuenta como conectividad en tiempo real." (14px, color `#667085`, `marginTop: 12`).


## Heatmap de Conectividad (ConnectivityHeatmap)

### Estructura general

El heatmap se renderiza dentro de un contenedor con `ref` para medir el ancho disponible y calcular el tamaño de las celdas dinámicamente.

### Barra de estadísticas (header del heatmap)

Fila horizontal con `justifyContent: space-between`:

**Izquierda:** Título "Histórico de Conectividad" (14px, `fontWeight: 600`, color `#1f2937`).

**Derecha:** Tres indicadores de porcentaje con tooltip:

| Color cuadrado | Tooltip (hover) | Formato |
|---|---|---|
| `#52c41a` (verde) | "En tiempo real" | `{N}%` |
| `#b37feb` (violeta) | "Histórico recuperado" | `{N}%` |
| `#d9d9d9` (gris) | "Sin información" | `{N}%` |

- Cada indicador: cuadrado de `10x10px`, `borderRadius: 2` + porcentaje en negro (`#1f2937`, `fontWeight: 600`).
- Los porcentajes se calculan excluyendo celdas de estado `future`.
- Tooltip: componente `Tooltip` de antd con el nombre de la categoría.
- `cursor: default` en cada indicador.

### Divisor superior

`borderTop: 1px solid #e5e7eb`, márgenes negativos horizontales (`marginLeft: -20`, `marginRight: -20`) para extenderse al ancho completo de la card. `paddingTop: 12`, `marginTop: 12`.

### Etiquetas de hora (eje X)

- Fila de 48 elementos con `flex: 1`, alineados con las celdas.
- Solo se muestran etiquetas cada 4 slots (horas pares): `00:00`, `02:00`, `04:00`, ..., `22:00`.
- Slots intermedios: `visibility: hidden` (mantienen el espacio).
- Tipografía: 12px, color `#8c8c8c`, `textAlign: left`, `whiteSpace: nowrap`, `overflow: visible`.
- Margen izquierdo: `DAY_LABEL_W` (52px) para alinearse con las celdas.

### Filas del heatmap (una por día)

- **10 días** de datos (constante `NUM_DAYS = 10`).
- Orden: **más reciente arriba** (se aplica `.reverse()` al array de días).
- Cada fila: `display: flex`, `alignItems: center`, `marginBottom: CELL_GAP` (2px).

**Etiqueta del día (eje Y):**
- Ancho: `DAY_LABEL_W` = **52px**, `flexShrink: 0`.
- Formato: `{día} {mes abreviado}` usando `toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })`.
  - Ejemplo: "29 mar", "3 abr".
- Tipografía: 12px, color `#667085`, `fontWeight: 500`, `whiteSpace: nowrap`.

**Celdas (48 por día):**
- Layout: `display: flex`, `gap: CELL_GAP` (2px), `flex: 1`.
- Cada celda: `flex: 1`, `minWidth: cellSize`, `height: cellSize`.
- `borderRadius: 2`.
- `transition: all 0.15s`.

### Cálculo dinámico del tamaño de celdas

```
availW = containerWidth - DAY_LABEL_W - 4
totalGap = CELL_GAP × (48 - 1)
maxCellW = floor((availW - totalGap) / 48)
cellSize = clamp(maxCellW, min: 8, max: 18)
```

Se recalcula con `ResizeObserver` al cambiar el ancho del contenedor.

### Estados de las celdas

| Estado | Color de fondo | Opacidad | Cursor |
|---|---|---|---|
| `realtime` | `#52c41a` (verde) | 1 | `pointer` |
| `historical` | `#b37feb` (violeta) | 1 | `pointer` |
| `empty` | `#e8e8e8` (gris claro) | 1 | `pointer` |
| `future` | `#f5f5f5` (gris muy claro) | 0.35 | `default` |

### Divisor inferior

`borderTop: 1px solid #e5e7eb`, márgenes negativos horizontales (`marginLeft: -20`, `marginRight: -20`). `marginTop: 16`, `paddingTop: 14`.

### Leyenda inferior

Fila horizontal centrada (`justifyContent: center`, `gap: 16`):

| Color cuadrado | Texto |
|---|---|
| `#52c41a` | En tiempo real |
| `#b37feb` | Histórico recuperado |
| `#e8e8e8` | Sin información |

- Cada item: cuadrado `10x10px` (`borderRadius: 2`) + texto (14px, color `#667085`).
- No incluye "Futuro" en la leyenda.


## Popover de celda (ConnectivityPopoverContent)

Se muestra al hacer hover sobre cualquier celda (trigger: `hover`, placement: `top`, con flecha).

### Estilos del overlay

```
padding: 12px 16px
borderRadius: 10
boxShadow: 0 6px 24px rgba(0,0,0,0.12)
```

### Ancho del contenido

**240px**, `fontFamily: 'Source Sans 3', sans-serif`, color base `#344054`.

### Contenido — Todos los estados

**1. Indicador de estado (header):**
- Fila centrada con cuadrado de color (`10x10px`, `borderRadius: 2`) + etiqueta del estado.
- Tipografía: 13px, `fontWeight: 400`, color `#1f2937`, `lineHeight: 1.5`.
- `marginBottom: 4`.

| Estado | Cuadrado | Etiqueta |
|---|---|---|
| `realtime` | `#52c41a` | "En tiempo real" |
| `historical` | `#b37feb` | "Histórico recuperado" |
| `empty` | `#e8e8e8` | "Sin información" |
| `future` | `#f5f5f5` | "Aún no disponible" |

**2. Rango horario:**
- Bloque centrado con fondo `#f9fafb`, `borderRadius: 6`, padding `6px 8px`.
- Icono `Clock` de Lucide (18px, color `#8c8c8c`) + texto del rango.
- Formato: `{HH:MM} – {HH:MM}` (ej: "14:00 – 14:30").
- Tipografía: 20px, `fontWeight: 700`, color `#1f2937`, `lineHeight: 1.5`.
- `marginBottom: 4`.

**3. Fecha completa:**
- Texto centrado, 13px, color `#667085`, `lineHeight: 1.5`, `marginBottom: 6`.
- Formato: `toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })`.
  - Ejemplo: "3 de abril de 2026".

### Contenido — Solo estados con datos (`realtime`, `historical`)

**4. Divisor:**
- `borderTop: 1px solid #f0f0f0`, `marginTop: 4`, `marginBottom: 6`.

**5. Grid de latencia:**
- `display: grid`, `gridTemplateColumns: 1fr 1fr`, `gap: 6`.
- Dos bloques con fondo `#f9fafb`, `borderRadius: 6`, padding `4px 8px`, `whiteSpace: nowrap`:

| Bloque | Formato |
|---|---|
| Izquierdo | `Lat. mín.: {valor}` |
| Derecho | `Lat. máx.: {valor}` |

- Etiqueta ("Lat. mín.:" / "Lat. máx.:"): color `#8c8c8c`, `marginRight: 4`.
- Valor: `<strong>`, color heredado (`#344054`).

**6. Nota para histórico (solo estado `historical`):**
- "Nota: la información fue recibida posteriormente".
- `marginTop: 4`, color `#b37feb`, `fontStyle: italic`, 12px.

### Contenido — Estados sin datos (`empty`, `future`)

- **No se muestra** divisor, grid de latencia, ni nota.
- El popover termina después de la fecha completa.


## Formato de latencia (`fmtLatency`)

Convierte milisegundos a formato legible:

| Rango | Formato | Ejemplo |
|---|---|---|
| < 60 segundos | `{N} s` | "45 s" |
| 1-59 minutos | `{N} m` | "12 m" |
| ≥ 60 minutos, sin residuo | `{N} h` | "2 h" |
| ≥ 60 minutos, con residuo | `{N} h {M} m` | "1 h 23 m" |

### Cálculo de latencias (`computeLatencies`)

- `delayFirst` = |firstServerTimestamp - firstDeviceTimestamp|
- `delayLast` = |lastServerTimestamp - lastDeviceTimestamp| (si existe; sino, usa `delayFirst`)
- `latency` (mín.) = `min(delayFirst, delayLast)`
- `maxLatency` (máx.) = `max(delayFirst, delayLast)`
- Retorna `null` si no hay timestamps de dispositivo/servidor.


## Modelo de datos

### ConnectivityCell

```typescript
interface ConnectivityCell {
  date: string;               // "29 mar" — etiqueta corta del día
  fullDate: string;            // "29 de marzo de 2026" — fecha completa para el popover
  slotStart: string;           // "14:00" — inicio del intervalo
  slotEnd: string;             // "14:30" — fin del intervalo
  state: 'realtime' | 'historical' | 'empty' | 'future';
  eventsCount: number;         // Número de eventos en el slot
  messagesCount: number;       // Número de mensajes en el slot
  firstDeviceTimestamp?: string;   // ISO — primer timestamp del dispositivo
  lastDeviceTimestamp?: string;    // ISO — último timestamp del dispositivo
  firstServerTimestamp?: string;   // ISO — primer timestamp del servidor
  lastServerTimestamp?: string;    // ISO — último timestamp del servidor
}
```

### Generación de datos (prototipo)

En el prototipo actual, los datos se generan con `generateConnectivityData(numDays)`:

- Usa un generador pseudo-aleatorio determinista basado en `seed(day, slot)`.
- Distribución de estados: ~72% realtime, ~10% historical, ~18% empty.
- El día actual marca como `future` todos los slots posteriores al slot actual.
- Slot actual = `currentHour × 2 + (minutes ≥ 30 ? 1 : 0)`.
- Los timestamps se generan con offsets aleatorios dentro del rango del slot.
- Los datos se memorizan con `useMemo` (no cambian entre renders).

En producción, estos datos vendrán del backend vía API.


## Constantes y tokens de diseño

### Colores de celdas

| Token | Valor | Uso |
|---|---|---|
| `CELL_COLORS.realtime` | `#52c41a` | Celda en tiempo real |
| `CELL_COLORS.historical` | `#b37feb` | Celda histórica |
| `CELL_COLORS.empty` | `#e8e8e8` | Celda sin datos |
| `CELL_COLORS.future` | `#f5f5f5` | Celda futura |

### Dimensiones

| Constante | Valor | Descripción |
|---|---|---|
| `CELL_GAP` | 2px | Separación entre celdas |
| `DAY_LABEL_W` | 52px | Ancho de la etiqueta del día (eje Y) |
| `NUM_DAYS` | 10 | Días visibles en el heatmap |
| `cellSize` | 8–18px (dinámico) | Tamaño de cada celda (calculado con ResizeObserver) |
| Modal width | 880px | Ancho del modal de consola |
| Left panel | 200px | Ancho del panel de navegación |
| Heatmap padding | 20px | Padding interno de la card del heatmap |

### Tipografía

| Contexto | Tamaño | Peso | Color |
|---|---|---|---|
| Título del heatmap | 14px | 600 | `#1f2937` |
| Porcentajes (stats) | 14px | 600 | `#1f2937` |
| Etiquetas de hora | 12px | 400 | `#8c8c8c` |
| Etiquetas de día | 12px | 500 | `#667085` |
| Leyenda | 14px | 400 | `#667085` |
| Popover estado | 13px | 400 | `#1f2937` |
| Popover rango horario | 20px | 700 | `#1f2937` |
| Popover fecha | 13px | 400 | `#667085` |
| Popover latencia label | — | 400 | `#8c8c8c` |
| Nota inferior | 14px | 400 | `#667085` |


## Props del componente principal

### DeviceConsoleModal

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `open` | `boolean` | — | Controla la visibilidad del modal |
| `onClose` | `() => void` | — | Callback al cerrar el modal |
| `unitName` | `string` | — | Nombre de la unidad |
| `unitLabel` | `string?` | — | Label alternativo para mostrar |
| `deviceId` | `string?` | — | ID del dispositivo (fallback: '860896050410562') |
| `defaultTab` | `'activity' \| 'commands' \| 'connectivity'` | `'activity'` | Tab activo al abrir |


## data-testid relevantes

| Elemento | data-testid |
|---|---|
| Modal de consola | `modal-device-console` |
| Tab Comandos | `tab-commands` |
| Tab Actividad | `tab-activity` |
| Tab Conectividad | `tab-connectivity` |
| Contenedor del heatmap | `connectivity-heatmap` |
| Celda individual | `cell-{dayIdx}-{slotIdx}` |
| Link ID dispositivo | `link-device-id` |


## Edge cases

1. **Día actual con slots futuros**: Los slots posteriores a la hora actual se marcan como `future` (opacidad 0.35, cursor default). No muestran datos de latencia en el popover.

2. **Celda vacía (`empty`)**: El popover muestra estado, rango y fecha, pero **no** muestra divisor ni sección de latencia.

3. **Celda futura**: El popover muestra "Aún no disponible" como etiqueta de estado. No muestra sección de datos.

4. **Responsive del heatmap**: El tamaño de las celdas se recalcula dinámicamente con `ResizeObserver`. Rango: 8px mínimo, 18px máximo. Si el contenedor es muy estrecho, se activa scroll horizontal.

5. **Popover con latencia cero**: Si ambos timestamps son iguales, se muestra "0 s" tanto en mínima como en máxima.

6. **Datos memorizados**: Los datos del heatmap se generan una vez al montar el componente y no cambian entre renders (prototipo).

7. **Tab por defecto**: El modal resetea al tab `defaultTab` cada vez que se abre (`useEffect` dependiente de `open`).

8. **Divisores con márgenes negativos**: Los divisores horizontales del heatmap usan `marginLeft: -20` y `marginRight: -20` para extenderse al ancho completo de la card, compensando el padding de 20px.


## Dependencias (frontend)

| Librería | Uso |
|---|---|
| `antd` | Modal, Button, Select, Dropdown, Tooltip, Empty, Popover, ConfigProvider |
| `lucide-react` | Iconos: Monitor, Send, Crosshair, SlidersHorizontal, Wifi, Clock |
| `@ant-design/icons` | CloseOutlined, InfoCircleOutlined, ReloadOutlined, DownOutlined, ClockCircleOutlined |
| `react` | useState, useMemo, useEffect, useRef, useCallback |


## Alcance V1

- Heatmap de conectividad con 10 días × 48 slots (30 min cada uno)
- 4 estados visuales: tiempo real, histórico, sin datos, futuro
- Popover interactivo con latencia mínima y máxima
- Estadísticas de porcentaje por categoría con tooltip
- Leyenda de colores
- Cálculo dinámico de tamaño de celdas (responsive)
- Datos mock generados localmente (sin API backend)
- Integrado como tab en la Consola de Dispositivo existente
