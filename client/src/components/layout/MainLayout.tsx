import React, { useState } from 'react';
import { Layout, Menu, Avatar, Button, Dropdown, theme, Badge } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  UserOutlined, 
  QuestionCircleOutlined, 
  SettingOutlined,
  BellOutlined,
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;

const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  // Top Menu Items (Text only, no icons as per image)
  const topMenuItems = [
    { key: 'monitoring', label: 'Monitoreo' },
    { key: 'units', label: 'Unidades' },
    { key: 'devices', label: 'Dispositivos' },
    { key: 'zones', label: 'Zonas' },
    { key: 'events', label: 'Eventos' },
    { key: 'reports', label: 'Reportes' },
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
  // For the header, we want to simulate "Reportes" being active if we follow the image,
  // but logically we are in "Settings" which usually doesn't have a top menu highlight 
  // or it highlights the "Settings" icon.
  // The user said "pixel perfect para este prototipo" referring to the header image.
  // In the image, "Reportes" is blue. I'll mock that for now or just leave it empty if we are in config.
  // Let's set it to 'reports' to match the visual reference exactly if that's what they want,
  // OR we keep it realistic. The image shows "Reportes" active.
  const selectedTopKey = 'reports'; 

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
        zIndex: 100,
        justifyContent: 'space-between'
      }}>
        {/* Left: Logo */}
        <div className="demo-logo" style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          {/* Numaris Logo Icon Mockup */}
          <div style={{ 
            width: 24, 
            height: 24, 
            background: 'linear-gradient(135deg, #1890ff 0%, #0050b3 100%)', 
            borderRadius: '50%',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: 14,
            fontFamily: 'serif'
          }}>
            N
          </div>
          <span style={{ fontWeight: 600, fontSize: 18, color: '#002766', letterSpacing: '-0.5px' }}>
            Numaris
          </span>
        </div>
        
        {/* Center/Right: Navigation */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', marginRight: 40 }}>
          <Menu
            mode="horizontal"
            selectedKeys={[selectedTopKey]}
            items={topMenuItems}
            style={{ 
              borderBottom: 'none', 
              lineHeight: '64px', 
              minWidth: 500,
              justifyContent: 'flex-end',
              background: 'transparent'
            }}
            disabledOverflow
          />
        </div>

        {/* Far Right: Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button type="text" icon={<QuestionCircleOutlined style={{ fontSize: 18, color: '#595959' }} />} />
          <Button type="text" icon={<SettingOutlined style={{ fontSize: 18, color: '#595959' }} />} />
          <Button type="text" icon={<BellOutlined style={{ fontSize: 18, color: '#595959' }} />} />
          <div style={{ marginLeft: 8 }}>
            <Badge dot offset={[-6, 6]} color="#ff4d4f">
              <Avatar 
                icon={<UserOutlined />} 
                style={{ 
                  cursor: 'pointer', 
                  backgroundColor: '#d9d9d9', // Light grey bg as per image
                  color: '#fff' 
                }} 
              />
            </Badge>
          </div>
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
          <div style={{ padding: '24px 24px 12px', fontWeight: 600, fontSize: 16, color: '#333' }}>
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
