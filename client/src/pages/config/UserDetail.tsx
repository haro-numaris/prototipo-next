import React, { useState } from 'react';
import { 
  Typography, Breadcrumb, Button, Card, Row, Col, Avatar, Tag, Modal, Radio, Select, Space, message, Dropdown, MenuProps, Tooltip 
} from 'antd';
import { 
  EditOutlined, StopOutlined, UserOutlined, GlobalOutlined, InfoCircleOutlined, ArrowLeftOutlined, MoreOutlined, DeleteOutlined, WarningOutlined 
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
  
  const [currentUser, setCurrentUser] = useState(user);
  
  const [isScopeModalOpen, setIsScopeModalOpen] = useState(false);
  const [selectedScopes, setSelectedScopes] = useState<string[]>([]);
  
  // Initialize state from user data (mocking the split for now)
  useState(() => {
      // In a real app, we'd parse user permissions/scopes here
      // For this mock, we'll just leave them empty to show the default "Full Access" state first
      // or if user has restricted scope, maybe pre-fill some
      if (currentUser.visibilityScope === 'restricted') {
          setSelectedScopes(currentUser.tags); 
      }
  });

  const handleSaveScope = () => {
    // Update local user state to reflect changes
    const newVisibilityScope = selectedScopes.length === 0 ? 'full' : 'restricted';
    setCurrentUser({
        ...currentUser,
        visibilityScope: newVisibilityScope,
        tags: selectedScopes
    });

    message.success('Control de acceso actualizado');
    setIsScopeModalOpen(false);
  };

  const hasNoScopes = selectedScopes.length === 0;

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
              <Button icon={<EditOutlined />} onClick={() => navigate(`/usuarios/${id}/edit`)}>Editar</Button>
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
                  <Avatar 
                    size={80} 
                    src={user.avatar} 
                    icon={!user.avatar ? <UserOutlined /> : undefined} 
                    style={!user.avatar ? { backgroundColor: '#f0f0f0', color: '#bfbfbf' } : undefined} 
                  />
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
            <Card title="Perfil Asignado" bordered style={{ height: '100%', borderColor: '#f0f0f0', boxShadow: 'none' }}>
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
              title="Control de acceso" 
              bordered 
              extra={<Button type="link" onClick={() => setIsScopeModalOpen(true)}>Editar acceso</Button>}
              style={{ height: '100%', borderColor: '#f0f0f0', boxShadow: 'none' }}
            >
               <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                   <GlobalOutlined style={{ fontSize: 24, color: currentUser.visibilityScope === 'full' ? '#1890ff' : '#faad14' }} />
                   <div>
                     <Text strong style={{ display: 'block' }}>
                       {currentUser.visibilityScope === 'full' ? 'Acceso Global' : 'Acceso Restringido'}
                     </Text>
                     <Text type="secondary" style={{ fontSize: 12 }}>
                       {currentUser.visibilityScope === 'full' ? 'Open-First (Sin restricciones)' : `${currentUser.tags.length} etiquetas vinculadas`}
                     </Text>
                   </div>
                 </div>
                 <div style={{ background: '#fafafa', padding: 12, borderRadius: 6 }}>
                   {currentUser.visibilityScope === 'full' ? (
                     <Text type="secondary" style={{ fontSize: 13 }}><InfoCircleOutlined /> El usuario hereda acceso a toda la organización por defecto.</Text>
                   ) : (
                     <Space wrap size={[0, 4]}>
                         {currentUser.tags.map(tag => {
                             // Find the scope definition to verify strategy
                             const scope = INITIAL_DATA.scopes.find(s => s.name === tag);
                             const isExclusion = scope?.strategy === 'exclusion';
                             return (
                                 <Tag 
                                    key={tag}
                                    color={isExclusion ? 'error' : 'success'} 
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                                 >
                                     {isExclusion ? <StopOutlined /> : <GlobalOutlined />}
                                     {tag}
                                 </Tag>
                             );
                         })}
                         {currentUser.tags.length === 0 && <Text type="secondary" style={{ fontSize: 13 }}>Nada seleccionado</Text>}
                     </Space>
                   )}
                 </div>
               </div>
            </Card>
          </Col>
        </Row>
      </div>

      {/* Scope Modal */}
      <Modal
        title="Editar control de acceso"
        open={isScopeModalOpen}
        onOk={handleSaveScope}
        onCancel={() => setIsScopeModalOpen(false)}
        width={600}
        okText="Guardar"
        cancelText="Cancelar"
      >
        <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 24 }}>
           
           {/* Default Full Access State */}
           {hasNoScopes && (
               <div style={{ background: '#e6f7ff', padding: 16, borderRadius: 6, border: '1px solid #91d5ff' }}>
                   <Space align="start">
                       <InfoCircleOutlined style={{ color: '#1890ff', fontSize: 16, marginTop: 4 }} />
                       <div>
                           <Text strong style={{ color: '#1890ff' }}>Acceso Total</Text>
                           <Text style={{ display: 'block', fontSize: 13, color: 'rgba(0,0,0,0.65)' }}>
                               El usuario ve todo por defecto al no tener restricciones.
                           </Text>
                       </div>
                   </Space>
               </div>
           )}

           {/* Linked Scopes */}
           <div>
               <Space align="center" style={{ marginBottom: 8 }}>
                  <Text strong>Alcances Vinculados</Text>
                  <Tooltip title="Los Vínculos definen qué puedes ver. Las Restricciones bloquean recursos específicos y siempre tienen prioridad sobre los vínculos.">
                    <InfoCircleOutlined style={{ color: '#1890ff', cursor: 'help' }} />
                  </Tooltip>
               </Space>
               
               <Select 
                 mode="multiple"
                 style={{ width: '100%' }}
                 placeholder="Seleccionar alcances..."
                 value={selectedScopes}
                 onChange={setSelectedScopes}
                 tagRender={(props) => {
                     const scope = INITIAL_DATA.scopes.find(s => s.name === props.value);
                     const isExclusion = scope?.strategy === 'exclusion';
                     
                     return (
                         <Tag 
                            color={isExclusion ? 'error' : 'success'} 
                            closable={props.closable} 
                            onClose={props.onClose} 
                            style={{ marginRight: 3, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                         >
                             {isExclusion ? <StopOutlined /> : <GlobalOutlined />}
                             {props.label}
                         </Tag>
                     );
                 }}
               >
                 <Select.OptGroup 
                    label={
                        <Space>
                            <GlobalOutlined style={{ color: '#52c41a' }} />
                            <span>Vínculos de Acceso (Permisivos)</span>
                        </Space>
                    }
                 >
                    {INITIAL_DATA.scopes
                        .filter(s => s.strategy === 'inclusion')
                        .map(s => (
                            <Select.Option key={s.name} value={s.name}>
                                {s.name}
                            </Select.Option>
                        ))
                    }
                 </Select.OptGroup>
                 <Select.OptGroup 
                    label={
                        <Space>
                            <StopOutlined style={{ color: '#ff4d4f' }} />
                            <span>Restricciones de Acceso (Exclusivos)</span>
                        </Space>
                    }
                 >
                    {INITIAL_DATA.scopes
                        .filter(s => s.strategy === 'exclusion')
                        .map(s => (
                            <Select.Option key={s.name} value={s.name}>
                                {s.name}
                            </Select.Option>
                        ))
                    }
                 </Select.OptGroup>
               </Select>
               
               {/* Contradiction Warning */}
               {(() => {
                   const hasInclusion = selectedScopes.some(s => {
                       const scope = INITIAL_DATA.scopes.find(sc => sc.name === s);
                       return scope?.strategy === 'inclusion';
                   });
                   const hasExclusion = selectedScopes.some(s => {
                       const scope = INITIAL_DATA.scopes.find(sc => sc.name === s);
                       return scope?.strategy === 'exclusion';
                   });

                   if (hasInclusion && hasExclusion) {
                       return (
                           <div style={{ marginTop: 8 }}>
                               <Text type="warning" style={{ fontSize: 12 }}>
                                   <WarningOutlined style={{ marginRight: 4 }} />
                                   Nota: Las restricciones de acceso prevalecen sobre los vínculos seleccionados.
                               </Text>
                           </div>
                       );
                   }
                   return null;
               })()}

               <Text type="secondary" style={{ fontSize: 12, marginTop: 4, display: 'block' }}>
                   La naturaleza del alcance (Permitir/Ocultar) está definida en la configuración del alcance.
               </Text>
           </div>

        </div>
      </Modal>
    </div>
  );
};

export default UserDetail;
