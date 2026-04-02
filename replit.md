# replit.md

## Overview

This is a React + TypeScript web application for a fleet management platform called "Numaris/NEXT". It implements a comprehensive user management module with role-based access control (RBAC) and relationship-based access control (ReBAC). The platform includes modules for Users, Profiles, Access Control, Support Tickets, and a Development Mode Inspector for UI debugging.

Key features:
- User management with profiles and permission matrices
- Access control with "Open by Default" ReBAC model
- Support ticket system with conversation threads (admin + user-facing views)
- Dev Mode Inspector for component inspection and annotation

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, bundled with Vite
- **UI Library**: Ant Design (antd v6) as the primary component library
- **Additional UI**: Radix UI primitives with shadcn/ui components (new-york style)
- **Styling**: Tailwind CSS with PostCSS, CSS variables for theming
- **State Management**: React hooks (useState/useMemo), React Query for server state
- **Routing**: React Router v6 with nested layouts

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **API Pattern**: RESTful endpoints
- **Session Management**: express-session with connect-pg-simple for PostgreSQL session storage

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-kit for migrations
- **Schema Location**: `shared/schema.ts`
- **Migrations**: Stored in `./migrations` directory

### Project Structure
```
client/           # Frontend React application
  src/
    components/   # UI components including config/ProfilePermissions
    lib/          # Utility functions
    hooks/        # Custom React hooks
server/           # Express backend
shared/           # Shared types and schema (Drizzle)
script/           # Build scripts
attached_assets/  # Design specifications and prompts
```

### Build System
- Development: `tsx` for TypeScript execution, Vite dev server on port 5000
- Production: Custom build script using esbuild for server, Vite for client
- Output: `dist/` directory with `dist/public` for static assets

### Key Design Patterns
- Module-based layout with sidebar navigation per module
- Permission matrix with categories: System, Modules, Cross-functional
- Access levels: None, Read-only, Read+Edit, Full Access, Custom
- ReBAC with "Open by Default" - users see everything unless explicitly restricted

