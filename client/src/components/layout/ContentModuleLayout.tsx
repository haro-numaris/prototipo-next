import React from 'react';
import { Layout } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import TopNavigation from './TopNavigation';
import { ModuleSidebar, SidebarEntry, SidebarGroup, SidebarItem } from '../common/ModuleComponents';

const { Content } = Layout;

const ContentModuleLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const listSidebarItems: SidebarEntry[] = [
    {
      key: 'group-activos',
      label: 'Activos',
      type: 'group',
      children: [
        { key: '/contenido/unidades', label: 'Unidades', onClick: () => navigate('/contenido/unidades') },
        { key: '/contenido/dispositivos', label: 'Dispositivos', onClick: () => navigate('/contenido/dispositivos') },
      ]
    },
  ];

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const detailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'Información general', onClick: () => scrollToSection('section-info') },
    { key: 'odometer', label: 'Odómetro', onClick: () => scrollToSection('section-odometer') },
    { key: 'notes', label: 'Notas', onClick: () => scrollToSection('section-notes') },
    { key: 'tags', label: 'Etiquetas', onClick: () => scrollToSection('section-tags') },
    { key: 'attachments', label: 'Archivos adjuntos', onClick: () => scrollToSection('section-attachments') },
  ];

  const pathParts = location.pathname.split('/').filter(Boolean);
  const isUnitDetail = pathParts.length === 3 && 
                       pathParts[0] === 'contenido' && 
                       pathParts[1] === 'unidades' &&
                       !['new'].includes(pathParts[2]) &&
                       !location.pathname.endsWith('/edit');

  const isDeviceDetail = pathParts.length === 3 && 
                         pathParts[0] === 'contenido' && 
                         pathParts[1] === 'dispositivos' &&
                         !['new'].includes(pathParts[2]) &&
                         !location.pathname.endsWith('/edit');

  const isFullWidthPage = location.pathname.includes('/new') || 
                          location.pathname.endsWith('/edit') ||
                          isUnitDetail ||
                          isDeviceDetail;

  const deviceDetailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'Información general', onClick: () => scrollToSection('section-info') },
    { key: 'unit', label: 'Unidad', onClick: () => scrollToSection('section-unit') },
    { key: 'notes', label: 'Notas', onClick: () => scrollToSection('section-notes') },
    { key: 'attachments', label: 'Archivos adjuntos', onClick: () => scrollToSection('section-attachments') },
  ];

  const currentSidebarItems = isDeviceDetail ? deviceDetailSidebarItems : listSidebarItems;
  const sidebarTitle = 'Contenido';

  const getAllItems = (entries: SidebarEntry[]): SidebarItem[] => {
    return entries.reduce((acc: SidebarItem[], entry) => {
      if (entry.type === 'group') {
        return [...acc, ...(entry as SidebarGroup).children];
      }
      return [...acc, entry as SidebarItem];
    }, []);
  };

  const allItems = getAllItems(listSidebarItems);

  const activeKey = isDeviceDetail 
    ? 'info' 
    : (allItems.find(item => 
        location.pathname === item.key || 
        location.pathname.startsWith(item.key + '/')
      )?.key || '/contenido/unidades');

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <TopNavigation bannerHeight={0} />
      
      <Layout style={{ marginTop: 64 }}>
        {!isFullWidthPage && (
          <ModuleSidebar 
            title={sidebarTitle} 
            items={currentSidebarItems} 
            activeKey={activeKey}
            bannerHeight={0}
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

export default ContentModuleLayout;
