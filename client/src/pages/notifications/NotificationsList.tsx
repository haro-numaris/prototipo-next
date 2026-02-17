import React, { useEffect, useState } from 'react';
import { Typography, Button, Switch, Spin, Dropdown, Select } from 'antd';
import { CheckOutlined, WarningOutlined, InboxOutlined, EllipsisOutlined, EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';
import { getNotificationTargetRoute } from '../../lib/notificationRouting';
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
  const { currentUser } = useAuth();
  const { notifications, isLoading, fetchNotifications, markAllRead, markRead, markUnread, markArchived } = useNotificationsStore();
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [period, setPeriod] = useState(7);
  const pageSize = 50;
  const notifUserId = currentUser?.dbUserId;

  useEffect(() => {
    if (notifUserId) {
      fetchNotifications(notifUserId);
    }
  }, [notifUserId]);

  const now = new Date();
  const periodCutoff = new Date(now.getTime() - period * 24 * 60 * 60 * 1000);
  const recentNotifications = notifications.filter((item) => {
    const createdDate = new Date(item.notification.createdAt);
    return createdDate >= periodCutoff;
  });

  const filteredNotifications = recentNotifications.filter((item) => {
    if (item.archivedAt !== null) return false;
    if (showUnreadOnly) return item.readAt === null;
    return true;
  });

  const paginatedNotifications = filteredNotifications.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const unreadCount = recentNotifications.filter((n) => n.readAt === null && n.archivedAt === null).length;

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

  const handleMarkAllRead = () => {
    if (notifUserId) markAllRead(notifUserId);
  };

  return (
    <div className="module-page" data-testid="page-notifications" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title="Mis notificaciones"
          extraAction={
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Switch
                  size="small"
                  checked={showUnreadOnly}
                  onChange={(checked) => { setShowUnreadOnly(checked); setCurrentPage(1); }}
                  data-testid="switch-unread-only"
                />
                <Text style={{ fontSize: 13, color: '#344054', whiteSpace: 'nowrap' }}>No leídas</Text>
              </div>
              <Button
                icon={<CheckOutlined />}
                onClick={handleMarkAllRead}
                data-testid="button-mark-all-read"
                disabled={unreadCount === 0}
              >
                Marcar todo leído
              </Button>
              <Select
                data-testid="select-period"
                value={period}
                onChange={(val) => { setPeriod(val); setCurrentPage(1); }}
                style={{ width: 180 }}
                options={[
                  { value: 1, label: 'Últimas 24 horas' },
                  { value: 7, label: 'Últimos 7 días' },
                  { value: 30, label: 'Últimos 30 días' },
                  { value: 90, label: 'Últimos 90 días' },
                ]}
              />
            </div>
          }
        />
      </div>

      <div style={{ padding: '0 24px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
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
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'auto' }}>
                {paginatedNotifications.map((record, idx) => {
                  const notif = record.notification;
                  const isUnread = record.readAt === null;
                  const sev = severityConfig[notif.severity?.toLowerCase()] || { label: notif.severity, color: '#8c8c8c', bg: '#fafafa', icon: false };
                  const unitName = notif.metadata?.unitName;

                  const menuItems = [
                    {
                      key: 'read',
                      label: isUnread ? 'Marcar como leída' : 'Marcar como no leída',
                      icon: isUnread ? <EyeOutlined /> : <EyeInvisibleOutlined />,
                    },
                  ];

                  return (
                    <div
                      key={record.id}
                      className="notif-list-row"
                      data-testid={`notification-item-${record.id}`}
                      onClick={() => navigate(getNotificationTargetRoute(notif))}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 12,
                        padding: '14px 20px',
                        borderBottom: idx < paginatedNotifications.length - 1 ? '1px solid #F2F4F7' : 'none',
                        background: isUnread ? '#F8FAFF' : '#fff',
                        transition: 'background 0.15s',
                        cursor: 'pointer',
                        borderRadius: 0,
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
                            lineHeight: 1.5,
                          }}
                        >
                          {unitName && <span style={{ fontWeight: 600, color: '#344054' }}>{unitName}: </span>}
                          {(() => {
                            const reportName = notif.metadata?.recordLabel;
                            if (reportName && notif.body?.includes(reportName)) {
                              const parts = notif.body.split(reportName);
                              return <>{parts[0]}<span style={{ fontWeight: 600, color: '#344054' }}>{reportName}</span>{parts.slice(1).join(reportName)}</>;
                            }
                            return notif.body;
                          })()}
                        </Text>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, paddingTop: 2 }}>
                        <Text style={{ color: '#98A2B3', fontSize: 12, whiteSpace: 'nowrap' }} data-testid={`text-date-${record.id}`}>
                          {formatDate(notif.lastSeenAt)}
                        </Text>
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
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ModulePanel>
        </div>

        <div style={{ paddingTop: 8, paddingBottom: 16, flexShrink: 0 }}>
          <TablePagination
            current={currentPage}
            pageSize={pageSize}
            total={filteredNotifications.length}
            onChange={(page: number) => setCurrentPage(page)}
            itemName="Notificaciones"
          />
        </div>
      </div>
    </div>
  );
};

export default NotificationsList;
