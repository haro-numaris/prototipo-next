import React, { useState } from 'react';
import { 
  Typography, Breadcrumb, Button, Card, Row, Col, Avatar, Tag, Modal, Radio, Select, Space, message, Dropdown, MenuProps 
} from 'antd';
import { 
  EditOutlined, StopOutlined, UserOutlined, GlobalOutlined, InfoCircleOutlined, ArrowLeftOutlined, MoreOutlined, DeleteOutlined 
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { INITIAL_DATA } from '../../lib/mockData';
import { ModulePageHeader } from '../../components/common/ModuleComponents';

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

  const moreItems: MenuProps['items'] = [
    {
      key: 'delete',
      label: 'Eliminar',
      danger: true,
      icon: <DeleteOutlined />,
      onClick: () => {
        message.success('Usuario eliminado');
        navigate('/usuarios');
      }
    }
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title={user.name} 
          backAction={() => navigate('/usuarios')}
          extraAction={
            <Space>
              <Button icon={<EditOutlined />}>Editar</Button>
              <Dropdown menu={{ items: moreItems }} placement="bottomRight" arrow>
                <Button icon={<MoreOutlined />} />
              </Dropdown>
            </Space>
          }
        />
      </div>

      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflowY: 'auto' }}>
        <Row gutter={[24, 24]}>
          <Col span={24}>
            <Card title="Información General" bordered style={{ height: '100%', borderColor: '#f0f0f0', boxShadow: 'none' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                  <Avatar size={80} icon={<UserOutlined />} style={{ backgroundColor: '#f0f0f0', color: '#ccc' }} />
                  <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
                    <div>
                      <Text type="secondary">Email</Text>
                      <div>{user.email}</div>
                    </div>
                    <div>
                      <Text type="secondary">Estado</Text>
                      <div><Tag color={user.status === 'active' ? 'success' : 'default'}>{user.status.toUpperCase()}</Tag></div>
                    </div>
                    <div>
                      <Text type="secondary">Último acceso</Text>
                      <div>{new Date(user.lastAccess).toLocaleString()}</div>
                    </div>
                    <div>
                      <Text type="secondary">ID Usuario</Text>
                      <div style={{ fontFamily: 'monospace', color: '#888' }}>{user.id}</div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </Col>

          <Col span={24}>
            <Card title="Perfil Asignado" bordered extra={<a onClick={() => {}}>Cambiar</a>} style={{ height: '100%', borderColor: '#f0f0f0', boxShadow: 'none' }}>
              <div style={{ padding: '0 20px' }}>
                 <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
                   <div>
                     <Title level={4} style={{ marginTop: 0 }}>{profile?.name}</Title>
                     <Text type="secondary" style={{ display: 'block' }}>{profile?.description}</Text>
                   </div>
                   <Button onClick={() => navigate(`/usuarios/perfiles/${profile?.id}`)}>Ver permisos del perfil</Button>
                 </div>
              </div>
            </Card>
          </Col>

          <Col span={24}>
            <Card 
              title="Alcance de visibilidad" 
              bordered 
              extra={<Button type="link" onClick={() => setIsScopeModalOpen(true)}>Editar alcance</Button>}
              style={{ height: '100%', borderColor: '#f0f0f0', boxShadow: 'none' }}
            >
               <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                   <GlobalOutlined style={{ fontSize: 24, color: user.visibilityScope === 'full' ? '#1890ff' : '#faad14' }} />
                   <div>
                     <Text strong style={{ display: 'block' }}>
                       {user.visibilityScope === 'full' ? 'Acceso Global' : 'Acceso Restringido'}
                     </Text>
                     <Text type="secondary" style={{ fontSize: 12 }}>
                       {user.visibilityScope === 'full' ? 'Open-First (Sin restricciones)' : `${user.tags.length} etiquetas vinculadas`}
                     </Text>
                   </div>
                 </div>
                 <div style={{ background: '#fafafa', padding: 12, borderRadius: 6 }}>
                   {user.visibilityScope === 'full' ? (
                     <Text type="secondary" style={{ fontSize: 13 }}><InfoCircleOutlined /> El usuario hereda acceso a toda la organización por defecto.</Text>
                   ) : (
                     <Text type="secondary" style={{ fontSize: 13 }}><InfoCircleOutlined /> El usuario solo puede ver los recursos etiquetados con: {user.tags.join(', ') || 'Nada'}</Text>
                   )}
                 </div>
               </div>
            </Card>
          </Col>
        </Row>
      </div>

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
                 <Text strong>Vincular todo excepto seleccionados (Default)</Text>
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
