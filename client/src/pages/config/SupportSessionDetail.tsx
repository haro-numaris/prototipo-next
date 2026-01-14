import React, { useState, useEffect, useRef } from 'react';
import { 
  Typography, Button, Card, Tag, Space, Row, Col, Tabs, Timeline, Modal, Select, Input, message, Alert, Radio, Avatar, Segmented, Badge, Tooltip
} from 'antd';
import { 
  CheckCircleOutlined, StopOutlined, ClockCircleOutlined, UserOutlined,
  PlayCircleOutlined, ExclamationCircleOutlined, GlobalOutlined, CopyOutlined,
  SendOutlined, LockOutlined, UnlockOutlined, HistoryOutlined, FileTextOutlined,
  MessageOutlined, SafetyCertificateOutlined, UpOutlined, DownOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { useSupportSessionsStore, TicketStatus, TicketPriority } from '../../lib/supportSessionsStore';
import { ModulePageHeader } from '../../components/common/ModuleComponents';
import { INITIAL_DATA } from '../../lib/mockData';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const statusConfig: Record<TicketStatus, { label: string; color: string }> = {
  open: { label: 'Abierto', color: '#1890ff' },
  waiting: { label: 'En espera', color: '#faad14' },
  resolved: { label: 'Resuelto', color: '#52c41a' },
  closed: { label: 'Cerrado', color: '#8c8c8c' }
};

const priorityConfig: Record<TicketPriority, { label: string; color: string }> = {
  low: { label: 'Baja', color: 'blue' },
  medium: { label: 'Media', color: 'orange' },
  high: { label: 'Alta', color: 'red' }
};

const SupportSessionDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { sessions, updateSession, addLog, addMessage } = useSupportSessionsStore();
  
  const session = sessions.find(s => s.id === id);
  
  const [activeTab, setActiveTab] = useState('conversation');
  const [newMessage, setNewMessage] = useState('');
  
  // Consent Mock State
  const [viewAs, setViewAs] = useState<'admin' | 'agent'>('admin');
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [requestReason, setRequestReason] = useState('');
  const [requestDuration, setRequestDuration] = useState<number>(30);
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [closeComment, setCloseComment] = useState('');
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

  // Auto-scroll to bottom of chat
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [session?.messages]);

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

  const config = statusConfig[session.status];
  const priorityConf = priorityConfig[session.priority];

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    
    addMessage(session.id, {
      sender: viewAs === 'admin' ? 'user' : 'agent',
      text: newMessage
    });
    setNewMessage('');
  };

  const handleRequestAccess = () => {
    if (!requestReason) {
      message.error('Debes indicar un motivo');
      return;
    }

    updateSession(session.id, {
      consent: {
        status: 'pending',
        requestedBy: 'Agente Numaris',
        reason: requestReason,
        duration: requestDuration
      }
    });

    addMessage(session.id, {
      sender: 'system',
      text: 'Solicitud de edición enviada',
      data: { type: 'access_request', reason: requestReason, duration: requestDuration }
    });

    addLog(session.id, { type: 'system', message: 'Agente solicitó permiso de edición' });
    setIsRequestModalOpen(false);
    setRequestReason('');
    message.success('Solicitud enviada');
  };

  const handleApproveAccess = () => {
    const expiresAt = dayjs().add(session.consent.duration || 30, 'minute').toISOString();
    
    updateSession(session.id, {
      consent: {
        ...session.consent,
        status: 'active',
        expiresAt
      }
    });

    addMessage(session.id, {
      sender: 'system',
      text: 'Permiso de edición aprobado',
      data: { type: 'access_approved', expiresAt }
    });

    addLog(session.id, { type: 'system', message: 'Administrador aprobó permiso de edición' });
    message.success('Permiso aprobado');
  };

  const handleRejectAccess = () => {
    updateSession(session.id, {
      consent: {
        status: 'read_only'
      }
    });

    addMessage(session.id, {
      sender: 'system',
      text: 'Solicitud de edición rechazada',
      data: { type: 'access_rejected' }
    });

    addLog(session.id, { type: 'system', message: 'Administrador rechazó permiso de edición' });
    message.info('Solicitud rechazada');
  };

  const handleForceExpire = () => {
    updateSession(session.id, {
      consent: {
        status: 'expired'
      }
    });
    
    addMessage(session.id, {
      sender: 'system',
      text: 'Permiso de edición expirado',
      data: { type: 'access_expired' }
    });
    
    addLog(session.id, { type: 'system', message: 'Permiso de edición expiró' });
  };

  const handleCloseTicket = () => {
    updateSession(session.id, {
      status: 'closed',
      endedAt: new Date().toISOString()
    });

    addMessage(session.id, {
      sender: 'system',
      text: 'Ticket cerrado',
      data: { type: 'ticket_closed', comment: closeComment }
    });

    addLog(session.id, { type: 'ended', message: 'Ticket cerrado por usuario' });
    setIsCloseModalOpen(false);
    message.success('Ticket cerrado');
  };

  const renderMessage = (msg: any) => {
    if (msg.sender === 'system') {
      return (
        <div key={msg.id} style={{ display: 'flex', justifyContent: 'center', margin: '16px 0' }}>
          <div style={{ 
            background: '#f5f5f5', 
            padding: '8px 16px', 
            borderRadius: 16, 
            fontSize: 12,
            color: '#666',
            textAlign: 'center',
            maxWidth: '80%',
            border: '1px solid #f0f0f0'
          }}>
            <Text strong style={{ fontSize: 12 }}>{msg.text}</Text>
            {msg.data?.type === 'access_request' && (
              <div style={{ marginTop: 8 }}>
                <Text type="secondary" style={{ display: 'block', fontSize: 12, marginBottom: 8 }}>
                  Motivo: {msg.data.reason} ({msg.data.duration} min)
                </Text>
                {viewAs === 'admin' && session.consent.status === 'pending' && (
                  <Space size="small">
                    <Button size="small" type="primary" onClick={handleApproveAccess}>Aprobar</Button>
                    <Button size="small" onClick={handleRejectAccess}>Rechazar</Button>
                  </Space>
                )}
                {viewAs === 'agent' && session.consent.status === 'pending' && (
                  <Tag color="processing">Pendiente de aprobación</Tag>
                )}
              </div>
            )}
            <div style={{ marginTop: 4, fontSize: 10, opacity: 0.7 }}>
              {dayjs(msg.timestamp).format('HH:mm')}
            </div>
          </div>
        </div>
      );
    }

    const isMe = (viewAs === 'admin' && msg.sender === 'user') || (viewAs === 'agent' && msg.sender === 'agent');
    
    return (
      <div key={msg.id} style={{ 
        display: 'flex', 
        justifyContent: isMe ? 'flex-end' : 'flex-start', 
        marginBottom: 16 
      }}>
        <div style={{ 
          maxWidth: '70%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: isMe ? 'flex-end' : 'flex-start'
        }}>
          <div style={{ 
            background: isMe ? '#e6f7ff' : '#fff',
            border: isMe ? '1px solid #1890ff' : '1px solid #d9d9d9',
            padding: '12px 16px',
            borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
          }}>
            <Text style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</Text>
          </div>
          <Text type="secondary" style={{ fontSize: 11, marginTop: 4, marginLeft: 4, marginRight: 4 }}>
            {isMe ? 'Tú' : (msg.sender === 'agent' ? 'Agente de Soporte' : 'Usuario')} • {dayjs(msg.timestamp).format('HH:mm')}
          </Text>
        </div>
      </div>
    );
  };

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#f5f5f5' }}>
      {/* Header */}
      <div style={{ padding: '16px 24px', background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Space align="center">
            <Button type="text" icon={<div style={{ fontSize: 16 }}>←</div>} onClick={() => navigate('/usuarios/soporte')} />
            <div>
              <Title level={4} style={{ margin: 0 }}>{session.subject}</Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {session.sessionCode} • Categoría: {session.category} • Atendido por: {session.attendedBy || 'Sin asignar'}
              </Text>
            </div>
          </Space>
          <Space>
            <Tag color={priorityConf.color}>{priorityConf.label}</Tag>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginRight: 16 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: config.color }} />
              <Text type="secondary">{config.label}</Text>
            </div>
            
            <div style={{ marginRight: 16, padding: '4px 8px', background: '#fafafa', borderRadius: 6, border: '1px solid #f0f0f0' }}>
              <Space>
                <Text style={{ fontSize: 12 }}>Vista preliminar:</Text>
                <Segmented 
                  size="small"
                  options={[
                    { label: 'Admin', value: 'admin' },
                    { label: 'Agente', value: 'agent' }
                  ]}
                  value={viewAs}
                  onChange={(val) => setViewAs(val as 'admin' | 'agent')}
                />
              </Space>
            </div>
            {session.status !== 'closed' && (
              <Button danger onClick={() => setIsCloseModalOpen(true)}>Cerrar ticket</Button>
            )}
          </Space>
        </div>

        {/* Support Access Status Card */}
        <div style={{ 
          background: session.consent.status === 'active' ? '#f6ffed' : '#fffbe6', 
          border: `1px solid ${session.consent.status === 'active' ? '#b7eb8f' : '#ffe58f'}`,
          borderRadius: 8,
          padding: '12px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 16
        }}>
          <Space>
            {session.consent.status === 'active' ? <UnlockOutlined style={{ color: '#52c41a' }} /> : <LockOutlined style={{ color: '#faad14' }} />}
            <div>
              <Text strong>Estado de acceso: </Text>
              <Text>
                {session.consent.status === 'read_only' && 'Solo lectura (Default)'}
                {session.consent.status === 'pending' && 'Solicitud de edición pendiente'}
                {session.consent.status === 'active' && 'Edición temporal activa'}
                {session.consent.status === 'expired' && 'Permiso expirado (Solo lectura)'}
              </Text>
              {session.consent.status === 'active' && (
                <Text type="secondary" style={{ marginLeft: 8 }}>
                  Expira: {dayjs(session.consent.expiresAt).format('HH:mm')}
                </Text>
              )}
            </div>
          </Space>
          
          <Space>
            {viewAs === 'agent' && session.consent.status === 'read_only' && (
              <Button type="primary" size="small" onClick={() => setIsRequestModalOpen(true)}>
                Solicitar permiso de edición
              </Button>
            )}
            {session.consent.status === 'active' && (
               <Button size="small" onClick={handleForceExpire} type="dashed" danger>Forzar expiración (Demo)</Button>
            )}
          </Space>
        </div>
      </div>

      <div style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
        {/* Ticket Summary */}
        <Card title="Resumen del ticket" style={{ marginBottom: 24 }} size="small">
          <Row gutter={[24, 16]}>
            <Col span={8}>
              <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Categoría</Text>
              <Text strong>{session.category}</Text>
            </Col>
            <Col span={8}>
              <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Estado</Text>
              <Tag color={config.color}>{config.label}</Tag>
            </Col>
            <Col span={8}>
              <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Prioridad</Text>
              <Tag color={priorityConf.color}>{priorityConf.label}</Tag>
            </Col>
            
            <Col span={24}>
              <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Descripción</Text>
              <div style={{ position: 'relative' }}>
                <Paragraph 
                  style={{ marginBottom: 0 }} 
                  ellipsis={!isDescriptionExpanded ? { rows: 2 } : false}
                >
                  {session.description}
                </Paragraph>
                {session.description.length > 100 && (
                  <Button 
                    type="link" 
                    size="small" 
                    onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                    style={{ padding: 0, height: 'auto' }}
                    icon={isDescriptionExpanded ? <UpOutlined /> : <DownOutlined />}
                  >
                    {isDescriptionExpanded ? 'Ver menos' : 'Ver más'}
                  </Button>
                )}
              </div>
            </Col>

            <Col span={8}>
              <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Creado por</Text>
              <Space>
                <Avatar size="small" icon={<UserOutlined />} />
                <Text>{session.createdBy}</Text>
              </Space>
            </Col>
            <Col span={8}>
              <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Atendido por</Text>
              {session.attendedBy ? (
                <Space>
                  <Avatar size="small" style={{ backgroundColor: '#87d068' }} icon={<UserOutlined />} />
                  <Text>{session.attendedBy}</Text>
                </Space>
              ) : (
                <Text type="secondary" italic>Un agente tomará el ticket en breve</Text>
              )}
            </Col>
            <Col span={8}>
              <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Fechas</Text>
              <div style={{ fontSize: 12 }}>
                <div>Creado: {dayjs(session.createdAt).format('DD/MM/YYYY HH:mm')}</div>
                <div>Actividad: {dayjs(session.lastActivityAt).format('DD/MM/YYYY HH:mm')}</div>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Content Tabs */}
        <div style={{ background: '#fff', borderRadius: 8, overflow: 'hidden', border: '1px solid #f0f0f0', display: 'flex', flexDirection: 'column', height: '600px' }}>
          <div style={{ padding: '8px 16px', borderBottom: '1px solid #f0f0f0' }}>
            <Segmented
              block
              value={activeTab}
              onChange={(val) => setActiveTab(val.toString())}
              options={[
                { label: 'Conversación', value: 'conversation', icon: <MessageOutlined /> },
                { label: 'Actividad', value: 'activity', icon: <HistoryOutlined /> },
                { label: 'Cambios', value: 'changes', icon: <FileTextOutlined /> }
              ]}
            />
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
            {activeTab === 'conversation' && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 20 }}>
                  {session.messages.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                      <MessageOutlined style={{ fontSize: 32, marginBottom: 16 }} />
                      <p>No hay mensajes en este ticket aún.</p>
                    </div>
                  ) : (
                    session.messages.map(renderMessage)
                  )}
                  <div ref={messagesEndRef} />
                </div>
                
                {session.status !== 'closed' ? (
                  <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 16 }}>
                    <Space.Compact style={{ width: '100%' }}>
                      <TextArea 
                        placeholder="Escribe un mensaje..." 
                        autoSize={{ minRows: 2, maxRows: 4 }}
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                      />
                      <Button type="primary" icon={<SendOutlined />} style={{ height: 'auto' }} onClick={handleSendMessage}>
                        Enviar
                      </Button>
                    </Space.Compact>
                  </div>
                ) : (
                  <Alert message="Este ticket está cerrado. No se pueden enviar más mensajes." type="warning" showIcon />
                )}
              </div>
            )}

            {activeTab === 'activity' && (
              <div style={{ maxWidth: 600, margin: '0 auto' }}>
                <Timeline
                  items={session.logs.map(log => ({
                    children: (
                      <>
                        <Text strong>{log.message}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {dayjs(log.timestamp).format('DD/MM/YYYY HH:mm')} • {log.user || 'Sistema'}
                        </Text>
                      </>
                    ),
                    color: log.type === 'action' ? 'blue' : (log.type === 'system' ? 'gray' : 'green')
                  }))}
                />
              </div>
            )}

            {activeTab === 'changes' && (
              <div>
                <Alert 
                  message="Registro de auditoría" 
                  description="Aquí se mostrarán los cambios realizados por el agente cuando tenga permisos de edición activos."
                  type="info"
                  showIcon
                  style={{ marginBottom: 24 }}
                />
                {session.changes.length > 0 ? (
                  <div>{/* Table for changes would go here */}</div>
                ) : (
                  <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                    <FileTextOutlined style={{ fontSize: 32, marginBottom: 16 }} />
                    <p>No se han registrado cambios en configuración o datos.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <Modal
        title="Solicitar permiso de edición"
        open={isRequestModalOpen}
        onCancel={() => setIsRequestModalOpen(false)}
        onOk={handleRequestAccess}
        okText="Solicitar acceso"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Alert message="Esta solicitud enviará una notificación al administrador para su aprobación." type="info" showIcon />
          <div>
            <Text strong>Motivo del cambio</Text>
            <Input 
              placeholder="Ej: Necesito ajustar los umbrales de la regla X" 
              value={requestReason}
              onChange={(e) => setRequestReason(e.target.value)}
              style={{ marginTop: 8 }}
            />
          </div>
          <div>
            <Text strong>Duración necesaria</Text>
            <Select 
              value={requestDuration}
              onChange={setRequestDuration}
              style={{ width: '100%', marginTop: 8 }}
              options={[
                { value: 15, label: '15 minutos' },
                { value: 30, label: '30 minutos' },
                { value: 60, label: '1 hora' },
                { value: 240, label: '4 horas' },
              ]}
            />
          </div>
          <div>
            <Text strong>Áreas a modificar</Text>
            <Select 
              mode="multiple"
              placeholder="Seleccionar áreas..."
              style={{ width: '100%', marginTop: 8 }}
              options={[
                { value: 'rules', label: 'Reglas' },
                { value: 'zones', label: 'Zonas' },
                { value: 'users', label: 'Usuarios' },
                { value: 'devices', label: 'Dispositivos' },
              ]}
            />
          </div>
        </div>
      </Modal>

      <Modal
        title="Cerrar ticket"
        open={isCloseModalOpen}
        onCancel={() => setIsCloseModalOpen(false)}
        onOk={handleCloseTicket}
        okText="Confirmar cierre"
        okButtonProps={{ danger: true }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>¿Se resolvió tu solicitud?</Text>
            <Radio.Group>
              <Radio value="yes">Sí, está resuelto</Radio>
              <Radio value="no">No, pero quiero cerrarlo</Radio>
            </Radio.Group>
          </div>
          <div>
            <Text strong>Comentario final (opcional)</Text>
            <TextArea 
              rows={3}
              placeholder="Comentarios sobre la atención recibida..."
              value={closeComment}
              onChange={(e) => setCloseComment(e.target.value)}
              style={{ marginTop: 8 }}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SupportSessionDetail;
