import React from 'react';
import { Typography, Input, Select, Checkbox, DatePicker, InputNumber } from 'antd';
import type { SectionDefinition, FieldDefinition } from '../../lib/customModulesStore';
import LocationPicker from './LocationPicker';

const { Title, Text } = Typography;
const { TextArea } = Input;

interface DynamicTemplateSectionsProps {
  sections: SectionDefinition[];
  values: Record<string, any>;
  onChange: (key: string, value: any) => void;
  selectOptionsMap?: Record<string, { value: string; label: string }[]>;
  onSelectChange?: (key: string, value: any) => void;
}

const ICON_OPTIONS_MAP: Record<string, { value: string; label: string }[]> = {
  sys_units: [
    { value: 'truck', label: '🚛 Camión' },
    { value: 'car', label: '🚗 Auto' },
    { value: 'clipboard', label: '📋 Portapapeles' },
    { value: 'package', label: '📦 Paquete' },
    { value: 'route', label: '🛣️ Ruta' },
    { value: 'fuel', label: '⛽ Combustible' },
    { value: 'gauge', label: '🔧 Medidor' },
    { value: 'wrench', label: '🔧 Herramienta' },
    { value: 'circle-dot', label: '⊙ Punto' },
  ],
  sys_zones: [
    { value: 'map-pin', label: '📍 Pin' },
    { value: 'building', label: '🏢 Edificio' },
    { value: 'package', label: '📦 Paquete' },
    { value: 'shield', label: '🛡️ Escudo' },
    { value: 'alert-triangle', label: '⚠️ Alerta' },
    { value: 'circle-dot', label: '⊙ Punto' },
    { value: 'tag', label: '🏷️ Etiqueta' },
    { value: 'settings', label: '⚙️ Ajustes' },
  ],
};

function renderField(
  field: FieldDefinition,
  value: any,
  onChange: (key: string, val: any) => void,
  selectOptionsMap?: Record<string, { value: string; label: string }[]>,
  onSelectChange?: (key: string, val: any) => void,
) {
  const key = field.key;
  const fieldType = field.type;

  switch (fieldType) {
    case 'textarea':
      return (
        <TextArea
          value={value || ''}
          onChange={(e) => onChange(key, e.target.value)}
          rows={3}
          maxLength={field.settings?.maxLength || 350}
          showCount
          placeholder={field.settings?.placeholder || ''}
          data-testid={`input-${key}`}
        />
      );

    case 'select': {
      const options = selectOptionsMap?.[key] || field.options?.map(o => ({ value: o, label: o })) || [];
      const handleChange = onSelectChange
        ? (v: any) => onSelectChange(key, v)
        : (v: any) => onChange(key, v);
      return (
        <Select
          style={{ width: '100%' }}
          value={value || undefined}
          onChange={handleChange}
          placeholder={field.settings?.placeholder || `Seleccionar ${field.label.toLowerCase()}`}
          options={options}
          data-testid={`select-${key}`}
        />
      );
    }

    case 'multiselect': {
      const options = field.options?.map(o => ({ value: o, label: o })) || [];
      return (
        <Select
          mode="multiple"
          style={{ width: '100%' }}
          value={value || []}
          onChange={(v) => onChange(key, v)}
          placeholder={field.settings?.placeholder || ''}
          options={options}
          data-testid={`select-${key}`}
        />
      );
    }

    case 'icon_picker': {
      const options = field.options?.map(o => ({ value: o, label: o })) || [];
      return (
        <Select
          style={{ width: '100%' }}
          value={value || (options[0]?.value)}
          onChange={(v) => onChange(key, v)}
          options={options}
          data-testid={`select-${key}`}
        />
      );
    }

    case 'checkbox':
      return (
        <Checkbox
          checked={!!value}
          onChange={(e) => onChange(key, e.target.checked)}
          data-testid={`checkbox-${key}`}
        >
          {field.settings?.placeholder || ''}
        </Checkbox>
      );

    case 'number':
    case 'currency':
    case 'percentage':
      return (
        <InputNumber
          style={{ width: '100%' }}
          value={value}
          onChange={(v) => onChange(key, v)}
          placeholder={field.settings?.placeholder || ''}
          prefix={fieldType === 'currency' ? '$' : undefined}
          suffix={fieldType === 'percentage' ? '%' : undefined}
          data-testid={`input-${key}`}
        />
      );

    case 'date':
    case 'datetime':
      return (
        <DatePicker
          style={{ width: '100%' }}
          showTime={fieldType === 'datetime'}
          onChange={(_, dateStr) => onChange(key, dateStr)}
          data-testid={`input-${key}`}
        />
      );

    case 'email':
      return (
        <Input
          type="email"
          value={value || ''}
          onChange={(e) => onChange(key, e.target.value)}
          placeholder={field.settings?.placeholder || ''}
          data-testid={`input-${key}`}
        />
      );

    case 'phone':
      return (
        <Input
          value={value || ''}
          onChange={(e) => onChange(key, e.target.value)}
          placeholder={field.settings?.placeholder || ''}
          data-testid={`input-${key}`}
        />
      );

    case 'url':
      return (
        <Input
          type="url"
          value={value || ''}
          onChange={(e) => onChange(key, e.target.value)}
          placeholder={field.settings?.placeholder || ''}
          data-testid={`input-${key}`}
        />
      );

    case 'location':
      return (
        <LocationPicker
          value={value || null}
          onChange={(v) => onChange(key, v)}
          required={field.required}
        />
      );

    case 'text':
    default:
      return (
        <Input
          value={value || ''}
          onChange={(e) => onChange(key, e.target.value)}
          placeholder={field.settings?.placeholder || ''}
          maxLength={field.settings?.maxLength}
          data-testid={`input-${key}`}
        />
      );
  }
}

export function loadTemplateSections(moduleId: string, defaultSections: SectionDefinition[]): SectionDefinition[] {
  try {
    const saved = localStorage.getItem(`sysDefaultTemplate_${moduleId}`);
    if (saved) {
      const parsed = JSON.parse(saved) as SectionDefinition[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {}
  return defaultSections;
}

const DynamicTemplateSections: React.FC<DynamicTemplateSectionsProps> = ({
  sections,
  values,
  onChange,
  selectOptionsMap,
  onSelectChange,
}) => {
  const nonSystemSections = sections.filter(s => s.id !== 'section_system');

  return (
    <>
      {nonSystemSections.map((section, sIdx) => {
        const fields = section.fields.filter(f => f.id !== 'sys_name_id');
        if (fields.length === 0 && sIdx > 0) return null;

        return (
          <div key={section.id} style={sIdx > 0 ? { borderTop: '1px solid #f0f0f0', marginTop: 24, paddingTop: 24 } : undefined}>
            <Title level={5} style={{ margin: '0 0 20px 0', fontWeight: 600 }}>
              {section.name}
            </Title>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              {fields.map(field => {
                const isRequired = field.required;
                const isFullWidth = field.type === 'location' || (field.colSpan === 2);

                return (
                  <div key={field.id} style={isFullWidth ? { gridColumn: '1 / -1' } : undefined}>
                    <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                      {isRequired ? '* ' : ''}{field.label}
                    </Text>
                    {renderField(field, values[field.key], onChange, selectOptionsMap, onSelectChange)}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
};

export default DynamicTemplateSections;
