import React, { useState, useEffect } from 'react';
import {
  Typography, Button, Tabs, Dropdown, Tag, Switch, Avatar, Spin, Collapse,
  Timeline, Modal, message
} from 'antd';
import {
  ArrowLeftOutlined, EditOutlined, MoreOutlined, SettingOutlined,
  GlobalOutlined, FileTextOutlined, UserOutlined, WarningOutlined,
  ClockCircleOutlined, TagOutlined, BellOutlined, MailOutlined,
  ApiOutlined, DeleteOutlined, PauseCircleOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';

const { Title, Text } = Typography;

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
      email: { enabled: boolean; recipients: string[]; subject: string };
      webhook: { enabled: boolean; url: string };
    };
  };
  history: Array<{
    type: string;
    label: string;
    user: string;
    date: string;
  }>;
}

const cardStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #f0f0f0',
  borderRadius: 8,
  padding: 24,
  marginBottom: 16,
};

const sectionTitleStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  marginBottom: 16,
};

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case 'Alta': return 'red';
    case 'Media': return 'orange';
    case 'Baja': return 'blue';
    case 'Informativo': return 'green';
    default: return 'default';
  }
};

const RuleDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [rule, setRule] = useState<RuleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('general');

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
  const actions = rule.actions || { eventMessage: '', channels: { web: false, mobile: false, email: { enabled: false, recipients: [], subject: '' }, webhook: { enabled: false, url: '' } } };
  const history = rule.history || [];

  const renderParametrosSubTab = () => (
    <div>
      <div style={cardStyle}>
        <div style={sectionTitleStyle}>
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

      <div style={cardStyle}>
        <div style={sectionTitleStyle}>
          <GlobalOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Aplica esta regla a</Text>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div>
            <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 8 }}>Unidades:</Text>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {(params.units || []).length > 0
                ? params.units.map((u, i) => (
                    <Tag key={i} color="blue" data-testid={`tag-unit-${i}`}>{u}</Tag>
                  ))
                : <Text style={{ color: '#8c8c8c' }}>Todas las unidades</Text>}
            </div>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 8 }}>Etiquetas:</Text>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {(params.tags || []).length > 0
                ? params.tags.map((t, i) => (
                    <Tag key={i} data-testid={`tag-label-${i}`}>{t}</Tag>
                  ))
                : <Text style={{ color: '#8c8c8c' }}>Sin etiquetas específicas</Text>}
            </div>
          </div>
        </div>
      </div>

      <Collapse
        ghost
        items={[{
          key: 'advanced',
          label: (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <SettingOutlined style={{ color: '#8c8c8c' }} />
              <Text strong>Configuración avanzada</Text>
            </div>
          ),
          children: (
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
          ),
        }]}
        style={{ ...cardStyle, padding: 0 }}
      />
    </div>
  );

  const renderConfiguracionSubTab = () => (
    <div>
      <div style={cardStyle}>
        <div style={sectionTitleStyle}>
          <FileTextOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Instrucciones a realizar</Text>
        </div>
        <Text data-testid="text-instructions">{config.instructions || 'Sin instrucciones'}</Text>
      </div>

      <div style={cardStyle}>
        <div style={sectionTitleStyle}>
          <UserOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Responsable del evento</Text>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar
            src={rule.responsibleAvatar}
            style={{ background: '#1867FF' }}
            data-testid="avatar-responsible"
          >
            {(rule.responsibleName || rule.responsibleEmail || '?')[0]?.toUpperCase()}
          </Avatar>
          <div>
            {rule.responsibleName && <Text strong style={{ display: 'block' }}>{rule.responsibleName}</Text>}
            <Text style={{ color: '#1867FF' }} data-testid="text-responsible-email">{rule.responsibleEmail || 'Sin asignar'}</Text>
          </div>
        </div>
      </div>

      <div style={cardStyle}>
        <div style={sectionTitleStyle}>
          <WarningOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Clasificación del evento</Text>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div>
            <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 8 }}>Severidad del evento:</Text>
            <Tag color={getSeverityColor(rule.severity)} data-testid="tag-severity">
              <WarningOutlined style={{ marginRight: 4 }} />
              {rule.severity}
            </Tag>
          </div>
          <div>
            <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 8 }}>Etiquetas del evento:</Text>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {(config.eventTags || []).length > 0
                ? config.eventTags.map((t, i) => (
                    <Tag key={i} style={{ borderStyle: 'dashed' }} data-testid={`tag-event-${i}`}>{t}</Tag>
                  ))
                : <Text style={{ color: '#8c8c8c' }}>Sin etiquetas</Text>}
            </div>
          </div>
        </div>
      </div>

      <div style={cardStyle}>
        <div style={sectionTitleStyle}>
          <ClockCircleOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Cierre del evento</Text>
        </div>
        <Text data-testid="text-closure-mode">
          {config.closureMode || 'Manualmente'}
          {config.closureRequiresNote ? ' / Requiere nota al cerrar evento' : ''}
        </Text>
      </div>

      <div style={cardStyle}>
        <div style={sectionTitleStyle}>
          <TagOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Asignar etiqueta a la unidad</Text>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {(config.assignTags || []).length > 0
            ? config.assignTags.map((t, i) => (
                <Tag key={i} color="volcano" data-testid={`tag-assign-${i}`}>{t}</Tag>
              ))
            : <Text style={{ color: '#8c8c8c' }}>Sin etiquetas</Text>}
        </div>
      </div>

      <div style={cardStyle}>
        <div style={sectionTitleStyle}>
          <TagOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Desasignar etiqueta a la unidad</Text>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {(config.unassignTags || []).length > 0
            ? config.unassignTags.map((t, i) => (
                <Tag key={i} color="green" data-testid={`tag-unassign-${i}`}>{t}</Tag>
              ))
            : <Text style={{ color: '#8c8c8c' }}>Sin etiquetas</Text>}
        </div>
      </div>
    </div>
  );

  const renderAccionesSubTab = () => (
    <div>
      <div style={cardStyle}>
        <div style={sectionTitleStyle}>
          <FileTextOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Mensaje del evento</Text>
        </div>
        <Text data-testid="text-event-message">{actions.eventMessage || 'Sin mensaje configurado'}</Text>
      </div>

      <div style={cardStyle}>
        <div style={sectionTitleStyle}>
          <BellOutlined style={{ color: '#8c8c8c' }} />
          <Text strong>Canales de notificación</Text>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BellOutlined style={{ color: '#595959' }} />
              <Text>Notificación Web</Text>
            </div>
            <Switch checked={actions.channels?.web || false} disabled data-testid="switch-web" />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BellOutlined style={{ color: '#595959' }} />
              <Text>Notificación móvil</Text>
            </div>
            <Switch checked={actions.channels?.mobile || false} disabled data-testid="switch-mobile" />
          </div>

          <div style={{ padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: actions.channels?.email?.enabled ? 12 : 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MailOutlined style={{ color: '#595959' }} />
                <Text>Correo electrónico</Text>
              </div>
              <Switch checked={actions.channels?.email?.enabled || false} disabled data-testid="switch-email" />
            </div>
            {actions.channels?.email?.enabled && (
              <div style={{ paddingLeft: 28 }}>
                <div style={{ marginBottom: 8 }}>
                  <Text style={{ color: '#8c8c8c' }}>Destinatario: </Text>
                  {(actions.channels.email.recipients || []).map((r, i) => (
                    <Tag key={i} color="blue" data-testid={`tag-recipient-${i}`}>{r}</Tag>
                  ))}
                </div>
                <div>
                  <Text style={{ color: '#8c8c8c' }}>Asunto: </Text>
                  <Text data-testid="text-email-subject">{actions.channels.email.subject}</Text>
                </div>
              </div>
            )}
          </div>

          <div style={{ padding: '8px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: actions.channels?.webhook?.enabled ? 12 : 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ApiOutlined style={{ color: '#595959' }} />
                <Text>Webhook</Text>
              </div>
              <Switch checked={actions.channels?.webhook?.enabled || false} disabled data-testid="switch-webhook" />
            </div>
            {actions.channels?.webhook?.enabled && (
              <div style={{ paddingLeft: 28 }}>
                <Text style={{ color: '#8c8c8c' }}>URL del webhook: </Text>
                <Text data-testid="text-webhook-url">{actions.channels.webhook.url}</Text>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderHistorialTab = () => (
    <div style={{ padding: 24 }}>
      {history.length > 0 ? (
        <Timeline
          items={history.map((h, i) => ({
            color: h.type === 'created' ? 'blue' : 'green',
            children: (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }} data-testid={`timeline-item-${i}`}>
                <div>
                  <Text strong>{h.label}</Text>
                  <Text style={{ color: '#8c8c8c', marginLeft: 8 }}>Por {h.user}</Text>
                </div>
                <Text style={{ color: '#8c8c8c', whiteSpace: 'nowrap' }}>{h.date}</Text>
              </div>
            ),
          }))}
        />
      ) : (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <ClockCircleOutlined style={{ fontSize: 32, color: '#d9d9d9', marginBottom: 8 }} />
          <div><Text style={{ color: '#8c8c8c' }}>Sin historial de cambios</Text></div>
        </div>
      )}
    </div>
  );

  const collapseSectionStyle: React.CSSProperties = {
    background: '#fff',
    border: '1px solid #f0f0f0',
    borderRadius: 8,
    marginBottom: 16,
  };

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

      <div style={{ padding: '0 24px', background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
        <Tabs
          activeKey={activeTab}
          onChange={(key) => { setActiveTab(key); }}
          items={[
            { key: 'general', label: 'Información general' },
            { key: 'historial', label: 'Historial del registro' },
          ]}
          style={{ marginBottom: 0 }}
        />
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24, background: '#fff' }}>
        {activeTab === 'general' && (
          <div>
            <Collapse
              defaultActiveKey={['parametros', 'configuracion', 'acciones']}
              bordered={false}
              style={{ background: 'transparent' }}
              items={[
                {
                  key: 'parametros',
                  label: (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <SettingOutlined style={{ color: '#1867FF' }} />
                      <Text strong style={{ fontSize: 15 }}>Parámetros</Text>
                    </div>
                  ),
                  children: renderParametrosSubTab(),
                  style: collapseSectionStyle,
                },
                {
                  key: 'configuracion',
                  label: (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <FileTextOutlined style={{ color: '#1867FF' }} />
                      <Text strong style={{ fontSize: 15 }}>Configuración</Text>
                    </div>
                  ),
                  children: renderConfiguracionSubTab(),
                  style: collapseSectionStyle,
                },
                {
                  key: 'acciones',
                  label: (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <BellOutlined style={{ color: '#1867FF' }} />
                      <Text strong style={{ fontSize: 15 }}>Acciones a realizar</Text>
                    </div>
                  ),
                  children: renderAccionesSubTab(),
                  style: collapseSectionStyle,
                },
              ]}
              data-testid="collapse-sections"
            />
          </div>
        )}

        {activeTab === 'historial' && renderHistorialTab()}
      </div>
    </div>
  );
};

export default RuleDetail;
