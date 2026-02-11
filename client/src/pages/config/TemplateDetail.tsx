import React, { useState, useEffect } from 'react';
import { Typography, Button, Dropdown, Tag, Switch, Spin, Modal, message, Divider, Space } from 'antd';
import {
  EditOutlined, MoreOutlined, CopyOutlined,
  DeleteOutlined, MailOutlined, MobileOutlined, DesktopOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { ModulePageHeader } from '../../components/common/ModuleComponents';

const { Title, Text } = Typography;

const templateVariables = [
  'event_message', 'unit_name', 'unit_id', 'device_name', 'device_id',
  'zone_name', 'zone_id', 'rule_name', 'rule_id',
  'severity', 'timestamp', 'context_url', 'count', 'speed', 'conductor',
  'companyName', 'firstName', 'lastName', 'evento', 'ubicacion', 'hora', 'fecha', 'velocidad',
  'speed_limit', 'location', 'driver_name',
];

const channelConfig: Record<string, { label: string; icon: React.ReactNode }> = {
  email: { label: 'Email', icon: <MailOutlined style={{ color: '#1867FF' }} /> },
  push: { label: 'Notificación push', icon: <MobileOutlined style={{ color: '#52c41a' }} /> },
  in_app: { label: 'Notificación web', icon: <DesktopOutlined style={{ color: '#722ed1' }} /> },
};

const SectionCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div style={{ border: '1px solid #E4E7EC', borderRadius: 16, overflow: 'hidden', marginBottom: 24 }}>
    <div style={{ background: '#FAFAFA', padding: '14px 24px', borderBottom: '1px solid #E4E7EC' }}>
      <Text strong style={{ fontSize: 14, color: '#1D2939' }}>{title}</Text>
    </div>
    <div style={{ padding: 24 }}>{children}</div>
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
      const varName = part.replace(/\{\{|\}\}/g, '');
      return (
        <Tag key={i} style={{ background: '#f9f0ff', color: '#722ed1', border: '1px solid #d3adf7', borderRadius: 4, margin: '0 2px', fontSize: 12, verticalAlign: 'middle' }}>
          {varName}
        </Tag>
      );
    }
    return <span key={i}>{part}</span>;
  });
};

const highlightVariablesHtml = (html: string) => {
  if (!html) return '';
  return html.replace(/\{\{([^}]+)\}\}/g, '<span style="background:#f9f0ff;color:#722ed1;border:1px solid #d3adf7;border-radius:4px;padding:1px 8px;font-size:12px;display:inline-block;margin:0 2px;vertical-align:middle;font-weight:500;">$1</span>');
};

const TemplateDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { templates, fetchTemplates, updateTemplate, deleteTemplate } = useNotificationsStore();
  const [template, setTemplate] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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
    navigate(`/usuarios/plantillas/nueva?duplicate=${template.id}`);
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
    const pattern = `{{${v}}}`;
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
                onClick={() => navigate(`/usuarios/plantillas/${template.id}/editar`)}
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
        <div style={{ maxWidth: 896 }}>
          <SectionCard title="Configuración de plantilla">
            {/* Row: Name + Subject */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 4 }}>
              <FieldBlock label="Nombre de la plantilla">
                <Text strong style={{ color: '#1D2939', fontSize: 14 }}>{template.name}</Text>
              </FieldBlock>
              <FieldBlock label="Asunto">
                <div style={{ lineHeight: 2 }}>{highlightVariables(template.subjectTemplate || template.subject || '-')}</div>
              </FieldBlock>
            </div>

            {/* Tipo */}
            <FieldBlock label="Tipo">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {ch.icon}
                <Text style={{ color: '#1D2939' }}>{ch.label}</Text>
              </div>
            </FieldBlock>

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
              <FieldBlock label="Creado por">
                <div>
                  <a style={{ color: '#1867FF', fontSize: 14 }}>{createdByEmail}</a>
                  {template.createdAt && (
                    <Text style={{ color: '#667085', fontSize: 13, display: 'block', marginTop: 2 }}>
                      {new Date(template.createdAt).toLocaleString('es-MX', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  )}
                </div>
              </FieldBlock>
              <FieldBlock label="Modificado por">
                <div>
                  <a style={{ color: '#1867FF', fontSize: 14 }}>{updatedByEmail}</a>
                  {template.updatedAt && (
                    <Text style={{ color: '#667085', fontSize: 13, display: 'block', marginTop: 2 }}>
                      {new Date(template.updatedAt).toLocaleString('es-MX', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  )}
                </div>
              </FieldBlock>
            </div>

            {/* Variables */}
            {usedVars.length > 0 && (
              <FieldBlock label="Variables disponibles">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {usedVars.map(v => (
                    <Tag key={v} style={{ background: '#fff', color: '#344054', border: '1px solid #D0D5DD', borderRadius: 4, fontSize: 12 }}>
                      {v}
                    </Tag>
                  ))}
                </div>
              </FieldBlock>
            )}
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
    </div>
  );
};

export default TemplateDetail;
