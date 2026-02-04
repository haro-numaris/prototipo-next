import React, { useState } from 'react';
import { Layout, Menu, Avatar, Button, Dropdown, theme, Badge, Modal, Space, Tag, Typography } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  UserOutlined, 
  QuestionCircleOutlined, 
  SettingOutlined,
  BellOutlined,
  CustomerServiceOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  StopOutlined,
  PlusOutlined
} from '@ant-design/icons';
import logoImage from '@assets/image_1767136106168.png';
import { useSupportSessionsStore } from '../../lib/supportSessionsStore';

const { Header } = Layout;
const { Text } = Typography;

interface TopNavigationProps {
  bannerHeight?: number;
}

const TopNavigation: React.FC<TopNavigationProps> = ({ bannerHeight = 0 }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    token: { colorBgContainer },
  } = theme.useToken();
  
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const sessions = useSupportSessionsStore((state) => state.sessions);
  // Find the most relevant active ticket (open or waiting)
  const activeSession = sessions.find(s => s.status === 'open' || s.status === 'waiting');
  const { updateSession, addLog } = useSupportSessionsStore();

  // Top Menu Items (Text only, no icons as per image)
  const allTopMenuItems = [
    { key: 'monitoring', label: 'Monitoreo' },
    { key: 'units', label: 'Unidades', onClick: () => navigate('/contenido/unidades') },
    { key: 'devices', label: 'Dispositivos', onClick: () => navigate('/contenido/dispositivos') },
    { key: 'zones', label: 'Zonas', onClick: () => navigate('/contenido/zonas') },
    { key: 'events', label: 'Eventos' },
    { key: 'reports', label: 'Reportes' },
    { key: 'users', label: 'Usuarios', onClick: () => navigate('/usuarios') },
  ];

  // Logic to show only first 5 items, rest in "Menú" dropdown
  const visibleItems = allTopMenuItems.slice(0, 5);
  const overflowItems = allTopMenuItems.slice(5);

  const topMenuItems = [
    ...visibleItems,
    ...(overflowItems.length > 0 ? [{
      key: 'more-menu',
      label: 'Menú',
      children: overflowItems
    }] : [])
  ];

  // Determine selected top key based on path
  const currentPath = location.pathname;
  let selectedTopKey = '';
  // Don't select any menu item when in /usuarios or /config - show settings icon as active instead
  if (currentPath.includes('/usuarios') || currentPath.includes('/config')) {
    selectedTopKey = ''; // Keep empty so settings icon is highlighted instead
  } else if (currentPath.includes('/contenido/zonas') || currentPath.includes('/contenido/zonas-etiquetas')) {
    selectedTopKey = 'zones';
  } else if (currentPath.includes('/contenido/dispositivos')) {
    selectedTopKey = 'devices';
  } else if (currentPath.includes('/contenido/unidades') || currentPath.includes('/contenido/etiquetas') || currentPath.includes('/contenido')) {
    selectedTopKey = 'units';
  } else if (currentPath.includes('/reportes')) {
    selectedTopKey = 'reports';
  }

  return (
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
            selectedKeys={selectedTopKey ? [selectedTopKey] : []}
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
          <Dropdown
            menu={{
              items: [
                {
                  key: 'support',
                  label: 'Solicitar soporte',
                  icon: <CustomerServiceOutlined />,
                  onClick: () => navigate('/usuarios/soporte/nueva')
                },
                { type: 'divider' },
                { key: 'docs', label: 'Documentación' },
                { key: 'contact', label: 'Contactar ventas' },
              ]
            }}
            trigger={['click']}
          >
            <Button type="text" icon={<QuestionCircleOutlined style={{ fontSize: 18, color: '#595959' }} />} />
          </Dropdown>
          <Button 
            type="text" 
            icon={<SettingOutlined style={{ fontSize: 18, color: currentPath.includes('/usuarios') ? '#1867FF' : '#595959' }} />} 
            onClick={() => navigate('/usuarios')}
            data-testid="button-settings"
          />
          <Button type="text" icon={<BellOutlined style={{ fontSize: 18, color: '#595959' }} />} />
          <div style={{ marginLeft: 8 }}>
            <Avatar 
              icon={<UserOutlined />} 
              style={{ 
                cursor: 'pointer', 
                backgroundColor: '#d9d9d9',
                color: '#fff' 
              }} 
            />
          </div>
        </div>

        <Modal
          title={<Space><CustomerServiceOutlined /> Soporte</Space>}
          open={isSupportModalOpen}
          onCancel={() => setIsSupportModalOpen(false)}
          footer={null}
          width={450}
        >
          {activeSession ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ padding: 16, background: '#fafafa', borderRadius: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text strong>Ticket {activeSession.sessionCode}</Text>
                  <Tag color={activeSession.status === 'open' ? 'blue' : 'orange'}>
                    {activeSession.status === 'open' ? 'Abierto' : 'En espera'}
                  </Tag>
                </div>
                <Text strong style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>{activeSession.subject}</Text>
                <Text type="secondary" style={{ display: 'block', fontSize: 13 }}>{activeSession.category}</Text>
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ClockCircleOutlined style={{ color: '#8c8c8c' }} />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Última actividad: {new Date(activeSession.lastActivityAt).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })} {new Date(activeSession.lastActivityAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </div>
              </div>
              
              <Space style={{ justifyContent: 'flex-end' }}>
                <Button 
                  icon={<EyeOutlined />}
                  onClick={() => {
                    setIsSupportModalOpen(false);
                    navigate(`/usuarios/soporte/${activeSession.id}`);
                  }}
                >
                  Ver ticket
                </Button>
                <Button 
                  danger 
                  icon={<StopOutlined />}
                  onClick={() => {
                    updateSession(activeSession.id, { status: 'closed', endedAt: new Date().toISOString() });
                    addLog(activeSession.id, { type: 'ended', message: 'Ticket cerrado por el administrador' });
                    setIsSupportModalOpen(false);
                  }}
                >
                  Cerrar
                </Button>
              </Space>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <CustomerServiceOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
              <Text style={{ display: 'block', marginBottom: 16 }}>No hay tickets abiertos</Text>
              <Button 
                type="primary" 
                icon={<PlusOutlined />}
                onClick={() => {
                  setIsSupportModalOpen(false);
                  navigate('/usuarios/soporte/nueva');
                }}
              >
                Crear nuevo ticket
              </Button>
            </div>
          )}
        </Modal>
      </Header>
  );
};

export default TopNavigation;
