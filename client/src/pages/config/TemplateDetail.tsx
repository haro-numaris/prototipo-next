import React, { useState, useEffect } from 'react';
import { Typography, Button, Dropdown, Tag, Switch, Spin, Modal, message, Divider, Space } from 'antd';
import {
  EditOutlined, MoreOutlined, CopyOutlined,
  DeleteOutlined, MailOutlined, MobileOutlined, DesktopOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { ModulePageHeader } from '../../components/common/ModuleComponents';
import TemplateEditorModal from './TemplateEditor';

const { Title, Text } = Typography;

const templateVariables: { key: string; label: string }[] = [
  { key: 'companyName', label: 'Nombre de la compañía' },
  { key: 'firstName', label: 'Nombre' },
  { key: 'lastName', label: 'Apellido' },
  { key: 'event.url', label: 'URL del evento' },
  { key: 'event.url_web', label: 'URL pública del evento' },
  { key: 'location.url_gmaps', label: 'URL de ubicación en Google Maps' },
  { key: 'event.time_local', label: 'Hora local del evento' },
  { key: 'unit.name', label: 'Nombre de la unidad' },
  { key: 'unidad', label: 'ID de Unidad' },
  { key: 'evento', label: 'Nombre del evento' },
  { key: 'ubicacion', label: 'Ubicación' },
  { key: 'hora', label: 'Hora' },
  { key: 'fecha', label: 'Fecha' },
  { key: 'velocidad', label: 'Velocidad' },
  { key: 'conductor', label: 'Conductor' },
  { key: 'event_message', label: 'Mensaje del evento' },
  { key: 'unit_name', label: 'Nombre de unidad' },
  { key: 'unit_id', label: 'ID de unidad' },
  { key: 'device_name', label: 'Nombre del dispositivo' },
  { key: 'device_id', label: 'ID del dispositivo' },
  { key: 'zone_name', label: 'Nombre de zona' },
  { key: 'zone_id', label: 'ID de zona' },
  { key: 'rule_name', label: 'Nombre de regla' },
  { key: 'rule_id', label: 'ID de regla' },
  { key: 'severity', label: 'Severidad' },
  { key: 'timestamp', label: 'Fecha y hora' },
  { key: 'context_url', label: 'URL de contexto' },
  { key: 'count', label: 'Conteo' },
  { key: 'speed', label: 'Velocidad actual' },
  { key: 'speed_limit', label: 'Límite de velocidad' },
  { key: 'location', label: 'Ubicación GPS' },
  { key: 'driver_name', label: 'Nombre del conductor' },
];

const channelConfig: Record<string, { label: string; icon: React.ReactNode }> = {
  email: { label: 'Email', icon: <MailOutlined style={{ color: '#1867FF' }} /> },
  push: { label: 'Notificación push', icon: <MobileOutlined style={{ color: '#52c41a' }} /> },
  in_app: { label: 'Notificación web', icon: <DesktopOutlined style={{ color: '#722ed1' }} /> },
};

const SectionCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div style={{ border: '1px solid #d9d9d9', borderRadius: 12, overflow: 'hidden', marginBottom: 24, boxShadow: 'none' }}>
    <div style={{ padding: '16px 24px 0 24px' }}>
      <Text strong style={{ fontSize: 15, color: '#1D2939' }}>{title}</Text>
    </div>
    <div style={{ padding: '16px 24px 24px 24px' }}>{children}</div>
  </div>
);

const FieldBlock: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div style={{ marginBottom: 20 }}>
    <Text style={{ color: '#667085', fontSize: 13, display: 'block', marginBottom: 4 }}>{label}</Text>
    <div>{children}</div>
  </div>
);

const highlightVariables = (text: string) => {
  if (!text) return null;
  const parts = text.split(/(\{\{[^}]+\}\})/g);
  return parts.map((part, i) => {
    if (part.match(/^\{\{[^}]+\}\}$/)) {
      const varName = part.replace(/\{\{|\}\}/g, '').trim();
      const label = getVarLabel(varName);
      return (
        <Tag key={i} style={{ background: '#f9f0ff', color: '#722ed1', border: '1px solid #d3adf7', borderRadius: 4, margin: '0 2px', fontSize: 12, verticalAlign: 'middle', fontWeight: 500 }}>
          {label}
        </Tag>
      );
    }
    return <span key={i}>{part}</span>;
  });
};

