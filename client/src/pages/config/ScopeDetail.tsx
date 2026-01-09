import React from 'react';
import { 
  Typography, Button, Dropdown, Tabs, Tag, Space, Avatar, Badge, message, Row, Col, MenuProps, Card, Alert
} from 'antd';
import { 
  EditOutlined, MoreOutlined, ArrowLeftOutlined, DeleteOutlined, 
  GlobalOutlined, StopOutlined, CheckCircleOutlined, InfoCircleOutlined,
  CarOutlined, EnvironmentOutlined, FileTextOutlined, BellOutlined,
  BarChartOutlined, AlertOutlined, UserOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { ModulePageHeader } from '../../components/common/ModuleComponents';

const { Title, Text, Paragraph } = Typography;

// Mock data (same as VisibilityScope.tsx)
interface TagWithModule {
  name: string;
  module: string;
}

const MOCK_SCOPES = [
  { 
    id: '2', 
    name: 'Zona Norte', 
    description: 'Limitado a unidades y operaciones en la región norte.',
    strategy: 'inclusion',
    tags: ['Zona Norte'],
    tagsByModule: [
      { name: 'Camión 001', module: 'Unidades' },
      { name: 'Van 22', module: 'Unidades' },
      { name: 'Geocerca Patio', module: 'Zonas' }
    ] as TagWithModule[],
    color: '#1890ff',
    createdAt: '2023-11-15T10:00:00Z',
    createdBy: 'Carlos Mendoza'
  },
  { 
    id: '3', 
    name: 'Flota Premium', 
    description: 'Acceso exclusivo a vehículos de gama alta.',
    strategy: 'inclusion',
    tags: ['Flota Premium'],
    tagsByModule: [
      { name: 'Camión 014', module: 'Unidades' },
      { name: 'Camión 025', module: 'Unidades' }
    ] as TagWithModule[],
    color: '#722ed1',
    createdAt: '2023-11-20T14:30:00Z',
    createdBy: 'Carlos Mendoza'
  },
  {
    id: '4',
    name: 'Sin Ventas',
    description: 'Acceso global excepto departamento de ventas.',
    strategy: 'exclusion',
    tags: ['Ventas'],
    tagsByModule: [
      { name: 'Exceso de velocidad', module: 'Eventos' }
    ] as TagWithModule[],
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
          title={
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 14, height: 14, borderRadius: 3, background: scope.color || '#1890ff', display: 'inline-block' }} />
              {scope.name}
            </span>
          } 
          backAction={() => navigate('/usuarios/alcance')}
          extraAction={
            <Space>
              <Button icon={<EditOutlined />} onClick={() => navigate(`/usuarios/alcance/${scope.id}/editar`)}>Editar</Button>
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
                          <Title level={5} style={{ margin: 0, marginBottom: 16 }}>Información General</Title>
                          <div style={{ marginBottom: 16 }}>
                            <Text type="secondary" style={{ fontSize: 12 }}>Descripción</Text>
                            <Paragraph style={{ marginBottom: 0, marginTop: 4 }}>
                              {scope.description}
                            </Paragraph>
                          </div>
                          <div>
                            <Text type="secondary" style={{ fontSize: 12 }}>Tipo</Text>
                            <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                              {scope.strategy === 'inclusion' ? (
                                <CheckCircleOutlined style={{ color: '#52c41a' }} />
                              ) : (
                                <StopOutlined style={{ color: '#ff4d4f' }} />
                              )}
                              <Text strong style={{ color: scope.strategy === 'inclusion' ? '#52c41a' : '#ff4d4f' }}>
                                {scope.strategy === 'inclusion' ? 'Acceso permitido' : 'Acceso restringido'}
                              </Text>
                            </div>
                            <Text type="secondary" style={{ fontSize: 13, display: 'block', marginTop: 4 }}>
                              {scope.strategy === 'inclusion' 
                                ? "El usuario solo verá los registros que coincidan explícitamente con las etiquetas seleccionadas."
                                : "El usuario verá TODOS los registros, EXCEPTO aquellos que coincidan con las etiquetas seleccionadas."}
                            </Text>
                          </div>
                          <div style={{ borderTop: '1px solid #f0f0f0', marginTop: 16, paddingTop: 16 }}>
                            <Row gutter={[24, 12]}>
                              <Col span={12}>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>ID</Text>
                                <Text style={{ fontFamily: 'monospace' }}>{scope.id}</Text>
                              </Col>
                                                            <Col span={12}>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Creado por</Text>
                                <Text>{scope.createdBy}</Text>
                              </Col>
                              <Col span={12}>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Fecha de creación</Text>
                                <Text>{new Date(scope.createdAt).toLocaleDateString()}</Text>
                              </Col>
                              <Col span={12}>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Fecha de modificación</Text>
                                <Text>{scope.updatedAt ? new Date(scope.updatedAt).toLocaleDateString() : new Date(scope.createdAt).toLocaleDateString()}</Text>
                              </Col>
                            </Row>
                          </div>
                        </div>

                        {/* Acceso por módulo */}
                        <Card bordered style={{ background: '#ffffff', borderColor: '#f0f0f0', boxShadow: 'none' }}>
                           <Title level={5} style={{ margin: 0, marginBottom: 16 }}>Acceso por módulo</Title>
                           {(() => {
                             const ALL_MODULES = [
                               { key: 'Unidades', label: 'Unidades', icon: <CarOutlined style={{ color: '#8c8c8c' }} /> },
                               { key: 'Zonas', label: 'Zonas', icon: <EnvironmentOutlined style={{ color: '#8c8c8c' }} /> },
                               { key: 'Reglas', label: 'Reglas', icon: <FileTextOutlined style={{ color: '#8c8c8c' }} /> },
                               { key: 'Eventos', label: 'Eventos', icon: <BellOutlined style={{ color: '#8c8c8c' }} /> },
                               { key: 'Reportes', label: 'Reportes', icon: <BarChartOutlined style={{ color: '#8c8c8c' }} /> },
                               { key: 'Dispositivos', label: 'Dispositivos', icon: <AlertOutlined style={{ color: '#8c8c8c' }} /> },
                               { key: 'Usuarios', label: 'Usuarios', icon: <UserOutlined style={{ color: '#8c8c8c' }} /> },
                             ];
                             
                             const tagsByModuleMap = scope.tagsByModule?.reduce((acc: { [key: string]: string[] }, tag) => {
                               if (!acc[tag.module]) acc[tag.module] = [];
                               acc[tag.module].push(tag.name);
                               return acc;
                             }, {}) || {};
                             
                             return (
                               <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                                 {ALL_MODULES.map((mod, index) => {
                                   const moduleTags = tagsByModuleMap[mod.key] || [];
                                   const hasRestrictions = moduleTags.length > 0;
                                   
                                   return (
                                     <div 
                                       key={mod.key} 
                                       style={{ 
                                         padding: '12px 0',
                                         borderBottom: index < ALL_MODULES.length - 1 ? '1px solid #f0f0f0' : 'none'
                                       }}
                                     >
                                       <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: hasRestrictions ? 8 : 0 }}>
                                         {mod.icon}
                                         <Text strong style={{ flex: 1 }}>{mod.label} visibles</Text>
                                         {hasRestrictions ? (
                                           <Tag color="orange" style={{ margin: 0 }}>
                                             Limitado por etiquetas
                                           </Tag>
                                         ) : (
                                           <Tag style={{ margin: 0, color: '#8c8c8c', background: '#fafafa', borderColor: '#d9d9d9' }}>
                                             Todos los registros
                                           </Tag>
                                         )}
                                       </div>
                                       {hasRestrictions && (
                                         <div style={{ marginLeft: 24 }}>
                                           <Space size={[8, 8]} wrap>
                                             {moduleTags.map(tag => (
                                               <Tag 
                                                 key={tag} 
                                                 color={['blue', 'cyan', 'green', 'purple', 'magenta', 'orange', 'geekblue', 'volcano'][tag.length % 8]}
                                                 style={{ padding: '2px 8px', fontSize: 13 }}
                                               >
                                                 {tag}
                                               </Tag>
                                             ))}
                                           </Space>
                                         </div>
                                       )}
                                     </div>
                                   );
                                 })}
                               </div>
                             );
                           })()}
                        </Card>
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
