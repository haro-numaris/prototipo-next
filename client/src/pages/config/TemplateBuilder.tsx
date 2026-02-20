import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { Button, Input, Switch, Typography, Collapse, Tooltip, Select, InputNumber, Divider, message, Dropdown, Modal, Radio, Segmented, Badge, Drawer } from 'antd';
import {
  DeleteOutlined, CopyOutlined, PlusOutlined, HolderOutlined,
  LockOutlined, SettingOutlined, ArrowLeftOutlined,
  CloseOutlined, CaretRightFilled, MoreOutlined, SearchOutlined,
  ExclamationCircleOutlined, WarningOutlined, MenuOutlined
} from '@ant-design/icons';
import {
  Type, AlignLeft, Hash, Calendar, Clock, CheckSquare,
  ChevronDown, CircleDot, ListChecks, Mail, Phone, Link2,
  DollarSign, Ruler, MapPin, Percent
} from 'lucide-react';
import {
  DndContext, closestCenter, DragEndEvent, DragStartEvent, DragOverlay,
  useSensor, useSensors, PointerSensor, DragOverEvent
} from '@dnd-kit/core';
import {
  SortableContext, verticalListSortingStrategy, useSortable,
  arrayMove
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { FieldDefinition, FieldType, SectionDefinition, FieldSettings } from '../../lib/customModulesStore';
import type { RelatedListDefinition, CustomModuleData } from '../../lib/customModulesStore';
import { useCustomModulesStore } from '../../lib/customModulesStore';

const { Text, Title } = Typography;

const MAX_FIELDS = 200;
const WARN_FIELDS = 160;
const PROFILES = ['Administrador', 'Estándar'];

const generateKey = (label: string) =>
  label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

const uid = () => `f_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
const suid = () => `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text: 'Campo de texto', textarea: 'Texto multilínea', number: 'Número',
  date: 'Fecha', datetime: 'Fecha y hora', checkbox: 'Casilla',
  select: 'Lista de selección', radio: 'Opción múltiple', multiselect: 'Selección múltiple',
  email: 'Email', phone: 'Teléfono', url: 'URL',
  currency: 'Moneda', measure: 'Medida', distance: 'Distancia', percentage: 'Porcentaje',
};

const FIELD_ICON_CONFIG: Record<string, { icon: React.ComponentType<any>; bg: string; color: string }> = {
  text: { icon: Type, bg: '#EFF4FF', color: '#3B82F6' },
  textarea: { icon: AlignLeft, bg: '#F0EAFF', color: '#8B5CF6' },
  number: { icon: Hash, bg: '#EFF4FF', color: '#3B82F6' },
  date: { icon: Calendar, bg: '#ECFDF3', color: '#10B981' },
  datetime: { icon: Clock, bg: '#ECFDF3', color: '#10B981' },
  checkbox: { icon: CheckSquare, bg: '#F0EAFF', color: '#8B5CF6' },
  select: { icon: ChevronDown, bg: '#FFF4E5', color: '#F59E0B' },
  radio: { icon: CircleDot, bg: '#FFF4E5', color: '#F59E0B' },
  multiselect: { icon: ListChecks, bg: '#FFF4E5', color: '#F59E0B' },
  email: { icon: Mail, bg: '#EFF4FF', color: '#3B82F6' },
  phone: { icon: Phone, bg: '#EFF4FF', color: '#3B82F6' },
  url: { icon: Link2, bg: '#EFF4FF', color: '#3B82F6' },
  currency: { icon: DollarSign, bg: '#ECFDF3', color: '#10B981' },
  measure: { icon: Ruler, bg: '#ECFDF3', color: '#10B981' },
  distance: { icon: MapPin, bg: '#ECFDF3', color: '#10B981' },
  percentage: { icon: Percent, bg: '#ECFDF3', color: '#10B981' },
};

function FieldIcon({ type, size = 32 }: { type: string; size?: number }) {
  const config = FIELD_ICON_CONFIG[type] || { icon: Hash, bg: '#f0f0f0', color: '#999' };
  const IconComp = config.icon;
  const iconSize = Math.round(size * 0.5);
  return (
    <div style={{
      width: size, height: size, borderRadius: 8, background: config.bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <IconComp size={iconSize} color={config.color} strokeWidth={2} />
    </div>
  );
}

interface CatalogItem {
  type: FieldType;
  label: string;
  defaultSettings?: Partial<FieldSettings>;
  defaultRequired?: boolean;
  defaultLabel?: string;
  defaultKey?: string;
  colSpan?: 1 | 2;
}

interface CatalogCategory {
  name: string;
  items: CatalogItem[];
  locked?: boolean;
}

const PANEL_WIDTH_KEY = 'templateBuilder_panelWidth';
const PANEL_CUSTOM_KEY = 'templateBuilder_panelCustom';
const RECENT_FIELDS_KEY = 'templateBuilder_recentFields';
const MOBILE_BREAKPOINT = 768;
const RESIZE_MIN = 240;
const RESIZE_MAX = 520;

function getResponsiveWidth(vw: number): number {
  if (vw >= 1200) return Math.max(280, Math.min(420, Math.round(vw * 0.24)));
  if (vw >= 992) return Math.max(260, Math.min(400, Math.round(vw * 0.26)));
  if (vw >= MOBILE_BREAKPOINT) return Math.max(240, Math.min(360, Math.round(vw * 0.30)));
  return 0;
}

function hasCustomWidth(): boolean {
  try { return localStorage.getItem(PANEL_CUSTOM_KEY) === '1'; } catch { return false; }
}
function getStoredPanelWidth(): number {
  try { const v = localStorage.getItem(PANEL_WIDTH_KEY); return v ? Math.max(RESIZE_MIN, Math.min(RESIZE_MAX, parseInt(v, 10))) : 340; } catch { return 340; }
}
function setStoredPanelWidth(w: number) {
  try { localStorage.setItem(PANEL_WIDTH_KEY, String(w)); localStorage.setItem(PANEL_CUSTOM_KEY, '1'); } catch {}
}
function getStoredRecents(): string[] {
  try { const v = localStorage.getItem(RECENT_FIELDS_KEY); return v ? JSON.parse(v) : []; } catch { return []; }
}
function addToRecents(type: string) {
  try {
    const recents = getStoredRecents().filter(t => t !== type);
    recents.unshift(type);
    localStorage.setItem(RECENT_FIELDS_KEY, JSON.stringify(recents.slice(0, 6)));
  } catch {}
}

const CATALOG: CatalogCategory[] = [
  {
    name: 'Básicos',
    items: [
      { type: 'text', label: 'Campo de texto' },
      { type: 'textarea', label: 'Texto multilínea', colSpan: 2 },
      { type: 'number', label: 'Número' },
      { type: 'date', label: 'Fecha' },
      { type: 'datetime', label: 'Fecha y hora' },
      { type: 'checkbox', label: 'Checkbox' },
    ],
  },
  {
    name: 'Selección',
    items: [
      { type: 'select', label: 'Lista de selección' },
      { type: 'radio', label: 'Opción múltiple' },
      { type: 'multiselect', label: 'Selección múltiple' },
    ],
  },
  {
    name: 'Contacto',
    items: [
      { type: 'email', label: 'Email' },
      { type: 'phone', label: 'Teléfono' },
      { type: 'url', label: 'URL' },
    ],
  },
  {
    name: 'Avanzados',
    items: [
      { type: 'currency', label: 'Moneda', defaultSettings: { prefix: '$', suffix: 'MXN', decimals: 2 } },
      { type: 'measure', label: 'Medida', defaultSettings: { unit: 'm', decimals: 2 } },
      { type: 'distance', label: 'Distancia', defaultSettings: { distanceUnit: 'km', decimals: 2 } },
      { type: 'percentage', label: 'Porcentaje', defaultSettings: { decimals: 1, min: 0, max: 100 } },
    ],
  },
  {
    name: 'Telemetría',
    items: [
      { type: 'datetime', label: 'Fecha/hora telemetría', defaultRequired: true, defaultLabel: 'Fecha/hora telemetría', defaultKey: 'telemetria_datetime' },
      { type: 'number', label: 'Latitud', defaultSettings: { decimals: 6 }, defaultLabel: 'Latitud', defaultKey: 'latitud' },
      { type: 'number', label: 'Longitud', defaultSettings: { decimals: 6 }, defaultLabel: 'Longitud', defaultKey: 'longitud' },
      { type: 'measure', label: 'Altitud', defaultSettings: { unit: 'm', decimals: 1 }, defaultLabel: 'Altitud', defaultKey: 'altitud' },
      { type: 'measure', label: 'Velocidad', defaultSettings: { unit: 'km/h', decimals: 1 }, defaultLabel: 'Velocidad', defaultKey: 'velocidad' },
      { type: 'measure', label: 'Rumbo', defaultSettings: { unit: '°', decimals: 1 }, defaultLabel: 'Rumbo', defaultKey: 'rumbo' },
      { type: 'distance', label: 'Odómetro', defaultSettings: { distanceUnit: 'km', decimals: 1 }, defaultLabel: 'Odómetro', defaultKey: 'odometro' },
      { type: 'measure', label: 'Horas de motor', defaultSettings: { unit: 'h', decimals: 1 }, defaultLabel: 'Horas de motor', defaultKey: 'horas_motor' },
      { type: 'checkbox', label: 'Ignición', defaultLabel: 'Ignición', defaultKey: 'ignicion' },
      { type: 'number', label: 'RPM motor', defaultSettings: { decimals: 0 }, defaultLabel: 'RPM motor', defaultKey: 'rpm_motor' },
      { type: 'percentage', label: 'Nivel de combustible', defaultSettings: { decimals: 1, min: 0, max: 100 }, defaultLabel: 'Nivel de combustible', defaultKey: 'nivel_combustible' },
      { type: 'measure', label: 'Voltaje batería', defaultSettings: { unit: 'V', decimals: 2 }, defaultLabel: 'Voltaje batería', defaultKey: 'voltaje_bateria' },
      { type: 'measure', label: 'Temperatura', defaultSettings: { unit: '°C', decimals: 1 }, defaultLabel: 'Temperatura', defaultKey: 'temperatura' },
      { type: 'number', label: 'Señal GSM', defaultSettings: { decimals: 0 }, defaultLabel: 'Señal GSM', defaultKey: 'senal_gsm' },
      { type: 'number', label: 'Satélites', defaultSettings: { decimals: 0 }, defaultLabel: 'Satélites', defaultKey: 'satelites' },
      { type: 'number', label: 'HDOP', defaultSettings: { decimals: 2 }, defaultLabel: 'HDOP', defaultKey: 'hdop' },
    ],
  },
];

const SYSTEM_FIELDS: FieldDefinition[] = [
  { id: 'sys_created_by', label: 'Creado por', key: 'sys_created_by', type: 'text', required: false, locked: true },
  { id: 'sys_modified_by', label: 'Modificado por', key: 'sys_modified_by', type: 'text', required: false, locked: true },
  { id: 'sys_created_at', label: 'Fecha de creación', key: 'sys_created_at', type: 'datetime', required: false, locked: true },
  { id: 'sys_modified_at', label: 'Fecha de modificación', key: 'sys_modified_at', type: 'datetime', required: false, locked: true },
];

const SYSTEM_SECTION: SectionDefinition = {
  id: 'section_system',
  name: 'Información de sistema',
  locked: true,
  order: 9999,
  fields: SYSTEM_FIELDS,
};

function createFieldFromCatalog(item: CatalogItem): FieldDefinition {
  return {
    id: uid(),
    label: item.defaultLabel || '',
    key: item.defaultKey || '',
    type: item.type,
    required: item.defaultRequired || false,
    options: (item.type === 'select' || item.type === 'radio' || item.type === 'multiselect') ? [] : undefined,
    settings: item.defaultSettings ? { ...item.defaultSettings } : {},
    colSpan: item.colSpan || 1,
  };
}

function createTelemetrySection(): SectionDefinition {
  const telemetryItems = CATALOG.find(c => c.name === 'Telemetría')!.items;
  return {
    id: suid(),
    name: 'Telemetría',
    order: 0,
    columns: 2,
    fields: telemetryItems.map(item => createFieldFromCatalog(item)),
  };
}

function hasRestrictedPermissions(field: FieldDefinition): boolean {
  if (!field.permissions) return false;
  return Object.values(field.permissions).some(v => v !== 'read_write');
}

const NO_DUPLICATES_TYPES: FieldType[] = ['text', 'email', 'phone', 'url'];

interface SortableFieldCardProps {
  field: FieldDefinition;
  sectionId: string;
  isSelected: boolean;
  hasError: boolean;
  onClick: () => void;
  onMenuAction: (action: string) => void;
}

function SortableFieldCard({ field, sectionId, isSelected, hasError, onClick, onMenuAction }: SortableFieldCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.id,
    data: { type: 'field', sectionId },
  });

  const borderColor = isSelected ? '#1867FF' : hasError ? '#F04438' : '#E4E7EC';
  const borderWidth = isSelected || hasError ? 2 : 1;

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    border: `${borderWidth}px solid ${borderColor}`,
    borderRadius: 10,
    padding: '10px 12px',
    background: field.locked ? '#F9FAFB' : hasError ? '#FFF5F5' : '#fff',
    cursor: field.locked ? 'default' : 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
  };

  const menuItems = field.locked ? [] : [
    { key: 'edit', label: 'Editar propiedades' },
    { key: 'toggleRequired', label: field.required ? 'Quitar requerido' : 'Marcar como requerido' },
    ...(NO_DUPLICATES_TYPES.includes(field.type) ? [
      { key: 'toggleNoDuplicates', label: field.noDuplicates ? 'Permitir duplicados' : 'No permitir duplicados' },
    ] : []),
    { key: 'permissions', label: 'Permisos por perfil' },
    { type: 'divider' as const },
    { key: 'remove', label: 'Remover del formulario', danger: true },
  ];

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onClick}
      data-testid={`builder-field-${field.id}`}
    >
      {!field.locked && (
        <span {...attributes} {...listeners} style={{ cursor: 'grab', color: '#D0D5DD', display: 'flex' }}>
          <HolderOutlined />
        </span>
      )}
      {field.locked && <LockOutlined style={{ color: '#D0D5DD', fontSize: 12 }} />}
      <FieldIcon type={field.type} size={28} />
      <Text style={{ flex: 1, fontSize: 13, color: field.locked ? '#98A2B3' : '#344054', fontWeight: 500 }}>
        {field.label || <span style={{ color: hasError ? '#F04438' : '#D0D5DD', fontStyle: 'italic' }}>{hasError ? 'Campo sin título' : 'Sin nombre'}</span>}
      </Text>
      {hasRestrictedPermissions(field) && <LockOutlined style={{ color: '#F59E0B', fontSize: 11 }} />}
      {field.noDuplicates && <span style={{ color: '#8B5CF6', fontSize: 10, fontWeight: 600 }} title="No permite duplicados">⊘</span>}
      {hasError && <span style={{ color: '#F04438', fontSize: 12 }} title="Este campo tiene errores de validación">⚠</span>}
      {field.required && <span style={{ color: '#F04438', fontWeight: 600, fontSize: 14 }}>*</span>}
      {!field.locked && (
        <Dropdown
          menu={{ items: menuItems, onClick: ({ key, domEvent }) => { domEvent.stopPropagation(); onMenuAction(key); } }}
          trigger={['click']}
        >
          <Button
            type="text"
            size="small"
            icon={<MoreOutlined />}
            onClick={e => e.stopPropagation()}
            style={{ color: '#667085', minWidth: 24, width: 24, height: 24, padding: 0 }}
            data-testid={`field-menu-${field.id}`}
          />
        </Dropdown>
      )}
    </div>
  );
}

