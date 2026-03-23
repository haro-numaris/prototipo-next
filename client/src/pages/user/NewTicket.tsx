import React, { useState } from 'react';
import { Typography, Button, Select, Input, Space, Switch, Modal, message } from 'antd';
import { ArrowLeft, Bug, HelpCircle, CheckSquare, User, Users, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSupportSessionsStore, TicketPriority } from '../../lib/supportSessionsStore';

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
  { value: 'configuracion', label: 'Configuración' },
  { value: 'general', label: 'General' },
];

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

  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const step1Valid = !!category && !!module && !!subject.trim() && !!description.trim();
  const step2Valid = !!impactScope;

  const hasPartialData = !!category || !!module || !!subject || !!description;

  const handleCancel = () => {
    if (hasPartialData) {
      Modal.confirm({
        title: '¿Seguro que deseas salir?',
        content: 'Los datos no guardados se perderán.',
        okText: 'Sí, salir',
        cancelText: 'Cancelar',
        onOk: () => navigate('/usuarios/soporte'),
      });
    } else {
      navigate('/usuarios/soporte');
    }
  };

  const handleCreate = () => {
    if (!step2Valid) {
      setErrors({ impactScope: true });
      return;
    }

    const { priority, priorityInternal } = calculatePriority(
      category as CategoryKey,
      impactScope as ImpactScope,
      blockedOperation,
      workaround
    );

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
    });

    message.success('Ticket creado exitosamente');
    navigate(`/usuarios/soporte/${sessionId}`);
  };

  const renderStepIndicator = () => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{
          width: 28, height: 28, borderRadius: '50%',
          background: '#1867FF', color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, fontWeight: 600,
        }}>1</div>
        <Text style={{ fontSize: 14, fontWeight: step === 1 ? 600 : 400, color: '#1a1a1a' }}>Información</Text>
      </div>
      <div style={{ width: 40, height: 2, background: step >= 2 ? '#1867FF' : '#d9d9d9', margin: '0 8px' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{
          width: 28, height: 28, borderRadius: '50%',
          background: step >= 2 ? '#1867FF' : '#d9d9d9',
          color: step >= 2 ? '#fff' : '#8c8c8c',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, fontWeight: 600,
        }}>2</div>
        <Text style={{ fontSize: 14, fontWeight: step === 2 ? 600 : 400, color: step >= 2 ? '#1a1a1a' : '#8c8c8c' }}>Impacto</Text>
      </div>
    </div>
  );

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
            style={{ padding: '4px 8px', display: 'flex', alignItems: 'center' }}
            data-testid="button-back"
          >
            <ArrowLeft size={18} color="#595959" />
          </Button>
          <div>
            <Text style={{ fontSize: 18, fontWeight: 600, color: '#1a1a1a', display: 'block' }}>
              Nuevo ticket de soporte
            </Text>
            <Text style={{ fontSize: 14, color: '#595959' }}>
              Abre un ticket para comunicarte con soporte y dar seguimiento al caso.
            </Text>
          </div>
        </div>
        <Space size={16}>
          <Button onClick={handleCancel} data-testid="button-cancel">Cancelar</Button>
          {step === 2 && (
            <Button
              type="primary"
              onClick={handleCreate}
              style={{ background: '#2f54eb', borderColor: '#2f54eb' }}
              data-testid="button-create-ticket"
            >
              Enviar ticket
            </Button>
          )}
        </Space>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          {renderStepIndicator()}

          {step === 1 && (
            <div style={{
              background: '#fff',
              border: '1px solid #f0f0f0',
              borderRadius: 10,
              padding: 24,
            }}>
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
                          padding: '16px 12px',
                          borderRadius: 10,
                          border: selected ? '2px solid #1867FF' : '1px solid #f0f0f0',
                          background: selected ? '#f0f5ff' : '#fff',
                          cursor: 'pointer',
                          textAlign: 'center',
                          transition: 'all 0.2s',
                        }}
                        data-testid={`card-category-${cat.value.toLowerCase()}`}
                      >
                        <div style={{ marginBottom: 8, color: selected ? '#1867FF' : '#595959' }}>
                          {cat.icon}
                        </div>
                        <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 4 }}>{cat.label}</Text>
                        <Text style={{ fontSize: 14, color: '#8c8c8c' }}>{cat.desc}</Text>
                      </div>
                    );
                  })}
                </div>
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

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  type="primary"
                  disabled={!step1Valid}
                  onClick={() => setStep(2)}
                  style={{ background: step1Valid ? '#2f54eb' : undefined, borderColor: step1Valid ? '#2f54eb' : undefined }}
                  data-testid="button-continue"
                >
                  Continuar
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{
              background: '#fff',
              border: '1px solid #f0f0f0',
              borderRadius: 10,
              padding: 24,
            }}>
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

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Button onClick={() => setStep(1)} data-testid="button-back-step">
                  Atrás
                </Button>
                <Button
                  type="primary"
                  onClick={handleCreate}
                  style={{ background: '#2f54eb', borderColor: '#2f54eb' }}
                  data-testid="button-submit-ticket"
                >
                  Enviar ticket
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewTicket;
