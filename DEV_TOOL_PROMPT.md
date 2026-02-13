# Dev Mode Inspector — Prompt para Figma Make / Replit

## Objetivo
Crear un componente React llamado `DevModeInspector` que funcione como una herramienta de inspección de UI superpuesta sobre cualquier aplicación web. Permite inspeccionar elementos del DOM, ver estilos computados, modelo de caja (box model), crear notas ancladas a elementos, colocar guías visuales, y exportar/importar notas en JSON. Está diseñado para revisión de prototipos por equipos de diseño y QA.

---

## Dependencias Requeridas
- **React** (con hooks: useState, useEffect, useMemo, useRef)
- **react-router-dom** (useLocation para filtrar notas por ruta)
- **Ant Design (antd)**: FloatButton, Modal, Tabs, Typography, Button, Descriptions, Tag, Space, message, Card, Input, Tooltip, Popover, ConfigProvider, theme, Switch, Badge, Row, Col, Segmented, Spin
- **Ant Design Icons**: CopyOutlined, BugOutlined, CloseOutlined, PushpinOutlined, PushpinFilled, DeleteOutlined, ShrinkOutlined, FileTextOutlined, SearchOutlined, CheckOutlined, SyncOutlined, CodeOutlined, DownloadOutlined, UploadOutlined, MoreOutlined, ColumnHeightOutlined, DashOutlined, ClearOutlined, CheckCircleOutlined, CloseCircleOutlined, InfoCircleOutlined
- **lucide-react**: MousePointer2, Code2, Ruler
- **dayjs** para formateo de fechas

---

## Tema Visual (Dark Theme)

Todo el componente usa un tema oscuro personalizado de Ant Design:

```typescript
const darkThemeConfig = {
    token: { 
        colorPrimary: '#ffffff', 
        colorBgBase: '#0B0B0B', 
        colorTextBase: '#ffffff', 
        colorText: '#ffffff',
        colorBorder: '#2A2A2A', 
        colorBgContainer: '#111111', 
        colorBgElevated: '#111111' 
    },
    algorithm: theme.darkAlgorithm,
    components: {
        Modal: { contentBg: '#0B0B0B', headerBg: '#0B0B0B', footerBg: '#0B0B0B', titleFontSize: 16, titleColor: '#ffffff' },
        Button: { defaultBorderColor: '#2A2A2A', defaultBg: 'transparent', defaultColor: '#ffffff' },
        Input: { colorBgContainer: '#111111', colorBorder: '#2A2A2A', colorTextPlaceholder: '#555555' },
        Tabs: { itemColor: '#A0A0A0', itemSelectedColor: '#ffffff', itemHoverColor: '#ffffff', inkBarColor: '#ffffff' },
        Switch: { colorPrimary: '#fa8c16', colorPrimaryHover: '#ff9c6e' },
        Card: { colorBgContainer: '#111111', colorBorderSecondary: '#2A2A2A' },
        Segmented: { itemSelectedBg: '#fa8c16', itemSelectedColor: '#fff', trackBg: '#111', itemColor: '#888' },
        Message: { contentBg: '#000000', colorText: '#ffffff', borderRadius: 8 }
    }
};
```

### Paleta de Colores Exacta

| Uso | Color |
|---|---|
| Fondo principal | `#0B0B0B` |
| Fondo contenedores/cards | `#111111` |
| Fondo cards internas | `#1a1a1a` |
| Bordes principales | `#2A2A2A` |
| Bordes secundarios | `#333` / `#222` |
| Texto principal | `#ffffff` |
| Texto secundario | `#A0A0A0` / `#888` / `#aaa` |
| Texto terciario/disabled | `#555` / `#666` |
| Texto muy sutil | `#444` |
| Acento principal (naranja) | `#fa8c16` |
| Acento naranja hover | `#ff9c6e` |
| Propiedades CSS (tabla) | `#fa8c16` (naranja) |
| Valores CSS (tabla) | `#ccc` |
| Error/Danger | `#ff4d4f` |
| Éxito | `#52c41a` |
| Tag "purple" | Ant Design purple tag |
| Hover overlay - Margin | `rgba(245, 124, 0, 0.2)` borde `#f57c00` |
| Hover overlay - Border | `rgba(150, 150, 150, 0.4)` |
| Hover overlay - Padding | `rgba(76, 175, 80, 0.3)` |
| Hover overlay - Content | `rgba(33, 150, 243, 0.3)` |
| Guías | `#ff4d4f` (rojo) |
| Nota minimizada (círculo) | `#fa8c16` fondo, borde blanco |
| Toggle fondo | `#111` |
| Toggle thumb | `#fff` |

