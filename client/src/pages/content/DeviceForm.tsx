import React, { useState, useEffect, useMemo } from 'react';
import { Typography, Button, Input, Select, message, Modal, Spin, Checkbox } from 'antd';
import { LinkOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { loadTemplateSections } from '../../components/common/DynamicTemplateSections';
import LocationPicker from '../../components/common/LocationPicker';
import type { SectionDefinition, FieldDefinition, FieldType } from '../../lib/customModulesStore';

const { Title, Text } = Typography;
const { TextArea } = Input;

const PARSER_OPTIONS = ['Queclink', 'Teltonika', 'CalAmp', 'Ruptela', 'Concox', 'Meitrack', 'Suntech', 'Coban', 'Xirgo', 'Otro'];

const SYSTEM_MODULE_FIELDS = [
  { key: 'manufacturer', label: 'Fabricante', type: 'select' as FieldType, locked: true, options: ['Queclink', 'Teltonika', 'CalAmp', 'Ruptela', 'Concox', 'Meitrack', 'Suntech', 'Coban', 'Xirgo', 'Otro'] },
  { key: 'model', label: 'Modelo', type: 'select' as FieldType, locked: true, options: ['GV300', 'GV500', 'GV55', 'GL300', 'FMB920', 'FMB120', 'FMB140', 'FMC130', 'LMU-2630', 'Otro'] },
  { key: 'parser', label: 'Parser', type: 'select' as FieldType, locked: true, options: PARSER_OPTIONS },
  { key: 'identifier', label: 'Identificador', type: 'text' as FieldType, locked: true },
  { key: 'description', label: 'Descripción', type: 'textarea' as FieldType },
  { key: 'phone', label: 'Teléfono', type: 'phone' as FieldType },
  { key: 'password', label: 'Contraseña', type: 'text' as FieldType },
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
    required: !['description', 'phone', 'password'].includes(f.key),
    settings: {},
    ...(f.options ? { options: f.options } : {}),
  })),
}];

const mockManufacturers = [
  { value: 'ruptela', label: 'Ruptela' },
  { value: 'suntech', label: 'Suntech' },
  { value: 'teltonika', label: 'Teltonika' },
];

const mockModels: Record<string, { value: string; label: string }[]> = {
  ruptela: [
    { value: 'fm-eco4', label: 'FM-Eco4' },
    { value: 'fm-pro4', label: 'FM-Pro4' },
  ],
  suntech: [
    { value: 'st340', label: 'ST340' },
    { value: 'st410', label: 'ST410' },
  ],
  teltonika: [
    { value: 'fmc130', label: 'FMC130' },
    { value: 'fmb920', label: 'FMB920' },
    { value: 'generico', label: 'Generico' },
  ],
};

interface DeviceData {
  id: string;
  identifier: string;
  manufacturer: string;
  model: string;
  parser: string;
  description: string;
  phone: string;
  password: string;
}

const DeviceForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  
  const [existingDevice, setExistingDevice] = useState<DeviceData | null>(null);
  const [loading, setLoading] = useState(isEdit);

  const templateSections = useMemo(() => {
    const sections = loadTemplateSections('sys_devices', DEFAULT_SECTIONS);
    const firstSection = sections.find(s => s.id !== 'section_system');
    if (firstSection) {
      const hasMfr = firstSection.fields.some(f => f.key === 'manufacturer');
      const hasModel = firstSection.fields.some(f => f.key === 'model');
      const hasParser = firstSection.fields.some(f => f.key === 'parser');
      const nameIdx = firstSection.fields.findIndex(f => f.id === 'sys_name_id');
      const insertAt = nameIdx >= 0 ? nameIdx + 1 : 0;
      if (!hasMfr) {
        firstSection.fields.splice(insertAt, 0, { id: 'sys_field_manufacturer', label: 'Fabricante', key: 'manufacturer', type: 'select' as FieldType, required: true, locked: true, settings: {} } as any);
      }
      if (!hasModel) {
        const mfrIdx = firstSection.fields.findIndex(f => f.key === 'manufacturer');
        firstSection.fields.splice(mfrIdx + 1, 0, { id: 'sys_field_model', label: 'Modelo', key: 'model', type: 'select' as FieldType, required: true, locked: true, settings: {} } as any);
      }
      if (!hasParser) {
        const modelIdx = firstSection.fields.findIndex(f => f.key === 'model');
        firstSection.fields.splice(modelIdx + 1, 0, { id: 'sys_field_parser', label: 'Parser', key: 'parser', type: 'select' as FieldType, required: true, locked: true, settings: {} } as any);
      }
    }
    return sections;
  }, []);

  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [confirmCloseModalOpen, setConfirmCloseModalOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit && id) {
      fetch(`/api/devices/${id}`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data) {
            setExistingDevice(data);
            setFormValues({
              manufacturer: data.manufacturer?.toLowerCase() || '',
              model: data.model?.toLowerCase() || '',
              parser: data.parser?.toLowerCase() || '',
              identifier: data.identifier || '',
              description: data.description === '-' ? '' : data.description || '',
              phone: data.phone === '-' ? '' : data.phone || '',
              password: data.password === '-' ? '' : data.password || '',
            });
          }
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleFieldChange = (key: string, value: any) => {
    setFormValues(prev => {
      const next = { ...prev, [key]: value };
      if (key === 'manufacturer') {
        next.model = '';
      }
      return next;
    });
    if (validationErrors[key]) {
      setValidationErrors(prev => ({ ...prev, [key]: '' }));
    }
  };

  const hasFormChanges = () => {
    if (isEdit) {
      return formValues.manufacturer !== (existingDevice?.manufacturer.toLowerCase() || '') ||
             formValues.model !== (existingDevice?.model.toLowerCase() || '') ||
             formValues.parser !== (existingDevice?.parser?.toLowerCase() || '') ||
             formValues.identifier !== (existingDevice?.identifier || '') ||
             formValues.description !== (existingDevice?.description === '-' ? '' : existingDevice?.description || '') ||
             formValues.phone !== (existingDevice?.phone === '-' ? '' : existingDevice?.phone || '') ||
             formValues.password !== (existingDevice?.password === '-' ? '' : existingDevice?.password || '');
    }
    return Object.values(formValues).some(v => v);
  };

  const handleSave = () => {
    const errors: Record<string, string> = {};
    const allFields = templateSections.flatMap(s => s.fields);
    allFields.forEach(f => {
      if (f.required && !formValues[f.key]) {
        errors[f.key] = `${f.label} es un campo obligatorio`;
      }
    });
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }
    
    message.success(isEdit ? 'Dispositivo actualizado' : 'Dispositivo creado');
    navigate('/contenido/dispositivos');
  };

  const handleCancel = () => {
    if (hasFormChanges()) {
      setConfirmCloseModalOpen(true);
    } else {
      navigate(isEdit ? `/contenido/dispositivos/${id}` : '/contenido/dispositivos');
    }
  };

  const handleConfirmClose = () => {
    setConfirmCloseModalOpen(false);
    navigate(isEdit ? `/contenido/dispositivos/${id}` : '/contenido/dispositivos');
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ 
        background: '#fff', 
        padding: '16px 24px', 
        borderBottom: '1px solid #f0f0f0',
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        flexShrink: 0
      }}>
        <Title level={4} style={{ margin: 0, fontWeight: 600, fontSize: 18 }}>
          {isEdit ? 'Editar Dispositivo' : 'Crear Dispositivo'}
        </Title>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button onClick={handleCancel}>Cancelar</Button>
          <Button type="primary" onClick={handleSave}>Guardar</Button>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24, background: '#fff' }}>
        <div style={{ margin: '0 auto' }}>
          <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24 }}>
            {templateSections.filter(s => s.id !== 'section_system').map((section, sIdx) => {
              const SYSTEM_META_IDS = ['sys_name_id', 'sys_created_by', 'sys_modified_by', 'sys_created_at', 'sys_modified_at'];
              const fields = section.fields.filter(f => !SYSTEM_META_IDS.includes(f.id));
              return (
                <div key={section.id} style={sIdx > 0 ? { borderTop: '1px solid #f0f0f0', marginTop: 24, paddingTop: 24 } : undefined}>
                  <Title level={5} style={{ margin: '0 0 20px 0', fontWeight: 600 }}>
                    {section.name}
                  </Title>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                    {fields.map(field => (
                      <div key={field.id} style={{ gridColumn: (field.colSpan === 2 || field.type === 'textarea') ? '1 / -1' : undefined }}>
                        {field.type !== 'checkbox' && (
                          <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                            {field.required ? '* ' : ''}{field.label}
                          </Text>
                        )}
                        {renderDeviceField(field, formValues, handleFieldChange, validationErrors, isEdit)}
                        {validationErrors[field.key] && (
                          <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{validationErrors[field.key]}</Text>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Modal
        open={confirmCloseModalOpen}
        onCancel={() => setConfirmCloseModalOpen(false)}
        closable={true}
        footer={null}
        width={400}
      >
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <div style={{ 
            width: 40, 
            height: 40, 
            borderRadius: '50%', 
            background: '#FFF7E6', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <span style={{ fontSize: 20, color: '#FA8C16' }}>!</span>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#262626' }}>
              No se han guardado los cambios
            </div>
            <div style={{ color: '#595959', fontSize: 14, marginBottom: 24 }}>
              Perderás los cambios que no han sido guardados. ¿Estás seguro que deseas abandonar esta página?
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button type="primary" onClick={() => setConfirmCloseModalOpen(false)}>
                Permanecer aquí
              </Button>
              <Button onClick={handleConfirmClose}>
                Sí, abandonar
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

function renderDeviceField(
  field: FieldDefinition,
  formValues: Record<string, any>,
  onChange: (key: string, val: any) => void,
  errors: Record<string, string>,
  isEdit: boolean,
) {
  const key = field.key;
  const value = formValues[key];
  const isLocked = (field as any).locked === true;
  const isReadOnly = isLocked && isEdit;

  if (key === 'manufacturer') {
    return (
      <Select
        style={{ width: '100%' }}
        value={value || undefined}
        onChange={(v) => onChange(key, v)}
        placeholder="Seleccionar fabricante"
        suffixIcon={<LinkOutlined style={{ color: '#8c8c8c' }} />}
        options={mockManufacturers}
        disabled={isReadOnly}
        status={errors[key] ? 'error' : undefined}
        data-testid="select-manufacturer"
      />
    );
  }

  if (key === 'model') {
    const mfr = formValues.manufacturer;
    return (
      <Select
        style={{ width: '100%' }}
        value={value || undefined}
        onChange={(v) => onChange(key, v)}
        placeholder="Seleccionar modelo"
        suffixIcon={<LinkOutlined style={{ color: '#8c8c8c' }} />}
        options={mfr ? mockModels[mfr] || [] : []}
        disabled={isReadOnly || !mfr}
        status={errors[key] ? 'error' : undefined}
        data-testid="select-model"
      />
    );
  }

  if (key === 'parser') {
    return (
      <Select
        style={{ width: '100%' }}
        value={value || undefined}
        onChange={(v) => onChange(key, v)}
        placeholder="Seleccionar parser"
        options={PARSER_OPTIONS.map(p => ({ value: p.toLowerCase(), label: p }))}
        disabled={isReadOnly}
        status={errors[key] ? 'error' : undefined}
        data-testid="select-parser"
      />
    );
  }

  switch (field.type) {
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
      const options = field.options?.map(o => ({ value: o, label: o })) || [];
      return (
        <Select
          style={{ width: '100%' }}
          value={value || undefined}
          onChange={(v) => onChange(key, v)}
          placeholder={`Seleccionar ${field.label.toLowerCase()}`}
          options={options}
          status={errors[key] ? 'error' : undefined}
          data-testid={`select-${key}`}
        />
      );
    }
    case 'checkbox':
      return (
        <Checkbox
          checked={!!value}
          onChange={(e: any) => onChange(key, e.target.checked)}
          data-testid={`checkbox-${key}`}
        >
          {field.label}
        </Checkbox>
      );
    case 'location':
      return (
        <LocationPicker
          value={value || null}
          onChange={(v) => onChange(key, v)}
          data-testid={`input-${key}`}
        />
      );
    case 'text':
    default:
      return (
        <Input
          value={value || ''}
          onChange={(e) => onChange(key, e.target.value)}
          disabled={isReadOnly}
          placeholder={field.settings?.placeholder || ''}
          status={errors[key] ? 'error' : undefined}
          data-testid={`input-${key}`}
        />
      );
  }
}

export default DeviceForm;
