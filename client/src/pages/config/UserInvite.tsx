import React, { useState } from 'react';
import { 
  Form, Select, Input, Typography, Radio, message, Space, Row, Col 
} from 'antd';
import { useNavigate } from 'react-router-dom';
import { INITIAL_DATA } from '../../lib/mockData';
import { ModuleFormPage } from '../../components/common/ModuleComponents';

const { Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const UserInvite: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [visibilityScope, setVisibilityScope] = useState('full');

  const onFinish = () => {
    form.validateFields().then(values => {
      console.log('Creating user:', values);
      message.success('Usuario creado correctamente');
      navigate('/usuarios');
    });
  };

  return (
    <ModuleFormPage
      title="Crear Usuario"
      onCancel={() => navigate('/usuarios')}
      onSave={onFinish}
      saveLabel="Guardar"
    >
      <Form 
        form={form} 
        layout="vertical" 
        initialValues={{ scopeType: 'full', status: 'active' }}
        requiredMark={false} // Hide default asterisk to match screenshot style if needed, or keep it
      >
        {/* General Information Section */}
        <div style={{ marginBottom: 24 }}>
          <Title level={5} style={{ marginBottom: 16, fontSize: 14, fontWeight: 700 }}>Información general</Title>
          
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item 
                name="name" 
                label="Nombre" 
                rules={[{ required: true, message: 'Ingresa el nombre' }]}
              >
                <Input placeholder="" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item 
                name="email" 
                label="Correo electrónico" 
                rules={[{ required: true, message: 'Ingresa el correo' }, { type: 'email', message: 'Correo inválido' }]}
              >
                <Input placeholder="" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item 
            name="description" 
            label="Descripción"
          >
            <TextArea 
              rows={4} 
              placeholder="" 
              showCount 
              maxLength={350} 
              style={{ resize: 'none' }}
            />
          </Form.Item>
        </div>

        {/* System Information Section */}
        <div>
          <Title level={5} style={{ marginBottom: 16, fontSize: 14, fontWeight: 700 }}>Información de sistema</Title>
          
          <Form.Item 
            name="profileId" 
            label="Perfil asignado" 
            rules={[{ required: true, message: 'Selecciona un perfil' }]}
          >
            <Select placeholder="Seleccionar Perfil">
              {INITIAL_DATA.profiles.map(p => (
                <Option key={p.id} value={p.id}>{p.name}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item label="Alcance de visibilidad" name="scopeType" style={{ marginBottom: 12 }}>
            <Radio.Group onChange={(e) => setVisibilityScope(e.target.value)} value={visibilityScope} style={{ width: '100%' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ 
                  border: `1px solid ${visibilityScope === 'full' ? '#1890ff' : '#d9d9d9'}`, 
                  borderRadius: 6, 
                  padding: 12,
                  background: visibilityScope === 'full' ? '#e6f7ff' : 'transparent',
                  transition: 'all 0.3s'
                }}>
                  <Radio value="full">Total (Ver toda la flota)</Radio>
                </div>
                
                <div style={{ 
                  border: `1px solid ${visibilityScope === 'restricted' ? '#1890ff' : '#d9d9d9'}`, 
                  borderRadius: 6, 
                  padding: 12,
                  background: visibilityScope === 'restricted' ? '#e6f7ff' : 'transparent',
                  transition: 'all 0.3s'
                }}>
                  <Radio value="restricted">Restringido (Seleccionar Alcance)</Radio>
                </div>
              </div>
            </Radio.Group>
          </Form.Item>

          {visibilityScope === 'restricted' && (
            <Form.Item 
              name="scopeId" 
              label="Seleccionar Alcance"
              rules={[{ required: true, message: 'Selecciona un alcance' }]}
            >
              <Select 
                placeholder="Seleccionar alcance de visibilidad..."
                style={{ width: '100%' }}
              >
                 <Option value="scope-1">Zona Norte (Acceso exclusivo)</Option>
                 <Option value="scope-2">Flota Premium (Acceso exclusivo)</Option>
              </Select>
            </Form.Item>
          )}
        </div>
      </Form>
    </ModuleFormPage>
  );
};

export default UserInvite;
