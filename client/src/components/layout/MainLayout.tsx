import React, { useState } from 'react';
import { Layout, Menu, Avatar, Button, Dropdown, theme } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  UserOutlined, 
  QuestionCircleOutlined, 
  SettingOutlined,
  AppstoreOutlined,
  CarOutlined,
  WifiOutlined,
  EnvironmentOutlined,
  BellOutlined,
  PartitionOutlined,
  FileTextOutlined
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;

const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // Top Menu Items
  const topMenuItems = [
    { key: 'monitoring', label: 'Monitoreo', icon: <AppstoreOutlined /> },
    { key: 'units', label: 'Unidades', icon: <CarOutlined /> },
    { key: 'devices', label: 'Dispositivos', icon: <WifiOutlined /> },
    { key: 'zones', label: 'Zonas', icon: <EnvironmentOutlined /> },
    { key: 'events', label: 'Eventos', icon: <BellOutlined /> },
    { key: 'routes', label: 'Rutas', icon: <PartitionOutlined /> },
    { key: 'reports', label: 'Reportes', icon: <FileTextOutlined /> },
  ];

  // Sider Menu Items
  const siderMenuItems = [
    { key: 'general', label: 'General', type: 'group', children: [] }, // Placeholder
    { 
      key: 'users-group', 
      label: 'Usuarios', 
      type: 'group',
      children: [
        { key: '/config/usuarios', label: 'Usuarios' },
        { key: '/config/perfiles', label: 'Perfiles' },
        { key: '/config/roles', label: 'Roles', disabled: true },
      ]
    },
    { key: 'modules', label: 'Módulos', type: 'group', children: [] }, // Placeholder
    { key: 'advanced', label: 'Avanzado', type: 'group', children: [] }, // Placeholder
  ];

  // Determine selected keys
  const selectedTopKey = 'monitoring'; // Mock active
  const selectedSiderKey = location.pathname.startsWith('/config/perfiles') 
    ? '/config/perfiles' 
    : location.pathname.startsWith('/config/usuarios')
    ? '/config/usuarios'
    : '';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        display: 'flex', 
        alignItems: 'center', 
        background: '#fff', 
        borderBottom: '1px solid #f0f0f0',
        padding: '0 24px',
        height: 64,
        position: 'fixed',
        width: '100%',
        zIndex: 100
      }}>
        <div className="demo-logo" style={{ marginRight: 40, fontWeight: 'bold', fontSize: 18, color: '#333' }}>
          Numaris
        </div>
        
        <Menu
          mode="horizontal"
          defaultSelectedKeys={[selectedTopKey]}
          items={topMenuItems}
          style={{ flex: 1, borderBottom: 'none', lineHeight: '64px' }}
          disabledOverflow
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button type="text" icon={<QuestionCircleOutlined />} />
          <Button type="text" icon={<SettingOutlined />} />
          <Avatar icon={<UserOutlined />} style={{ cursor: 'pointer' }} />
        </div>
      </Header>
      
      <Layout style={{ marginTop: 64 }}>
        <Sider 
          width={250} 
          style={{ 
            background: '#fff',
            borderRight: '1px solid #f0f0f0',
            height: 'calc(100vh - 64px)',
            position: 'fixed',
            left: 0,
            overflowY: 'auto'
          }}
          collapsible={false}
        >
          <div style={{ padding: '16px 24px', fontWeight: 600, fontSize: 16, color: '#333' }}>
            Configuración
          </div>
          <Menu
            mode="inline"
            selectedKeys={[selectedSiderKey]}
            defaultOpenKeys={['users-group']}
            style={{ borderRight: 0 }}
            items={siderMenuItems}
            onClick={({ key }) => navigate(key)}
          />
        </Sider>
        
        <Layout style={{ marginLeft: 250, padding: '0' }}>
          <Content
            style={{
              padding: 24,
              margin: 0,
              minHeight: 280,
              background: '#fafafa', // Light grey bg for content area
            }}
          >
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
