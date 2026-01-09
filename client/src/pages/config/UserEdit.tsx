import React, { useState } from 'react';
import { 
  Form, Input, Select, Row, Col, Typography, message
} from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { ModuleFormPage } from '../../components/common/ModuleComponents';
import { INITIAL_DATA } from '../../lib/mockData';
import { useProfileStore } from '../../lib/profileStore';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const UserEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form] = Form.useForm();
  
  const user = INITIAL_DATA.users.find(u => u.id === id);
  const profiles = useProfileStore((state) => state.profiles);
  const activeProfiles = profiles.filter(p => p.status === 'active');
  
  if (!user) {
    navigate('/usuarios');
    return null;
  }

  const handleSubmit = () => {
    form.validateFields().then(values => {
      console.log('Updated user:', { ...user, ...values });
      message.success('Usuario actualizado correctamente');
      navigate(`/usuarios/${id}`);
    });
  };

  return (
    <ModuleFormPage
      title="Editar Usuario"
      onCancel={() => navigate(`/usuarios/${id}`)}
      onSave={handleSubmit}
      saveLabel="Guardar cambios"
    >
      <Form 
        form={form} 
        layout="vertical"
        initialValues={{
          name: user.name,
          description: user.description || '',
          profileId: user.profileId,
          status: user.status
        }}
      >
        <div style={{ marginBottom: 32 }}>
          <Title level={5} style={{ marginBottom: 16 }}>Información del Usuario</Title>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item 
                name="name" 
                label="Nombre completo" 
                rules={[{ required: true, message: 'El nombre es requerido' }]}
              >
                <Input size="large" data-testid="input-user-name" disabled style={{ backgroundColor: '#f5f5f5' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Correo Electrónico">
                <Input 
                  size="large" 
                  value={user.email} 
                  disabled 
                  style={{ backgroundColor: '#f5f5f5' }}
                />
                <Text type="secondary" style={{ fontSize: 12, marginTop: 4, display: 'block' }}>
                  El correo electrónico no se puede modificar
                </Text>
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="description" label="Descripción / Cargo">
                <TextArea rows={2} placeholder="Ej. Supervisor de turno nocturno..." data-testid="input-user-description" />
              </Form.Item>
            </Col>
          </Row>
        </div>

        <div style={{ marginBottom: 32 }}>
          <Title level={5} style={{ marginBottom: 16 }}>Sistema y Permisos</Title>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item 
                name="profileId" 
                label="Perfil de Acceso" 
                rules={[{ required: true, message: 'El perfil es requerido' }]}
                extra="Define qué acciones puede realizar el usuario."
              >
                <Select size="large" placeholder="Seleccione un perfil" data-testid="select-user-profile">
                  <Select.OptGroup label="Sistema">
                    {activeProfiles.filter(p => p.type === 'system').map(p => (
                      <Option key={p.id} value={p.id}>{p.name}</Option>
                    ))}
                  </Select.OptGroup>
                  {activeProfiles.filter(p => p.type === 'custom').length > 0 && (
                    <Select.OptGroup label="Personalizados">
                      {activeProfiles.filter(p => p.type === 'custom').map(p => (
                        <Option key={p.id} value={p.id}>{p.name}</Option>
                      ))}
                    </Select.OptGroup>
                  )}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item 
                name="status" 
                label="Estado"
                extra={user.status === 'pending' ? 'El usuario debe aceptar la invitación para poder cambiar su estado.' : undefined}
              >
                {user.status === 'pending' ? (
                  <Select size="large" disabled value="pending" data-testid="select-user-status">
                    <Option value="pending">Pendiente</Option>
                  </Select>
                ) : (
                  <Select size="large" data-testid="select-user-status">
                    <Option value="active">Activado</Option>
                    <Option value="inactive">Desactivado</Option>
                  </Select>
                )}
              </Form.Item>
            </Col>
          </Row>
        </div>
      </Form>
    </ModuleFormPage>
  );
};

export default UserEdit;