---

## Interfaces / Tipos de Datos

```typescript
interface GuideLine {
  id: string;
  type: 'horizontal' | 'vertical';
  position: number; // px desde el borde del viewport
}

interface BoxModel {
  margin: { top: number; right: number; bottom: number; left: number };
  padding: { top: number; right: number; bottom: number; left: number };
  border: { top: number; right: number; bottom: number; left: number };
  content: { width: number; height: number };
}

type Snapshot = Record<string, string>; // clave CSS → valor

interface InspectData {
  name: string | null;         // data-dev-name del elemento
  id: string | null;           // id HTML
  file: string | null;         // data-dev-file
  tagName: string;             // ej: "div", "button"
  classes: string[];           // lista de clases CSS
  rect: DOMRect;               // posición y tamaño
  boxModel: BoxModel;
  styles: Snapshot;             // todos los estilos computados
  raw: any;                    // dataset y attributes
  nodeRefId: string;           // data-dev-id generado
  attributes: Record<string, string>;
}

interface DevNote {
  id: string;
  targetSelector?: string;     // ej: "button#submit"
  devName?: string;            // nombre legible del elemento
  nodeRefId?: string;          // data-dev-id para re-anclaje
  text: string;                // contenido de la nota
  author: string;              // nombre del autor
  timestamp: number;           // Date.now()
  pinned: boolean;             // siempre true al crear
  minimized: boolean;          // true = círculo naranja, false = card expandida
  position: { x: number; y: number };
  positionMode?: 'fixed' | 'absolute';
  relativePosition?: { x: number; y: number }; // offset relativo al elemento
  path?: string;               // pathname donde se creó (filtra por ruta)
}
```

---

## Categorías de Propiedades CSS

Las propiedades se agrupan en 6 categorías filtrables:

```typescript
const RELEVANT_PROPS_BY_CATEGORY: Record<string, string[]> = {
  Layout: ['display', 'position', 'top', 'right', 'bottom', 'left', 'z-index', 'overflow', 'overflow-x', 'overflow-y', 'flex', 'flex-direction', 'flex-wrap', 'flex-grow', 'flex-shrink', 'flex-basis', 'align-items', 'justify-content', 'align-self', 'justify-self', 'grid-template-columns', 'grid-template-rows', 'gap', 'row-gap', 'column-gap'],
  Spacing: ['margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height', 'box-sizing'],
  Typography: ['font-family', 'font-size', 'font-weight', 'line-height', 'text-align', 'color', 'text-transform', 'text-decoration', 'letter-spacing', 'white-space', 'word-break'],
  Colors: ['color', 'background-color', 'background', 'background-image', 'background-size', 'background-position', 'opacity'],
  Borders: ['border', 'border-width', 'border-style', 'border-color', 'border-radius', 'border-top', 'border-right', 'border-bottom', 'border-left', 'box-shadow', 'outline'],
  Effects: ['transform', 'transition', 'animation', 'cursor', 'pointer-events', 'filter', 'backdrop-filter', 'clip-path', 'mask']
};
```

---

## Componentes y Funcionalidad

### 1. Toggle Switch (Activar/Desactivar)

**Posición**: Fijo en esquina inferior derecha (`bottom: 24px, right: 24px`)

**Diseño**: Cápsula pill con 2 íconos:
- **Izquierda**: `MousePointer2` de lucide-react (modo navegación normal)
- **Derecha**: `Code2` de lucide-react (modo inspector)
- **Thumb**: Círculo blanco de 44×44px que se desplaza con animación `cubic-bezier(0.4, 0.0, 0.2, 1)` 300ms
- **Contenedor**: 104×52px, fondo `#111`, borde `rgba(255,255,255,0.2)`, borderRadius `9999`, boxShadow `0 4px 20px rgba(0,0,0,0.3)`
- **Ícono activo**: color `#000` (sobre el thumb blanco)
- **Ícono inactivo**: color `#666`

