import React, { useState, useEffect } from 'react';
import { 
  Form, Input, Button, Space, message, Typography
} from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { INITIAL_DATA } from '../../lib/mockData';
import { ModuleFormPage } from '../../components/common/ModuleComponents';
import { 
  ProfilePermissionsLayout, 
  generateDefaultPermissions,
  ModulePermission 
} from '../../components/config/ProfilePermissions';

const { Title, Text } = Typography;
const { TextArea } = Input;

const ProfileFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id && id !== 'new');
  
  const existingProfile = isEditing 
    ? INITIAL_DATA.profiles.find(p => p.id === id) 
    : null;

  if (isEditing && existingProfile?.type === 'system') {
    navigate(`/usuarios/perfiles/${id}`);
    return null;
  }

  const [form] = Form.useForm();
  const [permissions, setPermissions] = useState<{ [key: string]: ModulePermission }>(
    generateDefaultPermissions('empty')
  );

  useEffect(() => {
    if (existingProfile) {
      form.setFieldsValue({
        name: existingProfile.name,
        description: existingProfile.description,
      });
    }
  }, [existingProfile, form]);

  const handleSubmit = () => {
    form.validateFields().then(values => {
      console.log('Profile data:', { ...values, permissions });
      message.success(isEditing ? 'Perfil actualizado correctamente' : 'Perfil creado correctamente');
      navigate(isEditing ? `/usuarios/perfiles/${id}` : '/usuarios/perfiles');
    }).catch(err => {
      console.error('Validation failed:', err);
    });
  };

  return (
    <ModuleFormPage
      title={isEditing ? 'Editar Perfil' : 'Crear Perfil'}
      onCancel={() => navigate(isEditing ? `/usuarios/perfiles/${id}` : '/usuarios/perfiles')}
      onSave={handleSubmit}
      saveLabel={isEditing ? 'Guardar cambios' : 'Crear perfil'}
    >
      <Form form={form} layout="vertical">
        <div style={{ marginBottom: 32 }}>
          <Title level={5} style={{ marginBottom: 16 }}>Información del Perfil</Title>
          <div style={{ maxWidth: 600 }}>
            <Form.Item 
              name="name" 
              label="Nombre del perfil" 
              rules={[{ required: true, message: 'El nombre es requerido' }]}
            >
              <Input placeholder="Ej. Supervisor de Operaciones" size="large" data-testid="input-profile-name" />
            </Form.Item>
            <Form.Item 
              name="description" 
              label="Descripción (opcional)"
            >
              <TextArea 
                rows={3} 
                placeholder="Describe brevemente el rol y responsabilidades de este perfil..."
                data-testid="input-profile-description"
              />
            </Form.Item>
          </div>
        </div>

        <div>
          <Title level={5} style={{ marginBottom: 16 }}>Permisos</Title>
          <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
            Configura los permisos por módulo. Activa el acceso y selecciona el nivel correspondiente.
          </Text>
          <ProfilePermissionsLayout 
            permissions={permissions}
            onChange={setPermissions}
            readOnly={false}
          />
        </div>
      </Form>
    </ModuleFormPage>
  );
};

export default ProfileFormPage;
