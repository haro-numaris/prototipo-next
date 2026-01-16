import React, { useState } from 'react';
import { 
  Switch, Select, Typography, Tag, Space, Popover, Divider, Tooltip, Tabs, Collapse, Checkbox, Row, Col, Card
} from 'antd';
import { LockOutlined, DownOutlined, UpOutlined, CarOutlined, MobileOutlined, EnvironmentOutlined, BellOutlined, FileTextOutlined, ToolOutlined, TagsOutlined, PaperClipOutlined, PlayCircleOutlined, SafetyCertificateOutlined, UserOutlined, QuestionCircleOutlined, DatabaseOutlined, HistoryOutlined } from '@ant-design/icons';
import { ConfigSection, FormHelperText } from '../common/ConfigComponents';
import { useAuth } from '../../lib/authContext';
import { INITIAL_DATA } from '../../lib/mockData';

const { Text, Title } = Typography;
const { Panel } = Collapse;

export type AccessLevel = 'none' | 'read' | 'edit' | 'full' | 'custom';

export interface ModulePermission {
  moduleKey: string;
  enabled: boolean;
  level: AccessLevel;
  granted: string[];
  custom?: {
    [key: string]: boolean;
  };
  assignableProfiles?: string[]; // IDs of profiles that can be assigned
}

export interface ModuleDefinition {
  key: string;
  label: string;
  description?: string;
  actions: { label: string; value: string }[];
}

export interface PermissionSection {
  key: string;
  title: string;
  subtitle: string;
  modules: ModuleDefinition[];
}

// Helper to get icon for module
const getModuleIcon = (key: string) => {
  const icons: Record<string, React.ReactNode> = {
    monitoring: <DatabaseOutlined />,
    units: <CarOutlined />,
    devices: <MobileOutlined />,
    zones: <EnvironmentOutlined />,
    events: <BellOutlined />,
    reports: <FileTextOutlined />,
    rules: <SafetyCertificateOutlined />,
    templates: <FileTextOutlined />,
    users: <UserOutlined />,
    logs: <HistoryOutlined />,
    gov_commands: <ToolOutlined />,
    sensors: <ToolOutlined />,
    geocoding: <EnvironmentOutlined />,
    support: <QuestionCircleOutlined />,
    gov_tags: <TagsOutlined />,
    gov_notes: <FileTextOutlined />,
    gov_attachments: <PaperClipOutlined />,
    commands_exec: <PlayCircleOutlined />,
  };
  return icons[key] || <DatabaseOutlined />;
};

const getModuleDescription = (key: string) => {
  const descriptions: Record<string, string> = {
    monitoring: 'Visualización en tiempo real y rastreo',
    units: 'Gestionar vehículos y activos',
    devices: 'Administrar dispositivos GPS',
    zones: 'Geocercas y puntos de interés',
    events: 'Gestión de alertas y notificaciones',
    reports: 'Generación y exportación de datos',
    rules: 'Configuración de reglas de negocio',
    users: 'Gestión de usuarios de la plataforma',
    logs: 'Auditoría y registros del sistema',
    gov_commands: 'Gestionar catálogo de comandos',
    sensors: 'Configuración de sensores',
    support: 'Gestión de tickets de ayuda',
    gov_tags: 'Gestionar etiquetas del sistema',
    gov_notes: 'Gestionar notas y comentarios',
    gov_attachments: 'Gestionar archivos adjuntos',
    commands_exec: 'Ejecución de comandos en dispositivos',
  };
  return descriptions[key] || 'Configuración del módulo';
};

