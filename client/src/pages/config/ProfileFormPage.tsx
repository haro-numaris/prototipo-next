import React, { useState, useEffect } from 'react';
import { 
  Form, Input, message, Typography, Row, Col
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
  ConfigCard, ConfigSection, FormLabel, FormHelperText 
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
      noContainer
    >
      <Form form={form} layout="vertical">
        <ConfigCard bodyStyle={{ paddingBottom: 12 }}>
          <Title level={5} style={{ marginBottom: 24 }}>Información del Perfil</Title>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item 
                name="name" 
                label={<FormLabel label="Nombre del perfil" style={{ marginBottom: 0 }} />}
                style={{ marginBottom: 12 }}
                rules={[{ required: true, message: 'El nombre es requerido' }]}
              >
                <Input placeholder="Ej. Supervisor de Operaciones" size="large" data-testid="input-profile-name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item 
                name="description" 
                label={
                  <Text strong style={{ display: 'block' }}>
                    Descripción <span style={{ color: '#8c8c8c', fontSize: 12, fontWeight: 400 }}>(Recomendado)</span>
                  </Text>
                }
                style={{ marginBottom: 12 }}
              >
                <Input 
                  size="large"
                  placeholder="Describe brevemente el rol y responsabilidades..."
                  data-testid="input-profile-description"
                />
              </Form.Item>
            </Col>
          </Row>
        </ConfigCard>

        <ConfigCard>
          <ProfilePermissionsLayout 
            permissions={permissions}
            onChange={setPermissions}
            readOnly={false}
          />
        </ConfigCard>
      </Form>
    </ModuleFormPage>
  );
};

export default ProfileFormPage;
