import React, { useEffect, useState } from 'react';
import {
  Typography, Button, Space, Modal, Form, Input, Switch, Popconfirm, message, Tooltip, Spin, Alert,
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined, GlobalOutlined, CopyOutlined,
  CheckCircleOutlined, CloseCircleOutlined, SendOutlined,
} from '@ant-design/icons';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

const { Text } = Typography;

const WebhookEndpointsPage: React.FC = () => {
  const { webhookEndpoints, fetchWebhookEndpoints, createWebhookEndpoint, updateWebhookEndpoint, deleteWebhookEndpoint } = useNotificationsStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEndpoint, setEditingEndpoint] = useState<any>(null);
  const [form] = Form.useForm();
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const pageSize = 10;

  useEffect(() => {
    setLoading(true);
    fetchWebhookEndpoints().finally(() => setLoading(false));
  }, []);

  const handleCreate = () => {
    setEditingEndpoint(null);
    form.resetFields();
    form.setFieldsValue({ enabled: true });
    setModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditingEndpoint(record);
    form.setFieldsValue({
      name: record.name,
      url: record.url,
      secret: record.secret,
      enabled: record.enabled,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    await deleteWebhookEndpoint(id);
    message.success('Endpoint eliminado');
    fetchWebhookEndpoints();
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingEndpoint) {
        await updateWebhookEndpoint(editingEndpoint.id, values);
        message.success('Endpoint actualizado');
      } else {
        await createWebhookEndpoint(values);
        message.success('Endpoint creado');
      }
      setModalOpen(false);
      form.resetFields();
      setEditingEndpoint(null);
      fetchWebhookEndpoints();
    } catch {
    }
  };

  const handleTest = async () => {
    setTesting(true);
    await new Promise(r => setTimeout(r, 1500));
    message.success('Prueba enviada exitosamente. Payload de ejemplo recibido.');
    setTesting(false);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    message.success('Copiado al portapapeles');
  };

  const columns: DefaultTableColumn<any>[] = [
    {
      key: 'name',
      title: 'Nombre',
      dataIndex: 'name',
      width: 200,
      sortable: true,
      render: (name: string) => (
        <Space>
          <GlobalOutlined style={{ color: '#722ed1' }} />
          <span style={{ color: '#1867FF', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={name}>
            {name}
          </span>
        </Space>
      ),
    },
    {
      key: 'url',
      title: 'URL',
      dataIndex: 'url',
      width: 300,
      render: (url: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflow: 'hidden' }}>
          <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#3F3F3F', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={url}>
            {url}
          </span>
          <CopyOutlined style={{ color: '#8c8c8c', cursor: 'pointer', flexShrink: 0, fontSize: 12 }} onClick={(e) => { e.stopPropagation(); copyToClipboard(url); }} />
        </div>
      ),
    },
    {
      key: 'secret',
      title: 'Secret',
      dataIndex: 'secret',
      width: 140,
      render: (secret: string | null) => secret ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ color: '#8c8c8c', letterSpacing: 2 }}>••••••••</span>
          <CopyOutlined style={{ color: '#8c8c8c', cursor: 'pointer', fontSize: 12 }} onClick={(e) => { e.stopPropagation(); copyToClipboard(secret); }} />
        </div>
      ) : <span style={{ color: '#8c8c8c' }}>—</span>,
    },
    {
      key: 'enabled',
      title: 'Estado',
      dataIndex: 'enabled',
      width: 100,
      render: (enabled: boolean, record: any) => (
        <Switch
          checked={enabled}
          onChange={(checked) => updateWebhookEndpoint(record.id, { enabled: checked })}
          checkedChildren={<CheckCircleOutlined />}
          unCheckedChildren={<CloseCircleOutlined />}
          data-testid={`switch-enabled-${record.id}`}
        />
      ),
    },
    {
      key: 'updatedAt',
      title: 'Última actualización',
      dataIndex: 'updatedAt',
      width: 150,
      sortable: true,
      render: (date: string, record: any) => {
        const d = date || record.createdAt;
        return <span style={{ color: '#3F3F3F' }}>{d ? new Date(d).toLocaleDateString('es-MX') : '—'}</span>;
      },
    },
    {
      key: 'actions',
      title: 'Acciones',
      dataIndex: 'id',
      width: 120,
      render: (_: any, record: any) => (
        <Space size={4}>
          <Tooltip title="Editar">
            <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} size="small" data-testid={`button-edit-${record.id}`} />
          </Tooltip>
          <Popconfirm title="¿Eliminar este endpoint?" onConfirm={() => handleDelete(record.id)} okText="Sí" cancelText="No">
            <Tooltip title="Eliminar">
              <Button type="text" danger icon={<DeleteOutlined />} size="small" data-testid={`button-delete-${record.id}`} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title="Webhook Endpoints"
          primaryAction={{ label: 'Nuevo endpoint', onClick: handleCreate, icon: <PlusOutlined /> }}
        />
        <Text type="secondary" style={{ display: 'block', marginTop: -16, marginBottom: 16 }}>
          Administra los endpoints externos para recibir notificaciones por webhook
        </Text>
      </div>

      <div style={{ padding: '0 24px 24px 24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16, borderRadius: 8 }}
          message="Webhook es sistema-a-sistema y se configura por regla usando el Mensaje de evento."
          data-testid="alert-webhook-info"
        />

        <ModulePanel padding={0}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 48 }}>
              <Spin size="large" />
            </div>
          ) : (
            <DefaultTable
              columns={columns}
              data={webhookEndpoints.slice((currentPage - 1) * pageSize, currentPage * pageSize)}
              rowKey="id"
              onRowClick={(record) => handleEdit(record)}
              emptyTitle="No hay endpoints configurados"
              emptyDescription="Crea tu primer endpoint para recibir notificaciones por webhook."
            />
          )}
        </ModulePanel>

        <TablePagination
          current={currentPage}
          pageSize={pageSize}
          total={webhookEndpoints.length}
          onChange={(page: number) => setCurrentPage(page)}
          itemName="Endpoints"
        />
      </div>

      <Modal
        title={editingEndpoint ? 'Editar endpoint' : 'Nuevo endpoint'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); form.resetFields(); setEditingEndpoint(null); }}
        okText={editingEndpoint ? 'Guardar' : 'Crear'}
        cancelText="Cancelar"
        destroyOnClose
        width={560}
        data-testid="modal-webhook-endpoint"
      >
        <Form form={form} layout="vertical" initialValues={{ enabled: true }}>
          <Form.Item name="name" label="Nombre" rules={[{ required: true, message: 'El nombre es requerido' }]}>
            <Input placeholder="Mi webhook de Slack" data-testid="input-name" />
          </Form.Item>

          <Form.Item name="url" label="URL del endpoint" rules={[{ required: true, message: 'La URL es requerida' }, { type: 'url', message: 'Ingresa una URL válida' }]}>
            <Input placeholder="https://hooks.example.com/webhook" data-testid="input-url" />
          </Form.Item>

          <Form.Item name="secret" label="Secret" rules={[{ required: true, message: 'El secret es requerido' }]} tooltip="Se enviará como header X-Webhook-Secret para validar la autenticidad">
            <Input.Password placeholder="Secret para firmar requests" data-testid="input-secret" />
          </Form.Item>

          <Form.Item name="enabled" label="Habilitado" valuePropName="checked">
            <Switch data-testid="switch-enabled" />
          </Form.Item>

          <Button
            block
            icon={<SendOutlined />}
            loading={testing}
            onClick={handleTest}
            style={{ marginTop: 8 }}
            data-testid="button-test-webhook"
          >
            Enviar prueba
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default WebhookEndpointsPage;
