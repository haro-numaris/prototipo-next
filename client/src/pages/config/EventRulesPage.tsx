import React, { useEffect, useState, useMemo } from 'react';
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
  Card,
  Divider,
  Alert,
  Tabs,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ThunderboltOutlined,
  BellOutlined,
  MailOutlined,
  SendOutlined,
  GlobalOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { useNotificationsStore } from '../../lib/notificationsStore';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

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

const variablesByModule: Record<string, string[]> = {
  unidades: ['{{unidad.nombre}}', '{{unidad.placa}}', '{{unidad.tipo}}', '{{unidad.ubicacion}}', '{{velocidad}}', '{{fecha}}', '{{hora}}'],
  dispositivos: ['{{dispositivo.nombre}}', '{{dispositivo.tipo}}', '{{dispositivo.serial}}', '{{dispositivo.estado}}', '{{fecha}}', '{{hora}}'],
  zonas: ['{{zona.nombre}}', '{{zona.tipo}}', '{{entidad.nombre}}', '{{evento}}', '{{fecha}}', '{{hora}}'],
};

const commonVariables = ['{{regla.nombre}}', '{{severidad}}', '{{fecha}}', '{{hora}}'];

const autoSuggestions: Record<string, Record<string, string>> = {
  unidades: {
    threshold: 'La unidad {{unidad.nombre}} ({{unidad.placa}}) superó el umbral configurado. Velocidad: {{velocidad}} km/h. Detectado el {{fecha}} a las {{hora}}.',
    geofence_exit: 'La unidad {{unidad.nombre}} ({{unidad.placa}}) salió de la zona {{zona.nombre}} el {{fecha}} a las {{hora}}.',
    geofence_enter: 'La unidad {{unidad.nombre}} ({{unidad.placa}}) ingresó a la zona {{zona.nombre}} el {{fecha}} a las {{hora}}.',
    inactivity: 'La unidad {{unidad.nombre}} ({{unidad.placa}}) lleva inactiva más del tiempo configurado. Última actividad: {{fecha}} {{hora}}.',
    status_change: 'La unidad {{unidad.nombre}} ({{unidad.placa}}) cambió de estado. Detectado el {{fecha}} a las {{hora}}.',
  },
  dispositivos: {
    threshold: 'El dispositivo {{dispositivo.nombre}} ({{dispositivo.serial}}) superó el umbral configurado el {{fecha}} a las {{hora}}.',
    inactivity: 'El dispositivo {{dispositivo.nombre}} ({{dispositivo.serial}}) no reporta desde {{fecha}} {{hora}}.',
    status_change: 'El dispositivo {{dispositivo.nombre}} cambió a estado: {{dispositivo.estado}}. Detectado el {{fecha}} a las {{hora}}.',
    geofence_exit: 'El dispositivo {{dispositivo.nombre}} salió de la zona permitida el {{fecha}} a las {{hora}}.',
    geofence_enter: 'El dispositivo {{dispositivo.nombre}} ingresó a una zona configurada el {{fecha}} a las {{hora}}.',
  },
  zonas: {
    geofence_exit: 'Evento de salida detectado en zona {{zona.nombre}}. Entidad: {{entidad.nombre}}. {{fecha}} {{hora}}.',
    geofence_enter: 'Evento de ingreso detectado en zona {{zona.nombre}}. Entidad: {{entidad.nombre}}. {{fecha}} {{hora}}.',
    threshold: 'Umbral superado en zona {{zona.nombre}}. {{fecha}} {{hora}}.',
    inactivity: 'Sin actividad detectada en zona {{zona.nombre}} desde {{fecha}} {{hora}}.',
    status_change: 'Cambio de estado en zona {{zona.nombre}}. Evento: {{evento}}. {{fecha}} {{hora}}.',
  },
};

const PUSH_CHAR_LIMIT = 120;
const EMAIL_SUBJECT_LIMIT = 78;

function substituteVariables(template: string): string {
  const sampleValues: Record<string, string> = {
    '{{unidad.nombre}}': 'Camión-042',
    '{{unidad.placa}}': 'ABC-1234',
    '{{unidad.tipo}}': 'Camión',
    '{{unidad.ubicacion}}': 'CDMX Norte',
    '{{velocidad}}': '95',
    '{{dispositivo.nombre}}': 'GPS-Tracker-07',
    '{{dispositivo.tipo}}': 'GPS',
    '{{dispositivo.serial}}': 'SN-2024-0891',
    '{{dispositivo.estado}}': 'Desconectado',
    '{{zona.nombre}}': 'Almacén Central',
    '{{zona.tipo}}': 'Polígono',
    '{{entidad.nombre}}': 'Camión-042',
    '{{evento}}': 'Salida de geocerca',
    '{{regla.nombre}}': 'Exceso de velocidad',
    '{{severidad}}': 'Alta',
    '{{fecha}}': '09/02/2026',
    '{{hora}}': '14:35',
  };
  let result = template;
  for (const [key, val] of Object.entries(sampleValues)) {
    result = result.replaceAll(key, val);
  }
  return result;
}

