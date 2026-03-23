import React, { useState, useMemo, useEffect } from 'react';
import { 
  Typography, Button, Select, Input, Space, message, Radio, Drawer, Table, Tag, Badge
} from 'antd';
import { AlertOutlined, ReloadOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  useSupportSessionsStore, TicketPriority, ScopeType,
  isOperationalTicket, computeImpact, MOCK_UNITS, FLEET_NAMES,
  INCIDENT_TYPES, THRESHOLD_OPTIONS, TicketImpact
} from '../../lib/supportSessionsStore';
import { 
  ConfigCard, ConfigSection, FormLabel, ConfigRow, ConfigCol 
} from '../../components/common/ConfigComponents';
import { DevWrap } from '../../components/dev/DevWrap';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TextArea } = Input;

const CATEGORIES = [
  { value: 'Incidencia', label: 'Incidencia' },
  { value: 'Configuración', label: 'Configuración' },
  { value: 'Datos', label: 'Datos' },
  { value: 'Reportes', label: 'Reportes' },
  { value: 'Otro', label: 'Otro' },
];

const PRIORITIES = [
  { value: 'low', label: 'Baja' },
  { value: 'medium', label: 'Media' },
  { value: 'high', label: 'Alta' },
  { value: 'critical', label: 'Crítica' },
];

interface CloneData {
  category: string;
  description: string;
  profileId: string;
  accessRules: {
    allowed: string[];
    restricted: string[];
  };
}