export const PERMISSION_SECTIONS: PermissionSection[] = [
  {
    key: 'modules',
    title: 'Permisos por módulo',
    subtitle: 'Acceso a módulos operativos',
    modules: [
      { 
        key: 'monitoring', 
        label: 'Monitoreo',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Ver Etiquetas', value: 'view_tags' },
          { label: 'Ver Notas', value: 'view_notes' },
        ]
      },
      { 
        key: 'units', 
        label: 'Unidades',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Config. Avanzada', value: 'advanced_config' },
          { label: 'Eliminar', value: 'delete' },
          { label: 'Compartir Ubicación', value: 'share_location' },
          { label: 'Ver Etiquetas', value: 'view_tags' },
          { label: 'Ver Notas', value: 'view_notes' },
          { label: 'Ver Sensores', value: 'view_sensors' },
          { label: 'Ver Adjuntos', value: 'view_attachments' },
        ]
      },
      { 
        key: 'devices', 
        label: 'Dispositivos',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Crear/Vincular', value: 'create_link' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar/Desvincular', value: 'delete_unlink' },
          { label: 'Ver Comandos', value: 'view_commands' },
          { label: 'Ver Etiquetas', value: 'view_tags' },
          { label: 'Ver Notas', value: 'view_notes' },
          { label: 'Ver Adjuntos', value: 'view_attachments' },
        ]
      },
      { 
        key: 'zones', 
        label: 'Zonas',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
          { label: 'Ver Etiquetas', value: 'view_tags' },
          { label: 'Ver Notas', value: 'view_notes' },
          { label: 'Ver Adjuntos', value: 'view_attachments' },
        ]
      },
      { 
        key: 'rules', 
        label: 'Reglas de evento',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Duplicar', value: 'duplicate' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
          { label: 'Activar/Desactivar', value: 'toggle_active' },
          { label: 'Ver Etiquetas', value: 'view_tags' },
          { label: 'Ver Notas', value: 'view_notes' },
          { label: 'Ver Adjuntos', value: 'view_attachments' },
        ]
      },
      { 
        key: 'events', 
        label: 'Eventos',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Cambiar Estado', value: 'change_status' },
          { label: 'Cambiar Prioridad', value: 'change_priority' },
          { label: 'Exportar', value: 'export' },
          { label: 'Ver Etiquetas', value: 'view_tags' },
          { label: 'Ver Notas', value: 'view_notes' },
        ]
      },
      { 
        key: 'reports', 
        label: 'Reportes',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Generar', value: 'generate' },
          { label: 'Exportar', value: 'export' },
          { label: 'Guardar Plantilla', value: 'save_template' },
          { label: 'Ver Etiquetas', value: 'view_tags' },
        ]
      },
    ]
  },
  {
    key: 'transversal',
    title: 'Permisos transversales',
    subtitle: 'Funcionalidades globales',
    modules: [
      { 
        key: 'gov_tags', 
        label: 'Etiquetas',
        actions: [
          { label: 'Leer Catálogo', value: 'read_catalog' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
          { label: 'Asignar', value: 'assign' },
          { label: 'Desasignar', value: 'unassign' },
          { label: 'Gestionar Tipos', value: 'manage_types' },
        ]
      },
      { 
        key: 'gov_notes', 
        label: 'Notas',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar Propias', value: 'edit_own' },
          { label: 'Eliminar Propias', value: 'delete_own' },
          { label: 'Editar Cualquiera', value: 'edit_any' },
          { label: 'Eliminar Cualquiera', value: 'delete_any' },
        ]
      },
      {
        key: 'gov_attachments',
        label: 'Archivos Adjuntos',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Adjuntar', value: 'upload' },
          { label: 'Descargar', value: 'download' },
          { label: 'Eliminar', value: 'delete' },
        ]
      },
      { 
        key: 'commands_exec', 
        label: 'Comandos (Ejecución)',
        actions: [
          { label: 'Ejecutar', value: 'execute' },
          { label: 'Cancelar', value: 'cancel' },
          { label: 'Ver Historial', value: 'view_history' },
        ]
      },
    ]
  },
  {
    key: 'system',
    title: 'Permisos de configuración',
    subtitle: 'Logs, reportes y configuración del sistema',
    modules: [
      { 
        key: 'logs', 
        label: 'Logs de sistema',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Exportar', value: 'export' },
        ]
      },
      { 
        key: 'gov_commands', 
        label: 'Configuración de comandos',
        actions: [
          { label: 'Ver', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Duplicar', value: 'duplicate' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
        ]
      },
      { 
        key: 'sensors', 
        label: 'Sensores',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
        ]
      },
      { 
        key: 'support', 
        label: 'Tickets de soporte',
        actions: [
          { label: 'Ver todos los tickets', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Eliminar', value: 'delete' },
        ]
      },
    ]
  },
];

