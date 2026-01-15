import React, { useState, useEffect } from 'react';
import { 
  Form, Input, Button, Select, Row, Col, Typography, Space, message, Card, Tag, Tooltip, Alert, Badge
} from 'antd';
import { 
    InfoCircleOutlined, WarningOutlined, LockOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { ModuleFormPage } from '../../components/common/ModuleComponents';
import { useProfileStore } from '../../lib/profileStore';
import { useAuth } from '../../lib/authContext';
import { NEW_PERMISSIONS_CATALOG } from '../../constants/permissionsCatalog';

const { Title, Text } = Typography;
const { Option } = Select;

const ProfileForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form] = Form.useForm();
  const isEditing = id && id !== 'new';
  
  const { profiles, addProfile, updateProfile, getProfile } = useProfileStore();
  const { currentUser } = useAuth();
  
  // Permissions state: Map of moduleKey -> string[] (list of selected action values)
  const [selectedPermissions, setSelectedPermissions] = useState<Record<string, string[]>>({});
  
  const existingProfile = isEditing ? getProfile(id!) : null;
  const isSystemProfile = existingProfile?.type === 'system';
  const isAdmin = currentUser?.isAdmin; // Or logic based on profile

  // Redirect if not admin (guardrail)
  useEffect(() => {
    if (!isAdmin) {
      message.error('No tienes permisos para acceder a esta página');
      navigate('/usuarios/perfiles');
    }
  }, [isAdmin, navigate]);

  // Load data
  useEffect(() => {
    if (existingProfile) {
      form.setFieldsValue({
        name: existingProfile.name,
        description: existingProfile.description,
      });

      // Hydrate permissions
      // Assuming existingProfile.permissions is an array of strings like "module:action"
      // or we need to adapt if it's the old structure. 
      // For this refactor, let's assume we start fresh or convert best-effort.
      // Since we are refactoring, let's treat old data as empty or try to map.
      // Ideally, the backend would migrate. Here we just init empty for simplicity 
      // or map if we had a mapper function. 
      // Let's assume for Custom profiles we store as new format.
      // For System profiles, we don't edit them anyway.
      
      if (Array.isArray(existingProfile.permissions) && existingProfile.permissions.length > 0 && typeof existingProfile.permissions[0] === 'string') {
          // Parse "module:action" strings
          const newMap: Record<string, string[]> = {};
          (existingProfile.permissions as string[]).forEach((permStr: string) => {
              const [mod, act] = permStr.split(':');
              if (mod && act) {
                  if (!newMap[mod]) newMap[mod] = [];
                  newMap[mod].push(act);
              }
          });
          setSelectedPermissions(newMap);
      }
    }
  }, [existingProfile, form]);

  const handleModulePermissionChange = (moduleKey: string, values: string[]) => {
      // Logic:
      // 1. If user selects something and "read" is not present, check if we should add it?
      // Requirement: "Default al activar módulo: seleccionar automáticamente “Leer” si existe."
      // BUT this is usually when "Activating". Here we just have the multiselect.
      // Let's implement: If "values" is not empty and "read" (or equivalent) is missing, and it was just added (length increased), add read.
      // Actually, standard behavior: just let them select. 
      // Requirement: "No usar toggle. Considerar “módulo activo” cuando el usuario selecciona al menos 1 permiso."
      
      const moduleDef = NEW_PERMISSIONS_CATALOG.flatMap(s => s.modules).find(m => m.key === moduleKey);
      if (!moduleDef) return;

      let newValues = [...values];
      
      // Auto-select read if starting from empty
      const prevValues = selectedPermissions[moduleKey] || [];
      const isActivating = prevValues.length === 0 && newValues.length > 0;
      
      if (isActivating) {
          // Find read-like action
          const readAction = moduleDef.actions.find(a => a.value.includes('read') || a.value === 'read');
          if (readAction && !newValues.includes(readAction.value)) {
              newValues = [readAction.value, ...newValues];
          }
      }

      // If user explicitly removes read, should we remove all? 
      // Requirement: "Si el usuario elimina todos los permisos, el módulo se considera inactivo".
      // Usually removing read makes other perms useless, but let's stick to simple multiselect behavior.

      setSelectedPermissions(prev => ({
          ...prev,
          [moduleKey]: newValues
      }));
  };

  const onFinish = (values: any) => {
      // Validate limits
      if (!isEditing) {
        const systemCount = profiles.filter(p => p.type === 'system').length;
        const customCount = profiles.filter(p => p.type === 'custom').length;
        if (customCount >= 6) {
            message.error('Has alcanzado el límite de 6 perfiles personalizados.');
            return;
        }
        if (profiles.length >= 10) {
            message.error('Has alcanzado el límite total de 10 perfiles.');
            return;
        }
      }

      // Flatten permissions to "module:action"
      const flatPermissions: string[] = [];
      Object.entries(selectedPermissions).forEach(([modKey, actions]) => {
          actions.forEach(act => {
              flatPermissions.push(`${modKey}:${act}`);
          });
      });

      const profileData = {
          name: values.name,
          description: values.description,
          type: isEditing ? existingProfile!.type : 'custom', // Only create custom
          permissions: flatPermissions,
          // userCount managed by store/backend
      };

      if (isEditing) {
          updateProfile(id!, profileData);
          message.success('Perfil actualizado');
      } else {
          addProfile({ ...profileData, status: 'active' });
          message.success('Perfil creado');
      }
      navigate('/usuarios/perfiles');
  };

  if (!isAdmin) return null;

  return (
    <ModuleFormPage
      title={isEditing ? 'Editar Perfil' : 'Crear Perfil'}
      onCancel={() => navigate('/usuarios/perfiles')}
      onSave={() => form.submit()}
      saveLabel="Guardar Perfil"
      noContainer
    >
      <Form form={form} layout="vertical" onFinish={onFinish}>
         {/* General Info */}
         <Card bordered={false} style={{ marginBottom: 24, borderRadius: 8, boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
            <Title level={5}>Información General</Title>
            <Row gutter={24}>
                <Col span={12}>
                    <Form.Item name="name" label="Nombre" rules={[{ required: true, message: 'El nombre es obligatorio' }]}>
                        <Input placeholder="Ej. Supervisor Regional" disabled={isSystemProfile} />
                    </Form.Item>
                </Col>
                <Col span={12}>
                    <Form.Item name="description" label="Descripción">
                        <Input placeholder="Descripción corta del rol" disabled={isSystemProfile} />
                    </Form.Item>
                </Col>
            </Row>
            {isSystemProfile && (
                <Alert type="info" message="Este es un perfil de Sistema. Sus permisos son de solo lectura." showIcon style={{ marginTop: 12 }} />
            )}
         </Card>

         {/* Permissions Sections */}
         <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
             {NEW_PERMISSIONS_CATALOG.map(section => (
                 <Card 
                    key={section.key} 
                    title={
                        <Space direction="vertical" size={0}>
                            <Text strong style={{ fontSize: 16 }}>{section.title}</Text>
                            <Text type="secondary" style={{ fontSize: 13, fontWeight: 400 }}>{section.subtitle}</Text>
                        </Space>
                    }
                    bordered={false}
                    style={{ borderRadius: 8, boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}
                    bodyStyle={{ padding: '0 24px 24px' }}
                 >
                     {section.modules.map(module => {
                         const currentSelected = selectedPermissions[module.key] || [];
                         const isActive = currentSelected.length > 0;

                         return (
                             <div key={module.key} style={{ 
                                 padding: '16px 0', 
                                 borderBottom: '1px solid #f0f0f0',
                                 display: 'flex',
                                 alignItems: 'flex-start',
                                 gap: 24
                             }}>
                                 <div style={{ width: 200, paddingTop: 4 }}>
                                     <Text strong style={{ color: isActive ? '#1890ff' : 'inherit' }}>{module.label}</Text>
                                     {module.description && <div style={{ fontSize: 12, color: '#888' }}>{module.description}</div>}
                                 </div>
                                 <div style={{ flex: 1 }}>
                                     <Select
                                         mode="multiple"
                                         style={{ width: '100%' }}
                                         placeholder="Seleccionar permisos..."
                                         value={currentSelected}
                                         onChange={(vals) => handleModulePermissionChange(module.key, vals)}
                                         disabled={isSystemProfile}
                                         optionLabelProp="label"
                                         maxTagCount="responsive"
                                     >
                                         {module.actions.map(action => (
                                             <Option key={action.value} value={action.value} label={action.label}>
                                                 <Space>
                                                     {action.label}
                                                     {action.isDanger && <WarningOutlined style={{ color: '#ff4d4f' }} />}
                                                     {action.value === 'delete' && <Tooltip title="Recomendado desactivar en V1"><InfoCircleOutlined style={{ color: '#faad14' }} /></Tooltip>}
                                                 </Space>
                                             </Option>
                                         ))}
                                     </Select>
                                     {/* Selected tags display below (optional as Select handles it, but explicit list requested) */}
                                     {isActive && (
                                         <div style={{ marginTop: 8 }}>
                                             <Space size={[0, 8]} wrap>
                                                 {currentSelected.map(val => {
                                                     const act = module.actions.find(a => a.value === val);
                                                     return (
                                                         <Tag key={val} color="blue" closable={!isSystemProfile} onClose={() => handleModulePermissionChange(module.key, currentSelected.filter(v => v !== val))}>
                                                             {act?.label || val}
                                                         </Tag>
                                                     );
                                                 })}
                                             </Space>
                                         </div>
                                     )}
                                 </div>
                             </div>
                         );
                     })}
                 </Card>
             ))}
         </div>
      </Form>
    </ModuleFormPage>
  );
};

export default ProfileForm;
