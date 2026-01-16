import React, { useState } from 'react';
import { 
  Form, Input, Select, Row, Col, Typography, message, Tooltip
} from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { ModuleFormPage } from '../../components/common/ModuleComponents';
import { useProfileStore } from '../../lib/profileStore';
import { useUsersStore } from '../../lib/usersStore';
import { useAuth } from '../../lib/authContext';
import { canAssignProfile } from '../../lib/authUtils';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const UserEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form] = Form.useForm();
  
  const { users, updateUser } = useUsersStore();
  const { currentUser } = useAuth();
  
  const user = users.find(u => u.id === id);
  const profiles = useProfileStore((state) => state.profiles);
  const activeProfiles = profiles.filter(p => p.status === 'active');
  
  if (!user) {
    navigate('/usuarios');
    return null;
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await updateUser(user.id, values, currentUser);
      message.success('Usuario actualizado correctamente');
      navigate(`/usuarios/${id}`);
    } catch (error: any) {
      // Show notification for backend errors (403, 409)
      message.error(error.message);
    }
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
                    {activeProfiles.filter(p => p.type === 'system').map(p => {
                      const isDisabled = !canAssignProfile(p.id, currentUser);
                      return (
                        <Option key={p.id} value={p.id} disabled={isDisabled}>
                          {isDisabled ? (
                             <Tooltip title="Solo un Administrador puede asignar este perfil">
                               {p.name}
                             </Tooltip>
                          ) : p.name}
                        </Option>
                      );
                    })}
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

        {/* Audit info footer */}
        <div style={{ 
          marginTop: 24, 
          padding: 24, 
          background: '#fafafa', 
          borderRadius: 8,
          border: '1px solid #f0f0f0'
        }}>
          <Row gutter={24}>
            <Col span={12}>
              <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 4 }}>Invitado por:</Text>
              <div style={{ fontSize: 13, color: '#595959' }}>
                <span style={{ fontWeight: 500 }}>david.barba@numaris.com</span>
                <span style={{ marginLeft: 8, color: '#8c8c8c' }}>1 Octubre 2025, 11:42</span>
              </div>
            </Col>
            <Col span={12}>
              <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 4 }}>Modificado por:</Text>
              <div style={{ fontSize: 13, color: '#595959' }}>
                <span style={{ fontWeight: 500 }}>jesus.haro@numaris.com</span>
                <span style={{ marginLeft: 8, color: '#8c8c8c' }}>1 Octubre 2025, 11:42</span>
              </div>
            </Col>
          </Row>
        </div>
      </Form>
    </ModuleFormPage>
  );
};

export default UserEdit;
