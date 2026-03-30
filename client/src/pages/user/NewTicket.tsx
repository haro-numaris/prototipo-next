import React, { useState, useMemo } from 'react';
import { Typography, Button, Select, Input, Space, Modal, message, Checkbox, DatePicker, Steps, Transfer } from 'antd';
import { ArrowLeft, Bug, HelpCircle, CheckSquare, ClipboardList, User, Users, Building2, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSupportSessionsStore, TicketPriority, MOCK_UNITS, REPORT_TYPES, MOCK_ZONES } from '../../lib/supportSessionsStore';

const { Text } = Typography;
const { TextArea } = Input;

type CategoryKey = 'Incidencia' | 'Soporte' | 'Solicitud' | 'Tarea';
type ImpactScope = 'solo_yo' | 'varios' | 'todos';

const CATEGORY_CARDS: { value: CategoryKey; label: string; icon: React.ReactNode; desc: string }[] = [
  { value: 'Incidencia', label: 'Incidencia', icon: <Bug size={28} />, desc: 'Algo no funciona como debería' },
  { value: 'Soporte', label: 'Soporte', icon: <HelpCircle size={28} />, desc: 'Necesito ayuda o tengo una pregunta' },
  { value: 'Solicitud', label: 'Solicitud', icon: <ClipboardList size={28} />, desc: 'Solicitar acceso, permisos o recursos' },
  { value: 'Tarea', label: 'Tarea', icon: <CheckSquare size={28} />, desc: 'Solicitar un cambio o configuración' },
];

const NEED_OPTIONS: Record<string, { value: string; label: string }[]> = {
  monitoreo: [
    { value: 'no_actualiza', label: 'No se actualiza la posición' },
    { value: 'datos_incorrectos', label: 'Datos incorrectos en el mapa' },
    { value: 'unidad_no_aparece', label: 'Unidad no aparece en monitoreo' },
    { value: 'otro', label: 'Otro' },
  ],
  reportes: [
    { value: 'error_generar', label: 'Error al generar reporte' },
    { value: 'datos_incompletos', label: 'Datos incompletos en reporte' },
    { value: 'reporte_no_disponible', label: 'Reporte no disponible' },
    { value: 'otro', label: 'Otro' },
  ],
  reglas_eventos: [
    { value: 'regla_no_dispara', label: 'Regla no se dispara' },
    { value: 'falsos_positivos', label: 'Falsos positivos' },
    { value: 'configurar_regla', label: 'Ayuda para configurar regla' },
    { value: 'otro', label: 'Otro' },
  ],
  unidades: [
    { value: 'agregar_unidades', label: 'Agregar nuevas unidades' },
    { value: 'editar_unidad', label: 'Editar datos de unidad' },
    { value: 'unidad_sin_senal', label: 'Unidad sin señal' },
    { value: 'otro', label: 'Otro' },
  ],
  dispositivos: [
    { value: 'activar_dispositivo', label: 'Activar dispositivo' },
    { value: 'dispositivo_offline', label: 'Dispositivo offline' },
    { value: 'reemplazar_dispositivo', label: 'Reemplazar dispositivo' },
    { value: 'otro', label: 'Otro' },
  ],
  zonas: [
    { value: 'crear_geocerca', label: 'Crear geocerca' },
    { value: 'geocerca_no_funciona', label: 'Geocerca no genera alertas' },
    { value: 'editar_geocerca', label: 'Editar geocerca existente' },
    { value: 'otro', label: 'Otro' },
  ],
  configuracion: [
    { value: 'permisos', label: 'Problemas con permisos' },
    { value: 'usuarios', label: 'Gestión de usuarios' },
    { value: 'integraciones', label: 'Integraciones externas' },
    { value: 'otro', label: 'Otro' },
  ],
  general: [
    { value: 'consulta', label: 'Consulta general' },
    { value: 'otro', label: 'Otro' },
  ],
};


const MODULE_OPTIONS = [
  { value: 'monitoreo', label: 'Monitoreo' },
  { value: 'reportes', label: 'Reportes' },
  { value: 'reglas_eventos', label: 'Reglas/Eventos' },
  { value: 'unidades', label: 'Unidades' },
  { value: 'dispositivos', label: 'Dispositivos' },
  { value: 'zonas', label: 'Zonas/Geocercas' },
  { value: 'configuracion', label: 'Configuración' },
  { value: 'general', label: 'General' },
];

