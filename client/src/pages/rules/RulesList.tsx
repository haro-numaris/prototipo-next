import React, { useState, useEffect } from 'react';
import { Button, Tag, Avatar, Spin } from 'antd';
import { PlusOutlined, WarningOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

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

const severityConfig: Record<string, { color: string; bg: string; label: string }> = {
  'Alta': { color: '#ff4d4f', bg: '#fff1f0', label: 'Alta' },
  'Media': { color: '#faad14', bg: '#fff7e6', label: 'Media' },
  'Baja': { color: '#faad14', bg: '#fff7e6', label: 'Baja' },
  'Informativo': { color: '#1890ff', bg: '#e6f7ff', label: 'Informativo' },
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

const RulesList: React.FC = () => {
  const navigate = useNavigate();
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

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

  const columns: DefaultTableColumn<Rule>[] = [
    {
      key: 'name',
      title: 'Nombre',
      dataIndex: 'name',
      width: 200,
      fixed: 'left',
      sortable: true,
      render: (name: string, record: Rule) => (
        <a
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/reglas/${record.id}`);
          }}
          style={{
            color: '#1867FF',
            fontWeight: 500,
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={name}
          data-testid={`link-rule-${record.id}`}
        >
          {name}
        </a>
      ),
    },
    {
      key: 'description',
      title: 'Descripción',
      dataIndex: 'description',
      width: 200,
      render: (desc: string | null) => (
        <span
          style={{
            color: '#3F3F3F',
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={desc || '-'}
        >
          {desc || '-'}
        </span>
      ),
    },
    {
      key: 'type',
      title: 'Tipo',
      dataIndex: 'type',
      width: 120,
      render: (type: string) => {
        const label = type === 'telemetria' ? 'Telemetría' : type === 'zonas' ? 'Zonas' : type;
        const color = type === 'telemetria' ? 'blue' : type === 'zonas' ? 'green' : 'default';
        return <Tag color={color} data-testid={`tag-type-${type}`}>{label}</Tag>;
      },
    },
    {
      key: 'enabled',
      title: 'Estado',
      dataIndex: 'enabled',
      width: 110,
      render: (enabled: boolean) => (
        <span
          style={{
            color: enabled ? '#52c41a' : '#8c8c8c',
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          data-testid={`text-status-${enabled ? 'active' : 'inactive'}`}
        >
          {enabled ? 'Activado' : 'Desactivado'}
        </span>
      ),
    },
    {
      key: 'severity',
      title: 'Severidad',
      dataIndex: 'severity',
      width: 150,
      render: (severity: string) => {
        const config = severityConfig[severity] || { color: '#8c8c8c', bg: '#f5f5f5', label: severity };
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: config.bg,
              borderRadius: 999,
              padding: '4px 14px 4px 10px',
              whiteSpace: 'nowrap',
            }}
            data-testid={`severity-${severity.toLowerCase()}`}
          >
            <WarningOutlined style={{ color: config.color, fontSize: 14 }} />
            <span style={{ color: config.color, fontWeight: 500, fontSize: 13 }}>{config.label}</span>
          </span>
        );
      },
    },
    {
      key: 'lastEventAt',
      title: 'Último evento',
      dataIndex: 'lastEventAt',
      width: 130,
      render: (lastEventAt: string | null) => (
        <span
          style={{
            color: '#3F3F3F',
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          data-testid="text-last-event"
        >
          {lastEventAt ? new Date(lastEventAt).toLocaleDateString() : 'Sin eventos'}
        </span>
      ),
    },
    {
      key: 'responsibleEmail',
      title: 'Responsable',
      dataIndex: 'responsibleEmail',
      width: 220,
      render: (email: string | null, record: Rule) => {
        if (!email) return <span style={{ color: '#8c8c8c' }}>-</span>;
        return (
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}
            data-testid={`responsible-${record.id}`}
          >
            <Avatar
              size={24}
              style={{ backgroundColor: getAvatarColor(email), fontSize: 12, flexShrink: 0 }}
            >
              {getInitial(email)}
            </Avatar>
            <span
              style={{
                color: '#3F3F3F',
                fontSize: 13,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={email}
            >
              {email}
            </span>
          </div>
        );
      },
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title="Mis reglas"
          primaryAction={{
            label: 'Nueva regla',
            onClick: () => navigate('/reglas/nueva'),
            icon: <PlusOutlined />,
          }}
        />
      </div>

      <div style={{ padding: '0 24px 24px 24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <ModulePanel padding={0}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 48 }}>
              <Spin size="large" />
            </div>
          ) : (
            <DefaultTable
              columns={columns}
              data={rules}
              rowKey="id"
              onRowClick={(record) => navigate(`/reglas/${record.id}`)}
              emptyTitle="No hay reglas"
              emptyDescription="No se encontraron reglas configuradas."
            />
          )}
        </ModulePanel>

        <TablePagination
          current={currentPage}
          pageSize={pageSize}
          total={rules.length}
          onChange={(page: number) => setCurrentPage(page)}
          itemName="Reglas"
        />
      </div>
    </div>
  );
};

export default RulesList;
