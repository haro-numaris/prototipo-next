import React from 'react';
import { 
  Typography, Button, Dropdown, Tabs, Tag, Space, Avatar, Badge, message, Row, Col, MenuProps, Card, Alert
} from 'antd';
import { 
  EditOutlined, MoreOutlined, ArrowLeftOutlined, DeleteOutlined, 
  GlobalOutlined, StopOutlined, CheckCircleOutlined, InfoCircleOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { ModulePageHeader } from '../../components/common/ModuleComponents';

const { Title, Text, Paragraph } = Typography;

// Mock data (same as VisibilityScope.tsx)
const MOCK_SCOPES = [
  { 
    id: '2', 
    name: 'Zona Norte', 
    description: 'Limitado a unidades y operaciones en la región norte.',
    strategy: 'inclusion',
    tags: ['Zona Norte'],
    color: '#1890ff',
    createdAt: '2023-11-15T10:00:00Z',
    createdBy: 'Admin Sistema'
  },
  { 
    id: '3', 
    name: 'Flota Premium', 
    description: 'Acceso exclusivo a vehículos de gama alta.',
    strategy: 'inclusion',
    tags: ['Flota Premium'],
    color: '#722ed1',
    createdAt: '2023-11-20T14:30:00Z',
    createdBy: 'Admin Sistema'
  },
  {
    id: '4',
    name: 'Sin Ventas',
    description: 'Acceso global excepto departamento de ventas.',
    strategy: 'exclusion',
    tags: ['Ventas'],
    color: '#faad14',
    createdAt: '2023-12-05T09:15:00Z',
    createdBy: 'Juan Pérez'
  }
];

const ScopeDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  // Find scope mock
  const scope = MOCK_SCOPES.find(s => s.id === id) || MOCK_SCOPES[0];

  const moreItems: MenuProps['items'] = [
    { key: 'duplicate', label: 'Duplicar alcance' },
    { key: 'delete', label: 'Eliminar', danger: true, icon: <DeleteOutlined />, onClick: () => {
      message.success('Alcance eliminado');
      navigate('/usuarios/alcance');
    } },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title={scope.name} 
          backAction={() => navigate('/usuarios/alcance')}
          extraAction={
            <Space>
              <Button icon={<EditOutlined />} onClick={() => {}}>Editar</Button>
              <Dropdown menu={{ items: moreItems }} placement="bottomRight" arrow>
                <Button icon={<MoreOutlined />} />
              </Dropdown>
            </Space>
          }
        />
      </div>

      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflowY: 'auto' }}>
        <Tabs 
          items={[
            {
              key: 'info',
              label: 'Configuración General',
              children: (
                <div style={{ paddingTop: 16 }}>
                   <Row gutter={[24, 24]}>
                     <Col span={24}>
                        {/* Información General */}
                        <div style={{ background: '#fff', padding: 20, borderRadius: 8, border: '1px solid #f0f0f0', marginBottom: 24 }}>
                          <Title level={5} style={{ margin: 0, marginBottom: 12 }}>Información General</Title>
                          <Paragraph type="secondary" style={{ marginBottom: 0, fontSize: 14 }}>
                            {scope.description}
                          </Paragraph>
                        </div>

                        {/* Strategy Card */}
                        <div style={{ 
                          background: scope.strategy === 'inclusion' ? '#f6ffed' : '#fff1f0', 
                          border: `1px solid ${scope.strategy === 'inclusion' ? '#b7eb8f' : '#ffa39e'}`,
                          borderRadius: 8,
                          padding: 24,
                          marginBottom: 24,
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 16
                        }}>
                          {scope.strategy === 'inclusion' ? (
                             <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a', marginTop: 4 }} />
                          ) : (
                             <StopOutlined style={{ fontSize: 24, color: '#ff4d4f', marginTop: 4 }} />
                          )}
                          <div>
                            <Title level={4} style={{ marginTop: 0, marginBottom: 8, color: scope.strategy === 'inclusion' ? '#135200' : '#cf1322' }}>
                              Tipo: {scope.strategy === 'inclusion' ? 'Acceso permitido' : 'Acceso restringido'}
                            </Title>
                            <Paragraph style={{ marginBottom: 0 }}>
                              {scope.strategy === 'inclusion' 
                                ? "El usuario solo verá los registros que coincidan explícitamente con las etiquetas seleccionadas. Todo lo demás estará oculto por defecto."
                                : "El usuario verá TODOS los registros de la organización, EXCEPTO aquellos que coincidan con las etiquetas seleccionadas."}
                            </Paragraph>
                          </div>
                        </div>

                        {/* Tags Section */}
                        <Title level={5}>Etiquetas Vinculadas</Title>
                        <Card bordered style={{ background: '#fafafa', borderColor: '#f0f0f0', boxShadow: 'none' }}>
                           {scope.tags.length > 0 ? (
                             <Space size={[8, 8]} wrap>
                               {scope.tags.map(tag => (
                                 <Tag 
                                   key={tag} 
                                   color={scope.strategy === 'inclusion' ? 'success' : 'error'}
                                   style={{ padding: '4px 10px', fontSize: 14 }}
                                 >
                                   {tag}
                                 </Tag>
                               ))}
                             </Space>
                           ) : (
                             <Text type="secondary">No hay etiquetas vinculadas (Alcance Global)</Text>
                           )}
                        </Card>
                     </Col>

                     <Col span={24}>
                        <div style={{ background: '#fff', padding: 24, borderRadius: 8, border: '1px solid #f0f0f0' }}>
                          <Title level={5}>Metadatos</Title>
                          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Text type="secondary">ID</Text>
                              <Text style={{ fontFamily: 'monospace' }}>{scope.id}</Text>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Text type="secondary">Color</Text>
                              <Tag color={scope.color}>{scope.color}</Tag>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Text type="secondary">Creado por</Text>
                              <Text>{scope.createdBy}</Text>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Text type="secondary">Fecha</Text>
                              <Text>{new Date(scope.createdAt).toLocaleDateString()}</Text>
                            </div>
                          </Space>
                        </div>
                     </Col>
                   </Row>
                </div>
              )
            },
            {
              key: 'users',
              label: 'Usuarios Alcanzados',
              children: (
                <div style={{ paddingTop: 16 }}>
                  <Alert 
                    message="Esta vista mostraría los usuarios que tienen asignado este alcance." 
                    type="info" 
                    showIcon 
                  />
                </div>
              )
            }
          ]} 
        />
      </div>
    </div>
  );
};

export default ScopeDetail;