const MODULE_LABEL_MAP: Record<string, string> = {
  monitoreo: 'Monitoreo',
  reportes: 'Reportes',
  reglas_eventos: 'Reglas/Eventos',
  unidades: 'Unidades',
  dispositivos: 'Dispositivos',
  zonas: 'Zonas/Geocercas',
  configuracion: 'Configuración',
  general: 'General',
};

const SUBJECT_PLACEHOLDERS: Record<CategoryKey, string> = {
  'Incidencia': 'Ej: Error al generar reporte de consumo de combustible',
  'Soporte': 'Ej: ¿Cómo configuro alertas de geocerca?',
  'Solicitud': 'Ej: Solicitar acceso al módulo de reportes avanzados',
  'Tarea': 'Ej: Agregar 15 dispositivos nuevos Teltonika FMB120',
};

const IMPACT_OPTIONS: { value: ImpactScope; label: string; desc: string; icon: React.ReactNode; iconColor: string }[] = [
  { value: 'solo_yo', label: 'Solo a mí', desc: 'El problema me afecta únicamente a mí', icon: <User size={22} />, iconColor: '#8c8c8c' },
  { value: 'varios', label: 'A varios usuarios', desc: 'Otros usuarios de mi organización también están afectados', icon: <Users size={22} />, iconColor: '#d46b08' },
  { value: 'todos', label: 'A toda la organización', desc: 'Nadie en la organización puede usar esta función', icon: <Building2 size={22} />, iconColor: '#cf1322' },
];

const MODULES_WITH_UNITS = ['monitoreo', 'unidades'];
const MODULES_WITH_REPORTS = ['reportes'];
const MODULES_WITH_ZONES = ['zonas'];

function calculatePriority(category: CategoryKey, impactScope: ImpactScope, blockedOperation: boolean, _workaround: boolean): { priority: TicketPriority; priorityInternal: string } {
  if (category === 'Tarea') return { priority: 'low', priorityInternal: 'P4' };
  if (category === 'Solicitud') return { priority: 'low', priorityInternal: 'P4' };
  if (category === 'Soporte') {
    return blockedOperation
      ? { priority: 'medium', priorityInternal: 'P3' }
      : { priority: 'low', priorityInternal: 'P4' };
  }
  if (blockedOperation && impactScope === 'todos') return { priority: 'high', priorityInternal: 'P1' };
  if (blockedOperation && impactScope === 'varios') return { priority: 'high', priorityInternal: 'P2' };
  if (!blockedOperation && impactScope === 'todos' && !_workaround) return { priority: 'high', priorityInternal: 'P2' };
  if (!blockedOperation && impactScope === 'varios') return { priority: 'medium', priorityInternal: 'P3' };
  if (!blockedOperation && impactScope === 'solo_yo') return { priority: 'medium', priorityInternal: 'P3' };
  if (blockedOperation && impactScope === 'solo_yo') return { priority: 'medium', priorityInternal: 'P3' };
  return { priority: 'medium', priorityInternal: 'P3' };
}

