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
      key: 'group-general',
      label: 'General',
      type: 'group',
      children: [
        { key: '/config/profile', label: 'Mi cuenta', onClick: () => {} },
        { key: '/usuarios', label: 'Usuarios', onClick: () => navigate('/usuarios') },
        { key: '/logs', label: 'Log de sistema', onClick: () => {} }
      ]
    },
    {
      key: 'group-modules',
      label: 'Módulos',
      type: 'group',
      children: [
        { key: '/config/units', label: 'Unidades', onClick: () => {} },
        { key: '/config/devices', label: 'Dispositivos', onClick: () => {} }
      ]
    },
    {
      key: 'group-advanced',
      label: 'Avanzado',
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
  // We need to handle sub-routes of /usuarios to keep "Usuarios" active in the sidebar
  // when visiting Profiles or Scope pages, since they are now implicitly part of the Users flow
  // but not explicitly in the sidebar hierarchy under "Usuarios" item anymore.
  // Wait, the user wants the structure in the screenshot.
  // In the screenshot "Usuarios" is a simple item under "General".
  // So if I am in /usuarios/perfiles, "Usuarios" should probably be active?
  // Or maybe "Usuarios" is just for the user list, and the other pages are sub-pages?
  // Let's stick to the requested structure.
  
  let activeKey = '/usuarios';
  
  if (location.pathname.startsWith('/usuarios')) {
      activeKey = '/usuarios';
  } else {
      activeKey = allItems.find(item => 
        location.pathname === item.key || 
        location.pathname.startsWith(item.key)
      )?.key || '/usuarios';
  }

  // Check if we are in User Detail View
  // Simple heuristic: if path has 3 segments and last is not known keyword
  const pathParts = location.pathname.split('/').filter(Boolean);
  const isUserDetail = pathParts.length === 2 && pathParts[0] === 'usuarios' && 
                       !['invite', 'perfiles', 'alcance', 'organizacion'].includes(pathParts[1]);

  // Check if we are in Profile Detail View
  // Path: /usuarios/perfiles/:id (but not /usuarios/perfiles or /usuarios/perfiles/new if exists)
  const isProfileDetail = pathParts.length === 3 && pathParts[0] === 'usuarios' && pathParts[1] === 'perfiles' &&
                          !['new'].includes(pathParts[2]);

  // Check if we are in Scope Detail View
  // Path: /usuarios/alcance/:id
  const isScopeDetail = pathParts.length === 3 && pathParts[0] === 'usuarios' && pathParts[1] === 'alcance' &&
                        !['new'].includes(pathParts[2]);

  // Check if we are in Organization Settings View
  const isOrganizationSettings = location.pathname === '/usuarios/organizacion';

  // Helper for scrolling
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Sidebar items for User Detail Context
  const detailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'Información General', onClick: () => {} }, // Placeholder anchors
    { key: 'history', label: 'Historial', onClick: () => {} },
    { key: 'notes', label: 'Notas', onClick: () => {} },
    { key: 'tags', label: 'Etiquetas', onClick: () => {} },
  ];

  // Sidebar items for Profile Detail Context
  const profileDetailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'General', onClick: () => {} },
    { key: 'permissions', label: 'Permisos', onClick: () => {} },
    { key: 'users', label: 'Usuarios Asignados', onClick: () => {} },
  ];

  // Sidebar items for Scope Detail Context
  const scopeDetailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'Configuración', onClick: () => {} },
    { key: 'users', label: 'Usuarios Afectados', onClick: () => {} },
  ];

  // Sidebar items for Organization Settings Context
  const organizationSidebarItems: SidebarEntry[] = [
    { key: 'identity', label: 'Identidad Corporativa', onClick: () => scrollToSection('identity') },
    { key: 'risk-zone', label: 'Transferencia de Propiedad', onClick: () => scrollToSection('risk-zone') },
  ];

  // Choose sidebar items based on context
  let currentSidebarItems = sidebarItems;
  let currentActiveKey = activeKey;
  let sidebarTitle = 'Configuración';

  if (isUserDetail) {
    currentSidebarItems = detailSidebarItems;
    currentActiveKey = 'info';
    sidebarTitle = 'Detalles del Usuario';
  } else if (isProfileDetail) {
    currentSidebarItems = profileDetailSidebarItems;
    currentActiveKey = 'info';
    sidebarTitle = 'Detalles del Perfil';
  } else if (isScopeDetail) {
    currentSidebarItems = scopeDetailSidebarItems;
    currentActiveKey = 'info';
    sidebarTitle = 'Detalles de Acceso';
  } else if (isOrganizationSettings) {
    currentSidebarItems = organizationSidebarItems;
    currentActiveKey = 'identity'; // Default active
    sidebarTitle = 'Contenido';
  }

  // Check if current page should be full width (no sidebar)
  // applied to creation and invite pages
  const isFullWidthPage = location.pathname.endsWith('/invite') || 
                          location.pathname.endsWith('/new') ||
                          location.pathname.endsWith('/alcance/new') ||
                          location.pathname.endsWith('/edit');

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