export function getGrantedText(module: ModuleDefinition, custom?: { [key: string]: boolean }): string {
  if (!custom) return '—';
  const granted = module.actions.filter(a => custom[a.value]).map(a => a.label);
  return granted.length > 0 ? granted.join(', ') : '—';
}

export function getDefaultCustom(level: AccessLevel, module: ModuleDefinition): { [key: string]: boolean } {
  const custom: { [key: string]: boolean } = {};
  module.actions.forEach(a => {
    if (level === 'none') custom[a.value] = false;
    else if (level === 'read') custom[a.value] = a.value === 'read' || a.value === 'read_catalog';
    else if (level === 'edit') {
      const editActions = [
        'read', 'create', 'update', 'read_catalog', 'create_link', 'reply', 'change_status', 
        'generate', 'assign', 'upload', 'edit_own', 'execute'
      ];
      custom[a.value] = editActions.includes(a.value);
    }
    else if (level === 'full') custom[a.value] = true;
    else custom[a.value] = false;
  });
  return custom;
}

interface PermissionModuleRowProps {
  module: ModuleDefinition;
  permission: ModulePermission;
  onChange?: (permission: ModulePermission) => void;
  readOnly?: boolean;
}

const PermissionModuleRow: React.FC<PermissionModuleRowProps> = ({ 
  module, 
  permission, 
  onChange, 
  readOnly = false
}) => {
  const { currentUser } = useAuth();
  
  const isProfilesModule = module.key === 'profiles';
  const isAdmin = currentUser?.isAdmin; 
  const isRestricted = isProfilesModule && !isAdmin;

  const handleToggle = (checked: boolean) => {
    if (!onChange || isRestricted) return;
    if (checked) {
      const defaultCustom = getDefaultCustom('read', module);
      onChange({
        ...permission,
        enabled: true,
        level: 'custom',
        granted: getGrantedText(module, defaultCustom).split(', '),
        custom: defaultCustom
      });
    } else {
      onChange({
        ...permission,
        enabled: false,
        level: 'none',
        granted: [],
        custom: getDefaultCustom('none', module)
      });
    }
  };

  const handleCustomChange = (value: string, checked: boolean) => {
    if (readOnly || isRestricted || !onChange) return;
    
    const newCustom = { ...permission.custom, [value]: checked };
    
    // Auto-enable read if other actions are enabled
    if (checked && !newCustom['read'] && !newCustom['read_catalog']) {
       if (module.actions.some(a => a.value === 'read')) {
         newCustom['read'] = true;
       } else if (module.actions.some(a => a.value === 'read_catalog')) {
         newCustom['read_catalog'] = true;
       }
    }
    
    const hasAnySelected = Object.values(newCustom).some(v => v);
    
    onChange({
      ...permission,
      enabled: hasAnySelected, 
      level: hasAnySelected ? 'custom' : 'none',
      granted: getGrantedText(module, newCustom).split(', '),
      custom: newCustom
    });
  };

  const CRUD_KEYS = ['read', 'create', 'update', 'delete', 'read_catalog', 'duplicate'];
  
  const crudActions = module.actions.filter(a => CRUD_KEYS.includes(a.value));
  const extraActions = module.actions.filter(a => !CRUD_KEYS.includes(a.value));
  
  const canAssignProfile = module.key === 'users' && permission.custom?.['assign_profile'];

  const handleAssignableProfilesChange = (profileIds: string[]) => {
     if (onChange) {
         onChange({
             ...permission,
             assignableProfiles: profileIds
         });
     }
  };
  
  const genExtra = () => (
    <div onClick={e => e.stopPropagation()}>
      {isRestricted ? (
         <Tooltip title="Solo administradores pueden gestionar permisos de perfiles">
           <Switch 
             checked={permission.enabled} 
             disabled={true}
             size="small"
           />
         </Tooltip>
      ) : (
        <Switch 
          checked={permission.enabled} 
          onChange={handleToggle}
          disabled={readOnly}
          size="small"
        />
      )}
    </div>
  );

  return (
    <div style={{ marginBottom: 16 }}>
      <Collapse 
        defaultActiveKey={permission.enabled ? [module.key] : []}
        expandIconPosition="end"
        style={{ background: '#fff' }}
        className="permission-card"
      >
        <Panel 
          key={module.key}
          header={
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ 
                width: 32, height: 32, 
                borderRadius: '50%', 
                background: '#f5f5f5', 
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#666'
              }}>
                {getModuleIcon(module.key)}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <Text strong>{module.label}</Text>
                <Text type="secondary" style={{ fontSize: 12 }}>{getModuleDescription(module.key)}</Text>
              </div>
            </div>
          }
          extra={genExtra()}
        >
          {/* Detailed Configuration (CRUD) */}
          {crudActions.length > 0 && (
            <div style={{ marginBottom: 16, paddingBottom: 16, borderBottom: extraActions.length > 0 ? '1px solid #f0f0f0' : 'none' }}>
              <Row align="middle" gutter={[16, 16]}>
                <Col flex="200px">
                  <Text strong style={{ fontSize: 13 }}>Configuración detallada</Text>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>Selecciona las opciones básicas</div>
                </Col>
                <Col flex="auto">
                  <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    {crudActions.map(action => (
                      <Checkbox 
                        key={action.value}
                        checked={permission.custom?.[action.value]}
                        onChange={e => handleCustomChange(action.value, e.target.checked)}
                        disabled={!permission.enabled || readOnly || isRestricted}
                      >
                        {action.label}
                      </Checkbox>
                    ))}
                  </div>
                </Col>
              </Row>
            </div>
          )}

          {/* Extra Actions */}
          {extraActions.length > 0 && (
             <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {extraActions.map(action => (
                  <div key={action.value} style={{ display: 'flex', alignItems: 'center' }}>
                    <Checkbox
                      checked={permission.custom?.[action.value]}
                      onChange={e => handleCustomChange(action.value, e.target.checked)}
                      disabled={!permission.enabled || readOnly || isRestricted}
                    >
                      {action.label}
                    </Checkbox>
                    {action.value === 'assign_profile' && canAssignProfile && (
                      <div style={{ marginLeft: 24, width: '100%', maxWidth: 400 }}>
                         <Select
                            mode="multiple"
                            placeholder="Seleccionar perfiles..."
                            style={{ width: '100%' }}
                            size="small"
                            value={permission.assignableProfiles || []}
                            onChange={handleAssignableProfilesChange}
                            disabled={readOnly}
                            options={INITIAL_DATA.profiles.map(p => ({ label: p.name, value: p.id }))}
                            maxTagCount="responsive"
                        />
                      </div>
                    )}
                  </div>
                ))}
             </div>
          )}
        </Panel>
      </Collapse>
    </div>
  );
};

