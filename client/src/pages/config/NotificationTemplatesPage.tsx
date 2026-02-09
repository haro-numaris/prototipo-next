import React, { useEffect, useState, useRef } from 'react';
import { Typography, Table, Tag, Button, Space, Modal, Form, Input, Select, Empty, Popconfirm, message, Divider } from 'antd';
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

const templateVariables = [
  '{{unidad.nombre}}', '{{unidad.placa}}', '{{dispositivo.nombre}}', '{{dispositivo.serial}}',
  '{{zona.nombre}}', '{{regla.nombre}}', '{{severidad}}', '{{fecha}}', '{{hora}}',
];

const NotificationTemplatesPage: React.FC = () => {
  const { templates, fetchTemplates, createTemplate, updateTemplate, deleteTemplate } = useNotificationsStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<any>(null);
  const [form] = Form.useForm();
  const bodyRef = useRef<any>(null);
  const subjectRef = useRef<any>(null);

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
      fromName: record.fromName,
      fromEmail: record.fromEmail,
      subjectTemplate: record.subjectTemplate,
      bodyTemplate: record.bodyTemplate,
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

  const insertVariableToField = (fieldName: string, variable: string) => {
    const current = form.getFieldValue(fieldName) || '';
    form.setFieldsValue({ [fieldName]: current + variable });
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
      title: 'Remitente',
      key: 'sender',
      render: (_: any, record: any) => {
        if (record.channel !== 'email') return <Text type="secondary">—</Text>;
        return record.fromName ? (
          <Text style={{ fontSize: 12 }}>{record.fromName} &lt;{record.fromEmail || '—'}&gt;</Text>
        ) : (
          <Text type="secondary" style={{ fontSize: 12 }}>Sin configurar</Text>
        );
      },
    },
    {
      title: 'Fecha',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => date ? new Date(date).toLocaleDateString('es-MX') : '-',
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

  const VariableButtons: React.FC<{ targetField: string }> = ({ targetField }) => (
    <div style={{ marginBottom: 4 }}>
      <Space size={4} wrap>
        <Text type="secondary" style={{ fontSize: 11 }}>Variables:</Text>
        {templateVariables.map((v) => (
          <Button
            key={v}
            size="small"
            type="dashed"
            onClick={() => insertVariableToField(targetField, v)}
            data-testid={`button-var-${targetField}-${v}`}
            style={{ fontSize: 10, padding: '0 4px', height: 20 }}
          >
            {v}
          </Button>
        ))}
      </Space>
    </div>
  );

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
        width={640}
        destroyOnClose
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

          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item
              name="channel"
              label="Canal"
              rules={[{ required: true, message: 'El canal es requerido' }]}
              style={{ flex: 1 }}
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
              style={{ flex: 1 }}
            >
              <Select data-testid="select-template-applies-to">
                <Select.Option value="telemetria">Telemetría</Select.Option>
                <Select.Option value="zona">Zona</Select.Option>
                <Select.Option value="plantilla">Plantilla</Select.Option>
                <Select.Option value="sistema">Sistema</Select.Option>
              </Select>
            </Form.Item>
          </div>

          {channelValue === 'email' && (
            <>
              <Divider orientation={"left" as any} plain style={{ margin: '8px 0 16px' }}>
                <Text strong style={{ fontSize: 13 }}>Configuración de correo</Text>
              </Divider>

              <div style={{ display: 'flex', gap: 16 }}>
                <Form.Item name="fromName" label="Nombre del remitente" style={{ flex: 1 }}>
                  <Input placeholder="Numaris/NEXT Alertas" data-testid="input-from-name" />
                </Form.Item>
                <Form.Item name="fromEmail" label="Email del remitente" style={{ flex: 1 }}>
                  <Input placeholder="alertas@numaris.io" data-testid="input-from-email" />
                </Form.Item>
              </div>

              <VariableButtons targetField="subjectTemplate" />
              <Form.Item name="subjectTemplate" label="Asunto del correo">
                <Input placeholder="Alerta: {{regla.nombre}} - {{severidad}}" data-testid="input-subject-template" />
              </Form.Item>

              <VariableButtons targetField="bodyTemplate" />
              <Form.Item name="bodyTemplate" label="Cuerpo del correo (HTML o texto)">
                <TextArea rows={5} placeholder="Contenido del correo con {{variables}}" data-testid="input-body-template" />
              </Form.Item>
            </>
          )}

          {(channelValue === 'email' || channelValue === 'push' || channelValue === 'in_app') && (
            <Form.Item name="subject" label="Asunto (genérico)">
              <Input data-testid="input-template-subject" />
            </Form.Item>
          )}

          <VariableButtons targetField="body" />
          <Form.Item
            name="body"
            label="Cuerpo"
            rules={[{ required: true, message: 'El cuerpo es requerido' }]}
          >
            <TextArea rows={4} data-testid="input-template-body" />
          </Form.Item>

          {channelValue === 'webhook' && (
            <>
              <VariableButtons targetField="payloadTemplate" />
              <Form.Item name="payloadTemplate" label="Payload Template (JSON)">
                <TextArea rows={4} data-testid="input-template-payload" style={{ fontFamily: 'monospace', fontSize: 12 }} />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default NotificationTemplatesPage;
