# Reglas de Funcionamiento — Módulos Personalizados y Módulos de Sistema
## Numaris/NEXT — Prototipo V1

---

## 1. Visión General

El sistema de módulos permite extender la plataforma más allá de los módulos de sistema predefinidos (Unidades, Dispositivos, Zonas). Los administradores pueden crear módulos personalizados con sus propias estructuras de datos, formularios, etiquetas, permisos y relaciones.

### Convención de Nomenclatura

| Concepto | Término en UI | Notas |
|---|---|---|
| Formularios de módulo (custom/sistema) | **Formulario** / **Formularios** | Se usa "Formulario" en lugar de "Plantilla" en toda la interfaz |
| Plantillas de email/notificación | **Plantilla** / **Plantillas** | Conservan el término "Plantilla" |
| Plantillas de reportes | **Plantilla** / **Plantillas** | Conservan el término "Plantilla" |
| Plantillas de importación (CSV/KML) | **Plantilla** / **Plantillas** | Conservan el término "Plantilla" |

### Tipos de Módulos

| Característica | Módulos de Sistema | Módulos Personalizados |
|---|---|---|
| Ejemplos | Unidades, Dispositivos, Zonas | Conductores, Contratos, Multas, etc. |
| Campos base | Fijos y bloqueados (no se eliminan) | Definidos por el usuario |
| Almacenamiento de formularios | localStorage | Base de datos (API REST) |
| Creación | Pre-existentes en el sistema | Creados por administradores |
| API | Endpoints específicos (/api/units, etc.) | Endpoints genéricos (/api/custom-modules/*) |
| Límite | 3 (fijos) | Hasta 25 módulos |

---

## 2. Ciclo de Vida de un Módulo Personalizado

### 2.1 Creación (Flujo de 2 pasos)

**Paso 1 — Formulario base (Template Builder):**
- Se abre el constructor de formulario con un canvas vacío
- Se arrastran campos desde el catálogo a las secciones del formulario
- Se configuran las propiedades de cada campo
- La primera sección ("Información general") se crea automáticamente con el campo de sistema `sys_name_id`

**Paso 2 — Identidad del módulo:**
- Nombre del módulo (plural, ej. "Contratos")
- Nombre del registro (singular, ej. "Contrato")
- Icono representativo
- Descripción opcional
- Vista previa en vivo del resultado

**Al guardar, el sistema automáticamente:**
1. Crea el módulo con estado ACTIVE
2. Crea una entrada de permisos (`profile_module_permissions`) para cada perfil existente (habilitado/solo lectura por defecto)
3. Crea una entrada de configuración de acceso (`access_rule_module_configs`) para cada scope existente (VIEW_ALL por defecto)

### 2.2 Estados del Módulo

| Estado | Comportamiento |
|---|---|
| **ACTIVE** | Visible en navegación, registros accesibles, relaciones funcionan |
| **INACTIVE** | Oculto de la navegación principal y listas de selección, registros preservados |

**Desactivar un módulo:**
- Establece `status = 'INACTIVE'`, `active = false`
- Registra `inactivatedAt` e `inactivatedBy`
- Las listas relacionadas muestran badge "Inactivo" en lugar de datos
- El módulo sigue siendo navegable: se puede entrar al detalle desde la pestaña "Inactivos" para reactivarlo o gestionarlo

**Activar un módulo:**
- Restaura `status = 'ACTIVE'`, `active = true`
- Re-habilita todas las funcionalidades

### 2.3 Eliminación del Módulo

**Condiciones para eliminar (ambas deben cumplirse):**
1. El módulo **no debe tener registros** creados (`moduleRecords.length === 0`)
2. El módulo **no debe estar referenciado** por campos `related_module` de otros módulos (`isReferencedByOtherModules === false`)

**Si NO se cumplen las condiciones:** el botón "Eliminar módulo" aparece deshabilitado con la razón visible (ej. "Tiene X registros", "Referenciado por otros módulos").

**Si se cumplen las condiciones, la eliminación es cascada:**
1. Todos los registros (`module_records`)
2. Todos los formularios (`module_templates`)
3. Todas las etiquetas (`tag_definitions`)
4. Todos los permisos de perfil (`profile_module_permissions`)
5. Todas las configuraciones de acceso (`access_rule_module_configs`)
6. El módulo en sí (`custom_modules`)

---

## 3. Template Builder (Constructor de Formularios)

### 3.1 Interfaz

- **Panel izquierdo:** Catálogo de campos organizados por categorías
  - Responsive: se colapsa a botón "Campos" en pantallas < 768px
  - Sección "Recientes" (últimos 6 tipos usados, persistido en localStorage)
  - Modal "Explorar campos" con búsqueda y click-para-agregar
  - Acordeón "Campos sin utilizar" al fondo (ver sección 4.3)
- **Centro:** Canvas con secciones ordenables y grilla de 2 columnas
- **Configuración de campo:** Se abre en modal al hacer click en un campo

### 3.2 Secciones

- Cada formulario se divide en secciones (`SectionDefinition`)
- La primera sección ("Información general") no se puede eliminar (contiene `sys_name_id`), solo renombrar
- Se pueden agregar, renombrar, duplicar, reordenar y eliminar secciones
- Al eliminar una sección con campos, los campos se mueven a "Campos sin utilizar"
- Sección de sistema bloqueada al final (campos como `sys_created_by`, `sys_created_at`)

### 3.3 Campo de Sistema: sys_name_id (Nombre/ID)

- Se inyecta automáticamente como primer campo de la primera sección
- Bloqueado: no se puede eliminar ni mover de sección
- Clickeable para configurar sus propiedades
- Fondo azul (#F0F5FF) con icono # para distinguirlo de campos regulares

**Modos de identificación:**

| Modo | Descripción | Configuración |
|---|---|---|
| **Manual** | El usuario ingresa el nombre/ID manualmente | `maxLength` (hasta 255), `allowDuplicates` (sí/no) |
| **Autonumeración** | El sistema genera IDs automáticos | `autoPrefix` (ej. "REG-"), `autoSuffix` (ej. "-2026"), `autoStart` (número inicial) |

- Vista previa en vivo del formato resultante (ej. `REG-0001-2026`)
- **Una vez que existen registros, el modo de identificación no se puede cambiar**

**Comportamiento en formulario (modo autonumeración):**
- El campo `sys_name_id` se renderiza como un `<div style={{display:'none'}} />` en el formulario
- Esto preserva las posiciones de la grilla CSS: el campo adyacente (ej. Folio) se desplaza a la columna izquierda sin alterar el layout del resto de campos
- El ID se genera automáticamente al guardar, no requiere input del usuario

### 3.4 Previsualización del Formulario

- Botón "Previsualizar" en la barra de herramientas del builder
- Abre un modal centrado con el formulario renderizado en modo solo lectura (inputs deshabilitados)
- Cada sección muestra su nombre y grilla de campos según la configuración
- **Divider horizontal entre cada sección** para separar visualmente los bloques
- La sección de sistema (`section_system`) se excluye del preview
- Campos en modo autonumeración (`sys_name_id`) se ocultan del preview

### 3.5 Guardar Formulario

Al guardar, se presenta un modal con:
- **Nombre del formulario** (requerido)
- **Descripción** (opcional)

Mensajes de éxito: "Formulario creado correctamente" / "Formulario actualizado correctamente"

---

## 4. Catálogo de Campos V1

### 4.1 Tipos Disponibles por Categoría

#### Básicos
| Tipo | Configuración específica |
|---|---|
| **Texto** | Max. longitud (hasta 255 caracteres) |
| **Texto multilínea** | Max. longitud (hasta 2000), Mostrar contador de caracteres |
| **Número** | Formato (Entero/Decimal), Max. dígitos (18), Decimales (0-4), Permitir negativos, Separador de miles |
| **Checkbox** | — |

#### Números
| Tipo | Configuración específica |
|---|---|
| **Moneda** | Max. dígitos, Decimales, Redondeo (Normal/Ninguno/Arriba/Abajo), Permitir negativos |
| **Porcentaje** | Decimales (0-4), Rango fijo 0-100 |

#### Fechas
| Tipo | Configuración específica |
|---|---|
| **Fecha** | — |
| **Fecha y hora** | — |

#### Selección
| Tipo | Configuración específica |
|---|---|
| **Selección única** | Lista de opciones (ordenable), Orden alfabético, Modo render (dropdown/radio) |
| **Selección múltiple** | Lista de opciones (ordenable), Orden alfabético |

**Validación:** Los campos de selección requieren al menos una opción para poder guardarse.

#### Contacto
| Tipo | Configuración específica |
|---|---|
| **Email** | — |
| **Teléfono** | País predeterminado, Permitir extensión |
| **URL** | Max. longitud (hasta 450) |

#### Multimedia
| Tipo | Configuración específica |
|---|---|
| **Imagen** | Subir múltiples (Max. 5 archivos, 20 MB por archivo) |
| **Subir archivo** | Subir múltiples (Max. 5 archivos, 20 MB por archivo) |

**Almacenamiento de archivos:**
- La configuración de múltiples archivos se guarda en `settings.allowMultiple` (NO `multipleFiles`)
- Los archivos se almacenan como array de objetos `UploadedFile[]` en `record.values[fieldKey]`
- Cada objeto contiene: `uid`, `name`, `size`, `type`, `url`

**Comportamiento en formulario:**
- Estado vacío: Dragger (arrastrar y soltar)
- Con archivos: Lista compacta con thumbnail (imagen) o icono (archivo), nombre, tamaño y botón eliminar
- Botón "+ Agregar imagen/archivo" al final (sin borde punteado ni iconos decorativos)
- Max height 140px (~2.5 items visibles) con scroll interno cuando hay 3+ archivos

**Comportamiento en vista de detalle:**
- Archivos se muestran como enlaces compactos con icono de clip (📎)
- Click abre modal de previsualización:
  - Imágenes: se muestran inline en el modal
  - Otros archivos: se muestra nombre, tamaño y botón de descarga
- Respetan el layout de grilla (ancho según `colSpan`)

#### Relación
| Tipo | Configuración específica |
|---|---|
| **Usuario(s)** | Permitir múltiples usuarios (`settings.multipleUsers`), carga usuarios reales de `/api/users` |
| **Módulo relacionado** | Módulo destino, Campo de búsqueda, Modo de visualización |

#### Ubicación
| Tipo | Configuración específica |
|---|---|
| **Ubicación** | Mapa interactivo (react-leaflet + OpenStreetMap), geocodificación Nominatim, marcador arrastrable |

- Valor almacenado como `{address, lat, lng}`
- **No ocupa ancho completo automáticamente** — solo se expande a 2 columnas si `colSpan === 2` (igual que cualquier otro campo)
- Botones "Ubicación actual" y "Limpiar"
- Altura del mapa responsive: `clamp(200px, 30vw, 240px)`

### 4.2 Configuración Común de Todos los Campos

| Propiedad | Descripción |
|---|---|
| **Nombre del campo** (label) | Etiqueta visible en el formulario |
| **Requerido** | Campo obligatorio para guardar el registro |
| **No duplicados** | Impide valores repetidos (solo tipos compatibles) |
| **Mostrar ayuda** | Texto de ayuda visible debajo del campo |
| **Clave de identificación** | Auto-generada desde el label, editable en sección "Avanzado" |
| **colSpan** | 1 (media columna) o 2 (ancho completo). Solo `textarea` se expande automáticamente |

### 4.3 Campos sin Utilizar (Soft Delete)

Cuando un campo se elimina del formulario, se mueve a la sección colapsable "Campos sin utilizar":

- Todos los campos sin utilizar se muestran en una **lista plana** (sin separación por dependencias)
- **Restaurar:** devuelve el campo a la sección seleccionada del formulario
- **Eliminar permanente:** la validación de dependencias ocurre al intentar eliminar:
  - Si el campo tiene dependencias activas (ej. se usa en listas relacionadas, referenciado por otros módulos), se muestra un modal de advertencia con las razones específicas y se bloquea la eliminación
  - Si no tiene dependencias y no tiene datos: confirmación simple
  - Si no tiene dependencias pero tiene datos capturados: confirmación fuerte con checkbox de irreversibilidad
  - Campos de módulo relacionado: advertencia adicional sobre eliminación de referencias

**Nota:** La verificación de dependencias NO se hace al mover el campo a "sin utilizar" — solo se verifica al intentar la eliminación permanente.

---

## 5. Sistema de Etiquetas (Tags)

### 5.1 Clasificación

| Tipo | Comportamiento |
|---|---|
| **Requeridas** (`requiredTags`) | Se aplican automáticamente a cada registro. No se pueden remover |
| **Predeterminadas** (`defaultTags`) | Sugeridas al crear registro. El usuario puede eliminarlas |
| **Adicionales** | El usuario las selecciona manualmente del catálogo del módulo |

### 5.2 Definición de Etiquetas

- Se crean desde el detalle del módulo (sección Etiquetas)
- Cada etiqueta tiene: nombre, color (paleta predefinida), y categoría (requerida/predeterminada/adicional)
- Se asignan a formularios específicos

### 5.3 Etiquetas y Control de Acceso

Las etiquetas son fundamentales para el filtrado de registros:
- **Reglas de acceso** pueden configurarse por etiquetas (`tagIds`)
- Un usuario puede tener acceso al módulo pero ver solo registros con etiquetas específicas
- Ejemplo: Operador no puede ver registros con etiqueta "VIP"

---

## 6. Permisos y Visibilidad

### 6.1 Permisos de Módulo (Nivel Perfil)

Al crear un módulo personalizado, se genera automáticamente una entrada de permiso para cada perfil del sistema:
- **Habilitado/Deshabilitado:** Controla si el perfil puede acceder al módulo
- **Nivel de acceso:** Solo lectura, Lectura+Edición, Acceso completo

### 6.2 Permisos de Campo (Field Visibility)

Cada campo en un formulario puede tener permisos específicos por perfil:

| Nivel | Comportamiento |
|---|---|
| **read_write** | El usuario puede ver y editar el campo |
| **read_only** | El usuario puede ver pero no modificar (input deshabilitado) |
| **hidden** | El campo se oculta completamente de la UI |

**Configuración:**
- Se accede desde el icono de visibilidad en cada campo del Template Builder
- Modal con matriz: filas = perfiles, columnas = niveles de permiso
- El perfil "Administrador" siempre tiene `read_write` (no editable)

**Aplicación:**
- `isFieldVisible(moduleId, fieldKey)`: Retorna `false` si el permiso es `hidden`
- `isFieldEditable(moduleId, fieldKey)`: Retorna `true` solo si es `read_write`
- Se aplica en vistas de detalle, formularios, tablas de registros y listas relacionadas

### 6.3 Perfiles de Demo

| Perfil | Comportamiento |
|---|---|
| **Admin** | Acceso completo a todos los módulos y campos |
| **Operador** | Acceso limitado: no ve registros VIP, campos teléfono/email ocultos en Conductores |
| **ViewerUnidades** | Sin acceso al módulo Conductores |

- Selector flotante (FAB) en esquina inferior derecha para cambiar de persona
- Los permisos se aplican en tiempo real al cambiar de perfil

### 6.4 Pipeline de Permisos en Listas Relacionadas

1. **Paso 1:** Verificar si el perfil tiene acceso al módulo fuente → si no, ocultar sección completa
2. **Paso 2:** Filtrar registros por reglas de acceso basadas en etiquetas → ocultar registros restringidos
3. **Paso 3:** Ocultar columnas donde el permiso del campo = `hidden` para el perfil actual
4. **Extra:** Si el campo de relación en sí está oculto (`hidden`), la sección completa se oculta

---

## 7. Listas Relacionadas (Related Lists V1)

### 7.1 Definición

Las listas relacionadas permiten mostrar registros de un módulo fuente que hacen referencia al registro actual (lookup).

### 7.2 Configuración

Se definen dentro de los formularios y se almacenan como `relatedLists` (jsonb):

| Propiedad | Descripción |
|---|---|
| `sourceModuleId` | ID del módulo que contiene los registros a listar |
| `sourceFieldKey` | Campo en el módulo fuente que almacena la referencia (lookup) |
| `displayColumns` | Campos a mostrar como columnas (por defecto: primeros 4 no bloqueados) |
| `sortBy` / `sortDir` | Orden inicial de los registros |
| `pageSize` | Registros por página |
| `isActive` | Si la lista está habilitada |
| `order` | Orden de aparición entre múltiples listas |

### 7.3 Mecanismo de Lookup

- Se buscan todos los registros del módulo fuente
- Se filtran donde `record.values[sourceFieldKey] === currentRecordId`
- Comparación por igualdad exacta del ID completo

### 7.4 Auto-descubrimiento (AutoRelatedLists)

El componente `AutoRelatedLists` descubre relaciones automáticamente:

1. **Listas explícitas:** Escanea formularios activos de todos los módulos. Si un formulario tiene `relatedLists` donde `sourceModuleId` coincide con el módulo actual, la muestra
2. **Lookups implícitos:** Busca campos de tipo `related_module` en todos los formularios. Si `linkedModule` coincide con el módulo actual, genera una lista relacionada automática

Esto significa que al agregar un campo "Unidad" en el módulo "Mantenimiento", la vista de detalle de Unidades mostrará automáticamente los registros de Mantenimiento relacionados.

### 7.5 Configuración en Template Builder

- Sección "Relaciones" en el catálogo con botón "Lista relacionada"
- Panel de configuración: selector de módulo, campo de lookup, columnas a mostrar, ordenamiento, paginación
- Las listas se guardan como parte del payload del formulario

### 7.6 Integración con Módulos de Sistema

- `AutoRelatedLists` se integra en UnitDetail, DeviceDetail y ZoneDetail
- Aparece antes de la sección de Notas
- Cuando el módulo fuente está inactivo, muestra badge "Inactivo" y mensaje informativo

---

## 8. Módulos de Sistema — Formularios

### 8.1 Comportamiento

Los módulos de sistema (Unidades, Dispositivos, Zonas) tienen campos base fijos que no se pueden eliminar:

| Módulo | Campos fijos | Campos bloqueados (locked) |
|---|---|---|
| **Unidades** | name, icon, description, plates, vin | — |
| **Dispositivos** | manufacturer, model, identifier, description, phone, password | manufacturer, model, identifier |
| **Zonas** | name, icon, description | — |

### 8.2 Campos Bloqueados (locked) en Dispositivos

Los campos `manufacturer` (Fabricante), `model` (Modelo) e `identifier` (Identificador) son campos de sistema con `locked: true`:

- **Fabricante** actúa internamente como el parser del dispositivo (no existe campo "Parser" separado)
- **Modelo** es una lista de sistema dependiente de Fabricante — las opciones cambian según el fabricante seleccionado:
  - Ruptela → FM-Eco4, FM-Pro4
  - Suntech → ST340, ST410
  - Teltonika → FMC130, FMB920, Generico
- Ambos campos se renderizan como selects con icono de enlace (listas de sistema)

**En el Template Builder:**
- No se pueden arrastrar (sin drag handle)
- No se pueden eliminar ni enviar a "Campos sin utilizar"
- No se pueden duplicar ni mover de sección
- No se pueden editar sus propiedades (sin menú de acciones)
- Se muestran con fondo gris (#F9FAFB), icono de candado y texto atenuado

**En el formulario de registro (DeviceForm):**
- En modo edición: se renderizan como `disabled` (solo lectura)
- En modo creación: son editables normalmente (el usuario los configura al crear el dispositivo)

**Campos semi-bloqueados (`semiLocked`):**
- `phone` (Teléfono) y `password` (Contraseña) tienen `semiLocked: 'toggle-required-only'`
- Se pueden mover entre secciones pero no se pueden eliminar
- Solo se puede alternar la propiedad "Requerido"

### 8.3 Área de Zona (Zonas)

El "Área de zona" (mapa/polígono/círculo) NO es un campo dentro del Template Builder:
- No aparece en el catálogo de campos ni en el canvas del builder
- Solo es visible en el formulario de registro (`ZoneForm`) y en la vista de detalle (`ZoneDetail`)
- Se renderiza en posición fija: panel derecho del formulario de zona (layout side-by-side)
- No se puede reordenar ni configurar desde el builder
- En ZoneForm: mock CSS con radio configurable
- En ZoneDetail: mapa real con react-leaflet (componente Circle)

### 8.4 Gestión de Formularios

- Siempre existe un formulario "Predeterminada" (ediciones persistidas en localStorage)
- Se pueden crear formularios personalizados (hasta 10 por módulo)
- Acciones disponibles: editar, activar/desactivar, eliminar (con confirmación), duplicar, renombrar
- Contador de formularios visible en el header

### 8.5 Editor de Formularios de Sistema

- Usa el mismo componente `TemplateBuilder` que los módulos personalizados
- Maneja automáticamente los campos fijos del sistema
- Permite reordenar campos y moverlos entre secciones (excepto campos `locked`)
- Persistencia en localStorage (clave: `sysModuleTemplates`)

### 8.6 Rutas del Editor

| Ruta | Descripción |
|---|---|
| `/nueva` | Crear nuevo formulario |
| `/default` | Editar formulario predeterminado |
| `/:templateId` | Editar formulario personalizado por ID |

**Nota:** Las rutas URL usan `/plantillas/` por compatibilidad técnica, pero la interfaz muestra "Formulario" / "Formularios".

---

## 9. Vista de Detalle del Registro

### 9.1 Estructura

- Header con título del registro (valor de `sys_name_id`), etiquetas, botón Editar y menú de opciones
- **Card único unificado** con todas las secciones dentro (diseño "merged")
- Las secciones se separan con divisores (`borderTop`) dentro del mismo card
- Cada sección tiene su título y grilla de 2 columnas
- La primera sección incluye la información de sistema (Creado por, Modificado por) como sub-sección con divisor
- Sidebar lateral con "Información del registro" como primer item de navegación

### 9.2 Detalle de Unidades (UnitDetail)

- Diseño unificado (no hay selección A/B de versión)
- Card único con secciones separadas por divisores
- Secciones fijas después del formulario: Odómetro, Listas Relacionadas, Notas, Etiquetas, Archivos Adjuntos
- Ubicación renderizada como enlace a Google Maps (no mapa embebido)
- Tabs laterales: General, Historial

### 9.3 Campos Especiales en Detalle

| Tipo de campo | Renderizado |
|---|---|
| **Ubicación (UnitDetail)** | Enlace a Google Maps con dirección o coordenadas (no mapa embebido) |
| **Ubicación (otros)** | Componente `LocationDisplay` con mapa (respeta `colSpan` configurado) |
| **Imagen/Archivo** | Enlaces compactos con icono de clip; click abre modal de previsualización |
| **Módulo relacionado** | Nombre del registro enlazado (lookup por ID) |
| **Checkbox** | "Sí" / "No" |
| **Array (multiselect)** | Valores separados por coma |
| **Fecha** | Formato localizado es-MX |

### 9.4 Información de Sistema

Integrada en la primera sección (no en card separada):
- Creado por + fecha
- Modificado por + fecha

---

## 10. Formulario de Registro

### 10.1 Estructura

- Header propio con título + botones Cancelar/Guardar
- Contenedor único con `border: 1px solid #f0f0f0, borderRadius: 8`
- Secciones separadas por `borderTop` dividers
- Grilla de 2 columnas
- No incluye sección de etiquetas (las etiquetas se gestionan desde la vista de detalle)

### 10.2 Selección de Formulario

- Al crear un nuevo registro, se puede seleccionar un formulario activo del módulo
- Selector con placeholder "Formulario..."
- Si no hay formularios activos, se muestra mensaje informativo

### 10.3 Resolución de Campos

- Los campos en secciones pueden ser objetos completos o IDs (strings)
- Se resuelven contra `template.fields` usando helper `resolveFields()`
- Campos con `locked: true` se omiten (excepto `sys_name_id` en modo manual)
- En modo autonumeración, `sys_name_id` se renderiza como `<div style={{display:'none'}} />` para preservar posiciones de grilla

### 10.4 Reglas de Ancho de Campos

| Condición | Comportamiento |
|---|---|
| `field.colSpan === 2` | Ancho completo (gridColumn: 1 / -1) |
| `field.type === 'textarea'` | Ancho completo automático |
| `field.type === 'location'` | **No** se expande automáticamente — respeta `colSpan` configurado |
| Cualquier otro campo | Una columna (media grilla) |

### 10.5 Validación

- Campos requeridos: se validan antes de guardar con mensaje de error
- Campos de selección: requieren al menos una opción definida
- Archivos: validación de tipo y tamaño (20 MB máximo, 5 archivos máximo)

---

## 11. Clave de Identificación (Identification Key)

- Auto-generada desde el label del campo mediante `generateKey()`
- Editable en la sección "Avanzado" del modal de propiedades del campo
- Columna "Clave" toggleable en CustomModuleDetail y SystemModuleDetail via "Personalizar columnas"
- Usada internamente como `field.key` para almacenar valores en `record.values`

---

## 12. Impacto en Otras Secciones de la Plataforma

### 12.1 Navegación Superior

- Los módulos personalizados activos aparecen como items dinámicos en el menú superior
- Los módulos inactivos se ocultan de la navegación principal (pero siguen accesibles desde la sección de configuración, pestaña "Inactivos")
- Se agrupan bajo "Más" si exceden el espacio disponible

### 12.2 Permisos de Perfil (ProfilePermissions)

- Al crear un módulo, se genera automáticamente una sección dinámica en la configuración de permisos de cada perfil
- Permite configurar acceso al módulo por perfil
- Incluye permiso "Guardar Formulario" para controlar quién puede crear/editar formularios

### 12.3 Control de Acceso (AccessControlForm + ScopeDetail)

- Al crear un módulo, se genera automáticamente un selector de módulo en las reglas de acceso
- Permite configurar reglas de visibilidad por scope (VIEW_ALL, filtrado por etiquetas, etc.)

### 12.4 Módulos de Sistema (UnitDetail, DeviceDetail, ZoneDetail)

- Las listas relacionadas de módulos personalizados se descubren automáticamente
- Se renderizan antes de la sección de Notas
- Respetan el pipeline de permisos completo

---

## 13. Referencia Técnica Rápida

### 13.1 Archivos Clave

| Archivo | Responsabilidad |
|---|---|
| `client/src/pages/config/TemplateBuilder.tsx` | Constructor de formularios (drag & drop) |
| `client/src/pages/config/CustomModuleDetail.tsx` | Detalle del módulo: formularios, etiquetas, campos, uso |
| `client/src/pages/config/CustomModulesList.tsx` | Lista de módulos (activos/inactivos) |
| `client/src/pages/config/CustomModuleTemplateEditor.tsx` | Editor de formularios para módulos personalizados |
| `client/src/pages/config/SystemModuleDetail.tsx` | Detalle y formularios de módulos de sistema |
| `client/src/pages/custom-modules/ModuleRecordForm.tsx` | Formulario para crear/editar registros |
| `client/src/pages/custom-modules/ModuleRecordDetail.tsx` | Vista de detalle de un registro |
| `client/src/pages/content/UnitDetail.tsx` | Vista de detalle de unidad (diseño unificado, ex-Versión B) |
| `client/src/pages/content/DeviceForm.tsx` | Formulario de dispositivo (campos bloqueados en edición) |
| `client/src/pages/content/DeviceDetail.tsx` | Vista de detalle de dispositivo |
| `client/src/lib/customModulesStore.ts` | Store Zustand para estado global de módulos |
| `client/src/lib/demoAccessContext.tsx` | Contexto de demo con 3 perfiles de acceso |
| `client/src/components/common/RelatedListSection.tsx` | Componente de listas relacionadas |
| `client/src/components/common/LocationPicker.tsx` | Selector de ubicación con mapa interactivo |
| `shared/schema.ts` | Esquema de base de datos (Drizzle ORM) |
| `server/routes.ts` | API REST endpoints |
| `server/storage.ts` | Capa de acceso a datos |
| `server/autoSeed.ts` | Datos semilla para desarrollo |

### 13.2 Claves de Settings por Tipo de Campo

| Campo | Clave de setting | Descripción |
|---|---|---|
| Imagen/Archivo | `settings.allowMultiple` | Permitir múltiples archivos (NO usar `multipleFiles`) |
| Usuario(s) | `settings.multipleUsers` | Permitir seleccionar múltiples usuarios |
| Número | `settings.numberType`, `settings.maxDigits`, `settings.allowNegative`, `settings.showSeparator` | Configuración numérica |
| Moneda | `settings.maxDigits`, `settings.decimals`, `settings.rounding`, `settings.allowNegative` | Configuración monetaria |
| Selección | `settings.render` | Modo de renderizado: `'dropdown'` o `'radio'` |

### 13.3 Orden de Ejecución de Seeds

`autoSeed.ts` ejecuta en este orden:
1. `seedRulesIfEmpty` → Reglas de evento
2. `seedUnitsDevicesZonesIfEmpty` → Datos de módulos de sistema
3. `seedNotificationDataIfEmpty` → Plantillas de notificación y notificaciones
4. `seedCustomModulesIfEmpty` → Módulos personalizados de demo

---

*Documento actualizado el 28 de febrero de 2026 — Numaris/NEXT Prototipo V1*
