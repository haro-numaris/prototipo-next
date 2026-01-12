import React from 'react';
import { Typography, Button, Table, Tag, Space } from 'antd';
import { PlusOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { useSupportSessionsStore, SessionStatus } from '../../lib/supportSessionsStore';

const { Text } = Typography;

const statusConfig: Record<SessionStatus, { label: string; color: string }> = {
  requested: { label: 'Solicitada', color: 'blue' },
  active: { label: 'Activa', color: 'green' },
  ended: { label: 'Finalizada', color: 'default' },
  expired: { label: 'Expirada', color: 'orange' },
  cancelled: { label: 'Cancelada', color: 'red' }
};

const SupportSessionsList: React.FC = () => {
  const navigate = useNavigate();
  const sessions = useSupportSessionsStore((state) => state.sessions);

  const columns = [
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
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
        return <Tag color={config.color}>{config.label}</Tag>;
      }
    },
    {
      title: 'Motivo',
      key: 'reason',
      render: (_: any, record: any) => (
        <div>
          <a 
            onClick={() => navigate(`/usuarios/soporte/${record.id}`)}
            style={{ fontWeight: 600, display: 'block', color: '#1890ff', cursor: 'pointer' }}
          >
            {record.category}
          </a>
          <Text type="secondary" style={{ fontSize: 12 }} ellipsis>
            {record.description.length > 60 ? record.description.substring(0, 60) + '...' : record.description}
          </Text>
        </div>
      )
    },
    {
      title: 'Creada por',
      dataIndex: 'createdBy',
      key: 'createdBy',
    },
    {
      title: 'Perfil asignado',
      dataIndex: 'profileName',
      key: 'profileName',
      render: (name: string) => <Tag>{name}</Tag>
    },
    {
      title: 'Expira',
      dataIndex: 'expiresAt',
      key: 'expiresAt',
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
      render: (name: string | undefined) => name || <Text type="secondary">—</Text>
    },
    {
      title: '',
      key: 'actions',
      width: 100,
      render: (_: any, record: any) => (
        <Button 
          type="text" 
          icon={<EyeOutlined />}
          onClick={() => navigate(`/usuarios/soporte/${record.id}`)}
        >
          Ver
        </Button>
      )
    }
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title="Sesiones de soporte" 
          primaryAction={{
            label: 'Nueva sesión de soporte',
            onClick: () => navigate('/usuarios/soporte/nueva'),
            icon: <PlusOutlined />
          }}
        />
      </div>
      
      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          <Table 
            className="module-table"
            columns={columns}
            dataSource={sessions}
            rowKey="id"
            pagination={false}
          />
        </ModulePanel>
      </div>
    </div>
  );
};

export default SupportSessionsList;
