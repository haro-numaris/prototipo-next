import React from 'react';
import { Layout } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import TopNavigation from './TopNavigation';
import FloatingNewNotification from './FloatingNewNotification';
import { ModuleSidebar, SidebarEntry } from '../common/ModuleComponents';

const { Content } = Layout;

const ReportsModuleLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const sidebarItems: SidebarEntry[] = [
    { key: '/reportes', label: 'Reportes', onClick: () => navigate('/reportes') },
    { key: '/reportes/plantillas', label: 'Plantillas', onClick: () => navigate('/reportes/plantillas') },
  ];

  const activeKey = location.pathname.startsWith('/reportes/plantillas')
    ? '/reportes/plantillas'
    : '/reportes';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <TopNavigation bannerHeight={0} />
      
      <Layout style={{ marginTop: 64 }}>
        <ModuleSidebar 
          title="Reportes" 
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
      <FloatingNewNotification />
    </Layout>
  );
};

export default ReportsModuleLayout;
