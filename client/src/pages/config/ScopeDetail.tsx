import React, { useEffect } from 'react';
import { 
  Typography, Button, Dropdown, Tabs, Tag, Space, Avatar, Badge, message, Row, Col, MenuProps, Card, Alert, Table, Spin, Tooltip, Modal
} from 'antd';
import { 
  EditOutlined, MoreOutlined, ArrowLeftOutlined, DeleteOutlined, CopyOutlined,
  GlobalOutlined, StopOutlined, CheckCircleOutlined, InfoCircleOutlined,
  CarOutlined, EnvironmentOutlined, FileTextOutlined, BellOutlined,
  BarChartOutlined, AlertOutlined, UserOutlined, SettingOutlined
} from '@ant-design/icons';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { usersAPI, profilesAPI } from '../../lib/api';
import { ModulePageHeader, ModulePanel } from '../../components/common/ModuleComponents';
import { CustomPagination } from '../../components/common/CustomPagination';
import { ConfigCard, ConfigSection, ConfigRow, ConfigCol, FormLabel } from '../../components/common/ConfigComponents';
import { useABTest } from '../../lib/abTestContext';
import { useScopesStore } from '../../lib/scopesStore';
import { useCustomModulesStore } from '../../lib/customModulesStore';
import { AppstoreOutlined } from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;

const ScopeDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { flow } = useABTest();
  const { scopes, fetchScopes, deleteScope } = useScopesStore();
  const { modules: customModules, fetchModules: fetchCustomModules } = useCustomModulesStore();
  
  useEffect(() => {
    fetchScopes();
    fetchCustomModules();
  }, [fetchScopes, fetchCustomModules]);
  
  // Find scope from store
  const scope = scopes.find(s => s.id === id);

  // If scope not found, show loading or redirect
  if (!scope) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  // Fetch users from API
  const { data: allUsers = [], isLoading: usersLoading } = useQuery({
    queryKey: ['users'],
    queryFn: usersAPI.list
  });

  // Fetch profiles for mapping
  const { data: profiles = [] } = useQuery({
    queryKey: ['profiles'],
    queryFn: profilesAPI.list
  });

  // Filter users that have this specific access rule assigned (by matching scope name in user tags)
  const usersWithRules = allUsers.filter((u: any) => {
    if (u.visibilityScope !== 'restricted') return false;
    const userTags = Array.isArray(u.tags) ? u.tags : [];
    return userTags.includes(scope.name);
  });

  // Get profile name helper
  const getProfileName = (profileId: string) => {
    const profile = profiles.find((p: any) => p.id === profileId);
    return profile?.name || profileId;
  };

  const handleDelete = () => {
    Modal.confirm({
      title: '¿Eliminar regla de acceso?',
      content: (
        <div>
          <p>Al proceder, los usuarios que tengan aplicada esta regla de acceso quedarán con un acceso Global y podrán acceder a todos los registros a menos que una nueva regla les sea asignada.</p>
        </div>
      ),
      okText: 'Eliminar',
      okButtonProps: { danger: true },
      cancelText: 'Cancelar',
      onOk: () => {
        deleteScope(scope.id);
        message.success('Regla de acceso eliminada');
        navigate('/usuarios/alcance');
      }
    });
  };

  const moreItems: MenuProps['items'] = [
    { key: 'duplicate', label: 'Duplicar regla de acceso', icon: <CopyOutlined /> },
    { key: 'delete', label: 'Eliminar', danger: true, icon: <DeleteOutlined />, onClick: handleDelete },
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
                          id="section-info"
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
                              <ConfigCol span={8}>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Creado por</Text>
                                <Text>{scope.createdBy}</Text>
                              </ConfigCol>
                              <ConfigCol span={8}>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Fecha de creación</Text>
                                <Text>{new Date(scope.createdAt).toLocaleDateString()}</Text>
                              </ConfigCol>
                              <ConfigCol span={8}>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Fecha de modificación</Text>
                                <Text>{scope.updatedAt ? new Date(scope.updatedAt).toLocaleDateString() : new Date(scope.createdAt).toLocaleDateString()}</Text>
                              </ConfigCol>
                            </ConfigRow>
                          </div>
                        </ConfigCard>

                        {/* Acceso */}
                        <ConfigCard 
                          id="section-access"
                          title="Acceso"
                          headStyle={{ borderBottom: 'none', marginBottom: 0, paddingBottom: 0 }}
                          bodyStyle={{ paddingTop: 0 }}
                        >
                           {(() => {
                             const ALL_MODULES = [
                               { key: 'Unidades', label: 'Unidades', icon: <CarOutlined style={{ color: '#000' }} />, defaultAccess: 'Todas las unidades' },
                               { key: 'Zonas', label: 'Zonas', icon: <EnvironmentOutlined style={{ color: '#000' }} />, defaultAccess: 'Todas las zonas' },
                               { key: 'Eventos', label: 'Eventos', icon: <BellOutlined style={{ color: '#000' }} />, defaultAccess: 'Todos los eventos' },
                               { key: 'Reglas', label: 'Reglas', icon: <FileTextOutlined style={{ color: '#000' }} />, defaultAccess: 'Todas las reglas' },
                               { key: 'Reportes', label: 'Reportes', icon: <BarChartOutlined style={{ color: '#000' }} />, defaultAccess: 'Todos los reportes' },
                               { key: 'Dispositivos', label: 'Dispositivos', icon: <AlertOutlined style={{ color: '#000' }} />, defaultAccess: 'Todos los dispositivos' },
                               { key: 'Comandos', label: 'Comandos', icon: <SettingOutlined style={{ color: '#000' }} />, defaultAccess: 'Todos los comandos' },
                               ...customModules.filter(m => m.active).map(m => ({
                                 key: `custom_${m.id}`,
                                 label: m.moduleName,
                                 icon: <AppstoreOutlined style={{ color: '#000' }} />,
                                 defaultAccess: `Todos los ${m.moduleName.toLowerCase()}`
                               })),
                             ];
                             
                             const tagsByModuleMap = scope.tagsByModule?.reduce((acc: { [key: string]: string[] }, tag) => {
                               if (!acc[tag.module]) acc[tag.module] = [];
                               acc[tag.module].push(tag.name);
                               return acc;
                             }, {}) || {};
                             
                             return (
                               <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, overflow: 'hidden', marginTop: 8 }}>
                                 <div style={{ background: '#fafafa', padding: '12px 16px', borderBottom: '1px solid #f0f0f0' }}>
                                   {(flow === 'B' || flow === 'C') ? (
                                     <Row gutter={[8, 8]}>
                                       <Col span={5}><Text type="secondary" style={{ fontSize: 14 }}>Módulo</Text></Col>
                                       <Col span={6}><Text type="secondary" style={{ fontSize: 14 }}>Acceso</Text></Col>
                                       <Col span={7}><Text type="secondary" style={{ fontSize: 14 }}>Etiquetas seleccionadas</Text></Col>
                                       <Col span={6}><Text type="secondary" style={{ fontSize: 14 }}>Registros seleccionados</Text></Col>
                                     </Row>
                                   ) : (
                                     <Row>
                                       <Col span={8}><Text type="secondary" style={{ fontSize: 14 }}>Módulo</Text></Col>
                                       <Col span={16}><Text type="secondary" style={{ fontSize: 14 }}>Acceso</Text></Col>
                                     </Row>
                                   )}
                                 </div>
                                 {ALL_MODULES.map((mod, index) => {
                                   const moduleRecords = tagsByModuleMap[mod.key] || [];
                                   // For Unidades module, use scope.tags as etiquetas
                                   const moduleEtiquetas = mod.key === 'Unidades' ? (scope.tags || []) : [];
                                   const hasRestriction = moduleRecords.length > 0 || moduleEtiquetas.length > 0;
                                   const visibilityMode = hasRestriction ? 'Solo mostrar seleccionados' : 'Todos';
                                   
                                   if (flow === 'B' || flow === 'C') {
                                     return (
                                       <div 
                                         key={mod.key} 
                                         style={{ 
                                           padding: '12px 16px',
                                           borderBottom: index < ALL_MODULES.length - 1 ? '1px solid #f0f0f0' : 'none',
                                           background: '#fff'
                                         }}
                                       >
                                         <Row gutter={[8, 8]} align="middle">
                                           <Col span={5}>
                                             <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                               {mod.icon}
                                               <Text style={{ fontWeight: 500, color: '#595959', fontSize: 13 }}>{mod.label}</Text>
                                             </div>
                                           </Col>
                                           <Col span={6}>
                                             <Tag color={hasRestriction ? 'orange' : 'blue'} style={{ margin: 0 }}>
                                               {visibilityMode}
                                             </Tag>
                                           </Col>
                                           <Col span={7}>
                                             {moduleEtiquetas.length > 0 ? (
                                               <Tooltip title={moduleEtiquetas.join(', ')}>
                                                 <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                   <Tag color="default" style={{ margin: 0 }}>{moduleEtiquetas[0]}</Tag>
                                                   {moduleEtiquetas.length > 1 && (
                                                     <Tag color="default" style={{ margin: 0 }}>+{moduleEtiquetas.length - 1}</Tag>
                                                   )}
                                                 </div>
                                               </Tooltip>
                                             ) : (
                                               <Text type="secondary" style={{ fontSize: 12 }}>-</Text>
                                             )}
                                           </Col>
                                           <Col span={6}>
                                             {moduleRecords.length > 0 ? (
                                               <Tooltip title={moduleRecords.join(', ')}>
                                                 <div style={{ display: 'flex', gap: 4, flexWrap: 'nowrap', alignItems: 'center' }}>
                                                   <Tag color="default" style={{ margin: 0 }}>{moduleRecords[0]}</Tag>
                                                   {moduleRecords.length > 1 && (
                                                     <Tag color="default" style={{ margin: 0 }}>+{moduleRecords.length - 1}</Tag>
                                                   )}
                                                 </div>
                                               </Tooltip>
                                             ) : (
                                               <Text type="secondary" style={{ fontSize: 12 }}>-</Text>
                                             )}
                                           </Col>
                                         </Row>
                                       </div>
                                     );
                                   }
                                   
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
                                             <Text>Limitado por etiquetas: <Text strong>{moduleEtiquetas.join(', ')}</Text></Text>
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
              label: `Usuarios Asignados (${usersWithRules.length})`,
              children: (
                <div style={{ paddingTop: 16 }}>
                  {usersLoading ? (
                    <div style={{ padding: 40, textAlign: 'center' }}>
                      <Spin />
                    </div>
                  ) : usersWithRules.length === 0 ? (
                    <Alert 
                      message="No hay usuarios con esta regla de acceso asignada." 
                      type="info" 
                      showIcon 
                    />
                  ) : (
                    <ModulePanel padding={0}>
                    <Table 
                      className="module-table"
                      dataSource={usersWithRules}
                      columns={[
                        {
                          title: 'Nombre',
                          dataIndex: 'name',
                          key: 'name',
                          sorter: true,
                          render: (_: string, record: any) => (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <Avatar 
                                src={record.avatar} 
                                icon={<UserOutlined />} 
                                size={32}
                                style={{ flexShrink: 0 }}
                              />
                              <Link 
                                to={`/usuarios/${record.id}`} 
                                style={{ color: '#1867FF', fontWeight: 500, fontSize: 13 }}
                              >
                                {record.name}
                              </Link>
                            </div>
                          )
                        },
                        {
                          title: 'Email',
                          dataIndex: 'email',
                          key: 'email',
                          sorter: true,
                          render: (email: string) => (
                            <span style={{ color: '#595959', fontSize: 13 }}>{email}</span>
                          )
                        },
                        {
                          title: 'Perfil',
                          dataIndex: 'profileId',
                          key: 'profile',
                          sorter: true,
                          render: (profileId: string) => (
                            <span style={{ color: '#595959', fontSize: 13 }}>{getProfileName(profileId)}</span>
                          )
                        },
                        {
                          title: 'Último acceso',
                          dataIndex: 'lastAccess',
                          key: 'lastAccess',
                          sorter: true,
                          render: (lastAccess: string) => (
                            <span style={{ color: '#595959', fontSize: 13 }}>{lastAccess || '-'}</span>
                          )
                        }
                      ]}
                      rowKey="id"
                      pagination={false}
                    />
                    </ModulePanel>
                  )}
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
