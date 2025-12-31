import React from 'react';
import { Layout } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import TopNavigation from './TopNavigation';
import { ModuleSidebar } from '../common/ModuleComponents';

const { Content } = Layout;

const UsersModuleLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const sidebarItems = [
    { key: '/usuarios', label: 'Usuarios', onClick: () => navigate('/usuarios') },
    { key: '/usuarios/perfiles', label: 'Perfiles', onClick: () => navigate('/usuarios/perfiles') },
    { key: '/usuarios/alcance', label: 'Alcance de visibilidad', onClick: () => navigate('/usuarios/alcance') },
  ];

  // Determine active key
  const activeKey = sidebarItems.find(item => 
    location.pathname === item.key || 
    (item.key !== '/usuarios' && location.pathname.startsWith(item.key))
  )?.key || '/usuarios';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <TopNavigation />
      
      <Layout style={{ marginTop: 64 }}>
        <ModuleSidebar 
          title="Contenido" 
          items={sidebarItems} 
          activeKey={activeKey} 
        />
        
        <Layout style={{ marginLeft: 250, height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
          <Content
            style={{
              padding: 0,
              margin: 0,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              background: '#ffffff', // Changed to white as requested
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
