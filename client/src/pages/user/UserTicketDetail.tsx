import React, { useState, useEffect, useRef } from 'react';
import { Typography, Button, Tag, Space, Timeline, Table, Input, Alert, Tooltip, Modal, Dropdown } from 'antd';
import { ArrowLeft, Plus, UserCheck, Info, XCircle, Send, Copy, Check, CircleAlert, Users, Paperclip, X, FileText, Image as ImageIcon, Shield, Clock, MoreHorizontal } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { useSupportSessionsStore, TicketStatus, isOperationalTicket, MOCK_UNITS } from '../../lib/supportSessionsStore';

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

const UserTicketDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { sessions, updateSession, addMessage, addLog } = useSupportSessionsStore();
  const session = sessions.find(s => s.id === id);

  const [sidebarTab, setSidebarTab] = useState<'info' | 'activity' | 'changes'>('info');
  const [newMessage, setNewMessage] = useState('');
  const [codeCopied, setCodeCopied] = useState(false);
  const [unitsModalOpen, setUnitsModalOpen] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [attachModalOpen, setAttachModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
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
        <Button style={{ marginTop: 16 }} onClick={() => navigate('/soporte')} data-testid="button-back-list">
          Volver a mis tickets
        </Button>
      </div>
    );
  }

  const status = statusConfig[session.status];
  const isClosedOrResolved = session.status === 'closed' || session.status === 'resolved';

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    addMessage(session.id, { sender: 'user', text: newMessage.trim() });
    setNewMessage('');
  };

  const handleReopen = () => {
    Modal.confirm({
      title: '¿Reabrir este ticket?',
      content: 'El ticket pasará al listado de tickets abiertos y será asignado al primer agente disponible.',
      okText: 'Sí, reabrir',
      cancelText: 'Cancelar',
      onOk: () => {
        updateSession(session.id, { status: 'open' });
        addLog(session.id, { type: 'system', message: 'Ticket reabierto por el usuario' });
        addMessage(session.id, { sender: 'system', text: 'Ticket reabierto por el usuario. Será asignado al primer agente disponible.' });
      }
    });
  };

  const handleCloseTicket = () => {
    Modal.confirm({
      title: '¿Cerrar este ticket?',
      content: 'El ticket será marcado como cerrado. Si necesitas ayuda nuevamente, podrás reabrirlo más adelante.',
      okText: 'Sí, cerrar',
      cancelText: 'Cancelar',
      okButtonProps: { danger: true },
      onOk: () => {
        updateSession(session.id, { status: 'closed', endedAt: new Date().toISOString() });
        addMessage(session.id, { sender: 'system', text: 'Ticket cerrado por el usuario' });
        addLog(session.id, { type: 'ended', message: 'Ticket cerrado por el usuario' });
      }
    });
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(session.sessionCode);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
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

  const sidebarTabs = [
    { key: 'info', label: 'Información' },
    { key: 'activity', label: 'Actividad' },
    { key: 'changes', label: 'Cambios' },
  ];

  const renderMessage = (msg: { id: string; sender: string; text: string; timestamp: string }) => {
    if (msg.sender === 'system') {
      return (
        <div key={msg.id} style={{ display: 'flex', justifyContent: 'center', margin: '16px 0' }}>
          <Text style={{ fontSize: 14, color: '#8c8c8c', fontStyle: 'italic' }}>{msg.text}</Text>
        </div>
      );
    }

    const isMe = msg.sender === 'user';
    const senderName = isMe ? session.createdBy : (session.attendedBy || 'Agente de Soporte');
    const senderRole = isMe ? 'Cliente' : 'Soporte';
    const avatarBg = isMe ? '#1867FF' : '#52c41a';
    const initials = senderName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

    return (
      <div key={msg.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', marginBottom: 20 }}>
        {!isMe && (
          <div style={{
            width: 32, height: 32, borderRadius: '50%', background: avatarBg,
            color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 600, flexShrink: 0, marginRight: 10, marginTop: 4,
          }}>{initials}</div>
        )}
        <div style={{ maxWidth: '70%', display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
          <div style={{
            background: isMe ? '#f0f5ff' : '#f5f5f5',
            padding: '12px 16px',
            borderRadius: isMe ? '10px 10px 2px 10px' : '10px 10px 10px 2px',
          }}>
            <Text style={{ whiteSpace: 'pre-wrap', fontSize: 14, color: '#1a1a1a' }}>{msg.text}</Text>
          </div>
          <Text style={{ fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>
            {senderName} · {senderRole} · {dayjs(msg.timestamp).format('HH:mm')}
          </Text>
        </div>
        {isMe && (
          <div style={{
            width: 32, height: 32, borderRadius: '50%', background: avatarBg,
            color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 600, flexShrink: 0, marginLeft: 10, marginTop: 4,
          }}>{initials}</div>
        )}
      </div>
    );
  };

  const showImpactPanel = session.impact && isOperationalTicket(session.category);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fafafa' }}>
      <div style={{
        padding: '12px 24px',
        background: '#fff',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button
            type="text"
            onClick={() => navigate('/soporte')}
            style={{ width: 36, height: 36, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #d9d9d9', borderRadius: 6 }}
            data-testid="button-back"
          >
            <ArrowLeft size={18} color="#595959" />
          </Button>
          <Text style={{ fontSize: 16, fontWeight: 600, color: '#1a1a1a' }}>
            {session.subject}
          </Text>
        </div>
        <Space size={8}>
          {isClosedOrResolved && (
            <Button
              onClick={handleReopen}
              style={{ borderRadius: 6 }}
              data-testid="button-reopen"
            >
              Reabrir
            </Button>
          )}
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

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{
          width: 459,
          minWidth: 459,
          background: '#fff',
          borderRight: '1px solid #f0f0f0',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>
          <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid #f0f0f0', margin: '0 16px', paddingLeft: 0 }}>
            {sidebarTabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setSidebarTab(tab.key as any)}
                style={{
                  padding: '12px 16px',
                  border: 'none',
                  borderBottom: sidebarTab === tab.key ? '2px solid #1867FF' : '2px solid transparent',
                  background: 'transparent',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: sidebarTab === tab.key ? 500 : 400,
                  color: sidebarTab === tab.key ? '#1867FF' : '#595959',
                  marginBottom: -1,
                }}
                data-testid={`tab-${tab.key}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 0 }}>
            {sidebarTab === 'info' && (
              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ border: '1px solid #f0f0f0', borderRadius: 10, padding: '18px 20px', background: '#fff' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                    <Info size={16} color="#595959" />
                    <Text strong style={{ fontSize: 14 }}>Resumen</Text>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', rowGap: 14, alignItems: 'center' }}>
                    <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Estado</Text>
                    <Tag style={{ color: status.color, background: status.bg, border: 'none', borderRadius: 4, fontSize: 14, margin: 0, width: 'fit-content' }}>
                      {status.label}
                    </Tag>

                    <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Módulo</Text>
                    <Text style={{ fontSize: 14 }}>{session.module ? MODULE_LABELS[session.module] || session.module : '—'}</Text>

                    <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Categoría</Text>
                    <Text style={{ fontSize: 14 }}>{session.category}</Text>

                    <Text style={{ fontSize: 14, color: '#8c8c8c' }}>ID</Text>
                    <Space size={4}>
                      <Text style={{ fontSize: 14, color: '#1867FF', fontWeight: 500 }}>{session.sessionCode}</Text>
                      <Tooltip title={codeCopied ? 'Copiado' : 'Copiar'}>
                        <Button
                          type="text"
                          size="small"
                          onClick={handleCopyCode}
                          style={{ padding: '0 4px', height: 20 }}
                          icon={codeCopied ? <Check size={12} color="#52c41a" /> : <Copy size={12} color="#8c8c8c" />}
                          data-testid="button-copy-code"
                        />
                      </Tooltip>
                    </Space>

                    <Text style={{ fontSize: 14, color: '#8c8c8c', alignSelf: 'start', paddingTop: 2 }}>Creado</Text>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {(() => {
                        const creatorInitials = session.createdBy.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
                        return (
                          <span style={{
                            width: 26, height: 26, borderRadius: '50%', background: '#1867FF',
                            color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 10, fontWeight: 600, flexShrink: 0,
                          }}>{creatorInitials}</span>
                        );
                      })()}
                      <div>
                        <Text style={{ fontSize: 14, display: 'block' }}>{session.createdBy}</Text>
                        <Text style={{ fontSize: 12, color: '#8c8c8c' }}>{dayjs(session.createdAt).format('DD MMM YYYY, HH:mm')}</Text>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ border: '1px solid #f0f0f0', borderRadius: 10, padding: '18px 20px', background: '#fff' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                    <Users size={16} color="#595959" />
                    <Text strong style={{ fontSize: 14 }}>Asignación</Text>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', rowGap: 14, alignItems: 'center' }}>
                    <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Atendido por</Text>
                    {session.attendedBy ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {(() => {
                          const agentInitials = session.attendedBy.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
                          return (
                            <span style={{
                              width: 26, height: 26, borderRadius: '50%', background: '#52c41a',
                              color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 10, fontWeight: 600, flexShrink: 0,
                            }}>{agentInitials}</span>
                          );
                        })()}
                        <Text style={{ fontSize: 14 }}>{session.attendedBy}</Text>
                      </div>
                    ) : (
                      <Text style={{ fontSize: 14, color: '#faad14', fontWeight: 500 }}>Sin asignar</Text>
                    )}
                  </div>
                </div>

                {showImpactPanel && session.impact && (
                  <div style={{ border: '1px solid #f0f0f0', borderRadius: 10, padding: '18px 20px', background: '#fff' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                      <CircleAlert size={16} color="#595959" />
                      <Text strong style={{ fontSize: 14 }}>Contexto / Impacto</Text>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', rowGap: 14, alignItems: 'center' }}>
                      <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Unidades afectadas</Text>
                      {session.impact.unknown ? (
                        <Text style={{ fontSize: 14, color: '#8c8c8c', fontStyle: 'italic' }}>Por confirmar</Text>
                      ) : (
                        <Space size={8}>
                          <Text style={{ fontSize: 14, fontWeight: 600 }}>{session.impact.affectedUnitsCount || 0}</Text>
                          {session.impact.affectedUnitIds.length > 0 && (
                            <a
                              onClick={() => setUnitsModalOpen(true)}
                              style={{ fontSize: 14, color: '#1867FF', cursor: 'pointer' }}
                              data-testid="link-view-units"
                            >
                              Ver unidades
                            </a>
                          )}
                        </Space>
                      )}

                      <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Flota / Grupo</Text>
                      <Text style={{ fontSize: 14 }}>
                        {session.impact.scopeType === 'org' ? 'Toda la cuenta' :
                         session.impact.scopeType === 'fleet' ? session.impact.fleetName :
                         session.impact.scopeType === 'units' ? 'Específicas' : 'Por confirmar'}
                      </Text>

                      {session.impact.lastReportAgoText && (
                        <>
                          <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Último reporte</Text>
                          <Text style={{ fontSize: 14 }}>{session.impact.lastReportAgoText}</Text>
                        </>
                      )}

                      <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Tipo</Text>
                      <Text style={{ fontSize: 14 }}>{session.impact.incidentType}</Text>
                    </div>
                  </div>
                )}

                {session.impact && session.impact.affectedUnitIds.length > 0 && (
                  <Modal
                    open={unitsModalOpen}
                    onCancel={() => setUnitsModalOpen(false)}
                    title="Unidades afectadas"
                    footer={null}
                    width={400}
                    data-testid="modal-units"
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 400, overflowY: 'auto', paddingTop: 8 }}>
                      {session.impact.affectedUnitIds.map(uid => {
                        const unit = MOCK_UNITS.find(u => u.id === uid);
                        return (
                          <div key={uid} style={{
                            padding: '10px 14px',
                            background: '#fafafa',
                            borderRadius: 8,
                            border: '1px solid #f0f0f0',
                            fontSize: 14,
                          }}>
                            {unit?.name || uid}
                          </div>
                        );
                      })}
                    </div>
                  </Modal>
                )}

                {(() => {
                  const ta = session.tempAccess;
                  if (!ta || !ta.enabled) return null;

                  const accessStatusConfig: Record<string, { label: string; color: string; bg: string }> = {
                    pending: { label: 'Pendiente', color: '#d46b08', bg: '#fff7e6' },
                    active: { label: 'Activo', color: '#389e0d', bg: '#f6ffed' },
                    expired: { label: 'Expirado', color: '#8c8c8c', bg: '#fafafa' },
                    revoked: { label: 'Revocado', color: '#cf1322', bg: '#fff1f0' },
                  };

                  const cfg = accessStatusConfig[ta.status] || accessStatusConfig.pending;

                  const handleRevoke = () => {
                    Modal.confirm({
                      title: '¿Revocar acceso temporal?',
                      content: 'El equipo de soporte perderá acceso inmediatamente a los datos de tu organización.',
                      okText: 'Sí, revocar',
                      cancelText: 'Cancelar',
                      okButtonProps: { danger: true },
                      onOk: () => {
                        updateSession(session.id, {
                          tempAccess: {
                            ...ta,
                            status: 'revoked',
                            revokedAt: new Date().toISOString(),
                          }
                        });
                        addLog(session.id, {
                          type: 'system',
                          message: 'Acceso temporal revocado por el usuario',
                        });
                        addMessage(session.id, {
                          sender: 'system',
                          text: 'El acceso temporal a datos ha sido revocado por el usuario.',
                        });
                      }
                    });
                  };

                  const handleRestore = () => {
                    updateSession(session.id, {
                      tempAccess: {
                        ...ta,
                        status: 'active',
                        revokedAt: undefined,
                        activatedAt: new Date().toISOString(),
                        expiresAt: new Date(Date.now() + ta.duration * 3600000).toISOString(),
                      }
                    });
                    addLog(session.id, {
                      type: 'system',
                      message: 'Acceso temporal restaurado por el usuario',
                    });
                    addMessage(session.id, {
                      sender: 'system',
                      text: 'El acceso temporal a datos ha sido restaurado por el usuario.',
                    });
                  };

                  const expiresText = ta.expiresAt
                    ? (() => {
                        const diff = new Date(ta.expiresAt).getTime() - Date.now();
                        if (diff <= 0) return 'Expirado';
                        const mins = Math.floor(diff / 60000);
                        if (mins < 60) return `${mins} min`;
                        const hrs = Math.floor(mins / 60);
                        return `${hrs}h ${mins % 60}min`;
                      })()
                    : null;

                  return (
                    <div style={{ border: '1px solid #f0f0f0', borderRadius: 10, padding: '18px 20px', background: '#fff' }} data-wt="support.ticketDetail.tempAccess.status">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Shield size={16} color="#595959" />
                          <Text strong style={{ fontSize: 14 }}>Acceso temporal</Text>
                        </div>
                        {(ta.status === 'active' || ta.status === 'pending') && (
                          <Button
                            danger
                            size="small"
                            onClick={handleRevoke}
                            style={{ borderRadius: 6 }}
                            data-testid="button-revoke-access"
                            data-wt="support.ticketDetail.tempAccess.revoke"
                          >
                            Revocar acceso
                          </Button>
                        )}
                        {(ta.status === 'revoked' || ta.status === 'expired') && (
                          <Dropdown
                            menu={{
                              items: [
                                {
                                  key: 'restore',
                                  label: 'Restaurar acceso temporal',
                                  onClick: handleRestore,
                                },
                              ],
                            }}
                            trigger={['click']}
                            placement="bottomRight"
                          >
                            <Button
                              type="text"
                              size="small"
                              icon={<MoreHorizontal size={16} color="#595959" />}
                              style={{ borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                              data-testid="button-temp-access-menu"
                            />
                          </Dropdown>
                        )}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', rowGap: 14, alignItems: 'center' }}>
                        <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Estado</Text>
                        <Tag style={{ color: cfg.color, background: cfg.bg, border: 'none', borderRadius: 4, fontSize: 14, margin: 0, width: 'fit-content' }}>
                          {cfg.label}
                        </Tag>

                        <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Consentimiento</Text>
                        <Text style={{ fontSize: 14, color: '#389e0d', fontWeight: 500 }}>Sí</Text>

                        {ta.status === 'active' && expiresText && (
                          <>
                            <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Expira en</Text>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <Clock size={14} color="#1867FF" />
                              <Text style={{ fontSize: 14, fontWeight: 500 }}>{expiresText}</Text>
                            </div>
                          </>
                        )}

                        <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Módulos</Text>
                        <Text style={{ fontSize: 14 }}>
                          {ta.modules.map(m => m.charAt(0).toUpperCase() + m.slice(1)).join(', ')}
                        </Text>

                        <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Duración</Text>
                        <Text style={{ fontSize: 14 }}>{ta.duration}h</Text>

                        {ta.note && (
                          <>
                            <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Nota</Text>
                            <Text style={{ fontSize: 14 }}>{ta.note}</Text>
                          </>
                        )}
                      </div>

                      {ta.status === 'pending' && (
                        <div style={{ marginTop: 14, padding: '10px 14px', background: '#fff7e6', borderRadius: 8, border: '1px solid #ffd591' }}>
                          <Text style={{ fontSize: 13, color: '#d46b08' }}>Cuando soporte tome el ticket, verás aquí el estado y tiempo restante.</Text>
                        </div>
                      )}

                    </div>
                  );
                })()}
              </div>
            )}

            {sidebarTab === 'activity' && (
              <div style={{ padding: '16px 20px' }}>
                <Timeline
                  items={session.logs.map(log => ({
                    dot: logIconMap[log.type] || <Info size={14} />,
                    children: (
                      <>
                        <Text strong style={{ fontSize: 14 }}>{log.message}</Text>
                        <br />
                        <Text style={{ fontSize: 12, color: '#8c8c8c' }}>
                          {dayjs(log.timestamp).format('DD/MM/YYYY HH:mm')} · {log.user || 'Sistema'}
                        </Text>
                      </>
                    ),
                  }))}
                />
              </div>
            )}

            {sidebarTab === 'changes' && (
              <div style={{ padding: '16px 20px' }}>
                {session.changes.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {session.changes.map(change => (
                      <div key={change.id} style={{
                        padding: '10px 12px',
                        background: '#fafafa',
                        borderRadius: 8,
                        border: '1px solid #f0f0f0',
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <Tag style={{ fontSize: 12 }}>{change.entity}</Tag>
                          <Text style={{ fontSize: 12, color: '#8c8c8c' }}>{dayjs(change.timestamp).format('DD/MM HH:mm')}</Text>
                        </div>
                        <Text style={{ fontSize: 14 }}>
                          <Text strong>{change.field}</Text>: <Text type="secondary">{change.before}</Text> → <Text strong>{change.after}</Text>
                        </Text>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: 40 }}>
                    <Text style={{ fontSize: 14, color: '#8c8c8c' }}>No hay cambios registrados.</Text>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fafafa', overflow: 'hidden' }}>
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px 24px 16px' }}>
            {allMessages.map(renderMessage)}
            <div ref={messagesEndRef} />
          </div>

          {!isClosedOrResolved && (
            <div style={{ borderTop: '1px solid #f0f0f0', background: '#fff' }}>
              {attachments.length > 0 && (
                <div style={{ padding: '8px 24px 0', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {attachments.map((file, idx) => {
                    const isImage = file.type.startsWith('image/');
                    return (
                      <div key={idx} style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        background: '#f5f5f5', borderRadius: 6, padding: '4px 10px',
                        fontSize: 13, color: '#595959', maxWidth: 200,
                      }}>
                        {isImage ? <ImageIcon size={14} color="#1867FF" /> : <FileText size={14} color="#595959" />}
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                        <X
                          size={14}
                          color="#8c8c8c"
                          style={{ cursor: 'pointer', flexShrink: 0 }}
                          onClick={() => setAttachments(prev => prev.filter((_, i) => i !== idx))}
                          data-testid={`button-remove-attachment-${idx}`}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
              <div style={{
                padding: '12px 24px',
                display: 'flex',
                gap: 10,
                alignItems: 'center',
              }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv"
                  multiple
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    if (e.target.files) {
                      setAttachments(prev => [...prev, ...Array.from(e.target.files!)]);
                    }
                    e.target.value = '';
                  }}
                  data-testid="input-file-upload"
                />
                <Tooltip title="Adjuntar archivo">
                  <Button
                    type="text"
                    icon={<Paperclip size={18} color="#595959" />}
                    onClick={() => fileInputRef.current?.click()}
                    style={{ borderRadius: 8, height: 40, width: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}
                    data-testid="button-attach-file"
                  />
                </Tooltip>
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
                  style={{ borderRadius: 8, height: 40, fontSize: 14 }}
                  data-testid="input-message"
                />
                <Button
                  type="primary"
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() && attachments.length === 0}
                  style={{ borderRadius: 8, height: 40, background: '#1867FF', borderColor: '#1867FF', paddingLeft: 20, paddingRight: 20 }}
                  icon={<Send size={14} />}
                  data-testid="button-send"
                >
                  Enviar
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserTicketDetail;
