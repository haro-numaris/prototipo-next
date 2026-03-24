import React, { useState, useEffect, useRef } from 'react';
import { Typography, Button, Tag, Table, Input, Drawer, Space, Timeline, Tooltip, Tabs } from 'antd';
import { Plus, Search, ArrowLeft, Send, Copy, Check, UserCheck, Info, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { useSupportSessionsStore, TicketStatus, isOperationalTicket, MOCK_UNITS, SupportSession } from '../../lib/supportSessionsStore';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

const { Text } = Typography;

const statusConfig: Record<TicketStatus, { label: string; color: string; bg: string }> = {
  open: { label: 'Abierto', color: '#1867FF', bg: '#e6f7ff' },
  waiting: { label: 'En espera', color: '#d48806', bg: '#fffbe6' },
  resolved: { label: 'Resuelto', color: '#389e0d', bg: '#f6ffed' },
  closed: { label: 'Cerrado', color: '#595959', bg: '#f5f5f5' },
};

const MODULE_LABELS: Record<string, string> = {
  monitoreo: 'Monitoreo',
  reportes: 'Reportes',
  reglas_eventos: 'Reglas/Eventos',
  unidades: 'Unidades',
  dispositivos: 'Dispositivos',
  configuracion: 'Configuración',
  general: 'General',
};

const logIconMap: Record<string, React.ReactNode> = {
  created: <Plus size={14} />,
  assigned: <UserCheck size={14} />,
  system: <Info size={14} />,
  ended: <XCircle size={14} />,
};

const MyTickets: React.FC = () => {
  const navigate = useNavigate();
  const { sessions, updateSession, addMessage, addLog } = useSupportSessionsStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<string>('open');
  const [selectedSession, setSelectedSession] = useState<SupportSession | null>(null);
  const [sidebarTab, setSidebarTab] = useState<'info' | 'activity' | 'changes'>('info');
  const [newMessage, setNewMessage] = useState('');
  const [codeCopied, setCodeCopied] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const filteredSessions = sessions.filter(session => {
    const matchesTab = activeTab === 'open'
      ? (session.status === 'open' || session.status === 'waiting')
      : (session.status === 'resolved' || session.status === 'closed');

    if (!matchesTab) return false;
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      session.sessionCode.toLowerCase().includes(term) ||
      session.subject.toLowerCase().includes(term) ||
      session.category.toLowerCase().includes(term) ||
      session.createdBy.toLowerCase().includes(term) ||
      (session.attendedBy?.toLowerCase().includes(term))
    );
  });

  useEffect(() => {
    if (selectedSession) {
      const updated = sessions.find(s => s.id === selectedSession.id);
      if (updated) setSelectedSession(updated);
    }
  }, [sessions]);

  useEffect(() => {
    if (selectedSession) {
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [selectedSession?.messages]);

  const handleCopyCode = () => {
    if (!selectedSession) return;
    navigator.clipboard.writeText(selectedSession.sessionCode);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const handleSendMessage = () => {
    if (!selectedSession || !newMessage.trim()) return;
    addMessage(selectedSession.id, { sender: 'user', text: newMessage.trim() });
    setNewMessage('');
  };

  const handleCloseTicket = () => {
    if (!selectedSession) return;
    updateSession(selectedSession.id, { status: 'closed', endedAt: new Date().toISOString() });
    addMessage(selectedSession.id, { sender: 'system', text: 'Ticket cerrado por el usuario' });
    addLog(selectedSession.id, { type: 'ended', message: 'Ticket cerrado por el usuario' });
  };

  const handleReopen = () => {
    if (!selectedSession) return;
    updateSession(selectedSession.id, { status: 'open' });
    addLog(selectedSession.id, { type: 'system', message: 'Ticket reabierto por el usuario' });
  };

  const columns = [
    {
      title: 'Ticket',
      dataIndex: 'sessionCode',
      key: 'sessionCode',
      width: 100,
      sorter: (a: SupportSession, b: SupportSession) => a.sessionCode.localeCompare(b.sessionCode),
      render: (code: string) => (
        <Text style={{ fontWeight: 500, fontSize: 14, color: '#1a1a1a' }}>{code}</Text>
      ),
    },
    {
      title: 'Asunto',
      dataIndex: 'subject',
      key: 'subject',
      ellipsis: true,
      render: (subject: string) => (
        <Text style={{ color: '#1867FF', fontSize: 14, cursor: 'pointer' }}>{subject}</Text>
      ),
    },
    {
      title: 'Categoría',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      filters: [
        { text: 'Incidencia', value: 'Incidencia' },
        { text: 'Soporte', value: 'Soporte' },
        { text: 'Tarea', value: 'Tarea' },
      ],
      onFilter: (value: any, record: SupportSession) => record.category === value,
      render: (cat: string) => <Text style={{ fontSize: 14 }}>{cat}</Text>,
    },
    {
      title: 'Asignado',
      dataIndex: 'attendedBy',
      key: 'attendedBy',
      width: 180,
      render: (name: string | undefined) => {
        if (!name) return <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Sin asignar</Text>;
        const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
        const colors = ['#1867FF', '#722ed1', '#eb2f96', '#fa8c16', '#52c41a'];
        const colorIdx = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % colors.length;
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              width: 28, height: 28, borderRadius: '50%', background: colors[colorIdx],
              color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 600, flexShrink: 0,
            }}>{initials}</span>
            <Text style={{ fontSize: 14 }} ellipsis>{name}</Text>
          </div>
        );
      },
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      filters: [
        { text: 'Abierto', value: 'open' },
        { text: 'En espera', value: 'waiting' },
        { text: 'Resuelto', value: 'resolved' },
        { text: 'Cerrado', value: 'closed' },
      ],
      onFilter: (value: any, record: SupportSession) => record.status === value,
      render: (status: TicketStatus) => {
        const config = statusConfig[status];
        return (
          <Tag style={{ color: config.color, background: config.bg, border: 'none', borderRadius: 4, fontSize: 13, margin: 0 }}>
            {config.label}
          </Tag>
        );
      },
    },
    {
      title: 'Creada',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      sorter: (a: SupportSession, b: SupportSession) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      defaultSortOrder: 'descend' as const,
      render: (date: string) => (
        <Text style={{ fontSize: 14, color: '#595959' }}>
          {dayjs(date).format('DD MMM YYYY, HH:mm')}
        </Text>
      ),
    },
  ];

  const session = selectedSession;
  const isClosedOrResolved = session?.status === 'closed' || session?.status === 'resolved';

  const allMessages = session ? [
    ...(session.description ? [{
      id: 'desc-0',
      sender: 'user' as const,
      text: session.description,
      timestamp: session.createdAt,
    }] : []),
    ...session.messages,
  ] : [];

  const renderMessage = (msg: { id: string; sender: string; text: string; timestamp: string }) => {
    if (!session) return null;
    if (msg.sender === 'system') {
      return (
        <div key={msg.id} style={{ display: 'flex', justifyContent: 'center', margin: '12px 0' }}>
          <Text style={{ fontSize: 13, color: '#8c8c8c', fontStyle: 'italic' }}>{msg.text}</Text>
        </div>
      );
    }
    const isMe = msg.sender === 'user';
    const senderName = isMe ? session.createdBy : (session.attendedBy || 'Agente de Soporte');
    const senderRole = isMe ? 'Cliente' : 'Soporte';
    const avatarBg = isMe ? '#1867FF' : '#52c41a';
    const initials = senderName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

    return (
      <div key={msg.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', marginBottom: 16 }}>
        {!isMe && (
          <div style={{
            width: 28, height: 28, borderRadius: '50%', background: avatarBg,
            color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 600, flexShrink: 0, marginRight: 8, marginTop: 4,
          }}>{initials}</div>
        )}
        <div style={{ maxWidth: '75%', display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
          <div style={{
            background: isMe ? '#f0f5ff' : '#f5f5f5',
            padding: '10px 14px',
            borderRadius: isMe ? '10px 10px 2px 10px' : '10px 10px 10px 2px',
          }}>
            <Text style={{ whiteSpace: 'pre-wrap', fontSize: 14, color: '#1a1a1a' }}>{msg.text}</Text>
          </div>
          <Text style={{ fontSize: 12, color: '#8c8c8c', marginTop: 3 }}>
            {senderName} · {senderRole} · {dayjs(msg.timestamp).format('HH:mm')}
          </Text>
        </div>
        {isMe && (
          <div style={{
            width: 28, height: 28, borderRadius: '50%', background: avatarBg,
            color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 600, flexShrink: 0, marginLeft: 8, marginTop: 4,
          }}>{initials}</div>
        )}
      </div>
    );
  };

  const showImpactPanel = session?.impact && isOperationalTicket(session.category);

  const sidebarTabs = [
    { key: 'info', label: 'Información' },
    { key: 'activity', label: 'Actividad' },
    { key: 'changes', label: 'Cambios' },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title="Tickets de soporte"
          searchBar={
            <Input
              placeholder="Buscar tickets..."
              prefix={<Search size={14} color="#bfbfbf" />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: 240 }}
              allowClear
              data-testid="input-search"
            />
          }
          primaryAction={{
            label: 'Nuevo ticket',
            onClick: () => navigate('/usuarios/soporte/nueva'),
            icon: <Plus size={16} />,
          }}
        />
      </div>

      <div style={{ padding: '0 24px 24px 24px', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Tabs
          activeKey={activeTab}
          onChange={(key) => setActiveTab(key)}
          items={[
            { key: 'open', label: 'Abiertos' },
            { key: 'resolved', label: 'Resueltos' },
          ]}
          style={{ marginBottom: 0, marginTop: -8 }}
          data-testid="tabs-filter"
        />

        <ModulePanel padding={0}>
          <Table
            className="module-table"
            columns={columns}
            dataSource={filteredSessions}
            rowKey="id"
            pagination={false}
            size="middle"
            onRow={(record) => ({
              onClick: () => {
                setSelectedSession(record);
                setSidebarTab('info');
              },
              style: { cursor: 'pointer' },
              'data-testid': `row-ticket-${record.id}`,
            })}
            rowClassName={(record) => record.id === selectedSession?.id ? 'ant-table-row-selected' : ''}
            data-testid="table-tickets"
          />
        </ModulePanel>
      </div>

      <Drawer
        open={!!selectedSession}
        onClose={() => { setSelectedSession(null); setNewMessage(''); }}
        width={720}
        title={null}
        closable={false}
        styles={{ body: { padding: 0, display: 'flex', flexDirection: 'column', height: '100%' } }}
        data-testid="drawer-ticket-detail"
      >
        {session && (() => {
          const status = statusConfig[session.status];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{
                padding: '12px 20px',
                borderBottom: '1px solid #f0f0f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: '#fff',
                flexShrink: 0,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                  <Button
                    type="text"
                    onClick={() => { setSelectedSession(null); setNewMessage(''); }}
                    style={{ padding: '4px 6px', display: 'flex', alignItems: 'center', flexShrink: 0 }}
                    data-testid="button-close-drawer"
                  >
                    <ArrowLeft size={16} color="#595959" />
                  </Button>
                  <Text style={{ fontSize: 15, fontWeight: 600, color: '#1a1a1a' }} ellipsis>
                    {session.subject}
                  </Text>
                </div>
                <Space size={8} style={{ flexShrink: 0 }}>
                  <Tag style={{ color: status.color, background: status.bg, border: 'none', borderRadius: 4, fontSize: 13, margin: 0 }}>
                    {status.label}
                  </Tag>
                  {!isClosedOrResolved && (
                    <Button
                      danger
                      size="small"
                      onClick={handleCloseTicket}
                      style={{ borderRadius: 6 }}
                      data-testid="button-close-ticket"
                    >
                      Cerrar ticket
                    </Button>
                  )}
                </Space>
              </div>

              <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                <div style={{
                  width: 280,
                  minWidth: 280,
                  background: '#fff',
                  borderRight: '1px solid #f0f0f0',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                }}>
                  <div style={{ display: 'flex', borderBottom: '1px solid #f0f0f0' }}>
                    {sidebarTabs.map(tab => (
                      <button
                        key={tab.key}
                        onClick={() => setSidebarTab(tab.key as any)}
                        style={{
                          flex: 1,
                          padding: '9px 6px',
                          border: 'none',
                          borderBottom: sidebarTab === tab.key ? '2px solid #1867FF' : '2px solid transparent',
                          background: 'transparent',
                          cursor: 'pointer',
                          fontSize: 13,
                          fontWeight: sidebarTab === tab.key ? 600 : 400,
                          color: sidebarTab === tab.key ? '#1867FF' : '#595959',
                        }}
                        data-testid={`tab-sidebar-${tab.key}`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div style={{ flex: 1, overflowY: 'auto' }}>
                    {sidebarTab === 'info' && (
                      <div>
                        <div style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0' }}>
                          <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 12 }}>Resumen</Text>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Text style={{ fontSize: 13, color: '#8c8c8c' }}>Estado</Text>
                              <Tag style={{ color: status.color, background: status.bg, border: 'none', borderRadius: 4, fontSize: 12, margin: 0 }}>
                                {status.label}
                              </Tag>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Text style={{ fontSize: 13, color: '#8c8c8c' }}>Módulo</Text>
                              <Text style={{ fontSize: 13 }}>{session.module ? MODULE_LABELS[session.module] || session.module : '—'}</Text>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Text style={{ fontSize: 13, color: '#8c8c8c' }}>Categoría</Text>
                              <Text style={{ fontSize: 13 }}>{session.category}</Text>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Text style={{ fontSize: 13, color: '#8c8c8c' }}>ID</Text>
                              <Space size={4}>
                                <Text style={{ fontSize: 13, color: '#1867FF', fontWeight: 500 }}>{session.sessionCode}</Text>
                                <Tooltip title={codeCopied ? 'Copiado' : 'Copiar'}>
                                  <Button
                                    type="text"
                                    size="small"
                                    onClick={handleCopyCode}
                                    style={{ padding: '0 4px', height: 18 }}
                                    icon={codeCopied ? <Check size={11} color="#52c41a" /> : <Copy size={11} color="#8c8c8c" />}
                                    data-testid="button-copy-code"
                                  />
                                </Tooltip>
                              </Space>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <Text style={{ fontSize: 13, color: '#8c8c8c' }}>Creado</Text>
                              <div style={{ textAlign: 'right' }}>
                                <Text style={{ fontSize: 13, display: 'block' }}>{session.createdBy}</Text>
                                <Text style={{ fontSize: 11, color: '#8c8c8c' }}>{dayjs(session.createdAt).format('DD MMM YYYY, HH:mm')}</Text>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0' }}>
                          <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 12 }}>Asignación</Text>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={{ fontSize: 13, color: '#8c8c8c' }}>Atendido por</Text>
                            <Text style={{ fontSize: 13, color: session.attendedBy ? '#1a1a1a' : '#faad14', fontWeight: session.attendedBy ? 400 : 500 }}>
                              {session.attendedBy || 'Sin asignar'}
                            </Text>
                          </div>
                        </div>

                        {showImpactPanel && session.impact && (
                          <div style={{ padding: '14px 16px' }}>
                            <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 12 }}>Contexto / Impacto</Text>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text style={{ fontSize: 13, color: '#8c8c8c' }}>Tipo</Text>
                                <Text style={{ fontSize: 13 }}>{session.impact.incidentType}</Text>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text style={{ fontSize: 13, color: '#8c8c8c' }}>Alcance</Text>
                                <Tag color="blue" style={{ fontSize: 12, margin: 0 }}>
                                  {session.impact.scopeType === 'org' ? 'Toda la cuenta' :
                                   session.impact.scopeType === 'fleet' ? session.impact.fleetName :
                                   session.impact.scopeType === 'units' ? 'Unidades específicas' : 'Por confirmar'}
                                </Tag>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text style={{ fontSize: 13, color: '#8c8c8c' }}>Unidades</Text>
                                {session.impact.unknown ? (
                                  <Text style={{ fontSize: 13, color: '#8c8c8c', fontStyle: 'italic' }}>Por confirmar</Text>
                                ) : (
                                  <Space size={4}>
                                    <span style={{
                                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                      width: 20, height: 20, borderRadius: '50%',
                                      background: (session.impact.affectedUnitsCount || 0) > 0 ? '#ff4d4f' : '#8c8c8c',
                                      color: '#fff', fontSize: 11, fontWeight: 600,
                                    }}>
                                      {session.impact.affectedUnitsCount || 0}
                                    </span>
                                  </Space>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {sidebarTab === 'activity' && (
                      <div style={{ padding: '14px 16px' }}>
                        <Timeline
                          items={session.logs.map(log => ({
                            dot: logIconMap[log.type] || <Info size={12} />,
                            children: (
                              <>
                                <Text strong style={{ fontSize: 13 }}>{log.message}</Text>
                                <br />
                                <Text style={{ fontSize: 11, color: '#8c8c8c' }}>
                                  {dayjs(log.timestamp).format('DD/MM/YYYY HH:mm')} · {log.user || 'Sistema'}
                                </Text>
                              </>
                            ),
                          }))}
                        />
                      </div>
                    )}

                    {sidebarTab === 'changes' && (
                      <div style={{ padding: '14px 16px' }}>
                        {session.changes.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {session.changes.map(change => (
                              <div key={change.id} style={{
                                padding: '8px 10px', background: '#fafafa', borderRadius: 6, border: '1px solid #f0f0f0',
                              }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                  <Tag style={{ fontSize: 11 }}>{change.entity}</Tag>
                                  <Text style={{ fontSize: 11, color: '#8c8c8c' }}>{dayjs(change.timestamp).format('DD/MM HH:mm')}</Text>
                                </div>
                                <Text style={{ fontSize: 13 }}>
                                  <Text strong>{change.field}</Text>: <Text type="secondary">{change.before}</Text> → <Text strong>{change.after}</Text>
                                </Text>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div style={{ textAlign: 'center', padding: 30 }}>
                            <Text style={{ fontSize: 13, color: '#8c8c8c' }}>No hay cambios registrados.</Text>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff', overflow: 'hidden' }}>
                  <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px 12px' }}>
                    {isClosedOrResolved && (
                      <div style={{
                        background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 8,
                        padding: '10px 14px', marginBottom: 12,
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      }}>
                        <Text style={{ fontSize: 13, color: '#389e0d' }}>Este ticket ha sido resuelto.</Text>
                        <Button size="small" onClick={handleReopen} style={{ borderRadius: 6 }} data-testid="button-reopen">
                          Reabrir
                        </Button>
                      </div>
                    )}
                    {allMessages.map(renderMessage)}
                    <div ref={messagesEndRef} />
                  </div>

                  {!isClosedOrResolved && (
                    <div style={{
                      borderTop: '1px solid #f0f0f0', padding: '10px 20px',
                      display: 'flex', gap: 8, alignItems: 'center', background: '#fff', flexShrink: 0,
                    }}>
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
                        style={{ borderRadius: 8, height: 38, fontSize: 14 }}
                        data-testid="input-message"
                      />
                      <Button
                        type="primary"
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim()}
                        style={{ borderRadius: 8, height: 38, background: '#1867FF', borderColor: '#1867FF', paddingLeft: 16, paddingRight: 16 }}
                        icon={<Send size={14} />}
                        data-testid="button-send"
                      >
                        Enviar
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
      </Drawer>
    </div>
  );
};

export default MyTickets;
