import React from 'react';
import { Layout, Menu } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import TopNavigation from './TopNavigation';

const { Sider, Content } = Layout;

const UsersModuleLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const siderMenuItems = [
    { key: '/usuarios', label: 'Usuarios' },
    { key: '/usuarios/perfiles', label: 'Perfiles' },
    { key: '/usuarios/alcance', label: 'Alcance de visibilidad' },
  ];

  // Determine active key
  // Exact match or starts with for nested routes (like details)
  const currentKey = siderMenuItems.find(item => 
    location.pathname === item.key || 
    (item.key !== '/usuarios' && location.pathname.startsWith(item.key))
  )?.key || '/usuarios';


  return (
    <Layout style={{ minHeight: '100vh' }}>
      <TopNavigation />
      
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
            Usuarios
          </div>
          <Menu
            mode="inline"
            selectedKeys={[currentKey]}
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

export default UsersModuleLayout;
