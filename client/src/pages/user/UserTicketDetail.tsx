import React, { useState, useEffect, useRef } from 'react';
import { Typography, Button, Tag, Space, Timeline, Table, Input, Alert } from 'antd';
import { ArrowLeft, Plus, UserCheck, Info, XCircle, Send } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { useSupportSessionsStore, TicketStatus, TicketPriority, isOperationalTicket, MOCK_UNITS } from '../../lib/supportSessionsStore';

const { Text } = Typography;
const { TextArea } = Input;

const statusConfig: Record<TicketStatus, { label: string; color: string; bg: string }> = {
  open: { label: 'Abierto', color: '#1867FF', bg: '#e6f7ff' },
  waiting: { label: 'En espera', color: '#d48806', bg: '#fffbe6' },
  resolved: { label: 'Resuelto', color: '#389e0d', bg: '#f6ffed' },
  closed: { label: 'Cerrado', color: '#595959', bg: '#f5f5f5' },
};

const priorityConfig: Record<TicketPriority, { label: string; color: string; bg: string }> = {
  low: { label: 'Baja', color: '#1890ff', bg: '#e6f7ff' },
  medium: { label: 'Media', color: '#d48806', bg: '#fffbe6' },
  high: { label: 'Alta', color: '#d4380d', bg: '#fff2e8' },
  critical: { label: 'Crítica', color: '#cf1322', bg: '#fff1f0' },
};

const logIconMap: Record<string, React.ReactNode> = {
  created: <Plus size={14} />,
  assigned: <UserCheck size={14} />,
  system: <Info size={14} />,
  ended: <XCircle size={14} />,
};

const UserTicketDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { sessions, updateSession, addMessage, addLog } = useSupportSessionsStore();
  const session = sessions.find(s => s.id === id);

  const [activeTab, setActiveTab] = useState<'conversation' | 'activity' | 'changes'>('conversation');
  const [newMessage, setNewMessage] = useState('');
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
        <Button style={{ marginTop: 16 }} onClick={() => navigate('/usuarios/soporte')} data-testid="button-back-list">
          Volver a mis tickets
        </Button>
      </div>
    );
  }

  const status = statusConfig[session.status];
  const priorityConf = priorityConfig[session.priority];
  const isClosedOrResolved = session.status === 'closed' || session.status === 'resolved';
  const showImpactPanel = session.impact && isOperationalTicket(session.category);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    addMessage(session.id, { sender: 'user', text: newMessage.trim() });
    setNewMessage('');
  };

  const handleReopen = () => {
    updateSession(session.id, { status: 'open' });
    addLog(session.id, { type: 'system', message: 'Ticket reabierto por el usuario' });
  };

  const handleCloseTicket = () => {
    updateSession(session.id, { status: 'closed', endedAt: new Date().toISOString() });
    addMessage(session.id, { sender: 'system', text: 'Ticket cerrado por el usuario' });
    addLog(session.id, { type: 'ended', message: 'Ticket cerrado por el usuario' });
  };

  const allMessages = [
    ...(session.description ? [{
      id: 'desc-0',
      sender: 'user' as const,
      text: session.description,
      timestamp: session.createdAt,
    }] : []),
    ...session.messages,
  ];

  const renderMessage = (msg: { id: string; sender: string; text: string; timestamp: string }) => {
    if (msg.sender === 'system') {
      return (
        <div key={msg.id} style={{ display: 'flex', justifyContent: 'center', margin: '16px 0' }}>
          <Text style={{ fontSize: 14, color: '#8c8c8c' }}>{msg.text}</Text>
        </div>
      );
    }

    const isMe = msg.sender === 'user';
    return (
      <div key={msg.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', marginBottom: 16 }}>
        <div style={{ maxWidth: '70%', display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
          <div style={{
            background: isMe ? '#f0f5ff' : '#fff',
            border: isMe ? 'none' : '1px solid #f0f0f0',
            padding: '12px 16px',
            borderRadius: 10,
          }}>
            <Text style={{ whiteSpace: 'pre-wrap', fontSize: 14 }}>{msg.text}</Text>
          </div>
          <Text style={{ fontSize: 14, color: '#8c8c8c', marginTop: 4, marginLeft: 4, marginRight: 4 }}>
            {isMe ? 'Tú' : (session.attendedBy || 'Agente de Soporte')} · {dayjs(msg.timestamp).format('HH:mm')}
          </Text>
        </div>
      </div>
    );
  };

  const tabs = [
    { key: 'conversation', label: 'Conversación' },
    { key: 'activity', label: 'Actividad' },
    { key: 'changes', label: 'Cambios' },
  ];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fafafa' }}>
      <div style={{ padding: '16px 24px', background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Button
              type="text"
              onClick={() => navigate('/usuarios/soporte')}
              style={{ padding: '4px 8px', display: 'flex', alignItems: 'center' }}
              data-testid="button-back"
            >
              <ArrowLeft size={18} color="#595959" />
            </Button>
            <div>
              <Text style={{ fontSize: 20, fontWeight: 600, color: '#1a1a1a', display: 'block' }}>
                {session.subject}
              </Text>
              <Text style={{ fontSize: 14, color: '#595959' }}>
                {session.sessionCode} · Categoría: {session.category}
                {session.attendedBy ? ` · Atendido por: ${session.attendedBy}` : ''}
              </Text>
            </div>
          </div>
          <Space size={8}>
            <Tag style={{ color: priorityConf.color, background: priorityConf.bg, border: 'none', borderRadius: 4, fontSize: 14 }}>
              {priorityConf.label}
            </Tag>
            <span style={{ color: '#8c8c8c' }}>·</span>
            <Tag style={{ color: status.color, background: status.bg, border: 'none', borderRadius: 4, fontSize: 14 }}>
              {status.label}
            </Tag>
            {!isClosedOrResolved && (
              <Button
                danger
                onClick={handleCloseTicket}
                style={{ borderRadius: 6 }}
                data-testid="button-close-ticket"
              >
                Cerrar ticket
              </Button>
            )}
          </Space>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '16px 24px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          {showImpactPanel && session.impact && (
            <div style={{
              background: '#fff',
              border: '1px solid #f0f0f0',
              borderRadius: 10,
              padding: '16px 18px',
              marginBottom: 16,
            }}>
              <div style={{ display: 'flex', gap: 24, marginBottom: 12, flexWrap: 'wrap' }}>
                <div style={{ minWidth: 180 }}>
                  <Text style={{ fontSize: 14, color: '#8c8c8c', display: 'block', marginBottom: 4 }}>Tipo de incidente</Text>
                  <Text strong style={{ fontSize: 14 }}>{session.impact.incidentType}</Text>
                </div>
                <div style={{ minWidth: 140 }}>
                  <Text style={{ fontSize: 14, color: '#8c8c8c', display: 'block', marginBottom: 4 }}>Alcance</Text>
                  <Tag color="blue" style={{ fontSize: 14 }}>
                    {session.impact.scopeType === 'org' ? 'Toda la cuenta' :
                     session.impact.scopeType === 'fleet' ? session.impact.fleetName :
                     session.impact.scopeType === 'units' ? 'Unidades específicas' :
                     'Por confirmar'}
                  </Tag>
                </div>
                <div style={{ minWidth: 140 }}>
                  <Text style={{ fontSize: 14, color: '#8c8c8c', display: 'block', marginBottom: 4 }}>Unidades afectadas</Text>
                  {session.impact.unknown ? (
                    <Text style={{ fontSize: 14, color: '#8c8c8c', fontStyle: 'italic' }}>Por confirmar</Text>
                  ) : (
                    <Space>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        background: (session.impact.affectedUnitsCount || 0) > 0 ? '#ff4d4f' : '#8c8c8c',
                        color: '#fff',
                        fontSize: 14,
                        fontWeight: 600,
                      }}>
                        {session.impact.affectedUnitsCount || 0}
                      </span>
                      {session.impact.lastReportAgoText && (
                        <Text style={{ fontSize: 14, color: '#8c8c8c' }}>({session.impact.lastReportAgoText})</Text>
                      )}
                    </Space>
                  )}
                </div>
              </div>

              <div style={{ marginBottom: 12 }}>
                <Text style={{ fontSize: 14, color: '#8c8c8c', display: 'block', marginBottom: 4 }}>Criterio</Text>
                <Text style={{ fontSize: 14 }}>{session.impact.explainer}</Text>
              </div>

              {session.impact.affectedUnitIds.length > 0 && (
                <div>
                  <Text style={{ fontSize: 14, color: '#8c8c8c', display: 'block', marginBottom: 6 }}>Unidades</Text>
                  <Space wrap size={4}>
                    {session.impact.affectedUnitIds.map(uid => {
                      const unit = MOCK_UNITS.find(u => u.id === uid);
                      return <Tag key={uid} style={{ fontSize: 14, borderRadius: 6 }}>{unit?.name || uid}</Tag>;
                    })}
                  </Space>
                </div>
              )}
            </div>
          )}

          <div style={{
            background: '#fff',
            border: '1px solid #f0f0f0',
            borderRadius: 10,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            minHeight: 500,
          }}>
            <div style={{
              display: 'flex',
              borderBottom: '1px solid #f0f0f0',
              background: '#fff',
            }}>
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  style={{
                    flex: 1,
                    padding: '12px 16px',
                    border: 'none',
                    borderBottom: activeTab === tab.key ? '2px solid #1867FF' : '2px solid transparent',
                    background: 'transparent',
                    cursor: 'pointer',
                    fontSize: 14,
                    fontWeight: activeTab === tab.key ? 600 : 400,
                    color: activeTab === tab.key ? '#1867FF' : '#595959',
                  }}
                  data-testid={`tab-${tab.key}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              {activeTab === 'conversation' && (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ flex: 1, overflowY: 'auto', padding: 24, minHeight: 300 }}>
                    {isClosedOrResolved && (
                      <div style={{
                        background: '#f6ffed',
                        border: '1px solid #b7eb8f',
                        borderRadius: 8,
                        padding: '12px 16px',
                        marginBottom: 16,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}>
                        <Text style={{ fontSize: 14, color: '#389e0d' }}>Este ticket ha sido resuelto.</Text>
                        <Button
                          size="small"
                          onClick={handleReopen}
                          style={{ borderRadius: 6 }}
                          data-testid="button-reopen"
                        >
                          Reabrir
                        </Button>
                      </div>
                    )}
                    {allMessages.map(renderMessage)}
                    <div ref={messagesEndRef} />
                  </div>

                  {!isClosedOrResolved && (
                    <div style={{ borderTop: '1px solid #f0f0f0', padding: '12px 16px', display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                      <Input
                        placeholder="Escribe un mensaje..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        style={{ borderRadius: 10, height: 40, fontSize: 14 }}
                        data-testid="input-message"
                      />
                      <Button
                        type="primary"
                        onClick={handleSendMessage}
                        style={{ borderRadius: 10, height: 40, background: '#2f54eb', borderColor: '#2f54eb' }}
                        icon={<Send size={16} />}
                        data-testid="button-send"
                      >
                        Enviar
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'activity' && (
                <div style={{ padding: 24 }}>
                  <Timeline
                    items={session.logs.map(log => ({
                      dot: logIconMap[log.type] || <Info size={14} />,
                      children: (
                        <>
                          <Text strong style={{ fontSize: 14 }}>{log.message}</Text>
                          <br />
                          <Text style={{ fontSize: 14, color: '#8c8c8c' }}>
                            {dayjs(log.timestamp).format('DD/MM/YYYY HH:mm')} · {log.user || 'Sistema'}
                          </Text>
                        </>
                      ),
                    }))}
                  />
                </div>
              )}

              {activeTab === 'changes' && (
                <div style={{ padding: 24 }}>
                  {session.changes.length > 0 ? (
                    <Table
                      dataSource={session.changes}
                      rowKey="id"
                      pagination={false}
                      size="small"
                      columns={[
                        {
                          title: 'Fecha',
                          dataIndex: 'timestamp',
                          render: (t: string) => <Text style={{ fontSize: 14 }}>{dayjs(t).format('DD/MM/YYYY HH:mm')}</Text>,
                          width: 160,
                        },
                        {
                          title: 'Entidad',
                          dataIndex: 'entity',
                          render: (t: string) => <Tag style={{ fontSize: 14 }}>{t}</Tag>,
                        },
                        { title: 'Campo', dataIndex: 'field' },
                        {
                          title: 'Antes',
                          dataIndex: 'before',
                          render: (t: string) => <Text style={{ color: '#595959', fontSize: 14 }}>{t}</Text>,
                        },
                        {
                          title: 'Después',
                          dataIndex: 'after',
                          render: (t: string) => <Text strong style={{ fontSize: 14 }}>{t}</Text>,
                        },
                      ]}
                    />
                  ) : (
                    <div style={{ textAlign: 'center', padding: 40 }}>
                      <Text style={{ fontSize: 14, color: '#8c8c8c' }}>No hay cambios registrados.</Text>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserTicketDetail;
