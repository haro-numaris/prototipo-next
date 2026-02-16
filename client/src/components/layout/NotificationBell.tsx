import React, { useState, useEffect, useCallback } from 'react';
import { Button, Badge, Popover, Empty, Typography } from 'antd';
import { BellOutlined, CheckOutlined, WarningOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';
import { getNotificationTargetRoute } from '../../lib/notificationRouting';

const { Text } = Typography;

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

const NotificationBell: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { notifications, unreadCount, fetchNotifications, fetchUnreadCount, markRead, markAllRead } = useNotificationsStore();
  const [popoverOpen, setPopoverOpen] = useState(false);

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
    setPopoverOpen(false);
    const targetRoute = getNotificationTargetRoute(item.notification);
    navigate(targetRoute);
  }, [notifUserId, markRead, fetchUnreadCount, navigate]);

  return (
    <Popover
      open={popoverOpen}
      onOpenChange={setPopoverOpen}
      trigger="click"
      placement="bottomRight"
      content={
        <div style={{ width: 360, padding: '0 12px' }}>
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
                return (
                  <div
                    key={item.id}
                    className="notif-popover-row"
                    data-testid={`notification-item-${notif.id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                      padding: '10px 8px',
                      borderBottom: idx < 4 ? '1px solid #F2F4F7' : 'none',
                      background: isUnread ? '#F8FAFF' : '#fff',
                      borderRadius: 8,
                      cursor: 'pointer',
                    }}
                    onClick={() => handleNotificationClick(item)}
                  >
                    <div style={{ paddingTop: 6, flexShrink: 0 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: isUnread ? '#1867FF' : 'transparent' }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 2 }}>
                        <Text strong style={{ color: '#1D2939', fontSize: 13, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{notif.title}</Text>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, padding: '0px 6px', borderRadius: 20, background: sev.bg, color: sev.color, fontSize: 10, fontWeight: 500, flexShrink: 0 }}>
                          {sev.icon && <WarningOutlined style={{ fontSize: 8 }} />}
                          {sev.label}
                        </span>
                      </div>
                      <Text style={{ color: '#667085', fontSize: 12, display: 'block', marginBottom: 4, lineHeight: 1.4 }}>
                        {unitName && <span style={{ fontWeight: 600, color: '#344054' }}>{unitName}: </span>}
                        {(() => {
                          const reportName = notif.metadata?.recordLabel;
                          const bodyText = notif.body && notif.body.length > 70 ? `${notif.body.substring(0, 70)}...` : notif.body;
                          if (reportName && bodyText?.includes(reportName)) {
                            const parts = bodyText.split(reportName);
                            return <>{parts[0]}<span style={{ fontWeight: 600, color: '#344054' }}>{reportName}</span>{parts.slice(1).join(reportName)}</>;
                          }
                          return bodyText;
                        })()}
                      </Text>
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
                setPopoverOpen(false);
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
  );
};

export default NotificationBell;
