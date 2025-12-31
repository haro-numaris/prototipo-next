import React from 'react';
import { Layout, Menu, theme } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import TopNavigation from './TopNavigation';

const { Sider, Content } = Layout;

const UsersModuleLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const siderMenuItems = [
    { key: '/usuarios', label: 'Usuarios' },
    { key: '/usuarios/perfiles', label: 'Perfiles' },
    { key: '/usuarios/alcance', label: 'Alcance de visibilidad' },
  ];

  // Determine active key
  const currentKey = siderMenuItems.find(item => 
    location.pathname === item.key || 
    (item.key !== '/usuarios' && location.pathname.startsWith(item.key))
  )?.key || '/usuarios';


  return (
    <Layout style={{ minHeight: '100vh', background: '#fff' }}>
      <TopNavigation />
      
      <Layout style={{ marginTop: 64 }}>
        <Sider 
          width={220} 
          style={{ 
            background: '#fff',
            // No border right as per reference screenshot, it seems clean
            // borderRight: '1px solid #f0f0f0', 
            height: 'calc(100vh - 64px)',
            position: 'fixed',
            left: 0,
            overflowY: 'auto'
          }}
          collapsible={false}
        >
          <div style={{ padding: '24px 24px 12px', fontWeight: 600, fontSize: 16, color: '#333' }}>
            Contenido
          </div>
          <Menu
            mode="inline"
            selectedKeys={[currentKey]}
            style={{ borderRight: 0, padding: '0 12px' }}
            items={siderMenuItems}
            onClick={({ key }) => navigate(key)}
            // Customize item style to match "pill" look in screenshot
            itemIcon={null}
          />
          <style>{`
            .ant-menu-item {
              border-radius: 6px !important;
              margin-bottom: 4px !important;
              color: #555 !important;
            }
            .ant-menu-item-selected {
              background-color: #f0f0f0 !important; /* Light gray selection */
              color: #333 !important;
              font-weight: 500;
            }
            .ant-menu-item::after {
              border-right: none !important; /* Remove standard Antd right border on selection */
            }
          `}</style>
        </Sider>
        
        <Layout style={{ marginLeft: 220, padding: '0', background: '#fff' }}>
          <Content
            style={{
              padding: 24,
              margin: 0,
              minHeight: 280,
              background: '#fff', 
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
