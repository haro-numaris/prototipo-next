import React, { useState, useEffect } from 'react';
import { Table, Button, Tag, Avatar, Typography, Space, Spin } from 'antd';
import { PlusOutlined, MoreOutlined, WarningOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

interface Rule {
  id: string;
  name: string;
  description: string | null;
  type: string;
  enabled: boolean;
  severity: string;
  responsibleEmail: string | null;
  responsibleName: string | null;
  responsibleAvatar: string | null;
  lastEventAt: string | null;
  createdAt: string;
  updatedAt: string;
}

const severityConfig: Record<string, { color: string; label: string }> = {
  'Alta': { color: '#ff4d4f', label: 'Alta' },
  'Media': { color: '#faad14', label: 'Media' },
  'Baja': { color: '#1890ff', label: 'Baja' },
  'Informativo': { color: '#52c41a', label: 'Informativo' },
};

const getAvatarColor = (email: string): string => {
  const colors = ['#1890ff', '#52c41a', '#faad14', '#ff4d4f', '#722ed1', '#13c2c2', '#eb2f96', '#fa8c16'];
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    hash = email.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

const getInitial = (email: string): string => {
  return email.charAt(0).toUpperCase();
};

const truncate = (text: string, maxLen: number): string => {
  if (text.length <= maxLen) return text;
  return text.substring(0, maxLen) + '...';
};

const RulesList: React.FC = () => {
  const navigate = useNavigate();
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRules = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/rules', { credentials: 'include' });
        if (response.ok) {
          const data: Rule[] = await response.json();
          setRules(data);
        }
      } catch (error) {
        console.error('Error fetching rules:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRules();
  }, []);

  const columns = [
    {
      title: 'Nombre',
      dataIndex: 'name',
      key: 'name',
      width: 180,
      render: (name: string, record: Rule) => (
        <a
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/reglas/${record.id}`);
          }}
          style={{ color: '#1890ff', fontWeight: 500, cursor: 'pointer' }}
          data-testid={`link-rule-${record.id}`}
        >
          {name}
        </a>
      ),
    },
    {
      title: 'Descripción',
      dataIndex: 'description',
      key: 'description',
      width: 200,
      render: (desc: string | null) => (
        <Text style={{ color: '#595959' }} data-testid="text-description">
          {desc ? truncate(desc, 40) : '-'}
        </Text>
      ),
    },
    {
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: string) => {
        const label = type === 'telemetria' ? 'Telemetría' : type === 'zonas' ? 'Zonas' : type;
        const color = type === 'telemetria' ? 'blue' : type === 'zonas' ? 'green' : 'default';
        return <Tag color={color} data-testid={`tag-type-${type}`}>{label}</Tag>;
      },
    },
    {
      title: 'Estado',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 110,
      render: (enabled: boolean) => (
        <Text
          style={{ color: enabled ? '#52c41a' : '#8c8c8c' }}
          data-testid={`text-status-${enabled ? 'active' : 'inactive'}`}
        >
          {enabled ? 'Activado' : 'Desactiv...'}
        </Text>
      ),
    },
    {
      title: 'Severidad',
      dataIndex: 'severity',
      key: 'severity',
      width: 130,
      render: (severity: string) => {
        const config = severityConfig[severity] || { color: '#8c8c8c', label: severity };
        return (
          <Space size={4} data-testid={`severity-${severity.toLowerCase()}`}>
            <WarningOutlined style={{ color: config.color, fontSize: 14 }} />
            <Text style={{ color: config.color }}>{config.label}</Text>
          </Space>
        );
      },
    },
    {
      title: 'Último evento',
      key: 'lastEvent',
      width: 130,
      render: (_: unknown, record: Rule) => (
        <Text style={{ color: '#8c8c8c' }} data-testid="text-last-event">
          {record.lastEventAt ? new Date(record.lastEventAt).toLocaleDateString() : 'Sin eventos'}
        </Text>
      ),
    },
    {
      title: 'Responsable',
      key: 'responsible',
      width: 200,
      render: (_: unknown, record: Rule) => {
        const email = record.responsibleEmail;
        if (!email) return <Text style={{ color: '#8c8c8c' }}>-</Text>;
        return (
          <Space size={8} data-testid={`responsible-${record.id}`}>
            <Avatar
              size={24}
              style={{ backgroundColor: getAvatarColor(email), fontSize: 12 }}
            >
              {getInitial(email)}
            </Avatar>
            <Text style={{ color: '#595959', fontSize: 13 }}>
              {truncate(email, 25)}
            </Text>
          </Space>
        );
      },
    },
    {
      title: 'Acciones',
      key: 'actions',
      width: 70,
      align: 'center' as const,
      render: (_: unknown, record: Rule) => (
        <Button
          type="text"
          icon={<MoreOutlined style={{ fontSize: 16 }} />}
          style={{ padding: 4 }}
          data-testid={`button-actions-${record.id}`}
        />
      ),
    },
  ];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#ffffff', padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>Reglas</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/reglas/nueva')}
          data-testid="button-new-rule"
        >
          Nueva regla
        </Button>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 48 }}>
            <Spin size="large" />
          </div>
        ) : (
          <Table
            columns={columns}
            dataSource={rules}
            rowKey="id"
            pagination={false}
            size="small"
            rowClassName={(_, index) => (index % 2 === 1 ? 'ant-table-row-striped' : '')}
            data-testid="table-rules"
          />
        )}
      </div>

      <style>{`
        .ant-table-row-striped td {
          background-color: #fafafa !important;
        }
      `}</style>
    </div>
  );
};

export default RulesList;
