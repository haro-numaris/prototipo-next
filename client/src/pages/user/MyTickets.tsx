import React, { useState } from 'react';
import { Typography, Button, Tag, Table, Input, Tabs } from 'antd';
import { Plus, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { useSupportSessionsStore, TicketStatus, SupportSession } from '../../lib/supportSessionsStore';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

const { Text } = Typography;

const statusConfig: Record<TicketStatus, { label: string; color: string; bg: string }> = {
  open: { label: 'Abierto', color: '#1867FF', bg: '#e6f7ff' },
  waiting: { label: 'En espera', color: '#d48806', bg: '#fffbe6' },
  resolved: { label: 'Resuelto', color: '#389e0d', bg: '#f6ffed' },
  closed: { label: 'Cerrado', color: '#595959', bg: '#f5f5f5' },
};

const MyTickets: React.FC = () => {
  const navigate = useNavigate();
  const { sessions } = useSupportSessionsStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<string>('open');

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
              onClick: () => navigate(`/usuarios/soporte/${record.id}`),
              style: { cursor: 'pointer' },
              'data-testid': `row-ticket-${record.id}`,
            })}
            data-testid="table-tickets"
          />
        </ModulePanel>
      </div>
    </div>
  );
};

export default MyTickets;
