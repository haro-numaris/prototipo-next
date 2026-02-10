import React, { useEffect, useState } from 'react';
import { Typography, Button, Space, Popconfirm, message, Tag, Spin, Input } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, CopyOutlined, EyeOutlined, LockOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

const { Text } = Typography;

const categoryLabels: Record<string, string> = {
  alertas_operativas: 'Alertas Operativas',
  mantenimiento: 'Mantenimiento',
  reportes: 'Reportes',
  comunicacion_interna: 'Comunicación',
  marketing: 'Marketing',
};

const statusConfig: Record<string, { label: string; color: string }> = {
  active: { label: 'Activa', color: 'green' },
  inactive: { label: 'Inactiva', color: 'default' },
  draft: { label: 'Borrador', color: 'orange' },
};

const NotificationTemplatesPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { templates, fetchTemplates, deleteTemplate } = useNotificationsStore();
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const pageSize = 10;
  const canManageTemplates = currentUser.permissions.notifications.manage_templates;

  useEffect(() => {
    setLoading(true);
    fetchTemplates().finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    await deleteTemplate(id);
    message.success('Plantilla eliminada');
    fetchTemplates();
  };

  const emailTemplates = templates.filter((t: any) => !t.channel || t.channel === 'email');
  const filteredTemplates = searchText
    ? emailTemplates.filter((t: any) => t.name?.toLowerCase().includes(searchText.toLowerCase()))
    : emailTemplates;
  const paginatedTemplates = filteredTemplates.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const columns: DefaultTableColumn<any>[] = [
    {
      key: 'name',
      title: 'Nombre',
      dataIndex: 'name',
      width: 220,
      sortable: true,
      isLink: true,
      render: (name: string) => (
        <span style={{ color: '#1867FF', fontWeight: 500, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={name}>
          {name}
        </span>
      ),
    },
    {
      key: 'category',
      title: 'Categoría',
      dataIndex: 'category',
      width: 140,
      render: (_: any, record: any) => {
        const cat = (record as any).category;
        return cat ? (
          <Tag style={{ borderRadius: 4 }}>{categoryLabels[cat] || cat}</Tag>
        ) : (
          <span style={{ color: '#8c8c8c' }}>-</span>
        );
      },
    },
    {
      key: 'subjectTemplate',
      title: 'Asunto',
      dataIndex: 'subjectTemplate',
      width: 250,
      render: (subject: string, record: any) => {
        const s = subject || record.subject || '-';
        return (
          <span style={{ color: '#3F3F3F', fontSize: 13, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={s}>
            {s}
          </span>
        );
      },
    },
    {
      key: 'status',
      title: 'Estado',
      dataIndex: 'status',
      width: 100,
      render: (_: any, record: any) => {
        const st = (record as any).status || 'active';
        const cfg = statusConfig[st] || statusConfig.active;
        return <Tag color={cfg.color} style={{ borderRadius: 4 }}>{cfg.label}</Tag>;
      },
    },
    {
      key: 'updatedAt',
      title: 'Modificada',
      dataIndex: 'updatedAt',
      width: 120,
      sortable: true,
      render: (_: any, record: any) => {
        const date = (record as any).updatedAt || record.createdAt;
        return <span style={{ color: '#667085', fontSize: 13 }}>{date ? new Date(date).toLocaleDateString('es-MX') : '-'}</span>;
      },
    },
    {
      key: 'actions',
      title: '',
      dataIndex: 'id',
      width: 120,
      render: (_: any, record: any) => (
        <Space size={4}>
          <Button type="text" icon={<EditOutlined />} onClick={(e) => { e.stopPropagation(); navigate(`/usuarios/plantillas/${record.id}/editar`); }} size="small" data-testid={`button-edit-template-${record.id}`} />
          <Button type="text" icon={<CopyOutlined />} onClick={(e) => { e.stopPropagation(); navigate(`/usuarios/plantillas/nueva?duplicate=${record.id}`); }} size="small" data-testid={`button-duplicate-${record.id}`} />
          <Popconfirm title="¿Eliminar esta plantilla?" onConfirm={() => handleDelete(record.id)} okText="Sí" cancelText="No">
            <Button type="text" danger icon={<DeleteOutlined />} onClick={(e) => e.stopPropagation()} size="small" data-testid={`button-delete-template-${record.id}`} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title="Plantillas de Email"
          primaryAction={canManageTemplates ? { label: 'Nueva plantilla', onClick: () => navigate('/usuarios/plantillas/nueva'), icon: <PlusOutlined /> } : undefined}
        />
        <Text type="secondary" style={{ display: 'block', marginTop: -16, marginBottom: 16 }}>
          Administra las plantillas de correo electrónico para notificaciones
        </Text>
      </div>

      <div style={{ padding: '0 24px 24px 24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {!canManageTemplates ? (
          <ModulePanel padding={0}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 64 }}>
              <LockOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
              <Text strong style={{ fontSize: 16, marginBottom: 8 }}>Acceso restringido</Text>
              <Text style={{ color: '#8c8c8c', textAlign: 'center', maxWidth: 400 }}>
                No tienes permiso para administrar plantillas de notificación. Contacta a un administrador para obtener acceso.
              </Text>
            </div>
          </ModulePanel>
        ) : (
          <>
            <div style={{ marginBottom: 16 }}>
              <Input
                prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                placeholder="Buscar plantilla por nombre..."
                style={{ width: 280 }}
                value={searchText}
                onChange={(e) => { setSearchText(e.target.value); setCurrentPage(1); }}
                allowClear
                data-testid="input-search-templates"
              />
            </div>
            <ModulePanel padding={0}>
              {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 48 }}>
                  <Spin size="large" />
                </div>
              ) : (
                <DefaultTable
                  columns={columns}
                  data={paginatedTemplates}
                  rowKey="id"
                  onRowClick={(record) => navigate(`/usuarios/plantillas/${record.id}`)}
                  emptyTitle="No hay plantillas de email"
                  emptyDescription="Crea tu primera plantilla para personalizar las notificaciones por correo."
                />
              )}
            </ModulePanel>

            <TablePagination
              current={currentPage}
              pageSize={pageSize}
              total={filteredTemplates.length}
              onChange={(page: number) => setCurrentPage(page)}
              itemName="Plantillas"
            />
          </>
        )}
      </div>
    </div>
  );
};

export default NotificationTemplatesPage;