interface SortableSectionProps {
  section: SectionDefinition;
  selectedFieldId: string | null;
  allFields: FieldDefinition[];
  showErrors: boolean;
  onSelectField: (fieldId: string, sectionId: string) => void;
  onUpdateSectionName: (name: string) => void;
  onDeleteSection: () => void;
  onFieldMenuAction: (fieldId: string, action: string) => void;
  onSectionMenuAction: (action: string) => void;
  sectionNameInputRef?: React.RefObject<HTMLInputElement | null>;
}

function SortableSection({ section, selectedFieldId, allFields, showErrors, onSelectField, onUpdateSectionName, onDeleteSection, onFieldMenuAction, onSectionMenuAction, sectionNameInputRef }: SortableSectionProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
    data: { type: 'section' },
    disabled: section.locked,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    background: '#fff',
    borderRadius: 12,
    border: '1px solid #E4E7EC',
    marginBottom: 16,
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  };

  const fieldIds = section.fields.map(f => f.id);
  const cols = section.columns || 2;

  const sectionMenuItems = section.locked ? [] : [
    { key: 'toggleColumns', label: cols === 1 ? 'Dos columnas' : 'Una columna' },
    { key: 'rename', label: 'Renombrar sección' },
    { type: 'divider' as const },
    { key: 'delete', label: 'Eliminar sección', danger: true },
  ];

  return (
    <div ref={setNodeRef} style={style} data-testid={`builder-section-${section.id}`}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '12px 16px', borderBottom: '1px solid #F2F4F7',
        borderRadius: '12px 12px 0 0',
      }}>
        {!section.locked && (
          <span {...attributes} {...listeners} style={{ cursor: 'grab', color: '#D0D5DD', display: 'flex' }}>
            <HolderOutlined />
          </span>
        )}
        {section.locked && <LockOutlined style={{ color: '#D0D5DD' }} />}
        {section.locked ? (
          <Text strong style={{ flex: 1, color: '#667085', fontSize: 14 }}>{section.name}</Text>
        ) : (
          <Input
            ref={sectionNameInputRef as any}
            value={section.name}
            onChange={e => onUpdateSectionName(e.target.value)}
            placeholder="Título de la sección"
            variant="borderless"
            style={{ flex: 1, fontWeight: 600, fontSize: 14, color: '#344054' }}
            data-testid={`input-section-name-${section.id}`}
          />
        )}
        {!section.locked && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 11, color: '#98A2B3' }}>{cols === 1 ? '1 col' : '2 col'}</Text>
            <Dropdown
              menu={{ items: sectionMenuItems, onClick: ({ key }) => onSectionMenuAction(key) }}
              trigger={['click']}
            >
              <Button type="text" size="small" icon={<MoreOutlined />}
                style={{ color: '#667085', minWidth: 24, width: 24, height: 24, padding: 0 }}
                data-testid={`section-menu-${section.id}`} />
            </Dropdown>
          </div>
        )}
      </div>

      <div style={{ padding: 16, minHeight: 60 }}>
        <SortableContext items={fieldIds} strategy={verticalListSortingStrategy}>
          {section.fields.length === 0 ? (
            <div style={{
              border: '2px dashed #E4E7EC', borderRadius: 10, padding: '24px 0',
              textAlign: 'center', color: '#D0D5DD', fontSize: 13,
            }}>
              Arrastra campos aquí
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: cols === 1 ? '1fr' : '1fr 1fr', gap: 8 }}>
              {section.fields.map(field => (
                <div key={field.id} style={{ gridColumn: (cols === 2 && field.colSpan === 2) ? '1 / -1' : undefined }}>
                  <SortableFieldCard
                    field={field}
                    sectionId={section.id}
                    isSelected={selectedFieldId === field.id}
                    hasError={showErrors && !field.locked && hasFieldErrors(field, allFields)}
                    onClick={() => !field.locked && onSelectField(field.id, section.id)}
                    onMenuAction={(action) => onFieldMenuAction(field.id, action)}
                  />
                </div>
              ))}
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  );
}

interface FieldValidationErrors {
  label?: string;
  key?: string;
  keyDuplicate?: string;
  keyFormat?: string;
  minMaxChars?: string;
  minMaxValue?: string;
  options?: string;
}

function validateField(field: FieldDefinition, allFields: FieldDefinition[]): FieldValidationErrors {
  const errors: FieldValidationErrors = {};
  const settings = field.settings || {};

  if (!field.label || !field.label.trim()) {
    errors.label = 'El título del campo es obligatorio';
  }

  if (!field.key || !field.key.trim()) {
    errors.key = 'El identificador es obligatorio';
  } else if (!/^[a-z][a-z0-9_]*$/.test(field.key)) {
    errors.keyFormat = 'Solo letras minúsculas, números y guiones bajos. Debe iniciar con letra.';
  }

  const duplicateKey = allFields.find(f => f.id !== field.id && !f.locked && f.key === field.key && field.key);
  if (duplicateKey) {
    errors.keyDuplicate = `Ya existe otro campo con el identificador "${field.key}"`;
  }

  if (settings.minLength != null && settings.maxLength != null && settings.minLength > settings.maxLength) {
    errors.minMaxChars = 'El mínimo de caracteres no puede ser mayor al máximo';
  }

  if (settings.min != null && settings.max != null && settings.min > settings.max) {
    errors.minMaxValue = 'El valor mínimo no puede ser mayor al máximo';
  }

  if ((field.type === 'select' || field.type === 'radio' || field.type === 'multiselect') && field.required && (!field.options || field.options.length === 0)) {
    errors.options = 'Un campo requerido de selección necesita al menos una opción';
  }

  return errors;
}

function hasFieldErrors(field: FieldDefinition, allFields: FieldDefinition[]): boolean {
  const errors = validateField(field, allFields);
  return Object.keys(errors).length > 0;
}

