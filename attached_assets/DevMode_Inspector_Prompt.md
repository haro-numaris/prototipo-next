# Dev Mode Inspector — Especificación Completa para Replicación

## Objetivo

Implementar un **inspector de desarrollo visual** integrado en la aplicación React. Es una herramienta floating que permite a diseñadores y desarrolladores inspeccionar cualquier elemento de la UI, ver sus estilos computados, editar estilos en vivo, colocar notas de feedback ancladas a elementos, y usar guías visuales de alineación. Todo sin salir del navegador.

---

## 1. Arquitectura

### Archivo único
- `client/src/components/dev/DevModeInspector.tsx` (~1970 líneas)
- Componente exportado: `export const DevModeInspector: React.FC`

### Montaje
- Se monta **una sola vez** en el componente raíz de la app (App.tsx), **fuera** de las rutas
- Ejemplo: `<DevModeInspector />` al final del JSX del router

### Dependencias
```
react, react-router-dom (useLocation)
antd (v5+): FloatButton, Modal, Tabs, Typography, Button, Descriptions, Tag, Space, Card, Input, Tooltip, Popover, ConfigProvider, theme, Switch, Badge, Row, Col, Segmented, Spin, message, Checkbox, Radio
@ant-design/icons: CopyOutlined, BugOutlined, CloseOutlined, PushpinOutlined, PushpinFilled, DeleteOutlined, ShrinkOutlined, FileTextOutlined, SearchOutlined, CheckOutlined, SyncOutlined, CodeOutlined, DownloadOutlined, UploadOutlined, MoreOutlined, ColumnHeightOutlined, DashOutlined, ClearOutlined, CheckCircleOutlined, CloseCircleOutlined, InfoCircleOutlined
lucide-react: MousePointer2, Code2, Ruler
dayjs
```

---

## 2. Toggle Switch (Activación/Desactivación)

