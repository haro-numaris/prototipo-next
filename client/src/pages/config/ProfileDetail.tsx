import React, { useState } from 'react';
import { 
  Typography, Breadcrumb, Button, Dropdown, Tabs, Tag, Table, Space, Avatar, Badge, message, Row, Col 
} from 'antd';
import { 
  EditOutlined, MoreOutlined, UserOutlined, ArrowLeftOutlined, CheckCircleOutlined, StopOutlined 
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { INITIAL_DATA, MODULES } from '../../lib/mockData';

const { Title, Text, Paragraph } = Typography;

const ProfileDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  // Find profile mock
  const profile = INITIAL_DATA.profiles.find(p => p.id === id) || INITIAL_DATA.profiles[0];
  const users = INITIAL_DATA.users.filter(u => u.profileId === id);

  const items = [
    { key: '1', label: 'Duplicar perfil' },
    { key: '2', label: 'Desactivar perfil', danger: true },
  ];

  const PermissionCard = ({ label, level }: { label: string, level: string }) => (
    <div style={{ 
      padding: '12px 16px', 
      border: '1px solid #f0f0f0', 
      borderRadius: 6, 
      marginBottom: 8,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <Text>{label}</Text>
      <Tag color={level === 'Acceso completo' ? 'blue' : level === 'Sin acceso' ? 'default' : 'orange'}>
        {level}
      </Tag>
    </div>
  );

  return (
    <div style={{ padding: 24, background: '#fff', minHeight: '100%', borderRadius: 8 }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <Breadcrumb items={[
          { title: <a onClick={() => navigate('/config/perfiles')}>Perfiles</a> },
          { title: profile.name },
        ]} style={{ marginBottom: 16 }} />
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <Title level={3} style={{ margin: 0, marginBottom: 8 }}>{profile.name}</Title>
            <Paragraph type="secondary" style={{ maxWidth: 600 }}>{profile.description}</Paragraph>
          </div>
          <Space>
            <Button icon={<EditOutlined />} onClick={() => navigate(`/config/perfiles/${profile.id}/edit`)}>
              Editar
            </Button>
            <Dropdown menu={{ items }} trigger={['click']}>
              <Button icon={<MoreOutlined />} />
            </Dropdown>
          </Space>
        </div>
      </div>

      {/* Content */}
      <Tabs items={[
        {
          key: 'info',
          label: 'Información general',
          children: (
            <div style={{ paddingTop: 16 }}>
               <Row gutter={24}>
                 <Col span={12}>
                   <Title level={5}>Permisos por módulo</Title>
                   {MODULES.slice(0, 5).map(m => (
                     <PermissionCard key={m.key} label={m.label} level="Acceso completo" />
                   ))}
                   {MODULES.slice(5).map(m => (
                     <PermissionCard key={m.key} label={m.label} level="Solo lectura" />
                   ))}
                 </Col>
                 <Col span={12}>
                    <Title level={5}>Resumen</Title>
                    <div style={{ background: '#fafafa', padding: 16, borderRadius: 8 }}>
                      <p><strong>Tipo:</strong> {profile.type === 'system' ? 'Sistema' : 'Personalizado'}</p>
                      <p><strong>Estado:</strong> <Badge status="success" text="Activo" /></p>
                      <p><strong>Creado:</strong> {new Date(profile.createdAt).toLocaleDateString()}</p>
                    </div>
                 </Col>
               </Row>
            </div>
          )
        },
        {
          key: 'users',
          label: `Usuarios asignados (${users.length})`,
          children: (
            <Table 
              dataSource={users}
              rowKey="id"
              columns={[
                { title: 'Nombre', dataIndex: 'name', key: 'name', render: (t, r) => <Space><Avatar icon={<UserOutlined/>} />{t}</Space> },
                { title: 'Email', dataIndex: 'email', key: 'email' },
                { title: 'Estado', dataIndex: 'status', key: 'status', render: (s) => <Tag>{s}</Tag> },
                { title: 'Último acceso', dataIndex: 'lastAccess', render: (d) => new Date(d).toLocaleDateString() },
              ]}
              style={{ marginTop: 16 }}
            />
          )
        }
      ]} />
    </div>
  );
};

export default ProfileDetail;
