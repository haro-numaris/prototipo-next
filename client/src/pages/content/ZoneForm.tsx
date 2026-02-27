import React, { useState, useMemo } from 'react';
import { Typography, Button, Input, Select, message, Checkbox } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { loadTemplateSections } from '../../components/common/DynamicTemplateSections';
import LocationPicker from '../../components/common/LocationPicker';
import type { SectionDefinition, FieldDefinition, FieldType } from '../../lib/customModulesStore';
import { MapPin, Building, Package, Shield, AlertTriangle, CircleDot, Tag, Settings, Truck, Car, Clipboard, Route, Fuel, Gauge, Wrench } from 'lucide-react';

const LUCIDE_ICON_MAP: Record<string, React.FC<{ size?: number }>> = {
  'map-pin': MapPin, building: Building, package: Package, shield: Shield,
  'alert-triangle': AlertTriangle, 'circle-dot': CircleDot, tag: Tag, settings: Settings,
  truck: Truck, car: Car, clipboard: Clipboard, route: Route, fuel: Fuel, gauge: Gauge, wrench: Wrench,
};

const { Title, Text } = Typography;
const { TextArea } = Input;

const SYSTEM_MODULE_FIELDS = [
  { key: 'icon', label: 'Icono', type: 'icon_picker' as FieldType, options: ['map-pin', 'building', 'package', 'shield', 'alert-triangle', 'circle-dot', 'tag', 'settings'] },
  { key: 'description', label: 'Descripción', type: 'textarea' as FieldType },
];

const DEFAULT_SECTIONS: SectionDefinition[] = [{
  id: 's_system_general',
  name: 'Información general',
  order: 0,
  fields: SYSTEM_MODULE_FIELDS.map((f) => ({
    id: `sys_field_${f.key}`,
    label: f.label,
    key: f.key,
    type: f.type,
    required: f.key !== 'description',
    settings: {},
    ...(f.options ? { options: f.options } : {}),
  })),
}];

const ZoneForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);

  const templateSections = useMemo(() => loadTemplateSections('sys_zones', DEFAULT_SECTIONS), []);

  const [name, setName] = useState(isEditing ? 'test' : '');
  const [formValues, setFormValues] = useState<Record<string, any>>({ icon: 'map-pin' });
  const [radius, setRadius] = useState('300');

  const handleFieldChange = (key: string, value: any) => {
    setFormValues(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    if (!name.trim()) {
      message.error('El nombre es obligatorio');
      return;
    }
    message.success(isEditing ? 'Zona actualizada' : 'Zona creada');
    navigate('/contenido/zonas');
  };

  const handleCancel = () => {
    navigate('/contenido/zonas');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#fff' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '16px 24px',
        borderBottom: '1px solid #f0f0f0'
      }}>
        <Title level={4} style={{ margin: 0 }}>
          {isEditing ? 'Editar zona' : 'Crear zona'}
        </Title>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button onClick={handleCancel} data-testid="button-cancel">Cancelar</Button>
          <Button type="primary" onClick={handleSave} data-testid="button-save">Guardar</Button>
        </div>
      </div>
      
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <div style={{ width: 280, borderRight: '1px solid #f0f0f0', padding: 24, overflow: 'auto' }}>
          {templateSections.filter(s => s.id !== 'section_system').map((section, sIdx) => (
            <div key={section.id} style={sIdx > 0 ? { borderTop: '1px solid #f0f0f0', marginTop: 20, paddingTop: 20 } : undefined}>
              <Title level={5} style={{ margin: '0 0 20px 0', fontWeight: 600 }}>{section.name}</Title>
              
              {section.fields.filter(f => f.id === 'sys_name_id' || f.key === 'name').length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
                    <Text style={{ color: '#ff4d4f' }}>*</Text>
                    <Text style={{ fontWeight: 500 }}>Nombre</Text>
                  </div>
                  <Input 
                    placeholder="Agregar nombre"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    data-testid="input-zone-name"
                  />
                </div>
              )}

              {section.fields.filter(f => !['sys_name_id', 'sys_created_by', 'sys_modified_by', 'sys_created_at', 'sys_modified_at'].includes(f.id) && f.key !== 'name').map(field => (
                <div key={field.id} style={{ marginBottom: 16 }}>
                  {field.type !== 'checkbox' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
                      {field.required && <Text style={{ color: '#ff4d4f' }}>*</Text>}
                      <Text style={{ fontWeight: 500 }}>{field.label}</Text>
                    </div>
                  )}
                  {renderZoneField(field, formValues[field.key], handleFieldChange)}
                </div>
              ))}
            </div>
          ))}
        </div>
        
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 16, 
            padding: '12px 16px',
            borderBottom: '1px solid #f0f0f0',
            background: '#fafafa'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Button size="small">⬡</Button>
              <Button size="small" type="primary">●</Button>
              <Button size="small">■</Button>
              <Button size="small">═</Button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Button size="small">↩</Button>
              <Button size="small">🗑</Button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
              <Text>Radio</Text>
              <Input 
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
                style={{ width: 80 }}
                suffix="m"
                data-testid="input-zone-radius"
              />
            </div>
          </div>
          
          <div style={{ 
            flex: 1, 
            background: '#e8e8e8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative'
          }}>
            <div style={{
              width: 350,
              height: 350,
              borderRadius: '50%',
              background: 'rgba(24, 103, 255, 0.3)',
              border: '2px dashed #1867FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'move'
            }}>
              <div style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: '#1867FF'
              }} />
            </div>
            
            <div style={{ position: 'absolute', bottom: 80, left: '50%', transform: 'translateX(-50%)' }}>
              <div style={{ 
                background: '#fff', 
                padding: '4px 12px', 
                borderRadius: 4,
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}>
                <span>📍</span>
                <Text>{name || 'Nombre'}</Text>
              </div>
            </div>
            
            <div style={{ position: 'absolute', bottom: 16, right: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Button size="small">⛶</Button>
              <Button size="small">+</Button>
              <Button size="small">−</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function renderZoneField(field: FieldDefinition, value: any, onChange: (key: string, val: any) => void) {
  const key = field.key;
  switch (field.type) {
    case 'textarea':
      return (
        <TextArea 
          placeholder={field.settings?.placeholder || `Agregar ${field.label.toLowerCase()}`}
          rows={4}
          value={value || ''}
          onChange={(e) => onChange(key, e.target.value)}
          showCount
          maxLength={field.settings?.maxLength || 350}
          data-testid={`input-zone-${key}`}
        />
      );
    case 'icon_picker': {
      const iconOptions = (field.options || []).map(o => {
        const IconComp = LUCIDE_ICON_MAP[o];
        return {
          value: o,
          label: (
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {IconComp ? <IconComp size={16} /> : null}
              {o}
            </span>
          ),
        };
      });
      return (
        <Select 
          value={value || iconOptions[0]?.value}
          onChange={(v) => onChange(key, v)}
          style={{ width: '100%' }}
          options={iconOptions}
          data-testid={`select-zone-${key}`}
        />
      );
    }
    case 'select': {
      const options = field.options?.map(o => ({ value: o, label: o })) || [];
      return (
        <Select
          style={{ width: '100%' }}
          value={value || undefined}
          onChange={(v) => onChange(key, v)}
          placeholder={`Seleccionar ${field.label.toLowerCase()}`}
          options={options}
          data-testid={`select-zone-${key}`}
        />
      );
    }
    case 'checkbox':
      return (
        <Checkbox
          checked={!!value}
          onChange={(e: any) => onChange(key, e.target.checked)}
          data-testid={`checkbox-zone-${key}`}
        >
          {field.label}
        </Checkbox>
      );
    case 'location':
      return (
        <LocationPicker
          value={value || null}
          onChange={(v) => onChange(key, v)}
          data-testid={`input-zone-${key}`}
        />
      );
    case 'text':
    default:
      return (
        <Input 
          placeholder={field.settings?.placeholder || ''}
          value={value || ''}
          onChange={(e) => onChange(key, e.target.value)}
          data-testid={`input-zone-${key}`}
        />
      );
  }
}

export default ZoneForm;