const EventRulesPage: React.FC = () => {
  const {
    eventRules,
    fetchEventRules,
    createEventRule,
    updateEventRule,
    deleteEventRule,
    fireEventRule,
    templates,
    fetchTemplates,
    webhookEndpoints,
    fetchWebhookEndpoints,
  } = useNotificationsStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<any>(null);
  const [form] = Form.useForm();
  const [formValues, setFormValues] = useState<any>({});

  useEffect(() => {
    fetchEventRules();
    fetchTemplates();
    fetchWebhookEndpoints();
  }, []);

  const emailTemplates = useMemo(() => templates.filter((t) => t.channel === 'email'), [templates]);

  const currentModule = Form.useWatch('module', form) || formValues.module;
  const currentCondition = Form.useWatch('conditionType', form) || formValues.conditionType;
  const channelEmail = Form.useWatch('email', form);
  const channelWebhook = Form.useWatch('webhook', form);
  const messageTemplate = Form.useWatch('event_message_template', form) || '';

  const availableVariables = useMemo(() => {
    const moduleVars = currentModule ? (variablesByModule[currentModule] || []) : [];
    const merged = Array.from(new Set([...moduleVars, ...commonVariables]));
    return merged;
  }, [currentModule]);

  const handleCreate = () => {
    setEditingRule(null);
    form.resetFields();
    form.setFieldsValue({ enabled: true, cooldown_seconds: 300 });
    setFormValues({ enabled: true, cooldown_seconds: 300 });
    setModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditingRule(record);
    const actions = record.notificationActions || {};
    const vals = {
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
      event_message_template: actions.event_message_template || '',
      cooldown_seconds: actions.cooldown_seconds ?? 300,
      email_template_id: actions.email_template_id || undefined,
      webhook_endpoint_id: actions.webhook_endpoint_id || undefined,
    };
    form.setFieldsValue(vals);
    setFormValues(vals);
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
          event_message_template: values.event_message_template || '',
          cooldown_seconds: values.cooldown_seconds ?? 300,
          email_template_id: values.email_template_id || null,
          webhook_endpoint_id: values.webhook_endpoint_id || null,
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

  const insertVariable = (variable: string) => {
    const current = form.getFieldValue('event_message_template') || '';
    form.setFieldsValue({ event_message_template: current + variable });
  };

  const applySuggestion = () => {
    if (currentModule && currentCondition && autoSuggestions[currentModule]?.[currentCondition]) {
      form.setFieldsValue({ event_message_template: autoSuggestions[currentModule][currentCondition] });
    }
  };

  const previewText = useMemo(() => substituteVariables(messageTemplate), [messageTemplate]);
  const pushWarning = messageTemplate.length > PUSH_CHAR_LIMIT;
  const emailSubjectWarning = messageTemplate.length > EMAIL_SUBJECT_LIMIT;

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
      title: 'Cooldown',
      key: 'cooldown',
      width: 100,
      render: (_: any, record: any) => {
        const cd = record.notificationActions?.cooldown_seconds;
        if (!cd) return <Text type="secondary">—</Text>;
        const mins = Math.floor(cd / 60);
        return <Text type="secondary">{mins}min</Text>;
      },
    },
    {
      title: 'Canales',
      key: 'channels',
      render: (_: any, record: any) => {
        const actions = record.notificationActions || {};
        const channels = ['in_app', 'email', 'push', 'webhook'].filter((ch) => actions[ch]);
        return (
          <Space size={4} wrap>
            {channels.map((key) => (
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

  const previewTabItems = useMemo(() => {
    const items: any[] = [];
    const fv = form.getFieldsValue?.() || formValues;
    const msg = messageTemplate || '';
    const preview = substituteVariables(msg);

    if (fv.in_app) {
      items.push({
        key: 'web',
        label: <span><BellOutlined /> Web</span>,
        children: (
          <Card size="small" data-testid="preview-web">
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <BellOutlined style={{ fontSize: 20, color: '#1677ff', marginTop: 2 }} />
              <div>
                <Text strong style={{ display: 'block' }}>{fv.name || 'Título de la regla'}</Text>
                <Text type="secondary" style={{ fontSize: 13 }}>{preview || 'Sin mensaje configurado'}</Text>
                <br />
                <Text type="secondary" style={{ fontSize: 11 }}>Hace unos segundos</Text>
              </div>
            </div>
          </Card>
        ),
      });
    }

    if (fv.push) {
      items.push({
        key: 'push',
        label: <span><SendOutlined /> Push</span>,
        children: (
          <Card size="small" data-testid="preview-push">
            <div style={{ background: '#f5f5f5', borderRadius: 12, padding: '12px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <Text strong style={{ fontSize: 12 }}>NUMARIS/NEXT</Text>
                <Text type="secondary" style={{ fontSize: 11 }}>ahora</Text>
              </div>
              <Text strong style={{ display: 'block', fontSize: 13 }}>{fv.name || 'Título'}</Text>
              <Text style={{ fontSize: 12 }}>{preview.substring(0, PUSH_CHAR_LIMIT)}{preview.length > PUSH_CHAR_LIMIT ? '...' : ''}</Text>
            </div>
            {pushWarning && (
              <Alert
                type="warning"
                showIcon
                icon={<WarningOutlined />}
                message={`El mensaje tiene ${msg.length} caracteres. Push se truncará a ${PUSH_CHAR_LIMIT}.`}
                style={{ marginTop: 8 }}
                data-testid="warning-push-limit"
              />
            )}
          </Card>
        ),
      });
    }

    if (fv.email) {
      const selectedTemplate = emailTemplates.find((t) => t.id === fv.email_template_id);
      items.push({
        key: 'email',
        label: <span><MailOutlined /> Email</span>,
        children: (
          <Card size="small" data-testid="preview-email">
            <div style={{ border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
              <div style={{ background: '#fafafa', padding: '8px 12px', borderBottom: '1px solid #d9d9d9' }}>
                <Text type="secondary" style={{ fontSize: 11 }}>De: </Text>
                <Text style={{ fontSize: 12 }}>{selectedTemplate?.fromName || 'Numaris/NEXT'} &lt;{selectedTemplate?.fromEmail || 'alertas@numaris.io'}&gt;</Text>
              </div>
              <div style={{ background: '#fafafa', padding: '8px 12px', borderBottom: '1px solid #d9d9d9' }}>
                <Text type="secondary" style={{ fontSize: 11 }}>Asunto: </Text>
                <Text strong style={{ fontSize: 12 }}>{substituteVariables(selectedTemplate?.subjectTemplate || fv.name || 'Alerta')}</Text>
                {emailSubjectWarning && (
                  <Tag color="warning" style={{ marginLeft: 8, fontSize: 10 }}>Asunto largo</Tag>
                )}
              </div>
              <div style={{ padding: 16 }}>
                <Text style={{ fontSize: 13 }}>{preview || 'Sin mensaje configurado'}</Text>
              </div>
            </div>
          </Card>
        ),
      });
    }

    if (fv.webhook) {
      const selectedEndpoint = webhookEndpoints.find((w) => w.id === fv.webhook_endpoint_id);
      items.push({
        key: 'webhook',
        label: <span><GlobalOutlined /> Webhook</span>,
        children: (
          <Card size="small" data-testid="preview-webhook">
            <div style={{ background: '#1a1a1a', color: '#e6e6e6', borderRadius: 8, padding: 12, fontFamily: 'monospace', fontSize: 12 }}>
              <div style={{ color: '#888', marginBottom: 4 }}>POST {selectedEndpoint?.url || 'https://example.com/webhook'}</div>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', color: '#a8e6cf' }}>
{JSON.stringify({
  event: fv.conditionType || 'event_type',
  severity: fv.severity || 'Media',
  rule: fv.name || 'rule_name',
  message: preview.substring(0, 200),
  timestamp: new Date().toISOString(),
}, null, 2)}
              </pre>
            </div>
          </Card>
        ),
      });
    }

    return items;
  }, [messageTemplate, formValues, emailTemplates, webhookEndpoints, pushWarning, emailSubjectWarning]);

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
        width={720}
        data-testid="modal-event-rule"
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ enabled: true, cooldown_seconds: 300 }}
          onValuesChange={(_, allValues) => setFormValues(allValues)}
        >
          <Form.Item
            name="name"
            label="Nombre"
            rules={[{ required: true, message: 'El nombre es requerido' }]}
          >
            <Input placeholder="Nombre de la regla" data-testid="input-name" />
          </Form.Item>

          <Form.Item name="description" label="Descripción">
            <TextArea rows={2} placeholder="Descripción opcional" data-testid="input-description" />
          </Form.Item>

          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item
              name="module"
              label="Módulo"
              rules={[{ required: true, message: 'Selecciona un módulo' }]}
              style={{ flex: 1 }}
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
              rules={[{ required: true, message: 'Selecciona un tipo' }]}
              style={{ flex: 1 }}
            >
              <Select placeholder="Selecciona un tipo" data-testid="select-condition-type">
                <Select.Option value="threshold">Threshold</Select.Option>
                <Select.Option value="geofence_exit">Geofence Exit</Select.Option>
                <Select.Option value="geofence_enter">Geofence Enter</Select.Option>
                <Select.Option value="inactivity">Inactivity</Select.Option>
                <Select.Option value="status_change">Status Change</Select.Option>
              </Select>
            </Form.Item>
          </div>

          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item
              name="severity"
              label="Severidad"
              rules={[{ required: true, message: 'Selecciona la severidad' }]}
              style={{ flex: 1 }}
            >
              <Select placeholder="Selecciona la severidad" data-testid="select-severity">
                <Select.Option value="Alta">Alta</Select.Option>
                <Select.Option value="Media">Media</Select.Option>
                <Select.Option value="Baja">Baja</Select.Option>
                <Select.Option value="Informativo">Informativo</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item name="enabled" label="Habilitada" valuePropName="checked" style={{ flex: 1 }}>
              <Switch data-testid="switch-enabled" />
            </Form.Item>
          </div>

          <Divider orientation={"left" as any} plain><Text strong>Mensaje de evento</Text></Divider>

          <div style={{ marginBottom: 8 }}>
            <Space size={4} wrap>
              <Text type="secondary" style={{ fontSize: 12, marginRight: 4 }}>Variables:</Text>
              {availableVariables.map((v) => (
                <Button
                  key={v}
                  size="small"
                  type="dashed"
                  onClick={() => insertVariable(v)}
                  data-testid={`button-var-${v}`}
                  style={{ fontSize: 11, padding: '0 6px', height: 22 }}
                >
                  {v}
                </Button>
              ))}
            </Space>
          </div>

          {currentModule && currentCondition && autoSuggestions[currentModule]?.[currentCondition] && (
            <div style={{ marginBottom: 8 }}>
              <Button
                size="small"
                type="link"
                onClick={applySuggestion}
                data-testid="button-auto-suggest"
                style={{ padding: 0, fontSize: 12 }}
              >
                Usar sugerencia automática para {currentModule}/{currentCondition}
              </Button>
            </div>
          )}

          <Form.Item name="event_message_template" label={null}>
            <TextArea
              rows={3}
              placeholder="Escribe el mensaje del evento. Usa las variables de arriba para personalizar."
              data-testid="input-message-template"
              showCount
              maxLength={500}
            />
          </Form.Item>

          {pushWarning && (
            <Alert
              type="warning"
              showIcon
              message={`Push: ${messageTemplate.length}/${PUSH_CHAR_LIMIT} caracteres. El mensaje se truncará en notificaciones push.`}
              style={{ marginBottom: 12 }}
              data-testid="warning-push-chars"
            />
          )}

          <Divider orientation={"left" as any} plain><Text strong>Canales y configuración</Text></Divider>

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
            <Form.Item name="in_app" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Checkbox data-testid="checkbox-in-app"><BellOutlined /> En app</Checkbox>
            </Form.Item>
            <Form.Item name="email" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Checkbox data-testid="checkbox-email"><MailOutlined /> Correo</Checkbox>
            </Form.Item>
            <Form.Item name="push" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Checkbox data-testid="checkbox-push"><SendOutlined /> Push</Checkbox>
            </Form.Item>
            <Form.Item name="webhook" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Checkbox data-testid="checkbox-webhook"><GlobalOutlined /> Webhook</Checkbox>
            </Form.Item>
          </div>

          {channelEmail && (
            <Form.Item name="email_template_id" label="Plantilla de correo">
              <Select
                placeholder="Selecciona una plantilla de email"
                allowClear
                data-testid="select-email-template"
              >
                {emailTemplates.map((t) => (
                  <Select.Option key={t.id} value={t.id}>
                    {t.name} — {t.fromName || 'Sin remitente'}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          )}

          {channelWebhook && (
            <Form.Item name="webhook_endpoint_id" label="Endpoint de webhook">
              <Select
                placeholder="Selecciona un endpoint"
                allowClear
                data-testid="select-webhook-endpoint"
              >
                {webhookEndpoints.filter((w) => w.enabled).map((w) => (
                  <Select.Option key={w.id} value={w.id}>
                    {w.name} — {w.url}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          )}

          <Form.Item name="cooldown_seconds" label="Cooldown (segundos entre envíos)">
            <InputNumber
              min={0}
              max={86400}
              step={60}
              placeholder="300"
              style={{ width: '100%' }}
              data-testid="input-cooldown"
              addonAfter={
                <Text type="secondary" style={{ fontSize: 11 }}>
                  {(() => {
                    const cd = form.getFieldValue('cooldown_seconds') || 300;
                    const mins = Math.floor(cd / 60);
                    return mins > 0 ? `${mins} min` : `${cd} seg`;
                  })()}
                </Text>
              }
            />
          </Form.Item>

          {previewTabItems.length > 0 && (
            <>
              <Divider orientation={"left" as any} plain><Text strong>Vista previa por canal</Text></Divider>
              <Tabs items={previewTabItems} size="small" data-testid="tabs-channel-preview" />
            </>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default EventRulesPage;
