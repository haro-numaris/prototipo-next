import React, { useEffect, useState, useRef } from 'react';
import { Typography, Button, Space, Modal, Form, Input, Empty, Popconfirm, message, Divider, Tag, Spin, Alert } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, MailOutlined, CopyOutlined, EyeOutlined, WarningOutlined, LockOutlined, SearchOutlined } from '@ant-design/icons';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

const { Title, Text } = Typography;
const { TextArea } = Input;

const templateVariables = [
  '{{event_message}}', '{{unit_name}}', '{{unit_id}}', '{{device_name}}', '{{device_id}}',
  '{{zone_name}}', '{{zone_id}}', '{{rule_name}}', '{{rule_id}}',
  '{{severity}}', '{{timestamp}}', '{{context_url}}', '{{count}}', '{{speed}}',
];

const NotificationTemplatesPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { templates, fetchTemplates, createTemplate, updateTemplate, deleteTemplate } = useNotificationsStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<any>(null);
  const [editingTemplate, setEditingTemplate] = useState<any>(null);
  const [form] = Form.useForm();
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const pageSize = 10;
  const canManageTemplates = currentUser.permissions.notifications.manage_templates;

  useEffect(() => {
    setLoading(true);
    fetchTemplates().finally(() => setLoading(false));
  }, []);

  const subjectValue = Form.useWatch('subjectTemplate', form);

  const handleCreate = () => {
    setEditingTemplate(null);
    form.resetFields();
    form.setFieldsValue({ channel: 'email' });
    setModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditingTemplate(record);
    form.setFieldsValue({
      name: record.name,
      fromName: record.fromName || '',
      fromEmail: record.fromEmail || '',
      subjectTemplate: record.subjectTemplate || record.subject || '',
      bodyTemplate: record.bodyTemplate || record.body || '',
    });
    setModalOpen(true);
  };

  const handleDuplicate = (record: any) => {
    setEditingTemplate(null);
    form.setFieldsValue({
      name: `${record.name} (copia)`,
      fromName: record.fromName || '',
      fromEmail: record.fromEmail || '',
      subjectTemplate: record.subjectTemplate || record.subject || '',
      bodyTemplate: record.bodyTemplate || record.body || '',
    });
    setModalOpen(true);
  };

  const handlePreview = (record: any) => {
    setPreviewTemplate(record);
    setPreviewOpen(true);
  };

  const handleDelete = async (id: string) => {
    await deleteTemplate(id);
    message.success('Plantilla eliminada');
    fetchTemplates();
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        ...values,
        channel: 'email',
        appliesTo: 'sistema',
        subject: values.subjectTemplate,
        body: values.bodyTemplate,
      };
      if (editingTemplate) {
        await updateTemplate(editingTemplate.id, payload);
        message.success('Plantilla actualizada');
      } else {
        await createTemplate(payload);
        message.success('Plantilla creada');
      }
      setModalOpen(false);
      form.resetFields();
      setEditingTemplate(null);
      fetchTemplates();
    } catch {
    }
  };

  const insertVariable = (fieldName: string, variable: string) => {
    const current = form.getFieldValue(fieldName) || '';
    form.setFieldsValue({ [fieldName]: current + variable });
  };

  const renderPreview = (text: string) => {
    if (!text) return '';
    return text
      .replace(/\{\{unit_name\}\}/g, 'Unidad ABC-123')
      .replace(/\{\{unit_id\}\}/g, 'U-001')
      .replace(/\{\{device_name\}\}/g, 'GPS Tracker Pro')
      .replace(/\{\{device_id\}\}/g, 'D-042')
      .replace(/\{\{zone_name\}\}/g, 'Base Central CDMX')
      .replace(/\{\{zone_id\}\}/g, 'Z-007')
      .replace(/\{\{rule_name\}\}/g, 'Exceso de velocidad')
      .replace(/\{\{rule_id\}\}/g, 'R-015')
      .replace(/\{\{severity\}\}/g, 'Alta')
      .replace(/\{\{timestamp\}\}/g, new Date().toLocaleString('es-MX'))
      .replace(/\{\{context_url\}\}/g, 'https://app.numaris.io/evento/123')
      .replace(/\{\{count\}\}/g, '3')
      .replace(/\{\{speed\}\}/g, '95 km/h')
      .replace(/\{\{event_message\}\}/g, 'Se ha detectado un exceso de velocidad en la unidad TRK-001. Velocidad: 135 km/h.');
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
      width: 200,
      sortable: true,
      isLink: true,
      render: (name: string) => (
        <span style={{ color: '#1867FF', fontWeight: 500, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={name}>
          {name}
        </span>
      ),
    },
    {
      key: 'fromName',
      title: 'Remitente',
      dataIndex: 'fromName',
      width: 200,
      render: (_: any, record: any) => {
        const from = record.fromName ? `${record.fromName} <${record.fromEmail || ''}>` : 'Sin configurar';
        return (
          <span style={{ color: record.fromName ? '#3F3F3F' : '#8c8c8c', fontSize: 13, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={from}>
            {from}
          </span>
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
      key: 'createdAt',
      title: 'Fecha',
      dataIndex: 'createdAt',
      width: 120,
      sortable: true,
      render: (date: string) => (
        <span style={{ color: '#3F3F3F' }}>{date ? new Date(date).toLocaleDateString('es-MX') : '-'}</span>
      ),
    },
    {
      key: 'actions',
      title: 'Acciones',
      dataIndex: 'id',
      width: 140,
      render: (_: any, record: any) => (
        <Space size={4}>
          <Button type="text" icon={<EyeOutlined />} onClick={() => handlePreview(record)} size="small" data-testid={`button-preview-${record.id}`} />
          <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} size="small" data-testid={`button-edit-template-${record.id}`} />
          <Button type="text" icon={<CopyOutlined />} onClick={() => handleDuplicate(record)} size="small" data-testid={`button-duplicate-${record.id}`} />
          <Popconfirm title="¿Eliminar esta plantilla?" onConfirm={() => handleDelete(record.id)} okText="Sí" cancelText="No">
            <Button type="text" danger icon={<DeleteOutlined />} size="small" data-testid={`button-delete-template-${record.id}`} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const VariableChips: React.FC<{ targetField: string }> = ({ targetField }) => (
    <div style={{ background: '#f9f0ff', border: '1px solid #d3adf7', borderRadius: 8, padding: 12, marginBottom: 12 }}>
      <Text strong style={{ color: '#722ed1', fontSize: 12, display: 'block', marginBottom: 8 }}>Variables disponibles (clic para insertar)</Text>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {templateVariables.map((v) => (
          <Tag
            key={v}
            style={{ cursor: 'pointer', borderColor: '#d3adf7', background: '#fff', borderRadius: 4, fontSize: 11 }}
            onClick={() => insertVariable(targetField, v)}
            data-testid={`tag-var-${targetField}-${v.replace(/[{}]/g, '')}`}
          >
            <span style={{ color: '#722ed1' }}>{v}</span>
          </Tag>
        ))}
      </div>
    </div>
  );

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title="Plantillas de Email"
          primaryAction={canManageTemplates ? { label: 'Nueva plantilla', onClick: handleCreate, icon: <PlusOutlined /> } : undefined}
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
                  onRowClick={(record) => handleEdit(record)}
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

      <Modal
        title={editingTemplate ? 'Editar plantilla de email' : 'Nueva plantilla de email'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); form.resetFields(); setEditingTemplate(null); }}
        okText={editingTemplate ? 'Guardar' : 'Crear'}
        cancelText="Cancelar"
        width={680}
        destroyOnClose
        data-testid="modal-template-form"
      >
        <Form form={form} layout="vertical" initialValues={{ channel: 'email' }}>
          <Form.Item name="name" label="Nombre" rules={[{ required: true, message: 'El nombre es requerido' }]}>
            <Input placeholder="Ej: Alerta operativa" data-testid="input-template-name" />
          </Form.Item>

          <Divider orientation={"left" as any} plain style={{ margin: '8px 0 16px' }}>
            <Text strong style={{ fontSize: 13 }}>Remitente</Text>
          </Divider>

          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="fromName" label="Nombre del remitente" style={{ flex: 1 }}>
              <Input placeholder="Numaris/NEXT Alertas" data-testid="input-from-name" />
            </Form.Item>
            <Form.Item name="fromEmail" label="Email del remitente" style={{ flex: 1 }}>
              <Input placeholder="alertas@numaris.io" data-testid="input-from-email" />
            </Form.Item>
          </div>

          <Divider orientation={"left" as any} plain style={{ margin: '8px 0 16px' }}>
            <Text strong style={{ fontSize: 13 }}>Contenido</Text>
          </Divider>

          <VariableChips targetField="subjectTemplate" />
          <Form.Item
            name="subjectTemplate"
            label="Asunto del correo"
            rules={[{ required: true, message: 'El asunto es requerido' }]}
            help={subjectValue && subjectValue.length > 78 ? (
              <span style={{ color: '#faad14' }}>
                <WarningOutlined /> El asunto tiene {subjectValue.length} caracteres. Se recomienda ≤ 78 para mejor visualización.
              </span>
            ) : undefined}
          >
            <Input placeholder="Alerta: {{rule_name}} - {{severity}}" data-testid="input-subject-template" />
          </Form.Item>

          <VariableChips targetField="bodyTemplate" />
          <Form.Item
            name="bodyTemplate"
            label="Cuerpo del correo (HTML o texto)"
            rules={[{ required: true, message: 'El cuerpo es requerido' }]}
          >
            <TextArea rows={8} placeholder="Contenido del correo con {{variables}}" data-testid="input-body-template" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Vista previa del email"
        open={previewOpen}
        onCancel={() => setPreviewOpen(false)}
        footer={<Button onClick={() => setPreviewOpen(false)}>Cerrar</Button>}
        width={600}
        data-testid="modal-preview"
      >
        {previewTemplate && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Text strong>De: </Text>
              <Text>{previewTemplate.fromName || 'Numaris/NEXT'} &lt;{previewTemplate.fromEmail || 'alertas@numaris.io'}&gt;</Text>
            </div>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Asunto: </Text>
              <Text>{renderPreview(previewTemplate.subjectTemplate || previewTemplate.subject || '')}</Text>
            </div>
            <Divider />
            <div
              style={{ padding: 16, background: '#fafafa', borderRadius: 8, border: '1px solid #f0f0f0', minHeight: 200 }}
              dangerouslySetInnerHTML={{ __html: renderPreview(previewTemplate.bodyTemplate || previewTemplate.body || '') }}
            />
            <Alert
              type="info"
              showIcon
              style={{ marginTop: 16 }}
              message="Los valores mostrados son datos de ejemplo para previsualización."
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default NotificationTemplatesPage;