**Al activar**: Aparece un botón circular de herramientas (⋯) a la izquierda del toggle con animación de escala.

### 2. Botón de Herramientas (⋯)

**Diseño**: Círculo de 52×52px, fondo `#111`, borde `rgba(255,255,255,0.2)`, ícono `MoreOutlined` de 24px color blanco.

**Popover "Herramientas"** (trigger: click, placement: topRight):
Contiene dos secciones separadas por bordes `#333`:

#### Sección "Guías":
- Botón Guía Horizontal (`DashOutlined`)
- Botón Guía Vertical (`ColumnHeightOutlined`)
- Botón Borrar Guías (`ClearOutlined`, danger)
- Al activar guía: toast con mensaje y clic en cualquier lugar crea la guía
- Escape para salir del modo guía

#### Sección "Notas":
- Importar (`UploadOutlined`) — abre file picker para JSON
- Exportar (`DownloadOutlined`) — descarga JSON con nombre `prototipo_notas_YYYY-MM-DD_HHmm.json`
- Borrar Todo (`DeleteOutlined`, danger) — confirma con `window.confirm`
- Contador: `X notas guardadas` en texto `#666`, fontSize 10px

### 3. Hover Overlay (al pasar el mouse)

Cuando el inspector está activo, al mover el mouse sobre cualquier elemento se muestra:

**4 capas superpuestas**:
1. **Margin** (naranja): `rgba(245, 124, 0, 0.2)` con borde dashed `#f57c00`
2. **Border** (gris): borde sólido `rgba(150, 150, 150, 0.4)` con anchos reales del elemento
3. **Padding** (verde): bordes `rgba(76, 175, 80, 0.3)` con anchos reales
4. **Content** (azul): fondo `rgba(33, 150, 243, 0.3)`

