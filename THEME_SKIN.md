# Numaris/NEXT - Theme & Skin Guide

Use this document as a prompt/reference to replicate the visual style of the Numaris/NEXT fleet management platform in any new project built with React + Ant Design + Tailwind CSS.

---

## 1. Font & Typography

- **Primary font**: `"Source Sans 3", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
- **Language**: Spanish (es-MX locale)
- **Antialiasing**: `-webkit-font-smoothing: antialiased`

### Type Scale

| Use case | Size | Weight | Color |
|---|---|---|---|
| Page title (h4) | 18px | 600 | `#3F3F3F` |
| Section title | 16px | 600 | `#333` / `#1F1F1F` |
| Body text / labels | 14px | 400 | `#3F3F3F` |
| Secondary / helper text | 12px | 400 | `#8c8c8c` |
| Small labels / badges | 11px | 400-500 | varies |
| Table header | 14px | 600 | `#3F3F3F` |
| Table body | 14px | 400 | `#3F3F3F` |
| Link text | 14px | 500 | `#1867FF` |

---

## 2. Color Palette

### Primary Colors

| Token | Hex | Usage |
|---|---|---|
| Primary | `#1867FF` | Links, active states, hover, selected items, sort icons, spin loaders |
| Primary hover (buttons) | `#2f54eb` | Primary button background and border |
| Primary light bg | `#e6f7ff` | Selected menu item background |
| Primary light border | `#d6e4ff` | Permission tag checked hover |

### Text Colors

| Token | Hex | Usage |
|---|---|---|
| Text default | `#3F3F3F` | All body text, headings, table cells |
| Text strong | `#262626` | Sidebar expand/collapse icons |
| Text dark | `#1D2939` | Detail page labels |
| Text medium | `#344054` | Detail page secondary text |
| Text muted | `#667085` | Descriptions, metadata |
| Text light | `#8c8c8c` | Helper text, disabled, placeholders |
| Text subtle | `#595959` | Upload drag text, form hints |
| Text heading alt | `#333` / `#1F1F1F` | Section titles |

### Background Colors

| Token | Hex | Usage |
|---|---|---|
| Page background | `#fafafa` | Module content area, sidebar, table header |
| Surface / card | `#ffffff` | Cards, panels, modals, form sections |
| Layout background | `#f0f2f5` | Ant Design layout |
| Subtle background | `#f5f5f5` | Sidebar active item, disabled button bg, import sections |

### Border Colors

| Token | Hex | Usage |
|---|---|---|
| Border light | `#f0f0f0` | Sidebar divider, card borders, header bottom, table internals |
| Border medium | `#E4E7EC` | Template editor, notification cards, detail sections |
| Border strong | `#d9d9d9` | Rounded table borders, default button borders, import section |
| Border inactive | `#bfbfbf` | Inactive sort/filter icons |

### Semantic / Status Colors

| Token | Hex | Usage |
|---|---|---|
| Success | `#52c41a` | Status "Informativo" |
| Warning | `#faad14` | Status "Media", exclamation icon |
| Error / Danger | `#ff4d4f` | Status "Alta", delete actions, error borders |
| Info / Low | `#1890ff` | Status "Baja" |

### Variable / Tag Chip Colors

| Token | Hex | Usage |
|---|---|---|
| Variable bg | `#f3e8ff` | Template variable chips, dropdown hover |
| Variable text | `#7c3aed` | Template variable text |
| Indigo bg | `#eef2ff` | Alternative chip background |
| Indigo text | `#4f46e5` | Alternative chip text |

---

## 3. Spacing System

| Token | Value | Usage |
|---|---|---|
| Content padding | `24px` | Panel padding, page content padding |
| Header padding | `16px 24px` | Page header, form header |
| Item padding | `10px 16px` | Sidebar items, list items |
| Compact padding | `12px 16px` | Table cells |
| Inline gap (small) | `4px` | Between small inline elements |
| Inline gap (medium) | `8px` | Between icons and text |
| Inline gap (large) | `16px` | Between buttons, between title and actions |
| Section margin | `20px` | Between header and content |
| Component gap | `24px` | Between major sections |

---

## 4. Border Radius

| Token | Value | Usage |
|---|---|---|
| Small | `4px` | Primary action buttons, variable chips |
| Medium | `6px` | Sidebar items, default Ant Design components |
| Large | `8px` | Panels, cards, tables, back button, import sections |
| XL | `12px` | Notification cards, filter dropdowns, config cards |
| Round | `50%` | Avatars, status dots, map markers |
| Pill | `9px` | Badge counts |

