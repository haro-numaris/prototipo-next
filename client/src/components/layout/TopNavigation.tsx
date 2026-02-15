import React, { useState, useEffect, useCallback } from 'react';
import { Layout, Menu, Avatar, Button, Dropdown, theme, Badge, Modal, Space, Tag, Typography, Popover, List, Empty, Tooltip } from 'antd';
import { WarningOutlined } from '@ant-design/icons';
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
  PlusOutlined,
  CheckOutlined
} from '@ant-design/icons';
import logoImage from '@assets/image_1767136106168.png';
import { useSupportSessionsStore } from '../../lib/supportSessionsStore';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';

const { Header } = Layout;
const { Text } = Typography;

interface TopNavigationProps {
  bannerHeight?: number;
}

const SEVERITY_COLORS: Record<string, string> = {
  'Alta': '#ff4d4f',
  'Media': '#faad14',
  'Baja': '#1890ff',
  'Informativo': '#52c41a',
};

const severityConfig: Record<string, { label: string; color: string; bg: string; icon: boolean }> = {
  alta: { label: 'Alta', color: '#ff4d4f', bg: '#fff1f0', icon: true },
  media: { label: 'Media', color: '#faad14', bg: '#fff7e6', icon: true },
  baja: { label: 'Baja', color: '#1890ff', bg: '#e6f7ff', icon: true },
  informativo: { label: 'Informativo', color: '#1890ff', bg: '#e6f7ff', icon: false },
};

const formatRelativeTime = (dateStr: string): string => {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'ahora';
  if (diffMin < 60) return `hace ${diffMin} min`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `hace ${diffHr} hr`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `hace ${diffDays} día${diffDays > 1 ? 's' : ''}`;
  return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
};

