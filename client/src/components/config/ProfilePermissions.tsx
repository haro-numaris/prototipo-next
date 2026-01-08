import React, { useState } from 'react';
import { 
  Switch, Select, Typography, Checkbox, Popover, Space, Tooltip
} from 'antd';

const { Text } = Typography;

export type AccessLevel = 'none' | 'read' | 'edit' | 'full' | 'custom';

export interface ModulePermission {
  moduleKey: string;
  enabled: boolean;
  level: AccessLevel;
  granted: string[];
  custom?: {
    [key: string]: boolean;
  };
}

export interface ModuleDefinition {
  key: string;
  label: string;
  actions: { label: string; value: string }[];
}

export interface PermissionCategory {
  key: string;
  label: string;
  modules: ModuleDefinition[];
}

export const PERMISSION_CATEGORIES: PermissionCategory[] = [
  {
    key: 'operation',
    label: 'Operación',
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
    ]
  },
  {
    key: 'assets',
    label: 'Activos',
    modules: [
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
    ]
  },
  {
    key: 'config',
    label: 'Configuración',
    modules: [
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
    key: 'admin',
    label: 'Administración',
    modules: [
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
    key: 'governance',
    label: 'Gobierno Global',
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
  isSystemProfile?: boolean;
}

export const PermissionModuleRow: React.FC<PermissionModuleRowProps> = ({ 
  module, 
  permission, 
  onChange, 
  readOnly = false,
  isSystemProfile = false
}) => {
  const [popoverOpen, setPopoverOpen] = useState(false);

  const handleToggle = (checked: boolean) => {
    if (!onChange) return;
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

  const handlePermissionChange = (actionValue: string, checked: boolean) => {
    if (!onChange || readOnly || isSystemProfile) return;
    
    const newCustom = { ...permission.custom, [actionValue]: checked };
    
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

  const selectedValues = permission.custom 
    ? module.actions.filter(a => permission.custom![a.value]).map(a => a.value)
    : [];

  const grantedText = getGrantedText(module, permission.custom);

  const popoverContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 180 }}>
      {module.actions.map(action => (
        <Checkbox
          key={action.value}
          checked={permission.custom?.[action.value] || false}
          onChange={e => handlePermissionChange(action.value, e.target.checked)}
          disabled={readOnly || isSystemProfile}
        >
          {action.label}
        </Checkbox>
      ))}
    </div>
  );

  const rowContent = (
    <div style={{ 
      padding: '12px 0', 
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      borderBottom: '1px solid #f5f5f5'
    }}>
      <div style={{ width: 50 }}>
        <Switch 
          checked={permission.enabled} 
          onChange={handleToggle}
          disabled={readOnly || isSystemProfile}
          size="small"
        />
      </div>
      <div style={{ width: 140 }}>
        <Text style={{ fontWeight: 500, color: permission.enabled ? '#262626' : '#bfbfbf' }}>{module.label}</Text>
      </div>
      <div style={{ width: 220 }}>
        {readOnly ? (
          <Popover 
            content={popoverContent} 
            title={`Permisos: ${module.label}`}
            trigger="click"
            open={popoverOpen}
            onOpenChange={setPopoverOpen}
          >
            <Select
              mode="multiple"
              value={selectedValues}
              disabled={!permission.enabled}
              size="small"
              style={{ width: '100%' }}
              placeholder="Seleccionar permisos"
              open={false}
              maxTagCount={1}
              maxTagPlaceholder={(omitted) => `+${omitted.length}`}
              options={module.actions.map(a => ({ label: a.label, value: a.value }))}
            />
          </Popover>
        ) : (
          <Select
            mode="multiple"
            value={selectedValues}
            onChange={(values) => {
              if (readOnly || isSystemProfile) return;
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
            disabled={isSystemProfile || !permission.enabled}
            size="small"
            style={{ width: '100%' }}
            placeholder="Seleccionar permisos"
            maxTagCount={1}
            maxTagPlaceholder={(omitted) => `+${omitted.length}`}
            options={module.actions.map(a => ({ label: a.label, value: a.value }))}
            dropdownRender={(menu) => (
              <div>
                {menu}
              </div>
            )}
          />
        )}
      </div>
      <div style={{ flex: 1 }}>
        <Text type="secondary" style={{ fontSize: 13 }}>{grantedText}</Text>
      </div>
    </div>
  );

  return isSystemProfile ? (
    <Tooltip title="Perfil del sistema - no editable">
      {rowContent}
    </Tooltip>
  ) : rowContent;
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
  readOnly = false,
  isSystemProfile = false
}) => {
  const [activeCategory, setActiveCategory] = useState(PERMISSION_CATEGORIES[0].key);

  const handlePermissionChange = (moduleKey: string, permission: ModulePermission) => {
    if (!onChange) return;
    onChange({
      ...permissions,
      [moduleKey]: permission
    });
  };

  const currentCategory = PERMISSION_CATEGORIES.find(c => c.key === activeCategory)!;

  const getEnabledModulesForCategory = (category: PermissionCategory) => {
    return category.modules.filter(mod => {
      const perm = permissions[mod.key];
      return perm && perm.enabled;
    });
  };

  if (readOnly) {
    return (
      <div style={{ display: 'flex', gap: 0, border: '1px solid #f0f0f0', borderRadius: 8, overflow: 'hidden' }}>
        <div style={{ 
          width: 200, 
          borderRight: '1px solid #f0f0f0',
          background: '#fafafa'
        }}>
          {PERMISSION_CATEGORIES.map(cat => {
            const enabledCount = getEnabledModulesForCategory(cat).length;
            return (
              <div
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                style={{
                  padding: '12px 16px',
                  cursor: 'pointer',
                  background: activeCategory === cat.key ? '#fff' : 'transparent',
                  borderLeft: activeCategory === cat.key ? '3px solid #1890ff' : '3px solid transparent',
                  fontWeight: activeCategory === cat.key ? 500 : 400,
                  color: activeCategory === cat.key ? '#262626' : '#595959',
                  transition: 'all 0.2s',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
                data-testid={`category-${cat.key}`}
              >
                <span>{cat.label}</span>
                {enabledCount > 0 && (
                  <span style={{ 
                    fontSize: 11, 
                    color: '#8c8c8c',
                    background: '#f0f0f0',
                    padding: '2px 6px',
                    borderRadius: 10
                  }}>{enabledCount}</span>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ flex: 1, background: '#fff', padding: '8px 24px' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 16, 
            padding: '8px 0',
            borderBottom: '1px solid #f0f0f0',
            marginBottom: 8
          }}>
            <div style={{ width: 160 }}><Text type="secondary" style={{ fontSize: 12 }}>Módulo</Text></div>
            <div style={{ flex: 1 }}><Text type="secondary" style={{ fontSize: 12 }}>Permisos concedidos</Text></div>
          </div>
          {getEnabledModulesForCategory(currentCategory).length === 0 ? (
            <div style={{ padding: '24px 0', textAlign: 'center' }}>
              <Text type="secondary">Sin módulos activos en esta categoría</Text>
            </div>
          ) : (
            getEnabledModulesForCategory(currentCategory).map(mod => {
              const perm = permissions[mod.key];
              const grantedText = getGrantedText(mod, perm.custom);
              return (
                <div 
                  key={mod.key}
                  style={{ 
                    padding: '12px 0', 
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    borderBottom: '1px solid #f5f5f5'
                  }}
                >
                  <div style={{ width: 160 }}>
                    <Text style={{ fontWeight: 500, color: '#262626' }}>{mod.label}</Text>
                  </div>
                  <div style={{ flex: 1 }}>
                    <Text type="secondary" style={{ fontSize: 13 }}>{grantedText}</Text>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', gap: 0, border: '1px solid #f0f0f0', borderRadius: 8, overflow: 'hidden' }}>
      <div style={{ 
        width: 200, 
        borderRight: '1px solid #f0f0f0',
        background: '#fafafa'
      }}>
        {PERMISSION_CATEGORIES.map(cat => (
          <div
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            style={{
              padding: '12px 16px',
              cursor: 'pointer',
              background: activeCategory === cat.key ? '#fff' : 'transparent',
              borderLeft: activeCategory === cat.key ? '3px solid #1890ff' : '3px solid transparent',
              fontWeight: activeCategory === cat.key ? 500 : 400,
              color: activeCategory === cat.key ? '#262626' : '#595959',
              transition: 'all 0.2s'
            }}
            data-testid={`category-${cat.key}`}
          >
            {cat.label}
          </div>
        ))}
      </div>
      <div style={{ flex: 1, background: '#fff', padding: '8px 24px' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 16, 
          padding: '8px 0',
          borderBottom: '1px solid #f0f0f0',
          marginBottom: 8
        }}>
          <div style={{ width: 50 }}></div>
          <div style={{ width: 140 }}><Text type="secondary" style={{ fontSize: 12 }}>Módulo</Text></div>
          <div style={{ width: 220 }}><Text type="secondary" style={{ fontSize: 12 }}>Permisos</Text></div>
          <div style={{ flex: 1 }}><Text type="secondary" style={{ fontSize: 12 }}>Permisos concedidos</Text></div>
        </div>
        {currentCategory.modules.map(mod => {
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
              isSystemProfile={isSystemProfile}
            />
          );
        })}
      </div>
    </div>
  );
};

export function generateDefaultPermissions(level: 'admin' | 'config' | 'operator' | 'auditor' | 'empty'): { [key: string]: ModulePermission } {
  const perms: { [key: string]: ModulePermission } = {};
  
  PERMISSION_CATEGORIES.forEach(cat => {
    cat.modules.forEach(mod => {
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
