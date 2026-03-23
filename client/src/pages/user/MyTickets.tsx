import React, { useState } from 'react';
import { Typography, Button, Tag, Tabs } from 'antd';
import { MessageSquare, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSupportSessionsStore, TicketStatus } from '../../lib/supportSessionsStore';

const { Text } = Typography;

const statusConfig: Record<TicketStatus, { label: string; color: string; bg: string }> = {
  open: { label: 'Abierto', color: '#1867FF', bg: '#e6f7ff' },
  waiting: { label: 'En espera', color: '#d48806', bg: '#fffbe6' },
  resolved: { label: 'Resuelto', color: '#389e0d', bg: '#f6ffed' },
  closed: { label: 'Cerrado', color: '#595959', bg: '#f5f5f5' },
};

const formatRelativeTime = (dateStr: string): string => {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'ahora';
  if (diffMin < 60) return `hace ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `hace ${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  return `hace ${diffDays}d`;
};

const MyTickets: React.FC = () => {
  const navigate = useNavigate();
  const sessions = useSupportSessionsStore((state) => state.sessions);
  const [activeTab, setActiveTab] = useState('open');

  const filteredSessions = sessions.filter(session => {
    if (activeTab === 'open') return session.status === 'open' || session.status === 'waiting';
    if (activeTab === 'resolved') return session.status === 'resolved' || session.status === 'closed';
    return true;
  });

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fafafa' }}>
      <div style={{ 
        padding: '20px 24px', 
        background: '#fff', 
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: '#1a1a1a' }} data-testid="text-page-title">
          Soporte
        </Text>
        <Button
          type="primary"
          icon={<Plus size={16} />}
          onClick={() => navigate('/usuarios/soporte/nueva')}
          style={{ background: '#2f54eb', borderColor: '#2f54eb', borderRadius: 6 }}
          data-testid="button-new-ticket"
        >
          Nuevo ticket
        </Button>
      </div>

      <div style={{ padding: '0 24px' }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            data-testid="tabs-filter"
            items={[
              { key: 'open', label: 'Abiertos' },
              { key: 'resolved', label: 'Resueltos' },
              { key: 'all', label: 'Todos' },
            ]}
            style={{ marginBottom: 0 }}
          />
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '16px 24px' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filteredSessions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <MessageSquare size={48} color="#d9d9d9" style={{ marginBottom: 16 }} />
              <Text style={{ display: 'block', fontSize: 16, color: '#595959', marginBottom: 16 }}>
                No tienes tickets abiertos
              </Text>
              <Button
                type="primary"
                onClick={() => navigate('/usuarios/soporte/nueva')}
                style={{ background: '#2f54eb', borderColor: '#2f54eb', borderRadius: 6 }}
                data-testid="button-create-empty"
              >
                Crear ticket
              </Button>
            </div>
          ) : (
            filteredSessions.map(session => {
              const status = statusConfig[session.status];
              const hasUnread = session.messages.some(m => m.sender === 'agent');
              return (
                <div
                  key={session.id}
                  onClick={() => navigate(`/usuarios/soporte/${session.id}`)}
                  style={{
                    background: '#fff',
                    border: '1px solid #f0f0f0',
                    borderRadius: 12,
                    padding: 16,
                    cursor: 'pointer',
                    transition: 'box-shadow 0.2s',
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}
                  data-testid={`card-ticket-${session.id}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <Text style={{ fontSize: 14, color: '#8c8c8c' }} data-testid={`text-code-${session.id}`}>
                      {session.sessionCode}
                    </Text>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {hasUnread && (
                        <span style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: '#1867FF',
                          display: 'inline-block',
                        }} />
                      )}
                      <Tag
                        style={{
                          color: status.color,
                          background: status.bg,
                          border: 'none',
                          borderRadius: 4,
                          fontSize: 14,
                          margin: 0,
                        }}
                      >
                        {status.label}
                      </Tag>
                    </div>
                  </div>
                  <Text strong style={{ fontSize: 15, color: '#1a1a1a', display: 'block', marginBottom: 6 }}>
                    {session.subject}
                  </Text>
                  <Text style={{ fontSize: 14, color: '#8c8c8c' }}>
                    {session.category} · {formatRelativeTime(session.lastActivityAt)}
                  </Text>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default MyTickets;
