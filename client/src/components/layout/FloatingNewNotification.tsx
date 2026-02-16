import React, { useState } from 'react';
import { Button, message } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { useAuth } from '../../lib/authContext';
import { useNotificationsStore } from '../../lib/notificationsStore';

const FloatingNewNotification: React.FC = () => {
  const { currentUser } = useAuth();
  const { fetchNotifications, fetchUnreadCount } = useNotificationsStore();
  const [demoLoading, setDemoLoading] = useState(false);

  const handleCreateDemoNotification = async () => {
    const userId = currentUser?.dbUserId;
    if (!userId) return;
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
    } catch {
      message.error('Error al crear notificación');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', left: 16, bottom: 16, zIndex: 1000, display: 'flex', gap: 8 }}>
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
  );
};

export default FloatingNewNotification;
