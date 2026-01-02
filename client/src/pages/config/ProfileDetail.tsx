import React, { useState } from 'react';
import { 
  Typography, Breadcrumb, Button, Dropdown, Tabs, Tag, Table, Space, Avatar, Badge, message, Row, Col, MenuProps
} from 'antd';
import { 
  EditOutlined, MoreOutlined, UserOutlined, ArrowLeftOutlined, DeleteOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { INITIAL_DATA, MODULES } from '../../lib/mockData';
import { ModulePageHeader } from '../../components/common/ModuleComponents';

const { Title, Text, Paragraph } = Typography;

const ProfileDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  // Find profile mock
  const profile = INITIAL_DATA.profiles.find(p => p.id === id) || INITIAL_DATA.profiles[0];
  const users = INITIAL_DATA.users.filter(u => u.profileId === id);

  const moreItems: MenuProps['items'] = [
    { key: 'duplicate', label: 'Duplicar perfil' },
    { key: 'delete', label: 'Eliminar', danger: true, icon: <DeleteOutlined />, onClick: () => {
      message.success('Perfil eliminado');
      navigate('/usuarios/perfiles');
    } },
  ];

  const PermissionCard = ({ label, level }: { label: string, level: string }) => (
    <div style={{ 
      padding: '12px 16px', 
      border: '1px solid #f0f0f0', 
      borderRadius: 6, 
      marginBottom: 8,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      background: '#fff'
    }}>
      <Text>{label}</Text>
      <Tag color={level === 'Acceso completo' ? 'blue' : level === 'Sin acceso' ? 'default' : 'orange'}>
        {level}
      </Tag>
    </div>
  );

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title={profile.name} 
          backAction={() => navigate('/usuarios/perfiles')}
          extraAction={
            <Space>
              <Button icon={<EditOutlined />} onClick={() => navigate(`/usuarios/perfiles/${profile.id}/edit`)}>Editar</Button>
              <Dropdown menu={{ items: moreItems }} placement="bottomRight" arrow>
                <Button icon={<MoreOutlined />} />
              </Dropdown>
            </Space>
          }
        />
      </div>

      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflowY: 'auto' }}>
        <div style={{ marginBottom: 24 }}>
          <Paragraph type="secondary" style={{ maxWidth: 800, fontSize: 16 }}>{profile.description}</Paragraph>
        </div>

        <Tabs 
          items={[
            {
              key: 'info',
              label: 'Información General',
              children: (
                <div style={{ paddingTop: 16 }}>
                   <Row gutter={24}>
                     <Col xs={24} md={12}>
                        <div style={{ background: '#fff', padding: 24, borderRadius: 8, border: '1px solid #f0f0f0', marginBottom: 24 }}>
                          <Title level={5}>Resumen</Title>
                          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Text type="secondary">Tipo de Perfil</Text>
                              <Text strong>{profile.type === 'system' ? 'Sistema (Predefinido)' : 'Personalizado'}</Text>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Text type="secondary">Estado</Text>
                              <Badge status="success" text="Activo" />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Text type="secondary">Fecha de creación</Text>
                              <Text>{new Date(profile.createdAt).toLocaleDateString()}</Text>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Text type="secondary">Usuarios asignados</Text>
                              <Text strong>{users.length}</Text>
                            </div>
                          </Space>
                        </div>
                     </Col>
                     <Col xs={24} md={12}>
                       <Title level={5}>Permisos por Módulo</Title>
                       {MODULES.slice(0, 5).map(m => (
                         <PermissionCard key={m.key} label={m.label} level="Acceso completo" />
                       ))}
                       {MODULES.slice(5).map(m => (
                         <PermissionCard key={m.key} label={m.label} level="Solo lectura" />
                       ))}
                     </Col>
                   </Row>
                </div>
              )
            },
            {
              key: 'users',
              label: `Usuarios Asignados (${users.length})`,
              children: (
                <Table 
                  dataSource={users}
                  rowKey="id"
                  pagination={false}
                  columns={[
                    { title: 'Nombre', dataIndex: 'name', key: 'name', render: (t, r) => <Space><Avatar icon={<UserOutlined/>} size="small" /> <Text strong>{t}</Text></Space> },
                    { title: 'Email', dataIndex: 'email', key: 'email' },
                    { title: 'Estado', dataIndex: 'status', key: 'status', render: (s) => <Tag color={s === 'active' ? 'success' : 'default'}>{s.toUpperCase()}</Tag> },
                    { title: 'Último acceso', dataIndex: 'lastAccess', render: (d) => new Date(d).toLocaleDateString() },
                  ]}
                  style={{ marginTop: 16 }}
                />
              )
            }
          ]} 
        />
      </div>
    </div>
  );
};

export default ProfileDetail;
