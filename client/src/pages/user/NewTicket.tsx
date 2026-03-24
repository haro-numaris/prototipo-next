import React, { useState, useMemo } from 'react';
import { Typography, Button, Select, Input, Space, Switch, Modal, message, Checkbox, DatePicker } from 'antd';
import { ArrowLeft, Bug, HelpCircle, CheckSquare, User, Users, Building2, Shield, Clock, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSupportSessionsStore, TicketPriority, FLEET_NAMES, MOCK_UNITS, REPORT_TYPES, MOCK_ZONES } from '../../lib/supportSessionsStore';

const { Text } = Typography;
const { TextArea } = Input;

type CategoryKey = 'Incidencia' | 'Soporte' | 'Tarea';
type ImpactScope = 'solo_yo' | 'varios' | 'todos';

const CATEGORY_CARDS: { value: CategoryKey; label: string; icon: React.ReactNode; desc: string }[] = [
  { value: 'Incidencia', label: 'Incidencia', icon: <Bug size={28} />, desc: 'Algo no funciona como debería' },
  { value: 'Soporte', label: 'Soporte', icon: <HelpCircle size={28} />, desc: 'Necesito ayuda o tengo una pregunta' },
  { value: 'Tarea', label: 'Tarea', icon: <CheckSquare size={28} />, desc: 'Solicitar un cambio o configuración' },
];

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
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  const [impactScope, setImpactScope] = useState<ImpactScope | ''>('');
  const [blockedOperation, setBlockedOperation] = useState(false);
  const [workaround, setWorkaround] = useState(false);

  const [ctxFleet, setCtxFleet] = useState<string>('');
  const [ctxUnitIds, setCtxUnitIds] = useState<string[]>([]);
  const [ctxReportType, setCtxReportType] = useState('');
  const [ctxDateRange, setCtxDateRange] = useState<[any, any]>([null, null]);
  const [ctxErrorMsg, setCtxErrorMsg] = useState('');
  const [ctxZone, setCtxZone] = useState('');
  const [ctxExpectedVsActual, setCtxExpectedVsActual] = useState('');

  const [tempAccessEnabled, setTempAccessEnabled] = useState(false);
  const [tempAccessModules, setTempAccessModules] = useState<string[]>([]);
  const [tempAccessNote, setTempAccessNote] = useState('');

  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const step1Valid = !!category && !!module && !!subject.trim() && !!description.trim();
  const step2Valid = !!impactScope;

  const hasPartialData = !!category || !!module || !!subject || !!description;

  const showUnitsContext = MODULES_WITH_UNITS.includes(module);
  const showReportsContext = MODULES_WITH_REPORTS.includes(module);
  const showZonesContext = MODULES_WITH_ZONES.includes(module);
  const hasContextFields = showUnitsContext || showReportsContext || showZonesContext;

  const fleetUnits = useMemo(() => {
    if (!ctxFleet) return MOCK_UNITS;
    return MOCK_UNITS.filter(u => u.fleetName === ctxFleet);
  }, [ctxFleet]);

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

  React.useEffect(() => {
    if (module) {
      setTempAccessModules([module]);
    }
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
      context.fleetName = ctxFleet || undefined;
      context.selectedUnitIds = ctxUnitIds.length > 0 ? ctxUnitIds : undefined;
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

    const tempAccess = tempAccessEnabled ? {
      enabled: true,
      status: 'pending' as const,
      modules: tempAccessModules,
      duration: 4,
      note: tempAccessNote || undefined,
    } : undefined;

    const sessionId = addSession({
      subject: subject.trim(),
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

  const stepLabels = ['Información', 'Impacto', 'Confirmación'];

  const renderStepIndicator = () => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px 0 0' }}>
      {stepLabels.map((label, idx) => {
        const stepNum = idx + 1;
        const isActive = step >= stepNum;
        return (
          <React.Fragment key={label}>
            {idx > 0 && (
              <div style={{ flex: 1, height: 2, background: isActive ? '#1867FF' : '#e8e8e8', margin: '0 12px' }} />
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: isActive ? '#1867FF' : 'transparent',
                border: isActive ? 'none' : '2px solid #d9d9d9',
                color: isActive ? '#fff' : '#8c8c8c',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 600,
              }}>{stepNum}</div>
              <Text style={{ fontSize: 14, fontWeight: step === stepNum ? 600 : 400, color: isActive ? '#1a1a1a' : '#8c8c8c' }}>{label}</Text>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );

  const renderContextFields = () => {
    if (!hasContextFields) return null;

    return (
      <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 20, marginTop: 20 }}>
        <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 16 }}>Contexto / Impacto</Text>

        {showUnitsContext && (
          <>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 14, color: '#595959', marginBottom: 6, display: 'block' }}>Flota / Grupo (opcional)</label>
              <Select
                style={{ width: '100%' }}
                placeholder="Seleccionar flota..."
                value={ctxFleet || undefined}
                onChange={(val) => { setCtxFleet(val); setCtxUnitIds([]); }}
                allowClear
                options={FLEET_NAMES.map(f => ({ value: f, label: f }))}
                data-testid="select-context-fleet"
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 14, color: '#595959', marginBottom: 6, display: 'block' }}>Unidades afectadas (opcional)</label>
              <Select
                mode="multiple"
                style={{ width: '100%' }}
                placeholder="Buscar y seleccionar unidades..."
                value={ctxUnitIds}
                onChange={setCtxUnitIds}
                showSearch
                optionFilterProp="label"
                maxTagCount={3}
                options={fleetUnits.map(u => ({ value: u.id, label: u.name }))}
                data-testid="select-context-units"
                data-wt="support.create.unitsSelector"
              />
            </div>
            {lastReportAuto && (
              <div style={{ marginBottom: 16, padding: '10px 14px', background: '#f6ffed', borderRadius: 8, border: '1px solid #b7eb8f' }}>
                <Text style={{ fontSize: 14, color: '#389e0d' }}>Último reporte observado: <strong>{lastReportAuto}</strong></Text>
              </div>
            )}
          </>
        )}

        {showReportsContext && (
          <>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 14, color: '#595959', marginBottom: 6, display: 'block' }}>Tipo de reporte</label>
              <Select
                style={{ width: '100%' }}
                placeholder="Seleccionar tipo de reporte..."
                value={ctxReportType || undefined}
                onChange={setCtxReportType}
                options={REPORT_TYPES.map(r => ({ value: r, label: r }))}
                data-testid="select-context-report-type"
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 14, color: '#595959', marginBottom: 6, display: 'block' }}>Rango de fechas</label>
              <DatePicker.RangePicker
                style={{ width: '100%' }}
                value={ctxDateRange as any}
                onChange={(vals) => setCtxDateRange(vals as any || [null, null])}
                data-testid="datepicker-context-range"
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 14, color: '#595959', marginBottom: 6, display: 'block' }}>Mensaje de error (opcional)</label>
              <Input
                placeholder="Copia el mensaje de error si aparece alguno..."
                value={ctxErrorMsg}
                onChange={(e) => setCtxErrorMsg(e.target.value)}
                style={{ fontSize: 14 }}
                data-testid="input-context-error"
              />
            </div>
          </>
        )}

        {showZonesContext && (
          <>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 14, color: '#595959', marginBottom: 6, display: 'block' }}>Zona afectada</label>
              <Select
                style={{ width: '100%' }}
                placeholder="Seleccionar zona..."
                value={ctxZone || undefined}
                onChange={setCtxZone}
                options={MOCK_ZONES.map(z => ({ value: z, label: z }))}
                data-testid="select-context-zone"
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 14, color: '#595959', marginBottom: 6, display: 'block' }}>Evento esperado vs. real</label>
              <TextArea
                placeholder="Describe qué esperabas que pasara y qué pasó realmente..."
                value={ctxExpectedVsActual}
                onChange={(e) => setCtxExpectedVsActual(e.target.value)}
                autoSize={{ minRows: 2, maxRows: 4 }}
                style={{ fontSize: 14 }}
                data-testid="input-context-expected"
              />
            </div>
          </>
        )}
      </div>
    );
  };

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
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button
            type="text"
            onClick={handleCancel}
            style={{
              width: 36, height: 36, padding: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid #f0f0f0', borderRadius: 8,
            }}
            data-testid="button-back"
          >
            <ArrowLeft size={18} color="#595959" />
          </Button>
          <div>
            <Text style={{ fontSize: 16, fontWeight: 600, color: '#1a1a1a', display: 'block' }}>
              Nuevo ticket de soporte
            </Text>
            <Text style={{ fontSize: 14, color: '#8c8c8c' }}>
              Soporte
            </Text>
          </div>
        </div>
        <div />
      </div>

      <div style={{ maxWidth: 760, width: '100%', margin: '0 auto', padding: '0 24px' }}>
        {renderStepIndicator()}
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '24px 24px 0', background: '#fafafa' }}>
        <div style={{ maxWidth: 760, margin: '0 auto' }}>

          {step === 1 && (
            <div style={{
              background: '#fff',
              border: '1px solid #f0f0f0',
              borderRadius: 12,
              padding: '24px 28px',
              marginBottom: 20,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bug size={18} color="#595959" />
                </div>
                <div>
                  <Text strong style={{ fontSize: 15, display: 'block', color: '#1a1a1a' }}>Información del ticket</Text>
                  <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Describe tu solicitud o problema</Text>
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', marginBottom: 10, display: 'block' }}>
                  <span style={{ color: '#ff4d4f' }}>* </span>Categoría
                </label>
                <div style={{ display: 'flex', gap: 12 }}>
                  {CATEGORY_CARDS.map(cat => {
                    const selected = category === cat.value;
                    return (
                      <div
                        key={cat.value}
                        onClick={() => { setCategory(cat.value); setErrors(prev => ({ ...prev, category: false })); }}
                        style={{
                          flex: 1,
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

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', marginBottom: 6, display: 'block' }}>
                  <span style={{ color: '#ff4d4f' }}>* </span>Módulo afectado
                </label>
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

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', marginBottom: 6, display: 'block' }}>
                  <span style={{ color: '#ff4d4f' }}>* </span>Asunto
                </label>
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

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', marginBottom: 6, display: 'block' }}>
                  <span style={{ color: '#ff4d4f' }}>* </span>Descripción
                </label>
                <Text style={{ fontSize: 13, color: '#8c8c8c', display: 'block', marginBottom: 6 }}>
                  La descripción se utilizará como primer mensaje para explicar tu consulta.
                </Text>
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

              {renderContextFields()}
            </div>
          )}

          {step === 2 && (
            <div style={{
              background: '#fff',
              border: '1px solid #f0f0f0',
              borderRadius: 12,
              padding: '24px 28px',
              marginBottom: 20,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Users size={18} color="#595959" />
                </div>
                <div>
                  <Text strong style={{ fontSize: 15, display: 'block', color: '#1a1a1a' }}>Alcance del impacto</Text>
                  <Text style={{ fontSize: 14, color: '#8c8c8c' }}>¿A quiénes y cómo afecta este problema?</Text>
                </div>
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', marginBottom: 10, display: 'block' }}>
                  <span style={{ color: '#ff4d4f' }}>* </span>¿A cuántos usuarios afecta?
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {IMPACT_OPTIONS.map(opt => {
                    const selected = impactScope === opt.value;
                    return (
                      <div
                        key={opt.value}
                        onClick={() => { setImpactScope(opt.value); setErrors(prev => ({ ...prev, impactScope: false })); }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 14,
                          padding: '14px 16px',
                          borderRadius: 10,
                          border: selected ? '2px solid #1867FF' : '1px solid #f0f0f0',
                          background: selected ? '#f0f5ff' : '#fff',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                        data-testid={`card-impact-${opt.value}`}
                      >
                        <div style={{ color: opt.iconColor, flexShrink: 0 }}>{opt.icon}</div>
                        <div>
                          <Text strong style={{ fontSize: 14, display: 'block' }}>{opt.label}</Text>
                          <Text style={{ fontSize: 14, color: '#8c8c8c' }}>{opt.desc}</Text>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {errors.impactScope && <Text style={{ color: '#ff4d4f', fontSize: 14, marginTop: 4, display: 'block' }}>Selecciona una opción</Text>}
              </div>

              <div style={{
                padding: '14px 16px',
                background: '#fafafa',
                borderRadius: 10,
                border: '1px solid #f0f0f0',
                marginBottom: 16,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <div>
                  <Text strong style={{ fontSize: 14, display: 'block' }}>¿Bloquea la operación?</Text>
                  <Text style={{ fontSize: 14, color: '#8c8c8c' }}>
                    {blockedOperation ? 'Sí, no puedo continuar trabajando' : 'No, puedo seguir con limitaciones'}
                  </Text>
                </div>
                <Switch
                  checked={blockedOperation}
                  onChange={setBlockedOperation}
                  data-testid="switch-blocked"
                />
              </div>

              {category === 'Incidencia' && (
                <div style={{
                  padding: '14px 16px',
                  background: '#fafafa',
                  borderRadius: 10,
                  border: '1px solid #f0f0f0',
                  marginBottom: 24,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <div>
                    <Text strong style={{ fontSize: 14, display: 'block' }}>¿Tienes una alternativa temporal?</Text>
                    <Text style={{ fontSize: 14, color: '#8c8c8c' }}>
                      {workaround ? 'Sí, tengo un workaround' : 'No, no tengo alternativa'}
                    </Text>
                  </div>
                  <Switch
                    checked={workaround}
                    onChange={setWorkaround}
                    data-testid="switch-workaround"
                  />
                </div>
              )}

            </div>
          )}

          {step === 3 && (
            <div style={{
              background: '#fff',
              border: '1px solid #f0f0f0',
              borderRadius: 12,
              padding: '24px 28px',
              marginBottom: 20,
            }} data-wt="support.create.tempAccessConsent">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Shield size={18} color="#595959" />
                </div>
                <div>
                  <Text strong style={{ fontSize: 15, display: 'block', color: '#1a1a1a' }}>Acceso temporal a datos</Text>
                  <Text style={{ fontSize: 14, color: '#8c8c8c' }}>Permite a soporte acceder temporalmente a datos de tu organización</Text>
                </div>
              </div>

              <div style={{
                padding: '16px 18px',
                background: '#f0f5ff',
                borderRadius: 10,
                border: '1px solid #d6e4ff',
                marginBottom: 20,
              }}>
                <Text style={{ fontSize: 14, color: '#1a1a1a', lineHeight: '22px' }}>
                  Para diagnosticar más rápido, puedes permitir que soporte tenga acceso temporal a los datos de tu organización. El acceso:
                </Text>
                <ul style={{ margin: '10px 0 0', paddingLeft: 20 }}>
                  <li style={{ fontSize: 14, color: '#595959', marginBottom: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={14} color="#1867FF" /> Es temporal (ej. 4 horas)
                    </div>
                  </li>
                  <li style={{ fontSize: 14, color: '#595959', marginBottom: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Eye size={14} color="#1867FF" /> Se limita a módulos necesarios (solo lectura)
                    </div>
                  </li>
                  <li style={{ fontSize: 14, color: '#595959', marginBottom: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Shield size={14} color="#1867FF" /> Queda auditado
                    </div>
                  </li>
                  <li style={{ fontSize: 14, color: '#595959' }}>
                    Puedes revocarlo cuando quieras
                  </li>
                </ul>
              </div>

              <div style={{
                padding: '14px 16px',
                background: tempAccessEnabled ? '#f6ffed' : '#fafafa',
                borderRadius: 10,
                border: tempAccessEnabled ? '1px solid #b7eb8f' : '1px solid #f0f0f0',
                marginBottom: 20,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'all 0.2s',
              }}>
                <div>
                  <Text strong style={{ fontSize: 14, display: 'block' }}>Permitir acceso temporal para este ticket</Text>
                  <Text style={{ fontSize: 14, color: '#8c8c8c' }}>
                    {tempAccessEnabled ? 'Soporte podrá acceder a datos de tu organización temporalmente' : 'Sin acceso temporal — soporte se limitará a lo que compartas por chat'}
                  </Text>
                </div>
                <Switch
                  checked={tempAccessEnabled}
                  onChange={setTempAccessEnabled}
                  data-testid="switch-temp-access"
                />
              </div>

              {tempAccessEnabled && (
                <div style={{
                  padding: '16px 18px',
                  background: '#fff',
                  borderRadius: 10,
                  border: '1px solid #f0f0f0',
                  marginBottom: 20,
                }}>
                  <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 12 }}>Opciones de acceso</Text>

                  <div style={{ marginBottom: 16 }}>
                    <label style={{ fontSize: 14, color: '#595959', marginBottom: 8, display: 'block' }}>Módulos permitidos (solo lectura)</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {MODULE_OPTIONS.filter(m => m.value !== 'general').map(m => (
                        <Checkbox
                          key={m.value}
                          checked={tempAccessModules.includes(m.value)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setTempAccessModules(prev => [...prev, m.value]);
                            } else {
                              setTempAccessModules(prev => prev.filter(v => v !== m.value));
                            }
                          }}
                          data-testid={`checkbox-module-${m.value}`}
                        >
                          <span style={{ fontSize: 14 }}>{m.label}</span>
                        </Checkbox>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <label style={{ fontSize: 14, color: '#595959', marginBottom: 6, display: 'block' }}>Duración</label>
                    <div style={{
                      padding: '8px 14px',
                      background: '#fafafa',
                      borderRadius: 8,
                      border: '1px solid #f0f0f0',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    }}>
                      <Clock size={14} color="#8c8c8c" />
                      <Text style={{ fontSize: 14, color: '#595959' }}>4 horas</Text>
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: 14, color: '#595959', marginBottom: 6, display: 'block' }}>Nota opcional</label>
                    <Input
                      placeholder="Ej: Permito acceso solo para revisar la flota norte..."
                      value={tempAccessNote}
                      onChange={(e) => setTempAccessNote(e.target.value)}
                      style={{ fontSize: 14 }}
                      data-testid="input-temp-access-note"
                    />
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>

      <div style={{
        padding: '14px 24px',
        background: '#fff',
        borderTop: '1px solid #f0f0f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <Button
          disabled={step === 1}
          onClick={() => setStep(step - 1)}
          style={{ borderRadius: 8 }}
          data-testid="button-previous"
        >
          Anterior
        </Button>
        <Space size={12}>
          <Button
            onClick={handleCancel}
            style={{ borderRadius: 8 }}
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
                if (!subject.trim()) newErrors.subject = true;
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
            style={{ background: '#1867FF', borderColor: '#1867FF', borderRadius: 8 }}
            data-testid="button-next"
          >
            {step === 3 ? 'Enviar ticket' : 'Siguiente'}
          </Button>
        </Space>
      </div>
    </div>
  );
};

export default NewTicket;
