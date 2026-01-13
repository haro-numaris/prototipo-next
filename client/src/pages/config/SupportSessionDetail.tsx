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
        addLog(session.id, { type: 'expired', message: 'Sesión expirada automáticamente' });
      }
    }
  }, [session]);

  if (!session) {
    return (
      <div style={{ padding: 24 }}>
        <Alert message="Sesión no encontrada" type="error" />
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
    addLog(session.id, { type: 'assigned', message: 'Sesión asignada a Agente Numaris #12' });
    message.success('Sesión marcada como atendida');
  };

  const handleEndSession = () => {
    Modal.confirm({
      title: '¿Terminar sesión?',
      content: 'El agente perderá acceso inmediatamente.',
      okText: 'Terminar',
      okButtonProps: { danger: true },
      cancelText: 'Cancelar',
      onOk: () => {
        updateSession(session.id, {
          status: 'ended',
          endedAt: new Date().toISOString()
        });
        addLog(session.id, { type: 'ended', message: 'Sesión finalizada por el administrador', user: 'Carlos Mendoza' });
        message.success('Sesión finalizada');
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
      message: `Sesión extendida hasta ${newExpiry.toLocaleDateString('es-MX')} ${newExpiry.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}`,
      user: 'Carlos Mendoza'
    });
    setIsExtendModalOpen(false);
    message.success('Sesión extendida');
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
          title={`Sesión ${session.sessionCode}`}
          backAction={() => navigate('/usuarios/soporte')}
          extraAction={
            <Space>
              {session.status === 'requested' && (
                <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleMarkAsAttended}>
                  Marcar como atendida (Demo)
                </Button>
              )}
              {canPerformActions && (
                <>
                  <Button onClick={() => setIsExtendModalOpen(true)}>Extender tiempo</Button>
                  <Button danger onClick={handleEndSession}>Terminar sesión</Button>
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
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
                <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>Enlace de la sesión</Text>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ 
                    flex: 1, 
                    padding: '8px 12px', 
                    background: '#fafafa', 
                    borderRadius: 6, 
                    border: '1px solid #f0f0f0',
                    fontFamily: 'monospace',
                    fontSize: 13,
                    color: '#595959',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {`https://app.numaris.com/soporte/sesion/${session.id}`}
                  </div>
                  <Button 
                    icon={<CopyOutlined />}
                    onClick={() => {
                      navigator.clipboard.writeText(`https://app.numaris.com/soporte/sesion/${session.id}`);
                      message.success('Enlace copiado al portapapeles');
                    }}
                  >
                    Copiar
                  </Button>
                </div>
                <Text type="secondary" style={{ fontSize: 12, marginTop: 8, display: 'block' }}>
                  {session.invitedEmail 
                    ? `Este enlace está asignado exclusivamente a ${session.invitedEmail}. Solo usuarios con dominio @numaris.com pueden acceder.`
                    : "Este enlace solo es válido para usuarios con dominio @numaris.com. Puedes compartirlo con el agente de soporte para que pueda acceder a la sesión."
                  }
                </Text>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 48, marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
                {session.attendedBy && (
                  <div>
                    <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Atendida por</Text>
                    <Space>
                      <UserOutlined />
                      <Text>{session.attendedBy}</Text>
                    </Space>
                  </div>
                )}
              </div>
            </Card>
          </Col>

          <Col span={24}>
            <Card 
              title="Perfil Asignado" 
              bordered 
              style={{ borderColor: '#f0f0f0', boxShadow: 'none' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <Title level={4} style={{ margin: 0 }}>{session.profileName}</Title>
                  <Text type="secondary">Perfil temporal asignado para esta sesión de soporte.</Text>
                </div>
                <Button onClick={() => setIsAccessDrawerOpen(true)}>Ver permisos del perfil</Button>
              </div>
            </Card>
          </Col>

          <Col span={24}>
            <Card 
              title="Control de acceso" 
              bordered 
              style={{ borderColor: '#f0f0f0', boxShadow: 'none' }}
              extra={<Button type="link" onClick={() => setIsAccessDrawerOpen(true)}>Ver configuración</Button>}
            >
              {isGlobalAccess ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <GlobalOutlined style={{ fontSize: 20, color: '#faad14' }} />
                  <div>
                    <Text strong style={{ color: '#faad14' }}>Acceso global</Text>
                    <br />
                    <Text type="secondary">El agente puede ver todos los registros permitidos por su perfil sin restricciones adicionales.</Text>
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <CheckCircleOutlined style={{ fontSize: 20, color: '#faad14' }} />
                    <div>
                      <Text strong style={{ color: '#faad14' }}>Limitado</Text>
                      <br />
                      <Text type="secondary">Estas son las condiciones que limitan lo que el agente puede ver:</Text>
                    </div>
                  </div>
                  
                  {session.accessRules.allowed.length > 0 && (
                    <div style={{ marginLeft: 32, padding: 16, background: '#fafafa', borderRadius: 8, marginBottom: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <CheckCircleOutlined style={{ color: '#52c41a' }} />
                        <Text strong>Reglas de acceso permitido</Text>
                      </div>
                      <Space wrap>
                        {session.accessRules.allowed.map(rule => (
                          <Tag key={rule} color="success">{rule}</Tag>
                        ))}
                      </Space>
                    </div>
                  )}
                  
                  {session.accessRules.restricted.length > 0 && (
                    <div style={{ marginLeft: 32, padding: 16, background: '#fafafa', borderRadius: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <StopOutlined style={{ color: '#ff4d4f' }} />
                        <Text strong>Reglas de acceso restringido</Text>
                      </div>
                      <Space wrap>
                        {session.accessRules.restricted.map(rule => (
                          <Tag key={rule} color="error">{rule}</Tag>
                        ))}
                      </Space>
                    </div>
                  )}
                </div>
              )}
              
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  <ExclamationCircleOutlined style={{ marginRight: 6 }} />
                  La visibilidad en la plataforma es la suma de las reglas de acceso asignadas.
                </Text>
              </div>
            </Card>
          </Col>

          <Col span={24}>
            <Card title="Actividad" bordered style={{ borderColor: '#f0f0f0', boxShadow: 'none' }}>
              <Tabs
                items={[
                  {
                    key: 'activity',
                    label: 'Actividad',
                    children: session.logs.filter(l => l.type === 'action').length > 0 ? (
                      <Timeline
                        items={session.logs.filter(l => l.type === 'action').map(log => ({
                          children: (
                            <div>
                              <Text>{log.message}</Text>
                              <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                                {new Date(log.timestamp).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                                {log.user && ` • ${log.user}`}
                              </Text>
                            </div>
                          )
                        }))}
                      />
                    ) : (
                      <Text type="secondary">No hay actividad registrada</Text>
                    )
                  },
                  {
                    key: 'changes',
                    label: 'Cambios',
                    children: session.changes.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {session.changes.map(change => (
                          <div key={change.id} style={{ padding: 12, background: '#fafafa', borderRadius: 8 }}>
                            <Text strong style={{ display: 'block' }}>{change.entity}</Text>
                            <Text type="secondary" style={{ fontSize: 12 }}>Campo: {change.field}</Text>
                            <div style={{ marginTop: 8, display: 'flex', gap: 16 }}>
                              <div>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block' }}>Antes</Text>
                                <Tag color="default">{change.before}</Tag>
                              </div>
                              <div>
                                <Text type="secondary" style={{ fontSize: 11, display: 'block' }}>Después</Text>
                                <Tag color="blue">{change.after}</Tag>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <Text type="secondary">No hay cambios registrados</Text>
                    )
                  },
                  {
                    key: 'events',
                    label: 'Eventos de sesión',
                    children: (
                      <Timeline
                        items={session.logs.filter(l => l.type !== 'action').map(log => ({
                          color: log.type === 'created' ? 'blue' : log.type === 'assigned' ? 'green' : log.type === 'ended' ? 'gray' : log.type === 'expired' ? 'orange' : 'blue',
                          children: (
                            <div>
                              <Text>{log.message}</Text>
                              <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                                {new Date(log.timestamp).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}{' '}
                                {new Date(log.timestamp).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                                {log.user && ` • ${log.user}`}
                              </Text>
                            </div>
                          )
                        }))}
                      />
                    )
                  }
                ]}
              />
            </Card>
          </Col>
        </Row>
      </div>

      <Modal
        title="Extender tiempo de sesión"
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
