import React, { useState } from 'react';
import { 
  Typography, Breadcrumb, Button, Card, Row, Col, Avatar, Tag, Modal, Radio, Select, Space, message 
} from 'antd';
import { 
  EditOutlined, StopOutlined, UserOutlined, GlobalOutlined, InfoCircleOutlined 
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { INITIAL_DATA } from '../../lib/mockData';

const { Title, Text } = Typography;
const { Option } = Select;

const UserDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const user = INITIAL_DATA.users.find(u => u.id === id) || INITIAL_DATA.users[0];
  const profile = INITIAL_DATA.profiles.find(p => p.id === user.profileId);
  
  const [isScopeModalOpen, setIsScopeModalOpen] = useState(false);
  const [scopeMode, setScopeMode] = useState<'full' | 'restricted'>(user.visibilityScope);
  const [selectedTags, setSelectedTags] = useState<string[]>(user.tags);

  const handleSaveScope = () => {
    message.success('Alcance de visibilidad actualizado');
    setIsScopeModalOpen(false);
  };

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      <Breadcrumb items={[
        { title: <a onClick={() => navigate('/config/usuarios')}>Usuarios</a> },
        { title: user.name },
      ]} style={{ marginBottom: 16 }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Space size="middle">
          <Avatar size={64} icon={<UserOutlined />} />
          <div>
            <Title level={3} style={{ margin: 0 }}>{user.name}</Title>
            <Text type="secondary">{user.email}</Text>
          </div>
        </Space>
        <Space>
           <Button danger icon={<StopOutlined />}>Desactivar</Button>
           <Button icon={<EditOutlined />}>Editar</Button>
        </Space>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card title="Información General" bordered={false} style={{ height: '100%' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <Text type="secondary">Estado</Text>
                <div><Tag color={user.status === 'active' ? 'green' : 'default'}>{user.status.toUpperCase()}</Tag></div>
              </div>
              <div>
                <Text type="secondary">Último acceso</Text>
                <div>{new Date(user.lastAccess).toLocaleString()}</div>
              </div>
              <div>
                <Text type="secondary">ID Usuario</Text>
                <div style={{ fontFamily: 'monospace' }}>{user.id}</div>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card title="Perfil Asignado" bordered={false} extra={<a href="#">Cambiar</a>} style={{ height: '100%' }}>
            <div style={{ textAlign: 'center', padding: 20 }}>
               <Title level={4}>{profile?.name}</Title>
               <Text type="secondary">{profile?.description}</Text>
               <div style={{ marginTop: 16 }}>
                 <Button onClick={() => navigate(`/config/perfiles/${profile?.id}`)}>Ver permisos del perfil</Button>
               </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card 
            title="Alcance de visibilidad" 
            bordered={false} 
            extra={<Button type="link" onClick={() => setIsScopeModalOpen(true)}>Editar alcance</Button>}
            style={{ height: '100%' }}
          >
             <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
               <GlobalOutlined style={{ fontSize: 24, color: '#1890ff' }} />
               <div>
                 <Text strong style={{ display: 'block' }}>
                   {user.visibilityScope === 'full' ? 'Acceso total' : 'Acceso restringido'}
                 </Text>
                 <Text type="secondary" style={{ fontSize: 12 }}>
                   {user.visibilityScope === 'full' ? '0 excepciones' : `${user.tags.length} etiquetas`}
                 </Text>
               </div>
             </div>
             <div style={{ background: '#fafafa', padding: 12, borderRadius: 6 }}>
               {user.visibilityScope === 'full' ? (
                 <Text type="secondary"><InfoCircleOutlined /> El usuario puede ver todas las unidades y dispositivos de la organización.</Text>
               ) : (
                 <Text type="secondary"><InfoCircleOutlined /> El usuario solo puede ver los recursos etiquetados con: {user.tags.join(', ') || 'Nada'}</Text>
               )}
             </div>
          </Card>
        </Col>
      </Row>

      {/* Scope Modal */}
      <Modal
        title="Editar alcance de visibilidad"
        open={isScopeModalOpen}
        onOk={handleSaveScope}
        onCancel={() => setIsScopeModalOpen(false)}
        width={600}
      >
        <div style={{ padding: '12px 0' }}>
           <Radio.Group onChange={(e) => setScopeMode(e.target.value)} value={scopeMode} style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
             <Radio value="full">
               <Space direction="vertical" size={0}>
                 <Text strong>Vincular todo excepto seleccionados (Recomendado)</Text>
                 <Text type="secondary" style={{ fontSize: 12 }}>Acceso abierto por defecto. Usa etiquetas para restringir recursos específicos.</Text>
               </Space>
             </Radio>
             <Radio value="restricted">
               <Space direction="vertical" size={0}>
                 <Text strong>Vincular solo seleccionados</Text>
                 <Text type="secondary" style={{ fontSize: 12 }}>Acceso cerrado por defecto. Solo verá lo explícitamente seleccionado.</Text>
               </Space>
             </Radio>
           </Radio.Group>

           <Text strong style={{ display: 'block', marginBottom: 8 }}>Etiquetas</Text>
           <Select 
             mode="multiple"
             style={{ width: '100%' }}
             placeholder="Seleccionar etiquetas..."
             value={selectedTags}
             onChange={setSelectedTags}
             options={INITIAL_DATA.tags.map(t => ({ label: t, value: t }))}
           />

           <div style={{ marginTop: 24, padding: 12, background: '#e6f7ff', border: '1px solid #91d5ff', borderRadius: 4 }}>
             <InfoCircleOutlined style={{ color: '#1890ff', marginRight: 8 }} />
             <Text>
               {scopeMode === 'full' 
                 ? `El usuario tendrá acceso a TODO, excepto a recursos con las etiquetas: ${selectedTags.join(', ') || 'Ninguna'}`
                 : `El usuario SOLO tendrá acceso a recursos con las etiquetas: ${selectedTags.join(', ') || 'Ninguna'}`
               }
             </Text>
           </div>
        </div>
      </Modal>
    </div>
  );
};

export default UserDetail;
