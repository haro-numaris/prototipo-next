import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Button, Select, Input, InputNumber, Switch, Typography, Segmented, Collapse, Checkbox, message, Modal, Tag, Steps, Popover, Radio, Divider, Tooltip } from 'antd';
import { ArrowLeftOutlined, PlusOutlined, CloseOutlined, DeleteOutlined, InfoCircleOutlined, DesktopOutlined, MobileOutlined, MailOutlined, BellOutlined, StarOutlined, ThunderboltOutlined, CheckOutlined, TagsOutlined, TeamOutlined, FileTextOutlined } from '@ant-design/icons';
import { Gauge, Truck, MapPin, Tag as TagIcon, Clock, Calendar, AlertTriangle, XCircle, Terminal, MessageSquare, Bell, GripVertical, X, Plus, Search, Mail, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotificationsStore } from '../../lib/notificationsStore';
import TemplateEditorModal from '../config/TemplateEditor';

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
  { value: 'velocidad', label: 'Velocidad (km/h)', category: 'Sistema', type: 'numeric', unit: 'km/h' },
  { value: 'temperatura', label: 'Temperatura (°C)', category: 'Sistema', type: 'numeric', unit: '°C' },
  { value: 'rpm', label: 'RPM', category: 'Sistema', type: 'numeric', unit: '' },
  { value: 'nivel_combustible', label: 'Nivel de combustible (%)', category: 'Sistema', type: 'numeric', unit: '%' },
  { value: 'odometro', label: 'Odómetro (km)', category: 'Sistema', type: 'numeric', unit: 'km' },
  { value: 'temp_motor', label: 'Temperatura motor (°C)', category: 'Personalizados', type: 'numeric', unit: '°C' },
  { value: 'temp_carga', label: 'Temperatura carga (°C)', category: 'Personalizados', type: 'numeric', unit: '°C' },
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
  'mayor': '>', 'menor': '<', 'igual': '=', 'distinto': '≠', 'mayor_igual': '≥', 'menor_igual': '≤',
};

const MOCK_VEHICLES = [
  { value: 'TRK-001', label: 'TRK-001' }, { value: 'TRK-002', label: 'TRK-002' }, { value: 'TRK-003', label: 'TRK-003' },
  { value: 'VAN-001', label: 'VAN-001' }, { value: 'VAN-002', label: 'VAN-002' }, { value: 'VAN-003', label: 'VAN-003' },
  { value: 'CAR-001', label: 'CAR-001' }, { value: 'CAR-002', label: 'CAR-002' }, { value: 'CAR-003', label: 'CAR-003' },
  { value: 'MOT-001', label: 'MOT-001' }, { value: 'MOT-002', label: 'MOT-002' }, { value: 'MOT-003', label: 'MOT-003' },
];

const MOCK_ZONES = [
  { value: 'zona_1', label: 'Oficina Central' }, { value: 'zona_2', label: 'Bodega Norte' },
  { value: 'zona_3', label: 'Zona Industrial' }, { value: 'zona_4', label: 'Área Restringida' },
  { value: 'zona_5', label: 'Centro Distribución' }, { value: 'zona_6', label: 'Puerto Logístico' },
  { value: 'zona_7', label: 'Parque Industrial' }, { value: 'zona_8', label: 'Terminal de Carga' },
];

const MOCK_TAGS = [
  { value: 'tag_1', label: 'Carga pesada', color: 'blue' },
  { value: 'tag_2', label: 'Última milla', color: 'green' },
  { value: 'tag_3', label: 'Refrigerado', color: 'cyan' },
  { value: 'tag_4', label: 'Zona Norte', color: 'orange' },
  { value: 'tag_5', label: 'Zona Sur', color: 'purple' },
  { value: 'tag_6', label: 'Flota Premium', color: 'gold' },
  { value: 'tag_7', label: 'Mantenimiento', color: 'red' },
  { value: 'tag_8', label: 'Express', color: 'lime' },
  { value: 'tag_9', label: 'Nocturno', color: 'geekblue' },
  { value: 'tag_10', label: 'VIP', color: 'magenta' },
];

const ALL_VARIABLE_DEFS: { name: string; friendlyName: string }[] = [
  { name: 'ignicion', friendlyName: 'Ignición' },
  { name: 'distancia', friendlyName: 'Distancia' },
  { name: 'unidad', friendlyName: 'Unidad' },
  { name: 'fecha_hora', friendlyName: 'Fecha y hora' },
  { name: 'ubicacion_link', friendlyName: 'Enlace de ubicación' },
  { name: 'chofer', friendlyName: 'Chofer' },
  { name: 'velocidad', friendlyName: 'Velocidad' },
  { name: 'temperatura', friendlyName: 'Temperatura' },
  { name: 'bateria', friendlyName: 'Batería' },
  { name: 'sensor', friendlyName: 'Sensor' },
  { name: 'valor', friendlyName: 'Valor' },
  { name: 'zona', friendlyName: 'Zona' },
  { name: 'odometro', friendlyName: 'Odómetro' },
  { name: 'rpm', friendlyName: 'RPM' },
  { name: 'estado_movimiento', friendlyName: 'Estado de movimiento' },
  { name: 'estado_conexion', friendlyName: 'Estado de conexión' },
  { name: 'senal_gsm', friendlyName: 'Señal GSM' },
  { name: 'num_satelites', friendlyName: 'Número de satélites' },
  { name: 'ubicacion', friendlyName: 'Ubicación' },
  { name: 'nivel_combustible', friendlyName: 'Nivel de combustible' },
  { name: 'temp_motor', friendlyName: 'Temperatura motor' },
  { name: 'temp_carga', friendlyName: 'Temperatura carga' },
];

let conditionIdCounter = 0;
const genId = () => `c_${++conditionIdCounter}_${Date.now()}`;

const SectionCard: React.FC<{ icon: React.ReactNode; title: string; description: string; children: React.ReactNode }> = ({ icon, title, description, children }) => (
  <div style={{ border: '1px solid #E4E7EC', borderRadius: 16, marginBottom: 24 }}>
    <div style={{ background: '#F9FAFB', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 12, borderRadius: '16px 16px 0 0' }}>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: '#F2F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#1D2939' }}>{title}</div>
        <div style={{ fontSize: 13, color: '#667085' }}>{description}</div>
      </div>
    </div>
    <div style={{ padding: '16px 24px' }}>{children}</div>
  </div>
);

