import React, { useState } from 'react';
import { Typography, Button, Table, Tag, Space, Input, Select } from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { useSupportSessionsStore, TicketStatus, TicketPriority } from '../../lib/supportSessionsStore';
import { DevWrap } from '../../components/dev/DevWrap';

const { Text } = Typography;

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

const SupportSessionsList: React.FC = () => {
  const navigate = useNavigate();
  const sessions = useSupportSessionsStore((state) => state.sessions);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<string | null>(null);

  const filteredSessions = sessions.filter(session => {
    const matchesSearch = 
      session.sessionCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.createdBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (session.attendedBy?.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter ? session.status === statusFilter : true;
    const matchesPriority = priorityFilter ? session.priority === priorityFilter : true;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const columns = [
    {
      title: 'Ticket',
      dataIndex: 'sessionCode',
      key: 'sessionCode',
      width: 100,
      sorter: (a: any, b: any) => a.sessionCode.localeCompare(b.sessionCode),
      render: (code: string, record: any) => (
        <a onClick={() => navigate(`/usuarios/soporte/${record.id}`)} style={{ fontWeight: 500 }}>
          {code}
        </a>
      )
    },
    {
      title: 'Asunto',
      dataIndex: 'subject',
      key: 'subject',
      ellipsis: true,
      sorter: (a: any, b: any) => a.subject.localeCompare(b.subject),
      render: (subject: string) => (
        <Text strong ellipsis>{subject}</Text>
      )
    },
    {
      title: 'Categoría',
      dataIndex: 'category',
      key: 'category',
      width: 140,
      filters: [
        { text: 'Incidencia', value: 'Incidencia' },
        { text: 'Configuración', value: 'Configuración' },
        { text: 'Datos', value: 'Datos' },
        { text: 'Reportes', value: 'Reportes' },
        { text: 'Otro', value: 'Otro' },
      ],
      onFilter: (value: any, record: any) => record.category === value,
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      sorter: (a: any, b: any) => a.status.localeCompare(b.status),
      render: (status: TicketStatus) => {
        const config = statusConfig[status];
        return (
          <Tag color={config.color}>
            {config.label}
          </Tag>
        );
      }
    },
    {
      title: 'Prioridad',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      sorter: (a: any, b: any) => a.priority.localeCompare(b.priority),
      render: (priority: TicketPriority) => {
        const config = priorityConfig[priority];
        return (
          <Tag color={config.color}>
            {config.label}
          </Tag>
        );
      }
    },
    {
      title: 'Última actividad',
      dataIndex: 'lastActivityAt',
      key: 'lastActivityAt',
      width: 150,
      sorter: (a: any, b: any) => new Date(a.lastActivityAt).getTime() - new Date(b.lastActivityAt).getTime(),
      render: (date: string) => {
        const d = new Date(date);
        return (
          <Text type="secondary">
            {d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })} {d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
          </Text>
        );
      }
    },
    {
      title: 'Creada por',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 120,
      sorter: (a: any, b: any) => a.createdBy.localeCompare(b.createdBy),
    },
    {
      title: 'Atendida por',
      dataIndex: 'attendedBy',
      key: 'attendedBy',
      width: 160,
      sorter: (a: any, b: any) => (a.attendedBy || '').localeCompare(b.attendedBy || ''),
      render: (name: string | undefined) => name || <Text type="secondary">—</Text>
    }
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title="Tickets de soporte" 
          searchBar={
            <Input
              placeholder="Buscar tickets..."
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: 240 }}
              allowClear
            />
          }
          primaryAction={{
            label: 'Nuevo ticket de soporte',
            onClick: () => navigate('/usuarios/soporte/nueva'),
            icon: <PlusOutlined />
          }}
        />
        <div style={{ marginTop: 16, display: 'flex', gap: 16 }}>
          <Select 
            placeholder="Filtrar por Estado" 
            style={{ width: 200 }} 
            allowClear
            onChange={setStatusFilter}
            options={[
              { label: 'Abierto', value: 'open' },
              { label: 'En espera', value: 'waiting' },
              { label: 'Resuelto', value: 'resolved' },
              { label: 'Cerrado', value: 'closed' },
            ]}
          />
          <Select 
            placeholder="Filtrar por Prioridad" 
            style={{ width: 200 }} 
            allowClear
            onChange={setPriorityFilter}
            options={[
              { label: 'Baja', value: 'low' },
              { label: 'Media', value: 'medium' },
              { label: 'Alta', value: 'high' },
            ]}
          />
        </div>
      </div>
      
      <div style={{ flex: 1, padding: '24px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          <DevWrap name="SessionsTable" id="sessions.table" file="pages/config/SupportSessionsList.tsx">
          <Table 
            className="module-table"
            columns={columns}
            dataSource={filteredSessions}
            rowKey="id"
            pagination={false}
          />
          </DevWrap>
        </ModulePanel>
      </div>
    </div>
  );
};

export default SupportSessionsList;
