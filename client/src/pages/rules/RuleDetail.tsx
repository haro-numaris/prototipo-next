import React, { useState, useEffect } from 'react';
import {
  Typography, Button, Dropdown, Tag, Switch, Avatar, Spin, Collapse,
  Timeline, Modal, message, Input, Select, Table, Pagination
} from 'antd';
import {
  ArrowLeftOutlined, EditOutlined, MoreOutlined, SettingOutlined,
  GlobalOutlined, FileTextOutlined, UserOutlined, WarningOutlined,
  ClockCircleOutlined, TagOutlined, BellOutlined, MailOutlined,
  DeleteOutlined, PauseCircleOutlined, PlusOutlined, InfoCircleOutlined,
  CheckCircleOutlined, SyncOutlined, DesktopOutlined, MobileOutlined
} from '@ant-design/icons';
import { ChevronDown, ChevronUp, Paperclip } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

const { Title, Text } = Typography;
const { TextArea } = Input;

const VARIABLE_FRIENDLY_NAMES: Record<string, string> = {
  nombre_regla: 'Nombre de la regla', unidad: 'Unidad', fecha: 'Fecha', hora: 'Hora',
  velocidad: 'Velocidad', ubicacion: 'Ubicación', conductor: 'Conductor', evento: 'Evento',
  zona: 'Zona', temperatura: 'Temperatura', odometro: 'Odómetro', rpm: 'RPM',
  chofer: 'Chofer', sensor: 'Sensor', valor: 'Valor', bateria: 'Batería',
  nivel_combustible: 'Nivel de combustible', fecha_hora: 'Fecha y hora',
  ubicacion_link: 'Enlace de ubicación', firstName: 'Nombre',
};

