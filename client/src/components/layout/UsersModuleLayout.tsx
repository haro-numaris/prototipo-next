import React from 'react';
import { Layout } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import TopNavigation from './TopNavigation';
import { ModuleSidebar, SidebarEntry, SidebarGroup, SidebarItem } from '../common/ModuleComponents';

const { Content } = Layout;

const UsersModuleLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const sidebarItems: SidebarEntry[] = [
    { 
      key: '/config/profile', 
      label: 'Mi perfil', 
      onClick: () => {} // Placeholder
    },
    { 
      key: '/config/organization', 
      label: 'Organización', 
      onClick: () => {} // Placeholder
    },
    {
      key: 'group-users',
      label: 'Usuarios y permisos',
      type: 'group',
      children: [
        { key: '/usuarios', label: 'Usuarios', onClick: () => navigate('/usuarios') },
        { key: '/usuarios/perfiles', label: 'Perfiles', onClick: () => navigate('/usuarios/perfiles') },
        { key: '/usuarios/alcance', label: 'Alcance de visibilidad', onClick: () => navigate('/usuarios/alcance') },
      ]
    },
    {
      key: 'group-advanced',
      label: 'Avanzados',
      type: 'group',
      children: [
        { key: '/config/commands', label: 'Comandos', onClick: () => {} },
        { key: '/config/sensors', label: 'Sensores', onClick: () => {} },
        { key: '/config/geocoding', label: 'Geocoding', onClick: () => {} },
      ]
    }
  ];

  // Helper to flatten items for active key search
  const getAllItems = (entries: SidebarEntry[]): SidebarItem[] => {
    return entries.reduce((acc: SidebarItem[], entry) => {
      if (entry.type === 'group') {
        return [...acc, ...(entry as SidebarGroup).children];
      }
      return [...acc, entry as SidebarItem];
    }, []);
  };

  const allItems = getAllItems(sidebarItems);

  // Determine active key
  const activeKey = allItems.find(item => 
    location.pathname === item.key || 
    (item.key !== '/usuarios' && item.key !== '/config' && location.pathname.startsWith(item.key))
  )?.key || '/usuarios';

  // Check if we are in Detail View (e.g. /usuarios/:id where id is not "invite", "alcance", "perfiles", etc.)
  // Simple heuristic: if path has 3 segments and last is not known keyword
  const pathParts = location.pathname.split('/').filter(Boolean);
  const isUserDetail = pathParts.length === 2 && pathParts[0] === 'usuarios' && 
                       !['invite', 'perfiles', 'alcance'].includes(pathParts[1]);

  // Sidebar items for User Detail Context
  const detailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'Información General', onClick: () => {} }, // Placeholder anchors
    { key: 'history', label: 'Historial', onClick: () => {} },
    { key: 'notes', label: 'Notas', onClick: () => {} },
    { key: 'tags', label: 'Etiquetas', onClick: () => {} },
  ];

  // Choose sidebar items based on context
  const currentSidebarItems = isUserDetail ? detailSidebarItems : sidebarItems;
  const currentActiveKey = isUserDetail ? 'info' : activeKey;
  const sidebarTitle = isUserDetail ? 'Detalles del Usuario' : 'Configuración';

  // Check if current page should be full width (no sidebar)
  // applied to creation and invite pages
  const isFullWidthPage = location.pathname.endsWith('/invite') || 
                          location.pathname.endsWith('/new') ||
                          location.pathname.endsWith('/alcance/new');

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <TopNavigation />
      
      <Layout style={{ marginTop: 64 }}>
        {!isFullWidthPage && (
          <ModuleSidebar 
            title={sidebarTitle} 
            items={currentSidebarItems} 
            activeKey={currentActiveKey} 
          />
        )}
        
        <Layout style={{ marginLeft: isFullWidthPage ? 0 : 250, height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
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
