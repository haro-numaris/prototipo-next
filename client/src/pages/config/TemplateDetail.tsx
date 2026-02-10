import React, { useState, useEffect } from 'react';
import { Typography, Button, Dropdown, Tag, Switch, Spin, Modal, message, Divider } from 'antd';
import {
  ArrowLeftOutlined, EditOutlined, MoreOutlined, CopyOutlined,
  DeleteOutlined, MailOutlined, MobileOutlined, DesktopOutlined,
  UserOutlined, CalendarOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useNotificationsStore } from '../../lib/notificationsStore';

const { Title, Text } = Typography;

const templateVariables = [
  'event_message', 'unit_name', 'unit_id', 'device_name', 'device_id',
  'zone_name', 'zone_id', 'rule_name', 'rule_id',
  'severity', 'timestamp', 'context_url', 'count', 'speed', 'conductor',
  'companyName', 'firstName', 'lastName', 'evento', 'ubicacion', 'hora', 'fecha', 'velocidad',
];

const categoryLabels: Record<string, string> = {
  alertas_operativas: 'Alertas Operativas',
  mantenimiento: 'Eventos de Mantenimiento',
  reportes: 'Reportes Programados',
  comunicacion_interna: 'Comunicación Interna',
  marketing: 'Marketing y Branding',
};

const channelConfig: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  email: { label: 'Email', icon: <MailOutlined />, color: '#1867FF' },
  push: { label: 'Móvil', icon: <MobileOutlined />, color: '#52c41a' },
  in_app: { label: 'Web', icon: <DesktopOutlined />, color: '#722ed1' },
};

const SectionCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div style={{ border: '1px solid #E4E7EC', borderRadius: 16, overflow: 'hidden', marginBottom: 24 }}>
    <div style={{ background: '#FAFAFA', padding: '14px 24px', borderBottom: '1px solid #E4E7EC' }}>
      <Text strong style={{ fontSize: 14, color: '#1D2939' }}>{title}</Text>
    </div>
    <div style={{ padding: 24 }}>{children}</div>
  </div>
);

const InfoRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div style={{ display: 'flex', marginBottom: 16 }}>
    <Text style={{ color: '#667085', fontSize: 13, width: 180, flexShrink: 0 }}>{label}</Text>
    <div style={{ flex: 1 }}>{children}</div>
  </div>
);

const highlightVariables = (text: string) => {
  if (!text) return null;
  const parts = text.split(/(\{\{[^}]+\}\})/g);
  return parts.map((part, i) => {
    if (part.match(/^\{\{[^}]+\}\}$/)) {
      return (
        <Tag key={i} style={{ background: '#f9f0ff', color: '#722ed1', border: '1px solid #d3adf7', borderRadius: 4, margin: '0 2px', fontSize: 12 }}>
          {part}
        </Tag>
      );
    }
    return <span key={i}>{part}</span>;
  });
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

  const handleDuplicate = async () => {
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

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#fff' }}>
      <div style={{ background: '#fff', padding: '12px 24px', borderBottom: '1px solid #E4E7EC', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }} onClick={() => navigate('/usuarios/plantillas-notificacion')} data-testid="button-back">
          <ArrowLeftOutlined style={{ fontSize: 14 }} />
          <Title level={5} style={{ margin: 0, fontWeight: 600 }}>{template.name}</Title>
          {template.status === 'inactive' && <Tag color="default" style={{ marginLeft: 8 }}>Inactiva</Tag>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button icon={<EditOutlined />} onClick={() => navigate(`/usuarios/plantillas/${template.id}/editar`)} data-testid="button-edit">Editar</Button>
          <Dropdown menu={{ items: menuItems }} trigger={['click']}>
            <Button icon={<MoreOutlined />} data-testid="button-actions" />
          </Dropdown>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        <div style={{ maxWidth: 896, margin: '0 auto' }}>
          <SectionCard title="Configuración de plantilla">
            <InfoRow label="Nombre">
              <Text strong style={{ color: '#1D2939' }}>{template.name}</Text>
            </InfoRow>
            <InfoRow label="Tipo">
              <Tag icon={ch.icon} color="blue" style={{ borderRadius: 4 }}>{ch.label}</Tag>
            </InfoRow>
            {template.category && (
              <InfoRow label="Categoría">
                <Text style={{ color: '#3F3F3F' }}>{categoryLabels[template.category] || template.category}</Text>
              </InfoRow>
            )}
            <InfoRow label="Asunto">
              <div style={{ lineHeight: 2 }}>{highlightVariables(template.subjectTemplate || template.subject || '-')}</div>
            </InfoRow>

            <Divider style={{ margin: '16px 0' }} />

            <InfoRow label="Remitente">
              <div>
                <Text style={{ color: '#1D2939' }}>{template.fromName || 'Sin configurar'}</Text>
                {template.fromEmail && <Text style={{ color: '#667085', marginLeft: 8 }}>&lt;{template.fromEmail}&gt;</Text>}
              </div>
            </InfoRow>
            <InfoRow label="Destinatarios">
              {recipients.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {recipients.map((r: string, i: number) => (
                    <Tag key={i} style={{ borderRadius: 4 }}>{r}</Tag>
                  ))}
                </div>
              ) : (
                <Text style={{ color: '#8c8c8c' }}>Sin destinatarios configurados</Text>
              )}
            </InfoRow>

            <Divider style={{ margin: '16px 0' }} />

            <InfoRow label="Creado por">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <UserOutlined style={{ color: '#667085' }} />
                <Text style={{ color: '#3F3F3F' }}>{template.createdBy || '-'}</Text>
                {template.createdAt && (
                  <Text style={{ color: '#8c8c8c', fontSize: 12 }}>
                    <CalendarOutlined style={{ marginRight: 4 }} />
                    {new Date(template.createdAt).toLocaleString('es-MX')}
                  </Text>
                )}
              </div>
            </InfoRow>
            <InfoRow label="Modificado por">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <UserOutlined style={{ color: '#667085' }} />
                <Text style={{ color: '#3F3F3F' }}>{template.updatedBy || '-'}</Text>
                {template.updatedAt && (
                  <Text style={{ color: '#8c8c8c', fontSize: 12 }}>
                    <CalendarOutlined style={{ marginRight: 4 }} />
                    {new Date(template.updatedAt).toLocaleString('es-MX')}
                  </Text>
                )}
              </div>
            </InfoRow>

            {usedVars.length > 0 && (
              <>
                <Divider style={{ margin: '16px 0' }} />
                <InfoRow label="Variables disponibles">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {usedVars.map(v => (
                      <Tag key={v} style={{ background: '#f9f0ff', color: '#722ed1', border: '1px solid #d3adf7', borderRadius: 4, fontSize: 12 }}>
                        {`{{${v}}}`}
                      </Tag>
                    ))}
                  </div>
                </InfoRow>
              </>
            )}
          </SectionCard>

          <SectionCard title="Mensaje del evento">
            <div
              style={{ lineHeight: 1.8, color: '#3F3F3F', fontSize: 14 }}
              data-testid="text-template-body"
            >
              {highlightVariables(template.bodyTemplate || template.body || '')}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
};

export default TemplateDetail;
