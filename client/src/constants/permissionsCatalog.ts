
// This catalog defines the structure of permissions for the application.
// Based on the "A) DEFINIR NUEVO CATÁLOGO DE PERMISOS" requirement.

export interface PermissionDefinition {
  value: string;
  label: string;
  isDanger?: boolean; // Recommended to show warning or separate group
}

export interface ModuleDefinition {
  key: string;
  label: string;
  description?: string;
  actions: PermissionDefinition[];
}

export interface PermissionSection {
  key: string;
  title: string;
  subtitle: string;
  modules: ModuleDefinition[];
}

export const NEW_PERMISSIONS_CATALOG: PermissionSection[] = [
  // A) Permisos de configuración
  {
    key: 'config',
    title: 'Permisos de configuración',
    subtitle: 'Gestión de sistema, logs y herramientas de gobernanza',
    modules: [
      {
        key: 'logs',
        label: 'Logs de sistema',
        actions: [
          { value: 'read', label: 'Leer' },
          { value: 'export', label: 'Exportar' },
        ]
      },
      {
        key: 'commands_cfg',
        label: 'Comandos (Configuración)',
        actions: [
          { value: 'read_catalog', label: 'Leer Catálogo' },
          { value: 'view_global_history', label: 'Ver Historial Global' },
          { value: 'authorize_exec', label: 'Autorizar Ejecución' },
        ]
      },
      {
        key: 'sensors',
        label: 'Sensores',
        actions: [
          { value: 'read', label: 'Leer' },
          { value: 'create', label: 'Crear' },
          { value: 'update', label: 'Editar' },
          { value: 'delete', label: 'Eliminar' },
        ]
      },
      {
        key: 'geocoding',
        label: 'Geocoding',
        actions: [
          { value: 'read', label: 'Leer' },
          { value: 'create', label: 'Crear' },
          { value: 'update', label: 'Editar' },
          { value: 'delete', label: 'Eliminar' },
        ]
      },
      {
        key: 'support',
        label: 'Tickets de soporte',
        actions: [
          { value: 'read', label: 'Leer' },
          { value: 'create', label: 'Crear' },
          { value: 'reply', label: 'Responder' },
          { value: 'close_reopen', label: 'Cerrar/Reabrir' },
          { value: 'view_activity', label: 'Ver Actividad/Cambios' },
          { value: 'admin', label: 'Administrar' },
        ]
      },
    ]
  },

  // B) Permisos en módulos (operación)
  {
    key: 'operation',
    title: 'Permisos en módulos (operación)',
    subtitle: 'Acceso a funcionalidades operativas diarias',
    modules: [
      {
        key: 'monitoring',
        label: 'Monitoreo',
        actions: [
          { value: 'read', label: 'Leer' },
          { value: 'view_tags', label: 'Ver Etiquetas' },
          { value: 'view_notes', label: 'Ver Notas' },
        ]
      },
      {
        key: 'units',
        label: 'Unidades',
        actions: [
          { value: 'read', label: 'Leer' },
          { value: 'create', label: 'Crear' },
          { value: 'update', label: 'Editar' },
          { value: 'advanced_config', label: 'Configuración Avanzada' },
          { value: 'delete', label: 'Eliminar' },
          { value: 'share_location', label: 'Compartir Ubicación' },
          { value: 'view_tags', label: 'Ver Etiquetas' },
          { value: 'view_notes', label: 'Ver Notas' },
          { value: 'view_sensors', label: 'Ver Sensores' },
          { value: 'view_attachments', label: 'Ver Archivos Adjuntos' },
        ]
      },
      {
        key: 'devices',
        label: 'Dispositivos',
        actions: [
          { value: 'read', label: 'Leer' },
          { value: 'create_link', label: 'Crear/Vincular' },
          { value: 'update', label: 'Editar' },
          { value: 'delete_unlink', label: 'Eliminar/Desvincular' },
          { value: 'view_commands', label: 'Ver Comandos' },
          { value: 'view_tags', label: 'Ver Etiquetas' },
          { value: 'view_notes', label: 'Ver Notas' },
          { value: 'view_attachments', label: 'Ver Archivos Adjuntos' },
        ]
      },
      {
        key: 'zones',
        label: 'Zonas',
        actions: [
          { value: 'read', label: 'Leer' },
          { value: 'create', label: 'Crear' },
          { value: 'update', label: 'Editar' },
          { value: 'delete', label: 'Eliminar' },
          { value: 'view_tags', label: 'Ver Etiquetas' },
          { value: 'view_notes', label: 'Ver Notas' },
          { value: 'view_attachments', label: 'Ver Archivos Adjuntos' },
        ]
      },
      {
        key: 'rules',
        label: 'Reglas de evento',
        actions: [
          { value: 'read', label: 'Leer' },
          { value: 'create', label: 'Crear' },
          { value: 'duplicate', label: 'Duplicar' },
          { value: 'update', label: 'Editar' },
          { value: 'delete', label: 'Eliminar', isDanger: true }, // "Recomendado desactivar en V1"
          { value: 'toggle_active', label: 'Activar/Desactivar' },
          { value: 'view_tags', label: 'Ver Etiquetas' },
          { value: 'view_notes', label: 'Ver Notas' },
          { value: 'view_attachments', label: 'Ver Archivos Adjuntos' },
        ]
      },
      {
        key: 'events',
        label: 'Eventos',
        actions: [
          { value: 'read', label: 'Leer' },
          { value: 'change_status', label: 'Cambiar Estado' },
          { value: 'change_priority', label: 'Cambiar Prioridad' },
          { value: 'export', label: 'Exportar' },
          { value: 'view_tags', label: 'Ver Etiquetas' },
          { value: 'view_notes', label: 'Ver Notas' },
        ]
      },
      {
        key: 'reports',
        label: 'Reportes',
        actions: [
          { value: 'read', label: 'Leer' },
          { value: 'generate', label: 'Generar' },
          { value: 'export', label: 'Exportar' },
          { value: 'save_template', label: 'Guardar Plantilla' },
          { value: 'view_tags', label: 'Ver Etiquetas' },
        ]
      },
    ]
  },

  // C) Permisos generales (transversales)
  {
    key: 'transversal',
    title: 'Permisos generales (transversales)',
    subtitle: 'Funcionalidades globales aplicables a múltiples módulos',
    modules: [
      {
        key: 'tags_global',
        label: 'Etiquetas (Global)',
        actions: [
          { value: 'read_catalog', label: 'Leer Catálogo' },
          { value: 'create', label: 'Crear' },
          { value: 'update', label: 'Editar' },
          { value: 'delete', label: 'Eliminar' },
          { value: 'assign', label: 'Asignar' },
          { value: 'unassign', label: 'Desasignar' },
          { value: 'manage_types', label: 'Gestionar Tipos' },
        ]
      },
      {
        key: 'notes_global',
        label: 'Notas (Global)',
        actions: [
          { value: 'read', label: 'Leer' },
          { value: 'create', label: 'Crear' },
          { value: 'edit_own', label: 'Editar Propias' },
          { value: 'delete_own', label: 'Eliminar Propias' },
          { value: 'edit_any', label: 'Editar Cualquiera', isDanger: true }, // (admin)
          { value: 'delete_any', label: 'Eliminar Cualquiera', isDanger: true }, // (admin)
        ]
      },
      {
        key: 'attachments_global',
        label: 'Archivos Adjuntos (Global)',
        actions: [
          { value: 'read', label: 'Leer' },
          { value: 'attach', label: 'Adjuntar' },
          { value: 'download', label: 'Descargar' },
          { value: 'delete', label: 'Eliminar' },
        ]
      },
      {
        key: 'commands_exec',
        label: 'Comandos (Ejecución)',
        actions: [
          { value: 'execute', label: 'Ejecutar' },
          { value: 'cancel', label: 'Cancelar' },
          { value: 'view_history', label: 'Ver Historial' },
        ]
      },
    ]
  }
];
