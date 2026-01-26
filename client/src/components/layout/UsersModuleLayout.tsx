import React from 'react';
import { Layout } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { WarningOutlined } from '@ant-design/icons';
import TopNavigation from './TopNavigation';
import { ModuleSidebar, SidebarEntry, SidebarGroup, SidebarItem } from '../common/ModuleComponents';
import { useAuth } from '../../lib/authContext';
import { useABTest } from '../../lib/abTestContext';
import { DevWrap } from '../dev/DevWrap';

const { Content } = Layout;

const UsersModuleLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  const { flow } = useABTest();
  
  const isSupportAdmin = currentUser.profileId === 'support_admin_limited';

  const baseSidebarItems: SidebarEntry[] = [
    {
      key: 'group-general',
      label: 'General',
      type: 'group',
      children: [
        { 
          key: '/usuarios/organizacion', 
          label: 'Organización', 
          onClick: () => navigate('/usuarios/organizacion'),
          disabled: isSupportAdmin
        },
        { 
          key: '/usuarios/logs', 
          label: 'Logs del sistema', 
          onClick: () => navigate('/usuarios/logs') 
        },
      ]
    },
    {
      key: 'group-users',
      label: 'Usuarios y permisos',
      type: 'group',
      children: [
        { key: '/usuarios', label: 'Usuarios', onClick: () => navigate('/usuarios') },
        { key: '/usuarios/perfiles', label: 'Perfiles', onClick: () => navigate('/usuarios/perfiles') },
        { key: '/usuarios/alcance', label: 'Reglas de acceso', onClick: () => navigate('/usuarios/alcance') },
      ]
    },
    {
      key: 'group-advanced',
      label: 'Avanzado',
      type: 'group',
      children: [
        { key: '/usuarios/comandos', label: 'Comandos', onClick: () => navigate('/usuarios/comandos') },
        { key: '/usuarios/sensores', label: 'Sensores', onClick: () => navigate('/usuarios/sensores') },
        { key: '/usuarios/geocoding', label: 'Geocoding', onClick: () => navigate('/usuarios/geocoding') },
        { key: '/usuarios/soporte', label: 'Tickets de soporte', onClick: () => navigate('/usuarios/soporte') },
      ]
    }
  ];

  // Filter out sensitive items for support admin
  const sidebarItems = baseSidebarItems.filter(item => {
    if (isSupportAdmin) {
      if (item.key === 'group-general') {
        // If it's a group, we might need to filter its children or hide the group entirely
        // For simplicity here, let's assume we keep the structure but filter children if needed
        // But the previous logic was simpler. Let's adjust.
        const group = item as SidebarGroup;
        // Filter children
        const filteredChildren = group.children.filter(child => {
           if (child.key === '/usuarios/organizacion') return false;
           return true;
        });
        
        // If no children left, remove group? Or just update it.
        // But SidebarEntry is read-only effectively here.
        // We'll reconstruct.
        return true; 
      }
      if (item.key === 'group-users') return false;
    }
    return true;
  }).map(item => {
      // Deep clone/modify for filtering children if needed
       if (item.type === 'group' && isSupportAdmin && item.key === 'group-general') {
           return {
               ...item,
               children: (item as SidebarGroup).children.filter(c => c.key !== '/usuarios/organizacion')
           };
       }
       return item;
  });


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

  // Check if we are in User Detail View
  // Simple heuristic: if path has 3 segments and last is not known keyword
  const pathParts = location.pathname.split('/').filter(Boolean);
  const isUserDetail = pathParts.length === 2 && pathParts[0] === 'usuarios' && 
                       !['invite', 'perfiles', 'alcance', 'organizacion', 'soporte'].includes(pathParts[1]);

  // Check if we are in Profile Detail View
  // Path: /usuarios/perfiles/:id (but not /usuarios/perfiles or /usuarios/perfiles/new if exists)
  const isProfileDetail = pathParts.length === 3 && pathParts[0] === 'usuarios' && pathParts[1] === 'perfiles' &&
                          !['new'].includes(pathParts[2]);

  // Check if we are in Scope Detail View
  // Path: /usuarios/alcance/:id
  const isScopeDetail = pathParts.length === 3 && pathParts[0] === 'usuarios' && pathParts[1] === 'alcance' &&
                        !['new'].includes(pathParts[2]);

  // Support session detail: /usuarios/soporte/:id (not /usuarios/soporte or /usuarios/soporte/nueva)
  const isSupportSessionDetail = pathParts.length === 3 && pathParts[0] === 'usuarios' && pathParts[1] === 'soporte' &&
                                  !['nueva'].includes(pathParts[2]);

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
    { key: 'info', label: 'Información General', onClick: () => {} },
    { key: 'access', label: 'Acceso', onClick: () => {} },
    ...(flow === 'A' ? [{ key: 'restrictions', label: 'Restricciones', onClick: () => {} }] : []),
  ];

  // Sidebar items for Profile Detail Context
  const profileDetailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'General', onClick: () => {} },
    { key: 'permissions', label: 'Permisos', onClick: () => {} },
  ];

  // Sidebar items for Scope Detail Context
  const scopeDetailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'Información General', onClick: () => {} },
    { key: 'access', label: 'Acceso', onClick: () => {} },
  ];

  // Sidebar items for Organization Settings Context
  const organizationSidebarItems: SidebarEntry[] = [
    { key: 'identity', label: 'Identidad Corporativa', onClick: () => scrollToSection('identity') },
    { key: 'risk-zone', label: 'Transferencia de Propiedad', onClick: () => scrollToSection('risk-zone') },
  ];

  // Sidebar items for Support Session Detail Context
  const supportSessionDetailSidebarItems: SidebarEntry[] = [
    { key: 'summary', label: 'Resumen', onClick: () => {} },
    { key: 'activity', label: 'Actividad', onClick: () => {} },
    { key: 'changes', label: 'Cambios', onClick: () => {} },
  ];

  // Choose sidebar items based on context
  let currentSidebarItems = sidebarItems;
  let currentActiveKey = activeKey;
  let sidebarTitle = 'Configuración';

  if (isUserDetail) {
    currentSidebarItems = detailSidebarItems;
    currentActiveKey = 'info';
    sidebarTitle = 'Contenido';
  } else if (isProfileDetail) {
    currentSidebarItems = profileDetailSidebarItems;
    currentActiveKey = 'info';
    sidebarTitle = 'Contenido';
  } else if (isScopeDetail) {
    currentSidebarItems = scopeDetailSidebarItems;
    currentActiveKey = 'info';
    sidebarTitle = 'Contenido';
  } else if (isOrganizationSettings) {
    currentSidebarItems = organizationSidebarItems;
    currentActiveKey = 'identity'; // Default active
    sidebarTitle = 'Contenido';
  } else if (isSupportSessionDetail) {
    currentSidebarItems = supportSessionDetailSidebarItems;
    currentActiveKey = 'summary';
    sidebarTitle = 'Detalles del Ticket';
  }

  // Check if current page should be full width (no sidebar)
  // applied to creation and invite pages
  const isFullWidthPage = location.pathname.endsWith('/invite') || 
                          location.pathname.endsWith('/new') ||
                          location.pathname.endsWith('/alcance/new') ||
                          location.pathname.endsWith('/soporte/nueva') ||
                          location.pathname.endsWith('/edit');

  const isVersionFinal = flow === 'C';
  const bannerHeight = isVersionFinal ? 36 : 0;

  return (
    <>
      {isVersionFinal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1001,
          background: '#FFFBE6',
          borderBottom: '1px solid #FFE58F',
          padding: '8px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          height: 36
        }}>
          <WarningOutlined style={{ color: '#FAAD14' }} />
          <span style={{ color: '#614700', fontSize: 13 }}>
            Esta versión solo es de referencia para mostrar features que no saldrán en Marzo 2026.
          </span>
        </div>
      )}
      <Layout style={{ minHeight: '100vh', marginTop: bannerHeight }}>
        <TopNavigation bannerHeight={bannerHeight} />
        
        <Layout style={{ marginTop: 64 }}>
        {!isFullWidthPage && (
          <DevWrap name="ModuleSidebar" id="users.sidebar" file="components/layout/UsersModuleLayout.tsx">
          <ModuleSidebar 
            title={sidebarTitle} 
            items={currentSidebarItems} 
            activeKey={currentActiveKey}
            bannerHeight={bannerHeight}
          />
          </DevWrap>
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
    </>
  );
};

export default UsersModuleLayout;
