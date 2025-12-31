import React, { useState } from 'react';
import { Layout, Menu, theme } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  SettingOutlined, 
  IdcardOutlined, 
  BankOutlined, 
  TeamOutlined, 
  SafetyCertificateOutlined, 
  ControlOutlined 
} from '@ant-design/icons';
import TopNavigation from './TopNavigation';

const { Sider, Content } = Layout;

const UsersModuleLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [openKeys, setOpenKeys] = useState(['users']);

  const menuItems = [
    { 
      key: 'my-role', 
      label: 'Mi Perfil', 
      icon: <IdcardOutlined />,
      disabled: true // Placeholder
    },
    { 
      key: 'org-profile', 
      label: 'Perfil de Organización', 
      icon: <BankOutlined />,
      disabled: true // Placeholder
    },
    { 
      key: 'users', 
      label: 'Usuarios', 
      icon: <TeamOutlined />,
      children: [
        { key: '/usuarios', label: 'Gestión de Usuarios' },
        { key: '/usuarios/perfiles', label: 'Perfiles' },
        { key: '/usuarios/alcance', label: 'Alcance de visibilidad' },
      ]
    },
    { 
      key: 'permissions', 
      label: 'Permisos', 
      icon: <SafetyCertificateOutlined />,
      disabled: true // Placeholder
    },
    { 
      key: 'advanced', 
      label: 'Avanzados', 
      icon: <ControlOutlined />,
      disabled: true // Placeholder
    }
  ];

  // Determine active key
  // We match specific paths to submenu items
  const selectedKey = location.pathname === '/usuarios' ? '/usuarios' : 
                      location.pathname.startsWith('/usuarios/perfiles') ? '/usuarios/perfiles' :
                      location.pathname.startsWith('/usuarios/alcance') ? '/usuarios/alcance' : '/usuarios';


  return (
    <Layout style={{ minHeight: '100vh', background: '#fff' }}>
      <TopNavigation />
      
      <Layout style={{ marginTop: 64 }}>
        <Sider 
          width={260} 
          style={{ 
            background: '#fff',
            height: 'calc(100vh - 64px)',
            position: 'fixed',
            left: 0,
            overflowY: 'auto'
          }}
          collapsible={false}
        >
          {/* Sidebar Header */}
          <div style={{ 
            padding: '24px 24px 12px', 
            color: '#1890ff', 
            fontSize: 12, 
            fontWeight: 700, 
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}>
            <SettingOutlined /> CONFIGURACIÓN DE NUMARIS
          </div>

          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            openKeys={openKeys}
            onOpenChange={(keys) => setOpenKeys(keys as string[])}
            style={{ borderRight: 0, padding: '0 12px' }}
            items={menuItems}
            onClick={({ key }) => {
                if (key.startsWith('/')) navigate(key);
            }}
          />
          <style>{`
            /* Sidebar Menu Styles to match reference */
            .ant-menu-item, .ant-menu-submenu-title {
              color: #555;
              font-weight: 500;
              margin-bottom: 4px !important;
              border-radius: 6px !important;
            }
            
            /* Selected Item Styling */
            .ant-menu-item-selected {
              background-color: transparent !important; /* No heavy background */
              color: #1890ff !important;
            }
            .ant-menu-item-selected::after {
              border-right: none !important;
            }
            
            /* Submenu active parent */
            .ant-menu-submenu-selected > .ant-menu-submenu-title {
              color: #1890ff !important;
            }
            
            /* Submenu Items (Indent) */
            .ant-menu-sub .ant-menu-item {
              padding-left: 48px !important; /* Deeper indent for subitems */
              font-weight: 400;
            }

            /* Icon sizing */
            .anticon {
               font-size: 16px;
            }
          `}</style>
        </Sider>
        
        <Layout style={{ marginLeft: 260, padding: '0', background: '#fff' }}>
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
