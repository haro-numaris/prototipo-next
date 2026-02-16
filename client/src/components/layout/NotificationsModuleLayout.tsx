import React from 'react';
import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import TopNavigation from './TopNavigation';
import FloatingNewNotification from './FloatingNewNotification';

const { Content } = Layout;

const NotificationsModuleLayout: React.FC = () => {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <TopNavigation bannerHeight={0} />

      <Layout style={{ marginTop: 64 }}>
        <Layout style={{ height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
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

export default NotificationsModuleLayout;
