import React from 'react';
import { Layout } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import TopNavigation from './TopNavigation';
import { ModuleSidebar, SidebarEntry } from '../common/ModuleComponents';

const { Content } = Layout;

const NotificationsModuleLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const sidebarItems: SidebarEntry[] = [
    { key: '/notificaciones', label: 'Mis notificaciones', onClick: () => navigate('/notificaciones') },
    { key: '/notificaciones/todas', label: 'Todas las notificaciones', onClick: () => navigate('/notificaciones/todas') },
  ];

  const pathParts = location.pathname.split('/').filter(Boolean);
  const isDetail = pathParts.length === 2 &&
    pathParts[0] === 'notificaciones' &&
    pathParts[1] !== 'todas';

  const activeKey = isDetail
    ? '/notificaciones'
    : location.pathname.startsWith('/notificaciones/todas')
      ? '/notificaciones/todas'
      : '/notificaciones';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <TopNavigation bannerHeight={0} />

      <Layout style={{ marginTop: 64 }}>
        <ModuleSidebar
          title="Notificaciones"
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

export default NotificationsModuleLayout;