function ValidationMessage({ message: msg, type = 'error' }: { message?: string; type?: 'error' | 'warning' }) {
  if (!msg) return null;
  const color = type === 'error' ? '#F04438' : '#F59E0B';
  const icon = type === 'error' ? '✗' : '⚠';
  return (
    <div style={{ fontSize: 11, color, marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
      <span>{icon}</span> {msg}
    </div>
  );
}

interface FieldSettingsPanelProps {
  field: FieldDefinition;
  allFields: FieldDefinition[];
  forceShowErrors?: boolean;
  onUpdate: (updates: Partial<FieldDefinition>) => void;
  onUpdateSettings: (updates: Partial<FieldSettings>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onClose: () => void;
}

function FieldSettingsPanel({ field, allFields, forceShowErrors, onUpdate, onUpdateSettings, onDuplicate, onDelete, onClose }: FieldSettingsPanelProps) {
  const settings = field.settings || {};
  const [regexTest, setRegexTest] = useState('');
  const [regexResult, setRegexResult] = useState<boolean | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const errors = useMemo(() => validateField(field, allFields), [field, allFields]);

  const markTouched = (fieldName: string) => setTouched(prev => ({ ...prev, [fieldName]: true }));

  const showError = (fieldName: string) => touched[fieldName] || !!forceShowErrors;

  React.useEffect(() => {
    setTouched({});
  }, [field.id]);

  const testRegex = () => {
    if (!settings.regex) return;
    try {
      const re = new RegExp(settings.regex);
      setRegexResult(re.test(regexTest));
    } catch {
      setRegexResult(false);
    }
  };

  const renderTypeSpecificSettings = () => {
    switch (field.type) {
      case 'text':
        return (
          <>
            <SettingRow label="Placeholder">
              <Input size="small" value={settings.placeholder || ''} onChange={e => onUpdateSettings({ placeholder: e.target.value })} style={{ borderRadius: 8 }} />
            </SettingRow>
            <Collapse
              size="small"
              ghost
              expandIcon={({ isActive }) => <CaretRightFilled rotate={isActive ? 90 : 0} style={{ fontSize: 10, color: '#667085' }} />}
              items={[{
                key: 'advanced',
                label: <Text style={{ fontSize: 13, color: '#344054', fontWeight: 500 }}>Configuración avanzada</Text>,
                children: (
                  <>
                    <SettingRow label="Mín. caracteres">
                      <InputNumber size="small" min={0} value={settings.minLength}
                        status={errors.minMaxChars ? 'error' : undefined}
                        onChange={v => onUpdateSettings({ minLength: v ?? undefined })} style={{ width: '100%', borderRadius: 8 }} />
                    </SettingRow>
                    <SettingRow label="Máx. caracteres">
                      <InputNumber size="small" min={0} value={settings.maxLength}
                        status={errors.minMaxChars ? 'error' : undefined}
                        onChange={v => onUpdateSettings({ maxLength: v ?? undefined })} style={{ width: '100%', borderRadius: 8 }} />
                      <ValidationMessage message={errors.minMaxChars} />
                    </SettingRow>
                    <SettingRow label="Expresión regular">
                      <Input size="small" value={settings.regex || ''} onChange={e => onUpdateSettings({ regex: e.target.value })} placeholder="Ej. ^[A-Z]+" style={{ borderRadius: 8 }} />
                    </SettingRow>
                    <div style={{ marginBottom: 12 }}>
                      <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Prueba tu expresión:</Text>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Input
                          size="small"
                          value={regexTest}
                          onChange={e => { setRegexTest(e.target.value); setRegexResult(null); }}
                          placeholder="Texto de prueba"
                          style={{ flex: 1, borderRadius: 8 }}
                        />
                        <Button size="small" type="primary" onClick={testRegex} disabled={!settings.regex}
                          style={{ borderRadius: 8, background: '#1867FF' }}>
                          ▶
                        </Button>
                      </div>
                      {regexResult !== null && (
                        <Text style={{ fontSize: 11, color: regexResult ? '#10B981' : '#F04438', marginTop: 4, display: 'block' }}>
                          {regexResult ? '✓ Coincide' : '✗ No coincide'}
                        </Text>
                      )}
                      <Text style={{ fontSize: 11, color: '#98A2B3', marginTop: 4, display: 'block' }}>
                        Algunos ejemplos de expresiones regulares
                      </Text>
                    </div>
                  </>
                ),
              }]}
            />
          </>
        );
      case 'textarea':
        return (
          <>
            <SettingRow label="Placeholder">
              <Input size="small" value={settings.placeholder || ''} onChange={e => onUpdateSettings({ placeholder: e.target.value })} style={{ borderRadius: 8 }} />
            </SettingRow>
            <Collapse
              size="small"
              ghost
              expandIcon={({ isActive }) => <CaretRightFilled rotate={isActive ? 90 : 0} style={{ fontSize: 10, color: '#667085' }} />}
              items={[{
                key: 'advanced',
                label: <Text style={{ fontSize: 13, color: '#344054', fontWeight: 500 }}>Configuración avanzada</Text>,
                children: (
                  <>
                    <SettingRow label="Mín. caracteres">
                      <InputNumber size="small" min={0} value={settings.minLength}
                        status={errors.minMaxChars ? 'error' : undefined}
                        onChange={v => onUpdateSettings({ minLength: v ?? undefined })} style={{ width: '100%', borderRadius: 8 }} />
                    </SettingRow>
                    <SettingRow label="Máx. caracteres">
                      <InputNumber size="small" min={0} value={settings.maxLength}
                        status={errors.minMaxChars ? 'error' : undefined}
                        onChange={v => onUpdateSettings({ maxLength: v ?? undefined })} style={{ width: '100%', borderRadius: 8 }} />
                      <ValidationMessage message={errors.minMaxChars} />
                    </SettingRow>
                  </>
                ),
              }]}
            />
          </>
        );
      case 'number':
        return (
          <>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Min:</Text>
                  <InputNumber size="small" value={settings.min}
                    status={errors.minMaxValue ? 'error' : undefined}
                    onChange={v => onUpdateSettings({ min: v ?? undefined })} style={{ width: '100%', borderRadius: 8 }} />
                </div>
                <div style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Max:</Text>
                  <InputNumber size="small" value={settings.max}
                    status={errors.minMaxValue ? 'error' : undefined}
                    onChange={v => onUpdateSettings({ max: v ?? undefined })} style={{ width: '100%', borderRadius: 8 }} />
                </div>
              </div>
              <ValidationMessage message={errors.minMaxValue} />
            </div>
            <SettingRow label="Decimales">
              <InputNumber size="small" min={0} max={10} value={settings.decimals ?? 0} onChange={v => onUpdateSettings({ decimals: v ?? 0 })} style={{ width: '100%', borderRadius: 8 }} />
            </SettingRow>
          </>
        );
      case 'currency':
        return (
          <>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Min:</Text>
                  <InputNumber size="small" value={settings.min}
                    status={errors.minMaxValue ? 'error' : undefined}
                    onChange={v => onUpdateSettings({ min: v ?? undefined })} style={{ width: '100%', borderRadius: 8 }} />
                </div>
                <div style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Max:</Text>
                  <InputNumber size="small" value={settings.max}
                    status={errors.minMaxValue ? 'error' : undefined}
                    onChange={v => onUpdateSettings({ max: v ?? undefined })} style={{ width: '100%', borderRadius: 8 }} />
                </div>
              </div>
              <ValidationMessage message={errors.minMaxValue} />
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Decimales:</Text>
                <InputNumber size="small" min={0} max={10} value={settings.decimals ?? 2} onChange={v => onUpdateSettings({ decimals: v ?? 2 })} style={{ width: '100%', borderRadius: 8 }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 1, paddingBottom: 1 }}>
                <Switch size="small" checked={field.required} onChange={v => onUpdate({ required: v })} />
                <Text style={{ fontSize: 12, color: '#667085' }}>Requerido</Text>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <div style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Prefijo:</Text>
                <Input size="small" value={settings.prefix ?? '$'} onChange={e => onUpdateSettings({ prefix: e.target.value })} style={{ borderRadius: 8 }} />
              </div>
              <div style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Sufijo:</Text>
                <Input size="small" value={settings.suffix ?? 'MXN'} onChange={e => onUpdateSettings({ suffix: e.target.value })} style={{ borderRadius: 8 }} />
              </div>
            </div>
          </>
        );
      case 'measure':
        return (
          <>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Min:</Text>
                  <InputNumber size="small" value={settings.min}
                    status={errors.minMaxValue ? 'error' : undefined}
                    onChange={v => onUpdateSettings({ min: v ?? undefined })} style={{ width: '100%', borderRadius: 8 }} />
                </div>
                <div style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Max:</Text>
                  <InputNumber size="small" value={settings.max}
                    status={errors.minMaxValue ? 'error' : undefined}
                    onChange={v => onUpdateSettings({ max: v ?? undefined })} style={{ width: '100%', borderRadius: 8 }} />
                </div>
              </div>
              <ValidationMessage message={errors.minMaxValue} />
            </div>
            <SettingRow label="Decimales">
              <InputNumber size="small" min={0} max={10} value={settings.decimals ?? 2} onChange={v => onUpdateSettings({ decimals: v ?? 2 })} style={{ width: '100%', borderRadius: 8 }} />
            </SettingRow>
            <SettingRow label="Unidad">
              <Input size="small" value={settings.unit || ''} onChange={e => onUpdateSettings({ unit: e.target.value })} placeholder="Ej. m, kg, h" style={{ borderRadius: 8 }} />
            </SettingRow>
          </>
        );
      case 'distance':
        return (
          <>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Min:</Text>
                  <InputNumber size="small" value={settings.min}
                    status={errors.minMaxValue ? 'error' : undefined}
                    onChange={v => onUpdateSettings({ min: v ?? undefined })} style={{ width: '100%', borderRadius: 8 }} />
                </div>
                <div style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Max:</Text>
                  <InputNumber size="small" value={settings.max}
                    status={errors.minMaxValue ? 'error' : undefined}
                    onChange={v => onUpdateSettings({ max: v ?? undefined })} style={{ width: '100%', borderRadius: 8 }} />
                </div>
              </div>
              <ValidationMessage message={errors.minMaxValue} />
            </div>
            <SettingRow label="Decimales">
              <InputNumber size="small" min={0} max={10} value={settings.decimals ?? 2} onChange={v => onUpdateSettings({ decimals: v ?? 2 })} style={{ width: '100%', borderRadius: 8 }} />
            </SettingRow>
            <SettingRow label="Unidad">
              <Select size="small" value={settings.distanceUnit || 'km'} onChange={v => onUpdateSettings({ distanceUnit: v })} style={{ width: '100%' }}
                options={[{ value: 'km', label: 'Kilómetros (km)' }, { value: 'mi', label: 'Millas (mi)' }, { value: 'm', label: 'Metros (m)' }]} />
            </SettingRow>
          </>
        );
      case 'percentage':
        return (
          <>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Min:</Text>
                  <InputNumber size="small" value={settings.min ?? 0}
                    status={errors.minMaxValue ? 'error' : undefined}
                    onChange={v => onUpdateSettings({ min: v ?? 0 })} style={{ width: '100%', borderRadius: 8 }} />
                </div>
                <div style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Max:</Text>
                  <InputNumber size="small" value={settings.max ?? 100}
                    status={errors.minMaxValue ? 'error' : undefined}
                    onChange={v => onUpdateSettings({ max: v ?? 100 })} style={{ width: '100%', borderRadius: 8 }} />
                </div>
              </div>
              <ValidationMessage message={errors.minMaxValue} />
            </div>
            <SettingRow label="Decimales">
              <InputNumber size="small" min={0} max={10} value={settings.decimals ?? 1} onChange={v => onUpdateSettings({ decimals: v ?? 1 })} style={{ width: '100%', borderRadius: 8 }} />
            </SettingRow>
          </>
        );
      case 'select':
      case 'radio':
        return (
          <>
            <SettingRow label="Opciones">
              <Select size="small" mode="tags" style={{ width: '100%' }} placeholder="Enter para agregar"
                status={errors.options ? 'warning' : undefined}
                value={field.options || []} onChange={vals => onUpdate({ options: vals })} />
              <ValidationMessage message={errors.options} type="warning" />
            </SettingRow>
            <SettingRow label="Valor por defecto">
              <Select size="small" allowClear style={{ width: '100%' }} placeholder="Seleccionar..."
                value={settings.defaultValue} onChange={v => onUpdateSettings({ defaultValue: v })}
                options={(field.options || []).map(o => ({ label: o, value: o }))} />
            </SettingRow>
          </>
        );
      case 'multiselect':
        return (
          <>
            <SettingRow label="Opciones">
              <Select size="small" mode="tags" style={{ width: '100%' }} placeholder="Enter para agregar"
                status={errors.options ? 'warning' : undefined}
                value={field.options || []} onChange={vals => onUpdate({ options: vals })} />
              <ValidationMessage message={errors.options} type="warning" />
            </SettingRow>
            <SettingRow label="Máx. selecciones">
              <InputNumber size="small" min={1} value={settings.maxSelections} onChange={v => onUpdateSettings({ maxSelections: v ?? undefined })} style={{ width: '100%', borderRadius: 8 }} />
            </SettingRow>
          </>
        );
      case 'email':
      case 'phone':
      case 'url':
        return (
          <SettingRow label="Placeholder">
            <Input size="small" value={settings.placeholder || ''} onChange={e => onUpdateSettings({ placeholder: e.target.value })} style={{ borderRadius: 8 }} />
          </SettingRow>
        );
      case 'date':
      case 'datetime':
        return (
          <Collapse
            size="small"
            ghost
            expandIcon={({ isActive }) => <CaretRightFilled rotate={isActive ? 90 : 0} style={{ fontSize: 10, color: '#667085' }} />}
            items={[{
              key: 'advanced',
              label: <Text style={{ fontSize: 13, color: '#344054', fontWeight: 500 }}>Configuración avanzada</Text>,
              children: (
                <>
                  <SettingRow label="Fecha mínima">
                    <Input size="small" type="date" value={settings.minDate || ''} onChange={e => onUpdateSettings({ minDate: e.target.value })} style={{ borderRadius: 8 }} />
                  </SettingRow>
                  <SettingRow label="Fecha máxima">
                    <Input size="small" type="date" value={settings.maxDate || ''} onChange={e => onUpdateSettings({ maxDate: e.target.value })} style={{ borderRadius: 8 }} />
                  </SettingRow>
                </>
              ),
            }]}
          />
        );
      case 'checkbox':
        return (
          <SettingRow label="Valor por defecto">
            <Switch size="small" checked={!!settings.defaultValue} onChange={v => onUpdateSettings({ defaultValue: v })} />
          </SettingRow>
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 20,
      }}>
        <Text strong style={{ fontSize: 14, color: '#344054' }}>Ajustes del campo</Text>
        <Text style={{ fontSize: 13, color: '#667085', fontWeight: 500 }}>{FIELD_TYPE_LABELS[field.type] || field.type}</Text>
      </div>

      <SettingRow label="Título del campo" required>
        <Input size="small" value={field.label}
          status={showError('label') && errors.label ? 'error' : undefined}
          onChange={e => {
            const newLabel = e.target.value;
            const updates: Partial<FieldDefinition> = { label: newLabel };
            if (!field.key || field.key === generateKey(field.label)) {
              updates.key = generateKey(newLabel);
            }
            onUpdate(updates);
          }}
          onBlur={() => markTouched('label')}
          data-testid="input-field-label-setting" style={{ borderRadius: 8 }} />
        {showError('label') && <ValidationMessage message={errors.label} />}
      </SettingRow>

      {field.type !== 'currency' && (
        <>
          <div style={{ marginBottom: 12 }}>
            <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>Identificador (key)</Text>
            <Input size="small" value={field.key}
              status={(showError('key') && (errors.key || errors.keyFormat || errors.keyDuplicate)) ? 'error' : undefined}
              onChange={e => { onUpdate({ key: e.target.value }); markTouched('key'); }}
              onBlur={() => markTouched('key')}
              data-testid="input-field-key-setting" style={{ fontFamily: 'monospace', fontSize: 12, borderRadius: 8 }} />
            {showError('key') && <ValidationMessage message={errors.key || errors.keyFormat} />}
            {showError('key') && errors.keyDuplicate && <ValidationMessage message={errors.keyDuplicate} type="warning" />}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Switch size="small" checked={field.required} onChange={v => onUpdate({ required: v })} />
            <Text style={{ fontSize: 12, color: '#667085' }}>Requerido</Text>
          </div>
        </>
      )}

      <Divider style={{ margin: '8px 0 12px' }} />

      {renderTypeSpecificSettings()}

      <SettingRow label="Valor predefinido">
        <Input size="small" value={(settings.defaultValue as string) || ''} onChange={e => onUpdateSettings({ defaultValue: e.target.value })}
          style={{ borderRadius: 8 }} placeholder="Valor inicial" />
      </SettingRow>

      <SettingRow label="Mensaje de ayuda">
        <Input size="small" value={settings.helpText || ''} onChange={e => onUpdateSettings({ helpText: e.target.value })}
          placeholder="Texto de ayuda para el usuario" style={{ borderRadius: 8 }} />
      </SettingRow>

      <Divider style={{ margin: '8px 0 12px' }} />

      <div style={{ display: 'flex', gap: 8 }}>
        <Button size="small" icon={<CopyOutlined />} onClick={onDuplicate} style={{ flex: 1, borderRadius: 8 }}>Duplicar</Button>
        <Button size="small" danger icon={<DeleteOutlined />} onClick={onDelete} style={{ flex: 1, borderRadius: 8 }}>Eliminar</Button>
      </div>
    </div>
  );
}

function SettingRow({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 4 }}>
        {label} {required && <span style={{ color: '#F04438' }}>*</span>}
      </Text>
      {children}
    </div>
  );
}

