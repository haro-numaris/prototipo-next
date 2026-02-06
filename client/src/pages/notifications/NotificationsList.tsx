import React, { useEffect, useState } from 'react';
import { Typography, Table, Tag, Button, Space, Tabs, Badge, Empty, Input, Tooltip } from 'antd';
import { SearchOutlined, CheckOutlined, DeleteOutlined, ReloadOutlined, InboxOutlined, BellOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';

const { Title, Text } = Typography;

const severityConfig: Record<string, { label: string; color: string }> = {
  alta: { label: 'Alta', color: 'red' },
  media: { label: 'Media', color: 'orange' },
  baja: { label: 'Baja', color: 'blue' },
  informativo: { label: 'Informativo', color: 'green' },
};

const typeLabels: Record<string, string> = {
  operativa: 'Operativa',
  comunicacion: 'Comunicación',
  sistema: 'Sistema',
};

const NotificationsList: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { notifications, isLoading, fetchNotifications, markRead, markUnread, markArchived, markAllRead } = useNotificationsStore();
  const [activeTab, setActiveTab] = useState('todas');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (currentUser?.id) {
      fetchNotifications(currentUser.id);
    }
  }, [currentUser?.id]);

  const filteredNotifications = notifications.filter((item) => {
    let tabMatch = false;
    if (activeTab === 'todas') {
      tabMatch = item.archivedAt === null;
    } else if (activeTab === 'no_leidas') {
      tabMatch = item.readAt === null && item.archivedAt === null;
    } else if (activeTab === 'archivadas') {
      tabMatch = item.archivedAt !== null;
    }

    if (!tabMatch) return false;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        item.notification.title.toLowerCase().includes(term) ||
        item.notification.body.toLowerCase().includes(term)
      );
    }

    return true;
  });

  const unreadCount = notifications.filter((n) => n.readAt === null && n.archivedAt === null).length;

  const columns = [
    {
      title: 'Estado',
      key: 'estado',
      width: 70,
      render: (_: any, record: any) => (
        <div
          data-testid={`status-dot-${record.id}`}
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: record.readAt === null ? '#1677ff' : '#d9d9d9',
            margin: '0 auto',
          }}
        />
      ),
    },
    {
      title: 'Severidad',
      key: 'severidad',
      width: 120,
      render: (_: any, record: any) => {
        const sev = severityConfig[record.notification.severity?.toLowerCase()] || { label: record.notification.severity, color: 'default' };
        return (
          <Tag data-testid={`tag-severity-${record.id}`} color={sev.color}>
            {sev.label}
          </Tag>
        );
      },
    },
    {
      title: 'Tipo',
      key: 'tipo',
      width: 130,
      render: (_: any, record: any) => {
        const label = typeLabels[record.notification.type?.toLowerCase()] || record.notification.type;
        return (
          <Tag data-testid={`tag-type-${record.id}`}>
            {label}
          </Tag>
        );
      },
    },
    {
      title: 'Título',
      key: 'titulo',
      ellipsis: true,
      render: (_: any, record: any) => (
        <Text
          data-testid={`text-title-${record.id}`}
          strong={record.readAt === null}
          ellipsis
        >
          {record.notification.title}
        </Text>
      ),
    },
    {
      title: 'Fecha',
      key: 'fecha',
      width: 140,
      render: (_: any, record: any) => (
        <Text data-testid={`text-date-${record.id}`} type="secondary">
          {new Date(record.notification.lastSeenAt).toLocaleDateString('es-MX')}
        </Text>
      ),
    },
    {
      title: 'Acciones',
      key: 'acciones',
      width: 200,
      render: (_: any, record: any) => (
        <Space>
          {record.readAt === null ? (
            <Tooltip title="Marcar como leído">
              <Button
                data-testid={`button-read-${record.id}`}
                size="small"
                icon={<CheckOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  if (currentUser?.id) markRead(record.notificationId, currentUser.id);
                }}
              >
                Leer
              </Button>
            </Tooltip>
          ) : (
            <Tooltip title="Marcar como no leído">
              <Button
                data-testid={`button-unread-${record.id}`}
                size="small"
                icon={<BellOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  if (currentUser?.id) markUnread(record.notificationId, currentUser.id);
                }}
              >
                No leído
              </Button>
            </Tooltip>
          )}
          <Tooltip title="Archivar">
            <Button
              data-testid={`button-archive-${record.id}`}
              size="small"
              icon={<DeleteOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                if (currentUser?.id) markArchived(record.notificationId, currentUser.id);
              }}
            >
              Archivar
            </Button>
          </Tooltip>
        </Space>
      ),
    },
  ];

  const tabItems = [
    {
      key: 'todas',
      label: 'Todas',
    },
    {
      key: 'no_leidas',
      label: (
        <span>
          No leídas <Badge count={unreadCount} size="small" style={{ marginLeft: 4 }} />
        </span>
      ),
    },
    {
      key: 'archivadas',
      label: 'Archivadas',
    },
  ];

  return (
    <div data-testid="page-notifications" style={{ padding: 24, overflow: 'auto', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <Title level={4} style={{ marginBottom: 4 }}>Notificaciones</Title>
          <Text type="secondary">Centro de notificaciones del sistema</Text>
        </div>
        <Space>
          <Button
            data-testid="button-mark-all-read"
            icon={<CheckOutlined />}
            onClick={() => currentUser?.id && markAllRead(currentUser.id)}
          >
            Marcar todo leído
          </Button>
          <Button
            data-testid="button-refresh"
            icon={<ReloadOutlined />}
            onClick={() => currentUser?.id && fetchNotifications(currentUser.id)}
          >
            Actualizar
          </Button>
        </Space>
      </div>

      <Tabs
        data-testid="tabs-notifications"
        activeKey={activeTab}
        onChange={setActiveTab}
        items={tabItems}
        style={{ marginBottom: 16 }}
      />

      <Input
        data-testid="input-search"
        placeholder="Buscar por título o contenido..."
        prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        allowClear
        style={{ width: 320, marginBottom: 16 }}
      />

      {filteredNotifications.length === 0 && !isLoading ? (
        <Empty
          data-testid="empty-notifications"
          image={<InboxOutlined style={{ fontSize: 48, color: '#d9d9d9' }} />}
          description="No hay notificaciones"
        />
      ) : (
        <Table
          data-testid="table-notifications"
          columns={columns}
          dataSource={filteredNotifications}
          rowKey="id"
          loading={isLoading}
          pagination={{ pageSize: 20 }}
          onRow={(record) => ({
            onClick: () => navigate(`/notificaciones/${record.notification.id}`),
            style: { cursor: 'pointer' },
          })}
        />
      )}
    </div>
  );
};

export default NotificationsList;
