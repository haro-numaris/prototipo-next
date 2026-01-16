import React from 'react';
import { 
  Switch, Typography, Space, Collapse, Checkbox, Row, Col, Tooltip, Divider
} from 'antd';
import { 
  SettingOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import { 
  ModulePermission, 
  PERMISSION_SECTIONS, 
  getGrantedText, 
  getDefaultCustom,
  ModuleDefinition
} from './ProfilePermissions';
import { useAuth } from '../../lib/authContext';

const { Text, Title } = Typography;
const { Panel } = Collapse;

interface ProfilePermissionsVariantCProps {
  permissions: { [key: string]: ModulePermission };
  onChange?: (permissions: { [key: string]: ModulePermission }) => void;
  readOnly?: boolean;
}

const ModulePanelContent: React.FC<{
  module: ModuleDefinition;
  permission: ModulePermission;
  onChange: (permission: ModulePermission) => void;
  readOnly: boolean;
  isRestricted: boolean;
}> = ({ module, permission, onChange, readOnly, isRestricted }) => {
  // Helper to split actions
  const crudActions = module.actions.filter(a => 
    ['read', 'read_catalog', 'create', 'create_link', 'update', 'edit_own', 'delete', 'delete_own', 'delete_unlink'].includes(a.value)
  );
  
  const advancedActions = module.actions.filter(a => 
    !['read', 'read_catalog', 'create', 'create_link', 'update', 'edit_own', 'delete', 'delete_own', 'delete_unlink'].includes(a.value)
  );

  const handlePermissionClick = (actionValue: string, checked: boolean) => {
    if (readOnly || isRestricted) return;
    
    const newCustom = { ...(permission.custom || {}) };
    newCustom[actionValue] = checked;
    
    // Auto-enable read/module logic
    const readAction = module.actions.find(a => 
      a.value === 'read' || a.value === 'read_catalog'
    );
    const readValue = readAction?.value;

    if (readValue) {
      if (checked && actionValue !== readValue) {
        newCustom[readValue] = true;
      }
      if (!checked && actionValue === readValue) {
        onChange({
          ...permission,
          enabled: false,
          level: 'none',
          granted: [],
          custom: getDefaultCustom('none', module)
        });
        return;
      }
    }

    const hasAnySelected = Object.values(newCustom).some(val => val === true);
    const newGranted = getGrantedText(module, newCustom).split(', ');

    onChange({
        ...permission,
        enabled: hasAnySelected,
        level: hasAnySelected ? 'custom' : 'none',
        granted: newGranted,
        custom: newCustom
    });
  };

  return (
    <div style={{ padding: '0 0 16px 0' }}>
      <Divider style={{ margin: '0 0 16px 0' }} />
      
      {/* Section 1: CRUD Actions */}
      {crudActions.length > 0 && (
        <div style={{ marginBottom: 24, display: 'flex', alignItems: 'flex-start' }}>
          <div style={{ width: '180px', flexShrink: 0, paddingTop: 5 }}>
            <Text strong>Configuración general:</Text>
          </div>
          
          <div style={{ flex: 1 }}>
            <Space size={16} wrap>
               {crudActions.map(action => {
                  const isChecked = permission.custom?.[action.value] || false;
                  const isDelete = action.value.includes('delete');
                  
                  const checkbox = (
                    <Checkbox 
                      key={action.value}
                      checked={isChecked}
                      disabled={readOnly || isRestricted}
                      onChange={(e) => handlePermissionClick(action.value, e.target.checked)}
                      style={{ 
                        color: isChecked && isDelete ? '#ff4d4f' : undefined 
                      }}
                    >
                      {action.label}
                    </Checkbox>
                  );

                  if (isDelete) {
                    return (
                      <Tooltip key={action.value} title="Permite eliminar registros de forma permanente">
                        {checkbox}
                      </Tooltip>
                    );
                  }
                  return checkbox;
               })}
            </Space>
          </div>
        </div>
      )}

      {/* Section 2: Advanced Actions */}
      {advancedActions.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
          <div style={{ width: '180px', flexShrink: 0, paddingTop: 5 }}>
            <Text strong>Configuración avanzada:</Text>
          </div>
          <div style={{ flex: 1 }}>
            <Space size={16} wrap>
              {advancedActions.map(action => {
                 const isChecked = permission.custom?.[action.value] || false;
                 return (
                   <Checkbox 
                      key={action.value}
                      checked={isChecked}
                      disabled={readOnly || isRestricted}
                      onChange={(e) => handlePermissionClick(action.value, e.target.checked)}
                   >
                     {action.label}
                   </Checkbox>
                 );
              })}
            </Space>
          </div>
        </div>
      )}
    </div>
  );
};

