import React from 'react';
import { Layout } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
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
        {
          key: '/usuarios/soporte',
          label: 'Soporte',
          onClick: () => navigate('/usuarios/soporte')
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
      key: 'group-notifications',
      label: 'Notificaciones',
      type: 'group',
      children: [
        { key: '/usuarios/plantillas-email', label: 'Plantillas de Email', onClick: () => navigate('/usuarios/plantillas-email') },
      ]
    },
    {
      key: 'group-advanced',
      label: 'Avanzado',
      type: 'group',
      defaultExpanded: true,
      children: [
        { key: '/usuarios/modulos-personalizados', label: 'Módulos', onClick: () => navigate('/usuarios/modulos-personalizados') },
        { key: '/usuarios/comandos', label: 'Comandos', onClick: () => navigate('/usuarios/comandos') },
        { key: '/usuarios/sensores', label: 'Sensores', onClick: () => navigate('/usuarios/sensores') },
        { key: '/usuarios/geocoding', label: 'Geocoding', onClick: () => navigate('/usuarios/geocoding') },
        { key: '/usuarios/soporte-admin', label: 'Tickets de soporte', onClick: () => navigate('/usuarios/soporte-admin') },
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
                       !['invite', 'perfiles', 'alcance', 'organizacion', 'soporte', 'soporte-admin', 'plantillas-notificacion', 'plantillas-email', 'reglas-evento', 'notificaciones', 'logs', 'modulos-personalizados', 'comandos', 'sensores', 'geocoding'].includes(pathParts[1]);

  // Check if we are in Profile Detail View
  // Path: /usuarios/perfiles/:id (but not /usuarios/perfiles or /usuarios/perfiles/new if exists)
  const isProfileDetail = pathParts.length === 3 && pathParts[0] === 'usuarios' && pathParts[1] === 'perfiles' &&
                          !['new'].includes(pathParts[2]);

  // Check if we are in Scope Detail View
  // Path: /usuarios/alcance/:id
  const isScopeDetail = pathParts.length === 3 && pathParts[0] === 'usuarios' && pathParts[1] === 'alcance' &&
                        !['new'].includes(pathParts[2]);

  // Support session detail: /usuarios/soporte/:id or /usuarios/soporte-admin/:id
  const isSupportSessionDetail = pathParts.length === 3 && pathParts[0] === 'usuarios' && 
                                  (pathParts[1] === 'soporte' || pathParts[1] === 'soporte-admin') &&
                                  !['nueva'].includes(pathParts[2]);

  // Check if we are in Organization Settings View
  const isOrganizationSettings = location.pathname === '/usuarios/organizacion';

  // Check if we are in Custom Module Detail View
  // Path: /usuarios/modulos-personalizados/:id (not /new, not /sistema/...)
  const isCustomModuleDetail = pathParts.length === 3 && pathParts[0] === 'usuarios' && pathParts[1] === 'modulos-personalizados' &&
                               !['new', 'sistema'].includes(pathParts[2]);

  // Check if we are in System Module Detail View
  // Path: /usuarios/modulos-personalizados/sistema/:id
  const isSystemModuleDetail = pathParts.length === 4 && pathParts[0] === 'usuarios' && pathParts[1] === 'modulos-personalizados' && pathParts[2] === 'sistema';

  const isModuleDetail = isCustomModuleDetail || isSystemModuleDetail;

  // Helper for scrolling
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Sidebar items for User Detail Context
  const detailSidebarItems: SidebarEntry[] = [
    { key: 'section-info', label: 'Información General', onClick: () => scrollToSection('section-info') },
    { key: 'section-access', label: 'Acceso', onClick: () => scrollToSection('section-access') },
  ];

  // Sidebar items for Profile Detail Context
  const profileDetailSidebarItems: SidebarEntry[] = [
    { key: 'section-info', label: 'General', onClick: () => scrollToSection('section-info') },
    { key: 'section-permissions', label: 'Permisos', onClick: () => scrollToSection('section-permissions') },
  ];

  // Sidebar items for Scope Detail Context
  const scopeDetailSidebarItems: SidebarEntry[] = [
    { key: 'section-info', label: 'Información General', onClick: () => scrollToSection('section-info') },
    { key: 'section-access', label: 'Acceso', onClick: () => scrollToSection('section-access') },
  ];

  // Sidebar items for Module Detail Context (Custom + System)
  const moduleDetailSidebarItems: SidebarEntry[] = [
    { key: 'section-info', label: 'Información general', onClick: () => scrollToSection('section-info') },
    { key: 'section-templates', label: 'Formularios', onClick: () => scrollToSection('section-templates') },
    { key: 'section-fields', label: 'Campos del módulo', onClick: () => scrollToSection('section-fields') },
  ];

  // Sidebar items for Organization Settings Context
  const organizationSidebarItems: SidebarEntry[] = [
    { key: 'identity', label: 'Identidad Corporativa', onClick: () => scrollToSection('identity') },
    { key: 'risk-zone', label: 'Transferencia de Propiedad', onClick: () => scrollToSection('risk-zone') },
  ];

  // Sidebar items for Support Session Detail Context
  const supportSessionDetailSidebarItems: SidebarEntry[] = [
    { key: 'summary', label: 'Resumen', onClick: () => scrollToSection('summary') },
    { key: 'activity', label: 'Actividad', onClick: () => scrollToSection('activity') },
    { key: 'changes', label: 'Cambios', onClick: () => scrollToSection('changes') },
  ];

  const isTemplateDetail = pathParts[0] === 'usuarios' && pathParts[1] === 'plantillas' && pathParts.length === 3;

  const templateDetailSidebarItems: SidebarEntry[] = [
    { key: 'section-info', label: 'Información General', onClick: () => scrollToSection('section-info') },
  ];

  // Choose sidebar items based on context
  let currentSidebarItems = sidebarItems;
  let currentActiveKey = (pathParts[0] === 'usuarios' && pathParts[1] === 'plantillas') ? '/usuarios/plantillas-email' : activeKey;
  let sidebarTitle = 'Configuración';

  if (isUserDetail) {
    currentSidebarItems = detailSidebarItems;
    currentActiveKey = 'section-info';
    sidebarTitle = 'Contenido';
  } else if (isProfileDetail) {
    currentSidebarItems = profileDetailSidebarItems;
    currentActiveKey = 'section-info';
    sidebarTitle = 'Contenido';
  } else if (isScopeDetail) {
    currentSidebarItems = scopeDetailSidebarItems;
    currentActiveKey = 'section-info';
    sidebarTitle = 'Contenido';
  } else if (isModuleDetail) {
    currentSidebarItems = moduleDetailSidebarItems;
    currentActiveKey = 'section-info';
    sidebarTitle = 'Contenido';
  } else if (isOrganizationSettings) {
    currentSidebarItems = organizationSidebarItems;
    currentActiveKey = 'identity';
    sidebarTitle = 'Contenido';
  } else if (isSupportSessionDetail) {
    currentSidebarItems = supportSessionDetailSidebarItems;
    currentActiveKey = 'summary';
    sidebarTitle = 'Detalles del Ticket';
  } else if (isTemplateDetail) {
    currentSidebarItems = templateDetailSidebarItems;
    currentActiveKey = 'section-info';
    sidebarTitle = 'Contenido';
  }

  // Check if current page should be full width (no sidebar)
  // applied to creation and invite pages
  const isFullWidthPage = location.pathname.endsWith('/invite') || 
                          location.pathname.endsWith('/new') ||
                          location.pathname.endsWith('/alcance/new') ||
                          location.pathname.endsWith('/soporte/nueva') ||
                          location.pathname.endsWith('/soporte-admin/nueva') ||
                          location.pathname.endsWith('/edit');

  return (
    <>
      <Layout style={{ minHeight: '100vh' }}>
        <TopNavigation bannerHeight={0} />
        
        <Layout style={{ marginTop: 64 }}>
        {!isFullWidthPage && (
          <DevWrap name="ModuleSidebar" id="users.sidebar" file="components/layout/UsersModuleLayout.tsx">
          <ModuleSidebar 
            title={sidebarTitle} 
            items={currentSidebarItems} 
            activeKey={currentActiveKey}
            bannerHeight={0}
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
