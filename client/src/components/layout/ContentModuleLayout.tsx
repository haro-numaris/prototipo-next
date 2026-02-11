import React, { useState } from 'react';
import { Layout, Button, Modal, message } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ReloadOutlined, BellOutlined } from '@ant-design/icons';
import TopNavigation from './TopNavigation';
import { ModuleSidebar, SidebarEntry, SidebarGroup, SidebarItem } from '../common/ModuleComponents';
import { useAuth } from '../../lib/authContext';
import { useNotificationsStore } from '../../lib/notificationsStore';

const { Content } = Layout;

const ContentModuleLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [resetLoading, setResetLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const { currentUser } = useAuth();
  const { fetchNotifications, fetchUnreadCount } = useNotificationsStore();

  const handleCreateDemoNotification = async () => {
    const userId = currentUser?.dbUserId;
    if (!userId) { message.warning('Esperando resolución del usuario...'); return; }
    setDemoLoading(true);
    try {
      const res = await fetch('/api/notifications/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId }),
      });
      if (res.ok) {
        message.success('Nueva notificación creada');
        fetchNotifications(userId);
        fetchUnreadCount(userId);
      } else {
        message.error('Error al crear notificación');
      }
    } catch { message.error('Error al crear notificación'); }
    finally { setDemoLoading(false); }
  };

  const handleResetPrototype = () => {
    Modal.confirm({
      title: 'Resetear datos del prototipo',
      content: '¿Estás seguro de que quieres eliminar todos los datos del prototipo? Esta acción no se puede deshacer.',
      okText: 'Sí, resetear',
      cancelText: 'Cancelar',
      okButtonProps: { danger: true },
      className: 'prototype-reset-modal-light',
      onOk: async () => {
        setResetLoading(true);
        try {
          const response = await fetch('/api/prototype/reset', { method: 'POST' });
          if (response.ok) {
            message.success('Datos del prototipo reseteados exitosamente');
            window.location.reload();
          } else {
            message.error('Error al resetear los datos');
          }
        } catch (error) {
          message.error('Error al resetear los datos');
        } finally {
          setResetLoading(false);
        }
      },
    });
  };

  const unitsSidebarItems: SidebarEntry[] = [
    { key: '/contenido/unidades', label: 'Unidades', onClick: () => navigate('/contenido/unidades') },
    { key: '/contenido/etiquetas', label: 'Etiquetas', onClick: () => navigate('/contenido/etiquetas') },
  ];

  const devicesSidebarItems: SidebarEntry[] = [
    { key: '/contenido/dispositivos', label: 'Dispositivos', onClick: () => navigate('/contenido/dispositivos') },
  ];

  const zonesSidebarItems: SidebarEntry[] = [
    { key: '/contenido/zonas', label: 'Zonas', onClick: () => navigate('/contenido/zonas') },
    { key: '/contenido/zonas-etiquetas', label: 'Etiquetas', onClick: () => navigate('/contenido/zonas-etiquetas') },
  ];

  const importSidebarItems: SidebarEntry[] = [
    { key: '/contenido/importar', label: 'Importar datos', onClick: () => navigate('/contenido/importar') },
  ];

  const isImportSection = location.pathname.includes('/contenido/importar');
  const isUnitsSection = !isImportSection && (location.pathname.includes('/contenido/unidades') || (location.pathname.includes('/contenido/etiquetas') && !location.pathname.includes('/contenido/zonas-etiquetas')));
  const isDevicesSection = !isImportSection && location.pathname.includes('/contenido/dispositivos');
  const isZonesSection = !isImportSection && (location.pathname.includes('/contenido/zonas') || location.pathname.includes('/contenido/zonas-etiquetas'));

  const listSidebarItems = isImportSection
    ? importSidebarItems
    : isZonesSection 
      ? zonesSidebarItems 
      : isDevicesSection 
        ? devicesSidebarItems 
        : unitsSidebarItems;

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

  const isZoneDetail = pathParts.length === 3 && 
                       pathParts[0] === 'contenido' && 
                       pathParts[1] === 'zonas' &&
                       !['nueva'].includes(pathParts[2]) &&
                       !location.pathname.endsWith('/editar');

  const isNotificationsSection = location.pathname.startsWith('/notificaciones');

  const isFullWidthPage = location.pathname.includes('/new') || 
                          location.pathname.includes('/nueva') ||
                          location.pathname.endsWith('/edit') ||
                          location.pathname.endsWith('/editar') ||
                          isNotificationsSection;

  const deviceDetailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'Información general', onClick: () => scrollToSection('section-info') },
    { key: 'unit', label: 'Unidad', onClick: () => scrollToSection('section-unit') },
    { key: 'notes', label: 'Notas', onClick: () => scrollToSection('section-notes') },
    { key: 'attachments', label: 'Archivos adjuntos', onClick: () => scrollToSection('section-attachments') },
  ];

  const zoneDetailSidebarItems: SidebarEntry[] = [
    { key: 'info', label: 'Información general', onClick: () => scrollToSection('section-info') },
  ];

  const currentSidebarItems = isZoneDetail
    ? zoneDetailSidebarItems
    : isDeviceDetail 
      ? deviceDetailSidebarItems 
      : isUnitDetail 
        ? detailSidebarItems 
        : listSidebarItems;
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

  const defaultKey = isZonesSection 
    ? '/contenido/zonas' 
    : isDevicesSection 
      ? '/contenido/dispositivos' 
      : '/contenido/unidades';
  const activeKey = (isDeviceDetail || isUnitDetail || isZoneDetail)
    ? 'info' 
    : (allItems.find(item => 
        location.pathname === item.key || 
        location.pathname.startsWith(item.key + '/')
      )?.key || defaultKey);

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
      <div style={{ position: 'fixed', left: 16, bottom: 16, zIndex: 1000, display: 'flex', gap: 8 }}>
        <Button
          type="primary"
          icon={<ReloadOutlined />}
          loading={resetLoading}
          onClick={handleResetPrototype}
          data-testid="button-reset-prototype"
          style={{
            backgroundColor: '#1F1F1F',
            borderColor: '#1F1F1F',
            borderRadius: 8,
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          }}
        >
          Resetear prototipo
        </Button>
        <Button
          type="primary"
          icon={<BellOutlined />}
          loading={demoLoading}
          onClick={handleCreateDemoNotification}
          data-testid="button-new-notification"
          style={{
            backgroundColor: '#1F1F1F',
            borderColor: '#1F1F1F',
            borderRadius: 8,
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          }}
        >
          Nueva notificación
        </Button>
      </div>
    </Layout>
  );
};

export default ContentModuleLayout;
