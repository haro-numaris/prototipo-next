import React, { useState, useCallback, useMemo } from 'react';
import { Button, Input, Switch, Typography, Collapse, Tooltip, Select, InputNumber, Divider, message } from 'antd';
import {
  DeleteOutlined, CopyOutlined, PlusOutlined, HolderOutlined,
  LockOutlined, SettingOutlined, SaveOutlined, ArrowLeftOutlined
} from '@ant-design/icons';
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

const { Text, Title } = Typography;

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

interface CatalogItem {
  type: FieldType;
  label: string;
  icon: string;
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

const CATALOG: CatalogCategory[] = [
  {
    name: 'Básicos',
    items: [
      { type: 'text', label: 'Campo de texto', icon: '𝐓' },
      { type: 'textarea', label: 'Texto multilínea', icon: '¶', colSpan: 2 },
      { type: 'number', label: 'Número', icon: '#' },
      { type: 'date', label: 'Fecha', icon: '📅' },
      { type: 'datetime', label: 'Fecha y hora', icon: '🕐' },
      { type: 'checkbox', label: 'Casilla', icon: '☑' },
    ],
  },
  {
    name: 'Selección',
    items: [
      { type: 'select', label: 'Lista de selección', icon: '▼' },
      { type: 'radio', label: 'Opción múltiple', icon: '◉' },
      { type: 'multiselect', label: 'Selección múltiple', icon: '☰' },
    ],
  },
  {
    name: 'Contacto',
    items: [
      { type: 'email', label: 'Email', icon: '✉' },
      { type: 'phone', label: 'Teléfono', icon: '📞' },
      { type: 'url', label: 'URL', icon: '🔗' },
    ],
  },
  {
    name: 'Métricas',
    items: [
      { type: 'currency', label: 'Moneda', icon: '$', defaultSettings: { prefix: '$', suffix: 'MXN', decimals: 2 } },
      { type: 'measure', label: 'Medida', icon: '📏', defaultSettings: { unit: 'm', decimals: 2 } },
      { type: 'distance', label: 'Distancia', icon: '📐', defaultSettings: { distanceUnit: 'km', decimals: 2 } },
      { type: 'percentage', label: 'Porcentaje', icon: '%', defaultSettings: { decimals: 1, min: 0, max: 100 } },
    ],
  },
  {
    name: 'Telemetría',
    items: [
      { type: 'datetime', label: 'Fecha/hora telemetría', icon: '🕐', defaultRequired: true, defaultLabel: 'Fecha/hora telemetría', defaultKey: 'telemetria_datetime' },
      { type: 'number', label: 'Latitud', icon: '📍', defaultSettings: { decimals: 6 }, defaultLabel: 'Latitud', defaultKey: 'latitud' },
      { type: 'number', label: 'Longitud', icon: '📍', defaultSettings: { decimals: 6 }, defaultLabel: 'Longitud', defaultKey: 'longitud' },
      { type: 'measure', label: 'Altitud', icon: '⛰', defaultSettings: { unit: 'm', decimals: 1 }, defaultLabel: 'Altitud', defaultKey: 'altitud' },
      { type: 'measure', label: 'Velocidad', icon: '⚡', defaultSettings: { unit: 'km/h', decimals: 1 }, defaultLabel: 'Velocidad', defaultKey: 'velocidad' },
      { type: 'measure', label: 'Rumbo', icon: '🧭', defaultSettings: { unit: '°', decimals: 1 }, defaultLabel: 'Rumbo', defaultKey: 'rumbo' },
      { type: 'distance', label: 'Odómetro', icon: '🔢', defaultSettings: { distanceUnit: 'km', decimals: 1 }, defaultLabel: 'Odómetro', defaultKey: 'odometro' },
      { type: 'measure', label: 'Horas de motor', icon: '⏱', defaultSettings: { unit: 'h', decimals: 1 }, defaultLabel: 'Horas de motor', defaultKey: 'horas_motor' },
      { type: 'checkbox', label: 'Ignición', icon: '🔑', defaultLabel: 'Ignición', defaultKey: 'ignicion' },
      { type: 'number', label: 'RPM motor', icon: '⚙', defaultSettings: { decimals: 0 }, defaultLabel: 'RPM motor', defaultKey: 'rpm_motor' },
      { type: 'percentage', label: 'Nivel de combustible', icon: '⛽', defaultSettings: { decimals: 1, min: 0, max: 100 }, defaultLabel: 'Nivel de combustible', defaultKey: 'nivel_combustible' },
      { type: 'measure', label: 'Voltaje batería', icon: '🔋', defaultSettings: { unit: 'V', decimals: 2 }, defaultLabel: 'Voltaje batería', defaultKey: 'voltaje_bateria' },
      { type: 'measure', label: 'Temperatura', icon: '🌡', defaultSettings: { unit: '°C', decimals: 1 }, defaultLabel: 'Temperatura', defaultKey: 'temperatura' },
      { type: 'number', label: 'Señal GSM', icon: '📶', defaultSettings: { decimals: 0 }, defaultLabel: 'Señal GSM', defaultKey: 'senal_gsm' },
      { type: 'number', label: 'Satélites', icon: '🛰', defaultSettings: { decimals: 0 }, defaultLabel: 'Satélites', defaultKey: 'satelites' },
      { type: 'number', label: 'HDOP', icon: '◎', defaultSettings: { decimals: 2 }, defaultLabel: 'HDOP', defaultKey: 'hdop' },
    ],
  },
];

const SYSTEM_FIELDS: FieldDefinition[] = [
  { id: 'sys_created_by', label: 'Creado por', key: 'sys_created_by', type: 'text', required: false, locked: true },
  { id: 'sys_modified_by', label: 'Modificado por', key: 'sys_modified_by', type: 'text', required: false, locked: true },
  { id: 'sys_created_at', label: 'Fecha de creación', key: 'sys_created_at', type: 'datetime', required: false, locked: true },
  { id: 'sys_modified_at', label: 'Fecha de modificación', key: 'sys_modified_at', type: 'datetime', required: false, locked: true },
  { id: 'sys_device', label: 'Dispositivo asignado', key: 'sys_device', type: 'text', required: false, locked: true },
  { id: 'sys_unit', label: 'Unidad relacionada', key: 'sys_unit', type: 'text', required: false, locked: true },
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
    fields: telemetryItems.map(item => createFieldFromCatalog(item)),
  };
}