const SupportSessionNew: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addSession } = useSupportSessionsStore();
  
  const cloneData = (location.state as { cloneFrom?: CloneData })?.cloneFrom;

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<string>(cloneData?.category || '');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [description, setDescription] = useState(cloneData?.description || '');

  const [scopeType, setScopeType] = useState<ScopeType | ''>('');
  const [selectedFleet, setSelectedFleet] = useState<string>('');
  const [selectedUnitIds, setSelectedUnitIds] = useState<string[]>([]);
  const [thresholdMinutes, setThresholdMinutes] = useState<number>(60);
  const [incidentType, setIncidentType] = useState<string>('Pérdida de comunicación');
  const [impactResult, setImpactResult] = useState<TicketImpact | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const showImpactSection = isOperationalTicket(category);

  const unitOptions = useMemo(() => 
    MOCK_UNITS.filter(u => u.orgId === 'org-1').map(u => ({
      value: u.id,
      label: `${u.name} (${u.fleetName})`
    })),
  []);

  const handleComputeImpact = () => {
    if (!scopeType) return;
    const result = computeImpact({
      orgId: 'org-1',
      scopeType: scopeType as ScopeType,
      fleetName: scopeType === 'fleet' ? selectedFleet : undefined,
      unitIds: scopeType === 'units' ? selectedUnitIds : undefined,
      thresholdMinutes,
      incidentType,
    });
    setImpactResult(result);
  };

  useEffect(() => {
    if (showImpactSection && scopeType) {
      handleComputeImpact();
    } else {
      setImpactResult(null);
    }
  }, [scopeType, selectedFleet, selectedUnitIds, thresholdMinutes, incidentType, showImpactSection]);

  useEffect(() => {
    if (!showImpactSection) {
      setScopeType('');
      setImpactResult(null);
    }
  }, [category]);
  
  const handleCreate = () => {
    if (!subject || !category || description.trim().length === 0) {
      message.error('Por favor completa los campos obligatorios');
      return;
    }

    if (showImpactSection && !scopeType) {
      message.error('Selecciona el alcance del problema');
      return;
    }

    if (showImpactSection && scopeType === 'fleet' && !selectedFleet) {
      message.error('Selecciona una flota / grupo');
      return;
    }

    if (showImpactSection && scopeType === 'units' && selectedUnitIds.length === 0) {
      message.error('Selecciona al menos una unidad');
      return;
    }

    const sessionId = addSession({
      subject,
      status: 'open',
      priority,
      category,
      description,
      profileId: 'sys-admin',
      profileName: 'Administrador',
      accessRules: {
        allowed: ['global'],
        restricted: []
      },
      createdBy: 'Carlos Mendoza',
      impact: showImpactSection ? impactResult : null,
    });
    
    message.success('Ticket de soporte creado correctamente');
    navigate(`/usuarios/soporte-admin/${sessionId}`);
  };

  const affectedUnits = useMemo(() => {
    if (!impactResult || !impactResult.affectedUnitIds.length) return [];
    return MOCK_UNITS.filter(u => impactResult.affectedUnitIds.includes(u.id));
  }, [impactResult]);

  const drawerColumns = [
    {
      title: 'Unidad',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => <Text strong>{name}</Text>
    },
    {
      title: 'Último reporte',
      dataIndex: 'lastReportAt',
      key: 'lastReportAt',
      render: (d: string) => {
        const mins = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
        const label = mins < 60 ? `hace ${mins} min` : `hace ${Math.floor(mins / 60)}h`;
        return <Text type="secondary">{label}</Text>;
      }
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      render: (s: string) => {
        const colors: Record<string, string> = { active: 'green', alert: 'red', inactive: 'default' };
        const labels: Record<string, string> = { active: 'Activo', alert: 'Alerta', inactive: 'Inactivo' };
        return <Tag color={colors[s]}>{labels[s]}</Tag>;
      }
    },
    {
      title: 'Flota',
      dataIndex: 'fleetName',
      key: 'fleetName',
    },
  ];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ 
        padding: '16px 24px', 
        background: '#fff',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button type="text" onClick={() => navigate('/usuarios/soporte-admin')} style={{ padding: '4px 8px' }}>
            ←
          </Button>
          <div>
            <Title level={4} style={{ margin: 0, fontWeight: 600 }}>Nuevo ticket de soporte</Title>
            <Text type="secondary">Abre un ticket para comunicarte con soporte y dar seguimiento al caso.</Text>
          </div>
        </div>
        <Space size={16}>
          <Button onClick={() => navigate('/usuarios/soporte-admin')}>Cancelar</Button>
          <Button type="primary" onClick={handleCreate} data-testid="button-create-ticket">
            Crear ticket
          </Button>
        </Space>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        <div style={{ maxWidth: '98%', margin: '0 auto' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <DevWrap name="NewSessionForm" id="sessions.form" file="pages/config/SupportSessionNew.tsx">
            <ConfigCard title="Información del ticket">
              <ConfigSection>
                <FormLabel label="Asunto" required />
                <Input 
                  placeholder="Ej: Problema con reporte de combustible" 
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  size="large"
                  data-testid="input-subject"
                />
              </ConfigSection>

              <ConfigRow>
                <ConfigCol span={12}>
                  <ConfigSection>
                    <FormLabel label="Categoría" required />
                    <Select
                      style={{ width: '100%' }}
                      placeholder="Seleccionar categoría..."
                      value={category || undefined}
                      onChange={setCategory}
                      options={CATEGORIES}
                      size="large"
                      data-testid="select-category"
                    />
                  </ConfigSection>
                </ConfigCol>
                <ConfigCol span={12}>
                  <ConfigSection>
                    <FormLabel label="Prioridad" />
                    <Select
                      style={{ width: '100%' }}
                      value={priority}
                      onChange={setPriority}
                      options={PRIORITIES}
                      size="large"
                      data-testid="select-priority"
                    />
                  </ConfigSection>
                </ConfigCol>
              </ConfigRow>
              
              <ConfigSection>
                <FormLabel label="Descripción" required />
                <TextArea
                  rows={4}
                  placeholder="Describe el problema o solicitud de soporte..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  showCount
                  maxLength={500}
                  data-testid="input-description"
                />
              </ConfigSection>
            </ConfigCard>
            </DevWrap>

            {showImpactSection && (
              <DevWrap name="ImpactSection" id="sessions.impact" file="pages/config/SupportSessionNew.tsx">
              <ConfigCard 
                title={
                  <Space>
                    <AlertOutlined style={{ color: '#faad14' }} />
                    <span>Contexto / Impacto</span>
                  </Space>
                }
              >
                <ConfigSection>
                  <FormLabel label="Alcance del problema" required />
                  <Radio.Group
                    value={scopeType}
                    onChange={(e) => {
                      setScopeType(e.target.value);
                      setSelectedFleet('');
                      setSelectedUnitIds([]);
                    }}
                    style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
                    data-testid="radio-scope"
                  >
                    <Radio value="org">Toda mi cuenta (todas las unidades)</Radio>
                    <Radio value="fleet">Una flota / grupo</Radio>
                    <Radio value="units">Unidades específicas</Radio>
                    <Radio value="unknown">No estoy seguro</Radio>
                  </Radio.Group>
                </ConfigSection>

                {scopeType === 'fleet' && (
                  <ConfigSection>
                    <FormLabel label="Flota / grupo" required />
                    <Select
                      style={{ width: '100%' }}
                      placeholder="Buscar flota..."
                      value={selectedFleet || undefined}
                      onChange={setSelectedFleet}
                      showSearch
                      options={FLEET_NAMES.map(f => ({ value: f, label: f }))}
                      size="large"
                      data-testid="select-fleet"
                    />
                  </ConfigSection>
                )}

                {scopeType === 'units' && (
                  <ConfigSection>
                    <FormLabel label="Unidades" required />
                    <Select
                      mode="multiple"
                      style={{ width: '100%' }}
                      placeholder="Buscar unidades..."
                      value={selectedUnitIds}
                      onChange={setSelectedUnitIds}
                      showSearch
                      optionFilterProp="label"
                      options={unitOptions}
                      size="large"
                      data-testid="select-units"
                    />
                    {selectedUnitIds.length > 0 && (
                      <Text type="secondary" style={{ fontSize: 12, marginTop: 4, display: 'block' }}>
                        {selectedUnitIds.length} unidad(es) seleccionada(s)
                      </Text>
                    )}
                  </ConfigSection>
                )}

                {scopeType && scopeType !== 'unknown' && (
                  <ConfigSection>
                    <FormLabel label="Detectar unidades sin reporte por más de:" required />
                    <Select
                      style={{ width: '100%' }}
                      value={thresholdMinutes}
                      onChange={setThresholdMinutes}
                      options={THRESHOLD_OPTIONS}
                      size="large"
                      data-testid="select-threshold"
                    />
                    <Text type="secondary" style={{ fontSize: 12, marginTop: 4, display: 'block' }}>
                      Usamos el "último reporte" de cada unidad para calcular el impacto.
                    </Text>
                  </ConfigSection>
                )}

                <ConfigSection>
                  <FormLabel label="Tipo de incidente" />
                  <Select
                    style={{ width: '100%' }}
                    value={incidentType}
                    onChange={setIncidentType}
                    options={INCIDENT_TYPES.map(t => ({ value: t, label: t }))}
                    size="large"
                    data-testid="select-incident-type"
                  />
                </ConfigSection>

                {impactResult && (
                  <div style={{
                    background: '#f6ffed',
                    border: '1px solid #b7eb8f',
                    borderRadius: 8,
                    padding: 16,
                    marginTop: 8,
                  }}>
                    {impactResult.unknown ? (
                      <div>
                        <Text type="secondary" style={{ fontSize: 13 }}>
                          Impacto por confirmar. Soporte validará el alcance.
                        </Text>
                      </div>
                    ) : impactResult.affectedUnitsCount === 0 ? (
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                          <Badge status="default" />
                          <Text style={{ fontSize: 14 }}>No detectamos unidades afectadas con este umbral</Text>
                        </div>
                        <Space>
                          <Button size="small" type="link" onClick={() => setThresholdMinutes(Math.max(15, thresholdMinutes / 2))}>
                            Ajustar umbral
                          </Button>
                        </Space>
                      </div>
                    ) : (
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <Badge status="error" />
                          <Text strong style={{ fontSize: 15 }} data-testid="text-affected-count">
                            Unidades afectadas: {impactResult.affectedUnitsCount}
                          </Text>
                        </div>
                        <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>
                          Calculado por: {impactResult.explainer}
                        </Text>
                        <Space>
                          <Button 
                            size="small" 
                            type="link" 
                            icon={<EyeOutlined />}
                            onClick={() => setDrawerOpen(true)}
                            data-testid="link-view-units"
                          >
                            Ver unidades afectadas
                          </Button>
                          <Button 
                            size="small" 
                            type="link" 
                            icon={<ReloadOutlined />} 
                            onClick={handleComputeImpact}
                            data-testid="button-recalculate"
                          >
                            Recalcular
                          </Button>
                        </Space>
                      </div>
                    )}
                    <Text type="secondary" style={{ fontSize: 11, display: 'block', marginTop: 8 }}>
                      Calculado automáticamente • {dayjs(impactResult.computedAt).format('HH:mm')}
                    </Text>
                  </div>
                )}
              </ConfigCard>
              </DevWrap>
            )}
          </div>
        </div>
      </div>

      <Drawer
        title="Unidades afectadas"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={600}
      >
        {impactResult && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Text type="secondary">{impactResult.explainer}</Text>
              <br />
              <Text strong>{affectedUnits.length} unidad(es) afectada(s)</Text>
            </div>
            <Table
              dataSource={affectedUnits.slice(0, 10)}
              columns={drawerColumns}
              rowKey="id"
              pagination={false}
              size="small"
            />
            {affectedUnits.length > 10 && (
              <div style={{ textAlign: 'center', padding: 16 }}>
                <Text type="secondary">Mostrando 10 de {affectedUnits.length} unidades</Text>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default SupportSessionNew;
