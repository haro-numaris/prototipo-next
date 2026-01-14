import React, { useState, useEffect } from 'react';
import { 
  Typography, Button, Card, Tag, Space, Row, Col, Tabs, Timeline, Modal, Select, DatePicker, message, Alert, Drawer
} from 'antd';
import { 
  CheckCircleOutlined, StopOutlined, ClockCircleOutlined, UserOutlined,
  PlayCircleOutlined, ExclamationCircleOutlined, GlobalOutlined, CopyOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { useSupportSessionsStore, SessionStatus } from '../../lib/supportSessionsStore';
import { ModulePageHeader } from '../../components/common/ModuleComponents';

const { Title, Text, Paragraph } = Typography;

const statusConfig: Record<SessionStatus, { label: string; color: string }> = {
  requested: { label: 'Solicitada', color: '#1890ff' },
  active: { label: 'Activa', color: '#52c41a' },
  ended: { label: 'Finalizada', color: '#8c8c8c' },
  expired: { label: 'Expirada', color: '#faad14' },
  cancelled: { label: 'Cancelada', color: '#ff4d4f' }
};

const DURATION_PRESETS = [
  { label: '+2 horas', hours: 2 },
  { label: '+4 horas', hours: 4 },
  { label: '+8 horas', hours: 8 },
];

const SupportSessionDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { sessions, updateSession, addLog } = useSupportSessionsStore();
  
  const session = sessions.find(s => s.id === id);
  
  const [isExtendModalOpen, setIsExtendModalOpen] = useState(false);
  const [extendHours, setExtendHours] = useState<number | null>(2);
  const [customExpiry, setCustomExpiry] = useState<dayjs.Dayjs | null>(null);
  const [isAccessDrawerOpen, setIsAccessDrawerOpen] = useState(false);

  useEffect(() => {
    if (session && session.status === 'requested' || session?.status === 'active') {
      const now = new Date();
      const expiry = new Date(session.expiresAt);
      if (now > expiry && session.status !== 'expired') {
        updateSession(session.id, { status: 'expired' });
        addLog(session.id, { type: 'expired', message: 'Ticket expirado automáticamente' });
      }
    }
  }, [session]);

  if (!session) {
    return (
      <div style={{ padding: 24 }}>
        <Alert message="Ticket no encontrado" type="error" />
        <Button style={{ marginTop: 16 }} onClick={() => navigate('/usuarios/soporte')}>
          Volver al listado
        </Button>
      </div>
    );
  }

  const handleMarkAsAttended = () => {
    updateSession(session.id, {
      status: 'active',
      attendedBy: 'Agente Numaris #12',
      startedAt: new Date().toISOString()
    });
    addLog(session.id, { type: 'assigned', message: 'Ticket asignado a Agente Numaris #12' });
    message.success('Ticket marcado como atendido');
  };

  const handleEndSession = () => {
    Modal.confirm({
      title: '¿Terminar ticket?',
      content: 'El agente perderá acceso inmediatamente.',
      okText: 'Terminar',
      okButtonProps: { danger: true },
      cancelText: 'Cancelar',
      onOk: () => {
        updateSession(session.id, {
          status: 'ended',
          endedAt: new Date().toISOString()
        });
        addLog(session.id, { type: 'ended', message: 'Ticket finalizado por el administrador', user: 'Carlos Mendoza' });
        message.success('Ticket finalizado');
      }
    });
  };

  const handleExtend = () => {
    let newExpiry: Date;
    if (customExpiry) {
      newExpiry = customExpiry.toDate();
    } else if (extendHours) {
      newExpiry = new Date(session.expiresAt);
      newExpiry.setHours(newExpiry.getHours() + extendHours);
    } else {
      return;
    }
    
    updateSession(session.id, { expiresAt: newExpiry.toISOString() });
    addLog(session.id, { 
      type: 'extended', 
      message: `Ticket extendido hasta ${newExpiry.toLocaleDateString('es-MX')} ${newExpiry.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}`,
      user: 'Carlos Mendoza'
    });
    setIsExtendModalOpen(false);
    message.success('Ticket extendido');
  };

  const handleClone = () => {
    navigate('/usuarios/soporte/nueva', {
      state: {
        cloneFrom: {
          category: session.category,
          description: session.description,
          reference: session.reference,
          profileId: session.profileId,
          accessRules: session.accessRules
        }
      }
    });
  };

  const config = statusConfig[session.status];
  const isGlobalAccess = session.accessRules.allowed.length === 0 && session.accessRules.restricted.length === 0;
  const canPerformActions = session.status === 'requested' || session.status === 'active';

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title={`Ticket ${session.sessionCode}`}
          backAction={() => navigate('/usuarios/soporte')}
          extraAction={
            <Space>
              {session.status === 'requested' && (
                <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleMarkAsAttended}>
                  Marcar como atendido (Demo)
                </Button>
              )}
              {canPerformActions && (
                <>
                  <Button onClick={() => setIsExtendModalOpen(true)}>Extender tiempo</Button>
                  <Button danger onClick={handleEndSession}>Terminar ticket</Button>
                </>
              )}
              {!canPerformActions && (
                <Button type="primary" onClick={handleClone}>Solicitar de nuevo</Button>
              )}
            </Space>
          }
        />
      </div>

      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflowY: 'auto' }}>
        <Row gutter={[24, 24]} style={{ marginTop: 16 }}>
          <Col span={24}>
            <Card title="Información General" bordered style={{ borderColor: '#f0f0f0', boxShadow: 'none' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 48 }}>
                <div>
                  <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Estado</Text>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: config.color, flexShrink: 0 }} />
                    <span>{config.label}</span>
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Motivo</Text>
                  <Text strong>{session.category}</Text>
                  <Paragraph style={{ margin: '4px 0 0 0', fontSize: 13, color: '#666' }}>{session.description}</Paragraph>
                  {session.reference && <Tag style={{ marginTop: 8 }}>{session.reference}</Tag>}
                </div>
                <div>
                  <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Expira</Text>
                  <Space>
                    <ClockCircleOutlined />
                    <Text>
                      {new Date(session.expiresAt).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}{' '}
                      {new Date(session.expiresAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </Space>
                </div>
                <div>
                  <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Creada por</Text>
                  <Text>{session.createdBy}</Text>
                </div>
                {session.invitedEmail && (
                  <div>
                    <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Invitado</Text>
                    <Space>
                      <UserOutlined />
                      <Text>{session.invitedEmail}</Text>
                    </Space>
                  </div>
                )}
              </div>
            </Card>
          </Col>
        </Row>
      </div>

      <Modal
        title="Extender tiempo del ticket"
        open={isExtendModalOpen}
        onOk={handleExtend}
        onCancel={() => setIsExtendModalOpen(false)}
        okText="Extender"
        cancelText="Cancelar"
      >
        <div style={{ padding: '12px 0' }}>
          <Text style={{ display: 'block', marginBottom: 12 }}>Selecciona cuánto tiempo extender:</Text>
          <Space wrap style={{ marginBottom: 16 }}>
            {DURATION_PRESETS.map(preset => (
              <Button
                key={preset.hours}
                type={extendHours === preset.hours && !customExpiry ? 'primary' : 'default'}
                onClick={() => {
                  setExtendHours(preset.hours);
                  setCustomExpiry(null);
                }}
              >
                {preset.label}
              </Button>
            ))}
            <Button
              type={customExpiry ? 'primary' : 'default'}
              onClick={() => {
                setExtendHours(null);
                setCustomExpiry(dayjs(session.expiresAt).add(2, 'hours'));
              }}
            >
              Personalizado
            </Button>
          </Space>
          
          {customExpiry && (
            <DatePicker
              showTime
              style={{ width: '100%' }}
              value={customExpiry}
              onChange={(date) => setCustomExpiry(date)}
              format="DD/MM/YYYY HH:mm"
            />
          )}
        </div>
      </Modal>

      <Drawer
        title="Configuración de acceso"
        open={isAccessDrawerOpen}
        onClose={() => setIsAccessDrawerOpen(false)}
        width={400}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <CheckCircleOutlined style={{ color: '#52c41a' }} />
              <Text strong>Reglas de acceso permitido</Text>
            </div>
            {session.accessRules.allowed.length > 0 ? (
              <Space wrap>
                {session.accessRules.allowed.map(rule => (
                  <Tag key={rule} color="success">{rule}</Tag>
                ))}
              </Space>
            ) : (
              <Text type="secondary">Sin reglas configuradas</Text>
            )}
          </div>
          
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <StopOutlined style={{ color: '#ff4d4f' }} />
              <Text strong>Reglas de acceso restringido</Text>
            </div>
            {session.accessRules.restricted.length > 0 ? (
              <Space wrap>
                {session.accessRules.restricted.map(rule => (
                  <Tag key={rule} color="error">{rule}</Tag>
                ))}
              </Space>
            ) : (
              <Text type="secondary">Sin reglas configuradas</Text>
            )}
          </div>
          
          {isGlobalAccess && (
            <Alert
              type="warning"
              showIcon
              message="Esta sesión tiene acceso global"
              description="El agente puede ver todos los registros sin restricciones."
            />
          )}
        </div>
      </Drawer>
    </div>
  );
};

export default SupportSessionDetail;
