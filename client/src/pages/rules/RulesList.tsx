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
  'Baja': { color: '#faad14', label: 'Baja' },
  'Informativo': { color: '#1890ff', label: 'Informativo' },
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
      ellipsis: true,
      render: (name: string, record: Rule) => (
        <a
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/reglas/${record.id}`);
          }}
          style={{ color: '#1867FF', fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}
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
      ellipsis: true,
      render: (desc: string | null) => (
        <Text style={{ color: '#595959', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }} data-testid="text-description">
          {desc || '-'}
        </Text>
      ),
    },
    {
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      ellipsis: true,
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
      ellipsis: true,
      render: (enabled: boolean) => (
        <Text
          style={{ color: enabled ? '#52c41a' : '#8c8c8c', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}
          data-testid={`text-status-${enabled ? 'active' : 'inactive'}`}
        >
          {enabled ? 'Activado' : 'Desactivado'}
        </Text>
      ),
    },
    {
      title: 'Severidad',
      dataIndex: 'severity',
      key: 'severity',
      width: 130,
      ellipsis: true,
      render: (severity: string) => {
        const config = severityConfig[severity] || { color: '#8c8c8c', label: severity };
        const bgColors: Record<string, string> = { '#ff4d4f': '#fff1f0', '#faad14': '#fff7e6', '#1890ff': '#e6f7ff', '#8c8c8c': '#f5f5f5' };
        const bg = bgColors[config.color] || '#f5f5f5';
        return (
          <span
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: bg, borderRadius: 999, padding: '4px 14px 4px 10px', whiteSpace: 'nowrap' }}
            data-testid={`severity-${severity.toLowerCase()}`}
          >
            <WarningOutlined style={{ color: config.color, fontSize: 14 }} />
            <span style={{ color: config.color, fontWeight: 500, fontSize: 13 }}>{config.label}</span>
          </span>
        );
      },
    },
    {
      title: 'Último evento',
      key: 'lastEvent',
      width: 130,
      ellipsis: true,
      render: (_: unknown, record: Rule) => (
        <Text style={{ color: '#8c8c8c', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }} data-testid="text-last-event">
          {record.lastEventAt ? new Date(record.lastEventAt).toLocaleDateString() : 'Sin eventos'}
        </Text>
      ),
    },
    {
      title: 'Responsable',
      key: 'responsible',
      width: 200,
      ellipsis: true,
      render: (_: unknown, record: Rule) => {
        const email = record.responsibleEmail;
        if (!email) return <Text style={{ color: '#8c8c8c' }}>-</Text>;
        return (
          <Space size={8} style={{ whiteSpace: 'nowrap', overflow: 'hidden' }} data-testid={`responsible-${record.id}`}>
            <Avatar
              size={24}
              style={{ backgroundColor: getAvatarColor(email), fontSize: 12, flexShrink: 0 }}
            >
              {getInitial(email)}
            </Avatar>
            <Text style={{ color: '#595959', fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {email}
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
            pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total, range) => `${range[0]}-${range[1]} de ${total} reglas` }}
            size="small"
            className="rules-table"
            data-testid="table-rules"
          />
        )}
      </div>

      <style>{`
        .rules-table .ant-table {
          border: 1px solid #f0f0f0;
          border-radius: 8px;
          overflow: hidden;
        }
        .rules-table .ant-table-thead > tr > th {
          background: #fafafa;
          border-bottom: 1px solid #f0f0f0;
          font-weight: 500;
          color: #262626;
        }
        .rules-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #f0f0f0;
        }
        .rules-table .ant-table-tbody > tr:last-child > td {
          border-bottom: none;
        }
        .rules-table .ant-table-tbody > tr:hover > td {
          background: #f5f8ff !important;
        }
        .rules-table .ant-pagination {
          margin-top: 16px;
        }
      `}</style>
    </div>
  );
};

export default RulesList;