const renderSubjectWithVars = (subject: string) => {
  const parts = subject.split(/(\{\{[^}]+\}\})/g);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
      {parts.map((part, i) => {
        const match = part.match(/^\{\{(.+)\}\}$/);
        if (match) {
          const varName = match[1];
          const friendly = VARIABLE_FRIENDLY_NAMES[varName] || varName;
          return (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', background: '#EFF4FF', border: '1px solid #D6E4FF', borderRadius: 6, padding: '1px 8px', fontSize: 12, color: '#1867FF', fontWeight: 500, whiteSpace: 'nowrap' }}>
              {friendly}
            </span>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
};

interface ConditionItem {
  sensor: string;
  sensorKey: string;
  operator: string;
  operatorLabel: string;
  value: string;
  unit?: string;
}

interface ConditionGroup {
  logic: string;
  conditions: ConditionItem[];
}

interface RuleData {
  id: string;
  name: string;
  description: string;
  type: string;
  enabled: boolean;
  severity: string;
  responsibleEmail: string;
  responsibleName: string;
  responsibleAvatar: string;
  parameters: {
    conditionGroups: ConditionGroup[];
    groupsLogic: string;
    unitScope: string;
    units: string[];
    tags: string[];
    advancedConfig: {
      geographicZone: string;
      eventGeneration: string;
      ruleActivation: string;
    };
  };
  configuration: {
    instructions: string;
    eventTags: string[];
    closureMode: string;
    closureRequiresNote: boolean;
    assignTags: string[];
    unassignTags: string[];
  };
  actions: {
    eventMessage: string;
    channels: {
      web: boolean;
      mobile: boolean;
      email: { enabled: boolean; recipients: string[]; subject: string; template?: string };
    };
  };
  history: Array<{
    type: string;
    label: string;
    user: string;
    date: string;
  }>;
}

interface EventItem {
  id: string;
  event: string;
  date: string;
  unit: string;
  location: string;
  status: 'Abierto' | 'Cerrado';
  severity: 'Alta' | 'Media' | 'Baja' | 'Informativo';
}

const TEMPLATE_PREVIEWS: Record<string, { subject: string; body: string }> = {
  'Exceso de velocidad': {
    subject: '[ALERTA] Exceso de velocidad - {{unidad}}',
    body: '<p>Estimado supervisor,</p><p>Se ha detectado un exceso de velocidad en el vehículo <strong>{{unidad}}</strong>.</p><p>Detalles del evento:</p><ul><li>Vehículo: <strong>{{unidad}}</strong></li><li>Velocidad registrada: <strong>{{velocidad}}</strong></li><li>Ubicación: <strong>{{ubicacion}}</strong></li><li>Fecha y hora: <strong>{{fecha}}</strong> <strong>{{hora}}</strong></li><li>Conductor: <strong>{{conductor}}</strong></li></ul><p>Por favor, tome las medidas necesarias.</p><p>Saludos cordiales,<br/>Sistema de Monitoreo <strong>{{companyName}}</strong></p>',
  },
  'Entrada/Salida de zona': {
    subject: '[GEOCERCA] {{evento}} - {{unidad}}',
    body: '<p>Se ha detectado un evento de geocerca:</p><ul><li>Unidad: <strong>{{unidad}}</strong></li><li>Evento: <strong>{{evento}}</strong></li><li>Ubicación: <strong>{{ubicacion}}</strong></li><li>Hora: <strong>{{hora}}</strong></li></ul>',
  },
  'Desconexión de unidad': {
    subject: '[ALERTA] Pérdida de señal - {{unidad}}',
    body: '<p>Se ha perdido la señal GPS de la unidad <strong>{{unidad}}</strong>.</p><p>Última ubicación conocida: <strong>{{ubicacion}}</strong></p><p>Hora de desconexión: <strong>{{hora}}</strong></p>',
  },
  'Alerta de kilometraje': {
    subject: '[MANTENIMIENTO] Kilometraje alcanzado - {{unidad}}',
    body: '<p>La unidad <strong>{{unidad}}</strong> ha alcanzado el umbral de kilometraje configurado.</p><p>Se recomienda programar una revisión o mantenimiento preventivo a la brevedad.</p>',
  },
  'Resumen diario': {
    subject: 'Resumen diario de flota - {{fecha}}',
    body: '<h3>Resumen Diario de Flota</h3><p>Fecha: <strong>{{fecha}}</strong></p><p>A continuación se presentan las métricas del día para su revisión.</p>',
  },
};

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case 'Alta': return '#ff4d4f';
    case 'Media': return '#faad14';
    case 'Baja': return '#1890ff';
    case 'Informativo': return '#52c41a';
    default: return '#d9d9d9';
  }
};

const getSeverityTagColor = (severity: string) => {
  switch (severity) {
    case 'Alta': return 'red';
    case 'Media': return 'orange';
    case 'Baja': return 'blue';
    case 'Informativo': return 'green';
    default: return 'default';
  }
};

const MOCK_EVENTS: EventItem[] = [
  { id: 'evt-1', event: 'Exceso de velocidad', date: '22/01/24, 14:30', unit: 'unit-1', location: 'Anillo Perif. Nte. Manu...', status: 'Abierto', severity: 'Alta' },
  { id: 'evt-4', event: 'Exceso de velocidad', date: '23/01/24, 10:45', unit: 'unit-4', location: '90210 Sunset Bouleva...', status: 'Abierto', severity: 'Alta' },
  { id: 'evt-6', event: 'Exceso de velocidad', date: '24/01/24, 08:15', unit: 'unit-6', location: 'Wisteria Lane, Fairview', status: 'Abierto', severity: 'Alta' },
  { id: 'evt-8', event: 'Exceso de velocidad', date: '20/01/24, 15:30', unit: 'unit-8', location: '1600 Amphitheatre Pk...', status: 'Cerrado', severity: 'Alta' },
];

const sectionCardStyle: React.CSSProperties = {
  border: '1px solid #E4E7EC',
  borderRadius: 16,
  overflow: 'hidden',
  marginBottom: 24,
};

const sectionHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  marginBottom: 16,
};

const innerCardStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #f0f0f0',
  borderRadius: 8,
  padding: 20,
  marginBottom: 12,
};

const RuleDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [rule, setRule] = useState<RuleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedPanels, setExpandedPanels] = useState<string[]>([]);
  const [noteText, setNoteText] = useState('');
  const [noteSortOrder, setNoteSortOrder] = useState('recent');
  const [eventPage, setEventPage] = useState(1);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [templateModalName, setTemplateModalName] = useState('');

  useEffect(() => {
    const fetchRule = async () => {
      try {
        const response = await fetch(`/api/rules/${id}`);
        if (response.ok) {
          const data = await response.json();
          setRule(data);
        } else {
          message.error('No se pudo cargar la regla');
          navigate('/reglas');
        }
      } catch (error) {
        console.error('Error fetching rule:', error);
        message.error('Error al cargar la regla');
        navigate('/reglas');
      } finally {
        setLoading(false);
      }
    };
    fetchRule();
  }, [id, navigate]);

  const handleMenuClick = ({ key }: { key: string }) => {
    if (key === 'delete' && rule) {
      Modal.confirm({
        title: '¿Eliminar regla?',
        content: `Se eliminará permanentemente "${rule.name}". Esta acción no se puede deshacer.`,
        okText: 'Eliminar',
        okButtonProps: { danger: true },
        cancelText: 'Cancelar',
        onOk: async () => {
          try {
            const response = await fetch(`/api/rules/${id}`, { method: 'DELETE' });
            if (response.ok) {
              message.success('Regla eliminada');
              navigate('/reglas');
            } else {
              message.error('Error al eliminar la regla');
            }
          } catch {
            message.error('Error al eliminar la regla');
          }
        },
      });
    } else if (key === 'toggle' && rule) {
      message.info(rule.enabled ? 'Regla desactivada' : 'Regla activada');
    } else if (key === 'rename') {
      message.info('Renombrar regla');
    }
  };

  const toggleAllPanels = () => {
    if (expandedPanels.length === 3) {
      setExpandedPanels([]);
    } else {
      setExpandedPanels(['parametros', 'configuracion', 'acciones']);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Spin size="large" data-testid="loading-spinner" />
      </div>
    );
  }

  if (!rule) return null;

  const params = rule.parameters || { conditionGroups: [], groupsLogic: 'all', unitScope: 'all', units: [], tags: [], advancedConfig: { geographicZone: 'En cualquier lugar', eventGeneration: 'Cuando se cumplan las condiciones', ruleActivation: 'En todo momento' } };
  const config = rule.configuration || { instructions: '', eventTags: [], closureMode: 'Manualmente', closureRequiresNote: false, assignTags: [], unassignTags: [] };
  const actions = rule.actions || { eventMessage: '', channels: { web: false, mobile: false, email: { enabled: false, recipients: [], subject: '' } } };

  const renderParametrosContent = () => (
    <div style={{ padding: 24 }}>
      <div style={innerCardStyle}>
        <div style={sectionHeaderStyle}>
          <SettingOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Parámetros a evaluar</Text>
        </div>
        <Text style={{ color: '#595959', display: 'block', marginBottom: 12 }}>Condiciones de activación:</Text>
        {(params.conditionGroups || []).map((group, gIdx) => (
          <div key={gIdx} style={{ marginBottom: 12, paddingLeft: 8 }}>
            <Text style={{ display: 'block', marginBottom: 4 }}>
              Grupo {gIdx + 1}:{' '}
              <Text strong>{group.logic === 'all' ? 'Todas' : 'Cualquiera'}</Text>
              {group.logic === 'all' ? ' deben cumplirse' : ' puede cumplirse'}
            </Text>
            {(group.conditions || []).map((cond, cIdx) => (
              <Text key={cIdx} style={{ display: 'block', paddingLeft: 16, color: '#595959' }}>
                - {cond.sensor} {cond.unit ? `(${cond.unit})` : ''} {cond.operatorLabel} {cond.value} {cond.unit || ''}
              </Text>
            ))}
          </div>
        ))}
        {(!params.conditionGroups || params.conditionGroups.length === 0) && (
          <Text style={{ color: '#8c8c8c' }}>Sin condiciones configuradas</Text>
        )}
      </div>

      <div style={innerCardStyle}>
        <div style={sectionHeaderStyle}>
          <GlobalOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Aplica esta regla a</Text>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div>
            <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 8 }}>Unidades:</Text>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {(params.units || []).length > 0
                ? params.units.map((u, i) => <Tag key={i} color="blue" data-testid={`tag-unit-${i}`}>{u}</Tag>)
                : <Text style={{ color: '#8c8c8c' }}>Todas las unidades</Text>}
            </div>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 8 }}>Etiquetas:</Text>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {(params.tags || []).length > 0
                ? params.tags.map((t, i) => <Tag key={i} data-testid={`tag-label-${i}`}>{t}</Tag>)
                : <Text style={{ color: '#8c8c8c' }}>Sin etiquetas específicas</Text>}
            </div>
          </div>
        </div>
      </div>

      <div style={innerCardStyle}>
        <div style={sectionHeaderStyle}>
          <SettingOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Configuración avanzada</Text>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <Text style={{ color: '#8c8c8c' }}>Zona geográfica: </Text>
            <Text>{params.advancedConfig?.geographicZone || 'En cualquier lugar'}</Text>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c' }}>Generación de evento: </Text>
            <Text>{params.advancedConfig?.eventGeneration || 'Cuando se cumplan las condiciones'}</Text>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c' }}>Activación de la regla: </Text>
            <Text>{params.advancedConfig?.ruleActivation || 'En todo momento'}</Text>
          </div>
        </div>
      </div>
    </div>
  );

  const renderConfiguracionContent = () => (
    <div style={{ padding: 24 }}>
      <div style={innerCardStyle}>
        <div style={sectionHeaderStyle}>
          <FileTextOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Instrucciones a realizar</Text>
        </div>
        <Text data-testid="text-instructions">{config.instructions || 'Sin instrucciones'}</Text>
      </div>

      <div style={innerCardStyle}>
        <div style={sectionHeaderStyle}>
          <UserOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Responsable del evento</Text>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar src={rule.responsibleAvatar} style={{ background: '#1867FF' }} data-testid="avatar-responsible">
            {(rule.responsibleName || rule.responsibleEmail || '?')[0]?.toUpperCase()}
          </Avatar>
          <div>
            {rule.responsibleName && <Text strong style={{ display: 'block' }}>{rule.responsibleName}</Text>}
            <Text style={{ color: '#1867FF' }} data-testid="text-responsible-email">{rule.responsibleEmail || 'Sin asignar'}</Text>
          </div>
        </div>
      </div>

      <div style={innerCardStyle}>
        <div style={sectionHeaderStyle}>
          <WarningOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Clasificación del evento</Text>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div>
            <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 8 }}>Severidad del evento:</Text>
            <Tag color={getSeverityTagColor(rule.severity)} data-testid="tag-severity">
              <InfoCircleOutlined style={{ marginRight: 4 }} />
              {rule.severity}
            </Tag>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 8 }}>Etiquetas del evento:</Text>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {(config.eventTags || []).length > 0
                ? config.eventTags.map((t, i) => <Tag key={i} style={{ borderStyle: 'dashed' }} data-testid={`tag-event-${i}`}>{t}</Tag>)
                : <Text style={{ color: '#8c8c8c' }}>Sin etiquetas</Text>}
            </div>
          </div>
        </div>
      </div>

      <div style={innerCardStyle}>
        <div style={sectionHeaderStyle}>
          <ClockCircleOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Cierre del evento</Text>
        </div>
        <Text data-testid="text-closure-mode">
          {config.closureMode || 'Manualmente'}
          {config.closureRequiresNote ? ' / Requiere nota al cerrar evento' : ''}
        </Text>
      </div>

      <div style={innerCardStyle}>
        <div style={sectionHeaderStyle}>
          <TagOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Etiquetas de unidad</Text>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div>
            <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 8 }}>Asignar:</Text>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {(config.assignTags || []).length > 0
                ? config.assignTags.map((t, i) => <Tag key={i} color="volcano" data-testid={`tag-assign-${i}`}>{t}</Tag>)
                : <Text style={{ color: '#8c8c8c' }}>Sin etiquetas</Text>}
            </div>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 8 }}>Desasignar:</Text>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {(config.unassignTags || []).length > 0
                ? config.unassignTags.map((t, i) => <Tag key={i} color="green" data-testid={`tag-unassign-${i}`}>{t}</Tag>)
                : <Text style={{ color: '#8c8c8c' }}>Sin etiquetas</Text>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAccionesContent = () => (
    <div style={{ padding: 24 }}>
      <div style={innerCardStyle}>
        <div style={sectionHeaderStyle}>
          <FileTextOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Mensaje del evento</Text>
        </div>
        <Text data-testid="text-event-message">{actions.eventMessage || 'Sin mensaje configurado'}</Text>
      </div>

      <div style={innerCardStyle}>
        <div style={sectionHeaderStyle}>
          <BellOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Canales de notificación</Text>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f5f5f5' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <DesktopOutlined style={{ color: '#595959' }} />
              <Text>Notificación Web</Text>
            </div>
            <Switch checked={actions.channels?.web || false} disabled data-testid="switch-web" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f5f5f5' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MobileOutlined style={{ color: '#595959' }} />
              <Text>Notificación móvil</Text>
            </div>
            <Switch checked={actions.channels?.mobile || false} disabled data-testid="switch-mobile" />
          </div>
          <div style={{ padding: '12px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: actions.channels?.email?.enabled ? 12 : 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MailOutlined style={{ color: '#595959' }} />
                <Text>Correo electrónico</Text>
              </div>
              <Switch checked={actions.channels?.email?.enabled || false} disabled data-testid="switch-email" />
            </div>
            {actions.channels?.email?.enabled && (
              <div style={{ paddingLeft: 28 }}>
                <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <Text style={{ color: '#8c8c8c' }}>Destinatario:</Text>
                  {(actions.channels.email.recipients || []).map((r, i) => (
                    <Tag key={i} color="blue" style={{ margin: 0 }} data-testid={`tag-recipient-${i}`}>{r}</Tag>
                  ))}
                </div>
                <div style={{ marginBottom: 8 }}>
                  <Text style={{ color: '#8c8c8c' }}>Asunto: </Text>
                  <span data-testid="text-email-subject">{renderSubjectWithVars(actions.channels.email.subject)}</span>
                </div>
                {actions.channels.email.template && (
                  <div>
                    <Text style={{ color: '#8c8c8c' }}>Plantilla: </Text>
                    <Text
                      style={{ color: '#1867FF', cursor: 'pointer', fontWeight: 500 }}
                      onClick={() => { setTemplateModalName(actions.channels.email.template!); setTemplateModalOpen(true); }}
                      data-testid="text-email-template"
                    >
                      {actions.channels.email.template}
                    </Text>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const allExpanded = expandedPanels.length === 3;

  const eventColumns = [
    {
      title: 'Identificador',
      dataIndex: 'id',
      key: 'id',
      render: (text: string) => <a style={{ color: '#1867FF' }} data-testid={`link-event-${text}`}>{text}</a>,
    },
    {
      title: 'Evento',
      dataIndex: 'event',
      key: 'event',
      render: (text: string, record: EventItem) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 24, height: 24, borderRadius: '50%', background: `${getSeverityColor(record.severity)}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <WarningOutlined style={{ color: getSeverityColor(record.severity), fontSize: 12 }} />
          </div>
          <Text>{text}</Text>
        </div>
      ),
    },
    {
      title: 'Fecha de evento',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Unidad',
      dataIndex: 'unit',
      key: 'unit',
      render: (text: string) => <a style={{ color: '#1867FF' }} data-testid={`link-unit-${text}`}>{text}</a>,
    },
    {
      title: 'Ubicación',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: 'Estatus',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {status === 'Abierto'
            ? <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 14 }} />
            : <SyncOutlined style={{ color: '#8c8c8c', fontSize: 14 }} />
          }
          <Text>{status}</Text>
        </div>
      ),
    },
    {
      title: 'Severidad',
      dataIndex: 'severity',
      key: 'severity',
      render: (severity: string) => (
        <Tag color={getSeverityTagColor(severity)} style={{ borderRadius: 12 }} data-testid={`tag-severity-${severity}`}>
          <InfoCircleOutlined style={{ marginRight: 4 }} />
          {severity}
        </Tag>
      ),
    },
  ];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{
        background: '#fff',
        padding: '16px 24px',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/reglas')}
            style={{ borderRadius: 8 }}
            data-testid="button-back"
          />
          <Title level={4} style={{ margin: 0, fontWeight: 600, fontSize: 18 }} data-testid="text-rule-name">
            {rule.name}
          </Title>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button
            icon={<EditOutlined />}
            onClick={() => navigate(`/reglas/${id}/editar`)}
            data-testid="button-edit"
          >
            Editar
          </Button>
          <Dropdown
            menu={{
              items: [
                { key: 'rename', label: 'Renombrar' },
                { key: 'toggle', label: 'Desactivar regla', icon: <PauseCircleOutlined /> },
                { type: 'divider' as const },
                { key: 'delete', label: 'Eliminar regla', icon: <DeleteOutlined />, danger: true },
              ],
              onClick: handleMenuClick,
            }}
            trigger={['click']}
          >
            <Button icon={<MoreOutlined />} data-testid="button-more-options" />
          </Dropdown>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24, background: '#fff' }}>
        <div style={sectionCardStyle}>
          <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Información general</Text>
            <Button
              type="link"
              onClick={toggleAllPanels}
              style={{ color: '#1867FF', padding: 0, height: 'auto', display: 'flex', alignItems: 'center', gap: 4 }}
              data-testid="button-toggle-all"
            >
              {allExpanded ? 'Cerrar todo' : 'Abrir todo'}
              {allExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </Button>
          </div>

          <div style={{ padding: '0 24px 24px' }}>
            {[
              { key: 'parametros', label: 'Parámetros', content: renderParametrosContent },
              { key: 'configuracion', label: 'Configuración', content: renderConfiguracionContent },
              { key: 'acciones', label: 'Acciones a realizar', content: renderAccionesContent },
            ].map((section) => {
              const isExpanded = expandedPanels.includes(section.key);
              return (
                <div key={section.key} style={{ marginBottom: 12 }}>
                  <div
                    onClick={() => {
                      setExpandedPanels(prev =>
                        prev.includes(section.key)
                          ? prev.filter(k => k !== section.key)
                          : [...prev, section.key]
                      );
                    }}
                    style={{
                      background: '#F5F5F5',
                      borderRadius: 12,
                      padding: '14px 20px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      transition: 'background 0.2s',
                    }}
                    data-testid={`panel-header-${section.key}`}
                  >
                    <Text strong style={{ fontSize: 14, color: '#1D2939' }}>{section.label}</Text>
                    {isExpanded ? <ChevronUp size={16} color="#667085" /> : <ChevronDown size={16} color="#667085" />}
                  </div>
                  {isExpanded && (
                    <div style={{ background: '#fff', borderRadius: '0 0 12px 12px' }} data-testid={`panel-content-${section.key}`}>
                      {section.content()}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div style={sectionCardStyle}>
          <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Notas</Text>
            <Select
              value={noteSortOrder}
              onChange={setNoteSortOrder}
              variant="borderless"
              style={{ minWidth: 180 }}
              options={[
                { value: 'recent', label: 'Recientes al principio' },
                { value: 'oldest', label: 'Más antiguos al principio' },
              ]}
              data-testid="select-note-sort"
            />
          </div>
          <div style={{ padding: '0 24px 24px' }}>
            <TextArea
              rows={3}
              placeholder="Agregar nota..."
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              style={{ borderRadius: 8, borderColor: '#E4E7EC', resize: 'vertical' }}
              data-testid="input-note"
            />
          </div>
        </div>

        <div style={sectionCardStyle}>
          <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Archivos adjuntos</Text>
              <Text style={{ color: '#667085', fontSize: 13 }}>No tienes archivos adjuntos</Text>
            </div>
            <Button
              icon={<PlusOutlined />}
              style={{ borderRadius: 8 }}
              data-testid="button-attach"
            >
              Adjuntar
            </Button>
          </div>
        </div>

        <div style={sectionCardStyle}>
          <div style={{ padding: '20px 24px 0' }}>
            <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Eventos</Text>
          </div>
          <div style={{ padding: '16px 24px 24px' }}>
            <Table
              columns={eventColumns}
              dataSource={MOCK_EVENTS}
              rowKey="id"
              pagination={false}
              size="middle"
              style={{ marginBottom: 16 }}
              data-testid="table-events"
            />
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
              <Text style={{ color: '#667085', fontSize: 13 }}>1 - {MOCK_EVENTS.length} Eventos</Text>
              <Pagination
                current={eventPage}
                total={MOCK_EVENTS.length}
                pageSize={10}
                onChange={setEventPage}
                size="small"
                data-testid="pagination-events"
              />
            </div>
          </div>
        </div>
      </div>
      {(() => {
        const tplData = TEMPLATE_PREVIEWS[templateModalName];
        return (
          <Modal
            open={templateModalOpen}
            onCancel={() => setTemplateModalOpen(false)}
            footer={[
              <Button key="close" onClick={() => setTemplateModalOpen(false)} data-testid="button-close-template-modal">Cerrar</Button>
            ]}
            title={null}
            width={600}
            data-testid="modal-template-preview"
          >
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <MailOutlined style={{ fontSize: 20, color: '#1867FF' }} />
                <Text strong style={{ fontSize: 16, color: '#1D2939' }}>{templateModalName}</Text>
              </div>
              {tplData ? (
                <div style={{ border: '1px solid #E4E7EC', borderRadius: 12, overflow: 'hidden' }}>
                  <div style={{ background: '#F9FAFB', padding: '12px 20px', borderBottom: '1px solid #E4E7EC' }}>
                    <Text style={{ color: '#8c8c8c', fontSize: 12 }}>Asunto</Text>
                    <div style={{ fontSize: 14, fontWeight: 500, color: '#1D2939', marginTop: 2 }}>{tplData.subject}</div>
                  </div>
                  <div style={{ padding: 20 }}>
                    <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginBottom: 8 }}>Contenido</Text>
                    <div
                      style={{ fontSize: 14, color: '#344054', lineHeight: 1.7 }}
                      dangerouslySetInnerHTML={{ __html: tplData.body }}
                      data-testid="preview-template-body"
                    />
                  </div>
                </div>
              ) : (
                <div style={{ padding: 24, textAlign: 'center', color: '#8c8c8c' }}>
                  <Text>Vista previa no disponible para esta plantilla.</Text>
                </div>
              )}
            </div>
          </Modal>
        );
      })()}
    </div>
  );
};

export default RuleDetail;
