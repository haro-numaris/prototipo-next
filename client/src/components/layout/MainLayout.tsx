import React, { useState } from 'react';
import { Layout, Menu, Avatar, Button, Dropdown, theme, Badge, Alert, Modal, message } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  UserOutlined, 
  QuestionCircleOutlined, 
  SettingOutlined,
  BellOutlined,
  WarningOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import NotificationBell from './NotificationBell';
import logoImage from '@assets/image_1767136106168.png';
import { DevWrap } from '../dev/DevWrap';
import { useABTest } from '../../lib/abTestContext';
import { useAuth } from '../../lib/authContext';
import { useNotificationsStore } from '../../lib/notificationsStore';

const { Header, Sider, Content } = Layout;

const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { flow } = useABTest();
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
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const isVersionFinal = flow === 'C';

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

  const allTopMenuItems = [
    { key: 'monitoring', label: 'Monitoreo' },
    { key: 'units', label: 'Unidades', onClick: () => navigate('/contenido/unidades') },
    { key: 'devices', label: 'Dispositivos', onClick: () => navigate('/contenido/dispositivos') },
    { key: 'zones', label: 'Zonas', onClick: () => navigate('/contenido/zonas') },
    { key: 'events', label: 'Eventos', onClick: () => navigate('/eventos') },
    { key: 'routes', label: 'Rutas' },
    { key: 'reports', label: 'Reportes', onClick: () => navigate('/reportes') },
    { key: 'rules', label: 'Reglas', onClick: () => navigate('/reglas') },
  ];

  const visibleItems = allTopMenuItems.slice(0, 7);
  const overflowItems = allTopMenuItems.slice(7);

  const topMenuItems = [
    ...visibleItems,
    ...(overflowItems.length > 0 ? [{
      key: 'more-menu',
      label: 'Más',
      children: overflowItems
    }] : [])
  ];

  // Sider Menu Items
  const siderMenuItems: any[] = [
    { key: 'general', label: 'General', type: 'group', children: [] },
    { 
      key: 'users-group', 
      label: 'Usuarios y permisos', 
      type: 'group',
      children: [
        { key: '/config/usuarios', label: 'Usuarios' },
        { key: '/config/perfiles', label: 'Perfiles' },
        { key: '/config/roles', label: 'Reglas de acceso', disabled: true },
      ]
    },
    { 
      key: 'notifications-group', 
      label: 'Notificaciones', 
      type: 'group',
      children: [
        { key: '/config/notificaciones', label: 'Preferencias' },
        { key: '/config/plantillas-notificacion', label: 'Plantillas' },
        { key: '/config/reglas-evento', label: 'Reglas de evento' },
      ]
    },
    { key: 'advanced', label: 'Avanzado', type: 'group', children: [] },
  ];

  // Determine selected keys
  // For the header, we want to simulate "Reportes" being active if we follow the image,
  // but logically we are in "Settings" which usually doesn't have a top menu highlight 
  // or it highlights the "Settings" icon.
  // The user said "pixel perfect para este prototipo" referring to the header image.
  // In the image, "Reportes" is blue. I'll mock that for now or just leave it empty if we are in config.
  // Let's set it to 'reports' to match the visual reference exactly if that's what they want,
  // OR we keep it realistic. The image shows "Reportes" active.
  const currentPath = location.pathname;
  let selectedTopKey = '';
  if (currentPath.includes('/usuarios') || currentPath.includes('/config')) {
    selectedTopKey = '';
  } else if (currentPath.startsWith('/eventos')) {
    selectedTopKey = 'events';
  } else if (currentPath.startsWith('/reglas')) {
    selectedTopKey = 'rules';
  } else if (currentPath.includes('/contenido/zonas') || currentPath.includes('/contenido/zonas-etiquetas')) {
    selectedTopKey = 'zones';
  } else if (currentPath.includes('/contenido/dispositivos')) {
    selectedTopKey = 'devices';
  } else if (currentPath.includes('/contenido/unidades') || currentPath.includes('/contenido/etiquetas') || currentPath.includes('/contenido')) {
    selectedTopKey = 'units';
  } else if (currentPath.includes('/reportes')) {
    selectedTopKey = 'reports';
  } else if (currentPath.includes('/notificaciones')) {
    selectedTopKey = '';
  }

  const selectedSiderKey = location.pathname.startsWith('/config/perfiles') 
    ? '/config/perfiles' 
    : location.pathname.startsWith('/config/usuarios')
    ? '/config/usuarios'
    : location.pathname.startsWith('/config/notificaciones')
    ? '/config/notificaciones'
    : location.pathname.startsWith('/config/plantillas')
    ? '/config/plantillas-notificacion'
    : location.pathname.startsWith('/config/reglas-evento')
    ? '/config/reglas-evento'
    : '';

  const bannerHeight = isVersionFinal ? 36 : 0;

  return (
    <>
      {isVersionFinal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 101,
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
        <DevWrap name="MainHeader" id="main.header" file="components/layout/MainLayout.tsx">
        <Header style={{ 
          display: 'flex', 
          alignItems: 'center', 
          background: '#fff', 
          borderBottom: '1px solid #f0f0f0',
          padding: '0 24px',
          height: 64,
          position: 'fixed',
          top: bannerHeight,
          width: '100%',
          zIndex: 100,
          justifyContent: 'space-between'
        }}>
        {/* Left: Logo */}
        <div className="demo-logo" style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
          <img src={logoImage} alt="Numaris Logo" style={{ height: 32 }} />
        </div>
        
        {/* Center/Right: Navigation */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', marginRight: 40 }}>
          <Menu
            mode="horizontal"
            selectedKeys={[selectedTopKey]}
            items={topMenuItems}
            style={{ 
              borderBottom: 'none', 
              lineHeight: '64px', 
              minWidth: 500,
              justifyContent: 'flex-end',
              background: 'transparent'
            }}
            disabledOverflow
          />
        </div>

        {/* Far Right: Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button type="text" icon={<QuestionCircleOutlined style={{ fontSize: 18, color: '#595959' }} />} />
          <Button type="text" icon={<SettingOutlined style={{ fontSize: 18, color: '#595959' }} />} onClick={() => navigate('/config/notificaciones')} />
          <NotificationBell />
          <div style={{ marginLeft: 8 }}>
            <Badge dot offset={[-6, 6]} color="#ff4d4f">
              <Avatar 
                icon={<UserOutlined />} 
                style={{ 
                  cursor: 'pointer', 
                  backgroundColor: '#d9d9d9', // Light grey bg as per image
                  color: '#fff' 
                }} 
              />
            </Badge>
          </div>
        </div>
      </Header>
      </DevWrap>
      
      <Layout style={{ marginTop: 64 }}>
        <DevWrap name="MainSidebar" id="main.sidebar" file="components/layout/MainLayout.tsx">
        <Sider 
          width={250} 
          style={{ 
            background: '#fff',
            borderRight: '1px solid #f0f0f0',
            height: 'calc(100vh - 64px)',
            position: 'fixed',
            left: 0,
            overflowY: 'auto'
          }}
          collapsible={false}
        >
          <div style={{ padding: '24px 24px 12px', fontWeight: 600, fontSize: 16, color: '#333' }}>
            Configuración
          </div>
          <Menu
            mode="inline"
            selectedKeys={[selectedSiderKey]}
            defaultOpenKeys={['users-group', 'notifications-group']}
            style={{ borderRight: 0 }}
            items={siderMenuItems}
            onClick={({ key }) => navigate(key)}
          />
        </Sider>
        </DevWrap>
        
        <Layout style={{ marginLeft: 250, padding: '0' }}>
          <Content
            style={{
              padding: 24,
              margin: 0,
              minHeight: 280,
              background: '#fafafa', // Light grey bg for content area
            }}
          >
            <Outlet />
          </Content>
        </Layout>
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
    </>
  );
};

export default MainLayout;