const NewTicket: React.FC = () => {
  const navigate = useNavigate();
  const { addSession } = useSupportSessionsStore();

  const [step, setStep] = useState(1);
  const [category, setCategory] = useState<CategoryKey | ''>('');
  const [module, setModule] = useState('');
  const [need, setNeed] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  const [impactScope, setImpactScope] = useState<ImpactScope | ''>('');
  const [blockedOperation, setBlockedOperation] = useState(false);
  const [workaround, setWorkaround] = useState(false);

  const [ctxUnitScope, setCtxUnitScope] = useState<'all' | 'selected'>('all');
  const [ctxUnitIds, setCtxUnitIds] = useState<string[]>([]);
  const [unitTransferOpen, setUnitTransferOpen] = useState(false);
  const [unitTransferKeys, setUnitTransferKeys] = useState<string[]>([]);
  const [ctxReportType, setCtxReportType] = useState('');
  const [ctxDateRange, setCtxDateRange] = useState<[any, any]>([null, null]);
  const [ctxErrorMsg, setCtxErrorMsg] = useState('');
  const [ctxZone, setCtxZone] = useState('');
  const [ctxExpectedVsActual, setCtxExpectedVsActual] = useState('');


  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const step1Valid = !!category && !!module && !!subject.trim() && !!description.trim();
  const step2Valid = !!impactScope;

  const hasPartialData = !!category || !!module || !!subject || !!description;

  const showUnitsContext = MODULES_WITH_UNITS.includes(module);
  const showReportsContext = MODULES_WITH_REPORTS.includes(module);
  const showZonesContext = MODULES_WITH_ZONES.includes(module);
  const hasContextFields = showUnitsContext || showReportsContext || showZonesContext;

  const lastReportAuto = useMemo(() => {
    if (ctxUnitIds.length === 0) return '';
    const selected = MOCK_UNITS.filter(u => ctxUnitIds.includes(u.id));
    if (selected.length === 0) return '';
    const oldest = selected.reduce((prev, curr) =>
      new Date(prev.lastReportAt) < new Date(curr.lastReportAt) ? prev : curr
    );
    const mins = Math.floor((Date.now() - new Date(oldest.lastReportAt).getTime()) / 60000);
    if (mins < 60) return `hace ${mins} min`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `hace ${hrs}h`;
    return `hace ${Math.floor(hrs / 24)}d`;
  }, [ctxUnitIds]);

  const needOptions = module ? (NEED_OPTIONS[module] || []) : [];

  React.useEffect(() => {
    setNeed('');
  }, [module]);

  const handleCancel = () => {
    if (hasPartialData) {
      Modal.confirm({
        title: '¿Seguro que deseas salir?',
        content: 'Los datos no guardados se perderán.',
        okText: 'Sí, salir',
        cancelText: 'Cancelar',
        onOk: () => navigate('/soporte'),
      });
    } else {
      navigate('/soporte');
    }
  };

  const handleCreate = () => {
    const { priority, priorityInternal } = calculatePriority(
      category as CategoryKey,
      impactScope as ImpactScope,
      blockedOperation,
      workaround
    );

    const context: any = {};
    if (showUnitsContext) {
      context.unitScope = ctxUnitScope;
      context.selectedUnitIds = ctxUnitScope === 'selected' && ctxUnitIds.length > 0 ? ctxUnitIds : undefined;
      context.lastReportObserved = lastReportAuto || undefined;
    }
    if (showReportsContext) {
      context.reportType = ctxReportType || undefined;
      context.dateRangeStart = ctxDateRange[0]?.toISOString?.() || undefined;
      context.dateRangeEnd = ctxDateRange[1]?.toISOString?.() || undefined;
      context.errorMessage = ctxErrorMsg || undefined;
    }
    if (showZonesContext) {
      context.affectedZone = ctxZone || undefined;
      context.expectedVsActual = ctxExpectedVsActual || undefined;
    }

    const tempAccess = {
      enabled: true,
      status: 'active' as const,
      modules: module ? [module] : [],
      duration: 0,
      activatedAt: new Date().toISOString(),
    };

    const resolvedSubject = need && need !== 'otro'
      ? (NEED_OPTIONS[module]?.find(o => o.value === need)?.label || need)
      : subject.trim();

    const sessionId = addSession({
      subject: resolvedSubject,
      status: 'open',
      priority,
      category: category as string,
      description: description.trim(),
      profileId: 'user-1',
      profileName: 'Carlos Mendoza',
      accessRules: { allowed: [], restricted: [] },
      createdBy: 'Carlos Mendoza',
      module,
      impactScope: impactScope as string,
      blockedOperation,
      workaround: category === 'Incidencia' ? workaround : undefined,
      priorityInternal,
      tempAccess,
      context: Object.keys(context).length > 0 ? context : undefined,
    });

    message.success('Ticket creado exitosamente');
    navigate(`/soporte/${sessionId}`);
  };

  const stepItems = [{ title: 'Información' }, { title: 'Impacto' }, { title: 'Confirmación' }];

  const renderContextFields = () => {
    if (!hasContextFields) return null;

    return (
      <div style={{ marginBottom: 20 }}>
        {showUnitsContext && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16, gap: 24 }}>
              <div style={{ width: '40%', flexShrink: 0 }}>
                <Text style={{ fontSize: 14, color: '#1a1a1a' }}>Unidades afectadas</Text>
              </div>
              <div style={{ flex: 1, display: 'flex', gap: 12 }}>
                <Select
                  style={{ flex: 1 }}
                  value={ctxUnitScope}
                  onChange={(val) => { setCtxUnitScope(val); if (val === 'all') { setCtxUnitIds([]); } }}
                  options={[
                    { value: 'all', label: 'Todas las unidades' },
                    { value: 'selected', label: 'Unidades seleccionadas' },
                  ]}
                  data-testid="select-context-unit-scope"
                />
                {ctxUnitScope === 'selected' && (
                  <Button
                    style={{ flex: 1, textAlign: 'left', justifyContent: 'space-between', display: 'flex', alignItems: 'center' }}
                    onClick={() => { setUnitTransferKeys([...ctxUnitIds]); setUnitTransferOpen(true); }}
                    data-testid="button-select-units"
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {ctxUnitIds.length === 0 ? 'Seleccionar unidades...' : `${ctxUnitIds.length} unidad${ctxUnitIds.length !== 1 ? 'es' : ''} seleccionada${ctxUnitIds.length !== 1 ? 's' : ''}`}
                    </span>
                  </Button>
                )}
              </div>
            </div>

            <Modal
              title="Seleccionar unidades"
              open={unitTransferOpen}
              onCancel={() => setUnitTransferOpen(false)}
              width={640}
              footer={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontSize: 14, color: '#595959' }}>Unidades seleccionadas: {unitTransferKeys.length}</Text>
                  <Space>
                    <Button onClick={() => setUnitTransferOpen(false)}>Cancelar</Button>
                    <Button type="primary" style={{ background: '#1867FF', borderColor: '#1867FF' }} onClick={() => { setCtxUnitIds([...unitTransferKeys]); setUnitTransferOpen(false); }} data-testid="button-save-units">Guardar</Button>
                  </Space>
                </div>
              }
            >
              <Text style={{ fontSize: 14, color: '#595959', display: 'block', marginBottom: 16 }}>Selecciona las unidades afectadas por este ticket.</Text>
              <Transfer
                dataSource={MOCK_UNITS.map(u => ({ key: u.id, title: u.name }))}
                titles={[`${MOCK_UNITS.length - unitTransferKeys.length} Disponibles`, `${unitTransferKeys.length} Seleccionados`]}
                targetKeys={unitTransferKeys}
                onChange={setUnitTransferKeys}
                render={item => item.title}
                showSearch
                searchPlaceholder="Buscar..."
                listStyle={{ width: '100%', height: 340 }}
                locale={{ itemUnit: '', itemsUnit: '', searchPlaceholder: 'Buscar...' }}
              />
            </Modal>

            {lastReportAuto && (
              <div style={{ marginBottom: 16, padding: '10px 14px', background: '#f6ffed', borderRadius: 8, border: '1px solid #b7eb8f' }}>
                <Text style={{ fontSize: 14, color: '#389e0d' }}>Último reporte observado: <strong>{lastReportAuto}</strong></Text>
              </div>
            )}
          </>
        )}

        {showReportsContext && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16, gap: 24 }}>
              <div style={{ width: '40%', flexShrink: 0 }}>
                <Text style={{ fontSize: 14, color: '#1a1a1a' }}>Tipo de reporte</Text>
              </div>
              <div style={{ flex: 1 }}>
                <Select
                  style={{ width: '100%' }}
                  placeholder="Seleccionar tipo de reporte..."
                  value={ctxReportType || undefined}
                  onChange={setCtxReportType}
                  options={REPORT_TYPES.map(r => ({ value: r, label: r }))}
                  data-testid="select-context-report-type"
                />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16, gap: 24 }}>
              <div style={{ width: '40%', flexShrink: 0 }}>
                <Text style={{ fontSize: 14, color: '#1a1a1a' }}>Rango de fechas</Text>
              </div>
              <div style={{ flex: 1 }}>
                <DatePicker.RangePicker
                  style={{ width: '100%' }}
                  value={ctxDateRange as any}
                  onChange={(vals) => setCtxDateRange(vals as any || [null, null])}
                  data-testid="datepicker-context-range"
                />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16, gap: 24 }}>
              <div style={{ width: '40%', flexShrink: 0 }}>
                <Text style={{ fontSize: 14, color: '#1a1a1a' }}>Mensaje de error (opcional)</Text>
              </div>
              <div style={{ flex: 1 }}>
                <Input
                  placeholder="Copia el mensaje de error si aparece alguno..."
                  value={ctxErrorMsg}
                  onChange={(e) => setCtxErrorMsg(e.target.value)}
                  style={{ fontSize: 14 }}
                  data-testid="input-context-error"
                />
              </div>
            </div>
          </>
        )}

        {showZonesContext && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16, gap: 24 }}>
              <div style={{ width: '40%', flexShrink: 0 }}>
                <Text style={{ fontSize: 14, color: '#1a1a1a' }}>Zona afectada</Text>
              </div>
              <div style={{ flex: 1 }}>
                <Select
                  style={{ width: '100%' }}
                  placeholder="Seleccionar zona..."
                  value={ctxZone || undefined}
                  onChange={setCtxZone}
                  options={MOCK_ZONES.map(z => ({ value: z, label: z }))}
                  data-testid="select-context-zone"
                />
              </div>
            </div>
            <div style={{ display: 'flex', marginBottom: 16, gap: 24 }}>
              <div style={{ width: '40%', flexShrink: 0, paddingTop: 4 }}>
                <Text style={{ fontSize: 14, color: '#1a1a1a' }}>Evento esperado vs. real</Text>
              </div>
              <div style={{ flex: 1 }}>
                <TextArea
                  placeholder="Describe qué esperabas que pasara y qué pasó realmente..."
                  value={ctxExpectedVsActual}
                  onChange={(e) => setCtxExpectedVsActual(e.target.value)}
                  autoSize={{ minRows: 2, maxRows: 4 }}
                  style={{ fontSize: 14 }}
                  data-testid="input-context-expected"
                />
              </div>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#fff' }}>
      <div style={{ background: '#fff', padding: '12px 24px', borderBottom: '1px solid #E4E7EC', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexShrink: 0 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 2 }} onClick={handleCancel} data-testid="button-back">
            <ArrowLeft size={14} color="#1D2939" />
            <Text style={{ margin: 0, fontWeight: 600, fontSize: 16, color: '#1D2939' }}>Nuevo ticket de soporte</Text>
          </div>
        </div>
        <div />
      </div>

      <div style={{ padding: '16px 24px 0', flexShrink: 0 }}>
        <div style={{ maxWidth: 896, margin: '0 auto' }}>
          <Steps current={step - 1} items={stepItems} data-testid="step-indicator" />
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        <div style={{ maxWidth: 896, margin: '0 auto' }}>

          {step === 1 && (
            <div style={{ border: '1px solid #E4E7EC', borderRadius: 16, marginBottom: 24 }}>
              <div style={{ background: '#F9FAFB', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 12, borderRadius: '16px 16px 0 0' }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: '#F2F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bug size={20} color="#667085" />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#1D2939' }}>Información del ticket</div>
                  <div style={{ fontSize: 13, color: '#667085' }}>Describe tu solicitud o problema</div>
                </div>
              </div>
              <div style={{ padding: '16px 24px' }}>

              <div style={{ marginBottom: 24 }}>
                <label style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', marginBottom: 10, display: 'block' }}>
                  <span style={{ color: '#ff4d4f' }}>* </span>Categoría
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {CATEGORY_CARDS.map(cat => {
                    const selected = category === cat.value;
                    return (
                      <div
                        key={cat.value}
                        onClick={() => { setCategory(cat.value); setErrors(prev => ({ ...prev, category: false })); }}
                        style={{
                          padding: '14px 16px',
                          borderRadius: 10,
                          border: selected ? '2px solid #1867FF' : '1px solid #f0f0f0',
                          background: selected ? '#f0f5ff' : '#fff',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 14,
                          transition: 'all 0.2s',
                        }}
                        data-testid={`card-category-${cat.value.toLowerCase()}`}
                      >
                        <div style={{ color: selected ? '#1867FF' : '#595959', flexShrink: 0 }}>
                          {cat.icon}
                        </div>
                        <div>
                          <Text strong style={{ fontSize: 14, display: 'block' }}>{cat.label}</Text>
                          <Text style={{ fontSize: 14, color: '#8c8c8c' }}>{cat.desc}</Text>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {errors.category && <Text style={{ color: '#ff4d4f', fontSize: 14, marginTop: 6, display: 'block' }}>Selecciona una categoría</Text>}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20, gap: 24 }}>
                <div style={{ width: '40%', flexShrink: 0 }}>
                  <Text style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a' }}>
                    <span style={{ color: '#ff4d4f' }}>* </span>Módulo afectado
                  </Text>
                </div>
                <div style={{ flex: 1 }}>
                  <Select
                    style={{ width: '100%' }}
                    placeholder="Seleccionar módulo..."
                    value={module || undefined}
                    onChange={(val) => { setModule(val); setErrors(prev => ({ ...prev, module: false })); }}
                    options={MODULE_OPTIONS}
                    status={errors.module ? 'error' : undefined}
                    data-testid="select-module"
                  />
                </div>
              </div>

              {needOptions.length > 0 && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                    <div style={{ width: '40%', flexShrink: 0 }}>
                      <Text style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a' }}>
                        <span style={{ color: '#ff4d4f' }}>* </span>Asunto
                      </Text>
                    </div>
                    <div style={{ flex: 1 }}>
                      <Select
                        style={{ width: '100%' }}
                        placeholder="Seleccionar asunto..."
                        value={need || undefined}
                        onChange={(val) => { setNeed(val); setErrors(prev => ({ ...prev, subject: false })); if (val !== 'otro') setSubject(''); }}
                        options={needOptions}
                        status={errors.subject ? 'error' : undefined}
                        data-testid="select-need"
                      />
                    </div>
                  </div>
                  {need === 'otro' && (
                    <div style={{ display: 'flex', gap: 24, marginTop: 10 }}>
                      <div style={{ width: '40%', flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <Input
                          placeholder={category ? SUBJECT_PLACEHOLDERS[category as CategoryKey] : 'Describe brevemente tu solicitud'}
                          value={subject}
                          onChange={(e) => { setSubject(e.target.value); setErrors(prev => ({ ...prev, subject: false })); }}
                          maxLength={120}
                          status={errors.subject ? 'error' : undefined}
                          style={{ fontSize: 14 }}
                          data-testid="input-subject"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {needOptions.length === 0 && (
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20, gap: 24 }}>
                  <div style={{ width: '40%', flexShrink: 0 }}>
                    <Text style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a' }}>
                      <span style={{ color: '#ff4d4f' }}>* </span>Asunto
                    </Text>
                  </div>
                  <div style={{ flex: 1 }}>
                    <Input
                      placeholder={category ? SUBJECT_PLACEHOLDERS[category as CategoryKey] : 'Describe brevemente tu solicitud'}
                      value={subject}
                      onChange={(e) => { setSubject(e.target.value); setErrors(prev => ({ ...prev, subject: false })); }}
                      maxLength={120}
                      status={errors.subject ? 'error' : undefined}
                      style={{ fontSize: 14 }}
                      data-testid="input-subject"
                    />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', marginBottom: 20, gap: 24 }}>
                <div style={{ width: '40%', flexShrink: 0, paddingTop: 4 }}>
                  <Text style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', display: 'block' }}>
                    <span style={{ color: '#ff4d4f' }}>* </span>Descripción
                  </Text>
                  <Text style={{ fontSize: 13, color: '#8c8c8c' }}>
                    Se utilizará como primer mensaje para explicar tu consulta.
                  </Text>
                </div>
                <div style={{ flex: 1 }}>
                  <TextArea
                    placeholder="Describe el problema o solicitud de soporte..."
                    value={description}
                    onChange={(e) => { setDescription(e.target.value); setErrors(prev => ({ ...prev, description: false })); }}
                    autoSize={{ minRows: 4, maxRows: 8 }}
                    maxLength={500}
                    status={errors.description ? 'error' : undefined}
                    style={{ fontSize: 14 }}
                    data-testid="input-description"
                  />
                  <div style={{ textAlign: 'right', marginTop: 4 }}>
                    <Text style={{ fontSize: 14, color: '#8c8c8c' }}>{description.length} / 500</Text>
                  </div>
                </div>
              </div>

              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ border: '1px solid #E4E7EC', borderRadius: 16, marginBottom: 24 }}>
              <div style={{ background: '#F9FAFB', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 12, borderRadius: '16px 16px 0 0' }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: '#F2F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Users size={20} color="#667085" />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#1D2939' }}>Contexto e impacto</div>
                  <div style={{ fontSize: 13, color: '#667085' }}>Información adicional y alcance del problema</div>
                </div>
              </div>
              <div style={{ padding: '16px 24px' }}>

              {renderContextFields()}

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20, gap: 24 }}>
                <div style={{ width: '40%', flexShrink: 0 }}>
                  <Text style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a' }}>
                    <span style={{ color: '#ff4d4f' }}>* </span>¿A cuántos usuarios afecta?
                  </Text>
                </div>
                <div style={{ flex: 1 }}>
                  <Select
                    style={{ width: '100%' }}
                    placeholder="Seleccionar..."
                    value={impactScope || undefined}
                    onChange={(val) => { setImpactScope(val); setErrors(prev => ({ ...prev, impactScope: false })); }}
                    options={IMPACT_OPTIONS.map(opt => ({ value: opt.value, label: opt.label }))}
                    data-testid="select-impact-scope"
                  />
                  {errors.impactScope && <Text style={{ color: '#ff4d4f', fontSize: 14, marginTop: 4, display: 'block' }}>Selecciona una opción</Text>}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16, gap: 24 }}>
                <div style={{ width: '40%', flexShrink: 0 }}>
                  <Text style={{ fontSize: 14, color: '#1a1a1a' }}>¿Bloquea la operación?</Text>
                </div>
                <div style={{ flex: 1 }}>
                  <Checkbox
                    checked={blockedOperation}
                    onChange={(e) => setBlockedOperation(e.target.checked)}
                    data-testid="checkbox-blocked"
                  >
                    <span style={{ fontSize: 14 }}>No puedo continuar trabajando</span>
                  </Checkbox>
                </div>
              </div>

              {category === 'Incidencia' && (
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24, gap: 24 }}>
                  <div style={{ width: '40%', flexShrink: 0 }}>
                    <Text style={{ fontSize: 14, color: '#1a1a1a' }}>¿Tienes alternativa temporal?</Text>
                  </div>
                  <div style={{ flex: 1 }}>
                    <Checkbox
                      checked={workaround}
                      onChange={(e) => setWorkaround(e.target.checked)}
                      data-testid="checkbox-workaround"
                    >
                      <span style={{ fontSize: 14 }}>Sí, tengo un workaround</span>
                    </Checkbox>
                  </div>
                </div>
              )}

              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ border: '1px solid #E4E7EC', borderRadius: 16, marginBottom: 24 }} data-wt="support.create.accessInfo">
              <div style={{ background: '#F9FAFB', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 12, borderRadius: '16px 16px 0 0' }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: '#F2F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Shield size={20} color="#667085" />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#1D2939' }}>Acceso para soporte</div>
                  <div style={{ fontSize: 13, color: '#667085' }}>Información sobre el acceso automático</div>
                </div>
              </div>
              <div style={{ padding: '16px 24px' }}>
                <div style={{
                  padding: '16px 18px',
                  background: '#f0f5ff',
                  borderRadius: 10,
                  border: '1px solid #d6e4ff',
                }}>
                  <Text style={{ fontSize: 14, color: '#1a1a1a', lineHeight: '22px' }}>
                    Al enviar este ticket, autorizas a soporte a acceder a la información necesaria para investigar el problema mientras el ticket esté abierto. El acceso se revoca automáticamente al cerrarlo.
                  </Text>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{ background: '#fff', padding: '12px 24px', borderTop: '1px solid #E4E7EC', flexShrink: 0 }}>
        <div style={{ maxWidth: 896, margin: '0 auto', display: 'flex', justifyContent: 'space-between' }}>
          <Button
            disabled={step === 1}
            onClick={() => setStep(step - 1)}
            data-testid="button-previous"
          >
            Anterior
          </Button>
          <Space size={12}>
            <Button
              onClick={handleCancel}
              data-testid="button-cancel"
            >
              Cancelar
            </Button>
            <Button
              type="primary"
              onClick={() => {
                if (step === 1) {
                  const newErrors: Record<string, boolean> = {};
                  if (!category) newErrors.category = true;
                  if (!module) newErrors.module = true;
                  const hasNeedOptions = NEED_OPTIONS[module]?.length > 0;
                  if (hasNeedOptions && !need) newErrors.subject = true;
                  if ((!hasNeedOptions && !subject.trim()) || (need === 'otro' && !subject.trim())) newErrors.subject = true;
                  if (!description.trim()) newErrors.description = true;
                  if (Object.keys(newErrors).length > 0) {
                    setErrors(newErrors);
                    return;
                  }
                  setStep(2);
                } else if (step === 2) {
                  if (!impactScope) {
                    setErrors({ impactScope: true });
                    return;
                  }
                  setStep(3);
                } else {
                  handleCreate();
                }
              }}
              style={{ background: '#1867FF', borderColor: '#1867FF' }}
              data-testid="button-next"
            >
              {step === 3 ? 'Enviar ticket' : 'Siguiente'}
            </Button>
          </Space>
        </div>
      </div>
    </div>
  );
};

export default NewTicket;