const getVarLabel = (key: string) => {
  const v = templateVariables.find(tv => tv.key === key);
  return v ? v.label : key;
};

const highlightVariablesHtml = (html: string) => {
  if (!html) return '';
  return html.replace(/\{\{([^}]+)\}\}/g, (_match, key) => {
    const label = getVarLabel(key.trim());
    return `<span style="background:#f9f0ff;color:#722ed1;border:1px solid #d3adf7;border-radius:4px;padding:1px 8px;font-size:12px;display:inline-block;margin:0 2px;vertical-align:middle;font-weight:500;">${label}</span>`;
  });
};

const TemplateDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { templates, fetchTemplates, updateTemplate, deleteTemplate } = useNotificationsStore();
  const [template, setTemplate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalEditId, setModalEditId] = useState<string | null>(null);
  const [modalDuplicateId, setModalDuplicateId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchTemplates().finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (templates.length > 0 && id) {
      const found = templates.find((t: any) => t.id === id);
      setTemplate(found || null);
    }
  }, [templates, id]);

  const handleToggleStatus = async () => {
    if (!template) return;
    const newStatus = template.status === 'active' ? 'inactive' : 'active';
    await updateTemplate(template.id, { status: newStatus } as any);
    message.success(newStatus === 'active' ? 'Plantilla activada' : 'Plantilla desactivada');
    fetchTemplates();
  };

  const handleDuplicate = () => {
    if (!template) return;
    setModalEditId(null);
    setModalDuplicateId(template.id);
    setModalOpen(true);
  };

  const handleDelete = () => {
    if (!template) return;
    Modal.confirm({
      title: '¿Eliminar plantilla?',
      content: `Se eliminará permanentemente "${template.name}". Esta acción no se puede deshacer.`,
      okText: 'Eliminar',
      okButtonProps: { danger: true, style: { color: 'white' } },
      cancelText: 'Cancelar',
      onOk: async () => {
        await deleteTemplate(template.id);
        message.success('Plantilla eliminada');
        navigate('/usuarios/plantillas-notificacion');
      },
    });
  };

  const menuItems = [
    { key: 'duplicate', label: 'Duplicar', icon: <CopyOutlined />, onClick: handleDuplicate },
    {
      key: 'toggle',
      label: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <span>{template?.status === 'active' ? 'Desactivar' : 'Activar'}</span>
          <Switch size="small" checked={template?.status === 'active'} onChange={handleToggleStatus} onClick={(_, e) => e.stopPropagation()} />
        </div>
      ),
    },
    { type: 'divider' as const },
    { key: 'delete', label: 'Eliminar', icon: <DeleteOutlined />, danger: true, onClick: handleDelete },
  ];

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}><Spin size="large" /></div>;
  }

  if (!template) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 16 }}>
        <Text style={{ color: '#667085', fontSize: 16 }}>Plantilla no encontrada</Text>
        <Button onClick={() => navigate('/usuarios/plantillas-notificacion')} data-testid="button-back-list">Volver a la lista</Button>
      </div>
    );
  }

  const ch = channelConfig[template.channel] || channelConfig.email;
  const recipients: string[] = Array.isArray(template.recipients) ? template.recipients : [];
  const usedVars = templateVariables.filter(v => {
    const pattern = `{{${v.key}}}`;
    return (template.subjectTemplate || template.subject || '').includes(pattern) ||
           (template.bodyTemplate || template.body || '').includes(pattern);
  });
  const createdByEmail = template.createdBy || 'admin@numaris.com';
  const updatedByEmail = template.updatedBy || 'admin@numaris.com';
  const fromEmails: string[] = template.fromEmail ? [template.fromEmail] : [];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title={template.name}
          backAction={() => navigate('/usuarios/plantillas-notificacion')}
          extraAction={
            <Space>
              <Button
                onClick={() => { setModalEditId(template.id); setModalDuplicateId(null); setModalOpen(true); }}
                style={{ borderRadius: 8, borderColor: '#d9d9d9', height: 32, padding: '0 12px' }}
                data-testid="button-edit"
              >
                Editar
              </Button>
              <Dropdown menu={{ items: menuItems }} trigger={['click']}>
                <Button
                  icon={<MoreOutlined />}
                  style={{ borderRadius: 8, borderColor: '#d9d9d9', height: 32, width: 32, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  data-testid="button-actions"
                />
              </Dropdown>
            </Space>
          }
        />
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', padding: '0 24px 24px 24px' }}>
        <div style={{ width: '100%' }}>
          <SectionCard title="Información General">
            {/* Row: Name + Subject */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 4 }}>
              <FieldBlock label="Nombre de la plantilla">
                <Text strong style={{ color: '#1D2939', fontSize: 14 }}>{template.name}</Text>
              </FieldBlock>
              <FieldBlock label="Asunto">
                <div style={{ lineHeight: 2 }}>{highlightVariables(template.subjectTemplate || template.subject || '-')}</div>
              </FieldBlock>
            </div>

            <Divider style={{ margin: '8px 0 20px' }} />

            {/* Sender / Recipient config */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <div>
                <Text strong style={{ color: '#1D2939', fontSize: 13, display: 'block', marginBottom: 16 }}>Configuración del Remitente</Text>
                <FieldBlock label="Nombre">
                  <Text style={{ color: '#1D2939' }}>{template.fromName || 'Sin configurar'}</Text>
                </FieldBlock>
                <FieldBlock label="Remitentes">
                  {fromEmails.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {fromEmails.map((email: string, i: number) => (
                        <Tag key={i} color="blue" style={{ borderRadius: 4 }}>{email}</Tag>
                      ))}
                    </div>
                  ) : (
                    <Text style={{ color: '#8c8c8c' }}>Sin remitentes configurados</Text>
                  )}
                </FieldBlock>
              </div>
              <div>
                <Text strong style={{ color: '#1D2939', fontSize: 13, display: 'block', marginBottom: 16 }}>Configuración del Destinatario</Text>
                <FieldBlock label="Destinatarios">
                  {recipients.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {recipients.map((r: string, i: number) => (
                        <Tag key={i} style={{ borderRadius: 4 }}>{r}</Tag>
                      ))}
                    </div>
                  ) : (
                    <Text style={{ color: '#8c8c8c' }}>Sin destinatarios configurados</Text>
                  )}
                </FieldBlock>
              </div>
            </div>

            <Divider style={{ margin: '4px 0 20px' }} />

            {/* Created / Modified */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 4 }}>
              <FieldBlock label="Creado por:">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <a style={{ color: '#1867FF', fontSize: 14 }}>{createdByEmail}</a>
                  {template.createdAt && (
                    <Text style={{ color: '#667085', fontSize: 13 }}>
                      {(() => { const d = new Date(template.createdAt); const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']; return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; })()}
                    </Text>
                  )}
                </div>
              </FieldBlock>
              <FieldBlock label="Modificado por:">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <a style={{ color: '#1867FF', fontSize: 14 }}>{updatedByEmail}</a>
                  {template.updatedAt && (
                    <Text style={{ color: '#667085', fontSize: 13 }}>
                      {(() => { const d = new Date(template.updatedAt); const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']; return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; })()}
                    </Text>
                  )}
                </div>
              </FieldBlock>
            </div>

          </SectionCard>

          <SectionCard title="Mensaje del evento">
            <div
              style={{ lineHeight: 1.8, color: '#3F3F3F', fontSize: 14 }}
              data-testid="text-template-body"
              dangerouslySetInnerHTML={{ __html: highlightVariablesHtml(template.bodyTemplate || template.body || '') }}
            />
          </SectionCard>
        </div>
      </div>

      <TemplateEditorModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setModalEditId(null); setModalDuplicateId(null); fetchTemplates(); }}
        editId={modalEditId}
        duplicateId={modalDuplicateId}
      />
    </div>
  );
};

export default TemplateDetail;