### Custom Modules Feature (Feb 2026)
- **Database Tables**: customModules, tagDefinitions, moduleTemplates, moduleRecords, profileModulePermissions, accessRuleModuleConfigs
- **Storage**: Full CRUD in server/storage.ts for all 6 entities
- **API**: REST routes in server/routes.ts under /api/custom-modules/*
- **Frontend Store**: Zustand store in client/src/lib/customModulesStore.ts
- **Settings Pages**: CustomModulesList, CustomModuleDetail, CustomModuleForm, CustomModuleTemplateEditor (under /usuarios/modulos-personalizados)
- **Record Pages**: ModuleRecordsList, ModuleRecordForm, ModuleRecordDetail (under /modulos/:moduleId/registros)
- **Integrations**: TopNavigation (dynamic menu items), ProfilePermissions (dynamic section), AccessControlForm + ScopeDetail (module selectors)
- **Naming Convention**: Module templates are called "Formularios" (not "Plantillas") in all UI text. Email/notification/report templates retain "Plantillas".
- **Template Builder V1**: Drag-and-drop form builder (TemplateBuilder.tsx) with:
  - Left panel: Responsive field catalog (5 categories: Básicos, Fechas, Selección, Contacto, Ubicación)
    - Responsive width: clamp-based scaling per breakpoint (>=1200: clamp(320px,28vw,440px), 768-1199: clamp(300px,35vw,420px))
    - <768px: Collapses to "Campos" button, opens as Drawer overlay
    - Manual resize via drag handle (persisted in localStorage), overrides responsive width
    - "Recientes" section (last 6 used field types, localStorage)
    - "Explorar campos" modal with full catalog, search, click-to-add
    - Compact 2-column grid (1 column below 320px), 34px tiles with tooltips
    - "Campos sin utilizar" sticky accordion at bottom
    - No telemetry block or category (removed in V1)
  - Center: Canvas with sortable sections, 2-column grid layout, locked system section
  - Field settings in modal dialog (not sidebar)
  - "Previsualizar" button in toolbar opens form preview modal (disabled inputs by type, Divider between sections)
  - Uses @dnd-kit for reordering, HTML5 drag API for catalog-to-canvas
- **Field Types V1 Catalog**: Organized in categories (Básicos, Números, Fechas, Selección, Contacto, Multimedia, Relación, Ubicación)
  - Básicos: text, textarea, number, checkbox
  - Números: currency (Moneda), percentage (Porcentaje) — separated from number type
  - Fechas: date, datetime
  - Selección: select, multiselect
  - Contacto: email, phone, url
  - Multimedia: image, file
  - Relación: user_ref, related_module
  - Ubicación: location
  - Number field: type (entero/decimal), maxDigits, allowNegative, showSeparator
  - Currency field: maxDigits, decimals, rounding, allowNegative
  - Percentage field: decimals, range 0-100 (fixed)
  - Removed from catalog: Distancia, Decimal, Entero largo, Autonumeración (kept as legacy types)
  - Select field: render property (dropdown/radio) replaces separate radio type
  - Location field: interactive map picker (react-leaflet + OpenStreetMap)
    - LocationPicker component (`client/src/components/common/LocationPicker.tsx`)
    - Nominatim geocoding with debounce, reverse geocode on click/drag
    - Value stored as `{address, lat, lng}` object
    - Draggable marker, click-to-place, "Ubicación actual" and "Limpiar" buttons
    - Responsive map height: clamp(200px, 30vw, 240px)
    - Full-width in form grid (gridColumn: 1 / -1)
- **Soft Delete Fields**: Fields removed from form go to "Campos sin utilizar" (collapsible section)
  - Restore: return field to form
  - Permanent delete without data: simple confirmation
  - Permanent delete with data: strong confirmation with irreversibility checkbox
  - Related module fields: extra warning about reference deletion
- **Nombre/ID System Field**: Auto-injected as first field in first section (sys_name_id), locked but clickable for settings
  - Manual mode: user enters name/ID manually
  - Autonumeración mode: auto-generates IDs with configurable prefix, suffix, and starting number (e.g. REG-0001-2026)
  - Settings locked when records exist to prevent ID format changes
  - Blue background (#F0F5FF) and # icon to distinguish from regular fields
- **Section-based Templates**: Templates store sections (SectionDefinition[]) with ordered fields, plus backward-compatible flat fields array
- **Two-step Module Creation**: Step 1 (template builder for base form) → Step 2 (module identity: moduleName, recordName, icon, description with live preview)
- **System Module Templates**: Create/edit/delete templates for system modules (Unidades, Dispositivos, Zonas)
  - Default "Predeterminada" template always present (edits persisted in localStorage)
  - Custom templates stored in localStorage (`sysModuleTemplates` key)
  - Template actions: edit, activate/deactivate, delete (with confirmation)
  - Max 10 templates per module, count shown in header
  - SystemModuleTemplateEditor handles: new (`/nueva`), default (`/default`), custom (by template ID)
  - Not-found guard for invalid template IDs
  - **Dispositivos locked fields**: manufacturer, model, identifier (locked=true, no drag/delete/edit in builder, disabled in edit mode). Fabricante = parser internally (related system list with dependent Modelo options)
  - **Dispositivos semiLocked fields**: phone, password (semiLocked='toggle-required-only', movable but not deletable)
  - **Zonas area**: Map/polygon NOT in TemplateBuilder — rendered only in ZoneForm (CSS mock) and ZoneDetail (react-leaflet Circle)
- **Tag System**: Three-tier tags (required/default/additional) for record categorization
- **Module Status Management**: ACTIVE/INACTIVE status (not ARCHIVED)
  - Deactivate: sets status=INACTIVE, hides from navigation and related lists
  - Activate: restores to ACTIVE, re-enables all features
  - Hard delete: requires INACTIVE status, cascades through templates, records, tags, permissions, access rules
  - CustomModulesList: Tabs "Activos"/"Inactivos" with deactivate/activate/delete actions
  - RelatedListSection: shows "Inactivo" badge and message when source module is inactive
  - Schema fields: status, inactivatedAt, inactivatedBy (migration 0004)
- **Related Lists V1 (LOOKUP)**: Define related lists in templates (stored as `relatedLists` jsonb array in moduleTemplates)
  - Shared component: `client/src/components/common/RelatedListSection.tsx` (RelatedListSection + AutoRelatedLists)
  - AutoRelatedLists: auto-discovers related lists for system modules (units, devices, zones) by scanning custom module templates
  - Integrated into UnitDetail, DeviceDetail, ZoneDetail pages (before Notas section)
  - `RelatedListDefinition` interface: id, title, sourceModuleId, sourceFieldKey, displayColumns, sortBy, sortDir, pageSize, isActive, order
  - TemplateBuilder: "Relaciones" catalog section with "Lista relacionada" button, canvas blocks, RelatedListSettingsPanel (module selector, lookup field, display columns, sorting, pagination)
  - CustomModuleTemplateEditor/CustomModuleForm: load/save relatedLists in template payloads
  - ModuleRecordDetail: RelatedListSection component renders related records in tables with pagination and navigation
  - V1 = lookup only (source field stores target record ID, matched by full ID equality)
- **Demo Access Context** (`client/src/lib/demoAccessContext.tsx`):
  - 3 demo profiles: Admin, Operador, ViewerUnidades
  - Floating user selector (bottom-right FAB) to switch personas
  - Demo Conductores records: Conductor A (General tag), Conductor B (VIP tag)
  - Permission pipeline: module access → tag-based record filtering → field-level permissions
  - Operador: can't see VIP-tagged records, telefono/email fields hidden
  - ViewerUnidades: no access to Conductores module
- **Field Permissions Matrix**: FieldVisibilityModal uses 3 profiles (Admin, Operador, ViewerUnidades)
  - Per-field permissions: read_write, read_only, hidden per profile
  - Visual indicator on restricted fields
- **Identification Key**:
  - Auto-generated from field label via `generateKey()`
  - Editable in "Avanzado" collapsible section of field properties modal
  - Key column toggleable in CustomModuleDetail and SystemModuleDetail via "Personalizar columnas" dropdown
- **Related Views Permission Pipeline** (RelatedListSection):
  - Step 1: Check if user profile has access to source module (hide section if not)
  - Step 2: Filter records by tag-based access rules (hide VIP records for Operador)
  - Step 3: Hide columns where field permission = 'hidden' for current profile
  - If relationship field itself is hidden, entire section is hidden

### Monitoring Module (Monitoreo)
- **Page**: `client/src/pages/monitoring/MonitoringPage.tsx` — Leaflet map with vehicle/event/zone markers
- **Sidebar**: `MonitoringSidebar.tsx` — 450px panel with Unidades/Eventos/Zonas sections, 60px row heights
- **Menu**: `CollapsibleMenu.tsx` — 56px icon nav (Unidades/Eventos/Zonas), active state #e2f6ff/#1867ff
- **Toolbar**: `MapToolbar.tsx` — 48x48px grouped buttons with border-radius 12px groups, exact Phosphor SVG icons
- **Store**: `client/src/lib/monitoringStore.ts` — Zustand store for selection, layers, labels, trail, follow
- **Mock Data**: `mockData.ts` — 15 units, 30 events, 11 zones with Guadalajara coordinates
- **Color Tokens**: Primary #1867ff, Navy #042d7a, Selected vehicle #3fd000, Selected label #030852, Orange #f9a314, Red #ff4446
- **Vehicle Markers**: 36x36px circle, 3px border, directional arrow/pause/stop SVG icons, label pills (80x32 selected, 72-120x31 normal)
- **Event Markers**: Octagonal SVG path (26x26 base), severity-colored (Alta=warning, Baja=monitor icons)
- **Zone Labels**: inline-flex, 6px 10px padding, 18x18px icon badge with border-radius 4px, uppercase 12px
- **Font**: 'Source Sans 3', sans-serif throughout monitoring module
- **CSS**: Comprehensive leaflet overrides in index.css (popup styles, tooltip styles, scrollbar, animations)

### Support Tickets Module (Nivel 2 + 3)
- **Store**: `client/src/lib/supportSessionsStore.ts` — Zustand store with SupportSession, TicketImpact, MockUnit types; CRUD: addSession, updateSession, addMessage, addLog, logTicketChange; computeImpact() for incident analysis
- **Admin Pages** (config/): SupportSessionsList (table), SupportSessionNew (form with Contexto/Impacto), SupportSessionDetail (full admin view with consent management)
- **User Pages** (user/): MyTickets (card-based list with tabs), NewTicket (simplified form), UserTicketDetail (chat + activity + changes, no admin features)
- **Routes**: `/usuarios/soporte`, `/usuarios/soporte/nueva`, `/usuarios/soporte/:id` — mapped to user-facing pages
- **Sidebar**: "Soporte" under "General" group in UsersModuleLayout
- **Icons**: Lucide React exclusively in user pages and TopNavigation support modal (Headphones, Clock, Eye, XCircle, Plus)
- **Priority levels**: low, medium, high, critical (Baja, Media, Alta, Crítica)
- **Impact Section**: Only for "Incidencia" category — scope selector, threshold, incident type, auto-computed affected units

## External Dependencies

### Database
- PostgreSQL via `DATABASE_URL` environment variable
- Drizzle ORM for type-safe database operations
- Session storage via connect-pg-simple

### UI Libraries
- Ant Design v6 for enterprise UI components
- Radix UI primitives for accessible components
- Lucide React for icons
- Tailwind CSS for utility styling

### Development Tools
- Replit-specific plugins: runtime-error-modal, cartographer, dev-banner
- Custom meta-images plugin for OpenGraph tags

### Build Dependencies
- Vite with React plugin
- esbuild for server bundling
- TypeScript with strict mode enabled