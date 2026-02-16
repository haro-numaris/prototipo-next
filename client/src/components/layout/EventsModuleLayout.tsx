import React from 'react';
import { Layout } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import TopNavigation from './TopNavigation';
import FloatingNewNotification from './FloatingNewNotification';
import { ModuleSidebar, SidebarEntry } from '../common/ModuleComponents';

const { Content } = Layout;

const EventsModuleLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const listSidebarItems: SidebarEntry[] = [
    { key: '/eventos', label: 'Todos los eventos', onClick: () => navigate('/eventos') },
    { key: '/eventos/etiquetas', label: 'Etiquetas', onClick: () => navigate('/eventos/etiquetas') },
  ];

  const detailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'Información general', onClick: () => scrollToSection('section-info') },
    { key: 'notas', label: 'Notas', onClick: () => scrollToSection('section-notas') },
    { key: 'adjuntos', label: 'Archivos adjuntos', onClick: () => scrollToSection('section-adjuntos') },
    { key: 'reglas', label: 'Reglas', onClick: () => scrollToSection('section-reglas') },
    { key: 'etiquetas', label: 'Etiquetas', onClick: () => scrollToSection('section-etiquetas') },
  ];

  const pathParts = location.pathname.split('/').filter(Boolean);
  const isDetail = pathParts.length === 2 && 
                   pathParts[0] === 'eventos' && 
                   pathParts[1] !== 'etiquetas';

  const currentSidebarItems = isDetail ? detailSidebarItems : listSidebarItems;
  const sidebarTitle = isDetail ? 'Contenido' : 'Eventos';
  const activeKey = isDetail ? 'info' : location.pathname;

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <TopNavigation bannerHeight={0} />
      
      <Layout style={{ marginTop: 64 }}>
        <ModuleSidebar 
          title={sidebarTitle} 
          items={currentSidebarItems} 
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
      <FloatingNewNotification />
    </Layout>
  );
};

export default EventsModuleLayout;
