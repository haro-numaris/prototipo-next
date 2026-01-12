import React, { useState } from 'react';
import { Typography, Button, Table, Tag, Space, Input } from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { useSupportSessionsStore, SessionStatus } from '../../lib/supportSessionsStore';

const { Text } = Typography;

const statusConfig: Record<SessionStatus, { label: string; color: string }> = {
  requested: { label: 'Solicitada', color: '#1890ff' },
  active: { label: 'Activa', color: '#52c41a' },
  ended: { label: 'Finalizada', color: '#8c8c8c' },
  expired: { label: 'Expirada', color: '#faad14' },
  cancelled: { label: 'Cancelada', color: '#ff4d4f' }
};

const SupportSessionsList: React.FC = () => {
  const navigate = useNavigate();
  const sessions = useSupportSessionsStore((state) => state.sessions);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSessions = sessions.filter(session => 
    session.sessionCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    session.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    session.createdBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (session.attendedBy?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const columns = [
    {
      title: 'Sesión',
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
      title: 'Motivo',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      sorter: (a: any, b: any) => a.description.localeCompare(b.description),
      render: (description: string) => (
        <Text ellipsis>
          {description}
        </Text>
      )
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      sorter: (a: any, b: any) => a.status.localeCompare(b.status),
      filters: [
        { text: 'Solicitada', value: 'requested' },
        { text: 'Activa', value: 'active' },
        { text: 'Finalizada', value: 'ended' },
        { text: 'Expirada', value: 'expired' },
        { text: 'Cancelada', value: 'cancelled' },
      ],
      onFilter: (value: any, record: any) => record.status === value,
      render: (status: SessionStatus) => {
        const config = statusConfig[status];
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: config.color, flexShrink: 0 }} />
            <span>{config.label}</span>
          </div>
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
      title: 'Expira',
      dataIndex: 'expiresAt',
      key: 'expiresAt',
      width: 110,
      sorter: (a: any, b: any) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime(),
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
          title="Sesiones de soporte" 
          extraAction={
            <Space>
              <Input
                placeholder="Buscar sesiones..."
                prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: 240 }}
                allowClear
              />
              <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/usuarios/soporte/nueva')}>
                Nueva sesión de soporte
              </Button>
            </Space>
          }
        />
      </div>
      
      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          <Table 
            className="module-table"
            columns={columns}
            dataSource={filteredSessions}
            rowKey="id"
            pagination={false}
          />
        </ModulePanel>
      </div>
    </div>
  );
};

export default SupportSessionsList;