interface ProfilePermissionsLayoutProps {
  permissions: { [key: string]: ModulePermission };
  onChange?: (permissions: { [key: string]: ModulePermission }) => void;
  readOnly?: boolean;
  isSystemProfile?: boolean;
}

export const ProfilePermissionsLayout: React.FC<ProfilePermissionsLayoutProps> = ({
  permissions,
  onChange,
  readOnly = false
}) => {
  const handlePermissionChange = (moduleKey: string, permission: ModulePermission) => {
    if (!onChange) return;
    onChange({
      ...permissions,
      [moduleKey]: permission
    });
  };

  const getSectionContent = (sectionKey: string) => {
    const section = PERMISSION_SECTIONS.find(s => s.key === sectionKey);
    if (!section) return null;

    return (
      <div style={{ padding: '24px 0' }}>
        <div style={{ marginBottom: 24 }}>
          <Title level={5} style={{ margin: 0, marginBottom: 4 }}>{section.title}</Title>
          <Text type="secondary">{section.subtitle}</Text>
        </div>
        
        {section.modules.map(mod => {
          const perm = permissions[mod.key] || {
            moduleKey: mod.key,
            enabled: false,
            level: 'none' as AccessLevel,
            granted: [],
            custom: {}
          };
          return (
            <PermissionModuleRow
              key={mod.key}
              module={mod}
              permission={perm}
              onChange={(p) => handlePermissionChange(mod.key, p)}
              readOnly={readOnly}
            />
          );
        })}
      </div>
    );
  };

  const tabItems = [
    {
      key: 'modules',
      label: 'Módulos principales',
      children: getSectionContent('modules'),
    },
    {
      key: 'transversal',
      label: 'Funcionalidad de módulos',
      children: getSectionContent('transversal'),
    },
    {
      key: 'system',
      label: 'Módulos del sistema',
      children: getSectionContent('system'),
    },
  ];

  if (readOnly) {
     return (
       <Tabs items={tabItems} />
     );
  }

  return (
    <Tabs items={tabItems} />
  );
};