interface SortableFieldCardProps {
  field: FieldDefinition;
  sectionId: string;
  isSelected: boolean;
  onClick: () => void;
}

function SortableFieldCard({ field, sectionId, isSelected, onClick }: SortableFieldCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.id,
    data: { type: 'field', sectionId },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    border: isSelected ? '2px solid #1867FF' : '1px solid #e8e8e8',
    borderRadius: 8,
    padding: '10px 12px',
    background: field.locked ? '#fafafa' : '#fff',
    cursor: field.locked ? 'default' : 'grab',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    minHeight: 42,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onClick}
      data-testid={`builder-field-${field.id}`}
    >
      {!field.locked && (
        <span {...attributes} {...listeners} style={{ cursor: 'grab', color: '#bfbfbf' }}>
          <HolderOutlined />
        </span>
      )}
      {field.locked && <LockOutlined style={{ color: '#bfbfbf', fontSize: 12 }} />}
      <Text style={{ flex: 1, fontSize: 13, color: field.locked ? '#999' : '#333' }}>
        {field.label || <span style={{ color: '#ccc', fontStyle: 'italic' }}>Sin nombre</span>}
      </Text>
      <Text style={{ fontSize: 11, color: '#aaa' }}>
        {FIELD_TYPE_LABELS[field.type] || field.type}
      </Text>
      {field.required && <span style={{ color: '#ff4d4f', fontWeight: 600 }}>*</span>}
    </div>
  );
}

