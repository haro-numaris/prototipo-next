# Numaris/NEXT Style Library

Librería de estilos reutilizable para proyectos React + Ant Design + Tailwind CSS.

## Contenido

```
style-library/
├── README.md                    # Este archivo
├── css/
│   ├── global.css               # Variables CSS y estilos globales
│   └── moduleTable.css          # Estilos de tablas y módulos
├── components/
│   ├── ModuleComponents.tsx     # Componentes de layout (Sidebar, Header, Panel, Form)
│   └── ConfigComponents.tsx     # Componentes de configuración (Card, Section, Label)
└── postcss.config.js            # Configuración PostCSS
```

## Instalación

### 1. Copiar archivos

Copia la carpeta `style-library` a tu proyecto.

### 2. Instalar dependencias

```bash
npm install antd tailwindcss postcss autoprefixer @ant-design/icons
```

### 3. Configurar imports

En tu archivo CSS principal (ej: `index.css`):

```css
@import "./style-library/css/global.css";
@import "./style-library/css/moduleTable.css";
```

### 4. Usar componentes

```tsx
import { ModulePanel, ModulePageHeader, ModuleSidebar } from './style-library/components/ModuleComponents';
import { ConfigCard, ConfigSection, FormLabel } from './style-library/components/ConfigComponents';
```

## Componentes disponibles

### ModuleComponents.tsx

| Componente | Descripción |
|------------|-------------|
| `ModuleSidebar` | Barra lateral con navegación colapsable |
| `ModulePageHeader` | Encabezado de página con título, búsqueda y acciones |
| `ModulePanel` | Contenedor blanco con bordes redondeados |
| `ModuleFormPage` | Layout completo para formularios con header y botones |

### ConfigComponents.tsx

| Componente | Descripción |
|------------|-------------|
| `ConfigCard` | Tarjeta con estilos predefinidos |
| `ConfigSection` | Sección con margen inferior |
| `FormLabel` | Etiqueta de formulario con indicador de requerido |
| `FormHelperText` | Texto de ayuda secundario |
| `ConfigRow` / `ConfigCol` | Wrappers para Row/Col de Ant Design |

## Clases CSS

### Tablas
- `.module-table` - Aplica estilos de tabla con header gris, hover, paginación centrada

### Botones
- `.module-icon-button` - Botón cuadrado con icono (32x32px)

### Tabs
- `.module-tabs` - Estilos de pestañas con indicador azul

### Tags de permisos
- `.permission-tag` - Tag con hover azul
- `.permission-tag-checked` - Tag seleccionado
- `.permission-tag-delete` - Tag con hover rojo (para eliminar)

## Colores principales

| Variable | Valor | Uso |
|----------|-------|-----|
| `--primary` | `#1867FF` | Color principal (enlaces, hover) |
| `--text` | `#3F3F3F` | Texto principal |
| `--background` | `#FAFAFA` | Fondo de headers |
| `--border` | `#f0f0f0` | Bordes sutiles |
| `--success` | `#52c41a` | Estado activo |
| `--warning` | `#faad14` | Estado pendiente |
| `--danger` | `#ff4d4f` | Errores, eliminar |

## Status Badges (Pills)

```tsx
// Activo
<span style={{ background: '#f6ffed', color: '#52c41a', padding: '2px 8px', borderRadius: 10 }}>
  Activo
</span>

// Pendiente
<span style={{ background: '#fffbe6', color: '#faad14', padding: '2px 8px', borderRadius: 10 }}>
  Pendiente
</span>

// Inactivo
<span style={{ background: '#f5f5f5', color: '#8c8c8c', padding: '2px 8px', borderRadius: 10 }}>
  Inactivo
</span>
```

## Tipografía

- Fuente principal: `Source Sans 3`
- Tamaño base: 14px
- Headers: weight 600
- Texto secundario: color `#8c8c8c`