**Tooltip flotante** encima del elemento:
- Fondo `#1f1f1f`, borde `#333`, borderRadius 4, fontSize 11, fontFamily monospace
- Muestra: `tagName` (gris #999) + `ancho × alto` (blanco bold) + Margin (naranja #f57c00) + Padding (verde #81c784)
- Se posiciona arriba del elemento, o abajo si no hay espacio

### 4. Quick Look (Estilos Rápidos)

Aparece automáticamente después de 2 segundos de hover sobre un elemento (solo si no hay modal abierto).

**Popover** con título "Estilos Rápidos", ancho 250px, fondo `#111`:
- Font family
- Font size + weight
- Color con swatch de 12×12px
- Background con swatch de 12×12px

### 5. Inspector Modal (click izquierdo)

**Modal** de 750px de ancho, centrado, con backdrop blur 2px.

**Título**: Ícono `BugOutlined` + "Inspector" + Tag con `data-dev-name` o `tagName#id`
**Botones en título**: Copiar Selector (`SearchOutlined`), Copiar JSON (`FileTextOutlined`)

**4 tabs**:

#### Tab "Resumen":
Grid 2 columnas con 4 cards:

1. **Identidad** (fondo `#1a1a1a`, borde `#333`):
   - Dev Name (o "—" en `#555`)
   - Tag como `Tag color="purple"`
   - ID en `#fa8c16` (copyable)
   - Clases como tags con fondo `#222`, color `#ccc`

2. **Dimensiones y Posición**:
   - Size: `ancho × alto px`
   - Display
   - Position
   - Z-Index (solo si no es "auto", en `#fa8c16`)

3. **Tipografía**:
   - Font family (primer valor, fontSize 16)
   - Size | Weight | Line-height separados por `|` color `#444`
   - Color con swatch de 16×16px, borderRadius 4

4. **Estilos Visuales**:
   - Background con swatch + valor (o "Transparent")
   - Border Radius
   - Box Shadow (si no es "none")

#### Tab "Box Model":
Visualización anidada de 400×260px centrada:
- **Margin**: fondo `rgba(245, 124, 0, 0.1)`, borde `#f57c00`, label "margin"
- **Border**: fondo `rgba(158, 158, 158, 0.1)`, borde `#9e9e9e`
- **Padding**: fondo `rgba(76, 175, 80, 0.1)`, borde `#4caf50`
- **Content**: fondo `rgba(33, 150, 243, 0.2)`, borde `#2196f3`, muestra `ancho × alto`
- Cada capa muestra valores en sus 4 lados (top/right/bottom/left)
- Debajo: Tags para gap, flex, grid si aplican

#### Tab "Estilos Computados":
- Barra de búsqueda con `SearchOutlined`, fondo `#111`, borde `#333`
- Switch "Solo relevantes" (filtra propiedades no-default)
- Tags filtrables por categoría: Todos, Layout, Spacing, Typography, Colors, Borders, Effects
- Tags con borde `#333`, checkable
- Tabla de propiedades: 
  - Clave en `#fa8c16` (40% ancho)
  - Valor en `#ccc` con botón copiar
  - Swatch de color si la propiedad contiene "color" o "background"
  - Bordes de fila `#222`
  - Altura fija 400px con scroll

**Filtrado de "Solo relevantes"**: Excluye valores `none`, `auto`, `normal`, `0px`, `rgba(0, 0, 0, 0)`, `static`, y propiedades que empiezan con `-webkit`

#### Tab "JSON":
TextArea de solo lectura con el JSON completo del `InspectData`, fondo `#111`, color `#ccc`, fontFamily monospace, fontSize 11, 15 rows.

### 6. Sistema de Notas (click derecho)

**Creación**: Click derecho en cualquier elemento abre un modal "Nueva Nota":
- Input "Tu nombre (ej. Carlos, QA)..." — se guarda en localStorage como último autor
- TextArea "Escribe tu observación aquí..." — 4 rows, autoFocus
- Indicador: `📌 Anclado a {tagName}`
- Botón OK: fondo `#fa8c16`, color blanco, sin borde
- Botón Cancel: fondo transparente, borde `#333`, color blanco

**Nota minimizada** (estado por defecto al crear):
- Círculo de 44×44px, fondo `#fa8c16`, borde 2px blanco
- Ícono `FileTextOutlined` de 20px blanco
- boxShadow `0 4px 12px rgba(0,0,0,0.3)`
- transform `translate(-50%, -50%)` para centrar en punto de clic
- **Popover al hover**: Muestra autor (bold), hora (10px), texto (2 líneas ellipsis), botones Editar y Eliminar

**Nota expandida** (al hacer clic en el círculo):
- Card de 280px ancho, fondo `#111`, borde `#333`
- Header: ícono `PushpinFilled` naranja + nombre del autor (bold 13px) + fecha (10px `#666`)
- Botones header: Eliminar (danger) + Cerrar (minimizar)
- Body: texto pre-wrap, fontSize 13, color `#ddd`
- Footer: "Ref: {devName}" en fontSize 10, color `#444`, borde top `#222`
- boxShadow `0 8px 24px rgba(0,0,0,0.4)`

**Posicionamiento de notas**:
- Las notas se posicionan relativas al elemento DOM usando `data-dev-id`
- Se recalculan en scroll/resize usando `getBoundingClientRect()` + offset relativo
- Intervalo de 500ms para recalcular posiciones ante cambios de layout
- Para elementos `fixed/sticky`: posición fixed
- Para otros: posición absolute (pageX/pageY)

**Persistencia**: 
- Notas se guardan en `localStorage` key `dev_mode_notes`
- Último autor en `localStorage` key `dev_mode_last_author`
- Se filtran por `location.pathname` — solo se muestran notas de la ruta actual

**Exportar**: JSON con nombre `prototipo_notas_YYYY-MM-DD_HHmm.json`
**Importar**: Merge sin duplicados por ID

### 7. Guías (Reglas)

**Activación**: Desde el popover de herramientas
**Tipos**: Horizontal (línea a lo ancho) y Vertical (línea a lo alto)

**Diseño de guía**:
- Línea de 1px, color `#ff4d4f` (rojo)
- zIndex `2147483640`
- Etiqueta con posición en px: fondo `#ff4d4f`, color blanco, fontSize 10, padding `2px 6px`, borderRadius 4
- Cursor: `row-resize` para horizontal, `col-resize` para vertical
- Draggable para reposicionar

**Preview**: Línea dashed `#ff4d4f` que sigue el cursor antes de colocar

**Escape**: Desactiva el modo guía

### 8. Toasts Personalizados

Sistema de notificaciones con estilo propio:
- Fondo negro (`Message.contentBg: #000000`), texto blanco
- Ancho mínimo 240px
- Íconos según tipo:
  - success: `CheckCircleOutlined` verde `#52c41a`
  - error: `CloseCircleOutlined` rojo `#ff4d4f`
  - guide: `Ruler` de lucide, naranja `#fa8c16`
  - info: `InfoCircleOutlined` naranja `#fa8c16`
- Botón cerrar: `CloseOutlined` azul `#1890ff`
- Duración: 5s para guías, 3s para otros
- marginTop: 60px

---

## Z-Index Stack

| Elemento | Z-Index |
|---|---|
| Contenedor principal | `2147483647` (máximo) |
| Toggle + botón herramientas | `2147483647` |
| Guías | `2147483640` |
| Preview guía | `2147483645` |
| Inspector Modal | `100002` |
| Note Modal | `100002` |
| Notas persistentes | `100000` |
| Quick Look | `100001` |
| Hover overlay content | `99983` |
| Hover overlay padding | `99982` |
| Hover overlay border | `99981` |
| Hover overlay margin | `99980` |
| Tooltip hover | `100000` |

---

## Lógica de Interacción

### pointerEvents
- Contenedor principal: `pointerEvents: 'none'` (deja pasar clics)
- Toggle, botones, notas: `pointerEvents: 'auto'`
- Overlays de hover: `pointerEvents: 'none'`
- Modal backdrop: `pointerEvents: 'auto'` (bloquea)

### Event Listeners (capture phase = true)
Cuando está activo:
- `pointermove`: Captura hover, normaliza SVGs/paths a su botón padre
- `pointerdown` (button 0): Abre Inspector Modal
- `contextmenu`: Previene menú del navegador, abre modal de nota
- `mousedown` + `click`: Bloquea interacción normal del app

### Elementos ignorados
Todo lo que tenga `[data-dev-ignore="true"]`, `.ant-tooltip`, `.ant-popover`, `.ant-modal` se ignora para no inspeccionar el propio DevTool.

### Normalización de elementos
Si el target es `path` o `svg`, se busca el padre más cercano que sea `button`, `a`, `[role="button"]`, `.ant-btn`, `.ant-menu-item`, o `[data-dev-name]`.

### Detección de posición fija
Función recursiva `isFixed` que recorre padres hasta `document.body` buscando `position: fixed` o `sticky`.

---

## Data Attributes

El componente usa y genera estos atributos:
- `data-dev-ignore="true"` — Excluye elemento de la inspección
- `data-dev-id` — ID único generado automáticamente (`dev-XXXXXXXXX`)
- `data-dev-name` — Nombre descriptivo puesto manualmente en componentes del app
- `data-dev-file` — Archivo fuente del componente
- `data-guide-id` — ID de guía para detectar clics en guías existentes

---

## Montaje en la App

```tsx
import { DevModeInspector } from './components/dev/DevModeInspector';

function App() {
  return (
    <>
      {/* ... tu app ... */}
      <DevModeInspector />
    </>
  );
}
```

El componente se monta una sola vez a nivel raíz. No requiere props. Todo el estado es interno con hooks.

---

## Persistencia (localStorage)

| Key | Contenido |
|---|---|
| `dev_mode_notes` | JSON array de DevNote[] |
| `dev_mode_last_author` | String con último nombre usado |

---

## Resumen de Fuentes e Íconos

### Fuente del tooltip hover
`fontFamily: 'monospace'`, `fontSize: 11`

### Fuente del JSON tab
`fontFamily: 'monospace'`, `fontSize: 11`

### Fuente de tabla de estilos
`fontSize: 12`

### Íconos principales
- Toggle ON: `Code2` (lucide) — 20px, strokeWidth 2.5
- Toggle OFF: `MousePointer2` (lucide) — 20px, strokeWidth 2.5
- Inspector title: `BugOutlined`
- Nota minimizada: `FileTextOutlined` — 20px
- Nota anclada: `PushpinFilled` — naranja
- Herramientas: `MoreOutlined` — 24px
- Guía horizontal: `DashOutlined`
- Guía vertical: `ColumnHeightOutlined`
- Borrar: `DeleteOutlined` / `ClearOutlined`
- Copiar: `CopyOutlined`
- Buscar: `SearchOutlined`
- Exportar: `DownloadOutlined`
- Importar: `UploadOutlined`
- Cerrar: `CloseOutlined`
- Guía toast: `Ruler` (lucide) — 16px
