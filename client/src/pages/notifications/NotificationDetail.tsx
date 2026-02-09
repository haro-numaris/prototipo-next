import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography, Descriptions, Tag, Card, Timeline, Button, Space, Breadcrumb, Divider, Spin, Alert, Tooltip,
} from 'antd';
import {
  ArrowLeftOutlined, BellOutlined, CheckOutlined, ClockCircleOutlined, SendOutlined,
  EyeOutlined, LockOutlined, ExportOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useNotificationsStore, hasAccessToContext } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';

const { Title, Text, Paragraph } = Typography;

interface DeliveryAttempt {
  id: string;
  notificationId: string;
  channel: string;
  status: string;
  attempts: number;
  providerResponse: any;
  createdAt: string;
}

interface NotificationDetailData {
  id: string;
  type: string;
  subtype: string;
  severity: string;
  title: string;
  body: string;
  metadata: any;
  context: any;
  fingerprint: string | null;
  count: number;
  firstSeenAt: string;
  lastSeenAt: string;
  createdAt: string;
  deliveryAttempts: DeliveryAttempt[];
}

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

const channelLabels: Record<string, string> = {
  in_app: 'En app',
  email: 'Correo',
  push: 'Push',
  webhook: 'Webhook',
};

const statusColors: Record<string, string> = {
  delivered: 'green',
  sent: 'green',
  failed: 'red',
  queued: 'blue',
};

const moduleRouteMap: Record<string, string> = {
  unidades: '/contenido/unidades',
  dispositivos: '/contenido/dispositivos',
  zonas: '/contenido/zonas',
};

function anonymizeValue(value: string): string {
  if (!value || value.length <= 3) return '***';
  return value.substring(0, 2) + '***' + value.substring(value.length - 1);
}

const NotificationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { markRead } = useNotificationsStore();
  const [notification, setNotification] = useState<NotificationDetailData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchNotification = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/notifications/${id}`, { credentials: 'include' });
        if (response.ok) {
          const data = await response.json();
          setNotification(data);
        }
      } catch (error) {
        console.error('Error fetching notification:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotification();
    if (currentUser?.dbUserId) {
      markRead(id, currentUser.dbUserId);
    }
  }, [id, currentUser?.dbUserId, markRead]);

  const userScopes = useMemo(() => {
    const tags = (currentUser as any)?.tags || [];
    const scope = (currentUser as any)?.visibilityScope || 'full';
    if (scope === 'full' || !tags || tags.length === 0) return [];
    return [{ strategy: 'inclusion', tags }];
  }, [currentUser]);

  const contextAccess = useMemo(() => {
    if (!notification?.context) return true;
    const contextTags = notification.context.tags || notification.metadata?.tags || [];
    if (contextTags.length === 0) return true;
    return hasAccessToContext(userScopes, contextTags);
  }, [notification, userScopes]);

  const contextModule = notification?.context?.module;
  const contextEntityId = notification?.context?.entityId || notification?.metadata?.unitId || notification?.metadata?.deviceId || notification?.metadata?.zoneId;

  const navigateToContext = () => {
    if (!contextAccess || !contextModule || !contextEntityId) return;
    const baseRoute = moduleRouteMap[contextModule];
    if (baseRoute) {
      navigate(`${baseRoute}/${contextEntityId}`);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', padding: 48 }}>
        <Spin size="large" data-testid="loading-spinner" />
      </div>
    );
  }

  if (!notification) {
    return (
      <div style={{ padding: 24 }}>
        <Text>Notificación no encontrada</Text>
        <br />
        <Button
          type="link"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/notificaciones')}
          data-testid="button-back-not-found"
        >
          Volver a Notificaciones
        </Button>
      </div>
    );
  }

  const severity = severityConfig[notification.severity?.toLowerCase()] || severityConfig.informativo;
  const metadataKeys = notification.metadata ? Object.keys(notification.metadata) : [];
  const contextTags: string[] = notification.context?.tags || [];

  const renderMetadataValue = (key: string, value: any) => {
    if (!contextAccess && (key === 'unitName' || key === 'deviceName' || key === 'zoneName' || key === 'entityName')) {
      return <Text type="secondary" italic>{anonymizeValue(String(value))}</Text>;
    }
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  };

  return (
    <div style={{ padding: 24, overflow: 'auto', height: '100%' }}>
      <Breadcrumb
        data-testid="breadcrumb-navigation"
        items={[
          { title: <a onClick={() => navigate('/notificaciones')}>Notificaciones</a> },
          { title: notification.title },
        ]}
        style={{ marginBottom: 16 }}
      />

      <Button
        type="text"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/notificaciones')}
        data-testid="button-back"
        style={{ marginBottom: 16 }}
      >
        Volver
      </Button>

      <Card data-testid="card-notification-detail">
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <Space align="center" size="middle">
                <BellOutlined style={{ fontSize: 24 }} />
                <Title level={4} style={{ margin: 0 }} data-testid="text-notification-title">
                  {notification.title}
                </Title>
                <Tag color={severity.color} data-testid="tag-severity">{severity.label}</Tag>
              </Space>
            </div>

            {contextModule && contextEntityId && (
              <Tooltip title={contextAccess ? 'Ir al elemento en su contexto' : 'No tienes acceso al contexto de esta entidad'}>
                <Button
                  type={contextAccess ? 'primary' : 'default'}
                  icon={contextAccess ? <ExportOutlined /> : <LockOutlined />}
                  disabled={!contextAccess}
                  onClick={navigateToContext}
                  data-testid="button-view-in-context"
                >
                  Ver en contexto
                </Button>
              </Tooltip>
            )}
          </div>

          {!contextAccess && (
            <Alert
              type="warning"
              showIcon
              icon={<LockOutlined />}
              message="Acceso restringido"
              description="No tienes acceso al contexto de esta entidad. Los nombres de entidades han sido anonimizados."
              data-testid="alert-no-access"
            />
          )}

          <Space size="small">
            <Tag data-testid="tag-type">{typeLabels[notification.type] || notification.type}</Tag>
            <Tag data-testid="tag-subtype">{notification.subtype}</Tag>
          </Space>

          <Paragraph data-testid="text-notification-body">{notification.body}</Paragraph>

          <Descriptions bordered column={1} size="small" data-testid="descriptions-detail">
            <Descriptions.Item label="Fingerprint">{notification.fingerprint || '—'}</Descriptions.Item>
            <Descriptions.Item label="Cantidad">{notification.count} {notification.count === 1 ? 'vez' : 'veces'}</Descriptions.Item>
            <Descriptions.Item label="Primera vez">
              <Space>
                <ClockCircleOutlined />
                {dayjs(notification.firstSeenAt).format('DD/MM/YYYY HH:mm:ss')}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="Última vez">
              <Space>
                <ClockCircleOutlined />
                {dayjs(notification.lastSeenAt).format('DD/MM/YYYY HH:mm:ss')}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="Creado">
              <Space>
                <ClockCircleOutlined />
                {dayjs(notification.createdAt).format('DD/MM/YYYY HH:mm:ss')}
              </Space>
            </Descriptions.Item>
          </Descriptions>

          {metadataKeys.length > 0 && (
            <>
              <Divider><Text strong>Metadatos</Text></Divider>
              <Descriptions bordered column={1} size="small" data-testid="descriptions-metadata">
                {metadataKeys.map((key) => (
                  <Descriptions.Item key={key} label={key}>
                    {renderMetadataValue(key, notification.metadata[key])}
                  </Descriptions.Item>
                ))}
              </Descriptions>
            </>
          )}

          {contextTags.length > 0 && (
            <>
              <Divider><Text strong>Contexto</Text></Divider>
              <Space wrap data-testid="context-tags">
                {contextTags.map((tag: string) => (
                  <Tag key={tag} data-testid={`tag-context-${tag}`}>{tag}</Tag>
                ))}
              </Space>
            </>
          )}
        </Space>
      </Card>

      {notification.deliveryAttempts && notification.deliveryAttempts.length > 0 && (
        <Card title="Intentos de entrega" style={{ marginTop: 24 }} data-testid="card-delivery-attempts">
          <Timeline
            items={notification.deliveryAttempts.map((attempt) => ({
              color: statusColors[attempt.status] || 'gray',
              dot: attempt.status === 'delivered' || attempt.status === 'sent' ? <CheckOutlined /> : attempt.status === 'queued' ? <SendOutlined /> : undefined,
              children: (
                <div key={attempt.id} data-testid={`delivery-attempt-${attempt.id}`}>
                  <Space>
                    <Tag>{channelLabels[attempt.channel] || attempt.channel}</Tag>
                    <Tag color={statusColors[attempt.status] || 'default'}>{attempt.status}</Tag>
                  </Space>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {dayjs(attempt.createdAt).format('DD/MM/YYYY HH:mm:ss')}
                    {attempt.attempts > 1 && ` · ${attempt.attempts} intentos`}
                  </Text>
                </div>
              ),
            }))}
          />
        </Card>
      )}
    </div>
  );
};

export default NotificationDetailPage;
