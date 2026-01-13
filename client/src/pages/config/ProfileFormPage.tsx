import React, { useState, useEffect } from 'react';
import { 
  Form, Input, message, Typography
} from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { ModuleFormPage } from '../../components/common/ModuleComponents';
import { 
  ProfilePermissionsLayout, 
  generateDefaultPermissions,
  ModulePermission 
} from '../../components/config/ProfilePermissions';
import { useProfileStore } from '../../lib/profileStore';
import { 
  ConfigSection, FormLabel, FormHelperText 
} from '../../components/common/ConfigComponents';

const { Title, Text } = Typography;
const { TextArea } = Input;

const ProfileFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id && id !== 'new');
  
  const { getProfile, addProfile, updateProfile } = useProfileStore();
  const existingProfile = isEditing ? getProfile(id!) : null;

  const [form] = Form.useForm();
  const [permissions, setPermissions] = useState<{ [key: string]: ModulePermission }>(
    existingProfile?.permissions && Object.keys(existingProfile.permissions).length > 0
      ? existingProfile.permissions
      : generateDefaultPermissions('empty')
  );

  useEffect(() => {
    if (existingProfile) {
      form.setFieldsValue({
        name: existingProfile.name,
        description: existingProfile.description,
      });
      if (existingProfile.permissions && Object.keys(existingProfile.permissions).length > 0) {
        setPermissions(existingProfile.permissions);
      }
    }
  }, [existingProfile, form]);

  const handleSubmit = () => {
    form.validateFields().then(values => {
      if (isEditing && existingProfile) {
        updateProfile(id!, {
          name: values.name,
          description: values.description || '',
          permissions,
        });
        message.success('Perfil actualizado correctamente');
        navigate(`/usuarios/perfiles/${id}`);
      } else {
        const newId = addProfile({
          name: values.name,
          description: values.description || '',
          type: 'custom',
          status: 'active',
          permissions,
        });
        message.success('Perfil creado correctamente');
        navigate(`/usuarios/perfiles/${newId}`);
      }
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
        <ConfigSection style={{ marginBottom: 32 }}>
          <Title level={5} style={{ marginBottom: 16 }}>Información del Perfil</Title>
          <div style={{ maxWidth: 600 }}>
            <Form.Item 
              name="name" 
              label={<FormLabel label="Nombre del perfil" required style={{ marginBottom: 0 }} />}
              rules={[{ required: true, message: 'El nombre es requerido' }]}
            >
              <Input placeholder="Ej. Supervisor de Operaciones" size="large" data-testid="input-profile-name" />
            </Form.Item>
          </div>
          <Form.Item 
            name="description" 
            label={<FormLabel label="Descripción (opcional)" style={{ marginBottom: 0 }} />}
          >
            <TextArea 
              rows={3} 
              placeholder="Describe brevemente el rol y responsabilidades de este perfil..."
              data-testid="input-profile-description"
            />
          </Form.Item>
        </ConfigSection>

        <div>
          <Title level={5} style={{ marginBottom: 16 }}>Permisos</Title>
          <FormHelperText style={{ marginBottom: 16, marginTop: 0 }}>
            Configura los permisos por módulo. Activa el acceso y selecciona el nivel correspondiente.
          </FormHelperText>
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
