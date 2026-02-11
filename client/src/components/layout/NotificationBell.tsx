import React, { useState, useEffect, useCallback } from 'react';
import { Button, Badge, Popover, List, Empty, Typography } from 'antd';
import { BellOutlined, CheckOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';

const { Text } = Typography;

const SEVERITY_COLORS: Record<string, string> = {
  'Alta': '#ff4d4f',
  'Media': '#faad14',
  'Baja': '#1890ff',
  'Informativo': '#52c41a',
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
    navigate(`/notificaciones/${item.notification.id}`);
  }, [notifUserId, markRead, fetchUnreadCount, navigate]);

  return (
    <Popover
      open={popoverOpen}
      onOpenChange={setPopoverOpen}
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
            <List
              dataSource={notifications.slice(0, 5)}
              renderItem={(item) => (
                <List.Item
                  style={{ cursor: 'pointer', padding: '8px 4px' }}
                  onClick={() => handleNotificationClick(item)}
                  data-testid={`notification-item-${item.notification.id}`}
                >
                  <div style={{ display: 'flex', gap: 10, width: '100%', alignItems: 'flex-start' }}>
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: SEVERITY_COLORS[item.notification.severity] || '#d9d9d9',
                        marginTop: 6,
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Text
                        strong={!item.readAt}
                        style={{ display: 'block', fontSize: 13 }}
                        ellipsis
                      >
                        {item.notification.title}
                      </Text>
                      <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                        {item.notification.body && item.notification.body.length > 60
                          ? `${item.notification.body.substring(0, 60)}...`
                          : item.notification.body}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 11 }}>
                        {formatRelativeTime(item.notification.createdAt)}
                      </Text>
                    </div>
                  </div>
                </List.Item>
              )}
            />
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
