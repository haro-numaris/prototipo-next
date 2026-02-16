import React from 'react';
import { Layout } from 'antd';
import { Outlet, useNavigate } from 'react-router-dom';
import TopNavigation from './TopNavigation';
import { ModuleSidebar, SidebarEntry } from '../common/ModuleComponents';

const { Content } = Layout;

const NotificationsModuleLayout: React.FC = () => {
  const navigate = useNavigate();

  const sidebarItems: SidebarEntry[] = [
    { key: '/notificaciones', label: 'Mis notificaciones', onClick: () => navigate('/notificaciones') },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <TopNavigation bannerHeight={0} />

      <Layout style={{ marginTop: 64 }}>
        <ModuleSidebar
          title="Notificaciones"
          items={sidebarItems}
          activeKey="/notificaciones"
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
