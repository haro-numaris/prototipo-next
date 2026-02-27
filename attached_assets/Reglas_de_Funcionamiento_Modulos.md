# Reglas de Funcionamiento — Módulos Personalizados y Módulos de Sistema
## Numaris/NEXT — Prototipo V1

---

## 1. Visión General

El sistema de módulos permite extender la plataforma más allá de los módulos de sistema predefinidos (Unidades, Dispositivos, Zonas). Los administradores pueden crear módulos personalizados con sus propias estructuras de datos, plantillas de formulario, etiquetas, permisos y relaciones.

### Tipos de Módulos

| Característica | Módulos de Sistema | Módulos Personalizados |
|---|---|---|
| Ejemplos | Unidades, Dispositivos, Zonas | Conductores, Contratos, Multas, etc. |
| Campos base | Fijos y bloqueados (no se eliminan) | Definidos por el usuario |
| Almacenamiento de plantillas | localStorage | Base de datos (API REST) |
| Creación | Pre-existentes en el sistema | Creados por administradores |
| API | Endpoints específicos (/api/units, etc.) | Endpoints genéricos (/api/custom-modules/*) |
| Límite | 3 (fijos) | Hasta 25 módulos |

---

## 2. Ciclo de Vida de un Módulo Personalizado

### 2.1 Creación (Flujo de 2 pasos)

**Paso 1 — Plantilla base (Template Builder):**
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
| **INACTIVE** | Oculto de la navegación y listas relacionadas, registros preservados |

**Desactivar un módulo:**
- Establece `status = 'INACTIVE'`, `active = false`
- Registra `inactivatedAt` e `inactivatedBy`
- Las listas relacionadas muestran badge "Inactivo" en lugar de datos
- Se puede entrar al detalle del módulo desde la lista para reactivarlo

**Activar un módulo:**
- Restaura `status = 'ACTIVE'`, `active = true`
- Re-habilita todas las funcionalidades

### 2.3 Eliminación del Módulo

**Condiciones para eliminar:**
- El módulo **no debe tener registros** creados
- El módulo **no debe estar referenciado** por campos `related_module` de otros módulos

**Si se cumplen las condiciones, la eliminación es cascada:**
1. Todos los registros (`module_records`)
2. Todas las plantillas (`module_templates`)
3. Todas las etiquetas (`tag_definitions`)
4. Todos los permisos de perfil (`profile_module_permissions`)
5. Todas las configuraciones de acceso (`access_rule_module_configs`)
6. El módulo en sí (`custom_modules`)

**Si tiene registros o está referenciado:** el botón "Eliminar módulo" aparece deshabilitado con la razón visible (ej. "tiene registros", "referenciado").

---

## 3. Template Builder (Constructor de Plantillas)

### 3.1 Interfaz

- **Panel izquierdo:** Catálogo de campos organizados por categorías
  - Responsive: se colapsa a botón "Campos" en pantallas < 768px
  - Sección "Recientes" (últimos 6 tipos usados, persistido en localStorage)
  - Modal "Explorar campos" con búsqueda y click-para-agregar
  - Acordeón "Campos sin utilizar" al fondo
- **Centro:** Canvas con secciones ordenables y grilla de 2 columnas
- **Configuración de campo:** Se abre en modal al hacer click en un campo

### 3.2 Secciones

- Cada plantilla se divide en secciones (`SectionDefinition`)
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

**Comportamiento en formulario:**
- Estado vacío: Dragger (arrastrar y soltar)
- Con archivos: Lista compacta con thumbnail (imagen) o icono (archivo), nombre, tamaño y botón eliminar
- Botón "+ Agregar imagen/archivo" al final (sin borde ni icono)
- Max height 140px con scroll interno cuando hay 3+ archivos

**Comportamiento en vista de detalle:**
- Archivos se muestran como enlaces con icono de clip
- Click abre modal de previsualización (imágenes se muestran inline, otros archivos ofrecen botón de descarga)

#### Relación
| Tipo | Configuración específica |
|---|---|
| **Usuario(s)** | Permitir múltiples usuarios (carga usuarios reales de `/api/users`) |
| **Módulo relacionado** | Módulo destino, Campo de búsqueda, Modo de visualización |

#### Ubicación
| Tipo | Configuración específica |
|---|---|
| **Ubicación** | Mapa interactivo (react-leaflet + OpenStreetMap), geocodificación Nominatim, marcador arrastrable |

- Valor almacenado como `{address, lat, lng}`
- Ocupa ancho completo en la grilla (gridColumn: 1 / -1)
- Botones "Ubicación actual" y "Limpiar"

### 4.2 Configuración Común de Todos los Campos

| Propiedad | Descripción |
|---|---|
| **Nombre del campo** (label) | Etiqueta visible en el formulario |
| **Requerido** | Campo obligatorio para guardar el registro |
| **No duplicados** | Impide valores repetidos (solo tipos compatibles) |
| **Mostrar ayuda** | Texto de ayuda visible debajo del campo |
| **Clave de identificación** | Auto-generada desde el label, editable en sección "Avanzado" |
| **colSpan** | 1 (media columna) o 2 (ancho completo) |

### 4.3 Campos sin Utilizar (Soft Delete)

Cuando un campo se elimina del formulario:
- Se mueve a la sección colapsable "Campos sin utilizar"
- **Restaurar:** devuelve el campo al formulario
- **Eliminar permanente sin datos:** confirmación simple
- **Eliminar permanente con datos:** confirmación fuerte con checkbox de irreversibilidad
- **Campos de módulo relacionado:** advertencia adicional sobre eliminación de referencias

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
- Se asignan a plantillas específicas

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

Cada campo en una plantilla puede tener permisos específicos por perfil:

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

Se definen dentro de las plantillas y se almacenan como `relatedLists` (jsonb):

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

1. **Listas explícitas:** Escanea plantillas activas de todos los módulos. Si una plantilla tiene `relatedLists` donde `sourceModuleId` coincide con el módulo actual, la muestra
2. **Lookups implícitos:** Busca campos de tipo `related_module` en todas las plantillas. Si `linkedModule` coincide con el módulo actual, genera una lista relacionada automática

Esto significa que al agregar un campo "Unidad" en el módulo "Mantenimiento", la vista de detalle de Unidades mostrará automáticamente los registros de Mantenimiento relacionados.

### 7.5 Configuración en Template Builder

- Sección "Relaciones" en el catálogo con botón "Lista relacionada"
- Panel de configuración: selector de módulo, campo de lookup, columnas a mostrar, ordenamiento, paginación
- Las listas se guardan como parte del payload de la plantilla

### 7.6 Integración con Módulos de Sistema

- `AutoRelatedLists` se integra en UnitDetail, DeviceDetail y ZoneDetail
- Aparece antes de la sección de Notas
- Cuando el módulo fuente está inactivo, muestra badge "Inactivo" y mensaje informativo

---

## 8. Módulos de Sistema — Plantillas

### 8.1 Comportamiento

Los módulos de sistema (Unidades, Dispositivos, Zonas) tienen campos base fijos que no se pueden eliminar:

| Módulo | Campos fijos |
|---|---|
| **Unidades** | name, icon, description, plates, vin |
| **Dispositivos** | manufacturer, model, identifier, phone, password |
| **Zonas** | name, icon, description |

### 8.2 Gestión de Plantillas

- Siempre existe una plantilla "Predeterminada" (ediciones persistidas en localStorage)
- Se pueden crear plantillas personalizadas (hasta 10 por módulo)
- Acciones disponibles: editar, activar/desactivar, eliminar (con confirmación)
- Contador de plantillas visible en el header

### 8.3 Editor de Plantillas de Sistema

- Usa el mismo componente `TemplateBuilder` que los módulos personalizados
- Maneja automáticamente los campos fijos del sistema
- Permite reordenar campos y moverlos entre secciones
- Persistencia en localStorage (clave: `sysModuleTemplates`)

### 8.4 Rutas del Editor

| Ruta | Descripción |
|---|---|
| `/nueva` | Crear nueva plantilla |
| `/default` | Editar plantilla predeterminada |
| `/:templateId` | Editar plantilla personalizada por ID |

---

## 9. Vista de Detalle del Registro

### 9.1 Estructura

- Header con título del registro (valor de `sys_name_id`), etiquetas, botón Editar y menú de opciones
- Secciones con cards separadas, cada una con título y grilla de 2 columnas
- La primera sección incluye la información de sistema (Creado por, Modificado por) como sub-sección con divisor

### 9.2 Campos Especiales en Detalle

| Tipo de campo | Renderizado |
|---|---|
| **Ubicación** | Componente `LocationDisplay` con mapa (ancho completo) |
| **Imagen/Archivo** | Enlaces con icono de clip; click abre modal de previsualización |
| **Módulo relacionado** | Nombre del registro enlazado (lookup por ID) |
| **Checkbox** | "Sí" / "No" |
| **Array (multiselect)** | Valores separados por coma |
| **Fecha** | Formato localizado es-MX |

### 9.3 Información de Sistema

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

### 10.2 Resolución de Campos

- Los campos en secciones pueden ser objetos completos o IDs (strings)
- Se resuelven contra `template.fields` usando helper `resolveFields()`
- Campos con `locked: true` se omiten (excepto `sys_name_id` en modo manual)
- En modo autonumeración, `sys_name_id` se muestra como input deshabilitado con "(Auto)"

### 10.3 Validación

- Campos requeridos: se validan antes de guardar con mensaje de error
- Campos de selección: requieren al menos una opción definida
- Archivos: validación de tipo y tamaño (20 MB máximo)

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
- Los módulos inactivos se ocultan de la navegación
- Se agrupan bajo "Más" si exceden el espacio disponible

### 12.2 Permisos de Perfil (ProfilePermissions)

- Al crear un módulo, se genera automáticamente una sección dinámica en la configuración de permisos de cada perfil
- Permite configurar acceso al módulo por perfil

### 12.3 Control de Acceso (AccessControlForm + ScopeDetail)

- Al crear un módulo, se genera automáticamente un selector de módulo en las reglas de acceso
- Permite configurar reglas de visibilidad por scope (VIEW_ALL, filtrado por etiquetas, etc.)

### 12.4 Módulos de Sistema (UnitDetail, DeviceDetail, ZoneDetail)

- Las listas relacionadas de módulos personalizados se descubren automáticamente
- Se renderizan antes de la sección de Notas
- Respetan el pipeline de permisos completo

---

*Documento generado el 27 de febrero de 2026 — Numaris/NEXT Prototipo V1*
