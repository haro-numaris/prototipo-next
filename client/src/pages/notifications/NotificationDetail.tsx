import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Typography, Tag, Button, Spin, Tooltip, Divider } from 'antd';
import {
  ArrowLeftOutlined, ClockCircleOutlined, LockOutlined, ExportOutlined,
  MailOutlined, MobileOutlined, DesktopOutlined, ThunderboltOutlined, WarningOutlined,
  CarOutlined, ToolOutlined, GlobalOutlined, FileTextOutlined, CalendarOutlined, RightOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useNotificationsStore, hasAccessToContext } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';
import { ModulePageHeader } from '../../components/common/ModuleComponents';

const { Text } = Typography;

const SectionCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div style={{ border: '1px solid #d9d9d9', borderRadius: 12, overflow: 'hidden', marginBottom: 24, boxShadow: 'none' }}>
    <div style={{ padding: '16px 24px 0 24px' }}>
      <Text strong style={{ fontSize: 15, color: '#1D2939' }}>{title}</Text>
    </div>
    <div style={{ padding: '16px 24px 24px 24px' }}>{children}</div>
  </div>
);

const FieldBlock: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div style={{ marginBottom: 20 }}>
    <Text style={{ color: '#667085', fontSize: 13, display: 'block', marginBottom: 4 }}>{label}</Text>
    <div>{children}</div>
  </div>
);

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

const channelIcons: Record<string, React.ReactNode> = {
  in_app: <DesktopOutlined style={{ color: '#722ed1' }} />,
  email: <MailOutlined style={{ color: '#1867FF' }} />,
  push: <MobileOutlined style={{ color: '#52c41a' }} />,
};

const channelLabels: Record<string, string> = {
  in_app: 'Notificación web',
  email: 'Correo electrónico',
  push: 'Notificación push',
};

const statusConfig: Record<string, { label: string; color: string }> = {
  delivered: { label: 'Entregado', color: 'green' },
  sent: { label: 'Enviado', color: 'green' },
  failed: { label: 'Fallido', color: 'red' },
  queued: { label: 'En cola', color: 'blue' },
};

const moduleRouteMap: Record<string, string> = {
  unidades: '/contenido/unidades',
  dispositivos: '/contenido/dispositivos',
  zonas: '/contenido/zonas',
};

const recordTypeConfig: Record<string, { icon: React.ReactNode; color: string; bg: string; label: string; route?: string }> = {
  unidad: { icon: <CarOutlined />, color: '#1867FF', bg: '#e6f0ff', label: 'Unidad', route: '/contenido/unidades' },
  dispositivo: { icon: <ToolOutlined />, color: '#722ed1', bg: '#f3e8ff', label: 'Dispositivo', route: '/contenido/dispositivos' },
  zona: { icon: <GlobalOutlined />, color: '#13c2c2', bg: '#e6fffb', label: 'Zona', route: '/contenido/zonas' },
  reporte: { icon: <FileTextOutlined />, color: '#52c41a', bg: '#f6ffed', label: 'Reporte', route: '/reportes' },
  evento: { icon: <CalendarOutlined />, color: '#faad14', bg: '#fffbe6', label: 'Evento', route: '/eventos' },
  sistema: { icon: <DesktopOutlined />, color: '#595959', bg: '#f5f5f5', label: 'Sistema' },
  regla: { icon: <ThunderboltOutlined />, color: '#eb2f96', bg: '#fff0f6', label: 'Regla', route: '/reglas' },
};

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
};

function anonymizeValue(value: string): string {
  if (!value || value.length <= 3) return '***';
  return value.substring(0, 2) + '***' + value.substring(value.length - 1);
}