interface SortableSectionProps {
  section: SectionDefinition;
  selectedFieldId: string | null;
  onSelectField: (fieldId: string, sectionId: string) => void;
  onUpdateSectionName: (name: string) => void;
  onDeleteSection: () => void;
}

function SortableSection({ section, selectedFieldId, onSelectField, onUpdateSectionName, onDeleteSection }: SortableSectionProps) {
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
    border: '1px solid #e8e8e8',
    marginBottom: 16,
  };

  const fieldIds = section.fields.map(f => f.id);

  return (
    <div ref={setNodeRef} style={style} data-testid={`builder-section-${section.id}`}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '12px 16px', borderBottom: '1px solid #f0f0f0', background: section.locked ? '#fafafa' : '#f8f9ff',
        borderRadius: '12px 12px 0 0'
      }}>
        {!section.locked && (
          <span {...attributes} {...listeners} style={{ cursor: 'grab', color: '#bfbfbf' }}>
            <HolderOutlined />
          </span>
        )}
        {section.locked && <LockOutlined style={{ color: '#bfbfbf' }} />}
        {section.locked ? (
          <Text strong style={{ flex: 1, color: '#666' }}>{section.name}</Text>
        ) : (
          <Input
            value={section.name}
            onChange={e => onUpdateSectionName(e.target.value)}
            placeholder="Título de la sección"
            variant="borderless"
            style={{ flex: 1, fontWeight: 600, fontSize: 14 }}
            data-testid={`input-section-name-${section.id}`}
          />
        )}
        {!section.locked && (
          <Tooltip title="Eliminar sección">
            <Button type="text" size="small" danger icon={<DeleteOutlined />} onClick={onDeleteSection}
              data-testid={`button-delete-section-${section.id}`} />
          </Tooltip>
        )}
      </div>

      <div style={{ padding: 16, minHeight: 60 }}>
        <SortableContext items={fieldIds} strategy={verticalListSortingStrategy}>
          {section.fields.length === 0 ? (
            <div style={{
              border: '2px dashed #e8e8e8', borderRadius: 8, padding: '20px 0',
              textAlign: 'center', color: '#bfbfbf', fontSize: 13,
            }}>
              Arrastra campos aquí
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {section.fields.map(field => (
                <div key={field.id} style={{ gridColumn: field.colSpan === 2 ? '1 / -1' : undefined }}>
                  <SortableFieldCard
                    field={field}
                    sectionId={section.id}
                    isSelected={selectedFieldId === field.id}
                    onClick={() => !field.locked && onSelectField(field.id, section.id)}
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

interface FieldSettingsPanelProps {
  field: FieldDefinition;
  onUpdate: (updates: Partial<FieldDefinition>) => void;
  onUpdateSettings: (updates: Partial<FieldSettings>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

function FieldSettingsPanel({ field, onUpdate, onUpdateSettings, onDuplicate, onDelete }: FieldSettingsPanelProps) {
  const settings = field.settings || {};

  const renderTypeSpecificSettings = () => {
    switch (field.type) {
      case 'text':
        return (
          <>
            <SettingRow label="Placeholder">
              <Input size="small" value={settings.placeholder || ''} onChange={e => onUpdateSettings({ placeholder: e.target.value })} />
            </SettingRow>
            <Collapse size="small" ghost items={[{
              key: 'advanced',
              label: <Text style={{ fontSize: 12, color: '#666' }}>Configuración avanzada</Text>,
              children: (
                <>
                  <SettingRow label="Mín. caracteres">
                    <InputNumber size="small" min={0} value={settings.minLength} onChange={v => onUpdateSettings({ minLength: v ?? undefined })} style={{ width: '100%' }} />
                  </SettingRow>
                  <SettingRow label="Máx. caracteres">
                    <InputNumber size="small" min={0} value={settings.maxLength} onChange={v => onUpdateSettings({ maxLength: v ?? undefined })} style={{ width: '100%' }} />
                  </SettingRow>
                  <SettingRow label="Regex">
                    <Input size="small" value={settings.regex || ''} onChange={e => onUpdateSettings({ regex: e.target.value })} placeholder="Ej. ^[A-Z]+" />
                  </SettingRow>
                </>
              ),
            }]} />
          </>
        );
      case 'textarea':
        return (
          <>
            <SettingRow label="Placeholder">
              <Input size="small" value={settings.placeholder || ''} onChange={e => onUpdateSettings({ placeholder: e.target.value })} />
            </SettingRow>
            <SettingRow label="Mín. caracteres">
              <InputNumber size="small" min={0} value={settings.minLength} onChange={v => onUpdateSettings({ minLength: v ?? undefined })} style={{ width: '100%' }} />
            </SettingRow>
            <SettingRow label="Máx. caracteres">
              <InputNumber size="small" min={0} value={settings.maxLength} onChange={v => onUpdateSettings({ maxLength: v ?? undefined })} style={{ width: '100%' }} />
            </SettingRow>
          </>
        );
      case 'number':
        return (
          <>
            <SettingRow label="Mínimo">
              <InputNumber size="small" value={settings.min} onChange={v => onUpdateSettings({ min: v ?? undefined })} style={{ width: '100%' }} />
            </SettingRow>
            <SettingRow label="Máximo">
              <InputNumber size="small" value={settings.max} onChange={v => onUpdateSettings({ max: v ?? undefined })} style={{ width: '100%' }} />
            </SettingRow>
            <SettingRow label="Decimales">
              <InputNumber size="small" min={0} max={10} value={settings.decimals ?? 0} onChange={v => onUpdateSettings({ decimals: v ?? 0 })} style={{ width: '100%' }} />
            </SettingRow>
          </>
        );
      case 'currency':
        return (
          <>
            <SettingRow label="Prefijo">
              <Input size="small" value={settings.prefix ?? '$'} onChange={e => onUpdateSettings({ prefix: e.target.value })} />
            </SettingRow>
            <SettingRow label="Sufijo (moneda)">
              <Input size="small" value={settings.suffix ?? 'MXN'} onChange={e => onUpdateSettings({ suffix: e.target.value })} />
            </SettingRow>
            <SettingRow label="Decimales">
              <InputNumber size="small" min={0} max={10} value={settings.decimals ?? 2} onChange={v => onUpdateSettings({ decimals: v ?? 2 })} style={{ width: '100%' }} />
            </SettingRow>
            <SettingRow label="Mínimo">
              <InputNumber size="small" value={settings.min} onChange={v => onUpdateSettings({ min: v ?? undefined })} style={{ width: '100%' }} />
            </SettingRow>
            <SettingRow label="Máximo">
              <InputNumber size="small" value={settings.max} onChange={v => onUpdateSettings({ max: v ?? undefined })} style={{ width: '100%' }} />
            </SettingRow>
          </>
        );
      case 'measure':
        return (
          <>
            <SettingRow label="Unidad">
              <Input size="small" value={settings.unit || ''} onChange={e => onUpdateSettings({ unit: e.target.value })} placeholder="Ej. m, kg, h" />
            </SettingRow>
            <SettingRow label="Decimales">
              <InputNumber size="small" min={0} max={10} value={settings.decimals ?? 2} onChange={v => onUpdateSettings({ decimals: v ?? 2 })} style={{ width: '100%' }} />
            </SettingRow>
            <SettingRow label="Mínimo">
              <InputNumber size="small" value={settings.min} onChange={v => onUpdateSettings({ min: v ?? undefined })} style={{ width: '100%' }} />
            </SettingRow>
            <SettingRow label="Máximo">
              <InputNumber size="small" value={settings.max} onChange={v => onUpdateSettings({ max: v ?? undefined })} style={{ width: '100%' }} />
            </SettingRow>
          </>
        );
      case 'distance':
        return (
          <>
            <SettingRow label="Unidad">
              <Select size="small" value={settings.distanceUnit || 'km'} onChange={v => onUpdateSettings({ distanceUnit: v })} style={{ width: '100%' }}
                options={[{ value: 'km', label: 'Kilómetros (km)' }, { value: 'mi', label: 'Millas (mi)' }, { value: 'm', label: 'Metros (m)' }]} />
            </SettingRow>
            <SettingRow label="Decimales">
              <InputNumber size="small" min={0} max={10} value={settings.decimals ?? 2} onChange={v => onUpdateSettings({ decimals: v ?? 2 })} style={{ width: '100%' }} />
            </SettingRow>
            <SettingRow label="Mínimo">
              <InputNumber size="small" value={settings.min} onChange={v => onUpdateSettings({ min: v ?? undefined })} style={{ width: '100%' }} />
            </SettingRow>
            <SettingRow label="Máximo">
              <InputNumber size="small" value={settings.max} onChange={v => onUpdateSettings({ max: v ?? undefined })} style={{ width: '100%' }} />
            </SettingRow>
          </>
        );
      case 'percentage':
        return (
          <>
            <SettingRow label="Decimales">
              <InputNumber size="small" min={0} max={10} value={settings.decimals ?? 1} onChange={v => onUpdateSettings({ decimals: v ?? 1 })} style={{ width: '100%' }} />
            </SettingRow>
            <SettingRow label="Mínimo">
              <InputNumber size="small" value={settings.min ?? 0} onChange={v => onUpdateSettings({ min: v ?? 0 })} style={{ width: '100%' }} />
            </SettingRow>
            <SettingRow label="Máximo">
              <InputNumber size="small" value={settings.max ?? 100} onChange={v => onUpdateSettings({ max: v ?? 100 })} style={{ width: '100%' }} />
            </SettingRow>
          </>
        );
      case 'select':
      case 'radio':
        return (
          <>
            <SettingRow label="Opciones">
              <Select size="small" mode="tags" style={{ width: '100%' }} placeholder="Enter para agregar"
                value={field.options || []} onChange={vals => onUpdate({ options: vals })} />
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
                value={field.options || []} onChange={vals => onUpdate({ options: vals })} />
            </SettingRow>
            <SettingRow label="Máx. selecciones">
              <InputNumber size="small" min={1} value={settings.maxSelections} onChange={v => onUpdateSettings({ maxSelections: v ?? undefined })} style={{ width: '100%' }} />
            </SettingRow>
          </>
        );
      case 'email':
      case 'phone':
      case 'url':
        return (
          <SettingRow label="Placeholder">
            <Input size="small" value={settings.placeholder || ''} onChange={e => onUpdateSettings({ placeholder: e.target.value })} />
          </SettingRow>
        );
      case 'date':
      case 'datetime':
        return (
          <>
            <Collapse size="small" ghost items={[{
              key: 'advanced',
              label: <Text style={{ fontSize: 12, color: '#666' }}>Configuración avanzada</Text>,
              children: (
                <>
                  <SettingRow label="Fecha mínima">
                    <Input size="small" type="date" value={settings.minDate || ''} onChange={e => onUpdateSettings({ minDate: e.target.value })} />
                  </SettingRow>
                  <SettingRow label="Fecha máxima">
                    <Input size="small" type="date" value={settings.maxDate || ''} onChange={e => onUpdateSettings({ maxDate: e.target.value })} />
                  </SettingRow>
                </>
              ),
            }]} />
          </>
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
      <div style={{ background: '#f0f5ff', padding: '10px 16px', borderRadius: 8, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <SettingOutlined style={{ color: '#1867FF' }} />
        <Text strong style={{ color: '#1867FF', fontSize: 13 }}>{FIELD_TYPE_LABELS[field.type] || field.type}</Text>
      </div>

      <SettingRow label="Título del campo" required>
        <Input size="small" value={field.label} onChange={e => {
          const newLabel = e.target.value;
          const updates: Partial<FieldDefinition> = { label: newLabel };
          if (!field.key || field.key === generateKey(field.label)) {
            updates.key = generateKey(newLabel);
          }
          onUpdate(updates);
        }} data-testid="input-field-label-setting" />
      </SettingRow>

      <SettingRow label="Identificador (key)">
        <Input size="small" value={field.key} onChange={e => onUpdate({ key: e.target.value })}
          data-testid="input-field-key-setting" style={{ fontFamily: 'monospace', fontSize: 12 }} />
      </SettingRow>

      <SettingRow label="Requerido">
        <Switch size="small" checked={field.required} onChange={v => onUpdate({ required: v })} />
      </SettingRow>

      <SettingRow label="Ancho columna">
        <Select size="small" value={field.colSpan || 1} onChange={v => onUpdate({ colSpan: v as 1 | 2 })} style={{ width: '100%' }}
          options={[{ value: 1, label: '1 columna' }, { value: 2, label: '2 columnas (ancho completo)' }]} />
      </SettingRow>

      <SettingRow label="Mensaje de ayuda">
        <Input size="small" value={settings.helpText || ''} onChange={e => onUpdateSettings({ helpText: e.target.value })} placeholder="Texto de ayuda para el usuario" />
      </SettingRow>

      <Divider style={{ margin: '12px 0' }} />

      {renderTypeSpecificSettings()}

      <Divider style={{ margin: '12px 0' }} />

      <div style={{ display: 'flex', gap: 8 }}>
        <Button size="small" icon={<CopyOutlined />} onClick={onDuplicate} style={{ flex: 1 }}>Duplicar</Button>
        <Button size="small" danger icon={<DeleteOutlined />} onClick={onDelete} style={{ flex: 1 }}>Eliminar</Button>
      </div>
    </div>
  );
}

function SettingRow({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <Text style={{ fontSize: 12, color: '#666', display: 'block', marginBottom: 4 }}>
        {label} {required && <span style={{ color: '#ff4d4f' }}>*</span>}
      </Text>
      {children}
    </div>
  );
}

export interface TemplateBuilderProps {
  initialSections?: SectionDefinition[];
  templateName: string;
  templateDescription?: string;
  onSave: (sections: SectionDefinition[], name: string, description: string) => void;
  onCancel: () => void;
  saveLabel?: string;
}

const TemplateBuilder: React.FC<TemplateBuilderProps> = ({
  initialSections,
  templateName: initialName,
  templateDescription: initialDescription,
  onSave,
  onCancel,
  saveLabel = 'Guardar',
}) => {
  const [sections, setSections] = useState<SectionDefinition[]>(() => {
    const initial = initialSections && initialSections.length > 0
      ? initialSections.filter(s => s.id !== 'section_system')
      : [];
    return [...initial, { ...SYSTEM_SECTION, fields: [...SYSTEM_SECTION.fields] }];
  });

  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription || '');
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const selectedField = useMemo(() => {
    if (!selectedFieldId || !selectedSectionId) return null;
    const sec = sections.find(s => s.id === selectedSectionId);
    return sec?.fields.find(f => f.id === selectedFieldId) || null;
  }, [selectedFieldId, selectedSectionId, sections]);

  const addSection = useCallback(() => {
    const systemIdx = sections.findIndex(s => s.locked);
    const newSec: SectionDefinition = { id: suid(), name: 'Nueva sección', order: systemIdx >= 0 ? systemIdx : sections.length, fields: [] };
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
    const newField = createFieldFromCatalog(catalogItem);
    setSections(prev => prev.map(s =>
      s.id === sectionId ? { ...s, fields: [...s.fields, newField] } : s
    ));
    setSelectedFieldId(newField.id);
    setSelectedSectionId(sectionId);
  }, []);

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

  const updateSectionName = useCallback((sectionId: string, name: string) => {
    setSections(prev => prev.map(s => s.id === sectionId ? { ...s, name } : s));
  }, []);

  const deleteSection = useCallback((sectionId: string) => {
    setSections(prev => prev.filter(s => s.id !== sectionId));
    if (selectedSectionId === sectionId) {
      setSelectedFieldId(null);
      setSelectedSectionId(null);
    }
  }, [selectedSectionId]);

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
  }, []);

  const deleteField = useCallback((sectionId: string, fieldId: string) => {
    setSections(prev => prev.map(s =>
      s.id === sectionId ? { ...s, fields: s.fields.filter(f => f.id !== fieldId) } : s
    ));
    if (selectedFieldId === fieldId) {
      setSelectedFieldId(null);
      setSelectedSectionId(null);
    }
  }, [selectedFieldId]);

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

  const handleSave = () => {
    if (!name.trim()) {
      message.error('El nombre de la plantilla es requerido');
      return;
    }
    const sectionsToSave = sections.map((s, i) => ({ ...s, order: i }));
    onSave(sectionsToSave, name, description);
  };

  const sectionIds = sections.map(s => s.id);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#f5f5f5' }}>
      <div style={{
        height: 56, padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: '#fff', borderBottom: '1px solid #e8e8e8', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button type="text" icon={<ArrowLeftOutlined />} onClick={onCancel} data-testid="button-builder-back" />
          <div>
            <Input
              value={name}
              onChange={e => setName(e.target.value)}
              variant="borderless"
              style={{ fontWeight: 600, fontSize: 16, padding: 0 }}
              placeholder="Nombre de la plantilla"
              data-testid="input-template-name"
            />
          </div>
        </div>
        <Button type="primary" icon={<SaveOutlined />} onClick={handleSave}
          style={{ background: '#1867FF' }} data-testid="button-save-template">
          {saveLabel}
        </Button>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{
          width: 260, background: '#fff', borderRight: '1px solid #e8e8e8',
          overflowY: 'auto', flexShrink: 0, padding: '16px 0',
        }}>
          <div style={{ padding: '0 16px 12px' }}>
            <Title level={5} style={{ margin: 0, fontSize: 14 }}>Campos personalizados</Title>
            <Text style={{ fontSize: 12, color: '#999' }}>Arrastra los elementos para crear tu formulario</Text>
          </div>

          <Collapse
            ghost
            defaultActiveKey={['Básicos', 'Selección']}
            size="small"
            items={CATALOG.map(cat => ({
              key: cat.name,
              label: <Text strong style={{ fontSize: 13 }}>{cat.name}</Text>,
              children: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {cat.items.map((item, idx) => (
                    <div
                      key={`${cat.name}-${idx}`}
                      data-testid={`catalog-item-${item.type}-${idx}`}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('application/json', JSON.stringify(item));
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      style={{
                        padding: '6px 10px', borderRadius: 6, border: '1px solid #e8e8e8',
                        cursor: 'grab', display: 'flex', alignItems: 'center', gap: 8,
                        background: '#fafafa', fontSize: 13, transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#f0f5ff')}
                      onMouseLeave={e => (e.currentTarget.style.background = '#fafafa')}
                    >
                      <span style={{ width: 20, textAlign: 'center' }}>{item.icon}</span>
                      <Text style={{ fontSize: 12 }}>{item.label}</Text>
                    </div>
                  ))}
                </div>
              ),
            }))}
          />

          <Divider style={{ margin: '8px 16px' }} />

          <div style={{ padding: '0 16px' }}>
            <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>Bloques compuestos</Text>
            <div
              data-testid="catalog-telemetry-block"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('application/telemetry-block', 'true');
                e.dataTransfer.effectAllowed = 'copy';
              }}
              onClick={addTelemetryBlock}
              style={{
                padding: '10px 12px', borderRadius: 8, border: '1px dashed #1867FF',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
                background: '#f0f5ff', fontSize: 13, transition: 'background 0.15s',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#e6eeff')}
              onMouseLeave={e => (e.currentTarget.style.background = '#f0f5ff')}
            >
              <span style={{ width: 20, textAlign: 'center' }}>📡</span>
              <div>
                <Text strong style={{ fontSize: 12, display: 'block' }}>Bloque de telemetría</Text>
                <Text style={{ fontSize: 11, color: '#999' }}>Sección completa con campos GPS, motor, etc.</Text>
              </div>
            </div>
          </div>

          <Divider style={{ margin: '8px 16px' }} />

          <div style={{ padding: '0 16px' }}>
            <Button type="dashed" icon={<PlusOutlined />} block onClick={addSection}
              data-testid="button-add-section" style={{ marginBottom: 8 }}>
              Nueva sección
            </Button>
          </div>
        </div>

        <div style={{
          flex: 1, overflowY: 'auto', padding: 24,
        }}
          onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; }}
          onDrop={(e) => {
            e.preventDefault();
            const json = e.dataTransfer.getData('application/json');
            const isTelemetry = e.dataTransfer.getData('application/telemetry-block');
            if (isTelemetry) {
              addTelemetryBlock();
              return;
            }
            if (!json) return;
            const item = JSON.parse(json) as CatalogItem;
            const nonLockedSections = sections.filter(s => !s.locked);
            if (nonLockedSections.length === 0) {
              const newSec: SectionDefinition = { id: suid(), name: 'General', order: 0, fields: [] };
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
          <div style={{ marginBottom: 16 }}>
            <Input
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Descripción de la plantilla (opcional)"
              size="small"
              style={{ maxWidth: 500 }}
              data-testid="input-template-description"
            />
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
              {sections.map(section => (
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
                    const json = e.dataTransfer.getData('application/json');
                    if (!json) return;
                    const item = JSON.parse(json) as CatalogItem;
                    addFieldToSection(section.id, item);
                  }}
                >
                  <SortableSection
                    section={section}
                    selectedFieldId={selectedFieldId}
                    onSelectField={(fieldId, sectionId) => {
                      setSelectedFieldId(fieldId);
                      setSelectedSectionId(sectionId);
                    }}
                    onUpdateSectionName={(n) => updateSectionName(section.id, n)}
                    onDeleteSection={() => deleteSection(section.id)}
                  />
                </div>
              ))}
            </SortableContext>
          </DndContext>
        </div>

        <div style={{
          width: 300, background: '#fff', borderLeft: '1px solid #e8e8e8',
          overflowY: 'auto', flexShrink: 0, padding: 16,
        }}>
          <Title level={5} style={{ margin: '0 0 16px 0', fontSize: 14 }}>Ajustes</Title>

          {selectedField && selectedSectionId ? (
            <FieldSettingsPanel
              field={selectedField}
              onUpdate={(updates) => updateField(selectedSectionId, selectedField.id, updates)}
              onUpdateSettings={(updates) => updateFieldSettings(selectedSectionId, selectedField.id, updates)}
              onDuplicate={() => duplicateField(selectedSectionId, selectedField.id)}
              onDelete={() => deleteField(selectedSectionId, selectedField.id)}
            />
          ) : (
            <div style={{ textAlign: 'center', color: '#bfbfbf', paddingTop: 40 }}>
              <SettingOutlined style={{ fontSize: 32, marginBottom: 12 }} />
              <Text style={{ display: 'block', color: '#bfbfbf', fontSize: 13 }}>
                Selecciona un campo para ver sus ajustes
              </Text>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemplateBuilder;
