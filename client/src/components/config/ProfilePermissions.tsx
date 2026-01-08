import React, { useState } from 'react';
import { 
  Switch, Select, Typography, Drawer, Checkbox, Button, Space, Tooltip
} from 'antd';
import { 
  EyeOutlined, LockOutlined, SettingOutlined
} from '@ant-design/icons';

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

const ACCESS_LEVEL_OPTIONS = [
  { value: 'none', label: 'Sin acceso' },
  { value: 'read', label: 'Solo lectura' },
  { value: 'edit', label: 'Lectura y edición' },
  { value: 'full', label: 'Acceso completo' },
  { value: 'custom', label: 'Personalizado' },
];

export function getGrantedText(level: AccessLevel, module: ModuleDefinition, custom?: { [key: string]: boolean }): string {
  if (level === 'none') return '—';
  if (level === 'read') return 'Ver';
  if (level === 'edit') return 'Ver, Crear, Editar';
  if (level === 'full') {
    const hasDelete = module.actions.some(a => a.value === 'delete');
    const extras = module.actions.filter(a => !['read', 'create', 'update', 'delete'].includes(a.value)).map(a => a.label);
    let text = hasDelete ? 'Ver, Crear, Editar, Eliminar' : 'Ver, Crear, Editar';
    if (extras.length > 0) text += ', ' + extras.join(', ');
    return text;
  }
  if (level === 'custom' && custom) {
    const granted = module.actions.filter(a => custom[a.value]).map(a => a.label);
    return granted.length > 0 ? granted.join(', ') : '—';
  }
  return '—';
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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tempCustom, setTempCustom] = useState<{ [key: string]: boolean }>(permission.custom || {});

  const handleToggle = (checked: boolean) => {
    if (!onChange) return;
    if (checked) {
      onChange({
        ...permission,
        enabled: true,
        level: 'read',
        granted: ['Ver'],
        custom: getDefaultCustom('read', module)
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

  const handleLevelChange = (level: AccessLevel) => {
    if (!onChange) return;
    if (level === 'custom') {
      setTempCustom(permission.custom || getDefaultCustom(permission.level, module));
      setDrawerOpen(true);
    } else {
      const newCustom = getDefaultCustom(level, module);
      onChange({
        ...permission,
        level,
        granted: getGrantedText(level, module, newCustom).split(', '),
        custom: newCustom
      });
    }
  };

  const handleCustomSave = () => {
    if (!onChange) return;
    if (!tempCustom['read'] && !tempCustom['read_catalog']) {
      const hasAnyAction = Object.values(tempCustom).some(v => v);
      if (hasAnyAction) {
        if (module.actions.some(a => a.value === 'read')) {
          tempCustom['read'] = true;
        } else if (module.actions.some(a => a.value === 'read_catalog')) {
          tempCustom['read_catalog'] = true;
        }
      }
    }
    
    const grantedText = getGrantedText('custom', module, tempCustom);
    onChange({
      ...permission,
      level: 'custom',
      granted: grantedText.split(', '),
      custom: { ...tempCustom }
    });
    setDrawerOpen(false);
  };

  const grantedText = getGrantedText(permission.level, module, permission.custom);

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
      <div style={{ width: 180 }}>
        <Select
          value={permission.level}
          onChange={handleLevelChange}
          options={ACCESS_LEVEL_OPTIONS}
          disabled={readOnly || isSystemProfile || !permission.enabled}
          size="small"
          style={{ width: '100%' }}
        />
      </div>
      <div style={{ flex: 1 }}>
        <Text type="secondary" style={{ fontSize: 13 }}>{grantedText}</Text>
      </div>
      {permission.level === 'custom' && (
        <Button 
          type="link" 
          size="small" 
          icon={readOnly ? <EyeOutlined /> : <SettingOutlined />}
          onClick={() => {
            setTempCustom(permission.custom || {});
            setDrawerOpen(true);
          }}
        >
          {readOnly ? 'Ver detalles' : 'Detalles'}
        </Button>
      )}
    </div>
  );

  return (
    <>
      {isSystemProfile ? (
        <Tooltip title="Perfil del sistema - no editable">
          {rowContent}
        </Tooltip>
      ) : rowContent}

      <Drawer
        title={`Permisos: ${module.label}`}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={400}
        footer={!readOnly && (
          <Space style={{ float: 'right' }}>
            <Button onClick={() => setDrawerOpen(false)}>Cancelar</Button>
            <Button type="primary" onClick={handleCustomSave}>Guardar cambios</Button>
          </Space>
        )}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {module.actions.map(action => (
            <Checkbox
              key={action.value}
              checked={tempCustom[action.value] || false}
              onChange={e => {
                if (readOnly) return;
                setTempCustom({ ...tempCustom, [action.value]: e.target.checked });
              }}
              disabled={readOnly}
            >
              {action.label}
            </Checkbox>
          ))}
        </div>
      </Drawer>
    </>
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
          <div style={{ width: 180 }}><Text type="secondary" style={{ fontSize: 12 }}>Nivel de acceso</Text></div>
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
        perm = {
          moduleKey: mod.key,
          enabled: true,
          level: 'full',
          granted: getGrantedText('full', mod).split(', '),
          custom: getDefaultCustom('full', mod)
        };
      } else if (level === 'config') {
        const isConfigModule = ['rules', 'zones', 'addresses', 'templates', 'units', 'devices'].includes(mod.key);
        const isReadOnly = ['users', 'logs', 'monitoring', 'events', 'reports'].includes(mod.key);
        if (isConfigModule) {
          perm = {
            moduleKey: mod.key,
            enabled: true,
            level: 'full',
            granted: getGrantedText('full', mod).split(', '),
            custom: getDefaultCustom('full', mod)
          };
        } else if (isReadOnly) {
          perm = {
            moduleKey: mod.key,
            enabled: true,
            level: 'read',
            granted: ['Ver'],
            custom: getDefaultCustom('read', mod)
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
          perm = {
            moduleKey: mod.key,
            enabled: true,
            level: 'edit',
            granted: getGrantedText('edit', mod).split(', '),
            custom: getDefaultCustom('edit', mod)
          };
        } else {
          perm = {
            moduleKey: mod.key,
            enabled: true,
            level: 'read',
            granted: ['Ver'],
            custom: getDefaultCustom('read', mod)
          };
        }
      } else if (level === 'auditor') {
        perm = {
          moduleKey: mod.key,
          enabled: true,
          level: 'read',
          granted: ['Ver'],
          custom: getDefaultCustom('read', mod)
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