export const ProfilePermissionsVariantC: React.FC<ProfilePermissionsVariantCProps> = ({
  permissions,
  onChange,
  readOnly = false
}) => {
  const { currentUser } = useAuth();

  const handleModuleToggle = (moduleKey: string, module: ModuleDefinition, checked: boolean) => {
    if (!onChange) return;
    
    // If profiles module and not admin, return
    if (moduleKey === 'profiles' && !currentUser?.isAdmin) return;

    if (checked) {
      const defaultCustom = getDefaultCustom('full', module);
      onChange({
        ...permissions,
        [moduleKey]: {
          ...permissions[moduleKey],
          moduleKey,
          enabled: true,
          level: 'custom',
          granted: getGrantedText(module, defaultCustom).split(', '),
          custom: defaultCustom
        }
      });
    } else {
      onChange({
        ...permissions,
        [moduleKey]: {
          ...permissions[moduleKey],
          moduleKey,
          enabled: false,
          level: 'none',
          granted: [],
          custom: getDefaultCustom('none', module)
        }
      });
    }
  };

  const handlePermissionChange = (moduleKey: string, newPermission: ModulePermission) => {
    if (!onChange) return;
    onChange({
      ...permissions,
      [moduleKey]: newPermission
    });
  };

  const renderModuleHeader = (module: ModuleDefinition, enabled: boolean, isRestricted: boolean) => (
    <div 
      style={{ 
        display: 'flex', 
        alignItems: 'center', 
        width: '100%',
        cursor: (readOnly || isRestricted) ? 'default' : 'pointer'
      }} 
      onClick={(e) => {
        if (!readOnly && !isRestricted) {
          handleModuleToggle(module.key, module, !enabled);
        }
      }}
    >
      <div style={{ marginRight: 16 }} onClick={e => e.stopPropagation()}>
        <Switch 
          size="small"
          checked={enabled} 
          disabled={readOnly || isRestricted}
          onChange={(checked) => handleModuleToggle(module.key, module, checked)}
        />
      </div>
      <div style={{ flex: 1 }}>
        <Text strong style={{ display: 'block', color: enabled ? undefined : '#bfbfbf', fontSize: 16 }}>
          {module.label}
        </Text>
        <Text type="secondary" style={{ fontSize: 12 }}>
          Gestionar {module.label.toLowerCase()}
        </Text>
      </div>
    </div>
  );

  const renderSection = (sectionKey: string) => {
    const section = PERMISSION_SECTIONS.find(s => s.key === sectionKey);
    if (!section) return null;

    const activeKeys = section.modules
      .filter(m => permissions[m.key]?.enabled)
      .map(m => m.key);

    return (
      <Collapse 
        ghost 
        activeKey={activeKeys}
        expandIcon={() => null}
        style={{ background: 'transparent' }}
      >
        {section.modules.map(module => {
           const perm = permissions[module.key] || {
              moduleKey: module.key,
              enabled: false,
              level: 'none',
              granted: [],
              custom: {}
           };
           const isRestricted = module.key === 'profiles' && !currentUser?.isAdmin;

           return (
             <Panel
               key={module.key}
               header={renderModuleHeader(module, perm.enabled, isRestricted)}
               style={{ 
                 marginBottom: 12, 
                 background: '#fff', 
                 border: '1px solid #f0f0f0', 
                 borderRadius: 8,
                 overflow: 'hidden' 
               }}
             >
               {perm.enabled && (
                 <ModulePanelContent 
                    module={module}
                    permission={perm}
                    onChange={(p) => handlePermissionChange(module.key, p)}
                    readOnly={readOnly}
                    isRestricted={isRestricted}
                 />
               )}
               {!perm.enabled && (
                 <div style={{ padding: '16px 0', textAlign: 'center' }}>
                   <Text type="secondary">Activa el módulo para configurar sus permisos</Text>
                 </div>
               )}
             </Panel>
           );
        })}
      </Collapse>
    );
  };

  return (
    <div className="profile-permissions-variant-c">
      <Title level={5} style={{ marginBottom: 4 }}>Perfiles por módulos</Title>
      <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
        Determina los accesos que tendrá este perfil sobre los módulos del sistema.
      </Text>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        <div>
          <Title level={5} style={{ marginBottom: 0 }}>Módulos principales</Title>
          <Divider style={{ margin: '12px 0 24px 0' }} />
          {renderSection('modules')}
        </div>

        <div>
          <Title level={5} style={{ marginBottom: 0 }}>Funcionalidad de módulos</Title>
          <Divider style={{ margin: '12px 0 24px 0' }} />
          {renderSection('transversal')}
        </div>

        <div>
          <Title level={5} style={{ marginBottom: 0 }}>Módulos del sistema</Title>
          <Divider style={{ margin: '12px 0 24px 0' }} />
          {renderSection('system')}
        </div>
      </div>
    </div>
  );
};
