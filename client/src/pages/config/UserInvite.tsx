import React, { useState } from 'react';
import { 
  Form, Select, Button, Typography, Breadcrumb, Radio, message, Tag, Space 
} from 'antd';
import { ArrowLeftOutlined, SendOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { INITIAL_DATA } from '../../lib/mockData';

const { Title, Text } = Typography;
const { Option } = Select;

const UserInvite: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [visibilityScope, setVisibilityScope] = useState('full');

  const onFinish = (values: any) => {
    console.log('Inviting user:', values);
    message.success('Invitación enviada correctamente');
    navigate('/config/usuarios');
  };

  return (
    <div style={{ padding: 24, maxWidth: 800, margin: '0 auto', background: '#fff', borderRadius: 8 }}>
      <Breadcrumb items={[
        { title: <a onClick={() => navigate('/config/usuarios')}>Usuarios</a> },
        { title: 'Invitar usuario' },
      ]} style={{ marginBottom: 16 }} />

      <Title level={3} style={{ marginBottom: 24 }}>Invitar usuarios</Title>

      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ scopeType: 'full' }}>
        <Form.Item 
          name="emails" 
          label="Correos electrónicos" 
          rules={[{ required: true, message: 'Ingresa al menos un correo' }]}
          help="Puedes ingresar múltiples correos separándolos con Enter"
        >
          <Select mode="tags" placeholder="ejemplo@empresa.com" open={false} tokenSeparators={[',', ' ']} />
        </Form.Item>

        <Form.Item 
          name="profileId" 
          label="Perfil" 
          rules={[{ required: true, message: 'Selecciona un perfil' }]}
        >
          <Select placeholder="Selecciona un perfil">
            {INITIAL_DATA.profiles.map(p => (
              <Option key={p.id} value={p.id}>{p.name}</Option>
            ))}
          </Select>
        </Form.Item>

        <div style={{ marginBottom: 24, padding: 16, border: '1px solid #f0f0f0', borderRadius: 6 }}>
           <Form.Item label="Alcance de visibilidad" name="scopeType" style={{ marginBottom: 12 }}>
             <Radio.Group onChange={(e) => setVisibilityScope(e.target.value)} value={visibilityScope}>
               <Space direction="vertical">
                 <Radio value="full">
                   Vincular todo excepto seleccionados
                   <div style={{ fontSize: 12, color: '#999', marginLeft: 24 }}>
                     El usuario tendrá acceso a toda la flota por defecto.
                   </div>
                 </Radio>
                 <Radio value="restricted">
                   Vincular solo seleccionados
                   <div style={{ fontSize: 12, color: '#999', marginLeft: 24 }}>
                     El usuario solo verá las etiquetas seleccionadas.
                   </div>
                 </Radio>
               </Space>
             </Radio.Group>
           </Form.Item>

           <Form.Item 
             name="tags" 
             label="Etiquetas"
           >
             <Select 
                mode="multiple" 
                placeholder="Buscar etiquetas (Cliente, Zona, Flota...)"
                options={INITIAL_DATA.tags.map(t => ({ label: t, value: t }))}
              />
           </Form.Item>
           
           <div style={{ marginTop: 8, padding: '8px 12px', background: '#f9f9f9', borderRadius: 4, fontSize: 13 }}>
             <Text type="secondary">Resultado: </Text>
             <Text strong>
               {visibilityScope === 'full' ? 'Acceso total (0 excepciones)' : 'Acceso restringido (0 etiquetas)'}
             </Text>
           </div>
        </div>

        <Form.Item>
          <Space>
            <Button onClick={() => navigate('/config/usuarios')}>Cancelar</Button>
            <Button type="primary" htmlType="submit" icon={<SendOutlined />}>
              Enviar invitación
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  );
};

export default UserInvite;
