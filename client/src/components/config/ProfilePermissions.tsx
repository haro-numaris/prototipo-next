import React, { useState } from 'react';
import { 
  Switch, Select, Typography, Tag, Space, Popover, Divider, Tooltip
} from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { ConfigSection, FormHelperText } from '../common/ConfigComponents';
import { useAuth } from '../../lib/authContext';
import { INITIAL_DATA } from '../../lib/mockData';

const { Text, Title } = Typography;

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
  actions: { label: string; value: string }[];
}

export interface PermissionSection {
  key: string;
  title: string;
  subtitle: string;
  modules: ModuleDefinition[];
}

export const PERMISSION_SECTIONS: PermissionSection[] = [
  {
    key: 'system',
    title: 'Permisos del sistema',
    subtitle: 'Gestión de usuarios, perfiles y auditoría',
    modules: [
      /*
      // Hidden as per requirement
      { 
        key: 'users', 
        label: 'Usuarios',
        actions: [
          { label: 'Ver', value: 'read' },
          { label: 'Invitar/Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Desactivar', value: 'deactivate' },
          { label: 'Asignar Perfil', value: 'assign_profile' },
          { label: 'Configurar Acceso', value: 'config_scope' },
        ]
      },
      */
      /* 
      // Hidden as per requirement
      { 
        key: 'profiles', 
        label: 'Perfiles',
        actions: [
          { label: 'Ver', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
        ]
      }, 
      */
      { 
        key: 'logs', 
        label: 'Logs',
        actions: [
          { label: 'Ver', value: 'read' },
          { label: 'Exportar', value: 'export' },
        ]
      },
    ]
  },
  {
    key: 'modules',
    title: 'Permisos por módulo',
    subtitle: 'Acceso a módulos operativos y de configuración',
    modules: [
      { 
        key: 'monitoring', 
        label: 'Monitoreo',
        actions: [
          { label: 'Ver', value: 'read' },
          { label: 'Ver Etiquetas', value: 'view_tags' },
          { label: 'Ver Notas', value: 'view_notes' },
        ]
      },
      { 
        key: 'events', 
        label: 'Eventos',
        actions: [
          { label: 'Ver', value: 'read' },
          { label: 'Cambiar Estado', value: 'change_status' },
          { label: 'Cambiar Prioridad', value: 'change_priority' },
          { label: 'Ver Etiquetas', value: 'view_tags' },
          { label: 'Ver Notas', value: 'view_notes' },
        ]
      },
      { 
        key: 'reports', 
        label: 'Reportes',
        actions: [
          { label: 'Ver', value: 'read' },
          { label: 'Generar', value: 'generate' },
          { label: 'Exportar', value: 'export' },
          { label: 'Guardar Plantilla', value: 'save_template' },
        ]
      },
      { 
        key: 'units', 
        label: 'Unidades',
        actions: [
          { label: 'Ver', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
          { label: 'Ver Etiquetas', value: 'view_tags' },
          { label: 'Ver Notas', value: 'view_notes' },
        ]
      },
      { 
        key: 'devices', 
        label: 'Dispositivos',
        actions: [
          { label: 'Ver', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
          { label: 'Ver Sensores', value: 'view_sensors' },
          { label: 'Ejecutar Comandos', value: 'exec_commands' },
        ]
      },
      { 
        key: 'zones', 
        label: 'Zonas',
        actions: [
          { label: 'Ver', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
          { label: 'Ver Etiquetas', value: 'view_tags' },
        ]
      },
      { 
        key: 'addresses', 
        label: 'Domicilios',
        actions: [
          { label: 'Ver', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
        ]
      },
      { 
        key: 'rules', 
        label: 'Reglas',
        actions: [
          { label: 'Ver', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
          { label: 'Activar/Desactivar', value: 'toggle_active' },
        ]
      },
      { 
        key: 'templates', 
        label: 'Plantillas',
        actions: [
          { label: 'Ver', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
        ]
      },
    ]
  },
  {
    key: 'transversal',
    title: 'Permisos transversales',
    subtitle: 'Funcionalidades globales que aplican en múltiples módulos',
    modules: [
      { 
        key: 'gov_tags', 
        label: 'Etiquetas',
        actions: [
          { label: 'Ver Catálogo', value: 'read_catalog' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
          { label: 'Asignar/Desasignar', value: 'assign' },
        ]
      },
      { 
        key: 'gov_notes', 
        label: 'Notas',
        actions: [
          { label: 'Crear', value: 'create' },
          { label: 'Editar Propias', value: 'edit_own' },
          { label: 'Eliminar Propias', value: 'delete_own' },
          { label: 'Editar Cualquiera', value: 'edit_any' },
          { label: 'Eliminar Cualquiera', value: 'delete_any' },
        ]
      },
      { 
        key: 'gov_commands', 
        label: 'Comandos',
        actions: [
          { label: 'Ver Catálogo', value: 'read_catalog' },
          { label: 'Crear Plantilla', value: 'create_template' },
          { label: 'Editar Plantilla', value: 'update_template' },
          { label: 'Eliminar Plantilla', value: 'delete_template' },
          { label: 'Autorizar Ejecución', value: 'authorize_exec' },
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
    else if (level === 'edit') custom[a.value] = ['read', 'create', 'update', 'read_catalog', 'create_template', 'update_template', 'edit_own'].includes(a.value);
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
  
  // Logic: Only admins can manage the 'profiles' module
  const isProfilesModule = module.key === 'profiles';
  const isAdmin = currentUser?.isAdmin; // Should be true if admin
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

  const selectedValues = permission.custom 
    ? module.actions.filter(a => permission.custom![a.value]).map(a => a.value)
    : [];

  const grantedLabels = permission.custom 
    ? module.actions.filter(a => permission.custom![a.value]).map(a => a.label)
    : [];

  // Special handling for 'assign_profile' action in 'users' module
  const canAssignProfile = module.key === 'users' && permission.custom?.['assign_profile'];
  
  const handleAssignableProfilesChange = (profileIds: string[]) => {
     if (onChange) {
         onChange({
             ...permission,
             assignableProfiles: profileIds
         });
     }
  };

  const renderPermissionTags = () => {
    if (grantedLabels.length === 0) {
      return <Text type="secondary" style={{ fontSize: 13 }}>—</Text>;
    }
    
    return (
      <Space direction="vertical" style={{ width: '100%' }}>
          <Space size={[4, 4]} wrap>
            {grantedLabels.map(label => (
              <Tag key={label} style={{ margin: 0, fontSize: 12 }}>{label}</Tag>
            ))}
          </Space>
          
          {canAssignProfile && !readOnly && (
              <div style={{ marginTop: 8, padding: 8, background: '#f9f9f9', borderRadius: 6, border: '1px solid #eee' }}>
                  <Text style={{ fontSize: 12, display: 'block', marginBottom: 4, color: '#666' }}>Perfiles que puede asignar:</Text>
                  <Select
                      mode="multiple"
                      placeholder="Seleccionar perfiles..."
                      style={{ width: '100%' }}
                      size="small"
                      value={permission.assignableProfiles || []}
                      onChange={handleAssignableProfilesChange}
                      options={INITIAL_DATA.profiles.map(p => ({ label: p.name, value: p.id }))}
                      maxTagCount="responsive"
                  />
              </div>
          )}
          
          {canAssignProfile && readOnly && permission.assignableProfiles && permission.assignableProfiles.length > 0 && (
             <div style={{ marginTop: 4 }}>
                 <Text type="secondary" style={{ fontSize: 11, marginRight: 4 }}>Puede asignar:</Text>
                 <Space size={[2, 2]} wrap>
                     {permission.assignableProfiles.map(pid => {
                         const profileName = INITIAL_DATA.profiles.find(p => p.id === pid)?.name || pid;
                         return <Tag key={pid} bordered={false} style={{ fontSize: 11, margin: 0 }}>{profileName}</Tag>;
                     })}
                 </Space>
             </div>
          )}
      </Space>
    );
  };

  if (readOnly) {
    return (
      <div style={{ 
        padding: '12px 0', 
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        borderBottom: '1px solid #f5f5f5'
      }}>
        <div style={{ width: 160 }}>
          <Text style={{ fontWeight: 500, color: '#262626' }}>{module.label}</Text>
        </div>
        <div style={{ flex: 1 }}>
          {renderPermissionTags()}
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '12px 0', 
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      borderBottom: '1px solid #f5f5f5'
    }}>
      <div style={{ width: 40 }}>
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
      <div style={{ width: 160, display: 'flex', alignItems: 'center', gap: 6 }}>
        <Text style={{ fontWeight: 500, color: permission.enabled ? '#262626' : '#bfbfbf' }}>{module.label}</Text>
        {isRestricted && <LockOutlined style={{ fontSize: 12, color: '#bfbfbf' }} />}
      </div>
      <div style={{ width: 220 }}>
        <Select
          mode="multiple"
          value={selectedValues}
          onChange={(values) => {
            if (readOnly || isRestricted) return;
            const newCustom: { [key: string]: boolean } = {};
            module.actions.forEach(a => {
              newCustom[a.value] = values.includes(a.value);
            });
            
            if (values.length > 0 && !newCustom['read'] && !newCustom['read_catalog']) {
              if (module.actions.some(a => a.value === 'read')) {
                newCustom['read'] = true;
              } else if (module.actions.some(a => a.value === 'read_catalog')) {
                newCustom['read_catalog'] = true;
              }
            }
            
            const hasAnySelected = values.length > 0;
            onChange?.({
              ...permission,
              enabled: hasAnySelected,
              level: hasAnySelected ? 'custom' : 'none',
              granted: getGrantedText(module, newCustom).split(', '),
              custom: newCustom
            });
          }}
          disabled={!permission.enabled || isRestricted}
          size="small"
          style={{ width: '100%' }}
          placeholder="Seleccionar permisos"
          maxTagCount={1}
          maxTagPlaceholder={(omitted) => `+${omitted.length}`}
          options={module.actions.map(a => ({ label: a.label, value: a.value }))}
        />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        {renderPermissionTags()}
      </div>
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

  const getEnabledModulesForSection = (section: PermissionSection) => {
    return section.modules.filter(mod => {
      const perm = permissions[mod.key];
      return perm && perm.enabled;
    });
  };

  if (readOnly) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        {PERMISSION_SECTIONS.map(section => {
          const enabledModules = getEnabledModulesForSection(section);
          if (enabledModules.length === 0) return null;
          
          return (
            <div key={section.key}>
              <div style={{ marginBottom: 16 }}>
                <Title level={5} style={{ margin: 0, marginBottom: 0 }}>{section.title}</Title>
                <Text type="secondary" style={{ fontSize: 13 }}>{section.subtitle}</Text>
              </div>
              <div style={{ 
                background: '#fff', 
                border: '1px solid #f0f0f0', 
                borderRadius: 8, 
                padding: '8px 20px'
              }}>
                {enabledModules.map(mod => {
                  const perm = permissions[mod.key];
                  return (
                    <PermissionModuleRow
                      key={mod.key}
                      module={mod}
                      permission={perm}
                      readOnly={true}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      {PERMISSION_SECTIONS.map(section => (
        <ConfigSection key={section.key} style={{ marginBottom: 0 }}>
          <div style={{ marginBottom: 16 }}>
            <Title level={5} style={{ margin: 0, marginBottom: 0 }}>{section.title}</Title>
            <FormHelperText style={{ marginTop: 0 }}>{section.subtitle}</FormHelperText>
          </div>
          <div style={{ 
            background: '#fff', 
            border: '1px solid #f0f0f0', 
            borderRadius: 8, 
            padding: '8px 20px'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8, 
              padding: '8px 0',
              borderBottom: '1px solid #f0f0f0',
              marginBottom: 4
            }}>
              <div style={{ width: 40 }}></div>
              <div style={{ width: 160 }}><Text type="secondary" style={{ fontSize: 12 }}>Módulo</Text></div>
              <div style={{ width: 220 }}><Text type="secondary" style={{ fontSize: 12 }}>Permisos</Text></div>
              <div style={{ flex: 1 }}><Text type="secondary" style={{ fontSize: 12 }}>Permisos concedidos</Text></div>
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
        </ConfigSection>
      ))}
    </div>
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
        const isConfigModule = ['rules', 'zones', 'addresses', 'templates', 'units', 'devices'].includes(mod.key);
        const isReadOnly = ['users', 'logs', 'monitoring', 'events', 'reports'].includes(mod.key);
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
        const isOperationModule = ['monitoring', 'events', 'reports'].includes(mod.key);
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