export function generateDefaultPermissions(level: 'admin' | 'config' | 'operator' | 'auditor' | 'empty'): { [key: string]: ModulePermission } {
  const perms: { [key: string]: ModulePermission } = {};
  
  PERMISSION_SECTIONS.forEach(section => {
    section.modules.forEach(mod => {
      let perm: ModulePermission;
      
      if (level === 'admin') {
        const custom = getDefaultCustom('full', mod);
        perm = {
          moduleKey: mod.key,
          enabled: true,
          level: 'custom',
          granted: getGrantedText(mod, custom).split(', '),
          custom
        };
      } else if (level === 'config') {
        const isConfigModule = ['rules', 'zones', 'sensors', 'units', 'devices', 'gov_commands', 'gov_tags'].includes(mod.key);
        const isReadOnly = ['logs', 'monitoring', 'events', 'reports'].includes(mod.key);
        if (isConfigModule) {
          const custom = getDefaultCustom('full', mod);
          perm = {
            moduleKey: mod.key,
            enabled: true,
            level: 'custom',
            granted: getGrantedText(mod, custom).split(', '),
            custom
          };
        } else if (isReadOnly) {
          const custom = getDefaultCustom('read', mod);
          perm = {
            moduleKey: mod.key,
            enabled: true,
            level: 'custom',
            granted: getGrantedText(mod, custom).split(', '),
            custom
          };
        } else {
          perm = {
            moduleKey: mod.key,
            enabled: false,
            level: 'none',
            granted: [],
            custom: getDefaultCustom('none', mod)
          };
        }
      } else if (level === 'operator') {
        const isOperationModule = ['monitoring', 'events', 'reports', 'commands_exec'].includes(mod.key);
        if (isOperationModule) {
          const custom = getDefaultCustom('edit', mod);
          perm = {
            moduleKey: mod.key,
            enabled: true,
            level: 'custom',
            granted: getGrantedText(mod, custom).split(', '),
            custom
          };
        } else {
          const custom = getDefaultCustom('read', mod);
          perm = {
            moduleKey: mod.key,
            enabled: true,
            level: 'custom',
            granted: getGrantedText(mod, custom).split(', '),
            custom
          };
        }
      } else if (level === 'auditor') {
        const custom = getDefaultCustom('read', mod);
        perm = {
          moduleKey: mod.key,
          enabled: true,
          level: 'custom',
          granted: getGrantedText(mod, custom).split(', '),
          custom
        };
      } else {
        perm = {
          moduleKey: mod.key,
          enabled: false,
          level: 'none',
          granted: [],
          custom: getDefaultCustom('none', mod)
        };
      }
      
      perms[mod.key] = perm;
    });
  });
  
  return perms;
}

export const PERMISSION_CATEGORIES = PERMISSION_SECTIONS;