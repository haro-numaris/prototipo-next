import React, { useEffect, useState } from 'react';
import { Typography, Tag, Button, Tabs, Badge, Tooltip, Spin, Dropdown } from 'antd';
import { CheckOutlined, ReloadOutlined, WarningOutlined, InboxOutlined, EllipsisOutlined, EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { TablePagination } from '../../components/common/DefaultTable';

const { Text } = Typography;

const severityConfig: Record<string, { label: string; color: string; bg: string; icon: boolean }> = {
  alta: { label: 'Alta', color: '#ff4d4f', bg: '#fff1f0', icon: true },
  media: { label: 'Media', color: '#faad14', bg: '#fff7e6', icon: true },
  baja: { label: 'Baja', color: '#1890ff', bg: '#e6f7ff', icon: true },
  informativo: { label: 'Informativo', color: '#1890ff', bg: '#e6f7ff', icon: false },
};

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Ahora';
  if (diffMins < 60) return `Hace ${diffMins} min`;
  if (diffHours < 24) return `Hace ${diffHours}h`;
  if (diffDays < 7) return `Hace ${diffDays}d`;
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
};

const NotificationsList: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  const { notifications, allNotifications, isLoading, fetchNotifications, fetchAllNotifications, markAllRead, markRead, markUnread, markArchived } = useNotificationsStore();
  const [activeTab, setActiveTab] = useState('todas');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const notifUserId = currentUser?.dbUserId;

  const isAllView = location.pathname === '/notificaciones/todas';
  const pageTitle = isAllView ? 'Todas las notificaciones' : 'Mis notificaciones';
  const dataSource = isAllView ? allNotifications : notifications;

  useEffect(() => {
    if (isAllView) {
      fetchAllNotifications();
    } else if (notifUserId) {
      fetchNotifications(notifUserId);
    }
  }, [notifUserId, isAllView]);

  const filteredNotifications = dataSource.filter((item) => {
    if (activeTab === 'todas') return item.archivedAt === null;
    if (activeTab === 'no_leidas') return item.readAt === null && item.archivedAt === null;
    if (activeTab === 'archivadas') return item.archivedAt !== null;
    return true;
  });

  const paginatedNotifications = filteredNotifications.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const unreadCount = dataSource.filter((n) => n.readAt === null && n.archivedAt === null).length;

  const handleToggleRead = (notifId: string, isCurrentlyUnread: boolean) => {
    if (!notifUserId) return;
    if (isCurrentlyUnread) {
      markRead(notifId, notifUserId);
    } else {
      markUnread(notifId, notifUserId);
    }
  };

  const handleArchive = (notifId: string) => {
    if (notifUserId) markArchived(notifId, notifUserId);
  };

  const tabItems = [
    { key: 'todas', label: 'Todas' },
    {
      key: 'no_leidas',
      label: (
        <span>
          No leídas <Badge count={unreadCount} overflowCount={9} size="small" style={{ marginLeft: 4 }} styles={{ indicator: { color: '#fff' } }} />
        </span>
      ),
    },
    { key: 'archivadas', label: 'Archivadas' },
  ];

  return (
    <div className="module-page" data-testid="page-notifications" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title={pageTitle}
          extraAction={
            <Tooltip title="Actualizar">
              <Button
                data-testid="button-refresh"
                icon={<ReloadOutlined />}
                onClick={() => isAllView ? fetchAllNotifications() : (notifUserId && fetchNotifications(notifUserId))}
              />
            </Tooltip>
          }
        />
      </div>

      <div style={{ padding: '0 24px 24px 24px', flex: 1, overflow: 'auto' }}>
        <Tabs
          data-testid="tabs-notifications"
          activeKey={activeTab}
          onChange={(key) => { setActiveTab(key); setCurrentPage(1); }}
          items={tabItems}
          style={{ marginBottom: 0, marginTop: -8 }}
        />

        <ModulePanel padding={0}>
          {isLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 48 }}>
              <Spin size="large" />
            </div>
          ) : paginatedNotifications.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 48, color: '#667085' }}>
              <InboxOutlined style={{ fontSize: 40, marginBottom: 12 }} />
              <Text style={{ fontSize: 15, fontWeight: 500, color: '#1D2939' }}>No hay notificaciones</Text>
              <Text style={{ fontSize: 13, color: '#667085' }}>Las notificaciones aparecerán aquí cuando se generen eventos.</Text>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {paginatedNotifications.map((record, idx) => {
                const notif = record.notification;
                const isUnread = record.readAt === null;
                const sev = severityConfig[notif.severity?.toLowerCase()] || { label: notif.severity, color: '#8c8c8c', bg: '#fafafa', icon: false };
                const unitName = notif.metadata?.unitName;
                const ruleName = notif.metadata?.ruleName;
                const eventType = notif.metadata?.eventType || notif.subtype;

                const menuItems = [
                  {
                    key: 'read',
                    label: isUnread ? 'Marcar como leída' : 'Marcar como no leída',
                    icon: isUnread ? <EyeOutlined /> : <EyeInvisibleOutlined />,
                  },
                  ...(record.archivedAt === null ? [{
                    key: 'archive',
                    label: 'Archivar',
                    icon: <InboxOutlined />,
                  }] : []),
                ];

                return (
                  <div
                    key={record.id}
                    data-testid={`notification-item-${record.id}`}
                    onClick={() => navigate(`/notificaciones/${notif.id}`)}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                      padding: '14px 20px',
                      borderBottom: idx < paginatedNotifications.length - 1 ? '1px solid #F2F4F7' : 'none',
                      background: isUnread ? '#F8FAFF' : '#fff',
                      transition: 'background 0.15s',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ paddingTop: 6, flexShrink: 0 }}>
                      <div
                        data-testid={`status-dot-${record.id}`}
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: isUnread ? '#1867FF' : 'transparent',
                        }}
                      />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <Text
                          data-testid={`text-title-${record.id}`}
                          style={{
                            fontWeight: isUnread ? 600 : 500,
                            color: '#1D2939',
                            fontSize: 14,
                          }}
                        >
                          {notif.title}
                        </Text>
                        <span
                          data-testid={`tag-severity-${record.id}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 3,
                            padding: '1px 8px',
                            borderRadius: 20,
                            background: sev.bg,
                            color: sev.color,
                            fontSize: 11,
                            fontWeight: 500,
                            flexShrink: 0,
                          }}
                        >
                          {sev.icon && <WarningOutlined style={{ fontSize: 9 }} />}
                          {sev.label}
                        </span>
                      </div>

                      <Text
                        data-testid={`text-body-${record.id}`}
                        style={{
                          color: '#667085',
                          fontSize: 13,
                          display: 'block',
                          marginBottom: 6,
                          lineHeight: 1.5,
                        }}
                      >
                        {unitName && <span style={{ fontWeight: 600, color: '#344054' }}>{unitName}: </span>}
                        {notif.body}
                      </Text>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        {unitName && (
                          <Tag
                            data-testid={`tag-unit-${record.id}`}
                            style={{
                              borderRadius: 4,
                              fontSize: 12,
                              cursor: 'pointer',
                              color: '#1867FF',
                              borderColor: '#bdd4ff',
                              background: '#f0f5ff',
                              margin: 0,
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              const unitId = notif.metadata?.unitId;
                              if (unitId) navigate(`/contenido/unidades/${unitId}`);
                            }}
                          >
                            Unidad: {unitName}
                          </Tag>
                        )}
                        {eventType && (
                          <Tag
                            data-testid={`tag-event-${record.id}`}
                            style={{
                              borderRadius: 4,
                              fontSize: 12,
                              color: '#344054',
                              borderColor: '#E4E7EC',
                              background: '#F9FAFB',
                              margin: 0,
                            }}
                          >
                            Evento: {eventType}
                          </Tag>
                        )}
                        {ruleName && (
                          <Tag
                            data-testid={`tag-rule-${record.id}`}
                            style={{
                              borderRadius: 4,
                              fontSize: 12,
                              color: '#7c3aed',
                              borderColor: '#e9d5ff',
                              background: '#f5f3ff',
                              margin: 0,
                              cursor: 'pointer',
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              const ruleId = notif.metadata?.ruleId;
                              if (ruleId) navigate(`/reglas/${ruleId}`);
                            }}
                          >
                            Regla: {ruleName}
                          </Tag>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, paddingTop: 2 }}>
                      <Text style={{ color: '#98A2B3', fontSize: 12, whiteSpace: 'nowrap' }} data-testid={`text-date-${record.id}`}>
                        {formatDate(notif.lastSeenAt)}
                      </Text>
                      {!isAllView && (
                        <Dropdown
                          menu={{
                            items: menuItems,
                            onClick: ({ key }) => {
                              if (key === 'read') handleToggleRead(notif.id, isUnread);
                              if (key === 'archive') handleArchive(notif.id);
                            },
                          }}
                          trigger={['click']}
                        >
                          <Button
                            type="text"
                            size="small"
                            icon={<EllipsisOutlined style={{ fontSize: 16 }} />}
                            data-testid={`button-actions-${record.id}`}
                            style={{ color: '#98A2B3' }}
                            onClick={(e) => e.stopPropagation()}
                          />
                        </Dropdown>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ModulePanel>

        <TablePagination
          current={currentPage}
          pageSize={pageSize}
          total={filteredNotifications.length}
          onChange={(page: number) => setCurrentPage(page)}
          itemName="Notificaciones"
        />
      </div>
    </div>
  );
};

export default NotificationsList;