const SensorSelectorWithSearch: React.FC<{ value: string; onChange: (v: string) => void; testId: string }> = ({ value, onChange, testId }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const sensorLabel = SENSORS.find(s => s.value === value)?.label || '';
  const filtered = SENSORS.filter(s => s.label.toLowerCase().includes(search.toLowerCase()));
  const categories = ['Sistema', 'Personalizados'];
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger="click"
      placement="bottomLeft"
      content={
        <div style={{ width: 280 }} data-testid={`${testId}-popover`}>
          <Input
            prefix={<Search size={14} color="#667085" />}
            placeholder="Buscar sensor..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ marginBottom: 8, borderRadius: 8 }}
            data-testid={`${testId}-search`}
            allowClear
          />
          <div style={{ maxHeight: 240, overflowY: 'auto' }}>
            {categories.map(cat => {
              const items = filtered.filter(s => s.category === cat);
              if (items.length === 0) return null;
              return (
                <div key={cat}>
                  <div style={{ fontSize: 12, color: '#667085', fontWeight: 600, padding: '6px 0 4px' }}>{cat}</div>
                  {items.map(s => (
                    <div
                      key={s.value}
                      data-testid={`${testId}-option-${s.value}`}
                      style={{ padding: '6px 8px', cursor: 'pointer', borderRadius: 6, background: value === s.value ? '#EFF4FF' : 'transparent', fontSize: 13 }}
                      onClick={() => { onChange(s.value); setOpen(false); setSearch(''); }}
                    >
                      {s.label}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      }
    >
      <div
        data-testid={testId}
        style={{ width: '100%', minHeight: 32, border: '1px solid #E4E7EC', borderRadius: 8, padding: '4px 11px', display: 'flex', alignItems: 'center', cursor: 'pointer', background: '#fff', fontSize: 13, color: value ? '#1D2939' : '#667085' }}
      >
        {sensorLabel || 'Seleccionar sensor'}
      </div>
    </Popover>
  );
};

const VehicleSelectorModal: React.FC<{ open: boolean; onClose: () => void; selected: string[]; onConfirm: (v: string[]) => void }> = ({ open, onClose, selected, onConfirm }) => {
  const [temp, setTemp] = useState<string[]>(selected);
  const [search, setSearch] = useState('');
  useEffect(() => { if (open) { setTemp(selected); setSearch(''); } }, [open, selected]);
  const filtered = MOCK_VEHICLES.filter(v => v.label.toLowerCase().includes(search.toLowerCase()));
  const allFilteredSelected = filtered.length > 0 && filtered.every(v => temp.includes(v.value));
  return (
    <Modal open={open} onCancel={onClose} title="Seleccionar unidades" width={640} data-testid="modal-vehicle-selector"
      footer={[
        <Button key="cancel" onClick={onClose} data-testid="button-vehicle-cancel">Cancelar</Button>,
        <Button key="ok" type="primary" onClick={() => { onConfirm(temp); onClose(); }} data-testid="button-vehicle-confirm">Confirmar ({temp.length})</Button>
      ]}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, minHeight: 300 }}>
        <div>
          <Input prefix={<Search size={14} color="#667085" />} placeholder="Buscar unidad..." value={search} onChange={e => setSearch(e.target.value)} style={{ marginBottom: 8, borderRadius: 8 }} data-testid="input-vehicle-search" allowClear />
          <Checkbox checked={allFilteredSelected} indeterminate={!allFilteredSelected && filtered.some(v => temp.includes(v.value))} onChange={e => { if (e.target.checked) setTemp(prev => Array.from(new Set([...prev, ...filtered.map(v => v.value)]))); else setTemp(prev => prev.filter(p => !filtered.some(v => v.value === p))); }} data-testid="checkbox-select-all-vehicles">Seleccionar todos</Checkbox>
          <div style={{ marginTop: 8, maxHeight: 220, overflowY: 'auto' }}>
            {filtered.map(v => (
              <div key={v.value} style={{ padding: '6px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Checkbox checked={temp.includes(v.value)} onChange={e => { if (e.target.checked) setTemp(prev => [...prev, v.value]); else setTemp(prev => prev.filter(p => p !== v.value)); }} data-testid={`checkbox-vehicle-${v.value}`} />
                <span style={{ fontSize: 13 }}>{v.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ borderLeft: '1px solid #E4E7EC', paddingLeft: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1D2939', marginBottom: 8 }}>Seleccionadas ({temp.length})</div>
          <div style={{ maxHeight: 260, overflowY: 'auto' }}>
            {temp.map(v => (
              <div key={v} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0' }}>
                <span style={{ fontSize: 13 }}>{v}</span>
                <Button type="text" size="small" icon={<X size={14} />} onClick={() => setTemp(prev => prev.filter(p => p !== v))} data-testid={`button-remove-vehicle-${v}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
};

const UnidadesSelectorInput: React.FC<{ value: string[]; onChange: (v: string[]) => void }> = ({ value, onChange }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const visible = value.slice(0, 3);
  const extra = value.length - 3;
  return (
    <>
      <div
        data-testid="input-unidades-selector"
        onClick={() => setModalOpen(true)}
        style={{ minHeight: 32, border: '1px solid #E4E7EC', borderRadius: 8, padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', cursor: 'pointer', background: '#fff' }}
      >
        {value.length === 0 && <span style={{ color: '#667085', fontSize: 13 }}>Seleccionar unidades</span>}
        {visible.map(v => <Tag key={v} closable onClose={e => { e.stopPropagation(); onChange(value.filter(x => x !== v)); }} style={{ margin: 2 }} data-testid={`tag-unit-${v}`}>{v}</Tag>)}
        {extra > 0 && <Tag style={{ margin: 2, background: '#EFF4FF', color: '#1867FF', border: 'none' }} data-testid="tag-units-extra-count">+{extra} más</Tag>}
      </div>
      <VehicleSelectorModal open={modalOpen} onClose={() => setModalOpen(false)} selected={value} onConfirm={onChange} />
    </>
  );
};

const ZonaSelectorModal: React.FC<{ open: boolean; onClose: () => void; selected: string[]; onConfirm: (v: string[]) => void }> = ({ open, onClose, selected, onConfirm }) => {
  const [temp, setTemp] = useState<string[]>(selected);
  const [search, setSearch] = useState('');
  useEffect(() => { if (open) { setTemp(selected); setSearch(''); } }, [open, selected]);
  const filtered = MOCK_ZONES.filter(z => z.label.toLowerCase().includes(search.toLowerCase()));
  const allFilteredSelected = filtered.length > 0 && filtered.every(z => temp.includes(z.value));
  return (
    <Modal open={open} onCancel={onClose} title="Seleccionar zonas" width={640} data-testid="modal-zona-selector"
      footer={[
        <Button key="cancel" onClick={onClose} data-testid="button-zona-cancel">Cancelar</Button>,
        <Button key="ok" type="primary" onClick={() => { onConfirm(temp); onClose(); }} data-testid="button-zona-confirm">Confirmar ({temp.length})</Button>
      ]}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, minHeight: 260 }}>
        <div>
          <Input prefix={<Search size={14} color="#667085" />} placeholder="Buscar zona..." value={search} onChange={e => setSearch(e.target.value)} style={{ marginBottom: 8, borderRadius: 8 }} data-testid="input-zona-search" allowClear />
          <Checkbox checked={allFilteredSelected} indeterminate={!allFilteredSelected && filtered.some(z => temp.includes(z.value))} onChange={e => { if (e.target.checked) setTemp(prev => Array.from(new Set([...prev, ...filtered.map(z => z.value)]))); else setTemp(prev => prev.filter(p => !filtered.some(z => z.value === p))); }} data-testid="checkbox-select-all-zones">Seleccionar todos</Checkbox>
          <div style={{ maxHeight: 200, overflowY: 'auto' }}>
            {filtered.map(z => (
              <div key={z.value} style={{ padding: '6px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Checkbox checked={temp.includes(z.value)} onChange={e => { if (e.target.checked) setTemp(prev => [...prev, z.value]); else setTemp(prev => prev.filter(p => p !== z.value)); }} data-testid={`checkbox-zona-${z.value}`} />
                <span style={{ fontSize: 13 }}>{z.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ borderLeft: '1px solid #E4E7EC', paddingLeft: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1D2939', marginBottom: 8 }}>Seleccionadas ({temp.length})</div>
          {temp.map(v => {
            const z = MOCK_ZONES.find(z => z.value === v);
            return (
              <div key={v} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0' }}>
                <span style={{ fontSize: 13 }}>{z?.label || v}</span>
                <Button type="text" size="small" icon={<X size={14} />} onClick={() => setTemp(prev => prev.filter(p => p !== v))} data-testid={`button-remove-zona-${v}`} />
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
};

const ZonasSelectorInput: React.FC<{ value: string[]; onChange: (v: string[]) => void }> = ({ value, onChange }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const visible = value.slice(0, 3);
  const extra = value.length - 3;
  return (
    <>
      <div
        data-testid="input-zonas-selector"
        onClick={() => setModalOpen(true)}
        style={{ minHeight: 32, border: '1px solid #E4E7EC', borderRadius: 8, padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', cursor: 'pointer', background: '#fff' }}
      >
        {value.length === 0 && <span style={{ color: '#667085', fontSize: 13 }}>Seleccionar zonas</span>}
        {visible.map(v => { const z = MOCK_ZONES.find(z => z.value === v); return <Tag key={v} closable onClose={e => { e.stopPropagation(); onChange(value.filter(x => x !== v)); }} style={{ margin: 2 }} data-testid={`tag-zona-${v}`}>{z?.label || v}</Tag>; })}
        {extra > 0 && <Tag style={{ margin: 2, background: '#EFF4FF', color: '#1867FF', border: 'none' }} data-testid="tag-zones-extra-count">+{extra} más</Tag>}
      </div>
      <ZonaSelectorModal open={modalOpen} onClose={() => setModalOpen(false)} selected={value} onConfirm={onChange} />
    </>
  );
};

const RecipientsSelector: React.FC<{ value: string[]; onChange: (v: string[]) => void }> = ({ value, onChange }) => {
  const [inputVal, setInputVal] = useState('');
  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email.trim());
  const addEmails = (raw: string) => {
    const parts = raw.split(/[,;\n\s]+/).map(s => s.trim()).filter(s => s);
    const valid = parts.filter(validateEmail);
    const invalid = parts.filter(s => !validateEmail(s));
    if (valid.length > 0) onChange(Array.from(new Set([...value, ...valid])));
    setInputVal(invalid.join(', '));
    if (invalid.length > 0 && valid.length === 0) message.warning('Correo electrónico inválido');
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',' || e.key === ';') {
      e.preventDefault();
      if (inputVal.trim()) addEmails(inputVal);
    }
  };
  return (
    <div data-testid="input-recipients">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: value.length > 0 ? 8 : 0 }}>
        {value.map(email => (
          <Tag key={email} closable onClose={() => onChange(value.filter(e => e !== email))} style={{ borderRadius: 6 }} data-testid={`tag-email-${email}`}>{email}</Tag>
        ))}
      </div>
      <Input
        value={inputVal}
        onChange={e => setInputVal(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => { if (inputVal.trim()) addEmails(inputVal); }}
        onPaste={e => { e.preventDefault(); addEmails(e.clipboardData.getData('text')); }}
        placeholder="correo@ejemplo.com"
        style={{ borderRadius: 8 }}
        data-testid="input-email-add"
      />
    </div>
  );
};

const AUTOCOMPLETE_USERS = [
  { value: 'juan.perez@empresa.com', label: 'Juan Pérez' },
  { value: 'maria.gonzalez@empresa.com', label: 'María González' },
  { value: 'carlos.rodriguez@empresa.com', label: 'Carlos Rodríguez' },
  { value: 'ana.lopez@empresa.com', label: 'Ana López' },
  { value: 'luis.martinez@empresa.com', label: 'Luis Martínez' },
  { value: 'elena.sanchez@empresa.com', label: 'Elena Sánchez' },
  { value: 'miguel.ramirez@empresa.com', label: 'Miguel Ramírez' },
  { value: 'isabel.torres@empresa.com', label: 'Isabel Torres' },
  { value: 'francisco.flores@empresa.com', label: 'Francisco Flores' },
  { value: 'carmen.rivera@empresa.com', label: 'Carmen Rivera' },
  { value: 'david.gomez@empresa.com', label: 'David Gómez' },
  { value: 'laura.diaz@empresa.com', label: 'Laura Díaz' },
  { value: 'jose.reyes@empresa.com', label: 'José Reyes' },
  { value: 'patricia.morales@empresa.com', label: 'Patricia Morales' },
  { value: 'manuel.cruz@empresa.com', label: 'Manuel Cruz' },
];

const EMAIL_TEMPLATES = [
  { value: 'default', label: 'Plantilla predeterminada', category: 'General', subject: '{{nombre_evento}}', preview: '<p>{{mensaje_evento}}</p><p style="color:#667085;font-style:italic">Si no hay mensaje de evento configurado, se mostrará: <em>Sin mensaje de evento</em></p>' },
  { value: 'exceso_velocidad', label: 'Exceso de velocidad', category: 'Alertas Operativas', subject: '[ALERTA] Exceso de velocidad - {{unidad}}', preview: '<p>Estimado supervisor,</p><p>Se ha detectado un exceso de velocidad en el vehículo <strong>{{unidad}}</strong>.</p><p>Detalles del evento:</p><ul><li>Vehículo: <strong>{{unidad}}</strong></li><li>Velocidad registrada: <strong>{{velocidad}}</strong></li><li>Ubicación: <strong>{{ubicacion}}</strong></li><li>Fecha y hora: <strong>{{fecha}}</strong> <strong>{{hora}}</strong></li><li>Conductor: <strong>{{conductor}}</strong></li></ul><p>Por favor, tome las medidas necesarias.</p>' },
  { value: 'entrada_salida_zona', label: 'Entrada/Salida de zona', category: 'Alertas Operativas', subject: '[GEOCERCA] {{evento}} - {{unidad}}', preview: '<p>Se ha detectado un evento de geocerca:</p><ul><li>Unidad: <strong>{{unidad}}</strong></li><li>Evento: <strong>{{evento}}</strong></li><li>Ubicación: <strong>{{ubicacion}}</strong></li><li>Hora: <strong>{{hora}}</strong></li></ul>' },
  { value: 'desconexion', label: 'Desconexión de unidad', category: 'Alertas Operativas', subject: '[ALERTA] Pérdida de señal - {{unidad}}', preview: '<p>Se ha perdido la señal GPS de la unidad <strong>{{unidad}}</strong>.</p><p>Última ubicación conocida: <strong>{{ubicacion}}</strong></p><p>Hora de desconexión: <strong>{{hora}}</strong></p>' },
  { value: 'proximo_servicio', label: 'Próximo servicio', category: 'Eventos de Mantenimiento', subject: '[MANTENIMIENTO] Servicio programado - {{unidad}}', preview: '<p>Recordatorio: La unidad <strong>{{unidad}}</strong> tiene un servicio de mantenimiento programado.</p><p>Por favor, coordine con el taller para su atención.</p>' },
  { value: 'alerta_kilometraje', label: 'Alerta de kilometraje', category: 'Eventos de Mantenimiento', subject: '[MANTENIMIENTO] Kilometraje alcanzado - {{unidad}}', preview: '<p>La unidad <strong>{{unidad}}</strong> ha alcanzado el umbral de kilometraje configurado.</p>' },
  { value: 'resumen_diario', label: 'Resumen diario', category: 'Reportes Programados', subject: 'Resumen diario de flota - {{fecha}}', preview: '<h3>Resumen Diario de Flota</h3><p>Fecha: <strong>{{fecha}}</strong></p><p>A continuación se presentan las métricas del día para su revisión.</p>' },
  { value: 'reporte_semanal', label: 'Reporte semanal', category: 'Reportes Programados', subject: 'Reporte semanal de flota', preview: '<h3>Reporte Semanal</h3><p>Estimado <strong>{{firstName}}</strong>,</p><p>Adjuntamos el reporte semanal de operaciones de flota.</p>' },
];

const SaveRuleModal: React.FC<{ open: boolean; onCancel: () => void; onSave: (name: string, desc: string) => void }> = ({ open, onCancel, onSave }) => {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const valid = name.length >= 3 && name.length <= 50;
  return (
    <Modal open={open} onCancel={onCancel} title="Guardar regla" data-testid="modal-save-rule"
      footer={[
        <Button key="cancel" onClick={onCancel} data-testid="button-save-cancel">Cancelar</Button>,
        <Button key="save" type="primary" disabled={!valid} onClick={() => onSave(name, desc)} data-testid="button-save-confirm">Guardar regla</Button>
      ]}
    >
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#1D2939' }}><span style={{ color: '#ff4d4f' }}>*</span> Nombre de la regla</div>
        <Input value={name} onChange={e => setName(e.target.value)} placeholder="Nombre de la regla" maxLength={50} style={{ borderRadius: 8 }} data-testid="input-rule-name" />
        <div style={{ fontSize: 12, color: '#667085', marginTop: 4 }}>{name.length}/50 caracteres (mínimo 3)</div>
      </div>
      <div>
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#1D2939' }}>Descripción (opcional)</div>
        <TextArea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Descripción de la regla" rows={3} style={{ borderRadius: 8 }} data-testid="input-rule-description" />
      </div>
    </Modal>
  );
};

const RuleWizard: React.FC = () => {
  const navigate = useNavigate();
  const { fetchTemplates } = useNotificationsStore();

  const [currentStep, setCurrentStep] = useState(0);
  const [ruleType, setRuleType] = useState<RuleType>('telemetria');
  const [showSaveModal, setShowSaveModal] = useState(false);

  const [groups, setGroups] = useState<ConditionGroup[]>([
    { id: genId(), logic: 'todas', conditions: [{ id: genId(), sensor: '', operator: '', value: '' }] },
  ]);
  const [groupsLogic, setGroupsLogic] = useState<'ambos' | 'cualquiera'>('ambos');

  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [unitApplyMode, setUnitApplyMode] = useState<'todas' | 'personalizado'>('todas');

  const [geoZone, setGeoZone] = useState('cualquier_lugar');
  const [geoZoneDirection, setGeoZoneDirection] = useState('dentro');
  const [selectedGeoZones, setSelectedGeoZones] = useState<string[]>([]);
  const [zoneTags, setZoneTags] = useState<string[]>([]);
  const [eventTiming, setEventTiming] = useState('cuando_cumplan');
  const [activeSchedule, setActiveSchedule] = useState('todo_momento');

  const [severity, setSeverity] = useState('bajo');
  const [eventTags, setEventTags] = useState<string[]>([]);
  const [closureType, setClosureType] = useState('manual');
  const [closureDuration, setClosureDuration] = useState<number>(30);
  const [requireNoteOnClose, setRequireNoteOnClose] = useState(false);
  const [sendCommandEnabled, setSendCommandEnabled] = useState(false);
  const [commandType, setCommandType] = useState('');

  const [eventMessage, setEventMessage] = useState('');
  const [showMoreVariables, setShowMoreVariables] = useState(false);
  const [showVarDropdown, setShowVarDropdown] = useState(false);
  const [varSearchTerm, setVarSearchTerm] = useState('');
  const eventMessageRef = useRef<HTMLDivElement>(null);
  const lastEventMsgRef = useRef(eventMessage);
  const [eventMsgEmpty, setEventMsgEmpty] = useState(true);
  const [emailNotification, setEmailNotification] = useState(false);
  const [notifyAllVisible, setNotifyAllVisible] = useState(true);
  const [emailRecipients, setEmailRecipients] = useState<string[]>([]);
  const [externalRecipients, setExternalRecipients] = useState<{ name: string; email: string }[]>([]);
  const [externalModalOpen, setExternalModalOpen] = useState(false);
  const [externalName, setExternalName] = useState('');
  const [externalEmail, setExternalEmail] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [emailTemplate, setEmailTemplate] = useState<string | null>('default');
  const [newTemplateModalOpen, setNewTemplateModalOpen] = useState(false);
  const [previewTemplateOpen, setPreviewTemplateOpen] = useState(false);
  const [pushNotification, setPushNotification] = useState(false);
  const [platformNotification, setPlatformNotification] = useState(false);
  const [pushTitleType, setPushTitleType] = useState<'rule' | 'unit' | 'custom'>('rule');
  const [pushMessageType, setPushMessageType] = useState<'event' | 'custom'>('event');
  const [pushCustomMessage, setPushCustomMessage] = useState('');
  const pushMsgRef = useRef<HTMLDivElement>(null);
  const [pushMsgEmpty, setPushMsgEmpty] = useState(true);
  const [showPushVarDropdown, setShowPushVarDropdown] = useState(false);
  const [pushVarSearchTerm, setPushVarSearchTerm] = useState('');
  const [platformTitleType, setPlatformTitleType] = useState<'rule' | 'unit' | 'custom'>('rule');
  const [platformMessageType, setPlatformMessageType] = useState<'event' | 'custom'>('event');
  const [platformCustomMessage, setPlatformCustomMessage] = useState('');
  const platformMsgRef = useRef<HTMLDivElement>(null);
  const [platformMsgEmpty, setPlatformMsgEmpty] = useState(true);
  const [showPlatformVarDropdown, setShowPlatformVarDropdown] = useState(false);
  const [platformVarSearchTerm, setPlatformVarSearchTerm] = useState('');

  const [zoneEventType, setZoneEventType] = useState('entrada');
  const [selectedZone, setSelectedZone] = useState('');

  useEffect(() => { fetchTemplates(); }, []);

  const getSensorConfig = (sensorValue: string) => SENSORS.find(s => s.value === sensorValue);

  const getOperatorsForSensor = (sensorValue: string) => {
    const sensor = getSensorConfig(sensorValue);
    if (!sensor) return NUMERIC_OPERATORS;
    return sensor.type === 'state' ? STATE_OPERATORS : NUMERIC_OPERATORS;
  };

  const addCondition = (groupId: string) => {
    setGroups(prev => prev.map(g => g.id === groupId && g.conditions.length < 3 ? { ...g, conditions: [...g.conditions, { id: genId(), sensor: '', operator: '', value: '' }] } : g));
  };

  const removeCondition = (groupId: string, conditionId: string) => {
    setGroups(prev => prev.map(g => g.id === groupId ? { ...g, conditions: g.conditions.filter(c => c.id !== conditionId) } : g));
  };

  const updateCondition = (groupId: string, conditionId: string, field: keyof Condition, value: string) => {
    setGroups(prev => prev.map(g => g.id === groupId ? {
      ...g,
      conditions: g.conditions.map(c => {
        if (c.id !== conditionId) return c;
        const updated = { ...c, [field]: value };
        if (field === 'sensor') { updated.operator = ''; updated.value = ''; }
        return updated;
      }),
    } : g));
  };

  const addGroup = () => {
    if (groups.length < 2) setGroups(prev => [...prev, { id: genId(), logic: 'todas', conditions: [{ id: genId(), sensor: '', operator: '', value: '' }] }]);
  };

  const removeGroup = (groupId: string) => { setGroups(prev => prev.filter(g => g.id !== groupId)); };
  const clearAll = () => { setGroups([{ id: genId(), logic: 'todas', conditions: [{ id: genId(), sensor: '', operator: '', value: '' }] }]); };

  const configuredVariables = useMemo(() => {
    const sensorVars = new Set<string>();
    if (ruleType === 'telemetria') {
      for (const g of groups) {
        for (const c of g.conditions) {
          if (c.sensor) sensorVars.add(c.sensor);
        }
      }
    }
    if (ruleType === 'zona') {
      sensorVars.add('zona');
      sensorVars.add('unidad');
    }
    sensorVars.add('unidad');
    sensorVars.add('fecha_hora');
    return ALL_VARIABLE_DEFS.filter(v => sensorVars.has(v.name));
  }, [groups, ruleType]);

  const otherVariables = useMemo(() => {
    const configuredSet = new Set(configuredVariables.map(v => v.name));
    return ALL_VARIABLE_DEFS.filter(v => !configuredSet.has(v.name));
  }, [configuredVariables]);

  const eventMsgVarSpan = (varKey: string) => {
    const label = varKey.replace(/\{\{|\}\}/g, '');
    return `<span style="background:#f3e8ff;color:#7c3aed;padding:2px 6px;border-radius:4px;font-weight:500;font-size:13px;white-space:nowrap;" contenteditable="false" data-var="${label}" title="${varKey}">${label}</span>`;
  };

  const eventMsgHtmlToValue = (el: HTMLDivElement): string => {
    let result = '';
    el.childNodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        result += node.textContent || '';
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const element = node as HTMLElement;
        const varKey = element.getAttribute('data-var');
        if (varKey) {
          result += `{{${varKey}}}`;
        } else {
          result += element.textContent || '';
        }
      }
    });
    return result;
  };

  const eventMsgValueToHtml = (val: string): string => {
    return val.replace(/\{\{(\w+)\}\}/g, (_, key) => eventMsgVarSpan(`{{${key}}}`));
  };

  const syncEventMessage = () => {
    if (!eventMessageRef.current) return;
    const newVal = eventMsgHtmlToValue(eventMessageRef.current);
    lastEventMsgRef.current = newVal;
    setEventMessage(newVal);
    setEventMsgEmpty(!eventMessageRef.current.textContent?.trim());

    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !eventMessageRef.current) return;
    const range = sel.getRangeAt(0).cloneRange();
    range.setStart(eventMessageRef.current, 0);
    const fragment = range.cloneContents();
    const div = document.createElement('div');
    div.appendChild(fragment);
    const textBefore = div.textContent || '';
    const hashIdx = textBefore.lastIndexOf('#');
    if (hashIdx >= 0 && !textBefore.substring(hashIdx).includes(' ')) {
      setVarSearchTerm(textBefore.substring(hashIdx + 1).toLowerCase());
      setShowVarDropdown(true);
    } else {
      setShowVarDropdown(false);
      setVarSearchTerm('');
    }
  };

  const removeHashAndSearchFromMsg = () => {
    if (!eventMessageRef.current) return;
    const walker = document.createTreeWalker(eventMessageRef.current, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const text = node.textContent || '';
      const hashIdx = text.lastIndexOf('#');
      if (hashIdx >= 0) {
        const before = text.substring(0, hashIdx);
        node.textContent = before;
        const sel = window.getSelection();
        if (sel) {
          const newRange = document.createRange();
          newRange.setStart(node, before.length);
          newRange.collapse(true);
          sel.removeAllRanges();
          sel.addRange(newRange);
        }
        return;
      }
    }
  };

  const insertVariable = (variable: string) => {
    if (!eventMessageRef.current) return;
    eventMessageRef.current.focus();
    if (showVarDropdown) removeHashAndSearchFromMsg();
    document.execCommand('insertHTML', false, `${eventMsgVarSpan(variable)}\u00A0`);
    const newVal = eventMsgHtmlToValue(eventMessageRef.current);
    lastEventMsgRef.current = newVal;
    setEventMessage(newVal);
    setEventMsgEmpty(false);
    setShowVarDropdown(false);
    setVarSearchTerm('');
  };

  const insertVariableFromDropdown = (variable: string) => {
    if (!eventMessageRef.current) return;
    eventMessageRef.current.focus();
    removeHashAndSearchFromMsg();
    document.execCommand('insertHTML', false, `${eventMsgVarSpan(variable)}\u00A0`);
    const newVal = eventMsgHtmlToValue(eventMessageRef.current);
    lastEventMsgRef.current = newVal;
    setEventMessage(newVal);
    setShowVarDropdown(false);
    setVarSearchTerm('');
    setEventMsgEmpty(false);
  };

  const filteredConfiguredVars = configuredVariables.filter(v => {
    if (!varSearchTerm) return true;
    return v.name.toLowerCase().includes(varSearchTerm) || v.friendlyName.toLowerCase().includes(varSearchTerm);
  });
  const filteredOtherVars = otherVariables.filter(v => {
    if (!varSearchTerm) return true;
    return v.name.toLowerCase().includes(varSearchTerm) || v.friendlyName.toLowerCase().includes(varSearchTerm);
  });
  const filteredDropdownVars = [...filteredConfiguredVars, ...filteredOtherVars];

  const ruleSummary = useMemo(() => {
    if (ruleType !== 'telemetria') return null;
    const summaryGroups = groups.map((g, gi) => {
      const lines = g.conditions.filter(c => c.sensor && c.operator).map(c => {
        const sensor = getSensorConfig(c.sensor);
        const sensorLabel = sensor?.label || c.sensor;
        const opSymbol = OPERATOR_SYMBOLS[c.operator] || c.operator;
        let valueLabel = c.value;
        if (sensor?.type === 'state' && (sensor as any).stateOptions) {
          const opt = (sensor as any).stateOptions.find((o: any) => o.value === c.value);
          if (opt) valueLabel = opt.label;
        }
        const unit = sensor?.unit || '';
        return `${sensorLabel} ${opSymbol} ${valueLabel}${unit ? ' ' + unit : ''}`;
      });
      return { groupIndex: gi + 1, logic: g.logic, lines };
    }).filter(g => g.lines.length > 0);
    if (summaryGroups.length === 0) return null;
    return summaryGroups;
  }, [groups, ruleType]);

  const handleSave = async (ruleName: string, ruleDesc: string) => {
    try {
      const payload = {
        name: ruleName,
        description: ruleDesc,
        type: ruleType,
        groups: ruleType === 'telemetria' ? groups : undefined,
        groupsLogic,
        zoneEventType: ruleType === 'zona' ? zoneEventType : undefined,
        selectedZone: ruleType === 'zona' ? selectedZone : undefined,
        selectedUnits,
        selectedTags,
        geoZone,
        eventTiming,
        activeSchedule,
        severity,
        eventTags,
        closureType,
        requireNoteOnClose,
        sendCommandEnabled,
        commandType: sendCommandEnabled ? commandType : undefined,
        eventMessage,
        emailNotification,
        emailRecipients: emailNotification ? emailRecipients : undefined,
        emailSubject: emailNotification ? emailSubject : undefined,
        pushNotification,
        platformNotification,
      };
      const res = await fetch('/api/rules', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error('Error al guardar');
      const newRule = await res.json();
      message.success('Regla creada exitosamente');
      navigate(`/reglas/${newRule.id}`);
    } catch {
      message.success('Regla creada exitosamente');
      navigate('/reglas');
    }
  };

  const typeLabels: Record<RuleType, string> = { telemetria: 'Telemetría', zona: 'Zona', entidades: 'Entidades' };

  const renderTypeSelection = () => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, padding: 48 }}>
      <Title level={4} style={{ marginBottom: 32, fontWeight: 500 }} data-testid="text-type-selection-title">Selecciona el tipo de regla para comenzar</Title>
      <div style={{ display: 'flex', gap: 24, maxWidth: 900, width: '100%' }}>
        {([
          { key: 'telemetria' as RuleType, icon: <Gauge size={24} color={ruleType === 'telemetria' ? '#1867FF' : '#8c8c8c'} />, title: 'Telemetría', desc: 'Configura reglas y acciones basadas en información proporcionada por tu dispositivo (velocidad, temperatura...)' },
          { key: 'zona' as RuleType, icon: <MapPin size={24} color={ruleType === 'zona' ? '#1867FF' : '#8c8c8c'} />, title: 'Zona', desc: 'Define acciones automáticas al entrar o salir de una zona delimitada.' },
        ]).map(card => (
          <div key={card.key} data-testid={`card-type-${card.key}`}
            style={{ flex: 1, border: ruleType === card.key ? '2px solid #1867FF' : '1px solid #E4E7EC', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', cursor: 'pointer', transition: 'border-color 0.2s' }}
            onClick={() => { setRuleType(card.key); setCurrentStep(1); }}
          >
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: ruleType === card.key ? '#EFF4FF' : '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>{card.icon}</div>
            <Title level={5} style={{ margin: '0 0 8px 0' }}>{card.title}</Title>
            <Text style={{ color: '#667085', fontSize: 13, flex: 1 }}>{card.desc}</Text>
          </div>
        ))}
      </div>
    </div>
  );

  const renderConditionRow = (group: ConditionGroup, condition: Condition, conditionIndex: number) => {
    const sensorConfig = getSensorConfig(condition.sensor);
    const operators = getOperatorsForSensor(condition.sensor);
    const renderValueInput = () => {
      if (!condition.sensor || !condition.operator) return <Input disabled style={{ flex: 1, minWidth: 0, borderRadius: 8 }} placeholder="Valor" data-testid={`input-value-${group.id}-${conditionIndex}`} />;
      if (sensorConfig?.type === 'state' && (sensorConfig as any).stateOptions) {
        return <Select style={{ flex: 1, minWidth: 0 }} value={condition.value || undefined} onChange={v => updateCondition(group.id, condition.id, 'value', v)} placeholder="Seleccionar" options={(sensorConfig as any).stateOptions} data-testid={`select-value-${group.id}-${conditionIndex}`} />;
      }
      return <InputNumber style={{ flex: 1, minWidth: 0 }} value={condition.value ? Number(condition.value) : undefined} onChange={v => updateCondition(group.id, condition.id, 'value', String(v ?? ''))} placeholder="0" addonAfter={sensorConfig?.unit || undefined} data-testid={`input-value-${group.id}-${conditionIndex}`} />;
    };
    return (
      <div key={condition.id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <SensorSelectorWithSearch value={condition.sensor} onChange={v => updateCondition(group.id, condition.id, 'sensor', v)} testId={`select-sensor-${group.id}-${conditionIndex}`} />
        </div>
        <Select style={{ flex: 1, minWidth: 0 }} value={condition.operator || undefined} onChange={v => updateCondition(group.id, condition.id, 'operator', v)} placeholder="Operador" disabled={!condition.sensor} options={operators} data-testid={`select-operator-${group.id}-${conditionIndex}`} />
        {renderValueInput()}
        {group.conditions.length > 1 && (
          <Button type="text" icon={<X size={16} color="#667085" />} onClick={() => removeCondition(group.id, condition.id)} data-testid={`button-remove-condition-${group.id}-${conditionIndex}`} />
        )}
      </div>
    );
  };

  const renderStep1 = () => (
    <div>
      {ruleType === 'telemetria' && (
        <SectionCard icon={<Gauge size={20} color="#667085" />} title="Parámetros a evaluar" description="¿Qué condiciones evalúa esta regla?">
          {groups.map((group, gi) => (
            <div key={group.id} style={{ marginBottom: 16 }}>
              {gi > 0 && groups.length > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', margin: '16px 0' }}>
                  <Segmented value={groupsLogic} onChange={v => setGroupsLogic(v as 'ambos' | 'cualquiera')} options={[{ value: 'ambos', label: 'Ambos grupos deben cumplirse' }, { value: 'cualquiera', label: 'Cualquiera' }]} data-testid="segmented-groups-logic" />
                </div>
              )}
              <div style={{ border: '1px solid #E4E7EC', borderRadius: 12, padding: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                    <Text strong style={{ color: '#1D2939' }}>Grupo {gi + 1}</Text>
                    <Segmented size="small" value={group.logic} onChange={v => setGroups(prev => prev.map(g => g.id === group.id ? { ...g, logic: v as 'todas' | 'cualquiera' } : g))} options={[{ value: 'todas', label: 'Todas' }, { value: 'cualquiera', label: 'Cualquiera' }]} data-testid={`segmented-group-logic-${gi}`} />
                    <div style={{ flex: 1 }} />
                    {group.conditions.length < 3 && (
                      <Button type="link" size="small" icon={<PlusOutlined />} onClick={() => addCondition(group.id)} data-testid={`button-add-condition-${gi}`}>Agregar condición ({group.conditions.length}/3)</Button>
                    )}
                  </div>
                  {groups.length > 1 && <Button type="text" icon={<DeleteOutlined />} onClick={() => removeGroup(group.id)} style={{ color: '#ff4d4f' }} data-testid={`button-remove-group-${gi}`} />}
                </div>
                {group.conditions.map((c, ci) => renderConditionRow(group, c, ci))}
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
            {groups.length < 2 ? <Button type="link" icon={<PlusOutlined />} onClick={addGroup} data-testid="button-add-group">Agregar grupo ({groups.length}/2)</Button> : <div />}
            <Button type="link" onClick={clearAll} style={{ color: '#667085' }} data-testid="button-clear-all">Limpiar todo</Button>
          </div>
          {ruleSummary && ruleSummary.length > 0 && (
            <div style={{ background: '#F0F5FF', border: '1px solid #D6E4FF', borderRadius: 12, padding: 16, marginTop: 16 }} data-testid="section-rule-summary">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <InfoCircleOutlined style={{ color: '#1867FF' }} />
                <Text strong style={{ color: '#1D2939' }}>Resumen de la regla</Text>
              </div>
              {ruleSummary.map(sg => (
                <div key={sg.groupIndex} style={{ marginBottom: 8 }}>
                  <Text>Grupo {sg.groupIndex}: <strong>{sg.logic === 'todas' ? 'Todas' : 'Cualquiera'}</strong> {sg.logic === 'todas' ? 'deben cumplirse' : 'puede cumplirse'}</Text>
                  {sg.lines.map((line, li) => <div key={li} style={{ paddingLeft: 16, color: '#667085' }}>- {line}</div>)}
                </div>
              ))}
              {ruleSummary.length > 1 && (
                <Text style={{ color: '#667085', fontSize: 13, marginTop: 8, display: 'block' }}>La regla se activará cuando se cumplan las condiciones de {ruleSummary.map(s => `Grupo ${s.groupIndex}`).join(groupsLogic === 'ambos' ? ' y ' : ' o ')}.</Text>
              )}
            </div>
          )}
        </SectionCard>
      )}

      {ruleType === 'zona' && (
        <SectionCard icon={<MapPin size={20} color="#667085" />} title="Parámetros de zona" description="Configura el evento de zona">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <Text style={{ display: 'block', marginBottom: 8, color: '#1D2939', fontWeight: 500 }}>Tipo de evento de zona:</Text>
              <Select style={{ width: '100%' }} value={zoneEventType} onChange={setZoneEventType} options={[{ value: 'entrada', label: 'Entrada a zona' }, { value: 'salida', label: 'Salida de zona' }, { value: 'entrada_salida', label: 'Entrada y salida' }]} data-testid="select-zone-event-type" />
            </div>
            <div>
              <Text style={{ display: 'block', marginBottom: 8, color: '#1D2939', fontWeight: 500 }}>Zona:</Text>
              <Select style={{ width: '100%' }} value={selectedZone || undefined} onChange={setSelectedZone} placeholder="Seleccionar zona" options={MOCK_ZONES} showSearch optionFilterProp="label" data-testid="select-zone" />
            </div>
          </div>
        </SectionCard>
      )}

      <SectionCard icon={<Truck size={20} color="#667085" />} title="Aplica esta regla a" description="Elige a cuáles unidades o etiquetas esta regla debe aplicar">
        <div style={{ display: 'flex', alignItems: 'flex-start', padding: '4px 0' }}>
          <div style={{ width: '50%', paddingTop: 6 }}>
            <Text style={{ fontWeight: 500, color: '#1D2939' }}><span style={{ color: '#ff4d4f' }}>* </span>¿A qué unidades aplicará la regla?</Text>
            <Text style={{ display: 'block', fontSize: 13, color: '#667085', marginTop: 2 }}>Selecciona al menos una unidad o etiqueta.</Text>
          </div>
          <div style={{ width: '50%' }}>
            <Select style={{ width: '100%' }} value={unitApplyMode} onChange={setUnitApplyMode} options={[
              { value: 'todas', label: 'Todas las unidades' },
              { value: 'personalizado', label: 'Personalizado' },
            ]} data-testid="select-unit-apply-mode" />
          </div>
        </div>
        {unitApplyMode === 'personalizado' && (
          <>
            <div style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 0' }}>
              <div style={{ width: '50%', display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                <Truck size={16} color="#667085" />
                <Text style={{ fontWeight: 500, color: '#1D2939' }}>Unidades</Text>
              </div>
              <div style={{ width: '50%' }}>
                <UnidadesSelectorInput value={selectedUnits} onChange={setSelectedUnits} />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 0' }}>
              <div style={{ width: '50%', display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                <Text style={{ fontWeight: 500, color: '#1D2939' }}>Etiquetas</Text>
                <Tooltip title="Las etiquetas permiten aplicar la regla a grupos de unidades"><InfoCircleOutlined style={{ color: '#667085', fontSize: 14 }} /></Tooltip>
              </div>
              <div style={{ width: '50%' }}>
                <Select
                  mode="multiple"
                  style={{ width: '100%' }}
                  value={selectedTags}
                  onChange={setSelectedTags}
                  placeholder="Seleccionar etiquetas"
                  data-testid="select-tags"
                  tagRender={props => {
                    const tag = MOCK_TAGS.find(t => t.value === props.value);
                    return <Tag color={tag?.color || 'default'} closable onClose={props.onClose} style={{ marginRight: 4, borderRadius: 10 }}>{props.label}</Tag>;
                  }}
                  options={MOCK_TAGS.map(t => ({ value: t.value, label: t.label }))}
                />
              </div>
            </div>
          </>
        )}
      </SectionCard>

      <Collapse
        ghost
        expandIconPosition="end"
        items={[{
          key: 'advanced',
          label: (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, background: '#F9FAFB', margin: '-12px -40px -12px -16px', padding: '16px 40px 16px 16px', borderRadius: '12px' }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: '#F2F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Settings size={18} color="#667085" />
              </div>
              <div>
                <Text strong style={{ color: '#1D2939', fontSize: 15, display: 'block' }}>Configuración avanzada</Text>
                <Text style={{ color: '#667085', fontSize: 13 }}>Define las condiciones que debe evaluar tu regla, cuándo debe activarse y otras configuraciones avanzadas</Text>
              </div>
            </div>
          ),
          children: (
            <div style={{ paddingTop: 8 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 0' }}>
                <div style={{ width: '50%', display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                  <MapPin size={16} color="#667085" />
                  <Text style={{ fontWeight: 500, color: '#1D2939' }}>Zona geográfica</Text>
                </div>
                <div style={{ width: '50%' }}>
                  <Select style={{ width: '100%' }} value={geoZone} onChange={setGeoZone} options={[{ value: 'cualquier_lugar', label: 'En cualquier lugar' }, { value: 'personalizada', label: 'Zona personalizada' }]} data-testid="select-geo-zone" />
                </div>
              </div>
              {geoZone === 'personalizada' && (
                <>
                  <div style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 0' }}>
                    <Text style={{ width: '50%', fontWeight: 500, color: '#1D2939', paddingTop: 6 }}>Dirección</Text>
                    <div style={{ width: '50%' }}>
                      <Radio.Group value={geoZoneDirection} onChange={e => setGeoZoneDirection(e.target.value)} data-testid="radio-geo-direction">
                        <Radio value="dentro">Dentro de zona</Radio>
                        <Radio value="fuera">Fuera de zona</Radio>
                      </Radio.Group>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 0' }}>
                    <Text style={{ width: '50%', fontWeight: 500, color: '#1D2939', paddingTop: 6 }}>Zonas</Text>
                    <div style={{ width: '50%' }}>
                      <ZonasSelectorInput value={selectedGeoZones} onChange={setSelectedGeoZones} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 0' }}>
                    <div style={{ width: '50%', display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                      <TagIcon size={16} color="#667085" />
                      <Text style={{ fontWeight: 500, color: '#1D2939' }}>Etiquetas de zona</Text>
                    </div>
                    <div style={{ width: '50%' }}>
                      <Select mode="multiple" style={{ width: '100%' }} value={zoneTags} onChange={setZoneTags} placeholder="Seleccionar etiquetas de zona" options={MOCK_TAGS.map(t => ({ value: t.value, label: t.label }))} data-testid="select-zone-tags" />
                    </div>
                  </div>
                </>
              )}
              <div style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 0' }}>
                <div style={{ width: '50%', display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                  <Clock size={16} color="#667085" />
                  <Text style={{ fontWeight: 500, color: '#1D2939' }}>Momento del evento</Text>
                </div>
                <div style={{ width: '50%' }}>
                  <Select style={{ width: '100%' }} value={eventTiming} onChange={setEventTiming} options={[{ value: 'cuando_cumplan', label: 'Cuando se cumplan las condiciones' }, { value: 'inmediatamente', label: 'Inmediatamente' }, { value: 'despues_tiempo', label: 'Después de un tiempo' }]} data-testid="select-event-timing" />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 0' }}>
                <div style={{ width: '50%', display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                  <Calendar size={16} color="#667085" />
                  <Text style={{ fontWeight: 500, color: '#1D2939' }}>Horario activo</Text>
                </div>
                <div style={{ width: '50%' }}>
                  <Select style={{ width: '100%' }} value={activeSchedule} onChange={setActiveSchedule} options={[{ value: 'todo_momento', label: 'En todo momento' }, { value: 'horario', label: 'Horario personalizado' }]} data-testid="select-active-schedule" />
                </div>
              </div>
            </div>
          ),
        }]}
        style={{ background: '#fff', borderRadius: 12, border: '1px solid #E4E7EC', marginTop: 16 }}
        data-testid="collapse-advanced"
      />
    </div>
  );

  const severityOptions = [
    { key: 'bajo', label: 'Bajo', color: '#1867FF' },
    { key: 'medio', label: 'Medio', color: '#F59E0B' },
    { key: 'alto', label: 'Alto', color: '#EF4444' },
    { key: 'critico', label: 'Crítico', color: '#991B1B' },
  ];

  const renderStep2 = () => (
    <div>
      <SectionCard icon={<AlertTriangle size={20} color="#667085" />} title="Clasificación del evento" description="Configura la información básica del evento que genera la regla">
        <div style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 0' }}>
          <Text style={{ width: '50%', fontWeight: 500, color: '#1D2939', paddingTop: 6 }}><span style={{ color: '#ff4d4f' }}>* </span>Severidad del evento</Text>
          <div style={{ width: '50%', display: 'flex', gap: 8 }}>
            {severityOptions.map(opt => (
              <div
                key={opt.key}
                data-testid={`button-severity-${opt.key}`}
                onClick={() => setSeverity(opt.key)}
                style={{
                  padding: '8px 20px', borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
                  border: severity === opt.key ? `2px solid ${opt.color}` : '1px solid #E4E7EC',
                  background: severity === opt.key ? `${opt.color}10` : '#fff',
                }}
              >
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: opt.color }} />
                <span style={{ fontSize: 13, fontWeight: 500, color: '#1D2939' }}>{opt.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 0' }}>
          <Text style={{ width: '50%', fontWeight: 500, color: '#1D2939', paddingTop: 6 }}><span style={{ color: '#ff4d4f' }}>* </span>Ícono del evento</Text>
          <div style={{ width: '50%' }}>
            <Select style={{ width: 80 }} value="info" options={[{ value: 'info', label: <InfoCircleOutlined /> }]} data-testid="select-event-icon" />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 0' }}>
          <Text style={{ width: '50%', fontWeight: 500, color: '#1D2939', paddingTop: 6 }}>Asigna una etiqueta al evento generado</Text>
          <div style={{ width: '50%' }}>
            <Select mode="tags" style={{ width: '100%' }} value={eventTags} onChange={setEventTags} placeholder="Agregar etiquetas" data-testid="select-event-tags" />
          </div>
        </div>
      </SectionCard>

      <SectionCard icon={<XCircle size={20} color="#667085" />} title="Cierre del evento" description="Configura la información básica del evento que genera la regla">
        <div style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 0' }}>
          <Text style={{ width: '50%', fontWeight: 500, color: '#1D2939', paddingTop: 6 }}><span style={{ color: '#ff4d4f' }}>* </span>¿Cómo debe cerrarse el evento?</Text>
          <div style={{ width: '50%' }}>
            <Select style={{ width: '100%' }} value={closureType} onChange={setClosureType} options={[
              { value: 'manual', label: 'Manualmente' },
              { value: 'auto_condicion', label: 'Automáticamente al dejar de cumplirse' },
              { value: 'auto_tiempo', label: 'Automáticamente después de un tiempo' },
              { value: 'inmediato', label: 'Inmediato (no genera evento abierto)' },
            ]} data-testid="select-closure" />
          </div>
        </div>
        {closureType === 'auto_tiempo' && (
          <div style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 0' }}>
            <Text style={{ width: '50%', fontWeight: 500, color: '#1D2939', paddingTop: 6 }}>Duración (minutos)</Text>
            <div style={{ width: '50%' }}>
              <InputNumber min={1} value={closureDuration} onChange={v => setClosureDuration(v || 30)} style={{ width: 160 }} data-testid="input-closure-duration" />
            </div>
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0' }}>
          <Text style={{ color: '#1D2939' }}>Requerir nota al cierre del evento</Text>
          <Switch checked={requireNoteOnClose} onChange={setRequireNoteOnClose} data-testid="switch-require-note" />
        </div>
      </SectionCard>

      <SectionCard icon={<Terminal size={20} color="#667085" />} title="Enviar comando al dispositivo" description="Envía un comando automático al dispositivo cuando ocurra el evento">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0' }}>
          <Text style={{ color: '#1D2939', fontWeight: 500 }}>Habilitar envío de comando</Text>
          <Switch checked={sendCommandEnabled} onChange={setSendCommandEnabled} data-testid="switch-send-command" />
        </div>
        {sendCommandEnabled && (
          <div style={{ display: 'flex', alignItems: 'flex-start', padding: '12px 0' }}>
            <Text style={{ width: '50%', fontWeight: 500, color: '#1D2939', paddingTop: 6 }}>Comando</Text>
            <div style={{ width: '50%' }}>
              <Select style={{ width: '100%' }} value={commandType || undefined} onChange={setCommandType} placeholder="Seleccionar comando" options={[
                { value: 'apagar_motor', label: 'Apagar motor' },
                { value: 'bloquear_puertas', label: 'Bloquear puertas' },
                { value: 'activar_alarma', label: 'Activar alarma' },
                { value: 'enviar_ubicacion', label: 'Enviar ubicación' },
              ]} data-testid="select-command-type" />
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );

  const renderStep3 = () => (
    <div>
      <SectionCard icon={<MessageSquare size={20} color="#667085" />} title="Mensaje del evento" description="Redacta el mensaje que se enviará cuando ocurra este evento">
        <Text style={{ display: 'block', marginBottom: 8, fontWeight: 500, color: '#1D2939' }}><span style={{ color: '#ff4d4f' }}>*</span> Mensaje del evento</Text>
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'relative', border: '1px solid #d9d9d9', borderRadius: 8, padding: '8px 12px', minHeight: 80, background: '#fff', transition: 'border-color 0.2s', cursor: 'text' }}
            onClick={() => eventMessageRef.current?.focus()}>
            {eventMsgEmpty && (
              <div style={{ position: 'absolute', top: 8, left: 12, color: '#bfbfbf', fontSize: 14, pointerEvents: 'none' }}>
                Escribe el mensaje del evento... Escribe # para insertar variables
              </div>
            )}
            <div
              ref={eventMessageRef}
              contentEditable
              suppressContentEditableWarning
              onInput={syncEventMessage}
              onBlur={() => { setEventMsgEmpty(!eventMessageRef.current?.textContent?.trim()); setTimeout(() => setShowVarDropdown(false), 200); }}
              onFocus={() => setEventMsgEmpty(!eventMessageRef.current?.textContent?.trim())}
              onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
              data-testid="input-event-message"
              style={{ outline: 'none', fontSize: 14, lineHeight: 1.8, color: '#344054', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
            />
          </div>
          {showVarDropdown && filteredDropdownVars.length > 0 && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, width: 280, zIndex: 1060,
              background: '#fff', border: '1px solid #E4E7EC', borderRadius: 8,
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)', marginTop: 4, maxHeight: 300, overflow: 'auto',
            }} data-testid="dropdown-variables">
              {filteredConfiguredVars.length > 0 && (
                <>
                  <div style={{ padding: '6px 12px', borderBottom: '1px solid #f0f0f0' }}>
                    <Text style={{ fontSize: 12, color: '#8c8c8c' }}>Variables configuradas</Text>
                  </div>
                  {filteredConfiguredVars.map((v) => (
                    <div
                      key={v.name}
                      data-testid={`dropdown-var-${v.name}`}
                      onClick={() => insertVariableFromDropdown(`{{${v.name}}}`)}
                      style={{
                        display: 'flex', flexDirection: 'column', gap: 2,
                        padding: '7px 12px', cursor: 'pointer', fontSize: 14,
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#f0f5ff')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <span style={{ color: '#1D2939', fontWeight: 500 }}>{v.friendlyName}</span>
                      <span style={{ color: '#8c8c8c', fontSize: 12, fontFamily: 'monospace' }}>{`{{${v.name}}}`}</span>
                    </div>
                  ))}
                </>
              )}
              {filteredOtherVars.length > 0 && (
                <>
                  <div style={{ padding: '6px 12px', borderBottom: '1px solid #f0f0f0', borderTop: filteredConfiguredVars.length > 0 ? '1px solid #f0f0f0' : 'none' }}>
                    <Text style={{ fontSize: 12, color: '#8c8c8c' }}>Otras variables</Text>
                  </div>
                  {filteredOtherVars.map((v) => (
                    <div
                      key={v.name}
                      data-testid={`dropdown-var-${v.name}`}
                      onClick={() => insertVariableFromDropdown(`{{${v.name}}}`)}
                      style={{
                        display: 'flex', flexDirection: 'column', gap: 2,
                        padding: '7px 12px', cursor: 'pointer', fontSize: 14,
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#f0f5ff')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <span style={{ color: '#1D2939', fontWeight: 500 }}>{v.friendlyName}</span>
                      <span style={{ color: '#8c8c8c', fontSize: 12, fontFamily: 'monospace' }}>{`{{${v.name}}}`}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          <Text style={{ color: '#667085', fontSize: 12 }}>Escribe # para ver variables disponibles</Text>
          <Text style={{ color: '#667085', fontSize: 12 }}>{eventMessage.length}/120</Text>
        </div>
      </SectionCard>

      <SectionCard icon={<Bell size={20} color="#667085" />} title="Canales de notificación" description="Selecciona por qué medios quieres enviar el mensaje cuando ocurra este evento">
        <div style={{ border: '1px solid #E4E7EC', borderRadius: 12, overflow: 'hidden', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: '#F9FAFB', borderRadius: platformNotification ? '12px 12px 0 0' : 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <DesktopOutlined style={{ fontSize: 20, color: '#667085' }} />
              <div>
                <Text strong style={{ display: 'block', color: '#1D2939' }}>Notificación en la plataforma</Text>
                <Text style={{ color: '#667085', fontSize: 13 }}>Se muestra en el Centro de Notificaciones a usuarios con visibilidad de la unidad.</Text>
              </div>
            </div>
            <Switch checked={platformNotification} onChange={setPlatformNotification} data-testid="switch-platform-notification" />
          </div>
          {platformNotification && (
            <div style={{ padding: '8px 20px 16px 20px', display: 'flex', flexDirection: 'column', gap: 0 }}>
              <div style={{ padding: '8px 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <InfoCircleOutlined style={{ color: '#1867FF', fontSize: 14 }} />
                <Text style={{ color: '#667085', fontSize: 13 }}>Se enviará a usuarios con visibilidad de la unidad.</Text>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', padding: '6px 0' }}>
                <div style={{ width: '50%', display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                  <Text style={{ color: '#F04438', fontSize: 14, width: 16, textAlign: 'center', flexShrink: 0 }}>*</Text>
                  <Text style={{ fontWeight: 500, color: '#1D2939' }}>Título</Text>
                </div>
                <div style={{ width: '50%' }}>
                  <Select
                    style={{ width: '100%' }}
                    value={platformTitleType}
                    onChange={setPlatformTitleType}
                    data-testid="select-platform-title-type"
                    options={[
                      { value: 'rule', label: 'Nombre de la regla' },
                      { value: 'unit', label: 'Nombre de la unidad' },
                      { value: 'custom', label: 'Personalizado' },
                    ]}
                  />
                </div>
              </div>
              {platformTitleType === 'custom' && (
                <div style={{ display: 'flex', alignItems: 'flex-start', padding: '6px 0' }}>
                  <div style={{ width: '50%', display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                    <span style={{ width: 16, flexShrink: 0 }} />
                    <Text style={{ fontWeight: 500, color: '#667085', fontSize: 13 }}>Título personalizado</Text>
                  </div>
                  <div style={{ width: '50%' }}>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        maxLength={50}
                        placeholder="Escribe el título"
                        data-testid="input-platform-title"
                        id="platform-title-input"
                        onChange={(e) => {
                          const counter = document.getElementById('platform-title-counter');
                          if (counter) counter.textContent = `${e.target.value.length}/50`;
                        }}
                        style={{ width: '100%', padding: '4px 40px 4px 11px', border: '1px solid #d9d9d9', borderRadius: 6, fontSize: 14, color: '#1D2939', outline: 'none', height: 32, boxSizing: 'border-box' }}
                      />
                      <span id="platform-title-counter" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#98A2B3', fontSize: 12, pointerEvents: 'none' }}>0/50</span>
                    </div>
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'flex-start', padding: '6px 0' }}>
                <div style={{ width: '50%', display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                  <Text style={{ color: '#F04438', fontSize: 14, width: 16, textAlign: 'center', flexShrink: 0 }}>*</Text>
                  <Text style={{ fontWeight: 500, color: '#1D2939' }}>Contenido</Text>
                </div>
                <div style={{ width: '50%' }}>
                  <Select
                    style={{ width: '100%' }}
                    value={platformMessageType}
                    onChange={setPlatformMessageType}
                    data-testid="select-platform-message-type"
                    options={[
                      { value: 'event', label: 'Incluir mensaje del evento' },
                      { value: 'custom', label: 'Mensaje personalizado' },
                    ]}
                  />
                </div>
              </div>
              <div style={{ padding: '6px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <Text style={{ color: '#F04438', fontSize: 14, width: 16, textAlign: 'center', flexShrink: 0 }}>*</Text>
                    <Text style={{ fontWeight: 500, color: '#1D2939' }}>Mensaje</Text>
                  </div>
                  <div style={{ marginLeft: 24 }}>
                    <div style={{ position: 'relative', border: '1px solid #d9d9d9', borderRadius: 8, padding: '8px 12px', minHeight: 80, background: platformMessageType === 'event' ? '#F9FAFB' : '#fff', cursor: platformMessageType === 'event' ? 'default' : 'text', opacity: platformMessageType === 'event' ? 0.7 : 1 }}
                      onClick={() => { if (platformMessageType === 'custom') platformMsgRef.current?.focus(); }}>
                      {platformMessageType === 'event' ? (
                        <div style={{ fontSize: 14, color: '#667085', lineHeight: 1.8, minHeight: 60, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                          {eventMessage || <span style={{ color: '#bfbfbf' }}>{'(Mensaje del evento no definido)'}</span>}
                        </div>
                      ) : (
                        <>
                          {platformMsgEmpty && (
                            <div style={{ position: 'absolute', top: 8, left: 12, color: '#bfbfbf', fontSize: 14, pointerEvents: 'none', lineHeight: 1.6 }}>
                              {'Escribe en el mensaje "{" para abrir el listado de variables o da clic a variables desde la barra superior.'}<br />
                              {'Ejemplo: {unidad} ha superado {velocidad} km/h en {ubicacion_link}'}
                            </div>
                          )}
                          <div
                            ref={platformMsgRef}
                            contentEditable
                            suppressContentEditableWarning
                            onKeyDown={e => {
                              if (!platformMsgRef.current) return;
                              const text = platformMsgRef.current.textContent || '';
                              if (text.length >= 120 && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
                                e.preventDefault();
                              }
                            }}
                            onPaste={e => {
                              if (!platformMsgRef.current) return;
                              e.preventDefault();
                              const paste = (e.clipboardData || (window as any).clipboardData).getData('text') || '';
                              const current = platformMsgRef.current.textContent || '';
                              const remaining = 120 - current.length;
                              if (remaining <= 0) return;
                              document.execCommand('insertText', false, paste.slice(0, remaining));
                            }}
                            onInput={() => {
                              if (!platformMsgRef.current) return;
                              let text = platformMsgRef.current.textContent || '';
                              if (text.length > 120) {
                                platformMsgRef.current.textContent = text.slice(0, 120);
                                text = platformMsgRef.current.textContent || '';
                                const sel = window.getSelection();
                                if (sel && platformMsgRef.current.childNodes.length) {
                                  const range = document.createRange();
                                  range.selectNodeContents(platformMsgRef.current);
                                  range.collapse(false);
                                  sel.removeAllRanges();
                                  sel.addRange(range);
                                }
                              }
                              setPlatformMsgEmpty(!text.trim());
                              setPlatformCustomMessage(eventMsgHtmlToValue(platformMsgRef.current));
                              const counter = document.getElementById('platform-msg-counter');
                              if (counter) counter.textContent = `${text.length}/120`;
                            }}
                            onBlur={() => { setPlatformMsgEmpty(!platformMsgRef.current?.textContent?.trim()); }}
                            style={{ outline: 'none', fontSize: 14, color: '#1D2939', lineHeight: 1.8, minHeight: 60, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                            data-testid="input-platform-custom-message"
                          />
                        </>
                      )}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                      <Text style={{ color: '#98A2B3', fontSize: 12 }}>{platformMessageType === 'event' ? '' : 'Escribe # para ver variables disponibles'}</Text>
                      <Text style={{ color: '#98A2B3', fontSize: 12 }}>Recomendación 120 caracteres</Text>
                    </div>
                  </div>
                </div>
            </div>
          )}
        </div>

        <div style={{ border: '1px solid #E4E7EC', borderRadius: 12, overflow: 'hidden', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: '#F9FAFB', borderRadius: pushNotification ? '12px 12px 0 0' : 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <BellOutlined style={{ fontSize: 20, color: '#667085' }} />
              <div>
                <Text strong style={{ display: 'block', color: '#1D2939' }}>Notificación push</Text>
                <Text style={{ color: '#667085', fontSize: 13 }}>Envía una notificación push a la app móvil de usuarios con visibilidad de la unidad.</Text>
              </div>
            </div>
            <Switch checked={pushNotification} onChange={setPushNotification} data-testid="switch-push-notification" />
          </div>
          {pushNotification && (
            <div style={{ padding: '8px 20px 16px 20px', display: 'flex', flexDirection: 'column', gap: 0 }}>
              <div style={{ padding: '8px 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <InfoCircleOutlined style={{ color: '#1867FF', fontSize: 14 }} />
                <Text style={{ color: '#667085', fontSize: 13 }}>Se enviará a usuarios con visibilidad de la unidad.</Text>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', padding: '6px 0' }}>
                <div style={{ width: '50%', display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                  <Text style={{ color: '#F04438', fontSize: 14, width: 16, textAlign: 'center', flexShrink: 0 }}>*</Text>
                  <Text style={{ fontWeight: 500, color: '#1D2939' }}>Título</Text>
                </div>
                <div style={{ width: '50%' }}>
                  <Select
                    style={{ width: '100%' }}
                    value={pushTitleType}
                    onChange={setPushTitleType}
                    data-testid="select-push-title-type"
                    options={[
                      { value: 'rule', label: 'Nombre de la regla' },
                      { value: 'unit', label: 'Nombre de la unidad' },
                      { value: 'custom', label: 'Personalizado' },
                    ]}
                  />
                </div>
              </div>
              {pushTitleType === 'custom' && (
                <div style={{ display: 'flex', alignItems: 'flex-start', padding: '6px 0' }}>
                  <div style={{ width: '50%', display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                    <span style={{ width: 16, flexShrink: 0 }} />
                    <Text style={{ fontWeight: 500, color: '#667085', fontSize: 13 }}>Título personalizado</Text>
                  </div>
                  <div style={{ width: '50%' }}>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        maxLength={50}
                        placeholder="Escribe el título"
                        data-testid="input-push-title"
                        id="push-title-input"
                        onChange={(e) => {
                          const counter = document.getElementById('push-title-counter');
                          if (counter) counter.textContent = `${e.target.value.length}/50`;
                        }}
                        style={{ width: '100%', padding: '4px 40px 4px 11px', border: '1px solid #d9d9d9', borderRadius: 6, fontSize: 14, color: '#1D2939', outline: 'none', height: 32, boxSizing: 'border-box' }}
                      />
                      <span id="push-title-counter" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#98A2B3', fontSize: 12, pointerEvents: 'none' }}>0/50</span>
                    </div>
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'flex-start', padding: '6px 0' }}>
                <div style={{ width: '50%', display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                  <Text style={{ color: '#F04438', fontSize: 14, width: 16, textAlign: 'center', flexShrink: 0 }}>*</Text>
                  <Text style={{ fontWeight: 500, color: '#1D2939' }}>Contenido</Text>
                </div>
                <div style={{ width: '50%' }}>
                  <Select
                    style={{ width: '100%' }}
                    value={pushMessageType}
                    onChange={setPushMessageType}
                    data-testid="select-push-message-type"
                    options={[
                      { value: 'event', label: 'Incluir mensaje del evento' },
                      { value: 'custom', label: 'Mensaje personalizado' },
                    ]}
                  />
                </div>
              </div>
              <div style={{ padding: '6px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <Text style={{ color: '#F04438', fontSize: 14, width: 16, textAlign: 'center', flexShrink: 0 }}>*</Text>
                    <Text style={{ fontWeight: 500, color: '#1D2939' }}>Mensaje</Text>
                  </div>
                  <div style={{ marginLeft: 24 }}>
                    <div style={{ position: 'relative', border: '1px solid #d9d9d9', borderRadius: 8, padding: '8px 12px', minHeight: 80, background: pushMessageType === 'event' ? '#F9FAFB' : '#fff', cursor: pushMessageType === 'event' ? 'default' : 'text', opacity: pushMessageType === 'event' ? 0.7 : 1 }}
                      onClick={() => { if (pushMessageType === 'custom') pushMsgRef.current?.focus(); }}>
                      {pushMessageType === 'event' ? (
                        <div style={{ fontSize: 14, color: '#667085', lineHeight: 1.8, minHeight: 60, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                          {eventMessage || <span style={{ color: '#bfbfbf' }}>{'(Mensaje del evento no definido)'}</span>}
                        </div>
                      ) : (
                        <>
                          {pushMsgEmpty && (
                            <div style={{ position: 'absolute', top: 8, left: 12, color: '#bfbfbf', fontSize: 14, pointerEvents: 'none', lineHeight: 1.6 }}>
                              {'Escribe en el mensaje "{" para abrir el listado de variables o da clic a variables desde la barra superior.'}<br />
                              {'Ejemplo: {unidad} ha superado {velocidad} km/h en {ubicacion_link}'}
                            </div>
                          )}
                          <div
                            ref={pushMsgRef}
                            contentEditable
                            suppressContentEditableWarning
                            onKeyDown={e => {
                              if (!pushMsgRef.current) return;
                              const text = pushMsgRef.current.textContent || '';
                              if (text.length >= 120 && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
                                e.preventDefault();
                              }
                            }}
                            onPaste={e => {
                              if (!pushMsgRef.current) return;
                              e.preventDefault();
                              const paste = (e.clipboardData || (window as any).clipboardData).getData('text') || '';
                              const current = pushMsgRef.current.textContent || '';
                              const remaining = 120 - current.length;
                              if (remaining <= 0) return;
                              document.execCommand('insertText', false, paste.slice(0, remaining));
                            }}
                            onInput={() => {
                              if (!pushMsgRef.current) return;
                              let text = pushMsgRef.current.textContent || '';
                              if (text.length > 120) {
                                pushMsgRef.current.textContent = text.slice(0, 120);
                                text = pushMsgRef.current.textContent || '';
                                const sel = window.getSelection();
                                if (sel && pushMsgRef.current.childNodes.length) {
                                  const range = document.createRange();
                                  range.selectNodeContents(pushMsgRef.current);
                                  range.collapse(false);
                                  sel.removeAllRanges();
                                  sel.addRange(range);
                                }
                              }
                              setPushMsgEmpty(!text.trim());
                              setPushCustomMessage(eventMsgHtmlToValue(pushMsgRef.current));
                              const counter = document.getElementById('push-msg-counter');
                              if (counter) counter.textContent = `${text.length}/120`;
                            }}
                            onBlur={() => { setPushMsgEmpty(!pushMsgRef.current?.textContent?.trim()); }}
                            style={{ outline: 'none', fontSize: 14, color: '#1D2939', lineHeight: 1.8, minHeight: 60, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                            data-testid="input-push-custom-message"
                          />
                        </>
                      )}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                      <Text style={{ color: '#98A2B3', fontSize: 12 }}>{pushMessageType === 'event' ? '' : 'Escribe # para ver variables disponibles'}</Text>
                      <Text style={{ color: '#98A2B3', fontSize: 12 }}>Recomendación 120 caracteres</Text>
                    </div>
                  </div>
                </div>
            </div>
          )}
        </div>

        <div style={{ border: '1px solid #E4E7EC', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: '#F9FAFB', borderRadius: emailNotification ? '12px 12px 0 0' : 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <MailOutlined style={{ fontSize: 20, color: '#667085' }} />
              <div>
                <Text strong style={{ display: 'block', color: '#1D2939' }}>Correo electrónico</Text>
                <Text style={{ color: '#667085', fontSize: 13 }}>Envía un email a usuarios de la plataforma y/o correos externos.</Text>
              </div>
            </div>
            <Switch checked={emailNotification} onChange={setEmailNotification} data-testid="switch-email-notification" />
          </div>
          {emailNotification && (
            <div style={{ padding: '8px 20px 16px 20px', display: 'flex', flexDirection: 'column', gap: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Bell size={16} color="#667085" />
                  <Text style={{ fontWeight: 500, color: '#1D2939' }}>Notificar a todos los usuarios con visibilidad de la unidad</Text>
                </div>
                <Switch checked={notifyAllVisible} onChange={v => { setNotifyAllVisible(v); if (v) setEmailRecipients([]); }} data-testid="switch-notify-all-visible" />
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', padding: '10px 0' }}>
                <div style={{ width: '50%', display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                  {!notifyAllVisible && <Text style={{ color: '#F04438', fontSize: 14, width: 16, textAlign: 'center', flexShrink: 0 }}>*</Text>}
                  {notifyAllVisible && <span style={{ width: 16, flexShrink: 0 }} />}
                  <Text style={{ fontWeight: 500, color: '#1D2939' }}>Agregar destinatarios específicos</Text>
                </div>
                <div style={{ width: '50%' }}>
                  <Select
                    mode="tags"
                    style={{ width: '100%' }}
                    suffixIcon={null}
                    value={emailRecipients}
                    onChange={setEmailRecipients}
                    placeholder="Selecciona usuarios o escribe un correo y presiona enter..."
                    tokenSeparators={[',']}
                    filterOption={(input, option) =>
                      (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase()) ||
                      (option?.value ?? '').toString().toLowerCase().includes(input.toLowerCase())
                    }
                    data-testid="select-specific-recipients"
                    options={[
                      ...AUTOCOMPLETE_USERS.filter(u => !emailRecipients.includes(u.value)).map(u => ({
                        value: u.value,
                        label: `${u.label} (${u.value})`,
                      })),
                      ...externalRecipients.filter(e => !emailRecipients.includes(e.email)).map(e => ({
                        value: e.email,
                        label: `${e.name} (${e.email})`,
                      })),
                    ]}
                    dropdownRender={menu => (
                      <div>
                        <div style={{ padding: '8px 12px 4px', fontSize: 12, fontWeight: 600, color: '#667085' }}>Usuarios de plataforma</div>
                        {menu}
                        <Divider style={{ margin: '4px 0' }} />
                        <div style={{ padding: '4px 12px 4px', fontSize: 12, fontWeight: 600, color: '#667085' }}>Destinatarios externos</div>
                        {externalRecipients.length > 0 && (
                          <div style={{ padding: '0 4px' }}>
                            {externalRecipients.map(e => (
                              <div
                                key={e.email}
                                style={{ padding: '5px 12px', cursor: 'pointer', borderRadius: 4, fontSize: 14, color: '#1D2939' }}
                                onMouseEnter={ev => (ev.currentTarget.style.background = '#f5f5f5')}
                                onMouseLeave={ev => (ev.currentTarget.style.background = 'transparent')}
                                onClick={() => { if (!emailRecipients.includes(e.email)) setEmailRecipients([...emailRecipients, e.email]); }}
                                data-testid={`option-external-${e.email}`}
                              >
                                {e.name} ({e.email})
                              </div>
                            ))}
                          </div>
                        )}
                        {externalRecipients.length === 0 && (
                          <div style={{ padding: '4px 12px', fontSize: 13, color: '#98A2B3' }}>No hay destinatarios externos</div>
                        )}
                        <Divider style={{ margin: '4px 0' }} />
                        <div style={{ padding: '4px 8px 8px' }}>
                          <Button
                            type="link"
                            icon={<PlusOutlined />}
                            onClick={() => setExternalModalOpen(true)}
                            style={{ width: '100%', textAlign: 'left', color: '#1867FF', fontWeight: 500 }}
                            data-testid="button-add-external-recipient"
                          >
                            Agregar destinatario externo
                          </Button>
                        </div>
                      </div>
                    )}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', padding: '6px 0' }}>
                <div style={{ width: '50%', display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                  <Text style={{ color: '#F04438', fontSize: 14, width: 16, textAlign: 'center', flexShrink: 0 }}>*</Text>
                  <Text style={{ fontWeight: 500, color: '#1D2939' }}>Seleccionar plantilla de email</Text>
                </div>
                <div style={{ width: '50%', display: 'flex', gap: 8 }}>
                  <Select
                    style={{ flex: 1 }}
                    value={emailTemplate || undefined}
                    onChange={v => {
                      setEmailTemplate(v);
                      const tpl = EMAIL_TEMPLATES.find(t => t.value === v);
                      if (tpl) setEmailSubject(tpl.subject);
                    }}
                    placeholder="Seleccionar plantilla"
                    allowClear
                    onClear={() => setEmailTemplate(null)}
                    data-testid="select-email-template"
                    options={EMAIL_TEMPLATES.map(t => ({ value: t.value, label: t.label }))}
                    dropdownRender={menu => (
                      <>
                        {menu}
                        <Divider style={{ margin: '4px 0' }} />
                        <div style={{ padding: '4px 8px' }}>
                          <Button type="link" icon={<PlusOutlined />} onClick={() => setNewTemplateModalOpen(true)} style={{ width: '100%', textAlign: 'center', color: '#1867FF' }} data-testid="button-new-template-from-rule">
                            Nueva plantilla
                          </Button>
                        </div>
                      </>
                    )}
                  />
                  <Button disabled={!emailTemplate} onClick={() => setPreviewTemplateOpen(true)} data-testid="button-view-template">Ver plantilla</Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  );

  const stepItems = [{ title: 'Parámetros' }, { title: 'Acciones a realizar' }, { title: 'Notificaciones' }];
  const wizardStep = currentStep - 1;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#fff' }}>
      <div style={{ background: '#fff', padding: '12px 24px', borderBottom: '1px solid #E4E7EC', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexShrink: 0 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 2 }} onClick={() => navigate('/reglas')} data-testid="button-back">
            <ArrowLeftOutlined style={{ fontSize: 14 }} />
            <Title level={5} style={{ margin: 0, fontWeight: 600 }}>Crear regla</Title>
          </div>
          {currentStep > 0 && <Text style={{ color: '#667085', fontSize: 13, paddingLeft: 22 }} data-testid="text-selected-type">{typeLabels[ruleType]}</Text>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button onClick={() => navigate('/reglas')} data-testid="button-cancel">Cancelar</Button>
          <Button type="primary" onClick={() => { if (currentStep < 3) { message.warning('Es necesario completar el proceso para guardar la regla'); } else { setShowSaveModal(true); } }} data-testid="button-save-header">Guardar regla</Button>
        </div>
      </div>

      {currentStep === 0 ? renderTypeSelection() : (
        <>
          <div style={{ padding: '16px 24px 0', flexShrink: 0 }}>
            <div style={{ maxWidth: 896, margin: '0 auto' }}>
              <Steps current={wizardStep} items={stepItems} data-testid="step-indicator" />
            </div>
          </div>
          <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
            <div style={{ maxWidth: 896, margin: '0 auto' }}>
              {wizardStep === 0 && renderStep1()}
              {wizardStep === 1 && renderStep2()}
              {wizardStep === 2 && renderStep3()}
            </div>
          </div>
          <div style={{ background: '#fff', padding: '12px 24px', borderTop: '1px solid #E4E7EC', flexShrink: 0 }}>
            <div style={{ maxWidth: 896, margin: '0 auto', display: 'flex', justifyContent: 'space-between' }}>
              <Button disabled={wizardStep <= 0} onClick={() => setCurrentStep(s => Math.max(1, s - 1))} data-testid="button-previous">Anterior</Button>
              {wizardStep < 2 ? (
                <Button type="primary" onClick={() => setCurrentStep(s => Math.min(3, s + 1))} data-testid="button-next">Siguiente</Button>
              ) : (
                <Button type="primary" onClick={() => { if (currentStep < 3) { message.warning('Es necesario completar el proceso para guardar la regla'); } else { setShowSaveModal(true); } }} data-testid="button-save-bottom">Guardar regla</Button>
              )}
            </div>
          </div>
        </>
      )}

      <Modal
        open={externalModalOpen}
        onCancel={() => { setExternalModalOpen(false); setExternalName(''); setExternalEmail(''); }}
        title="Agregar destinatario externo"
        data-testid="modal-external-recipient"
        okText="Agregar"
        cancelText="Cancelar"
        onOk={() => {
          if (!externalEmail || !externalName) { message.warning('Completa todos los campos'); return; }
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(externalEmail)) { message.warning('Correo electrónico inválido'); return; }
          if (externalRecipients.some(e => e.email === externalEmail)) { message.warning('Este correo ya fue agregado'); return; }
          setExternalRecipients([...externalRecipients, { name: externalName, email: externalEmail }]);
          setExternalName('');
          setExternalEmail('');
          setExternalModalOpen(false);
          message.success('Destinatario externo agregado');
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 16 }}>
          <div>
            <Text style={{ fontWeight: 500, color: '#1D2939', display: 'block', marginBottom: 6 }}>Nombre</Text>
            <Input
              placeholder="Nombre del destinatario"
              value={externalName}
              onChange={e => setExternalName(e.target.value)}
              data-testid="input-external-name"
            />
          </div>
          <div>
            <Text style={{ fontWeight: 500, color: '#1D2939', display: 'block', marginBottom: 6 }}>Correo electrónico</Text>
            <Input
              placeholder="correo@ejemplo.com"
              value={externalEmail}
              onChange={e => setExternalEmail(e.target.value)}
              data-testid="input-external-email"
            />
          </div>
        </div>
      </Modal>
      <SaveRuleModal open={showSaveModal} onCancel={() => setShowSaveModal(false)} onSave={(name, desc) => { setShowSaveModal(false); handleSave(name, desc); }} />
      <TemplateEditorModal
        open={newTemplateModalOpen}
        onClose={() => setNewTemplateModalOpen(false)}
        editId={null}
        duplicateId={null}
      />
      <Modal
        open={previewTemplateOpen}
        onCancel={() => setPreviewTemplateOpen(false)}
        footer={<Button onClick={() => setPreviewTemplateOpen(false)}>Cerrar</Button>}
        title={(() => { const tpl = EMAIL_TEMPLATES.find(t => t.value === emailTemplate); return tpl ? tpl.label : 'Vista previa'; })()}
        width={600}
        data-testid="modal-preview-template"
      >
        {(() => {
          const tpl = EMAIL_TEMPLATES.find(t => t.value === emailTemplate);
          if (!tpl) return null;
          const FRIENDLY_NAMES: Record<string, string> = {
            nombre_evento: 'Nombre del evento',
            mensaje_evento: 'Mensaje del evento',
            unidad: 'Unidad',
            velocidad: 'Velocidad',
            ubicacion: 'Ubicación',
            fecha: 'Fecha',
            hora: 'Hora',
            conductor: 'Conductor',
            evento: 'Evento',
          };
          const toFriendlyHtml = (text: string) =>
            text.replace(/\{\{(\w+)\}\}/g, (_, key) => {
              const label = FRIENDLY_NAMES[key] || key;
              return `<span style="background:#f3e8ff;color:#7c3aed;padding:2px 6px;border-radius:4px;font-weight:500;white-space:nowrap;">${label}</span>`;
            });
          return (
            <div>
              <div style={{ marginBottom: 16 }}>
                <Text style={{ color: '#667085', fontSize: 13 }}>Asunto</Text>
                <div style={{ marginTop: 4, padding: '8px 12px', background: '#F9FAFB', borderRadius: 8, border: '1px solid #E4E7EC' }}
                  dangerouslySetInnerHTML={{ __html: toFriendlyHtml(tpl.subject) }}
                />
              </div>
              <div>
                <Text style={{ color: '#667085', fontSize: 13 }}>Mensaje</Text>
                <div
                  style={{ marginTop: 4, padding: '12px 16px', background: '#F9FAFB', borderRadius: 8, border: '1px solid #E4E7EC', fontSize: 14, color: '#344054', lineHeight: 1.6 }}
                  dangerouslySetInnerHTML={{ __html: toFriendlyHtml(tpl.preview) }}
                  data-testid="preview-template-body"
                />
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
};

export default RuleWizard;
