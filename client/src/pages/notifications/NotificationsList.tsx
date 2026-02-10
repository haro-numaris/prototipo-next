import React, { useEffect, useState } from 'react';
import { Typography, Tag, Button, Space, Tabs, Badge, Input, Tooltip, Spin } from 'antd';
import { SearchOutlined, CheckOutlined, DeleteOutlined, ReloadOutlined, InboxOutlined, BellOutlined, WarningOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

const { Text } = Typography;

const severityConfig: Record<string, { label: string; color: string; bg: string; icon: boolean }> = {
  alta: { label: 'Alta', color: '#ff4d4f', bg: '#fff1f0', icon: true },
  media: { label: 'Media', color: '#faad14', bg: '#fff7e6', icon: true },
  baja: { label: 'Baja', color: '#1890ff', bg: '#e6f7ff', icon: true },
  informativo: { label: 'Informativo', color: '#1890ff', bg: '#e6f7ff', icon: false },
};

const typeLabels: Record<string, string> = {
  operativa: 'Operativa',
  comunicacion: 'Comunicación',
  sistema: 'Sistema',
};

const NotificationsList: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  const { notifications, allNotifications, isLoading, fetchNotifications, fetchAllNotifications, markRead, markUnread, markArchived, markAllRead } = useNotificationsStore();
  const [activeTab, setActiveTab] = useState('todas');
  const [searchTerm, setSearchTerm] = useState('');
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

  const paginatedNotifications = filteredNotifications.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const unreadCount = dataSource.filter((n) => n.readAt === null && n.archivedAt === null).length;

  const columns: DefaultTableColumn<any>[] = [
    ...(!isAllView ? [{
      key: 'estado',
      title: '',
      dataIndex: 'readAt',
      width: 40,
      render: (_: any, record: any) => (
        <div
          data-testid={`status-dot-${record.id}`}
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: record.readAt === null ? '#1867FF' : '#d9d9d9',
          }}
        />
      ),
    }] : []),
    {
      key: 'severidad',
      title: 'Severidad',
      dataIndex: 'notification',
      width: 120,
      render: (_: any, record: any) => {
        const sev = severityConfig[record.notification.severity?.toLowerCase()] || { label: record.notification.severity, color: '#8c8c8c', bg: '#fafafa', icon: false };
        return (
          <span
            data-testid={`tag-severity-${record.id}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '2px 10px',
              borderRadius: 20,
              background: sev.bg,
              color: sev.color,
              fontSize: 12,
              fontWeight: 500,
              whiteSpace: 'nowrap',
            }}
          >
            {sev.icon && <WarningOutlined style={{ fontSize: 10 }} />}
            {sev.label}
          </span>
        );
      },
    },
    {
      key: 'tipo',
      title: 'Tipo',
      dataIndex: 'notification',
      width: 120,
      render: (_: any, record: any) => {
        const label = typeLabels[record.notification.type?.toLowerCase()] || record.notification.type;
        return (
          <span data-testid={`tag-type-${record.id}`} style={{ color: '#3F3F3F', fontSize: 13 }}>
            {label}
          </span>
        );
      },
    },
    {
      key: 'titulo',
      title: 'Título',
      dataIndex: 'notification',
      render: (_: any, record: any) => (
        <span
          data-testid={`text-title-${record.id}`}
          style={{
            fontWeight: record.readAt === null ? 600 : 400,
            color: '#1867FF',
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={record.notification.title}
        >
          {record.notification.title}
        </span>
      ),
    },
    {
      key: 'fecha',
      title: 'Fecha',
      dataIndex: 'notification',
      width: 120,
      sortable: true,
      render: (_: any, record: any) => (
        <span data-testid={`text-date-${record.id}`} style={{ color: '#8c8c8c', fontSize: 13 }}>
          {new Date(record.notification.lastSeenAt).toLocaleDateString('es-MX')}
        </span>
      ),
    },
    ...(!isAllView ? [{
      key: 'acciones',
      title: 'Acciones',
      dataIndex: 'id',
      width: 180,
      render: (_: any, record: any) => (
        <Space size={4}>
          {record.readAt === null ? (
            <Tooltip title="Marcar como leído">
              <Button
                data-testid={`button-read-${record.id}`}
                type="text"
                size="small"
                icon={<CheckOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  if (notifUserId) markRead(record.notificationId, notifUserId);
                }}
              >
                Leer
              </Button>
            </Tooltip>
          ) : (
            <Tooltip title="Marcar como no leído">
              <Button
                data-testid={`button-unread-${record.id}`}
                type="text"
                size="small"
                icon={<BellOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  if (notifUserId) markUnread(record.notificationId, notifUserId);
                }}
              >
                No leído
              </Button>
            </Tooltip>
          )}
          <Tooltip title="Archivar">
            <Button
              data-testid={`button-archive-${record.id}`}
              type="text"
              size="small"
              icon={<DeleteOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                if (notifUserId) markArchived(record.notificationId, notifUserId);
              }}
            >
              Archivar
            </Button>
          </Tooltip>
        </Space>
      ),
    }] : []),
  ];

  const tabItems = [
    { key: 'todas', label: 'Todas' },
    {
      key: 'no_leidas',
      label: (
        <span>
          No leídas <Badge count={unreadCount} size="small" style={{ marginLeft: 4 }} />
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
          primaryAction={!isAllView ? {
            label: 'Marcar todo leído',
            onClick: () => notifUserId && markAllRead(notifUserId),
            icon: <CheckOutlined />,
          } : undefined}
        />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <Tabs
            data-testid="tabs-notifications"
            activeKey={activeTab}
            onChange={(key) => { setActiveTab(key); setCurrentPage(1); }}
            items={tabItems}
            style={{ marginBottom: 0 }}
          />
          <Space>
            <Input
              data-testid="input-search"
              placeholder="Buscar..."
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              allowClear
              style={{ width: 240 }}
            />
            <Tooltip title="Actualizar">
              <Button
                data-testid="button-refresh"
                icon={<ReloadOutlined />}
                onClick={() => isAllView ? fetchAllNotifications() : (notifUserId && fetchNotifications(notifUserId))}
              />
            </Tooltip>
          </Space>
        </div>
      </div>

      <div style={{ padding: '0 24px 24px 24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <ModulePanel padding={0}>
          {isLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 48 }}>
              <Spin size="large" />
            </div>
          ) : (
            <DefaultTable
              columns={columns}
              data={paginatedNotifications}
              rowKey="id"
              onRowClick={(record) => navigate(`/notificaciones/${record.notification.id}`)}
              emptyTitle="No hay notificaciones"
              emptyDescription="Las notificaciones aparecerán aquí cuando se generen eventos."
            />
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
