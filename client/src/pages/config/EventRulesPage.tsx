import React, { useEffect, useState } from 'react';
import {
  Typography,
  Table,
  Tag,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  Switch,
  Checkbox,
  Empty,
  Popconfirm,
  message,
  Tooltip,
  InputNumber,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ThunderboltOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons';
import { useNotificationsStore } from '../../lib/notificationsStore';

const { Title, Text } = Typography;

const moduleColors: Record<string, string> = {
  unidades: 'blue',
  dispositivos: 'purple',
  zonas: 'green',
};

const severityColors: Record<string, string> = {
  Alta: 'red',
  Media: 'orange',
  Baja: 'blue',
  Informativo: 'green',
};

const channelLabels: Record<string, string> = {
  in_app: 'En app',
  email: 'Email',
  push: 'Push',
  webhook: 'Webhook',
};

const EventRulesPage: React.FC = () => {
  const {
    eventRules,
    fetchEventRules,
    createEventRule,
    updateEventRule,
    deleteEventRule,
    fireEventRule,
  } = useNotificationsStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<any>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchEventRules();
  }, []);

  const handleCreate = () => {
    setEditingRule(null);
    form.resetFields();
    form.setFieldsValue({ enabled: true });
    setModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditingRule(record);
    const actions = record.notificationActions || {};
    form.setFieldsValue({
      name: record.name,
      description: record.description,
      module: record.module,
      conditionType: record.conditionType,
      severity: record.severity,
      enabled: record.enabled,
      in_app: actions.in_app || false,
      email: actions.email || false,
      push: actions.push || false,
      webhook: actions.webhook || false,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    await deleteEventRule(id);
    message.success('Regla eliminada exitosamente');
    fetchEventRules();
  };

  const handleFire = async (id: string) => {
    await fireEventRule(id);
    message.success('Regla simulada exitosamente. Se creó una notificación de prueba.');
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        name: values.name,
        description: values.description || null,
        module: values.module,
        conditionType: values.conditionType,
        severity: values.severity,
        enabled: values.enabled,
        notificationActions: {
          in_app: values.in_app || false,
          email: values.email || false,
          push: values.push || false,
          webhook: values.webhook || false,
        },
      };

      if (editingRule) {
        await updateEventRule(editingRule.id, payload);
        message.success('Regla actualizada exitosamente');
      } else {
        await createEventRule(payload);
        message.success('Regla creada exitosamente');
      }

      setModalOpen(false);
      form.resetFields();
      setEditingRule(null);
      fetchEventRules();
    } catch (err) {
    }
  };

  const columns = [
    {
      title: 'Nombre',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Módulo',
      dataIndex: 'module',
      key: 'module',
      render: (mod: string) => (
        <Tag color={moduleColors[mod] || 'default'}>{mod}</Tag>
      ),
    },
    {
      title: 'Tipo condición',
      dataIndex: 'conditionType',
      key: 'conditionType',
    },
    {
      title: 'Severidad',
      dataIndex: 'severity',
      key: 'severity',
      render: (sev: string) => (
        <Tag color={severityColors[sev] || 'default'}>{sev}</Tag>
      ),
    },
    {
      title: 'Estado',
      dataIndex: 'enabled',
      key: 'enabled',
      render: (enabled: boolean, record: any) => (
        <Switch
          checked={enabled}
          onChange={(checked) => updateEventRule(record.id, { enabled: checked })}
          data-testid={`switch-enabled-${record.id}`}
        />
      ),
    },
    {
      title: 'Canales',
      key: 'channels',
      render: (_: any, record: any) => {
        const actions = record.notificationActions || {};
        return (
          <Space size={4} wrap>
            {Object.entries(actions)
              .filter(([, val]) => val)
              .map(([key]) => (
                <Tag key={key}>{channelLabels[key] || key}</Tag>
              ))}
          </Space>
        );
      },
    },
    {
      title: 'Acciones',
      key: 'actions',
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
          <Tooltip title="Simular disparo">
            <Button
              type="text"
              icon={<ThunderboltOutlined />}
              onClick={() => handleFire(record.id)}
              data-testid={`button-fire-${record.id}`}
            />
          </Tooltip>
          <Popconfirm
            title="¿Estás seguro de eliminar esta regla?"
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
            Reglas de Evento
          </Title>
          <Text type="secondary" data-testid="text-page-subtitle">
            Configura las condiciones que disparan notificaciones automáticas
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleCreate}
          data-testid="button-new-rule"
        >
          Nueva regla
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={eventRules}
        rowKey="id"
        locale={{
          emptyText: <Empty description="No hay reglas de evento configuradas" />,
        }}
        data-testid="table-event-rules"
      />

      <Modal
        title={editingRule ? 'Editar regla' : 'Nueva regla'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
          setEditingRule(null);
        }}
        okText={editingRule ? 'Guardar' : 'Crear'}
        cancelText="Cancelar"
        destroyOnClose
        data-testid="modal-event-rule"
      >
        <Form form={form} layout="vertical" initialValues={{ enabled: true }}>
          <Form.Item
            name="name"
            label="Nombre"
            rules={[{ required: true, message: 'El nombre es requerido' }]}
          >
            <Input placeholder="Nombre de la regla" data-testid="input-name" />
          </Form.Item>

          <Form.Item name="description" label="Descripción">
            <Input.TextArea rows={3} placeholder="Descripción opcional" data-testid="input-description" />
          </Form.Item>

          <Form.Item
            name="module"
            label="Módulo"
            rules={[{ required: true, message: 'Selecciona un módulo' }]}
          >
            <Select placeholder="Selecciona un módulo" data-testid="select-module">
              <Select.Option value="unidades">Unidades</Select.Option>
              <Select.Option value="dispositivos">Dispositivos</Select.Option>
              <Select.Option value="zonas">Zonas</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="conditionType"
            label="Tipo de condición"
            rules={[{ required: true, message: 'Selecciona un tipo de condición' }]}
          >
            <Select placeholder="Selecciona un tipo" data-testid="select-condition-type">
              <Select.Option value="threshold">Threshold</Select.Option>
              <Select.Option value="geofence_exit">Geofence Exit</Select.Option>
              <Select.Option value="geofence_enter">Geofence Enter</Select.Option>
              <Select.Option value="inactivity">Inactivity</Select.Option>
              <Select.Option value="status_change">Status Change</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="severity"
            label="Severidad"
            rules={[{ required: true, message: 'Selecciona la severidad' }]}
          >
            <Select placeholder="Selecciona la severidad" data-testid="select-severity">
              <Select.Option value="Alta">Alta</Select.Option>
              <Select.Option value="Media">Media</Select.Option>
              <Select.Option value="Baja">Baja</Select.Option>
              <Select.Option value="Informativo">Informativo</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="enabled" label="Habilitada" valuePropName="checked">
            <Switch data-testid="switch-enabled" />
          </Form.Item>

          <div style={{ marginBottom: 8 }}>
            <Text strong>Acciones de notificación</Text>
          </div>

          <Form.Item name="in_app" valuePropName="checked" style={{ marginBottom: 8 }}>
            <Checkbox data-testid="checkbox-in-app">En app</Checkbox>
          </Form.Item>

          <Form.Item name="email" valuePropName="checked" style={{ marginBottom: 8 }}>
            <Checkbox data-testid="checkbox-email">Correo electrónico</Checkbox>
          </Form.Item>

          <Form.Item name="push" valuePropName="checked" style={{ marginBottom: 8 }}>
            <Checkbox data-testid="checkbox-push">Notificación push</Checkbox>
          </Form.Item>

          <Form.Item name="webhook" valuePropName="checked" style={{ marginBottom: 0 }}>
            <Checkbox data-testid="checkbox-webhook">Webhook</Checkbox>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default EventRulesPage;