### Diseño Visual
- **Posición**: `fixed`, bottom: 24px, right: 24px, z-index: 2147483647 (máximo)
- **Forma**: Pill/capsule (borderRadius: 9999), ancho 104px, alto 52px
- **Fondo**: `#111` con border `1px solid rgba(255,255,255,0.2)`, sombra `0 4px 20px rgba(0,0,0,0.3)`
- **Thumb**: Círculo blanco de 44×44px, borderRadius: 50%, se desplaza con `transform: translateX(50px)` cuando activo
- **Transición del thumb**: `0.3s cubic-bezier(0.4, 0.0, 0.2, 1)`
- **Iconos**: 
  - Izquierdo (modo normal): `MousePointer2` de lucide-react, size=20, strokeWidth=2.5
  - Derecho (modo dev): `Code2` de lucide-react, size=20, strokeWidth=2.5
  - El icono bajo el thumb se pone negro (#000), el otro queda gris (#666)

### Botón de herramientas
- Círculo de 52×52px, fondo `#111`, border `1px solid rgba(255,255,255,0.2)`
- Icono: `MoreOutlined` (tres puntos), fontSize: 24
- Solo visible cuando Dev Mode está activo (animación: width 0→52, opacity 0→1, scale 0.5→1, transición 0.3s)
- Click abre Popover con herramientas de Guías y Notas

---

## 3. Tema Visual (Dark Theme)

Todo el inspector usa un tema oscuro personalizado de Ant Design:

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

### Color de acento
- **Naranja principal**: `#fa8c16` (usado en badges, cambios, indicadores, botones primarios)
- **Verde para cambios aplicados**: `#52c41a`
- **Rojo para guías y peligro**: `#ff4d4f`

---

## 4. Hover Overlay (Box Model Visual)

Cuando Dev Mode está activo y el mouse pasa sobre cualquier elemento:

### Capas del overlay
1. **Margin** (naranja): `rgba(245, 124, 0, 0.2)` con borde `1px dashed #f57c00`
2. **Border** (gris): `rgba(150, 150, 150, 0.4)` (solid, usando el ancho real del border)
3. **Padding** (verde): `rgba(76, 175, 80, 0.3)` (solid)
4. **Content** (azul): `rgba(33, 150, 243, 0.3)` (solid fill)

### Tooltip flotante
- Posición: encima del elemento (o debajo si no hay espacio)
- Fondo: `#1f1f1f`, border: `1px solid #333`, borderRadius: 4px
- Contenido: `tagName WxH` + M:valor (naranja) + P:valor (verde) si existen
- Font: monospace, 11px
- Sombra: `0 2px 8px rgba(0,0,0,0.4)`

### Reglas de exclusión
- No se activa sobre elementos con `data-dev-ignore="true"`
- No se activa sobre `.ant-tooltip`, `.ant-popover`, `.ant-modal.dev-mode-modal`
- Se desactiva cuando hay un modal del inspector abierto
- Se desactiva cuando se mantiene Cmd/Ctrl (permite navegación normal)

---

## 5. Quick Look (Estilos Rápidos)

- Se muestra al mantener el cursor 2 segundos sobre un elemento (sin hacer click)
- Popover con tema oscuro, placement: `rightTop`
- Contenido: Font family, Size (weight), Color con swatch, Background con swatch
- Se oculta si hay cualquier modal abierto o si guideMode está activo

---

## 6. Inspección (Click izquierdo)

Al hacer click izquierdo sobre un elemento (con Dev Mode activo):

### Datos capturados (`InspectData`)
```typescript
interface InspectData {
  name: string | null;        // data-dev-name attribute
  id: string | null;          // element ID
  file: string | null;        // data-dev-file attribute
  tagName: string;            // lowercase tag
  classes: string[];          // class list
  rect: DOMRect;              // bounding rect
  boxModel: BoxModel;         // margin/padding/border/content parsed
  styles: Snapshot;           // ALL computed styles snapshot
  raw: any;                   // dataset + attributes
  nodeRefId: string;          // auto-generated data-dev-id
  attributes: Record<string, string>;
}
```

### Normalización de target
- Si el click cae en `<path>` o `<svg>`, busca el ancestro más cercano: `button, a, [role="button"], .ant-btn, .ant-menu-item, [data-dev-name]`
- Cada elemento inspeccionado recibe un `data-dev-id` único (generado con `Math.random().toString(36)`)

### Modal del Inspector
- Título: Icono `BugOutlined` + "Inspector" + tag del componente (con data-dev-name si existe)
- Width: 750px, centered, maskClosable
- Mask con backdrop-filter: `blur(2px)`
- z-index: 100002

### Tabs del modal

#### Tab 1: "Resumen"
Grid de 2 columnas con 4 cards:
1. **Identidad**: Dev Name, Tag (purple tag), ID (copyable, naranja), Clases (tags grises)
2. **Dimensiones y Posición**: Size (WxH), Display, Position, Z-Index (si no es 'auto')
3. **Tipografía**: Font family (grande), Size | Weight | Line-height, Color con swatch
4. **Estilos Visuales**: Background con swatch, Border-radius, Box-shadow

#### Tab 2: "✏️ Editar" (Edit Styles)
- Grupos colapsables: Tipografía, Dimensiones, Espaciado, Fondo y Bordes, Layout
- Cada propiedad muestra: label (120px ancho fijo) + input de edición
- Tipos de input: text (con incremento Arrow Up/Down ±1, Shift±10), color (picker + text), select (dropdown)
- Cambios se aplican en vivo al DOM (inline styles)
- Badge naranja con conteo de cambios por grupo y total
- Botón "Revertir" para deshacer cambios del elemento
- **Panel de cambios acumulados** al fondo:
  - Muestra cambios de TODOS los elementos editados en la sesión
  - Cada entrada: selector del elemento + lista de `prop: original → nuevo`
  - Botón "Copiar todo" genera prompt de texto con todos los cambios
  - Botón "Limpiar todo" borra el registro

#### Tab 3: "Box Model"
- Visualización anidada de margin → border → padding → content
- Colores: margin=#f57c00, border=#9e9e9e, padding=#4caf50, content=#2196f3
- Cada capa muestra valores top/right/bottom/left en las posiciones correspondientes
- Centro muestra dimensiones del content (WxH)
- Tags adicionales: gap, flex, grid si aplican

#### Tab 4: "Estilos Computados"
- Input de búsqueda con icono SearchOutlined
- Toggle "Solo relevantes" (Switch) — filtra propiedades por defecto/irrelevantes
- Tags de categoría seleccionables: Todos, Layout, Spacing, Typography, Colors, Borders, Effects
- Tabla de propiedades: prop (naranja) | valor (con swatch si es color) + botón copiar
- Filtro de valores por defecto: oculta none, auto, normal, 0px, rgba(0,0,0,0), static, -webkit*

#### Tab 5: "JSON"
- TextArea readonly con JSON.stringify del InspectData completo
- Font monospace, fondo #111, color #ccc, fontSize 11

### Botones en header del modal
- Copiar Selector (SearchOutlined)
- Copiar JSON (FileTextOutlined)

---

## 7. Edit-Only Modal (Alt/Option + Click)

- Mantener Alt/Option cambia el cursor a `crosshair`
- Alt+Click abre un modal compacto solo con el tab de edición
- Width: 480px, **sin mask** (permite ver la UI detrás)
- **Draggable**: el título es draggable (cursor: grab, mousedown/mousemove handlers)
- Posición inicial: top 80px, right 24px
- Muestra un **marcador del elemento seleccionado**: borde naranja 2px + sombra naranja suave + label con tag y dimensiones arriba del elemento
- Incluye ChangesLogPanel al fondo

---

## 8. Notas (Right-Click → Context Menu)

### Creación
- Right-click en cualquier elemento abre un modal "Nueva Nota"
- Campos: Nombre/autor (input, persiste en localStorage como `dev_mode_last_author`), Texto (textarea, 4 rows)
- Indicador: "Anclado a [tagName]" con PushpinOutlined
- Botones: Guardar (naranja) y Cancelar (transparente con borde gris)
- La nota se crea con posición relativa al elemento clickeado

### Renderizado de notas (NoteRenderer)
- **Minimizada** (estado default): Círculo naranja de 44×44px, borderRadius: 50%, borde blanco 2px, icono FileTextOutlined
  - Hover muestra Popover con: autor, hora, texto (2 líneas max), botones Editar y Eliminar
  - Click expande la nota
- **Expandida**: Card oscuro de 280px ancho, con:
  - Header: PushpinFilled (naranja) + autor + fecha + botones Delete/Close
  - Body: texto completo (pre-wrap)
  - Footer: "Ref: devName" en gris

### Posicionamiento
- Las notas se anclan al elemento mediante `data-dev-id`
- Posición relativa al elemento (offsetX/Y desde top-left del elemento)
- Se recalcula en scroll/resize (listeners + interval cada 500ms)
- Si el elemento no está en el DOM, mantiene última posición conocida
- Las notas se filtran por `location.pathname` (solo se ven en la ruta donde se crearon)

### Persistencia
- Guardadas en localStorage como `dev_mode_notes` (JSON array)
- Se cargan al montar el componente

### Import/Export
- **Exportar**: Descarga JSON con nombre `prototipo_notas_YYYY-MM-DD_HHmm.json`
- **Importar**: Input file (.json), merge sin duplicados por ID
- **Borrar todo**: Confirmación con `window.confirm`

---

## 9. Guías Visuales (Guidelines)

### Activación
- Desde el menú de herramientas (Popover del botón MoreOutlined)
- Dos modos: Horizontal (DashOutlined) y Vertical (ColumnHeightOutlined)
- Toast al activar: "Horizontal/Vertical Guide Mode — Click anywhere to place"

### Comportamiento
- En guide mode, click en cualquier parte coloca una guía en esa posición
- **Guías**: líneas rojas (#ff4d4f) de ancho/alto completo (100vw / 100vh), 1px
- Label de posición en px (fondo rojo, texto blanco, 10px, borderRadius: 4)
- **Preview**: línea discontinua roja que sigue al cursor antes de colocar
- **Draggable**: las guías se pueden arrastrar para reposicionar (cursor: row-resize / col-resize)
- **Escape**: desactiva el guide mode
- **Borrar guías**: botón ClearOutlined en el menú

### Z-index de guías
- Guías: 2147483640
- Preview: 2147483645

---

## 10. Toasts Personalizados

```typescript
showToast(text: string, type: 'info' | 'success' | 'error' | 'guide', icon?: ReactNode)
```

- Fondo negro (#000), texto blanco, borderRadius: 8
- Iconos por tipo:
  - success: CheckCircleOutlined (verde)
  - error: CloseCircleOutlined (rojo)
  - guide: Ruler de lucide (naranja)
  - info: InfoCircleOutlined (naranja)
- Duración: 3s (5s para guide)
- Botón de cierre azul (#1890ff) a la derecha
- marginTop: 60px (evita obstruir header)

---

## 11. Interacción: Reglas de Bloqueo

Cuando Dev Mode está activo:
- **Todos los clicks** se interceptan en capture phase (preventDefault + stopPropagation)
- **Cmd/Ctrl + Click**: permite navegación normal (no se intercepta)
- **Right-click**: se intercepta para notas (preventDefault del context menu del navegador)
- **Elementos con `data-dev-ignore="true"`**: no se interceptan (permite interactuar con el propio inspector)
- Al desactivar Dev Mode: se limpian todos los listeners y estados

---

## 12. Propiedades CSS Relevantes

### Categorías de filtrado
```typescript
const RELEVANT_PROPS_BY_CATEGORY = {
  Layout: ['display', 'position', 'top', 'right', 'bottom', 'left', 'z-index', 'overflow', 'flex', 'flex-direction', 'flex-wrap', 'flex-grow', 'flex-shrink', 'flex-basis', 'align-items', 'justify-content', 'align-self', 'justify-self', 'grid-template-columns', 'grid-template-rows', 'gap', 'row-gap', 'column-gap'],
  Spacing: ['margin', 'margin-*', 'padding', 'padding-*', 'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height', 'box-sizing'],
  Typography: ['font-family', 'font-size', 'font-weight', 'line-height', 'text-align', 'color', 'text-transform', 'text-decoration', 'letter-spacing', 'white-space', 'word-break'],
  Colors: ['color', 'background-color', 'background', 'background-image', 'background-size', 'background-position', 'opacity'],
  Borders: ['border', 'border-width', 'border-style', 'border-color', 'border-radius', 'border-*', 'box-shadow', 'outline'],
  Effects: ['transform', 'transition', 'animation', 'cursor', 'pointer-events', 'filter', 'backdrop-filter', 'clip-path', 'mask']
};
```

### Grupos editables
```typescript
Tipografía: font-size, font-weight, line-height, letter-spacing, text-align, color
Dimensiones: width, height, min-width, max-width
Espaciado: padding (all sides), margin (all sides), gap
Fondo y Bordes: background-color, border-radius, border, box-shadow, opacity
Layout: display, flex-direction, align-items, justify-content
```

---

## 13. Contenedor Principal

```tsx
<div className="dev-mode-system" data-dev-ignore="true" style={{
    position: 'fixed',
    top: 0, left: 0,
    width: '100vw', height: '100vh',
    zIndex: 2147483647,
    pointerEvents: 'none',
    overflow: 'visible'
}}>
  {/* Todo el inspector vive aquí */}
</div>
```

Todo el contenido interactivo dentro usa `pointerEvents: 'auto'` selectivamente.

---

## 14. Data Attributes Especiales

| Atributo | Propósito |
|---|---|
| `data-dev-ignore="true"` | Excluye el elemento de la inspección (para UI del propio inspector) |
| `data-dev-name` | Nombre descriptivo del componente (se muestra en el inspector) |
| `data-dev-file` | Archivo fuente del componente (informativo) |
| `data-dev-id` | ID único auto-generado al inspeccionar (para anclar notas) |
| `data-guide-id` | ID de una guía visual (para interacción drag) |

---

## 15. localStorage Keys

| Key | Contenido |
|---|---|
| `dev_mode_notes` | JSON array de notas (DevNote[]) |
| `dev_mode_last_author` | Último nombre/autor usado para crear notas |

---

## 16. Interfaces TypeScript

```typescript
interface GuideLine {
  id: string;
  type: 'horizontal' | 'vertical';
  position: number; // px from top or left
}

interface BoxModel {
  margin: { top: number; right: number; bottom: number; left: number };
  padding: { top: number; right: number; bottom: number; left: number };
  border: { top: number; right: number; bottom: number; left: number };
  content: { width: number; height: number };
}

interface DevNote {
  id: string;
  targetSelector?: string;
  devName?: string;
  nodeRefId?: string;
  text: string;
  author: string;
  timestamp: number;
  pinned: boolean;
  minimized: boolean;
  position: { x: number; y: number };
  positionMode?: 'fixed' | 'absolute';
  relativePosition?: { x: number; y: number };
  path?: string; // route pathname
}

interface ElementChangeEntry {
  identifier: string; // CSS selector or data-testid
  changes: Record<string, { original: string; current: string }>;
}
```

---

## 17. Resumen de Interacciones

| Acción | Resultado |
|---|---|
| Click en toggle | Activa/desactiva Dev Mode |
| Hover sobre elemento | Muestra overlay de box model con tooltip |
| Hover 2s sobre elemento | Muestra Quick Look popover |
| Click izquierdo | Abre modal Inspector (5 tabs) |
| Alt/Option + Click | Abre modal Edit-Only (draggable, sin mask) |
| Right-click | Abre modal para crear nota anclada |
| Cmd/Ctrl + Click | Permite navegación normal (bypass) |
| Click en guide mode | Coloca guía visual |
| Escape (en guide mode) | Desactiva guide mode |
| Drag en guía existente | Reposiciona la guía |

---

## 18. Idioma de la UI

- La interfaz del inspector está en **español** (labels, placeholders, tooltips, toasts)
- Excepciones técnicas en inglés: "Box Model", "JSON", "Inspector", nombres de propiedades CSS

---

*Este documento contiene toda la información necesaria para replicar el Dev Mode Inspector de forma idéntica en cualquier proyecto React + Ant Design + TypeScript.*