const TopNavigation: React.FC<TopNavigationProps> = ({ bannerHeight = 0 }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    token: { colorBgContainer },
  } = theme.useToken();
  
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const sessions = useSupportSessionsStore((state) => state.sessions);
  const activeSession = sessions.find(s => s.status === 'open' || s.status === 'waiting');
  const { updateSession, addLog } = useSupportSessionsStore();

  const { currentUser } = useAuth();
  const { notifications, unreadCount, fetchNotifications, fetchUnreadCount, markRead, markAllRead } = useNotificationsStore();
  const [notifPopoverOpen, setNotifPopoverOpen] = useState(false);

  const notifUserId = currentUser?.dbUserId;

  useEffect(() => {
    if (notifUserId) {
      fetchNotifications(notifUserId);
      fetchUnreadCount(notifUserId);
    }
  }, [notifUserId]);

  useEffect(() => {
    if (!notifUserId) return;
    const interval = setInterval(() => {
      fetchUnreadCount(notifUserId);
    }, 30000);
    return () => clearInterval(interval);
  }, [notifUserId]);

  const handleMarkAllRead = useCallback(async () => {
    if (!notifUserId) return;
    await markAllRead(notifUserId);
    await fetchUnreadCount(notifUserId);
  }, [notifUserId, markAllRead, fetchUnreadCount]);

  const handleNotificationClick = useCallback(async (item: any) => {
    if (!item.readAt && notifUserId) {
      await markRead(item.notificationId, notifUserId);
      await fetchUnreadCount(notifUserId);
    }
    setNotifPopoverOpen(false);
    navigate(`/notificaciones/${item.notification.id}`);
  }, [notifUserId, markRead, fetchUnreadCount, navigate]);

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
      label: 'Menú',
      children: overflowItems
    }] : [])
  ];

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
  } else if (currentPath.includes('/contenido/importar')) {
    selectedTopKey = 'import';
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
            onClick={() => navigate('/config/notificaciones')}
            data-testid="button-settings"
          />
          <Popover
            open={notifPopoverOpen}
            onOpenChange={setNotifPopoverOpen}
            trigger="click"
            placement="bottomRight"
            content={
              <div style={{ width: 360 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0 12px' }}>
                  <Text strong style={{ fontSize: 16 }}>Notificaciones</Text>
                  <Button
                    type="link"
                    size="small"
                    icon={<CheckOutlined />}
                    onClick={handleMarkAllRead}
                    data-testid="button-mark-all-read"
                  >
                    Marcar todo leído
                  </Button>
                </div>
                {notifications.length === 0 ? (
                  <Empty description="Sin notificaciones" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {notifications.slice(0, 5).map((item, idx) => {
                      const notif = item.notification;
                      const isUnread = item.readAt === null;
                      const sev = severityConfig[notif.severity?.toLowerCase()] || { label: notif.severity, color: '#8c8c8c', bg: '#fafafa', icon: false };
                      const unitName = notif.metadata?.unitName;
                      const eventType = notif.metadata?.eventType || notif.subtype;
                      const ruleName = notif.metadata?.ruleName;
                      return (
                        <div
                          key={item.id}
                          data-testid={`notification-item-${notif.id}`}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 10,
                            padding: '10px 4px',
                            borderBottom: idx < 4 ? '1px solid #F2F4F7' : 'none',
                            background: isUnread ? '#F8FAFF' : '#fff',
                            cursor: 'pointer',
                          }}
                          onClick={() => handleNotificationClick(item)}
                        >
                          <div style={{ paddingTop: 6, flexShrink: 0 }}>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: isUnread ? '#1867FF' : 'transparent' }} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                              <Text style={{ fontWeight: isUnread ? 600 : 500, color: '#1D2939', fontSize: 13 }}>{notif.title}</Text>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, padding: '0px 6px', borderRadius: 20, background: sev.bg, color: sev.color, fontSize: 10, fontWeight: 500, flexShrink: 0 }}>
                                {sev.icon && <WarningOutlined style={{ fontSize: 8 }} />}
                                {sev.label}
                              </span>
                            </div>
                            <Text style={{ color: '#667085', fontSize: 12, display: 'block', marginBottom: 4, lineHeight: 1.4 }}>
                              {unitName && <span style={{ fontWeight: 600, color: '#344054' }}>{unitName}: </span>}
                              {notif.body && notif.body.length > 70 ? `${notif.body.substring(0, 70)}...` : notif.body}
                            </Text>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                              {unitName && (
                                <Tag
                                  style={{ borderRadius: 4, fontSize: 11, cursor: 'pointer', color: '#1867FF', borderColor: '#bdd4ff', background: '#f0f5ff', margin: 0, padding: '0 4px', lineHeight: '18px' }}
                                  onClick={e => { e.stopPropagation(); const unitId = notif.metadata?.unitId; if (unitId) { setNotifPopoverOpen(false); navigate(`/contenido/unidades/${unitId}`); } }}
                                >
                                  Unidad: {unitName}
                                </Tag>
                              )}
                              {eventType && (
                                <Tag style={{ borderRadius: 4, fontSize: 11, color: '#344054', borderColor: '#E4E7EC', background: '#F9FAFB', margin: 0, padding: '0 4px', lineHeight: '18px' }}>
                                  Evento: {eventType}
                                </Tag>
                              )}
                              {ruleName && (
                                <Tag
                                  style={{ borderRadius: 4, fontSize: 11, color: '#7c3aed', borderColor: '#e9d5ff', background: '#f5f3ff', margin: 0, padding: '0 4px', lineHeight: '18px', cursor: 'pointer' }}
                                  onClick={e => { e.stopPropagation(); const ruleId = notif.metadata?.ruleId; if (ruleId) { setNotifPopoverOpen(false); navigate(`/reglas/${ruleId}`); } }}
                                >
                                  Regla: {ruleName}
                                </Tag>
                              )}
                            </div>
                            <Text style={{ color: '#98A2B3', fontSize: 11, marginTop: 2, display: 'block' }}>{formatRelativeTime(notif.createdAt)}</Text>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div style={{ textAlign: 'center', borderTop: '1px solid #f0f0f0', paddingTop: 8, marginTop: 4 }}>
                  <Button
                    type="link"
                    onClick={() => {
                      setNotifPopoverOpen(false);
                      navigate('/notificaciones');
                    }}
                    data-testid="link-view-all-notifications"
                  >
                    Ver todas las notificaciones
                  </Button>
                </div>
              </div>
            }
          >
            <Badge count={unreadCount} overflowCount={9} size="small" offset={[-4, 4]} showZero={false} className="notif-badge-white">
              <Button
                type="text"
                icon={<BellOutlined style={{ fontSize: 18, color: '#595959' }} />}
                data-testid="button-notifications"
              />
            </Badge>
          </Popover>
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