---

## 5. Shadows

| Token | Value | Usage |
|---|---|---|
| Subtle | `0 1px 2px rgba(0,0,0,0.03)` | Form containers |
| Light | `0 2px 8px rgba(0,0,0,0.15)` | Dropdowns, floating UI |
| Medium | `0 4px 12px rgba(0,0,0,0.3)` | Floating action buttons |
| None | `none` | Cards, notification detail sections (flat design) |

---

## 6. Component Patterns

### Buttons

```
Primary button:
  background: #2f54eb
  borderColor: #2f54eb
  color: #ffffff
  height: 32px
  padding: 0 16px
  borderRadius: 4px
  fontWeight: 500

Default button:
  background: #fff
  borderColor: #d9d9d9
  color: rgba(0, 0, 0, 0.88)

Disabled primary button:
  background: #f5f5f5
  borderColor: #f5f5f5
  color: #8c8c8c

Icon button:
  borderRadius: 8px
```

### Tables (module-table class)

```
Header:
  background: #FAFAFA
  color: #3F3F3F
  fontWeight: 600
  fontSize: 14px
  padding: 12px 16px
  borderBottom: 1px solid #f0f0f0

Body rows:
  color: #3F3F3F
  fontSize: 14px
  hoverBg: #fafafa

Link cells:
  color: #1867FF
  fontWeight: 500

Active sort icon: #1867FF
Inactive sort icon: #bfbfbf

Rounded table variant:
  borderRadius: 8px
  border: 1px solid #d9d9d9
  overflow: hidden
```

### Sidebar

```
Container:
  width: 250px
  background: #fafafa
  borderRight: 1px solid #f0f0f0
  paddingTop: 24px
  position: fixed

Title:
  padding: 0 24px 12px
  fontWeight: 600
  fontSize: 16px
  color: #333

Items:
  padding: 10px 16px
  marginBottom: 4px
  borderRadius: 6px
  fontSize: 14px
  transition: all 0.2s

Item active:
  background: #f5f5f5
  color: #262626
  fontWeight: 600

Item hover:
  background: #f5f5f5
  color: #333

Group header:
  fontWeight: 600
  expand/collapse icon: 12px, color #262626
```

### Page Header

```
Container:
  background: #fff
  padding: 16px 24px
  borderBottom: 1px solid #f0f0f0
  position: sticky, top: 0, zIndex: 99

Title:
  level: h4
  fontWeight: 600
  fontSize: 18px
```

### Panels / Cards

```
ModulePanel:
  background: #fff
  borderRadius: 8px
  border: 1px solid #f0f0f0
  padding: 24px

Form container:
  background: #fff
  borderRadius: 8px
  border: 1px solid #f0f0f0
  padding: 24px
  boxShadow: 0 1px 2px rgba(0,0,0,0.03)
```

### Modals

```
Standard modal width: 640px
Modal padding: 24px
Border radius: inherits Ant Design defaults
Footer alignment: right
```

### Upload / Drag Area

```
Normal:
  borderColor: #595959
  backgroundColor: transparent
  padding: 48px 16px

Hover:
  borderColor: #1867FF
  backgroundColor: rgba(24, 103, 255, 0.05)
  text color: #1867FF
```

### Tags (Ant Design)

```
Semantic tag colors used:
  - gold: owner badge
  - orange: modified/warning
  - success: active status
  - warning: pending status
  - blue: access level
  - error: restricted
  - default: neutral/tags

Custom variable tags:
  background: #f3e8ff
  color: #7c3aed
  padding: 2px 6px
  borderRadius: 4px
  fontWeight: 500
```

### Form Fields

```
Label:
  fontSize: 14px
  fontWeight: 500-600
  color: #1D2939

Helper text:
  fontSize: 12px
  color: #8c8c8c
  icon: InfoCircleOutlined (12px)

Validation error:
  text: "Este campo es requerido"
  color: red (Ant Design default)
  border: red on input

Input height: default Ant Design (32px)
```

### Pagination

```
Button borderRadius: 8px
Active page: primary color
```

---

## 7. Ant Design ConfigProvider Theme

Paste this configuration into your `<ConfigProvider>` to replicate the base theme:

```tsx
import esES from 'antd/locale/es_ES';

<ConfigProvider
  locale={esES}
  theme={{
    token: {
      colorPrimary: '#1867FF',
      colorText: '#3F3F3F',
      colorTextHeading: '#3F3F3F',
      colorTextDescription: '#3F3F3F',
      colorTextSecondary: '#3F3F3F',
      fontFamily: '"Source Sans 3", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      borderRadius: 6,
    },
    components: {
      Layout: {
        siderBg: '#ffffff',
        headerBg: '#ffffff',
        bodyBg: '#fafafa',
      },
      Menu: {
        itemSelectedBg: '#e6f7ff',
        itemSelectedColor: '#1867FF',
      },
      Table: {
        headerBg: '#fafafa',
        rowHoverBg: '#fafafa',
      },
    },
  }}
>
```

---

## 8. Tailwind / CSS Variables (shadcn/ui compatibility)

```css
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  --secondary: 210 40% 96.1%;
  --secondary-foreground: 222.2 47.4% 11.2%;
  --muted: 210 40% 96.1%;
  --muted-foreground: 215.4 16.3% 46.9%;
  --destructive: 0 84.2% 60.2%;
  --border: 214.3 31.8% 91.4%;
  --radius: 0.5rem;
}
```

---

## 9. Global CSS Overrides

Key global overrides to apply on top of Ant Design defaults:

```css
body {
  font-family: "Source Sans 3", sans-serif;
  -webkit-font-smoothing: antialiased;
}

/* Force unified text color */
body, .ant-typography, h1-h6, span, div, p {
  color: #3F3F3F;
}

/* Primary button always white text */
.ant-btn-primary, .ant-btn-primary span {
  color: #ffffff !important;
}

/* Links and interactive elements: primary blue on hover */
a:hover,
.ant-tabs-tab:hover,
.ant-tabs-tab-active .ant-tabs-tab-btn,
.ant-menu-item-selected,
.ant-menu-item:hover {
  color: #1867FF !important;
}

/* Upload drag hover */
.ant-upload-drag:hover {
  border-color: #1867FF !important;
  background-color: rgba(24, 103, 255, 0.05) !important;
}

/* Disabled primary button */
.ant-btn-primary:disabled {
  background-color: #f5f5f5 !important;
  border-color: #f5f5f5 !important;
  color: #8c8c8c !important;
}

/* Spin loader blue */
.ant-spin .ant-spin-dot-item {
  background-color: #1867FF !important;
}

/* Badge count */
.ant-badge .ant-badge-count {
  min-width: 18px;
  height: 18px;
  line-height: 18px;
  font-size: 11px;
  border-radius: 9px;
}
```

---

## 10. Layout Structure

```
┌──────────────────────────────────────────────────┐
│ Top Navigation Bar (64px height, white, sticky)  │
│  Logo │ Module tabs │ Icons │ Avatar             │
├──────────┬───────────────────────────────────────┤
│ Sidebar  │ Content Area                          │
│ 250px    │ background: #fafafa                   │
│ fixed    │ padding: 24px                         │
│ #fafafa  │                                       │
│          │ ┌─ Sticky Page Header ──────────────┐ │
│          │ │ Title          [Search] [Action]  │ │
│          │ └───────────────────────────────────┘ │
│          │                                       │
│          │ ┌─ ModulePanel ─────────────────────┐ │
│          │ │ White card, 8px radius, #f0f0f0   │ │
│          │ │ border, 24px padding              │ │
│          │ │                                   │ │
│          │ │  Table / Form / Detail content    │ │
│          │ └───────────────────────────────────┘ │
└──────────┴───────────────────────────────────────┘
```

---

## 11. How to Use This File

1. **New Replit project**: Copy this file into the root of your new project
2. **As a prompt**: Paste the relevant sections into your conversation with the AI agent, e.g.: _"Apply the theme from THEME_SKIN.md to this project"_
3. **Cherry-pick sections**: You don't need everything. Use sections 2 (colors), 7 (ConfigProvider), and 9 (CSS overrides) as the minimum to replicate the look
4. **Font loading**: Make sure to load "Source Sans 3" from Google Fonts:
   ```html
   <link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@300;400;500;600;700&display=swap" rel="stylesheet">
   ```

---

## 12. Design Principles

- **Flat design**: Minimal shadows, rely on borders and subtle backgrounds for hierarchy
- **Enterprise clean**: Professional, not playful. No decorative elements
- **Density**: Compact but readable. 14px base, 12px for secondary info
- **Color restraint**: Mostly grayscale UI, primary blue only for interactive/active elements
- **Consistency**: Same border colors, same border-radius values across all components
- **Spanish-first**: All UI labels, button text, validation messages in Spanish (es-MX)
