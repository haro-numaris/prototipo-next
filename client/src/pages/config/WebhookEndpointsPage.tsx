import React, { useEffect, useState } from 'react';
import {
  Typography, Table, Tag, Button, Space, Modal, Form, Input, Switch, Empty, Popconfirm, message, Tooltip,
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined, GlobalOutlined, CopyOutlined, CheckCircleOutlined, CloseCircleOutlined,
} from '@ant-design/icons';
import { useNotificationsStore } from '../../lib/notificationsStore';

const { Title, Text } = Typography;

const WebhookEndpointsPage: React.FC = () => {
  const { webhookEndpoints, fetchWebhookEndpoints, createWebhookEndpoint, updateWebhookEndpoint, deleteWebhookEndpoint } = useNotificationsStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEndpoint, setEditingEndpoint] = useState<any>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchWebhookEndpoints();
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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    message.success('URL copiada');
  };

  const columns = [
    {
      title: 'Nombre',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <Space>
          <GlobalOutlined />
          <Text strong>{name}</Text>
        </Space>
      ),
    },
    {
      title: 'URL',
      dataIndex: 'url',
      key: 'url',
      ellipsis: true,
      render: (url: string) => (
        <Space>
          <Text copyable={{ text: url }} style={{ fontSize: 13, fontFamily: 'monospace' }} ellipsis>
            {url}
          </Text>
        </Space>
      ),
    },
    {
      title: 'Secret',
      dataIndex: 'secret',
      key: 'secret',
      width: 120,
      render: (secret: string | null) =>
        secret ? <Text type="secondary">••••••••</Text> : <Text type="secondary">—</Text>,
    },
    {
      title: 'Estado',
      dataIndex: 'enabled',
      key: 'enabled',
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
      title: 'Creado',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      render: (date: string) => date ? new Date(date).toLocaleDateString('es-MX') : '—',
    },
    {
      title: 'Acciones',
      key: 'actions',
      width: 120,
      render: (_: any, record: any) => (
        <Space>
          <Tooltip title="Editar">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              data-testid={`button-edit-${record.id}`}
            />
          </Tooltip>
          <Popconfirm
            title="¿Eliminar este endpoint?"
            onConfirm={() => handleDelete(record.id)}
            okText="Sí"
            cancelText="No"
          >
            <Tooltip title="Eliminar">
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                data-testid={`button-delete-${record.id}`}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24, overflow: 'auto', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <Title level={4} style={{ margin: 0 }} data-testid="text-page-title">
            Webhook Endpoints
          </Title>
          <Text type="secondary" data-testid="text-page-subtitle">
            Administra los endpoints externos para recibir notificaciones por webhook
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleCreate}
          data-testid="button-new-endpoint"
        >
          Nuevo endpoint
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={webhookEndpoints}
        rowKey="id"
        locale={{ emptyText: <Empty description="No hay endpoints configurados" /> }}
        data-testid="table-webhook-endpoints"
      />

      <Modal
        title={editingEndpoint ? 'Editar endpoint' : 'Nuevo endpoint'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
          setEditingEndpoint(null);
        }}
        okText={editingEndpoint ? 'Guardar' : 'Crear'}
        cancelText="Cancelar"
        destroyOnClose
        data-testid="modal-webhook-endpoint"
      >
        <Form form={form} layout="vertical" initialValues={{ enabled: true }}>
          <Form.Item
            name="name"
            label="Nombre"
            rules={[{ required: true, message: 'El nombre es requerido' }]}
          >
            <Input placeholder="Mi webhook de Slack" data-testid="input-name" />
          </Form.Item>

          <Form.Item
            name="url"
            label="URL del endpoint"
            rules={[
              { required: true, message: 'La URL es requerida' },
              { type: 'url', message: 'Ingresa una URL válida' },
            ]}
          >
            <Input placeholder="https://hooks.example.com/webhook" data-testid="input-url" />
          </Form.Item>

          <Form.Item
            name="secret"
            label="Secret (opcional)"
            tooltip="Se enviará como header X-Webhook-Secret para validar la autenticidad"
          >
            <Input.Password placeholder="Opcional: secret para firmar requests" data-testid="input-secret" />
          </Form.Item>

          <Form.Item name="enabled" label="Habilitado" valuePropName="checked">
            <Switch data-testid="switch-enabled" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default WebhookEndpointsPage;