interface RelatedListSettingsPanelProps {
  relatedList: RelatedListDefinition;
  availableModules: CustomModuleData[];
  forceShowErrors?: boolean;
  onUpdate: (updates: Partial<RelatedListDefinition>) => void;
  onDelete: () => void;
  onClose: () => void;
}

function RelatedListSettingsPanel({ relatedList, availableModules, forceShowErrors, onUpdate, onDelete, onClose }: RelatedListSettingsPanelProps) {
  const { templates, fetchTemplates } = useCustomModulesStore();

  const sourceModuleTemplates = relatedList.sourceModuleId
    ? (templates[relatedList.sourceModuleId] || [])
    : [];

  React.useEffect(() => {
    if (relatedList.sourceModuleId && !templates[relatedList.sourceModuleId]) {
      fetchTemplates(relatedList.sourceModuleId);
    }
  }, [relatedList.sourceModuleId]);

  const sourceFields = useMemo(() => {
    if (sourceModuleTemplates.length === 0) return [];
    const tmpl = sourceModuleTemplates.find(t => t.isActive) || sourceModuleTemplates[0];
    if (tmpl.sections && tmpl.sections.length > 0) {
      return tmpl.sections.flatMap(s => s.fields.filter(f => !f.locked));
    }
    return (tmpl.fields || []).filter(f => !f.locked);
  }, [sourceModuleTemplates]);

  const lookupFields = sourceFields;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 20,
      }}>
        <Text strong style={{ fontSize: 14, color: '#344054' }}>Lista relacionada</Text>
        <div style={{
          width: 24, height: 24, borderRadius: 6, background: '#F5F3FF',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
        }}>🔗</div>
      </div>

      <SettingRow label="Título" required>
        <Input size="small" value={relatedList.title}
          status={forceShowErrors && !relatedList.title?.trim() ? 'error' : undefined}
          onChange={e => onUpdate({ title: e.target.value })}
          data-testid="input-related-list-title"
          style={{ borderRadius: 8 }} />
        {forceShowErrors && !relatedList.title?.trim() && <ValidationMessage message="El título es obligatorio" />}
      </SettingRow>

      <SettingRow label="Módulo origen" required>
        <Select
          size="small"
          style={{ width: '100%' }}
          status={forceShowErrors && !relatedList.sourceModuleId ? 'error' : undefined}
          value={relatedList.sourceModuleId || undefined}
          onChange={v => onUpdate({ sourceModuleId: v, sourceFieldKey: '', displayColumns: [], sortBy: undefined, sortDir: undefined })}
          placeholder="Seleccionar módulo..."
          data-testid="select-related-list-module"
          options={availableModules.map(m => ({ label: m.moduleName, value: m.id }))}
        />
        {forceShowErrors && !relatedList.sourceModuleId && <ValidationMessage message="Selecciona un módulo origen" />}
      </SettingRow>

      {relatedList.sourceModuleId && (
        <>
          <SettingRow label="Campo de búsqueda (lookup)" required>
            <Select
              size="small"
              style={{ width: '100%' }}
              status={forceShowErrors && !relatedList.sourceFieldKey ? 'error' : undefined}
              value={relatedList.sourceFieldKey || undefined}
              onChange={v => onUpdate({ sourceFieldKey: v })}
              placeholder="Campo que referencia este registro..."
              data-testid="select-related-list-field"
              options={lookupFields.map(f => ({ label: f.label || f.key, value: f.key }))}
              notFoundContent={<Text style={{ fontSize: 12, color: '#98A2B3' }}>Sin campos disponibles</Text>}
            />
            {forceShowErrors && !relatedList.sourceFieldKey && <ValidationMessage message="Selecciona el campo de búsqueda" />}
          </SettingRow>

          <SettingRow label="Columnas a mostrar">
            <Select
              size="small"
              mode="multiple"
              style={{ width: '100%' }}
              value={relatedList.displayColumns}
              onChange={v => onUpdate({ displayColumns: v })}
              placeholder="Seleccionar columnas..."
              data-testid="select-related-list-columns"
              options={sourceFields.map(f => ({ label: f.label || f.key, value: f.key }))}
            />
          </SettingRow>

          <SettingRow label="Ordenar por">
            <Select
              size="small"
              allowClear
              style={{ width: '100%' }}
              value={relatedList.sortBy || undefined}
              onChange={v => onUpdate({ sortBy: v || undefined })}
              placeholder="Campo de ordenamiento..."
              options={sourceFields.map(f => ({ label: f.label || f.key, value: f.key }))}
            />
          </SettingRow>

          {relatedList.sortBy && (
            <SettingRow label="Dirección">
              <Select
                size="small"
                style={{ width: '100%' }}
                value={relatedList.sortDir || 'asc'}
                onChange={v => onUpdate({ sortDir: v })}
                options={[{ label: 'Ascendente', value: 'asc' }, { label: 'Descendente', value: 'desc' }]}
              />
            </SettingRow>
          )}

          <SettingRow label="Registros por página">
            <InputNumber
              size="small"
              min={5}
              max={50}
              value={relatedList.pageSize}
              onChange={v => onUpdate({ pageSize: v ?? 10 })}
              style={{ width: '100%', borderRadius: 8 }}
            />
          </SettingRow>
        </>
      )}

      <Divider style={{ margin: '8px 0 12px' }} />

      <Button size="small" danger icon={<DeleteOutlined />} block onClick={onDelete} style={{ borderRadius: 8 }}>
        Eliminar lista relacionada
      </Button>
    </div>
  );
}

function FieldPermissionsModal({
  open,
  field,
  onClose,
  onSave,
}: {
  open: boolean;
  field: FieldDefinition | null;
  onClose: () => void;
  onSave: (permissions: Record<string, 'read_write' | 'read_only' | 'hidden'>) => void;
}) {
  const [perms, setPerms] = useState<Record<string, 'read_write' | 'read_only' | 'hidden'>>({});

  React.useEffect(() => {
    if (field && open) {
      const initial: Record<string, 'read_write' | 'read_only' | 'hidden'> = {};
      PROFILES.forEach(p => {
        initial[p] = field.permissions?.[p] || 'read_write';
      });
      setPerms(initial);
    }
  }, [field, open]);

  if (!field) return null;

  return (
    <Modal
      open={open}
      title={`Permisos por perfil — ${field.label || 'Campo'}`}
      onCancel={onClose}
      onOk={() => onSave(perms)}
      okText="Guardar permisos"
      cancelText="Cancelar"
      width={520}
      data-testid="modal-field-permissions"
    >
      <div style={{ marginTop: 16 }}>
        {PROFILES.map(profile => (
          <div key={profile} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 0', borderBottom: '1px solid #F2F4F7',
          }}>
            <Text strong style={{ fontSize: 13, minWidth: 120 }}>{profile}</Text>
            <Radio.Group
              value={perms[profile] || 'read_write'}
              onChange={e => setPerms(prev => ({ ...prev, [profile]: e.target.value }))}
              size="small"
            >
              <Radio value="read_write">Lectura/Escritura</Radio>
              <Radio value="read_only">Solo lectura</Radio>
              <Radio value="hidden">No mostrar</Radio>
            </Radio.Group>
          </div>
        ))}
      </div>
    </Modal>
  );
}

export interface TemplateBuilderProps {
  initialSections?: SectionDefinition[];
  initialRelatedLists?: RelatedListDefinition[];
  templateName: string;
  templateDescription?: string;
  onSave: (sections: SectionDefinition[], name: string, description: string, relatedLists: RelatedListDefinition[], variant?: string, unusedFields?: FieldDefinition[]) => void;
  onCancel: () => void;
  saveLabel?: string;
  headerTitle?: string;
  headerSubtitle?: string;
  currentModuleId?: string;
  availableModules?: CustomModuleData[];
  initialVariant?: string;
}

