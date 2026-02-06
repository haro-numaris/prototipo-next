import React, { useEffect, useState } from 'react';
import { Typography, Table, Tag, Button, Space, Modal, Form, Input, Select, Empty, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, MailOutlined, BellOutlined, GlobalOutlined, SendOutlined } from '@ant-design/icons';
import { useNotificationsStore } from '../../lib/notificationsStore';

const { Title, Text } = Typography;
const { TextArea } = Input;

const channelConfig: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
  in_app: { icon: <BellOutlined />, label: 'En app', color: 'blue' },
  email: { icon: <MailOutlined />, label: 'Correo', color: 'green' },
  push: { icon: <SendOutlined />, label: 'Push', color: 'orange' },
  webhook: { icon: <GlobalOutlined />, label: 'Webhook', color: 'purple' },
};

const NotificationTemplatesPage: React.FC = () => {
  const { templates, fetchTemplates, createTemplate, updateTemplate, deleteTemplate } = useNotificationsStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<any>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchTemplates();
  }, []);

  const channelValue = Form.useWatch('channel', form);

  const handleCreate = () => {
    setEditingTemplate(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditingTemplate(record);
    form.setFieldsValue({
      name: record.name,
      channel: record.channel,
      appliesTo: record.appliesTo,
      subject: record.subject,
      body: record.body,
      payloadTemplate: record.payloadTemplate,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    await deleteTemplate(id);
    message.success('Plantilla eliminada');
    fetchTemplates();
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingTemplate) {
        await updateTemplate(editingTemplate.id, values);
        message.success('Plantilla actualizada');
      } else {
        await createTemplate(values);
        message.success('Plantilla creada');
      }
      setModalOpen(false);
      form.resetFields();
      setEditingTemplate(null);
      fetchTemplates();
    } catch {
    }
  };

  const columns = [
    {
      title: 'Nombre',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Canal',
      dataIndex: 'channel',
      key: 'channel',
      render: (channel: string) => {
        const config = channelConfig[channel];
        return config ? (
          <Tag icon={config.icon} color={config.color} data-testid={`tag-channel-${channel}`}>
            {config.label}
          </Tag>
        ) : channel;
      },
    },
    {
      title: 'Aplica a',
      dataIndex: 'appliesTo',
      key: 'appliesTo',
    },
    {
      title: 'Asunto',
      dataIndex: 'subject',
      key: 'subject',
      render: (subject: string | null) => subject || '-',
    },
    {
      title: 'Fecha',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => date ? new Date(date).toLocaleDateString() : '-',
    },
    {
      title: 'Acciones',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEdit(record)}
            data-testid={`button-edit-template-${record.id}`}
          />
          <Popconfirm
            title="¿Eliminar esta plantilla?"
            onConfirm={() => handleDelete(record.id)}
            okText="Sí"
            cancelText="No"
          >
            <Button
              icon={<DeleteOutlined />}
              size="small"
              danger
              data-testid={`button-delete-template-${record.id}`}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24, overflow: 'auto', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <Title level={4} style={{ margin: 0 }} data-testid="text-page-title">Plantillas de Notificación</Title>
          <Text type="secondary" data-testid="text-page-subtitle">Administra las plantillas para cada canal de notificación</Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleCreate}
          data-testid="button-new-template"
        >
          Nueva plantilla
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={templates}
        rowKey="id"
        locale={{ emptyText: <Empty description="Sin plantillas" /> }}
        data-testid="table-templates"
      />

      <Modal
        title={editingTemplate ? 'Editar plantilla' : 'Nueva plantilla'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
          setEditingTemplate(null);
        }}
        okText={editingTemplate ? 'Guardar' : 'Crear'}
        cancelText="Cancelar"
        data-testid="modal-template-form"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="Nombre"
            rules={[{ required: true, message: 'El nombre es requerido' }]}
          >
            <Input data-testid="input-template-name" />
          </Form.Item>

          <Form.Item
            name="channel"
            label="Canal"
            rules={[{ required: true, message: 'El canal es requerido' }]}
          >
            <Select data-testid="select-template-channel">
              <Select.Option value="in_app">En app</Select.Option>
              <Select.Option value="email">Correo</Select.Option>
              <Select.Option value="push">Push</Select.Option>
              <Select.Option value="webhook">Webhook</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="appliesTo"
            label="Aplica a"
            rules={[{ required: true, message: 'Este campo es requerido' }]}
          >
            <Select data-testid="select-template-applies-to">
              <Select.Option value="telemetria">Telemetría</Select.Option>
              <Select.Option value="zona">Zona</Select.Option>
              <Select.Option value="plantilla">Plantilla</Select.Option>
              <Select.Option value="sistema">Sistema</Select.Option>
            </Select>
          </Form.Item>

          {(channelValue === 'email' || channelValue === 'push' || channelValue === 'in_app') && (
            <Form.Item name="subject" label="Asunto">
              <Input data-testid="input-template-subject" />
            </Form.Item>
          )}

          <Form.Item
            name="body"
            label="Cuerpo"
            rules={[{ required: true, message: 'El cuerpo es requerido' }]}
          >
            <TextArea rows={4} data-testid="input-template-body" />
          </Form.Item>

          {channelValue === 'webhook' && (
            <Form.Item name="payloadTemplate" label="Payload Template">
              <TextArea rows={4} data-testid="input-template-payload" />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default NotificationTemplatesPage;
