import React from 'react';
import { Layout } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import TopNavigation from './TopNavigation';
import { ModuleSidebar, SidebarEntry } from '../common/ModuleComponents';

const { Content } = Layout;

const ContentModuleLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const sidebarItems: SidebarEntry[] = [
    { key: '/contenido/unidades', label: 'Unidades', onClick: () => navigate('/contenido/unidades') },
    { key: '/contenido/etiquetas', label: 'Etiquetas', onClick: () => navigate('/contenido/etiquetas') },
  ];

  const activeKey = sidebarItems.find(item => 
    location.pathname === item.key || 
    location.pathname.startsWith(item.key + '/')
  )?.key || '/contenido/unidades';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <TopNavigation bannerHeight={0} />
      
      <Layout style={{ marginTop: 64 }}>
        <ModuleSidebar 
          title="Contenido" 
          items={sidebarItems} 
          activeKey={activeKey}
          bannerHeight={0}
        />
        
        <Layout style={{ marginLeft: 250, height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
          <Content
            style={{
              padding: 0,
              margin: 0,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              background: '#ffffff',
            }}
          >
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};

export default ContentModuleLayout;
