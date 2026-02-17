import React, { useState, useEffect } from 'react';
import { 
  Switch, Select, Typography, Tag, Space, Popover, Divider, Tooltip
} from 'antd';
import { 
  LockOutlined, CheckOutlined, EyeOutlined, PlusOutlined, 
  EditOutlined, DeleteOutlined, DownloadOutlined, SaveOutlined,
  CopyOutlined, ShareAltOutlined, SwapOutlined, ArrowUpOutlined,
  UserAddOutlined, UploadOutlined, PlayCircleOutlined, StopOutlined,
  HistoryOutlined, TeamOutlined, UserOutlined, SendOutlined, InfoCircleOutlined
} from '@ant-design/icons';
import { ConfigSection, FormHelperText } from '../common/ConfigComponents';
import { useAuth } from '../../lib/authContext';
import { INITIAL_DATA } from '../../lib/mockData';
import { useABTest } from '../../lib/abTestContext';
import { useCustomModulesStore } from '../../lib/customModulesStore';

const HIDDEN_MODULES_MARZO = ['logs', 'support'];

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
    key: 'modules',
    title: 'Permisos por módulo',
    subtitle: 'Acceso a módulos operativos',
    modules: [
      { 
        key: 'units', 
        label: 'Unidades',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
          { label: 'Compartir Ubicación', value: 'share_location' },
          { label: 'Actualizar odómetro', value: 'update_odometer' },
          { label: 'Importar', value: 'import' },
        ]
      },
      { 
        key: 'devices', 
        label: 'Dispositivos',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
          { label: 'Editar configuración avanzada', value: 'edit_advanced' },
          { label: 'Asignar/Remover', value: 'assign_device' },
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
          { label: 'Importar', value: 'import' },
        ]
      },
      { 
        key: 'events', 
        label: 'Eventos',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Cambiar Estado', value: 'change_status' },
        ]
      },
      { 
        key: 'monitoring', 
        label: 'Monitoreo',
        actions: [
          { label: 'Leer', value: 'read' },
        ]
      },
      { 
        key: 'reports', 
        label: 'Reportes',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
          { label: 'Exportar', value: 'export' },
          { label: 'Guardar Plantilla', value: 'save_template' },
        ]
      },
      { 
        key: 'rules', 
        label: 'Reglas de evento',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
        ]
      },
    ]
  },
  {
    key: 'device_console',
    title: 'Permisos de consola de dispositivo',
    subtitle: 'Acciones dentro de la consola',
    modules: [
      {
        key: 'device_activity',
        label: 'Actividad',
        actions: [
          { label: 'Leer', value: 'read' },
        ]
      },
      {
        key: 'device_commands',
        label: 'Comandos',
        actions: [
          { label: 'Leer', value: 'read' },
          { label: 'Enviar comandos', value: 'send_command' },
        ]
      }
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
          { label: 'Leer', value: 'read' },
          { label: 'Crear', value: 'create' },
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
          { label: 'Leer', value: 'read' },
          { label: 'Ver todos los tickets de la organización', value: 'read_all' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
        ]
      },
      {
        key: 'org_profile',
        label: 'Perfil de la organización',
        actions: [
          { label: 'Leer', value: 'read' },
        ]
      },
      {
        key: 'geocoding',
        label: 'Geocoding',
        actions: [
            { label: 'Leer', value: 'read' },
            { label: 'Editar', value: 'update' },
        ]
      }
    ]
  },
  {
    key: 'transversal',
    title: 'Permisos generales',
    subtitle: 'Funcionalidades globales',
    modules: [
      { 
        key: 'gov_tags', 
        label: 'Etiquetas',
        actions: [
          { label: 'Leer', value: 'read_catalog' },
          { label: 'Crear', value: 'create' },
          { label: 'Editar', value: 'update' },
          { label: 'Eliminar', value: 'delete' },
          { label: 'Asignar/Remover', value: 'assign' },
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
  isLast?: boolean;
  forceTableLayout?: boolean;
}

const { CheckableTag } = Tag;

const getActionIcon = (value: string) => {
  if (value.includes('read') || value.includes('view')) return <EyeOutlined />;
  if (value.includes('create') || value.includes('add')) return <PlusOutlined />;
  if (value.includes('update') || value.includes('edit')) return <EditOutlined />;
  if (value.includes('delete') || value.includes('remove')) return <DeleteOutlined />;
  if (value.includes('export') || value.includes('download')) return <DownloadOutlined />;
  if (value.includes('save')) return <SaveOutlined />;
  if (value.includes('duplicate')) return <CopyOutlined />;
  if (value.includes('share')) return <ShareAltOutlined />;
  if (value.includes('toggle') || value.includes('change')) return <SwapOutlined />;
  if (value.includes('assign')) return <UserAddOutlined />;
  if (value.includes('upload')) return <UploadOutlined />;
  if (value.includes('execute')) return <PlayCircleOutlined />;
  if (value.includes('cancel')) return <StopOutlined />;
  if (value.includes('history')) return <HistoryOutlined />;
  if (value.includes('send')) return <SendOutlined />;
  return <CheckOutlined />;
};

const PermissionModuleRow: React.FC<PermissionModuleRowProps> = ({ 
  module, 
  permission, 
  onChange, 
  readOnly = false,
  isLast = false,
  forceTableLayout = false
}) => {
  const { currentUser } = useAuth();
  
  // Logic: Only admins can manage the 'profiles' module
  const isProfilesModule = module.key === 'profiles';
  // New logic: Organization Profile and Geocoding are always active and read-only (locked enabled)
  const isAlwaysActive = ['org_profile', 'geocoding'].includes(module.key);
  
  const isAdmin = currentUser?.isAdmin; // Should be true if admin
  const isRestricted = (isProfilesModule && !isAdmin) || isAlwaysActive;

  const handleToggle = (checked: boolean) => {
    if (!onChange || isRestricted) return;
    if (checked) {
      const defaultCustom = getDefaultCustom('full', module);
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
  
  const handlePermissionClick = (actionValue: string, checked: boolean) => {
    if (!onChange || (isRestricted && !isAlwaysActive) || readOnly) return;
    
    // For always active modules, we might want to prevent disabling specific permissions if requested
    // "Permanecen activados sin posibilidad de desactivar" implies the module itself and its default permissions.
    // Assuming "Leer" and "Editar" for Geocoding are mandatory if mentioned as "always active".
    // Or maybe just the module is enabled, and permissions can be toggled?
    // "Permanecen activados sin posibilidad de desactivar" refers to the module usually.
    // But the request says: "Geocoding [Leer] [Editar] Permanecen activados sin posibilidad de desactivar"
    // So permissions themselves should be locked to true.
    if (isAlwaysActive) return;

    // Copy existing custom permissions or start fresh if undefined
    const newCustom = { ...(permission.custom || {}) };
    newCustom[actionValue] = checked;
    
    // Identify the "read" permission for this module
    // Usually 'read', but 'read_catalog' for tags
    const readAction = module.actions.find(a => 
      a.value === 'read' || a.value === 'read_catalog'
    );
    const readValue = readAction?.value;

    if (readValue && !isAlwaysActive) {
      // 1. If activating any non-read permission, automatically activate read
      if (checked && actionValue !== readValue) {
        newCustom[readValue] = true;
      }
      
      // 2. If deactivating the read permission, disable the entire module
      if (!checked && actionValue === readValue) {
        onChange({
          ...permission,
          enabled: false,
          level: 'none',
          granted: [],
          custom: getDefaultCustom('none', module)
        });
        return; // Exit early as module is disabled
      }
    }

    // Check if any permission is true to set enabled status
    const hasAnySelected = Object.values(newCustom).some(val => val === true);
    
    // Calculate new granted text
    const newGranted = getGrantedText(module, newCustom).split(', ');

    onChange({
        ...permission,
        enabled: hasAnySelected, // If any permission is selected, module is enabled
        level: hasAnySelected ? 'custom' : 'none',
        granted: newGranted,
        custom: newCustom
    });
  };

  const grantedActions = permission.custom 
    ? module.actions.filter(a => permission.custom![a.value])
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

  // Only used for read-only view in the list below or if explicitly readOnly
  const renderPermissionTags = () => {
    if (grantedActions.length === 0) {
      return <Text type="secondary" style={{ fontSize: 13 }}>—</Text>;
    }
    
    return (
      <Space direction="vertical" style={{ width: '100%' }}>
          <Space size={[4, 4]} wrap>
            {grantedActions.map(action => (
              <Tag key={action.value} style={{ 
                margin: 0, 
                fontSize: 12, 
                display: 'flex', 
                alignItems: 'center',
                background: '#f5f5f5',
                border: 'none',
                color: '#262626',
                padding: '2px 8px'
              }}>
                <span style={{ marginRight: 6, fontSize: 10, display: 'flex', alignItems: 'center', color: '#595959' }}>
                    {getActionIcon(action.value)}
                </span>
                {action.label}
              </Tag>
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

  if (readOnly && !forceTableLayout) {
    return (
      <div style={{ 
        padding: '12px 0', 
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        borderBottom: isLast ? 'none' : '1px solid #f5f5f5'
      }}>
        <div style={{ width: 240 }}>
          <Text style={{ fontWeight: 500, color: '#262626' }}>{module.label}</Text>
        </div>
        <div style={{ flex: 1 }}>
          {renderPermissionTags()}
        </div>
      </div>
    );
  }

  // Helper to split actions
  const crudActions = module.actions.filter(a => 
    ['read', 'read_catalog', 'create', 'create_link', 'update', 'edit_own', 'delete', 'delete_own', 'delete_unlink'].includes(a.value)
  );
  
  const advancedActions = module.actions.filter(a => 
    !['read', 'read_catalog', 'create', 'create_link', 'update', 'edit_own', 'delete', 'delete_own', 'delete_unlink'].includes(a.value)
  );

  return (
    <div style={{ 
      padding: '12px 0', 
      display: 'flex',
      alignItems: 'flex-start', // Align top for better layout with tags
      gap: 0,
      borderBottom: isLast ? 'none' : '1px solid #f5f5f5'
    }}>
      <div style={{ width: '60%', display: 'flex', alignItems: 'flex-start' }}>
        {!readOnly && (
          <div style={{ width: 40, paddingTop: 2 }}>
            {isRestricted ? (
               <Tooltip title={isAlwaysActive ? "Este módulo es obligatorio para el sistema" : "Solo administradores pueden gestionar permisos de perfiles"}>
                 <Switch 
                   checked={permission.enabled || isAlwaysActive} 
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
        )}
        <div style={{ width: readOnly ? 200 : 240, display: 'flex', alignItems: 'center', gap: 6, paddingTop: 2 }}>
          <Text style={{ fontWeight: 500, color: permission.enabled ? '#262626' : '#bfbfbf' }}>{module.label}</Text>
          {isRestricted && <LockOutlined style={{ fontSize: 12, color: '#bfbfbf' }} />}
        </div>
        
        {/* CRUD Permissions Column */}
        <div style={{ flex: 1 }}>
          <Space size={[8, 8]} wrap>
              {crudActions.map(action => {
                  const isChecked = permission.custom?.[action.value] || false;
                  const isDeleteAction = action.value.includes('delete') || action.label.includes('Eliminar');
                  
                  // Base styles
                  const defaultBorder = '#d9d9d9';
                  const defaultBg = '#fafafa';
                  const defaultColor = '#262626';
                  
                  // Active styles
                  let activeBorder, activeBg, activeColor;
                  
                  if (readOnly) {
                    activeBorder = '#d9d9d9';
                    activeBg = '#ffffff';
                    activeColor = '#262626';
                  } else if (isAlwaysActive) {
                      // Forced active style for always active modules
                    activeBorder = '#d9d9d9'; // Keeping it neutral as they are effectively read-only/mandatory
                    activeBg = '#f5f5f5';
                    activeColor = '#262626'; 
                     // Or maybe simulate active state but disabled interaction?
                     // Request: "Permanecen activados" -> visually active?
                     // Let's make them look active but maybe a bit different to show locked?
                     // If I use standard active colors, user might think they can click.
                     // But cursor will be not-allowed.
                     // Let's stick to standard active colors if `isChecked` is true, which it should be.
                     activeBorder = isDeleteAction ? '#ff4d4f' : '#1867FF';
                     activeBg = isDeleteAction ? '#fff1f0' : '#e6f7ff';
                     activeColor = isDeleteAction ? '#ff4d4f' : '#1867FF';
                  } else {
                    activeBorder = isDeleteAction ? '#ff4d4f' : '#1867FF';
                    activeBg = isDeleteAction ? '#fff1f0' : '#e6f7ff';
                    activeColor = isDeleteAction ? '#ff4d4f' : '#1867FF';
                  }
                  
                  const actionIcon = getActionIcon(action.value);

                  const tagContent = (
                      <CheckableTag
                          key={action.value}
                          checked={isChecked}
                          onChange={(checked) => handlePermissionClick(action.value, checked)}
                          className={`permission-tag ${isChecked ? 'permission-tag-checked' : ''} ${isDeleteAction ? 'permission-tag-delete' : ''} ${readOnly || isRestricted ? 'permission-tag-disabled' : ''}`}
                          style={{
                              border: isChecked ? `1px solid ${activeBorder}` : `1px solid ${defaultBorder}`,
                              background: isChecked ? activeBg : defaultBg,
                              color: isChecked ? activeColor : defaultColor,
                              margin: 0,
                              padding: '2px 10px',
                              fontSize: 12,
                              borderRadius: 4,
                              cursor: readOnly || isRestricted ? 'not-allowed' : 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                          }}
                      >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              {isChecked ? (
                                readOnly ? (
                                   <span style={{ fontSize: 10, display: 'flex', alignItems: 'center', color: '#595959' }}>
                                     {actionIcon}
                                   </span>
                                ) : (
                                  <CheckOutlined style={{ fontSize: 10 }} />
                                )
                              ) : (
                                <span style={{ fontSize: 10, display: 'flex', alignItems: 'center', opacity: 0.7 }}>
                                  {actionIcon}
                                </span>
                              )}
                              <span>{action.label}</span>
                          </div>
                      </CheckableTag>
                  );

                  if (isDeleteAction && !readOnly) {
                    return (
                      <Tooltip key={action.value} title="Permite eliminar registros de forma permanente. Esta acción no se puede deshacer.">
                        {tagContent}
                      </Tooltip>
                    );
                  }
                  
                  return tagContent;
              })}
          </Space>
        </div>
      </div>

      {/* Advanced Permissions Column */}
      <div style={{ width: '40%', paddingLeft: 24 }}>
        <Space size={[8, 8]} wrap>
            {advancedActions.map(action => {
                const isChecked = permission.custom?.[action.value] || false;
                const isDeleteAction = action.value.includes('delete') || action.label.includes('Eliminar');
                
                // Base styles
                const defaultBorder = '#d9d9d9';
                const defaultBg = '#fafafa';
                const defaultColor = '#262626';
                
                // Active styles
                let activeBorder, activeBg, activeColor;
                  
                if (readOnly) {
                  activeBorder = '#d9d9d9';
                  activeBg = '#ffffff';
                  activeColor = '#262626';
                } else if (isAlwaysActive) {
                     activeBorder = isDeleteAction ? '#ff4d4f' : '#1867FF';
                     activeBg = isDeleteAction ? '#fff1f0' : '#e6f7ff';
                     activeColor = isDeleteAction ? '#ff4d4f' : '#1867FF';
                } else {
                  activeBorder = isDeleteAction ? '#ff4d4f' : '#1867FF';
                  activeBg = isDeleteAction ? '#fff1f0' : '#e6f7ff';
                  activeColor = isDeleteAction ? '#ff4d4f' : '#1867FF';
                }
                
                const actionIcon = getActionIcon(action.value);
                
                const tagContent = (
                    <CheckableTag
                        key={action.value}
                        checked={isChecked}
                        onChange={(checked) => handlePermissionClick(action.value, checked)}
                        className={`permission-tag ${isChecked ? 'permission-tag-checked' : ''} ${readOnly || isRestricted ? 'permission-tag-disabled' : ''}`}
                        style={{
                            border: isChecked ? `1px solid ${activeBorder}` : `1px solid ${defaultBorder}`,
                            background: isChecked ? activeBg : defaultBg,
                            color: isChecked ? activeColor : defaultColor,
                            margin: 0,
                            padding: '2px 10px',
                            fontSize: 12,
                            borderRadius: 4,
                            cursor: readOnly || isRestricted ? 'not-allowed' : 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            {isChecked ? (
                                readOnly ? (
                                   <span style={{ fontSize: 10, display: 'flex', alignItems: 'center', color: '#595959' }}>
                                     {actionIcon}
                                   </span>
                                ) : (
                                  <CheckOutlined style={{ fontSize: 10 }} />
                                )
                            ) : (
                              <span style={{ fontSize: 10, display: 'flex', alignItems: 'center', opacity: 0.7 }}>
                                {actionIcon}
                              </span>
                            )}
                            <span>{action.label}</span>
                        </div>
                    </CheckableTag>
                );

                if (isDeleteAction) {
                    return (
                        <Tooltip key={action.value} title="Permite eliminar registros de forma permanente. Esta acción no se puede deshacer.">
                            {tagContent}
                        </Tooltip>
                    );
                }
                
                return tagContent;
            })}
        </Space>
        
        {/* Render assignable profiles selector if applicable */}
        {canAssignProfile && !readOnly && permission.enabled && (
             <div style={{ marginTop: 12, maxWidth: 400, padding: 8, background: '#f9f9f9', borderRadius: 6, border: '1px solid #eee' }}>
                 <Text style={{ fontSize: 12, display: 'block', marginBottom: 4, color: '#666' }}>Perfiles que puede asignar:</Text>
                 <Select
                     mode="multiple"
                     placeholder="Seleccionar perfiles..."
                     size="small"
                     value={permission.assignableProfiles || []}
                     onChange={handleAssignableProfilesChange}
                     options={INITIAL_DATA.profiles.map(p => ({ label: p.name, value: p.id }))}
                     maxTagCount="responsive"
                     style={{ width: '100%' }}
                 />
             </div>
         )}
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
  const { flow } = useABTest();
  const { modules: customModules, fetchModules } = useCustomModulesStore();

  useEffect(() => {
    fetchModules();
  }, [fetchModules]);

  const activeCustomModules = customModules.filter(m => m.active);

  const customModulesSection: PermissionSection | null = activeCustomModules.length > 0 ? {
    key: 'custom_modules',
    title: 'Módulos personalizados',
    subtitle: 'Permisos para módulos creados por tu organización',
    modules: activeCustomModules.map(m => ({
      key: `custom_${m.id}`,
      label: m.pluralName,
      actions: [
        { label: 'Leer', value: 'read' },
        { label: 'Crear', value: 'create' },
        { label: 'Editar', value: 'update' },
        { label: 'Eliminar', value: 'delete' },
        { label: 'Gestionar plantillas', value: 'manage_templates' },
      ],
    })),
  } : null;

  // Filter modules for marzo version (flow B)
  const filteredSections = PERMISSION_SECTIONS.map(section => ({
    ...section,
    modules: section.modules.filter(mod => 
      flow !== 'B' || !HIDDEN_MODULES_MARZO.includes(mod.key)
    )
  })).filter(section => section.modules.length > 0);

  const allSections = customModulesSection 
    ? [...filteredSections, customModulesSection] 
    : filteredSections;

  const handlePermissionChange = (moduleKey: string, permission: ModulePermission) => {
    if (!onChange) return;

    let newPermissions = {
      ...permissions,
      [moduleKey]: permission
    };

    // Logic: Activating "assign/remove device" (devices) also activates "read" and "update" (units)
    if (moduleKey === 'devices') {
        const assignDeviceEnabled = permission.custom?.['assign_device'];
        if (assignDeviceEnabled) {
            const unitsModuleDef = PERMISSION_SECTIONS.flatMap(s => s.modules).find(m => m.key === 'units');
            if (unitsModuleDef) {
                const unitsPerm = newPermissions['units'] || {
                    moduleKey: 'units',
                    enabled: false,
                    level: 'none',
                    granted: [],
                    custom: getDefaultCustom('none', unitsModuleDef)
                };
                
                const currentUnitsCustom = unitsPerm.custom || {};
                
                // Activate both read and update (Editar) permissions on units
                if (!unitsPerm.enabled || !currentUnitsCustom['read'] || !currentUnitsCustom['update']) {
                     const newUnitsCustom = { ...currentUnitsCustom, read: true, update: true };
                     newPermissions['units'] = {
                         ...unitsPerm,
                         enabled: true,
                         level: 'custom',
                         custom: newUnitsCustom,
                         granted: getGrantedText(unitsModuleDef, newUnitsCustom).split(', ')
                     };
                }
            }
        }
    }

    // Logic: Deactivating "read" (units) also deactivates "assign/remove device" (devices)
    if (moduleKey === 'units') {
        const readUnitsEnabled = permission.enabled && permission.custom?.['read'];
        if (!readUnitsEnabled) {
             const devicesPerm = newPermissions['devices'];
             if (devicesPerm && devicesPerm.enabled && devicesPerm.custom?.['assign_device']) {
                 const devicesModuleDef = PERMISSION_SECTIONS.flatMap(s => s.modules).find(m => m.key === 'devices');
                 if (devicesModuleDef) {
                     const newDevicesCustom = { ...devicesPerm.custom, assign_device: false };
                     newPermissions['devices'] = {
                         ...devicesPerm,
                         custom: newDevicesCustom,
                         granted: getGrantedText(devicesModuleDef, newDevicesCustom).split(', ')
                     };
                 }
             }
        }
    }

    // Logic: Activating "import" (units) also activates "read" (devices)
    if (moduleKey === 'units') {
        const importUnitsEnabled = permission.enabled && permission.custom?.['import'];
        if (importUnitsEnabled) {
            const devicesModuleDef = PERMISSION_SECTIONS.flatMap(s => s.modules).find(m => m.key === 'devices');
            if (devicesModuleDef) {
                const devicesPerm = newPermissions['devices'] || {
                    moduleKey: 'devices',
                    enabled: false,
                    level: 'none',
                    granted: [],
                    custom: getDefaultCustom('none', devicesModuleDef)
                };
                
                const currentDevicesCustom = devicesPerm.custom || {};
                
                if (!devicesPerm.enabled || !currentDevicesCustom['read']) {
                    const newDevicesCustom = { ...currentDevicesCustom, read: true };
                    newPermissions['devices'] = {
                        ...devicesPerm,
                        enabled: true,
                        level: 'custom',
                        custom: newDevicesCustom,
                        granted: getGrantedText(devicesModuleDef, newDevicesCustom).split(', ')
                    };
                }
            }
        }
    }

    // Logic: Activating "import" (zones) also activates "read" and "create" (zones)
    if (moduleKey === 'zones') {
        const importZonesEnabled = permission.enabled && permission.custom?.['import'];
        if (importZonesEnabled) {
            const zonesModuleDef = PERMISSION_SECTIONS.flatMap(s => s.modules).find(m => m.key === 'zones');
            if (zonesModuleDef) {
                const currentZonesCustom = permission.custom || {};
                
                if (!currentZonesCustom['read'] || !currentZonesCustom['create']) {
                    const newZonesCustom = { ...currentZonesCustom, read: true, create: true };
                    newPermissions['zones'] = {
                        ...permission,
                        custom: newZonesCustom,
                        granted: getGrantedText(zonesModuleDef, newZonesCustom).split(', ')
                    };
                }
            }
        }
    }

    // Logic: Deactivating "read" or "create" (zones) also deactivates "import" (zones)
    if (moduleKey === 'zones') {
        const readZonesEnabled = permission.enabled && permission.custom?.['read'];
        const createZonesEnabled = permission.enabled && permission.custom?.['create'];
        const importZonesEnabled = permission.custom?.['import'];
        
        if (importZonesEnabled && (!readZonesEnabled || !createZonesEnabled)) {
            const zonesModuleDef = PERMISSION_SECTIONS.flatMap(s => s.modules).find(m => m.key === 'zones');
            if (zonesModuleDef) {
                const newZonesCustom = { ...permission.custom, import: false };
                newPermissions['zones'] = {
                    ...newPermissions['zones'],
                    custom: newZonesCustom,
                    granted: getGrantedText(zonesModuleDef, newZonesCustom).split(', ')
                };
            }
        }
    }

    // Logic: Deactivating "read" (devices) also deactivates "import" (units)
    if (moduleKey === 'devices') {
        const readDevicesEnabled = permission.enabled && permission.custom?.['read'];
        
        if (!readDevicesEnabled) {
            const unitsPerm = newPermissions['units'];
            if (unitsPerm && unitsPerm.enabled && unitsPerm.custom?.['import']) {
                const unitsModuleDef = PERMISSION_SECTIONS.flatMap(s => s.modules).find(m => m.key === 'units');
                if (unitsModuleDef) {
                    const newUnitsCustom = { ...unitsPerm.custom, import: false };
                    newPermissions['units'] = {
                        ...unitsPerm,
                        custom: newUnitsCustom,
                        granted: getGrantedText(unitsModuleDef, newUnitsCustom).split(', ')
                    };
                }
            }
        }
    }

    onChange(newPermissions);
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
        {allSections.map(section => {
          const enabledModules = getEnabledModulesForSection(section);
          if (enabledModules.length === 0) return null;
          
          return (
            <div key={section.key}>
              <div style={{ marginBottom: 16 }}>
                <Title level={5} style={{ margin: 0, marginBottom: 0 }}>{section.title}</Title>
              </div>
              <div style={{ 
                background: '#fff',  
                border: '1px solid #d9d9d9', 
                borderRadius: 8, 
                padding: '8px 20px'
              }}>
                {enabledModules.map((mod, index) => {
                  const perm = permissions[mod.key];
                  return (
                    <PermissionModuleRow
                      key={mod.key}
                      module={mod}
                      permission={perm}
                      readOnly={true}
                      isLast={index === enabledModules.length - 1}
                      forceTableLayout={false}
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
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {allSections.map((section, index) => (
        <div key={section.key} style={{ marginBottom: 0 }}>
          <div style={{ marginBottom: 16 }}>
            <Title level={5} style={{ margin: 0, marginBottom: 0 }}>{section.title}</Title>
            <FormHelperText style={{ marginTop: 0 }}>{section.subtitle}</FormHelperText>
          </div>
          <div style={{ 
            background: '#fff', 
            border: '1px solid #d9d9d9', 
            borderRadius: 8, 
            padding: '8px 20px'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 0,
              padding: '8px 0',
              borderBottom: '1px solid #f0f0f0',
              marginBottom: 4
            }}>
              <div style={{ width: '60%', display: 'flex', alignItems: 'center' }}>
                <div style={{ width: 280 }}><Text type="secondary" style={{ fontSize: 12 }}>Módulo</Text></div>
                <div style={{ flex: 1 }}><Text type="secondary" style={{ fontSize: 12 }}>Permisos Generales</Text></div>
              </div>
              <div style={{ width: '40%', paddingLeft: 24 }}><Text type="secondary" style={{ fontSize: 12 }}>Permisos avanzados</Text></div>
            </div>
            {section.modules.map((mod, index) => {
              // Special handling for always active modules
              const isAlwaysActive = ['org_profile', 'geocoding'].includes(mod.key);
              
              let perm = permissions[mod.key];

              if (!perm) {
                perm = {
                  moduleKey: mod.key,
                  enabled: isAlwaysActive, // Default enabled if always active
                  level: isAlwaysActive ? 'custom' : 'none' as AccessLevel,
                  granted: isAlwaysActive ? mod.actions.map(a => a.label) : [],
                  custom: isAlwaysActive ? mod.actions.reduce((acc, a) => ({ ...acc, [a.value]: true }), {}) : {}
                };
              } else if (isAlwaysActive) {
                // Ensure always active modules are properly set regardless of state
                perm = {
                    ...perm,
                    enabled: true,
                    level: 'custom',
                    // Force all permissions to true for always active modules
                    custom: mod.actions.reduce((acc, a) => ({ ...acc, [a.value]: true }), {}),
                    granted: mod.actions.map(a => a.label)
                };
              }

              let warningElement = null;
              if (mod.key === 'monitoring' && !readOnly) {
                 const isMonitoringEnabled = perm.enabled;
                 const isUnitsEnabled = permissions['units']?.enabled;
                 const isZonesEnabled = permissions['zones']?.enabled;
                 const isEventsEnabled = permissions['events']?.enabled;

                 if (isMonitoringEnabled && !isUnitsEnabled && !isZonesEnabled && !isEventsEnabled) {
                     warningElement = (
                        <div style={{ 
                            padding: '8px 12px', 
                            background: '#fffbe6', 
                            border: '1px solid #ffe58f', 
                            borderRadius: 6, 
                            marginTop: -4,
                            marginBottom: 16,
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                                <InfoCircleOutlined style={{ color: '#faad14', fontSize: 14 }} />
                            </div>
                            <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                                <Text style={{ fontSize: 12, color: '#262626', lineHeight: '1.2', margin: 0 }}>
                                    Este módulo está relacionado con Unidades, Zonas y Eventos. Es necesario tener activo al menos uno de estos módulos para usarlo.
                                </Text>
                            </div>
                        </div>
                     );
                 }
              }

              const isLastModule = index === section.modules.length - 1;
              const suppressRowBorder = !!warningElement || isLastModule;

              return (
                <React.Fragment key={mod.key}>
                  <PermissionModuleRow
                    module={mod}
                    permission={perm}
                    onChange={(p) => handlePermissionChange(mod.key, p)}
                    readOnly={readOnly}
                    isLast={suppressRowBorder}
                  />
                  {warningElement}
                  {warningElement && !isLastModule && (
                      <div style={{ height: 1, backgroundColor: '#f5f5f5', width: '100%' }} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
          {index < allSections.length - 1 && <Divider style={{ margin: '32px 0' }} />}
        </div>
      ))}
    </div>
  );
};

export function generateDefaultPermissions(level: 'admin' | 'config' | 'operator' | 'auditor' | 'empty' | 'owner'): { [key: string]: ModulePermission } {
  const perms: { [key: string]: ModulePermission } = {};
  
  PERMISSION_SECTIONS.forEach(section => {
    section.modules.forEach(mod => {
      let perm: ModulePermission;
      
      if (level === 'admin' || level === 'owner') {
        const custom = getDefaultCustom('full', mod);
        perm = {
          moduleKey: mod.key,
          enabled: true,
          level: 'custom',
          granted: getGrantedText(mod, custom).split(', '),
          custom
        };
      } else if (level === 'config') {
        const isConfigModule = ['rules', 'zones', 'sensors', 'units', 'devices', 'gov_commands', 'gov_tags', 'org_profile', 'geocoding'].includes(mod.key);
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
        const isOperationModule = ['monitoring', 'events', 'reports', 'commands_exec', 'org_profile', 'geocoding'].includes(mod.key);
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
