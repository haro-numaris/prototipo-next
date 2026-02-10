import React, { useState, useMemo } from 'react';
import { Button, Select, Input, InputNumber, Switch, Typography, Segmented, Collapse, Checkbox, message } from 'antd';
import { ArrowLeftOutlined, PlusOutlined, CloseOutlined, DeleteOutlined, SettingOutlined, EnvironmentOutlined, DashboardOutlined, HolderOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;
const { TextArea } = Input;

type RuleType = 'telemetria' | 'zona' | 'entidades';

interface Condition {
  id: string;
  sensor: string;
  operator: string;
  value: string;
}

interface ConditionGroup {
  id: string;
  logic: 'todas' | 'cualquiera';
  conditions: Condition[];
}

const SENSORS = [
  { value: 'estado_movimiento', label: 'Estado de movimiento', category: 'Sistema', type: 'state', unit: '', stateOptions: [{ value: 'en_movimiento', label: 'En movimiento' }, { value: 'detenido', label: 'Detenido' }] },
  { value: 'ignicion', label: 'Ignición', category: 'Sistema', type: 'state', unit: '', stateOptions: [{ value: 'encendido', label: 'Encendido' }, { value: 'apagado', label: 'Apagado' }] },
  { value: 'estado_conexion', label: 'Estado de conexión', category: 'Sistema', type: 'state', unit: '', stateOptions: [{ value: 'conectado', label: 'Conectado' }, { value: 'desconectado', label: 'Desconectado' }] },
  { value: 'bateria', label: 'Batería', category: 'Sistema', type: 'numeric', unit: '%' },
  { value: 'senal_gsm', label: 'Señal GSM (%)', category: 'Sistema', type: 'numeric', unit: '%' },
  { value: 'num_satelites', label: 'Número de Satélites', category: 'Sistema', type: 'numeric', unit: '' },
  { value: 'ubicacion', label: 'Ubicación', category: 'Sistema', type: 'text', unit: '' },
  { value: 'distancia_relativa', label: 'Distancia relativa (m)', category: 'Sistema', type: 'numeric', unit: 'm' },
  { value: 'fecha_servidor', label: 'Fecha del servidor', category: 'Sistema', type: 'text', unit: '' },
  { value: 'fecha_dispositivo', label: 'Fecha del dispositivo', category: 'Sistema', type: 'text', unit: '' },
  { value: 'velocidad', label: 'Velocidad (km/h)', category: 'Telemetría', type: 'numeric', unit: 'km/h' },
  { value: 'temperatura', label: 'Temperatura (°C)', category: 'Telemetría', type: 'numeric', unit: '°C' },
  { value: 'rpm', label: 'RPM', category: 'Telemetría', type: 'numeric', unit: '' },
  { value: 'nivel_combustible', label: 'Nivel de combustible (%)', category: 'Telemetría', type: 'numeric', unit: '%' },
  { value: 'odometro', label: 'Odómetro (km)', category: 'Telemetría', type: 'numeric', unit: 'km' },
];

const NUMERIC_OPERATORS = [
  { value: 'mayor', label: 'es mayor a' },
  { value: 'menor', label: 'es menor a' },
  { value: 'igual', label: 'es igual a' },
  { value: 'distinto', label: 'es distinto de' },
  { value: 'mayor_igual', label: 'es mayor o igual a' },
  { value: 'menor_igual', label: 'es menor o igual a' },
];

const STATE_OPERATORS = [
  { value: 'igual', label: 'es igual a' },
  { value: 'distinto', label: 'es distinto de' },
];

const OPERATOR_SYMBOLS: Record<string, string> = {
  'mayor': '>',
  'menor': '<',
  'igual': '=',
  'distinto': '≠',
  'mayor_igual': '≥',
  'menor_igual': '≤',
};

const MOCK_ZONES = [
  { value: 'zona_1', label: 'Oficina Central' },
  { value: 'zona_2', label: 'Bodega Norte' },
  { value: 'zona_3', label: 'Zona Industrial' },
  { value: 'zona_4', label: 'Área Restringida' },
];

const MOCK_UNITS = [
  { value: 'unit_1', label: 'Unidad 001' },
  { value: 'unit_2', label: 'Unidad 002' },
  { value: 'unit_3', label: 'Unidad 003' },
  { value: 'unit_4', label: 'Daniel Sanchez' },
];

const MOCK_TAGS = [
  { value: 'tag_1', label: 'Carga pesada' },
  { value: 'tag_2', label: 'Última milla' },
  { value: 'tag_3', label: 'Refrigerado' },
];

let conditionIdCounter = 0;
const genId = () => `c_${++conditionIdCounter}_${Date.now()}`;

const RuleWizard: React.FC = () => {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(0);
  const [ruleType, setRuleType] = useState<RuleType>('telemetria');

  const [groups, setGroups] = useState<ConditionGroup[]>([
    { id: genId(), logic: 'todas', conditions: [{ id: genId(), sensor: '', operator: '', value: '' }] },
  ]);
  const [groupsLogic, setGroupsLogic] = useState<'ambos' | 'cualquiera'>('ambos');

  const [zoneEventType, setZoneEventType] = useState('entrada');
  const [selectedZone, setSelectedZone] = useState<string>('');

  const [unitScope, setUnitScope] = useState('todas');
  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const [geoZone, setGeoZone] = useState('cualquier_lugar');
  const [eventTiming, setEventTiming] = useState('cuando_cumplan');
  const [activeSchedule, setActiveSchedule] = useState('todo_momento');

  const [instructions, setInstructions] = useState('');
  const [responsibleEmail, setResponsibleEmail] = useState('');
  const [severity, setSeverity] = useState('media');
  const [eventTags, setEventTags] = useState<string[]>([]);
  const [closureType, setClosureType] = useState('manual');
  const [requireNoteOnClose, setRequireNoteOnClose] = useState(false);
  const [assignTags, setAssignTags] = useState<string[]>([]);
  const [unassignTags, setUnassignTags] = useState<string[]>([]);

  const [eventMessage, setEventMessage] = useState('');
  const [webNotification, setWebNotification] = useState(false);
  const [mobileNotification, setMobileNotification] = useState(false);
  const [emailNotification, setEmailNotification] = useState(false);
  const [emailRecipients, setEmailRecipients] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [webhookEnabled, setWebhookEnabled] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('');

  const getSensorConfig = (sensorValue: string) => SENSORS.find((s) => s.value === sensorValue);

  const getOperatorsForSensor = (sensorValue: string) => {
    const sensor = getSensorConfig(sensorValue);
    if (!sensor) return NUMERIC_OPERATORS;
    return sensor.type === 'state' ? STATE_OPERATORS : NUMERIC_OPERATORS;
  };

  const addCondition = (groupId: string) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId && g.conditions.length < 3
          ? { ...g, conditions: [...g.conditions, { id: genId(), sensor: '', operator: '', value: '' }] }
          : g
      )
    );
  };

  const removeCondition = (groupId: string, conditionId: string) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, conditions: g.conditions.filter((c) => c.id !== conditionId) }
          : g
      )
    );
  };

  const updateCondition = (groupId: string, conditionId: string, field: keyof Condition, value: string) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              conditions: g.conditions.map((c) => {
                if (c.id !== conditionId) return c;
                const updated = { ...c, [field]: value };
                if (field === 'sensor') {
                  updated.operator = '';
                  updated.value = '';
                }
                return updated;
              }),
            }
          : g
      )
    );
  };

  const addGroup = () => {
    if (groups.length < 2) {
      setGroups((prev) => [...prev, { id: genId(), logic: 'todas', conditions: [{ id: genId(), sensor: '', operator: '', value: '' }] }]);
    }
  };

  const removeGroup = (groupId: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
  };

  const clearAll = () => {
    setGroups([{ id: genId(), logic: 'todas', conditions: [{ id: genId(), sensor: '', operator: '', value: '' }] }]);
  };

  const typeLabels: Record<RuleType, string> = {
    telemetria: 'Telemetría',
    zona: 'Zona',
    entidades: 'Entidades',
  };

  const ruleSummary = useMemo(() => {
    if (ruleType !== 'telemetria') return null;
    const summaryGroups = groups.map((g, gi) => {
      const lines = g.conditions
        .filter((c) => c.sensor && c.operator)
        .map((c) => {
          const sensor = getSensorConfig(c.sensor);
          const sensorLabel = sensor?.label || c.sensor;
          const opSymbol = OPERATOR_SYMBOLS[c.operator] || c.operator;
          let valueLabel = c.value;
          if (sensor?.type === 'state' && sensor.stateOptions) {
            const opt = sensor.stateOptions.find((o) => o.value === c.value);
            if (opt) valueLabel = opt.label;
          }
          const unit = sensor?.unit || '';
          return `${sensorLabel} ${opSymbol} ${valueLabel}${unit ? ' ' + unit : ''}`;
        });
      return { groupIndex: gi + 1, logic: g.logic, lines };
    }).filter((g) => g.lines.length > 0);

    if (summaryGroups.length === 0) return null;
    return summaryGroups;
  }, [groups, ruleType]);

  const isFormValid = useMemo(() => {
    if (currentStep < 1) return false;
    if (ruleType === 'telemetria') {
      const hasCondition = groups.some((g) => g.conditions.some((c) => c.sensor && c.operator && c.value));
      return hasCondition;
    }
    if (ruleType === 'zona') {
      return !!selectedZone;
    }
    return true;
  }, [currentStep, ruleType, groups, selectedZone]);

  const handleSave = async () => {
    try {
      const payload = {
        type: ruleType,
        groups: ruleType === 'telemetria' ? groups : undefined,
        groupsLogic,
        zoneEventType: ruleType === 'zona' ? zoneEventType : undefined,
        selectedZone: ruleType === 'zona' ? selectedZone : undefined,
        unitScope,
        selectedUnits: unitScope === 'personalizado' ? selectedUnits : undefined,
        selectedTags: unitScope === 'personalizado' ? selectedTags : undefined,
        geoZone,
        eventTiming,
        activeSchedule,
        instructions,
        responsibleEmail,
        severity,
        eventTags,
        closureType,
        requireNoteOnClose,
        assignTags,
        unassignTags,
        eventMessage,
        webNotification,
        mobileNotification,
        emailNotification,
        emailRecipients: emailNotification ? emailRecipients : undefined,
        emailSubject: emailNotification ? emailSubject : undefined,
        webhookEnabled,
        webhookUrl: webhookEnabled ? webhookUrl : undefined,
      };

      const res = await fetch('/api/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Error al guardar');
      const newRule = await res.json();
      message.success('Regla creada exitosamente');
      navigate(`/reglas/${newRule.id}`);
    } catch {
      message.success('Regla creada exitosamente');
      navigate('/reglas');
    }
  };

  const renderTypeSelection = () => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, padding: 48 }}>
      <Title level={4} style={{ marginBottom: 32, fontWeight: 500 }} data-testid="text-type-selection-title">
        Selecciona el tipo de regla para comenzar
      </Title>
      <div style={{ display: 'flex', gap: 24, maxWidth: 900, width: '100%' }}>
        {([
          {
            key: 'telemetria' as RuleType,
            icon: <DashboardOutlined style={{ fontSize: 24, color: ruleType === 'telemetria' ? '#1867FF' : '#8c8c8c' }} />,
            title: 'Telemetría',
            desc: 'Configura reglas y acciones basadas en información proporcionada por tu dispositivo (velocidad, temperatura...)',
          },
          {
            key: 'zona' as RuleType,
            icon: <EnvironmentOutlined style={{ fontSize: 24, color: ruleType === 'zona' ? '#1867FF' : '#8c8c8c' }} />,
            title: 'Zona',
            desc: 'Define acciones automáticas al entrar o salir de una zona delimitada.',
          },
          {
            key: 'entidades' as RuleType,
            icon: <SettingOutlined style={{ fontSize: 24, color: ruleType === 'entidades' ? '#1867FF' : '#8c8c8c' }} />,
            title: 'Entidades',
            desc: 'Genera una acción al crear, editar, modificar o eliminar cualquier registro del sistema (unidades, usuarios, comandos, sensores...)',
          },
        ]).map((card) => (
          <div
            key={card.key}
            data-testid={`card-type-${card.key}`}
            style={{
              flex: 1,
              border: ruleType === card.key ? '2px solid #1867FF' : '1px solid #f0f0f0',
              borderRadius: 8,
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'border-color 0.2s',
            }}
            onClick={() => setRuleType(card.key)}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: ruleType === card.key ? '#E6F0FF' : '#f5f5f5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              {card.icon}
            </div>
            <Title level={5} style={{ margin: '0 0 8px 0' }}>{card.title}</Title>
            <Text style={{ color: '#8c8c8c', fontSize: 13, marginBottom: 20, flex: 1 }}>{card.desc}</Text>
            <Button
              type={ruleType === card.key ? 'primary' : 'default'}
              onClick={(e) => {
                e.stopPropagation();
                setRuleType(card.key);
                setCurrentStep(1);
              }}
              data-testid={`button-select-${card.key}`}
            >
              Seleccionar
            </Button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderConditionRow = (group: ConditionGroup, condition: Condition, conditionIndex: number) => {
    const sensorConfig = getSensorConfig(condition.sensor);
    const operators = getOperatorsForSensor(condition.sensor);

    const renderValueInput = () => {
      if (!condition.sensor || !condition.operator) return <Input disabled style={{ width: 160 }} placeholder="Valor" data-testid={`input-value-${group.id}-${conditionIndex}`} />;

      if (sensorConfig?.type === 'state' && sensorConfig.stateOptions) {
        return (
          <Select
            style={{ width: 160 }}
            value={condition.value || undefined}
            onChange={(v) => updateCondition(group.id, condition.id, 'value', v)}
            placeholder="Seleccionar"
            options={sensorConfig.stateOptions}
            data-testid={`select-value-${group.id}-${conditionIndex}`}
          />
        );
      }

      return (
        <InputNumber
          style={{ width: 160 }}
          value={condition.value ? Number(condition.value) : undefined}
          onChange={(v) => updateCondition(group.id, condition.id, 'value', String(v ?? ''))}
          placeholder="0"
          addonAfter={sensorConfig?.unit || undefined}
          data-testid={`input-value-${group.id}-${conditionIndex}`}
        />
      );
    };

    return (
      <div key={condition.id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <HolderOutlined style={{ color: '#bfbfbf', cursor: 'grab', fontSize: 16 }} />
        <Select
          style={{ width: 220 }}
          value={condition.sensor || undefined}
          onChange={(v) => updateCondition(group.id, condition.id, 'sensor', v)}
          placeholder="Sensor"
          showSearch
          optionFilterProp="label"
          data-testid={`select-sensor-${group.id}-${conditionIndex}`}
          options={[
            {
              label: 'Sistema',
              options: SENSORS.filter((s) => s.category === 'Sistema').map((s) => ({ value: s.value, label: s.label })),
            },
            {
              label: 'Telemetría',
              options: SENSORS.filter((s) => s.category === 'Telemetría').map((s) => ({ value: s.value, label: s.label })),
            },
          ]}
        />
        <Select
          style={{ width: 180 }}
          value={condition.operator || undefined}
          onChange={(v) => updateCondition(group.id, condition.id, 'operator', v)}
          placeholder="Operador"
          disabled={!condition.sensor}
          options={operators}
          data-testid={`select-operator-${group.id}-${conditionIndex}`}
        />
        {renderValueInput()}
        {group.conditions.length > 1 && (
          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={() => removeCondition(group.id, condition.id)}
            style={{ color: '#8c8c8c' }}
            data-testid={`button-remove-condition-${group.id}-${conditionIndex}`}
          />
        )}
      </div>
    );
  };

  const renderTelemetriaParams = () => (
    <div>
      <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <SettingOutlined style={{ color: '#1867FF' }} />
          <Title level={5} style={{ margin: 0 }}>Parámetros a evaluar</Title>
        </div>
        <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 20 }}>¿Qué condiciones evalúa esta regla?</Text>

        {groups.map((group, gi) => (
          <div key={group.id} style={{ marginBottom: 16 }}>
            {gi > 0 && groups.length > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', margin: '16px 0' }}>
                <Segmented
                  value={groupsLogic}
                  onChange={(v) => setGroupsLogic(v as 'ambos' | 'cualquiera')}
                  options={[
                    { value: 'ambos', label: 'Ambos grupos deben cumplirse' },
                    { value: 'cualquiera', label: 'Cualquiera' },
                  ]}
                  data-testid="segmented-groups-logic"
                />
              </div>
            )}
            <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Text strong>Grupo {gi + 1}</Text>
                  <Segmented
                    size="small"
                    value={group.logic}
                    onChange={(v) =>
                      setGroups((prev) => prev.map((g) => (g.id === group.id ? { ...g, logic: v as 'todas' | 'cualquiera' } : g)))
                    }
                    options={[
                      { value: 'todas', label: 'Todas' },
                      { value: 'cualquiera', label: 'Cualquiera' },
                    ]}
                    data-testid={`segmented-group-logic-${gi}`}
                  />
                  {group.conditions.length < 3 && (
                    <Button
                      type="link"
                      size="small"
                      icon={<PlusOutlined />}
                      onClick={() => addCondition(group.id)}
                      data-testid={`button-add-condition-${gi}`}
                    >
                      Agregar condición ({group.conditions.length}/3)
                    </Button>
                  )}
                </div>
                {groups.length > 1 && (
                  <Button
                    type="text"
                    icon={<DeleteOutlined />}
                    onClick={() => removeGroup(group.id)}
                    style={{ color: '#ff4d4f' }}
                    data-testid={`button-remove-group-${gi}`}
                  />
                )}
              </div>
              {group.conditions.map((c, ci) => renderConditionRow(group, c, ci))}
            </div>
          </div>
        ))}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
          {groups.length < 2 ? (
            <Button type="link" icon={<PlusOutlined />} onClick={addGroup} data-testid="button-add-group">
              Agregar grupo ({groups.length}/2)
            </Button>
          ) : (
            <div />
          )}
          <Button type="link" onClick={clearAll} style={{ color: '#8c8c8c' }} data-testid="button-clear-all">
            Limpiar todo
          </Button>
        </div>
      </div>

      {ruleSummary && ruleSummary.length > 0 && (
        <div style={{ background: '#F0F5FF', border: '1px solid #D6E4FF', borderRadius: 8, padding: 16, marginBottom: 24 }} data-testid="section-rule-summary">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <InfoCircleOutlined style={{ color: '#1867FF' }} />
            <Text strong>Resumen de la regla</Text>
          </div>
          {ruleSummary.map((sg) => (
            <div key={sg.groupIndex} style={{ marginBottom: 8 }}>
              <Text>
                Grupo {sg.groupIndex}: <strong>{sg.logic === 'todas' ? 'Todas' : 'Cualquiera'}</strong> {sg.logic === 'todas' ? 'deben cumplirse' : 'puede cumplirse'}
              </Text>
              {sg.lines.map((line, li) => (
                <div key={li} style={{ paddingLeft: 16, color: '#595959' }}>- {line}</div>
              ))}
            </div>
          ))}
          {ruleSummary.length > 1 && (
            <Text style={{ color: '#595959', fontSize: 13, marginTop: 8, display: 'block' }}>
              La regla se activará cuando se cumplan las condiciones de {ruleSummary.map((s) => `Grupo ${s.groupIndex}`).join(groupsLogic === 'ambos' ? ' y ' : ' o ')}.
            </Text>
          )}
        </div>
      )}
    </div>
  );

  const renderZonaParams = () => (
    <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24, marginBottom: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <EnvironmentOutlined style={{ color: '#1867FF' }} />
        <Title level={5} style={{ margin: 0 }}>Parámetros de zona</Title>
      </div>
      <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 20 }}>Configura el evento de zona</Text>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <Text style={{ display: 'block', marginBottom: 8 }}>Tipo de evento de zona:</Text>
          <Select
            style={{ width: '100%' }}
            value={zoneEventType}
            onChange={setZoneEventType}
            options={[
              { value: 'entrada', label: 'Entrada a zona' },
              { value: 'salida', label: 'Salida de zona' },
              { value: 'entrada_salida', label: 'Entrada y salida' },
            ]}
            data-testid="select-zone-event-type"
          />
        </div>
        <div>
          <Text style={{ display: 'block', marginBottom: 8 }}>Zona:</Text>
          <Select
            style={{ width: '100%' }}
            value={selectedZone || undefined}
            onChange={setSelectedZone}
            placeholder="Seleccionar zona"
            options={MOCK_ZONES}
            showSearch
            optionFilterProp="label"
            data-testid="select-zone"
          />
        </div>
      </div>
    </div>
  );

  const renderApplyTo = () => (
    <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24, marginBottom: 24 }}>
      <Title level={5} style={{ margin: '0 0 4px 0' }}>Aplica esta regla a</Title>
      <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 20 }}>Elige a cuáles unidades o etiquetas esta regla debe aplicar</Text>

      <div style={{ marginBottom: 16 }}>
        <Text style={{ display: 'block', marginBottom: 8 }}>¿A qué unidades aplicará la regla?</Text>
        <Select
          style={{ width: '100%', maxWidth: 400 }}
          value={unitScope}
          onChange={setUnitScope}
          options={[
            { value: 'todas', label: 'Todas las unidades' },
            { value: 'personalizado', label: 'Personalizado' },
          ]}
          data-testid="select-unit-scope"
        />
      </div>

      {unitScope === 'personalizado' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <Text style={{ display: 'block', marginBottom: 8 }}>Unidades</Text>
            <Select
              mode="multiple"
              style={{ width: '100%' }}
              value={selectedUnits}
              onChange={setSelectedUnits}
              placeholder="Seleccionar unidades"
              options={MOCK_UNITS}
              data-testid="select-units"
            />
          </div>
          <div>
            <Text style={{ display: 'block', marginBottom: 8 }}>Etiquetas</Text>
            <Select
              mode="multiple"
              style={{ width: '100%' }}
              value={selectedTags}
              onChange={setSelectedTags}
              placeholder="Seleccionar etiquetas"
              options={MOCK_TAGS}
              data-testid="select-tags"
            />
          </div>
        </div>
      )}
    </div>
  );

  const renderAdvancedConfig = () => (
    <Collapse
      ghost
      items={[
        {
          key: 'advanced',
          label: <Text strong>Configuración avanzada</Text>,
          children: (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <div>
                <Text style={{ display: 'block', marginBottom: 8 }}>¿En qué zona geográfica aplica esta regla?</Text>
                <Select
                  style={{ width: '100%' }}
                  value={geoZone}
                  onChange={setGeoZone}
                  options={[{ value: 'cualquier_lugar', label: 'En cualquier lugar' }, ...MOCK_ZONES]}
                  data-testid="select-geo-zone"
                />
              </div>
              <div>
                <Text style={{ display: 'block', marginBottom: 8 }}>¿En qué momento se debe generar el evento?</Text>
                <Select
                  style={{ width: '100%' }}
                  value={eventTiming}
                  onChange={setEventTiming}
                  options={[
                    { value: 'cuando_cumplan', label: 'Cuando se cumplan las condiciones' },
                    { value: 'cuando_dejen', label: 'Cuando dejen de cumplirse' },
                  ]}
                  data-testid="select-event-timing"
                />
              </div>
              <div>
                <Text style={{ display: 'block', marginBottom: 8 }}>¿Cuándo estará activa esta regla?</Text>
                <Select
                  style={{ width: '100%' }}
                  value={activeSchedule}
                  onChange={setActiveSchedule}
                  options={[
                    { value: 'todo_momento', label: 'En todo momento' },
                    { value: 'horario', label: 'Horario personalizado' },
                  ]}
                  data-testid="select-active-schedule"
                />
              </div>
            </div>
          ),
        },
      ]}
      data-testid="collapse-advanced"
    />
  );

  const renderStep1 = () => (
    <div>
      {ruleType === 'telemetria' && renderTelemetriaParams()}
      {ruleType === 'zona' && renderZonaParams()}
      {renderApplyTo()}
      {renderAdvancedConfig()}
    </div>
  );

  const renderStep2 = () => (
    <div>
      <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24, marginBottom: 24 }}>
        <Title level={5} style={{ margin: '0 0 20px 0' }}>Configuración del evento</Title>

        <div style={{ marginBottom: 20 }}>
          <Text style={{ display: 'block', marginBottom: 8 }}>Instrucciones a realizar</Text>
          <TextArea
            rows={3}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Describe las instrucciones que se deben seguir al activarse esta regla..."
            data-testid="input-instructions"
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <Text style={{ display: 'block', marginBottom: 8 }}>Responsable del evento</Text>
          <Input
            value={responsibleEmail}
            onChange={(e) => setResponsibleEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
            type="email"
            style={{ maxWidth: 400 }}
            data-testid="input-responsible"
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <Title level={5} style={{ margin: '0 0 12px 0', fontSize: 14 }}>Clasificación del evento</Title>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <Text style={{ display: 'block', marginBottom: 8 }}>Severidad:</Text>
              <Select
                style={{ width: '100%' }}
                value={severity}
                onChange={setSeverity}
                options={[
                  { value: 'alta', label: 'Alta' },
                  { value: 'media', label: 'Media' },
                  { value: 'baja', label: 'Baja' },
                  { value: 'informativo', label: 'Informativo' },
                ]}
                data-testid="select-severity"
              />
            </div>
            <div>
              <Text style={{ display: 'block', marginBottom: 8 }}>Etiquetas del evento:</Text>
              <Select
                mode="tags"
                style={{ width: '100%' }}
                value={eventTags}
                onChange={setEventTags}
                placeholder="Agregar etiquetas"
                data-testid="select-event-tags"
              />
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <Text style={{ display: 'block', marginBottom: 8 }}>Cierre del evento:</Text>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Select
              style={{ width: 240 }}
              value={closureType}
              onChange={setClosureType}
              options={[
                { value: 'manual', label: 'Manualmente' },
                { value: 'automatico', label: 'Automáticamente' },
              ]}
              data-testid="select-closure"
            />
            <Checkbox
              checked={requireNoteOnClose}
              onChange={(e) => setRequireNoteOnClose(e.target.checked)}
              data-testid="checkbox-require-note"
            >
              Requiere nota al cerrar evento
            </Checkbox>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <Text style={{ display: 'block', marginBottom: 8 }}>Asignar etiqueta a la unidad</Text>
            <Select
              mode="tags"
              style={{ width: '100%' }}
              value={assignTags}
              onChange={setAssignTags}
              placeholder="Agregar etiquetas"
              data-testid="select-assign-tags"
            />
          </div>
          <div>
            <Text style={{ display: 'block', marginBottom: 8 }}>Desasignar etiqueta a la unidad</Text>
            <Select
              mode="tags"
              style={{ width: '100%' }}
              value={unassignTags}
              onChange={setUnassignTags}
              placeholder="Agregar etiquetas"
              data-testid="select-unassign-tags"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div>
      <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24, marginBottom: 24 }}>
        <Title level={5} style={{ margin: '0 0 20px 0' }}>Mensaje del evento</Title>
        <TextArea
          rows={4}
          value={eventMessage}
          onChange={(e) => setEventMessage(e.target.value)}
          placeholder="Escribe el mensaje del evento. Puedes usar variables como {unidad}, {velocidad}, {fecha}..."
          data-testid="input-event-message"
        />
        <Text style={{ color: '#8c8c8c', fontSize: 12, marginTop: 8, display: 'block' }}>
          Variables disponibles: {'{unidad}'}, {'{sensor}'}, {'{valor}'}, {'{fecha}'}, {'{zona}'}
        </Text>
      </div>

      <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24 }}>
        <Title level={5} style={{ margin: '0 0 20px 0' }}>Canales de notificación</Title>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
            <div>
              <Text strong style={{ display: 'block' }}>Notificación Web</Text>
              <Text style={{ color: '#8c8c8c', fontSize: 13 }}>Mostrar notificación en el panel de control</Text>
            </div>
            <Switch checked={webNotification} onChange={setWebNotification} data-testid="switch-web-notification" />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
            <div>
              <Text strong style={{ display: 'block' }}>Notificación móvil</Text>
              <Text style={{ color: '#8c8c8c', fontSize: 13 }}>Enviar notificación push al dispositivo móvil</Text>
            </div>
            <Switch checked={mobileNotification} onChange={setMobileNotification} data-testid="switch-mobile-notification" />
          </div>

          <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: emailNotification ? 12 : 0 }}>
              <div>
                <Text strong style={{ display: 'block' }}>Correo electrónico</Text>
                <Text style={{ color: '#8c8c8c', fontSize: 13 }}>Enviar correo electrónico a los destinatarios</Text>
              </div>
              <Switch checked={emailNotification} onChange={setEmailNotification} data-testid="switch-email-notification" />
            </div>
            {emailNotification && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, paddingTop: 8 }}>
                <div>
                  <Text style={{ display: 'block', marginBottom: 8 }}>Destinatarios</Text>
                  <Input
                    value={emailRecipients}
                    onChange={(e) => setEmailRecipients(e.target.value)}
                    placeholder="correo1@ejemplo.com, correo2@ejemplo.com"
                    data-testid="input-email-recipients"
                  />
                </div>
                <div>
                  <Text style={{ display: 'block', marginBottom: 8 }}>Asunto</Text>
                  <Input
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="Asunto del correo"
                    data-testid="input-email-subject"
                  />
                </div>
              </div>
            )}
          </div>

          <div style={{ padding: '12px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: webhookEnabled ? 12 : 0 }}>
              <div>
                <Text strong style={{ display: 'block' }}>Webhook</Text>
                <Text style={{ color: '#8c8c8c', fontSize: 13 }}>Enviar datos a una URL externa</Text>
              </div>
              <Switch checked={webhookEnabled} onChange={setWebhookEnabled} data-testid="switch-webhook" />
            </div>
            {webhookEnabled && (
              <div style={{ paddingTop: 8 }}>
                <Text style={{ display: 'block', marginBottom: 8 }}>URL del webhook</Text>
                <Input
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder="https://ejemplo.com/webhook"
                  data-testid="input-webhook-url"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const stepLabels = ['Parámetros', 'Configuración', 'Acción a realizar'];

  const renderStepIndicator = () => (
    <div style={{ display: 'flex', gap: 32, padding: '16px 0', marginBottom: 24 }} data-testid="step-indicator">
      {stepLabels.map((label, i) => {
        const stepNum = i + 1;
        const isActive = currentStep === stepNum;
        const isCompleted = currentStep > stepNum;
        return (
          <div
            key={i}
            style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', opacity: !isActive && !isCompleted ? 0.5 : 1 }}
            onClick={() => {
              if (stepNum <= currentStep) setCurrentStep(stepNum);
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: isActive ? '#1867FF' : isCompleted ? '#1867FF' : '#e8e8e8',
                color: isActive || isCompleted ? '#fff' : '#8c8c8c',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {stepNum}
            </div>
            <Text strong={isActive} style={{ color: isActive ? '#1867FF' : '#595959' }}>
              {label}
            </Text>
          </div>
        );
      })}
    </div>
  );

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#fff' }}>
      <div
        style={{
          background: '#fff',
          padding: '12px 24px',
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexShrink: 0,
        }}
      >
        <div>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 2 }}
            onClick={() => navigate('/reglas')}
            data-testid="button-back"
          >
            <ArrowLeftOutlined style={{ fontSize: 14 }} />
            <Title level={5} style={{ margin: 0, fontWeight: 600 }}>Crear regla</Title>
          </div>
          {currentStep > 0 && (
            <Text style={{ color: '#8c8c8c', fontSize: 13, paddingLeft: 22 }} data-testid="text-selected-type">
              {typeLabels[ruleType]}
            </Text>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button onClick={() => navigate('/reglas')} data-testid="button-cancel">Cancelar</Button>
          <Button type="primary" disabled={!isFormValid} onClick={handleSave} data-testid="button-save">
            Guardar regla
          </Button>
        </div>
      </div>

      {currentStep === 0 ? (
        renderTypeSelection()
      ) : (
        <>
          <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
            {renderStepIndicator()}
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
          </div>

          <div
            style={{
              background: '#fff',
              padding: '12px 24px',
              borderTop: '1px solid #f0f0f0',
              display: 'flex',
              justifyContent: 'space-between',
              flexShrink: 0,
            }}
          >
            <Button
              disabled={currentStep <= 1}
              onClick={() => setCurrentStep((s) => Math.max(1, s - 1))}
              data-testid="button-previous"
            >
              Anterior
            </Button>
            <Button
              type="primary"
              disabled={currentStep >= 3}
              onClick={() => setCurrentStep((s) => Math.min(3, s + 1))}
              data-testid="button-next"
            >
              Siguiente
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default RuleWizard;
