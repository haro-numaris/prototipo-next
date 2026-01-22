import React from 'react';
import { 
  Typography, Button, Dropdown, Tabs, Tag, Space, Avatar, Badge, message, Row, Col, MenuProps, Card, Alert, Table
} from 'antd';
import { 
  EditOutlined, MoreOutlined, ArrowLeftOutlined, DeleteOutlined, 
  GlobalOutlined, StopOutlined, CheckCircleOutlined, InfoCircleOutlined,
  CarOutlined, EnvironmentOutlined, FileTextOutlined, BellOutlined,
  BarChartOutlined, AlertOutlined, UserOutlined, SettingOutlined
} from '@ant-design/icons';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ModulePageHeader } from '../../components/common/ModuleComponents';
import { ConfigCard, ConfigSection, ConfigRow, ConfigCol, FormLabel } from '../../components/common/ConfigComponents';

const { Title, Text, Paragraph } = Typography;

// Mock users with assigned access rules
const MOCK_USERS_WITH_RULES = [
  { id: '1', name: 'Juan Pérez', email: 'juan@empresa.com', avatar: 'https://i.pravatar.cc/150?img=1', profile: 'Operador', ruleId: '2' },
  { id: '4', name: 'María García', email: 'maria@empresa.com', avatar: 'https://i.pravatar.cc/150?img=5', profile: 'Operador', ruleId: '2' },
  { id: '5', name: 'Roberto Sánchez', email: 'roberto@empresa.com', avatar: 'https://i.pravatar.cc/150?img=8', profile: 'Configurador', ruleId: '3' },
  { id: '6', name: 'Laura Martínez', email: 'laura@empresa.com', avatar: 'https://i.pravatar.cc/150?img=9', profile: 'Operador', ruleId: '3' },
  { id: '7', name: 'Carlos López', email: 'carlos.lopez@empresa.com', avatar: 'https://i.pravatar.cc/150?img=12', profile: 'Operador', ruleId: '4' },
];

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
    { key: 'duplicate', label: 'Duplicar control' },
    { key: 'delete', label: 'Eliminar', danger: true, icon: <DeleteOutlined />, onClick: () => {
      message.success('Control eliminado');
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
              <Button icon={<EditOutlined />} onClick={() => navigate(`/usuarios/alcance/${scope.id}/editar`)}>Editar</Button>
              <Dropdown menu={{ items: moreItems }} placement="bottomRight" arrow>
                <Button icon={<MoreOutlined />} className="module-icon-button" />
              </Dropdown>
            </Space>
          }
        />
      </div>

      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflowY: 'auto' }}>
        <Tabs 
          className="module-tabs"
          items={[
            {
              key: 'info',
              label: 'Detalle de la regla',
              children: (
                <div style={{ paddingTop: 16 }}>
                   <Row gutter={[24, 24]}>
                     <Col span={24}>
                        {/* Información General */}
                        <ConfigCard 
                          title="Información General"
                          headStyle={{ borderBottom: 'none', marginBottom: 0, paddingBottom: 0 }}
                          bodyStyle={{ paddingTop: 0 }}
                        >
                          <ConfigSection>
                            <FormLabel label="Descripción" style={{ marginBottom: 4 }} />
                            <Paragraph style={{ marginBottom: 0 }}>
                              {scope.description}
                            </Paragraph>
                          </ConfigSection>
                                                    <div style={{ borderTop: '1px solid #f0f0f0', marginTop: 16, paddingTop: 16 }}>
                            <ConfigRow gutter={[24, 12]}>
                              <ConfigCol span={12}>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Creado por</Text>
                                <Text>{scope.createdBy}</Text>
                              </ConfigCol>
                              <ConfigCol span={12}>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Fecha de creación</Text>
                                <Text>{new Date(scope.createdAt).toLocaleDateString()}</Text>
                              </ConfigCol>
                              <ConfigCol span={12}>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Fecha de modificación</Text>
                                <Text>{scope.updatedAt ? new Date(scope.updatedAt).toLocaleDateString() : new Date(scope.createdAt).toLocaleDateString()}</Text>
                              </ConfigCol>
                            </ConfigRow>
                          </div>
                        </ConfigCard>

                        {/* Control de acceso */}
                        <ConfigCard 
                          title="Control de acceso"
                          headStyle={{ borderBottom: 'none', marginBottom: 0, paddingBottom: 0 }}
                          bodyStyle={{ paddingTop: 0 }}
                        >
                           {(() => {
                             const ALL_MODULES = [
                               { key: 'Unidades', label: 'Unidades', icon: <CarOutlined style={{ color: '#000' }} />, defaultAccess: 'Todas las unidades' },
                               { key: 'Dispositivos', label: 'Dispositivos', icon: <AlertOutlined style={{ color: '#000' }} />, defaultAccess: 'Todos los dispositivos' },
                               { key: 'Zonas', label: 'Zonas', icon: <EnvironmentOutlined style={{ color: '#000' }} />, defaultAccess: 'Todas las zonas' },
                               { key: 'Eventos', label: 'Eventos', icon: <BellOutlined style={{ color: '#000' }} />, defaultAccess: 'Todos los eventos' },
                               { key: 'Reportes', label: 'Reportes', icon: <BarChartOutlined style={{ color: '#000' }} />, defaultAccess: 'Todos los reportes' },
                               { key: 'Reglas', label: 'Reglas', icon: <FileTextOutlined style={{ color: '#000' }} />, defaultAccess: 'Todas las reglas' },
                               { key: 'Comandos', label: 'Comandos', icon: <SettingOutlined style={{ color: '#000' }} />, defaultAccess: 'Todos los comandos' },
                             ];
                             
                             const tagsByModuleMap = scope.tagsByModule?.reduce((acc: { [key: string]: string[] }, tag) => {
                               if (!acc[tag.module]) acc[tag.module] = [];
                               acc[tag.module].push(tag.name);
                               return acc;
                             }, {}) || {};
                             
                             return (
                               <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, overflow: 'hidden', marginTop: 8 }}>
                                 <div style={{ background: '#fafafa', padding: '12px 16px', borderBottom: '1px solid #f0f0f0' }}>
                                   <Row>
                                     <Col span={8}><Text type="secondary" style={{ fontSize: 12 }}>Módulo</Text></Col>
                                     <Col span={16}><Text type="secondary" style={{ fontSize: 12 }}>Acceso de visibilidad</Text></Col>
                                   </Row>
                                 </div>
                                 {ALL_MODULES.map((mod, index) => {
                                   const moduleTags = tagsByModuleMap[mod.key] || [];
                                   const hasRestriction = moduleTags.length > 0;
                                   
                                   return (
                                     <div 
                                       key={mod.key} 
                                       style={{ 
                                         padding: '12px 16px',
                                         borderBottom: index < ALL_MODULES.length - 1 ? '1px solid #f0f0f0' : 'none',
                                         background: '#fff'
                                       }}
                                     >
                                       <Row align="middle">
                                         <Col span={8}>
                                           <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                             {mod.icon}
                                             <Text style={{ fontWeight: 500, color: '#595959' }}>{mod.label}</Text>
                                           </div>
                                         </Col>
                                         <Col span={16}>
                                           {hasRestriction ? (
                                             <Text>Limitado por etiquetas: <Text strong>{moduleTags.join(', ')}</Text></Text>
                                           ) : (
                                             <Tag color="blue" style={{ margin: 0 }}>{mod.defaultAccess}</Tag>
                                           )}
                                         </Col>
                                       </Row>
                                     </div>
                                   );
                                 })}
                               </div>
                             );
                           })()}
                        </ConfigCard>
                     </Col>

                                        </Row>
                </div>
              )
            },
            {
              key: 'users',
              label: `Usuarios Alcanzados (${MOCK_USERS_WITH_RULES.filter(u => u.ruleId === scope.id).length})`,
              children: (
                <div style={{ paddingTop: 16 }}>
                  {(() => {
                    const usersWithRule = MOCK_USERS_WITH_RULES.filter(u => u.ruleId === scope.id);
                    
                    if (usersWithRule.length === 0) {
                      return (
                        <Alert 
                          message="No hay usuarios con esta regla de acceso asignada." 
                          type="info" 
                          showIcon 
                        />
                      );
                    }
                    
                    const columns = [
                      {
                        title: 'Usuario',
                        dataIndex: 'name',
                        key: 'name',
                        render: (_: string, record: typeof usersWithRule[0]) => (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <Avatar 
                              src={record.avatar} 
                              icon={<UserOutlined />} 
                              size={40}
                              style={{ flexShrink: 0 }}
                            />
                            <div style={{ minWidth: 0 }}>
                              <Link 
                                to={`/usuarios/${record.id}`} 
                                style={{ color: '#1867FF', fontWeight: 500, display: 'block' }}
                              >
                                {record.name}
                              </Link>
                              <div style={{ fontSize: 13, color: '#8c8c8c' }}>{record.email}</div>
                            </div>
                          </div>
                        )
                      },
                      {
                        title: 'Perfil',
                        dataIndex: 'profile',
                        key: 'profile',
                        width: 150,
                        render: (profile: string) => (
                          <Tag color="blue" style={{ margin: 0 }}>{profile}</Tag>
                        )
                      }
                    ];
                    
                    return (
                      <Table 
                        dataSource={usersWithRule}
                        columns={columns}
                        rowKey="id"
                        pagination={false}
                        className="users-table"
                        style={{ background: '#fff', borderRadius: 8, border: '1px solid #d9d9d9' }}
                      />
                    );
                  })()}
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