const rluid = () => `rl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const VARIANT_OPTIONS = ['Crear', 'Creación rápida', 'Vista detallada'];

const TemplateBuilder: React.FC<TemplateBuilderProps> = ({
  initialSections,
  initialRelatedLists,
  templateName: initialName,
  templateDescription: initialDescription,
  onSave,
  onCancel,
  saveLabel = 'Guardar',
  headerTitle,
  headerSubtitle,
  currentModuleId,
  availableModules: availableModulesProp,
  initialVariant,
}) => {
  const { modules: storeModules, fetchModules } = useCustomModulesStore();
  const [relatedLists, setRelatedLists] = useState<RelatedListDefinition[]>(initialRelatedLists || []);
  const [selectedRelatedListId, setSelectedRelatedListId] = useState<string | null>(null);

  const availableModules = (availableModulesProp || storeModules).filter(
    m => m.status === 'ACTIVE' && m.id !== currentModuleId
  );

  React.useEffect(() => {
    if (storeModules.length === 0) fetchModules();
  }, []);

  const [activeVariant, setActiveVariant] = useState<string>(initialVariant || 'Crear');

  const [sections, setSections] = useState<SectionDefinition[]>(() => {
    const initial = initialSections && initialSections.length > 0
      ? initialSections.filter(s => s.id !== 'section_system')
      : [];
    return [...initial, { ...SYSTEM_SECTION, fields: [...SYSTEM_SECTION.fields] }];
  });

  const [unusedFields, setUnusedFields] = useState<FieldDefinition[]>([]);

  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription || '');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [permissionsModalField, setPermissionsModalField] = useState<{ field: FieldDefinition; sectionId: string } | null>(null);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [recentTypes, setRecentTypes] = useState<string[]>(getStoredRecents);
  const [showExploreModal, setShowExploreModal] = useState(false);
  const [exploreSearch, setExploreSearch] = useState('');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const isResizingRef = useRef(false);
  const resizeStartRef = useRef({ x: 0, width: 0 });
  const userResizedRef = useRef(hasCustomWidth());

  const [panelWidth, setPanelWidth] = useState(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
    if (vw < MOBILE_BREAKPOINT) return 0;
    if (userResizedRef.current) return Math.max(RESIZE_MIN, Math.min(RESIZE_MAX, getStoredPanelWidth()));
    return getResponsiveWidth(vw);
  });
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT : false);

  useEffect(() => {
    const onResize = () => {
      const vw = window.innerWidth;
      const mobile = vw < MOBILE_BREAKPOINT;
      setIsMobile(mobile);
      if (mobile) {
        setPanelWidth(0);
      } else if (!isResizingRef.current) {
        if (userResizedRef.current) {
          const stored = getStoredPanelWidth();
          setPanelWidth(Math.max(RESIZE_MIN, Math.min(RESIZE_MAX, stored)));
        } else {
          setPanelWidth(getResponsiveWidth(vw));
        }
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
    resizeStartRef.current = { x: e.clientX, width: panelWidth };
    const onMove = (ev: MouseEvent) => {
      if (!isResizingRef.current) return;
      const delta = ev.clientX - resizeStartRef.current.x;
      const newW = Math.max(RESIZE_MIN, Math.min(RESIZE_MAX, resizeStartRef.current.width + delta));
      setPanelWidth(newW);
    };
    const onUp = () => {
      isResizingRef.current = false;
      userResizedRef.current = true;
      setPanelWidth(prev => { setStoredPanelWidth(prev); return prev; });
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [panelWidth]);

  const trackRecent = useCallback((type: string) => {
    addToRecents(type);
    setRecentTypes(getStoredRecents());
  }, []);

  const [viewportWidth, setViewportWidth] = useState(() => typeof window !== 'undefined' ? window.innerWidth : 1366);

  useEffect(() => {
    const onVwChange = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onVwChange);
    return () => window.removeEventListener('resize', onVwChange);
  }, []);

  const effectivePanelWidth = isMobile ? Math.round(viewportWidth * 0.85) : panelWidth;

  const sectionNameInputRefs = useRef<Record<string, React.RefObject<HTMLInputElement | null>>>({});

  const initialStateRef = useRef(JSON.stringify({
    sections: initialSections,
    name: initialName,
    description: initialDescription || '',
    relatedLists: initialRelatedLists || [],
    variant: initialVariant || 'Crear',
    unusedFields: [],
  }));

  const hasUnsavedChanges = useMemo(() => {
    const currentState = JSON.stringify({
      sections: sections.filter(s => s.id !== 'section_system'),
      name,
      description,
      relatedLists,
      variant: activeVariant,
      unusedFields,
    });
    return currentState !== initialStateRef.current;
  }, [sections, name, description, relatedLists, activeVariant, unusedFields]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const selectedField = useMemo(() => {
    if (!selectedFieldId || !selectedSectionId) return null;
    const sec = sections.find(s => s.id === selectedSectionId);
    return sec?.fields.find(f => f.id === selectedFieldId) || null;
  }, [selectedFieldId, selectedSectionId, sections]);

  const allFields = useMemo(() => {
    return sections.flatMap(s => s.fields.filter(f => !f.locked));
  }, [sections]);

  const fieldCount = allFields.length;
  const atLimit = fieldCount >= MAX_FIELDS;
  const nearLimit = fieldCount >= WARN_FIELDS;

  const addSection = useCallback(() => {
    const systemIdx = sections.findIndex(s => s.locked);
    const newSec: SectionDefinition = { id: suid(), name: 'Nueva sección', order: systemIdx >= 0 ? systemIdx : sections.length, fields: [], columns: 2 };
    setSections(prev => {
      const idx = prev.findIndex(s => s.locked);
      if (idx >= 0) {
        const copy = [...prev];
        copy.splice(idx, 0, newSec);
        return copy;
      }
      return [...prev, newSec];
    });
  }, [sections]);

  const addFieldToSection = useCallback((sectionId: string, catalogItem: CatalogItem) => {
    if (atLimit) {
      message.warning(`Límite de ${MAX_FIELDS} campos alcanzado`);
      return;
    }
    const newField = createFieldFromCatalog(catalogItem);
    setSections(prev => prev.map(s =>
      s.id === sectionId ? { ...s, fields: [...s.fields, newField] } : s
    ));
    setSelectedFieldId(newField.id);
    setSelectedSectionId(sectionId);
  }, [atLimit]);

  const addTelemetryBlock = useCallback(() => {
    const telemetrySec = createTelemetrySection();
    setSections(prev => {
      const idx = prev.findIndex(s => s.locked);
      if (idx >= 0) {
        const copy = [...prev];
        copy.splice(idx, 0, telemetrySec);
        return copy;
      }
      return [...prev, telemetrySec];
    });
  }, []);

  const updateSectionName = useCallback((sectionId: string, newName: string) => {
    setSections(prev => prev.map(s => s.id === sectionId ? { ...s, name: newName } : s));
  }, []);

  const updateSectionColumns = useCallback((sectionId: string, cols: 1 | 2) => {
    setSections(prev => prev.map(s => s.id === sectionId ? { ...s, columns: cols } : s));
  }, []);

  const removeFieldToUnused = useCallback((sectionId: string, fieldId: string) => {
    setSections(prev => {
      const sec = prev.find(s => s.id === sectionId);
      const field = sec?.fields.find(f => f.id === fieldId);
      if (field) {
        setUnusedFields(uf => [...uf, field]);
      }
      return prev.map(s =>
        s.id === sectionId ? { ...s, fields: s.fields.filter(f => f.id !== fieldId) } : s
      );
    });
    if (selectedFieldId === fieldId) {
      setSelectedFieldId(null);
      setSelectedSectionId(null);
    }
  }, [selectedFieldId]);

  const restoreFieldFromUnused = useCallback((fieldId: string, targetSectionId: string) => {
    const field = unusedFields.find(f => f.id === fieldId);
    if (!field) return;
    setUnusedFields(prev => prev.filter(f => f.id !== fieldId));
    setSections(prev => prev.map(s =>
      s.id === targetSectionId ? { ...s, fields: [...s.fields, field] } : s
    ));
  }, [unusedFields]);

  const deleteSection = useCallback((sectionId: string) => {
    const sec = sections.find(s => s.id === sectionId);
    if (sec && sec.fields.length > 0) {
      Modal.confirm({
        title: 'Eliminar sección',
        icon: <ExclamationCircleOutlined />,
        content: `La sección "${sec.name}" tiene ${sec.fields.length} campo(s). Los campos se moverán a "Campos sin utilizar".`,
        okText: 'Eliminar',
        cancelText: 'Cancelar',
        okButtonProps: { danger: true },
        onOk: () => {
          setUnusedFields(prev => [...prev, ...sec.fields.filter(f => !f.locked)]);
          setSections(prev => prev.filter(s => s.id !== sectionId));
          if (selectedSectionId === sectionId) {
            setSelectedFieldId(null);
            setSelectedSectionId(null);
          }
        },
      });
    } else {
      setSections(prev => prev.filter(s => s.id !== sectionId));
      if (selectedSectionId === sectionId) {
        setSelectedFieldId(null);
        setSelectedSectionId(null);
      }
    }
  }, [sections, selectedSectionId]);

  const updateField = useCallback((sectionId: string, fieldId: string, updates: Partial<FieldDefinition>) => {
    setSections(prev => prev.map(s =>
      s.id === sectionId
        ? { ...s, fields: s.fields.map(f => f.id === fieldId ? { ...f, ...updates } : f) }
        : s
    ));
  }, []);

  const updateFieldSettings = useCallback((sectionId: string, fieldId: string, settingsUpdates: Partial<FieldSettings>) => {
    setSections(prev => prev.map(s =>
      s.id === sectionId
        ? {
          ...s, fields: s.fields.map(f =>
            f.id === fieldId ? { ...f, settings: { ...(f.settings || {}), ...settingsUpdates } } : f
          )
        }
        : s
    ));
  }, []);

  const duplicateField = useCallback((sectionId: string, fieldId: string) => {
    if (atLimit) {
      message.warning(`Límite de ${MAX_FIELDS} campos alcanzado`);
      return;
    }
    setSections(prev => prev.map(s => {
      if (s.id !== sectionId) return s;
      const idx = s.fields.findIndex(f => f.id === fieldId);
      if (idx < 0) return s;
      const original = s.fields[idx];
      const copy: FieldDefinition = {
        ...original,
        id: uid(),
        label: `${original.label} (copia)`,
        key: `${original.key}_copy`,
        locked: false,
        settings: original.settings ? { ...original.settings } : undefined,
        options: original.options ? [...original.options] : undefined,
      };
      const newFields = [...s.fields];
      newFields.splice(idx + 1, 0, copy);
      return { ...s, fields: newFields };
    }));
  }, [atLimit]);

  const deleteField = useCallback((sectionId: string, fieldId: string) => {
    setSections(prev => prev.map(s =>
      s.id === sectionId ? { ...s, fields: s.fields.filter(f => f.id !== fieldId) } : s
    ));
    if (selectedFieldId === fieldId) {
      setSelectedFieldId(null);
      setSelectedSectionId(null);
    }
  }, [selectedFieldId]);

  const handleFieldMenuAction = useCallback((sectionId: string, fieldId: string, action: string) => {
    switch (action) {
      case 'edit':
        setSelectedFieldId(fieldId);
        setSelectedSectionId(sectionId);
        setSelectedRelatedListId(null);
        break;
      case 'toggleRequired': {
        const sec = sections.find(s => s.id === sectionId);
        const field = sec?.fields.find(f => f.id === fieldId);
        if (field) updateField(sectionId, fieldId, { required: !field.required });
        break;
      }
      case 'toggleNoDuplicates': {
        const sec = sections.find(s => s.id === sectionId);
        const field = sec?.fields.find(f => f.id === fieldId);
        if (field) updateField(sectionId, fieldId, { noDuplicates: !field.noDuplicates });
        break;
      }
      case 'permissions': {
        const sec = sections.find(s => s.id === sectionId);
        const field = sec?.fields.find(f => f.id === fieldId);
        if (field) setPermissionsModalField({ field, sectionId });
        break;
      }
      case 'remove':
        removeFieldToUnused(sectionId, fieldId);
        break;
    }
  }, [sections, updateField, removeFieldToUnused]);

  const handleSectionMenuAction = useCallback((sectionId: string, action: string) => {
    switch (action) {
      case 'toggleColumns': {
        const sec = sections.find(s => s.id === sectionId);
        if (sec) updateSectionColumns(sectionId, (sec.columns || 2) === 1 ? 2 : 1);
        break;
      }
      case 'rename': {
        if (!sectionNameInputRefs.current[sectionId]) {
          sectionNameInputRefs.current[sectionId] = React.createRef();
        }
        setTimeout(() => {
          sectionNameInputRefs.current[sectionId]?.current?.focus();
        }, 100);
        break;
      }
      case 'delete':
        deleteSection(sectionId);
        break;
    }
  }, [sections, updateSectionColumns, deleteSection]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (activeData?.type === 'section' && overData?.type === 'section') {
      setSections(prev => {
        const oldIdx = prev.findIndex(s => s.id === active.id);
        const newIdx = prev.findIndex(s => s.id === over.id);
        if (oldIdx < 0 || newIdx < 0) return prev;
        if (prev[oldIdx].locked || prev[newIdx].locked) return prev;
        return arrayMove(prev, oldIdx, newIdx);
      });
    } else if (activeData?.type === 'field') {
      const fromSectionId = activeData.sectionId as string;
      const toSectionId = (overData?.sectionId as string) || (overData?.type === 'section' ? (over.id as string) : fromSectionId);

      if (fromSectionId === toSectionId) {
        setSections(prev => prev.map(s => {
          if (s.id !== fromSectionId) return s;
          const oldIdx = s.fields.findIndex(f => f.id === active.id);
          const newIdx = s.fields.findIndex(f => f.id === over.id);
          if (oldIdx < 0 || newIdx < 0) return s;
          return { ...s, fields: arrayMove(s.fields, oldIdx, newIdx) };
        }));
      } else {
        setSections(prev => {
          const fromSection = prev.find(s => s.id === fromSectionId);
          const toSection = prev.find(s => s.id === toSectionId);
          if (!fromSection || !toSection) return prev;
          if (toSection.locked) return prev;
          const field = fromSection.fields.find(f => f.id === active.id);
          if (!field || field.locked) return prev;
          return prev.map(s => {
            if (s.id === fromSectionId) return { ...s, fields: s.fields.filter(f => f.id !== active.id) };
            if (s.id === toSectionId) {
              const overIdx = s.fields.findIndex(f => f.id === over.id);
              const newFields = [...s.fields];
              if (overIdx >= 0) newFields.splice(overIdx, 0, field);
              else newFields.push(field);
              return { ...s, fields: newFields };
            }
            return s;
          });
        });
      }
    }
  };

  const addRelatedList = useCallback(() => {
    const rl: RelatedListDefinition = {
      id: rluid(),
      title: 'Lista relacionada',
      sourceModuleId: '',
      sourceFieldKey: '',
      displayColumns: [],
      pageSize: 10,
      isActive: true,
      order: relatedLists.length,
    };
    setRelatedLists(prev => [...prev, rl]);
    setSelectedRelatedListId(rl.id);
    setSelectedFieldId(null);
    setSelectedSectionId(null);
  }, [relatedLists.length]);

  const updateRelatedList = useCallback((id: string, updates: Partial<RelatedListDefinition>) => {
    setRelatedLists(prev => prev.map(rl => rl.id === id ? { ...rl, ...updates } : rl));
  }, []);

  const deleteRelatedList = useCallback((id: string) => {
    setRelatedLists(prev => prev.filter(rl => rl.id !== id));
    if (selectedRelatedListId === id) setSelectedRelatedListId(null);
  }, [selectedRelatedListId]);

  const selectedRelatedList = useMemo(
    () => relatedLists.find(rl => rl.id === selectedRelatedListId) || null,
    [relatedLists, selectedRelatedListId]
  );

  const fieldErrorCount = useMemo(() => {
    return allFields.filter(f => hasFieldErrors(f, allFields)).length;
  }, [allFields]);

  const [showAllErrors, setShowAllErrors] = useState(false);

  const handleSave = () => {
    const validationErrors: string[] = [];

    if (!name.trim()) {
      validationErrors.push('El nombre de la plantilla es requerido');
    }

    const fieldsWithoutLabel = allFields.filter(f => !f.label || !f.label.trim());
    if (fieldsWithoutLabel.length > 0) {
      validationErrors.push(`${fieldsWithoutLabel.length} campo(s) sin título`);
    }

    const fieldsWithoutKey = allFields.filter(f => !f.key || !f.key.trim());
    if (fieldsWithoutKey.length > 0) {
      validationErrors.push(`${fieldsWithoutKey.length} campo(s) sin identificador`);
    }

    const keyCounts: Record<string, number> = {};
    allFields.forEach(f => {
      if (f.key) keyCounts[f.key] = (keyCounts[f.key] || 0) + 1;
    });
    const duplicateKeys = Object.entries(keyCounts).filter(([, count]) => count > 1).map(([key]) => key);
    if (duplicateKeys.length > 0) {
      validationErrors.push(`Identificadores duplicados: ${duplicateKeys.join(', ')}`);
    }

    const invalidKeyFormat = allFields.filter(f => f.key && !/^[a-z][a-z0-9_]*$/.test(f.key));
    if (invalidKeyFormat.length > 0) {
      validationErrors.push(`${invalidKeyFormat.length} campo(s) con formato de identificador inválido`);
    }

    const invalidMinMax = allFields.filter(f => {
      const s = f.settings || {};
      return (s.minLength != null && s.maxLength != null && s.minLength > s.maxLength) ||
             (s.min != null && s.max != null && s.min > s.max);
    });
    if (invalidMinMax.length > 0) {
      validationErrors.push(`${invalidMinMax.length} campo(s) con rangos min/max inválidos`);
    }

    const incompleteRelatedLists = relatedLists.filter(rl => !rl.title?.trim() || !rl.sourceModuleId || !rl.sourceFieldKey);
    if (incompleteRelatedLists.length > 0) {
      validationErrors.push(`${incompleteRelatedLists.length} lista(s) relacionada(s) incompleta(s)`);
    }

    if (validationErrors.length > 0) {
      setShowAllErrors(true);
      message.error({
        content: (
          <div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>No se puede guardar. Corrige los errores:</div>
            <ul style={{ margin: 0, paddingLeft: 16 }}>
              {validationErrors.map((e, i) => <li key={i} style={{ fontSize: 12 }}>{e}</li>)}
            </ul>
          </div>
        ),
        duration: 6,
      });
      if (fieldsWithoutLabel.length > 0) {
        const firstBad = fieldsWithoutLabel[0];
        const sec = sections.find(s => s.fields.some(f => f.id === firstBad.id));
        if (sec) {
          setSelectedFieldId(firstBad.id);
          setSelectedSectionId(sec.id);
          setSelectedRelatedListId(null);
        }
      }
      return;
    }
    setShowAllErrors(false);
    const sectionsToSave = sections.map((s, i) => ({ ...s, order: i }));
    onSave(sectionsToSave, name, description, relatedLists, activeVariant, unusedFields);
  };

  const handleCancelClick = () => {
    if (hasUnsavedChanges) {
      setShowUnsavedModal(true);
    } else {
      onCancel();
    }
  };

  const clearSelection = () => {
    setSelectedFieldId(null);
    setSelectedSectionId(null);
    setSelectedRelatedListId(null);
  };

  const sectionIds = sections.map(s => s.id);

  const allCatalogItems = useMemo(() => CATALOG.flatMap(cat => cat.items.map(item => ({ ...item, category: cat.name }))), []);

  const recentItems = useMemo(() => {
    if (catalogSearch.trim()) return [];
    return recentTypes
      .map(t => allCatalogItems.find(item => item.type === t))
      .filter(Boolean) as (CatalogItem & { category: string })[];
  }, [recentTypes, allCatalogItems, catalogSearch]);

  const filteredCatalog = useMemo(() => {
    const cats = CATALOG.filter(c => c.name !== 'Telemetría');
    if (!catalogSearch.trim()) return cats;
    const q = catalogSearch.toLowerCase();
    return cats.map(cat => ({
      ...cat,
      items: cat.items.filter(item => item.label.toLowerCase().includes(q)),
    })).filter(cat => cat.items.length > 0);
  }, [catalogSearch]);

  const exploreCatalog = useMemo(() => {
    if (!exploreSearch.trim()) return CATALOG;
    const q = exploreSearch.toLowerCase();
    return CATALOG.map(cat => ({
      ...cat,
      items: cat.items.filter(item => item.label.toLowerCase().includes(q)),
    })).filter(cat => cat.items.length > 0);
  }, [exploreSearch]);

  const fieldCountColor = atLimit ? '#F04438' : nearLimit ? '#F59E0B' : '#667085';

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#F9FAFB' }}>
      <div style={{
        height: 56, padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: '#fff', borderBottom: '1px solid #E4E7EC', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button type="text" icon={<ArrowLeftOutlined />} onClick={handleCancelClick} data-testid="button-builder-back"
            style={{ color: '#344054' }} />
          {headerTitle ? (
            <div>
              <Text strong style={{ fontSize: 16, color: '#1D2939', display: 'block', lineHeight: 1.2 }}>{headerTitle}</Text>
              {headerSubtitle && <Text style={{ fontSize: 12, color: '#667085' }}>{headerSubtitle}</Text>}
            </div>
          ) : (
            <Input
              value={name}
              onChange={e => setName(e.target.value)}
              variant="borderless"
              status={showAllErrors && !name.trim() ? 'error' : undefined}
              style={{ fontWeight: 600, fontSize: 16, padding: 0, color: '#1D2939' }}
              placeholder="Nombre de la plantilla"
              data-testid="input-template-name"
            />
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Segmented
            options={VARIANT_OPTIONS}
            value={activeVariant}
            onChange={v => setActiveVariant(v as string)}
            size="small"
            data-testid="segmented-variant"
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 12, color: fieldCountColor, fontWeight: 500 }} data-testid="text-field-count">
              {fieldCount} / {MAX_FIELDS} campos
            </Text>
            {nearLimit && !atLimit && <WarningOutlined style={{ color: '#F59E0B', fontSize: 14 }} />}
            {atLimit && <ExclamationCircleOutlined style={{ color: '#F04438', fontSize: 14 }} />}
          </div>
          {showAllErrors && fieldErrorCount > 0 && (
            <Text style={{ fontSize: 12, color: '#F04438', fontWeight: 500 }}>
              {fieldErrorCount} campo(s) con errores
            </Text>
          )}
          {headerTitle && <Button onClick={handleCancelClick} style={{ borderRadius: 8 }}>Cancelar</Button>}
          <Button type="primary" onClick={handleSave}
            style={{ background: '#2F54EB', borderRadius: 8, height: 36, fontWeight: 500 }} data-testid="button-save-template">
            {saveLabel}
          </Button>
        </div>
      </div>

      {isMobile && (
        <div style={{ padding: '0 16px 8px', display: 'flex', gap: 8 }}>
          <Button
            icon={<MenuOutlined />}
            onClick={() => setMobileDrawerOpen(true)}
            data-testid="button-mobile-campos"
            style={{ borderRadius: 8, height: 36 }}
          >
            Campos {unusedFields.length > 0 && <Badge count={unusedFields.length} size="small" style={{ marginLeft: 4, backgroundColor: '#F59E0B' }} />}
          </Button>
        </div>
      )}

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {!isMobile && (
        <div style={{
          width: panelWidth, background: '#fff', borderRight: '1px solid #E4E7EC',
          flexShrink: 0, display: 'flex', flexDirection: 'column', position: 'relative',
          height: '100%', overflow: 'hidden', minHeight: 0,
          transition: isResizingRef.current ? 'none' : 'width 0.15s ease',
        }}>
          <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, padding: '10px 0' }}>
            <div style={{ padding: '0 12px 6px' }}>
              <Input
                size="small"
                placeholder="Buscar campo..."
                prefix={<SearchOutlined style={{ color: '#D0D5DD' }} />}
                value={catalogSearch}
                onChange={e => setCatalogSearch(e.target.value)}
                allowClear
                style={{ borderRadius: 8 }}
                data-testid="input-catalog-search"
              />
            </div>

            <div style={{ padding: '0 12px 6px' }}>
              <Button
                type="default"
                size="small"
                icon={<SearchOutlined />}
                block
                onClick={() => { setExploreSearch(''); setShowExploreModal(true); }}
                style={{ borderRadius: 8, height: 30, fontSize: 12, color: '#667085', borderColor: '#E4E7EC' }}
                data-testid="button-explore-fields"
              >
                Explorar campos
              </Button>
            </div>

            {recentItems.length > 0 && !catalogSearch.trim() && (
              <>
                <div style={{ padding: '2px 12px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 11, fontWeight: 600, color: '#98A2B3', textTransform: 'uppercase' as const, letterSpacing: 0.5 }}>Recientes</Text>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: effectivePanelWidth >= 320 ? '1fr 1fr' : '1fr', gap: 3, padding: '0 12px 6px' }}>
                  {recentItems.map((item, idx) => (
                    <Tooltip key={`recent-${idx}`} title={item.label} mouseEnterDelay={0.5}>
                      <div
                        data-testid={`recent-item-${item.type}-${idx}`}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('application/json', JSON.stringify(item));
                          e.dataTransfer.effectAllowed = 'copy';
                          trackRecent(item.type);
                        }}
                        style={{
                          padding: '4px 6px', borderRadius: 6, border: '1px solid #E4E7EC',
                          cursor: atLimit ? 'not-allowed' : 'grab', display: 'flex', alignItems: 'center', gap: 5,
                          background: atLimit ? '#F9FAFB' : '#fff', height: 34,
                          opacity: atLimit ? 0.5 : 1, transition: 'all 0.12s',
                        }}
                        onMouseEnter={e => { if (!atLimit) { e.currentTarget.style.background = '#F0F5FF'; e.currentTarget.style.borderColor = '#B4D0FF'; } }}
                        onMouseLeave={e => { e.currentTarget.style.background = atLimit ? '#F9FAFB' : '#fff'; e.currentTarget.style.borderColor = '#E4E7EC'; }}
                      >
                        <FieldIcon type={item.type} size={22} />
                        <Text style={{ fontSize: 11, color: '#344054', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, lineHeight: 1.2 }}>{item.label}</Text>
                      </div>
                    </Tooltip>
                  ))}
                </div>
              </>
            )}

            <Collapse
              ghost
              size="small"
              defaultActiveKey={['Básicos']}
              expandIcon={({ isActive }) => <CaretRightFilled rotate={isActive ? 90 : 0} style={{ fontSize: 10, color: '#98A2B3' }} />}
              items={filteredCatalog.map(cat => ({
                key: cat.name,
                label: (
                  <Text style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase' as const, letterSpacing: 0.5 }}>
                    {cat.name} <span style={{ fontWeight: 400, color: '#98A2B3' }}>({cat.items.length})</span>
                  </Text>
                ),
                children: (
                  <div style={{ display: 'grid', gridTemplateColumns: effectivePanelWidth >= 320 ? '1fr 1fr' : '1fr', gap: 3, padding: '0 4px' }}>
                    {cat.items.map((item, idx) => (
                      <Tooltip key={`${cat.name}-${idx}`} title={item.label} mouseEnterDelay={0.5}>
                        <div
                          data-testid={`catalog-item-${item.type}-${idx}`}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/json', JSON.stringify(item));
                            e.dataTransfer.effectAllowed = 'copy';
                            trackRecent(item.type);
                          }}
                          style={{
                            padding: '4px 6px', borderRadius: 6, border: '1px solid #E4E7EC',
                            cursor: atLimit ? 'not-allowed' : 'grab', display: 'flex', alignItems: 'center', gap: 5,
                            background: atLimit ? '#F9FAFB' : '#fff', height: 34,
                            opacity: atLimit ? 0.5 : 1, transition: 'all 0.12s',
                          }}
                          onMouseEnter={e => { if (!atLimit) { e.currentTarget.style.background = '#F0F5FF'; e.currentTarget.style.borderColor = '#B4D0FF'; } }}
                          onMouseLeave={e => { e.currentTarget.style.background = atLimit ? '#F9FAFB' : '#fff'; e.currentTarget.style.borderColor = '#E4E7EC'; }}
                        >
                          <FieldIcon type={item.type} size={22} />
                          <Text style={{ fontSize: 11, color: '#344054', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, lineHeight: 1.2 }}>{item.label}</Text>
                        </div>
                      </Tooltip>
                    ))}
                  </div>
                ),
              }))}
            />

            <Divider style={{ margin: '4px 12px' }} />

            <div style={{ padding: '0 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div
                data-testid="catalog-telemetry-block"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('application/telemetry-block', 'true');
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                onClick={addTelemetryBlock}
                style={{
                  padding: '5px 8px', borderRadius: 6, border: '1px dashed #1867FF',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                  background: '#F0F5FF', transition: 'background 0.12s', height: 34,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#E0EAFF')}
                onMouseLeave={e => (e.currentTarget.style.background = '#F0F5FF')}
              >
                <div style={{ width: 22, height: 22, borderRadius: 5, background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>📡</div>
                <Text style={{ fontSize: 11, color: '#1D2939', fontWeight: 500 }}>Bloque de telemetría</Text>
              </div>

              <div
                data-testid="catalog-related-list"
                onClick={addRelatedList}
                style={{
                  padding: '5px 8px', borderRadius: 6, border: '1px dashed #7C3AED',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                  background: '#F5F3FF', transition: 'background 0.12s', height: 34,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#EDE9FE')}
                onMouseLeave={e => (e.currentTarget.style.background = '#F5F3FF')}
              >
                <div style={{ width: 22, height: 22, borderRadius: 5, background: '#E9D5FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>🔗</div>
                <Text style={{ fontSize: 11, color: '#1D2939', fontWeight: 500 }}>Lista relacionada</Text>
              </div>

              <Button type="dashed" icon={<PlusOutlined />} block onClick={addSection}
                data-testid="button-add-section" style={{ borderRadius: 6, height: 32, fontSize: 11 }}>
                Nueva sección
              </Button>
            </div>
          </div>

          <div style={{
            borderTop: '1px solid #E4E7EC', background: '#FAFBFC', flexShrink: 0,
            maxHeight: unusedFields.length > 4 ? 200 : 'auto', overflowY: unusedFields.length > 4 ? 'auto' : 'visible',
          }}>
            <Collapse
              ghost
              size="small"
              expandIcon={({ isActive }) => <CaretRightFilled rotate={isActive ? 90 : 0} style={{ fontSize: 10, color: '#98A2B3' }} />}
              items={[{
                key: 'unused',
                label: (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Text style={{ fontSize: 11, fontWeight: 600, color: '#667085' }}>Campos sin utilizar</Text>
                    <Badge count={unusedFields.length} size="small" style={{ backgroundColor: unusedFields.length > 0 ? '#F59E0B' : '#D0D5DD' }} />
                  </div>
                ),
                children: unusedFields.length === 0 ? (
                  <Text style={{ fontSize: 11, color: '#98A2B3', display: 'block', padding: '4px 4px' }}>
                    Los campos removidos aparecerán aquí
                  </Text>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '0 4px' }}>
                    {unusedFields.map(field => {
                      const nonLockedSections = sections.filter(s => !s.locked);
                      return (
                        <div
                          key={field.id}
                          data-testid={`unused-field-${field.id}`}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/unused-field', field.id);
                            e.dataTransfer.effectAllowed = 'copy';
                          }}
                          style={{
                            padding: '3px 6px', borderRadius: 6, border: '1px solid #E4E7EC',
                            cursor: 'grab', display: 'flex', alignItems: 'center', gap: 5,
                            background: '#FFFBEB', height: 30,
                          }}
                        >
                          <FieldIcon type={field.type} size={18} />
                          <Text style={{ fontSize: 11, color: '#344054', fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {field.label || field.key || 'Sin nombre'}
                          </Text>
                          {nonLockedSections.length > 0 && (
                            <Tooltip title="Restaurar al formulario">
                              <Button
                                type="text"
                                size="small"
                                icon={<PlusOutlined style={{ fontSize: 10 }} />}
                                onClick={() => restoreFieldFromUnused(field.id, nonLockedSections[0].id)}
                                style={{ minWidth: 18, width: 18, height: 18, padding: 0, color: '#10B981' }}
                                data-testid={`restore-unused-${field.id}`}
                              />
                            </Tooltip>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ),
              }]}
            />
          </div>

          <div
            data-testid="panel-resize-handle"
            onMouseDown={handleResizeStart}
            style={{
              position: 'absolute', top: 0, right: -3, bottom: 0, width: 6,
              cursor: 'col-resize', zIndex: 10,
            }}
          >
            <div style={{
              position: 'absolute', top: '50%', right: 1, transform: 'translateY(-50%)',
              width: 4, height: 32, borderRadius: 2, background: '#D0D5DD', opacity: 0.6,
              transition: 'opacity 0.15s',
            }} />
          </div>
        </div>
        )}

        <div style={{
          flex: 1, overflowY: 'auto', padding: 24,
        }}
          onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; }}
          data-testid="builder-canvas"
          onDrop={(e) => {
            e.preventDefault();
            const unusedFieldId = e.dataTransfer.getData('application/unused-field');
            if (unusedFieldId) {
              const nonLockedSections = sections.filter(s => !s.locked);
              if (nonLockedSections.length > 0) {
                restoreFieldFromUnused(unusedFieldId, nonLockedSections[nonLockedSections.length - 1].id);
              }
              return;
            }
            const json = e.dataTransfer.getData('application/json');
            const isTelemetry = e.dataTransfer.getData('application/telemetry-block');
            if (isTelemetry) {
              addTelemetryBlock();
              return;
            }
            if (!json) return;
            if (atLimit) {
              message.warning(`Límite de ${MAX_FIELDS} campos alcanzado`);
              return;
            }
            const item = JSON.parse(json) as CatalogItem;
            trackRecent(item.type);
            const nonLockedSections = sections.filter(s => !s.locked);
            if (nonLockedSections.length === 0) {
              const newSec: SectionDefinition = { id: suid(), name: 'General', order: 0, fields: [], columns: 2 };
              const newField = createFieldFromCatalog(item);
              newSec.fields.push(newField);
              setSections(prev => {
                const idx = prev.findIndex(s => s.locked);
                if (idx >= 0) {
                  const copy = [...prev];
                  copy.splice(idx, 0, newSec);
                  return copy;
                }
                return [...prev, newSec];
              });
              setSelectedFieldId(newField.id);
              setSelectedSectionId(newSec.id);
            } else {
              const targetSection = nonLockedSections[nonLockedSections.length - 1];
              addFieldToSection(targetSection.id, item);
            }
          }}
        >
          {headerTitle && (
            <div style={{ marginBottom: 16, display: 'flex', gap: 24, alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <Text strong style={{ display: 'block', marginBottom: 8 }}>
                  <span style={{ color: '#ff4d4f', marginRight: 4 }}>*</span>
                  Nombre del formulario
                </Text>
                <Input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Ej. Base"
                  size="large"
                  status={showAllErrors && !name.trim() ? 'error' : undefined}
                  style={{ borderRadius: 8 }}
                  data-testid="input-template-name-canvas"
                />
                {showAllErrors && !name.trim() && <ValidationMessage message="El nombre del formulario es obligatorio" />}
              </div>
              <div style={{ flex: 1 }}>
                <Text strong style={{ display: 'block', marginBottom: 8 }}>Descripción del formulario</Text>
                <Input
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Descripción (opcional)"
                  size="large"
                  style={{ borderRadius: 8 }}
                  data-testid="input-template-description"
                />
              </div>
            </div>
          )}

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
              {sections.map(section => {
                if (!sectionNameInputRefs.current[section.id]) {
                  sectionNameInputRefs.current[section.id] = React.createRef();
                }
                return (
                  <div
                    key={section.id}
                    onDragOver={(e) => {
                      if (section.locked) return;
                      e.preventDefault();
                      e.stopPropagation();
                      e.dataTransfer.dropEffect = 'copy';
                    }}
                    onDrop={(e) => {
                      if (section.locked) return;
                      e.preventDefault();
                      e.stopPropagation();
                      const unusedFieldId = e.dataTransfer.getData('application/unused-field');
                      if (unusedFieldId) {
                        restoreFieldFromUnused(unusedFieldId, section.id);
                        return;
                      }
                      const json = e.dataTransfer.getData('application/json');
                      if (!json) return;
                      if (atLimit) {
                        message.warning(`Límite de ${MAX_FIELDS} campos alcanzado`);
                        return;
                      }
                      const item = JSON.parse(json) as CatalogItem;
                      addFieldToSection(section.id, item);
                    }}
                  >
                    <SortableSection
                      section={section}
                      selectedFieldId={selectedFieldId}
                      allFields={allFields}
                      showErrors={showAllErrors}
                      onSelectField={(fieldId, sectionId) => {
                        setSelectedFieldId(fieldId);
                        setSelectedSectionId(sectionId);
                        setSelectedRelatedListId(null);
                      }}
                      onUpdateSectionName={(n) => updateSectionName(section.id, n)}
                      onDeleteSection={() => deleteSection(section.id)}
                      onFieldMenuAction={(fieldId, action) => handleFieldMenuAction(section.id, fieldId, action)}
                      onSectionMenuAction={(action) => handleSectionMenuAction(section.id, action)}
                      sectionNameInputRef={sectionNameInputRefs.current[section.id]}
                    />
                  </div>
                );
              })}
            </SortableContext>
          </DndContext>

          {relatedLists.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <Text strong style={{ fontSize: 14, color: '#1D2939', display: 'block', marginBottom: 8 }}>
                Listas relacionadas
              </Text>
              {relatedLists.map(rl => {
                const srcModule = availableModules.find(m => m.id === rl.sourceModuleId);
                return (
                  <div
                    key={rl.id}
                    data-testid={`related-list-block-${rl.id}`}
                    onClick={() => {
                      setSelectedRelatedListId(rl.id);
                      setSelectedFieldId(null);
                      setSelectedSectionId(null);
                    }}
                    style={{
                      background: '#fff',
                      border: selectedRelatedListId === rl.id ? '2px solid #7C3AED' : '1px solid #E4E7EC',
                      borderRadius: 12,
                      padding: 16,
                      marginBottom: 8,
                      cursor: 'pointer',
                      transition: 'border-color 0.15s',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: 8, background: '#F5F3FF',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
                        }}>🔗</div>
                        <div>
                          <Text strong style={{ fontSize: 13, color: '#1D2939', display: 'block' }}>{rl.title}</Text>
                          <Text style={{ fontSize: 12, color: '#667085' }}>
                            {srcModule ? `Módulo: ${srcModule.moduleName}` : 'Sin módulo seleccionado'}
                          </Text>
                        </div>
                      </div>
                      <Tooltip title="Eliminar">
                        <Button
                          type="text"
                          size="small"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={(e) => { e.stopPropagation(); deleteRelatedList(rl.id); }}
                        />
                      </Tooltip>
                    </div>
                    {rl.displayColumns.length > 0 && (
                      <div style={{ marginTop: 8, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {rl.displayColumns.map(col => (
                          <span key={col} style={{
                            padding: '2px 8px', borderRadius: 4, background: '#F0F5FF',
                            fontSize: 11, color: '#3B82F6',
                          }}>{col}</span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      <Modal
        open={!!(selectedField && selectedSectionId)}
        onCancel={clearSelection}
        footer={null}
        width={420}
        destroyOnClose
        styles={{ body: { maxHeight: '70vh', overflowY: 'auto', padding: '16px 20px' } }}
      >
        {selectedField && selectedSectionId && (
          <FieldSettingsPanel
            field={selectedField}
            allFields={allFields}
            forceShowErrors={showAllErrors}
            onUpdate={(updates) => updateField(selectedSectionId, selectedField.id, updates)}
            onUpdateSettings={(updates) => updateFieldSettings(selectedSectionId, selectedField.id, updates)}
            onDuplicate={() => duplicateField(selectedSectionId, selectedField.id)}
            onDelete={() => { deleteField(selectedSectionId, selectedField.id); clearSelection(); }}
            onClose={clearSelection}
          />
        )}
      </Modal>

      <Modal
        open={!!selectedRelatedList}
        onCancel={clearSelection}
        footer={null}
        width={420}
        destroyOnClose
        styles={{ body: { maxHeight: '70vh', overflowY: 'auto', padding: '16px 20px' } }}
      >
        {selectedRelatedList && (
          <RelatedListSettingsPanel
            relatedList={selectedRelatedList}
            availableModules={availableModules}
            forceShowErrors={showAllErrors}
            onUpdate={(updates) => updateRelatedList(selectedRelatedList.id, updates)}
            onDelete={() => { deleteRelatedList(selectedRelatedList.id); clearSelection(); }}
            onClose={clearSelection}
          />
        )}
      </Modal>

      <FieldPermissionsModal
        open={!!permissionsModalField}
        field={permissionsModalField?.field || null}
        onClose={() => setPermissionsModalField(null)}
        onSave={(permissions) => {
          if (permissionsModalField) {
            updateField(permissionsModalField.sectionId, permissionsModalField.field.id, { permissions });
          }
          setPermissionsModalField(null);
        }}
      />

      <Modal
        open={showExploreModal}
        title="Explorar campos"
        onCancel={() => setShowExploreModal(false)}
        footer={null}
        width={520}
        data-testid="modal-explore-fields"
        styles={{ body: { maxHeight: 480, overflowY: 'auto', padding: '12px 0' } }}
      >
        <div style={{ padding: '0 20px 12px' }}>
          <Input
            placeholder="Buscar tipo de campo..."
            prefix={<SearchOutlined style={{ color: '#D0D5DD' }} />}
            value={exploreSearch}
            onChange={e => setExploreSearch(e.target.value)}
            allowClear
            style={{ borderRadius: 8 }}
            data-testid="input-explore-search"
          />
        </div>
        {exploreCatalog.map(cat => (
          <div key={cat.name} style={{ marginBottom: 12 }}>
            <div style={{ padding: '0 20px 6px' }}>
              <Text style={{ fontSize: 12, fontWeight: 600, color: '#667085', textTransform: 'uppercase' as const, letterSpacing: 0.5 }}>
                {cat.name} <span style={{ fontWeight: 400, color: '#98A2B3' }}>({cat.items.length})</span>
              </Text>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, padding: '0 20px' }}>
              {cat.items.map((item, idx) => (
                <div
                  key={`explore-${cat.name}-${idx}`}
                  data-testid={`explore-item-${item.type}-${idx}`}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/json', JSON.stringify(item));
                    e.dataTransfer.effectAllowed = 'copy';
                    trackRecent(item.type);
                    setShowExploreModal(false);
                  }}
                  onClick={() => {
                    if (atLimit) { message.warning(`Límite de ${MAX_FIELDS} campos alcanzado`); return; }
                    trackRecent(item.type);
                    const nonLockedSections = sections.filter(s => !s.locked);
                    if (nonLockedSections.length === 0) {
                      const newSec: SectionDefinition = { id: suid(), name: 'General', order: 0, fields: [], columns: 2 };
                      const newField = createFieldFromCatalog(item);
                      newSec.fields.push(newField);
                      setSections(prev => {
                        const sysIdx = prev.findIndex(s => s.locked);
                        const copy = [...prev];
                        copy.splice(sysIdx >= 0 ? sysIdx : copy.length, 0, newSec);
                        return copy;
                      });
                    } else {
                      const target = nonLockedSections[nonLockedSections.length - 1];
                      const newField = createFieldFromCatalog(item);
                      setSections(prev => prev.map(s => s.id === target.id ? { ...s, fields: [...s.fields, newField] } : s));
                    }
                    setShowExploreModal(false);
                    message.success(`Campo "${item.label}" agregado`);
                  }}
                  style={{
                    padding: '6px 8px', borderRadius: 8, border: '1px solid #E4E7EC',
                    cursor: atLimit ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 8,
                    background: atLimit ? '#F9FAFB' : '#fff', opacity: atLimit ? 0.5 : 1,
                    transition: 'all 0.12s',
                  }}
                  onMouseEnter={e => { if (!atLimit) { e.currentTarget.style.background = '#F0F5FF'; e.currentTarget.style.borderColor = '#B4D0FF'; } }}
                  onMouseLeave={e => { e.currentTarget.style.background = atLimit ? '#F9FAFB' : '#fff'; e.currentTarget.style.borderColor = '#E4E7EC'; }}
                >
                  <FieldIcon type={item.type} size={28} />
                  <div>
                    <Text style={{ fontSize: 12, color: '#344054', fontWeight: 500, display: 'block' }}>{item.label}</Text>
                    <Text style={{ fontSize: 10, color: '#98A2B3' }}>{FIELD_TYPE_LABELS[item.type]}</Text>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        {exploreCatalog.length === 0 && (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <Text style={{ color: '#98A2B3', fontSize: 13 }}>No se encontraron campos</Text>
          </div>
        )}
      </Modal>

      <Drawer
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        placement="left"
        width="85%"
        title="Campos"
        styles={{ body: { padding: 0, display: 'flex', flexDirection: 'column', height: '100%' } }}
        data-testid="drawer-mobile-campos"
      >
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 0' }}>
          <div style={{ padding: '0 12px 6px' }}>
            <Input
              size="small"
              placeholder="Buscar campo..."
              prefix={<SearchOutlined style={{ color: '#D0D5DD' }} />}
              value={catalogSearch}
              onChange={e => setCatalogSearch(e.target.value)}
              allowClear
              style={{ borderRadius: 8 }}
              data-testid="input-drawer-catalog-search"
            />
          </div>
          <div style={{ padding: '0 12px 6px' }}>
            <Button
              type="default" size="small" icon={<SearchOutlined />} block
              onClick={() => { setExploreSearch(''); setShowExploreModal(true); setMobileDrawerOpen(false); }}
              style={{ borderRadius: 8, height: 30, fontSize: 12, color: '#667085', borderColor: '#E4E7EC' }}
            >
              Explorar campos
            </Button>
          </div>
          {recentItems.length > 0 && !catalogSearch.trim() && (
            <>
              <div style={{ padding: '2px 12px 4px' }}>
                <Text style={{ fontSize: 11, fontWeight: 600, color: '#98A2B3', textTransform: 'uppercase' as const, letterSpacing: 0.5 }}>Recientes</Text>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, padding: '0 12px 6px' }}>
                {recentItems.map((item, idx) => (
                  <div
                    key={`drawer-recent-${idx}`}
                    data-testid={`drawer-recent-item-${item.type}-${idx}`}
                    onClick={() => {
                      if (atLimit) { message.warning(`Límite de ${MAX_FIELDS} campos alcanzado`); return; }
                      trackRecent(item.type);
                      const nonLockedSections = sections.filter(s => !s.locked);
                      if (nonLockedSections.length === 0) {
                        const newSec: SectionDefinition = { id: suid(), name: 'General', order: 0, fields: [], columns: 2 };
                        newSec.fields.push(createFieldFromCatalog(item));
                        setSections(prev => { const si = prev.findIndex(s => s.locked); const c = [...prev]; c.splice(si >= 0 ? si : c.length, 0, newSec); return c; });
                      } else {
                        const target = nonLockedSections[nonLockedSections.length - 1];
                        setSections(prev => prev.map(s => s.id === target.id ? { ...s, fields: [...s.fields, createFieldFromCatalog(item)] } : s));
                      }
                      message.success(`Campo "${item.label}" agregado`);
                    }}
                    style={{
                      padding: '4px 6px', borderRadius: 6, border: '1px solid #E4E7EC',
                      cursor: atLimit ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 5,
                      background: '#fff', height: 34, opacity: atLimit ? 0.5 : 1,
                    }}
                  >
                    <FieldIcon type={item.type} size={22} />
                    <Text style={{ fontSize: 11, color: '#344054', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{item.label}</Text>
                  </div>
                ))}
              </div>
            </>
          )}
          <Collapse
            ghost size="small" defaultActiveKey={['Básicos']}
            expandIcon={({ isActive }) => <CaretRightFilled rotate={isActive ? 90 : 0} style={{ fontSize: 10, color: '#98A2B3' }} />}
            items={filteredCatalog.map(cat => ({
              key: cat.name,
              label: (
                <Text style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase' as const, letterSpacing: 0.5 }}>
                  {cat.name} <span style={{ fontWeight: 400, color: '#98A2B3' }}>({cat.items.length})</span>
                </Text>
              ),
              children: (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, padding: '0 4px' }}>
                  {cat.items.map((item, idx) => (
                    <div
                      key={`drawer-${cat.name}-${idx}`}
                      data-testid={`drawer-catalog-item-${item.type}-${idx}`}
                      onClick={() => {
                        if (atLimit) { message.warning(`Límite de ${MAX_FIELDS} campos alcanzado`); return; }
                        trackRecent(item.type);
                        const nonLockedSections = sections.filter(s => !s.locked);
                        if (nonLockedSections.length === 0) {
                          const newSec: SectionDefinition = { id: suid(), name: 'General', order: 0, fields: [], columns: 2 };
                          newSec.fields.push(createFieldFromCatalog(item));
                          setSections(prev => { const si = prev.findIndex(s => s.locked); const c = [...prev]; c.splice(si >= 0 ? si : c.length, 0, newSec); return c; });
                        } else {
                          const target = nonLockedSections[nonLockedSections.length - 1];
                          setSections(prev => prev.map(s => s.id === target.id ? { ...s, fields: [...s.fields, createFieldFromCatalog(item)] } : s));
                        }
                        message.success(`Campo "${item.label}" agregado`);
                      }}
                      style={{
                        padding: '4px 6px', borderRadius: 6, border: '1px solid #E4E7EC',
                        cursor: atLimit ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 5,
                        background: '#fff', height: 34, opacity: atLimit ? 0.5 : 1,
                      }}
                    >
                      <FieldIcon type={item.type} size={22} />
                      <Text style={{ fontSize: 11, color: '#344054', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, lineHeight: 1.2 }}>{item.label}</Text>
                    </div>
                  ))}
                </div>
              ),
            }))}
          />
          <Divider style={{ margin: '4px 12px' }} />
          <div style={{ padding: '0 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div data-testid="drawer-telemetry-block" onClick={() => { addTelemetryBlock(); setMobileDrawerOpen(false); }}
              style={{ padding: '5px 8px', borderRadius: 6, border: '1px dashed #1867FF', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, background: '#F0F5FF', height: 34 }}>
              <div style={{ width: 22, height: 22, borderRadius: 5, background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>📡</div>
              <Text style={{ fontSize: 11, color: '#1D2939', fontWeight: 500 }}>Bloque de telemetría</Text>
            </div>
            <div data-testid="drawer-related-list" onClick={() => { addRelatedList(); setMobileDrawerOpen(false); }}
              style={{ padding: '5px 8px', borderRadius: 6, border: '1px dashed #7C3AED', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, background: '#F5F3FF', height: 34 }}>
              <div style={{ width: 22, height: 22, borderRadius: 5, background: '#E9D5FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>🔗</div>
              <Text style={{ fontSize: 11, color: '#1D2939', fontWeight: 500 }}>Lista relacionada</Text>
            </div>
            <Button type="dashed" icon={<PlusOutlined />} block onClick={() => { addSection(); setMobileDrawerOpen(false); }}
              data-testid="drawer-add-section" style={{ borderRadius: 6, height: 32, fontSize: 11 }}>
              Nueva sección
            </Button>
          </div>
        </div>
        <div style={{ borderTop: '1px solid #E4E7EC', background: '#FAFBFC', flexShrink: 0, maxHeight: 180, overflowY: unusedFields.length > 4 ? 'auto' : 'visible' }}>
          <Collapse ghost size="small"
            expandIcon={({ isActive }) => <CaretRightFilled rotate={isActive ? 90 : 0} style={{ fontSize: 10, color: '#98A2B3' }} />}
            items={[{
              key: 'unused',
              label: (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Text style={{ fontSize: 11, fontWeight: 600, color: '#667085' }}>Campos sin utilizar</Text>
                  <Badge count={unusedFields.length} size="small" style={{ backgroundColor: unusedFields.length > 0 ? '#F59E0B' : '#D0D5DD' }} />
                </div>
              ),
              children: unusedFields.length === 0 ? (
                <Text style={{ fontSize: 11, color: '#98A2B3', display: 'block', padding: '4px' }}>Los campos removidos aparecerán aquí</Text>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '0 4px' }}>
                  {unusedFields.map(field => {
                    const nls = sections.filter(s => !s.locked);
                    return (
                      <div key={field.id} data-testid={`drawer-unused-field-${field.id}`} style={{ padding: '3px 6px', borderRadius: 6, border: '1px solid #E4E7EC', display: 'flex', alignItems: 'center', gap: 5, background: '#FFFBEB', height: 30 }}>
                        <FieldIcon type={field.type} size={18} />
                        <Text style={{ fontSize: 11, color: '#344054', fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{field.label || field.key || 'Sin nombre'}</Text>
                        {nls.length > 0 && (
                          <Button type="text" size="small" icon={<PlusOutlined style={{ fontSize: 10 }} />}
                            onClick={() => { restoreFieldFromUnused(field.id, nls[0].id); }}
                            data-testid={`drawer-restore-unused-${field.id}`}
                            style={{ minWidth: 18, width: 18, height: 18, padding: 0, color: '#10B981' }} />
                        )}
                      </div>
                    );
                  })}
                </div>
              ),
            }]}
          />
        </div>
      </Drawer>

      <Modal
        open={showUnsavedModal}
        title="Cambios sin guardar"
        onCancel={() => setShowUnsavedModal(false)}
        footer={[
          <Button key="stay" onClick={() => setShowUnsavedModal(false)}>
            Permanecer aquí
          </Button>,
          <Button key="leave" type="primary" danger onClick={() => { setShowUnsavedModal(false); onCancel(); }}>
            Sí, salir de la página
          </Button>,
        ]}
        data-testid="modal-unsaved-changes"
      >
        <Text>Tienes cambios sin guardar. ¿Qué deseas hacer?</Text>
      </Modal>
    </div>
  );
};

export default TemplateBuilder;