const metadataLabels: Record<string, string> = {
  unitName: 'Unidad',
  unitId: 'ID de unidad',
  deviceName: 'Dispositivo',
  deviceId: 'ID de dispositivo',
  zoneName: 'Zona',
  zoneId: 'ID de zona',
  ruleName: 'Regla',
  ruleId: 'ID de regla',
  speed: 'Velocidad',
  speedLimit: 'Límite de velocidad',
  location: 'Ubicación',
  driverName: 'Conductor',
  eventType: 'Tipo de evento',
  tags: 'Etiquetas',
};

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

  const recordType = notification?.metadata?.recordType;
  const recordLabel = notification?.metadata?.recordLabel;
  const recordConfig = recordType ? recordTypeConfig[recordType] : null;

  const navigateToRecord = () => {
    if (!recordConfig?.route) return;
    if (recordType === 'reporte') {
      navigate('/reportes');
    } else if (recordType === 'regla' && notification?.metadata?.ruleId) {
      navigate(`/reglas/${notification.metadata.ruleId}`);
    } else if (recordType === 'evento') {
      navigate('/eventos');
    } else if (recordType === 'unidad' && notification?.metadata?.unitId) {
      navigate(`/contenido/unidades/${notification.metadata.unitId}`);
    } else if (recordType === 'dispositivo' && notification?.metadata?.deviceId) {
      navigate(`/contenido/dispositivos/${notification.metadata.deviceId}`);
    } else if (recordType === 'zona' && notification?.metadata?.zoneId) {
      navigate(`/contenido/zonas/${notification.metadata.zoneId}`);
    } else if (recordConfig.route) {
      navigate(recordConfig.route);
    }
  };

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
        <Button type="link" icon={<ArrowLeftOutlined />} onClick={() => navigate('/notificaciones')} data-testid="button-back-not-found">
          Volver a Notificaciones
        </Button>
      </div>
    );
  }

  const severity = severityConfig[notification.severity?.toLowerCase()] || severityConfig.informativo;
  const contextTags: string[] = notification.context?.tags || [];
  const hasRule = notification.metadata?.ruleName || notification.metadata?.ruleId;
  const relevantMetaKeys = Object.keys(notification.metadata || {}).filter(k => !['tags', 'ruleName', 'ruleId', 'recordType', 'recordLabel'].includes(k));

  const renderMetadataValue = (key: string, value: any) => {
    if (!contextAccess && (key === 'unitName' || key === 'deviceName' || key === 'zoneName' || key === 'entityName')) {
      return <Text type="secondary" italic>{anonymizeValue(String(value))}</Text>;
    }
    if (Array.isArray(value)) return value.map((v, i) => <Tag key={i} style={{ marginBottom: 4 }}>{String(v)}</Tag>);
    if (typeof value === 'object') return <Text style={{ fontSize: 13, color: '#3F3F3F' }}>{JSON.stringify(value)}</Text>;
    return <Text style={{ fontSize: 14, color: '#1D2939' }}>{String(value)}</Text>;
  };

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title={notification.title}
          backAction={() => navigate('/notificaciones')}
          extraAction={
            contextModule && contextEntityId ? (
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
            ) : undefined
          }
        />
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '0 24px 24px 24px' }}>
        <div style={{ width: '100%' }}>

          {!contextAccess && (
            <div
              data-testid="banner-no-access"
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 16px', marginBottom: 16,
                background: '#FFF7E6', border: '1px solid #FFD591', borderRadius: 8,
              }}
            >
              <LockOutlined style={{ color: '#FA8C16', fontSize: 16 }} />
              <Text style={{ color: '#AD6800', fontSize: 13 }}>
                No tienes acceso a la unidad asociada a esta notificación. Algunos datos pueden estar ocultos o restringidos.
              </Text>
            </div>
          )}

          <SectionCard title="Información General">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 4 }}>
              <FieldBlock label="Título">
                <Text style={{ fontSize: 14, color: '#1D2939', fontWeight: 500 }}>{notification.title}</Text>
              </FieldBlock>
              <FieldBlock label="Severidad">
                <span
                  data-testid="tag-severity"
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    padding: '2px 10px', borderRadius: 20,
                    background: severity.bg, color: severity.color,
                    fontSize: 12, fontWeight: 500,
                  }}
                >
                  {severity.icon && <WarningOutlined style={{ fontSize: 10 }} />}
                  {severity.label}
                </span>
              </FieldBlock>
            </div>

            <FieldBlock label="Descripción">
              <Text style={{ fontSize: 14, color: '#3F3F3F', lineHeight: 1.6 }} data-testid="text-notification-body">{notification.body}</Text>
            </FieldBlock>

            <Divider style={{ margin: '4px 0 20px' }} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, marginBottom: 4 }}>
              <FieldBlock label="Tipo">
                <Tag style={{ borderRadius: 4 }} data-testid="tag-type">{typeLabels[notification.type] || notification.type}</Tag>
              </FieldBlock>
              <FieldBlock label="Subtipo">
                <Tag style={{ borderRadius: 4 }} data-testid="tag-subtype">{notification.subtype}</Tag>
              </FieldBlock>
              <FieldBlock label="Ocurrencias">
                <Text style={{ fontSize: 14, color: '#1D2939' }}>{notification.count} {notification.count === 1 ? 'vez' : 'veces'}</Text>
              </FieldBlock>
            </div>

            <Divider style={{ margin: '4px 0 20px' }} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, marginBottom: 4 }}>
              <FieldBlock label="Creado">
                <Text style={{ fontSize: 13, color: '#1D2939' }}>{formatDate(notification.createdAt)}</Text>
              </FieldBlock>
              <FieldBlock label="Primera vez">
                <Text style={{ fontSize: 13, color: '#1D2939' }}>{formatDate(notification.firstSeenAt)}</Text>
              </FieldBlock>
              <FieldBlock label="Última vez">
                <Text style={{ fontSize: 13, color: '#1D2939' }}>{formatDate(notification.lastSeenAt)}</Text>
              </FieldBlock>
            </div>

            {notification.fingerprint && (
              <>
                <Divider style={{ margin: '4px 0 20px' }} />
                <FieldBlock label="Fingerprint">
                  <Text style={{ fontSize: 13, color: '#667085', fontFamily: 'monospace' }}>{notification.fingerprint}</Text>
                </FieldBlock>
              </>
            )}
          </SectionCard>

          {recordConfig && recordLabel && (
            <div
              data-testid="section-associated-record"
              style={{
                border: `1px solid ${recordConfig.color}33`,
                borderRadius: 12,
                overflow: 'hidden',
                marginBottom: 24,
                background: recordConfig.bg,
              }}
            >
              <div
                style={{
                  padding: '16px 24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: recordConfig.route ? 'pointer' : 'default',
                }}
                onClick={recordConfig.route ? navigateToRecord : undefined}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                      color: recordConfig.color,
                      border: `1px solid ${recordConfig.color}33`,
                    }}
                  >
                    {recordConfig.icon}
                  </div>
                  <div>
                    <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 2 }}>Registro asociado</Text>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Tag style={{ borderRadius: 4, margin: 0, color: recordConfig.color, borderColor: `${recordConfig.color}44`, background: '#fff', fontWeight: 500, fontSize: 12 }}>
                        {recordConfig.label}
                      </Tag>
                      <Text style={{ fontSize: 15, fontWeight: 600, color: '#1D2939' }}>{recordLabel}</Text>
                    </div>
                  </div>
                </div>
                {recordConfig.route && (
                  <Button
                    type="primary"
                    size="small"
                    icon={<RightOutlined />}
                    data-testid="button-go-to-record"
                    style={{ background: recordConfig.color, borderColor: recordConfig.color }}
                    onClick={(e) => { e.stopPropagation(); navigateToRecord(); }}
                  >
                    Ver detalle
                  </Button>
                )}
              </div>
              {notification?.metadata?.ruleName && notification?.metadata?.ruleId && recordType !== 'regla' && (
                <div
                  style={{
                    padding: '10px 24px',
                    borderTop: `1px solid ${recordConfig.color}22`,
                    background: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <ThunderboltOutlined style={{ color: '#faad14', fontSize: 13 }} />
                  <Text style={{ fontSize: 13, color: '#667085' }}>Disparada por regla:</Text>
                  <Text
                    data-testid="link-rule-from-record"
                    style={{ fontSize: 13, fontWeight: 500, color: '#7c3aed', cursor: 'pointer' }}
                    onClick={() => navigate(`/reglas/${notification.metadata.ruleId}`)}
                  >
                    {notification.metadata.ruleName}
                  </Text>
                </div>
              )}
            </div>
          )}

          {relevantMetaKeys.length > 0 && (
            <SectionCard title="Información Relacionada">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 4 }}>
                {relevantMetaKeys.map(key => (
                  <FieldBlock key={key} label={metadataLabels[key] || key}>
                    {renderMetadataValue(key, notification.metadata[key])}
                  </FieldBlock>
                ))}
              </div>

              {contextTags.length > 0 && (
                <>
                  <Divider style={{ margin: '4px 0 20px' }} />
                  <FieldBlock label="Etiquetas de contexto">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {contextTags.map((tag: string) => (
                        <Tag key={tag} style={{ borderRadius: 4 }} data-testid={`tag-context-${tag}`}>{tag}</Tag>
                      ))}
                    </div>
                  </FieldBlock>
                </>
              )}

              {!contextAccess && (
                <div style={{ background: '#fffbe6', border: '1px solid #ffe58f', borderRadius: 8, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <LockOutlined style={{ color: '#faad14' }} />
                  <Text style={{ fontSize: 13, color: '#8c6d1f' }}>Acceso restringido — los nombres de entidades han sido anonimizados.</Text>
                </div>
              )}
            </SectionCard>
          )}

          {hasRule && !recordConfig && (
            <SectionCard title="Regla de Evento">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 4 }}>
                {notification.metadata?.ruleName && (
                  <FieldBlock label="Nombre de la regla">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <ThunderboltOutlined style={{ color: '#faad14' }} />
                      <Text style={{ fontSize: 14, color: '#1D2939', fontWeight: 500 }}>{notification.metadata.ruleName}</Text>
                    </div>
                  </FieldBlock>
                )}
                {notification.metadata?.ruleId && (
                  <FieldBlock label="ID de la regla">
                    <Text style={{ fontSize: 13, color: '#667085', fontFamily: 'monospace' }}>{notification.metadata.ruleId}</Text>
                  </FieldBlock>
                )}
              </div>
            </SectionCard>
          )}

          {notification.deliveryAttempts && notification.deliveryAttempts.length > 0 && (
            <SectionCard title="Canales de Entrega">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {notification.deliveryAttempts.map((attempt) => {
                  const st = statusConfig[attempt.status] || { label: attempt.status, color: 'default' };
                  return (
                    <div key={attempt.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px', background: '#fafafa', borderRadius: 8 }} data-testid={`delivery-attempt-${attempt.id}`}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 160 }}>
                        {channelIcons[attempt.channel] || <MailOutlined />}
                        <Text style={{ fontSize: 13, fontWeight: 500 }}>{channelLabels[attempt.channel] || attempt.channel}</Text>
                      </div>
                      <Tag color={st.color} style={{ borderRadius: 4 }}>{st.label}</Tag>
                      <Text style={{ fontSize: 12, color: '#667085' }}>{formatDate(attempt.createdAt)}</Text>
                      {attempt.attempts > 1 && (
                        <Text style={{ fontSize: 12, color: '#667085' }}>{attempt.attempts} intentos</Text>
                      )}
                    </div>
                  );
                })}
              </div>
            </SectionCard>
          )}

        </div>
      </div>
    </div>
  );
};

export default NotificationDetailPage;
