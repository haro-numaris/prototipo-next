import React from 'react';
import { Layout } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import TopNavigation from './TopNavigation';
import { ModuleSidebar } from '../common/ModuleComponents';
import { IdcardOutlined, BankOutlined, UserOutlined, SecurityScanOutlined, ToolOutlined } from '@ant-design/icons';

const { Content } = Layout;

const UsersModuleLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const sidebarItems = [
    { 
      key: 'my-role', 
      label: 'Mi Rol', 
      icon: <IdcardOutlined />, 
      onClick: () => {} 
    },
    { 
      key: 'org-profile', 
      label: 'Perfil de Organización', 
      icon: <BankOutlined />,
      onClick: () => {} 
    },
    { 
      key: 'users-group', 
      label: 'Usuarios', 
      icon: <UserOutlined />,
      children: [
        { key: '/usuarios', label: 'Usuarios', onClick: () => navigate('/usuarios') },
        { key: '/usuarios/perfiles', label: 'Perfiles', onClick: () => navigate('/usuarios/perfiles') },
        { key: '/usuarios/alcance', label: 'Alcance', onClick: () => navigate('/usuarios/alcance') },
      ]
    },
    { 
      key: 'permissions', 
      label: 'Permisos', 
      icon: <SecurityScanOutlined />,
      onClick: () => {} 
    },
    { 
      key: 'advanced', 
      label: 'Avanzados', 
      icon: <ToolOutlined />,
      children: [
        { key: 'commands', label: 'Comandos', onClick: () => {} },
        { key: 'sensors', label: 'Sensores', onClick: () => {} },
        { key: 'geocoding', label: 'Geocoding', onClick: () => {} },
      ]
    },
  ];

  // Determine active key
  const activeKey = location.pathname;

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <TopNavigation />
      
      <Layout style={{ marginTop: 64 }}>
        <ModuleSidebar 
          title="Configuración de Numaris" 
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
