import React, { useState, useMemo } from 'react';
import { Typography, Button, Input, Select, Dropdown, message, Modal, Divider, Checkbox } from 'antd';
import { CarOutlined, LinkOutlined, DownOutlined, CheckOutlined, PlusOutlined } from '@ant-design/icons';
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
  { key: 'icon', label: 'Icono', type: 'icon_picker' as FieldType, options: ['truck', 'car', 'clipboard', 'package', 'route', 'fuel', 'gauge', 'wrench', 'circle-dot'] },
  { key: 'description', label: 'Descripción', type: 'textarea' as FieldType },
  { key: 'plates', label: 'Placas', type: 'text' as FieldType },
  { key: 'vin', label: 'VIN', type: 'text' as FieldType },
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

const mockUnits: Record<string, any> = {
  '1': { id: '1', name: 'Uniadad de prueba 123', description: '', plates: '', vin: '', assignedDevice: '' },
  '15': { id: '15', name: 'Daniel Sanchez', description: '', plates: '', vin: '', assignedDevice: '863719067340225' },
};

const mockDevices = [
  { value: '11111', label: '11111' },
  { value: '1234567890', label: '1234567890' },
  { value: '860896051451300', label: '860896051451300' },
  { value: '860896051514040', label: '860896051514040' },
  { value: '860896051611473', label: '860896051611473' },
  { value: '860896052200011', label: '860896052200011' },
];

const mockManufacturers = [
  { value: 'queclink', label: 'Queclink' },
  { value: 'teltonika', label: 'Teltonika' },
  { value: 'calamp', label: 'CalAmp' },
];

const mockModels: Record<string, { value: string; label: string }[]> = {
  queclink: [
    { value: 'gl300', label: 'GL300' },
    { value: 'gv500', label: 'GV500' },
  ],
  teltonika: [
    { value: 'fmb120', label: 'FMB120' },
    { value: 'fmb920', label: 'FMB920' },
  ],
  calamp: [
    { value: 'lmu2630', label: 'LMU-2630' },
  ],
};

const UnitForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  
  const existingUnit = id ? mockUnits[id] : null;

  const defaultSections = useMemo(() => loadTemplateSections('sys_units', DEFAULT_SECTIONS), []);

  const allSystemTemplates = useMemo(() => {
    try {
      const all = JSON.parse(localStorage.getItem('sysModuleTemplates') || '[]') as { id: string; moduleId: string; name: string; isActive: boolean; sections: SectionDefinition[] }[];
      return all.filter(t => t.moduleId === 'sys_units' && t.isActive);
    } catch { return []; }
  }, []);

  const templateOptions = useMemo(() => {
    const opts: { key: string; label: string; sections: SectionDefinition[] }[] = [
      { key: 'default', label: 'Predeterminada', sections: defaultSections },
      ...allSystemTemplates.map(t => ({ key: t.id, label: t.name, sections: t.sections })),
    ];
    return opts;
  }, [defaultSections, allSystemTemplates]);

  const [selectedTemplateKey, setSelectedTemplateKey] = useState(templateOptions[0]?.key || 'default');

  const templateSections = useMemo(() => {
    const found = templateOptions.find(t => t.key === selectedTemplateKey);
    return found ? found.sections : defaultSections;
  }, [selectedTemplateKey, templateOptions, defaultSections]);

  const handleTemplateChange = (key: string) => {
    setSelectedTemplateKey(key);
    setFormValues({ icon: 'car' });
    setName('');
  };

  const [name, setName] = useState(existingUnit?.name || '');
  const [formValues, setFormValues] = useState<Record<string, any>>(() => {
    if (existingUnit) {
      return {
        description: existingUnit.description || '',
        plates: existingUnit.plates || '',
        vin: existingUnit.vin || '',
        icon: 'car',
      };
    }
    return { icon: 'car' };
  });
  const [assignedDevice, setAssignedDevice] = useState(existingUnit?.assignedDevice || '');
  const [devices, setDevices] = useState(mockDevices);

  const [createDeviceModalOpen, setCreateDeviceModalOpen] = useState(false);
  const [confirmCloseModalOpen, setConfirmCloseModalOpen] = useState(false);
  const [newDeviceManufacturer, setNewDeviceManufacturer] = useState<string>('');
  const [newDeviceModel, setNewDeviceModel] = useState<string>('');
  const [newDeviceIdentifier, setNewDeviceIdentifier] = useState('');
  const [newDeviceDescription, setNewDeviceDescription] = useState('');
  const [newDevicePhone, setNewDevicePhone] = useState('');
  const [newDevicePassword, setNewDevicePassword] = useState('');

  const handleFieldChange = (key: string, value: any) => {
    setFormValues(prev => ({ ...prev, [key]: value }));
  };

  const hasDeviceFormChanges = () => {
    return newDeviceManufacturer || newDeviceModel || newDeviceIdentifier || 
           newDeviceDescription || newDevicePhone || newDevicePassword;
  };

  const handleCloseDeviceModal = () => {
    if (hasDeviceFormChanges()) {
      setConfirmCloseModalOpen(true);
    } else {
      setCreateDeviceModalOpen(false);
    }
  };

  const handleConfirmClose = () => {
    setConfirmCloseModalOpen(false);
    setCreateDeviceModalOpen(false);
    setNewDeviceManufacturer('');
    setNewDeviceModel('');
    setNewDeviceIdentifier('');
    setNewDeviceDescription('');
    setNewDevicePhone('');
    setNewDevicePassword('');
  };

  const handleSave = () => {
    if (!name.trim()) {
      message.error('El nombre es requerido');
      return;
    }
    message.success(isEdit ? 'Unidad actualizada' : 'Unidad creada');
    navigate('/contenido/unidades');
  };

  const handleCancel = () => {
    navigate(isEdit ? `/contenido/unidades/${id}` : '/contenido/unidades');
  };

  const handleCreateDevice = () => {
    if (!newDeviceManufacturer || !newDeviceModel || !newDeviceIdentifier) {
      message.error('Los campos marcados con * son requeridos');
      return;
    }
    
    const newDevice = { value: newDeviceIdentifier, label: newDeviceIdentifier };
    setDevices([...devices, newDevice]);
    setAssignedDevice(newDeviceIdentifier);
    setCreateDeviceModalOpen(false);
    
    setNewDeviceManufacturer('');
    setNewDeviceModel('');
    setNewDeviceIdentifier('');
    setNewDeviceDescription('');
    setNewDevicePhone('');
    setNewDevicePassword('');
    
    message.success('Dispositivo creado');
  };

  const selectedTemplateName = templateOptions.find(t => t.key === selectedTemplateKey)?.label || 'Predeterminada';

  const templateItems = templateOptions.map(opt => ({
    key: opt.key,
    label: (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {selectedTemplateKey === opt.key && <CheckOutlined style={{ color: '#1867FF' }} />}
        <span style={{ marginLeft: selectedTemplateKey === opt.key ? 0 : 22 }}>{opt.label}</span>
      </div>
    ),
  }));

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
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Title level={4} style={{ margin: 0, fontWeight: 600, fontSize: 18 }}>
            {isEdit ? 'Editar Unidad' : 'Crear Unidad'}
          </Title>
          {!isEdit && (
            <Dropdown
              menu={{
                items: [
                  { key: 'header', label: <Text style={{ color: '#8c8c8c', fontSize: 12 }}>Plantillas</Text>, disabled: true },
                  ...templateItems
                ],
                onClick: ({ key }) => key !== 'header' && handleTemplateChange(key)
              }}
              trigger={['click']}
            >
              <Button 
                style={{ 
                  borderRadius: 20, 
                  paddingLeft: 16, 
                  paddingRight: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}
              >
                {selectedTemplateName}
                <DownOutlined style={{ fontSize: 10 }} />
              </Button>
            </Dropdown>
          )}
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button onClick={handleCancel}>Cancelar</Button>
          <Button type="primary" onClick={handleSave}>Guardar</Button>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24, background: '#fff' }}>
        <div style={{ margin: '0 auto' }}>
          <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24 }}>
            {templateSections.filter(s => s.id !== 'section_system').map((section, sIdx) => {
              const hasNameField = section.fields.some(f => f.id === 'sys_name_id' || f.key === 'name');
              const SYS_META = ['sys_name_id', 'sys_created_by', 'sys_modified_by', 'sys_created_at', 'sys_modified_at'];
              const otherFields = section.fields.filter(f => !SYS_META.includes(f.id) && f.key !== 'name');
              if (!hasNameField && otherFields.length === 0) return null;
              return (
                <div key={section.id} style={sIdx > 0 ? { borderTop: '1px solid #f0f0f0', marginTop: 24, paddingTop: 24 } : undefined}>
                  <Title level={5} style={{ margin: '0 0 20px 0', fontWeight: 600 }}>
                    {section.name || 'Información general'}
                  </Title>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                    {hasNameField && (
                      <div>
                        <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                          * Nombre
                        </Text>
                        <Input 
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder=""
                          data-testid="input-unit-name"
                        />
                      </div>
                    )}
                    {otherFields.map(field => {
                      if (field.key === 'assignedDevice' || field.type === 'related_module') return (
                        <div key={field.id}>
                          <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                            {field.label}
                          </Text>
                          <Select
                            style={{ width: '100%' }}
                            value={assignedDevice || undefined}
                            onChange={setAssignedDevice}
                            placeholder="Seleccionar Dispositivo"
                            allowClear
                            suffixIcon={<LinkOutlined style={{ color: '#8c8c8c' }} />}
                            data-testid="select-unit-device"
                            dropdownRender={(menu) => (
                              <>
                                {menu}
                                <Divider style={{ margin: '8px 0' }} />
                                <div 
                                  style={{ 
                                    padding: '8px 12px', 
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    color: '#1867FF'
                                  }}
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => setCreateDeviceModalOpen(true)}
                                  data-testid="button-create-device"
                                >
                                  <PlusOutlined />
                                  Crear Dispositivo
                                </div>
                              </>
                            )}
                            options={devices}
                          />
                        </div>
                      );
                      return (
                        <div key={field.id} style={{ gridColumn: (field.type === 'location' || field.type === 'textarea' || field.colSpan === 2) ? '1 / -1' : undefined }}>
                          {field.type !== 'checkbox' && (
                            <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                              {field.required ? '* ' : ''}{field.label}
                            </Text>
                          )}
                          {renderFieldForForm(field, formValues[field.key], handleFieldChange)}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Modal
        title="Crear Dispositivo"
        open={createDeviceModalOpen}
        onCancel={handleCloseDeviceModal}
        footer={[
          <Button key="cancel" onClick={handleCloseDeviceModal}>
            Cancelar
          </Button>,
          <Button key="save" type="primary" onClick={handleCreateDevice}>
            Guardar
          </Button>
        ]}
        width={560}
        destroyOnHidden
      >
        <div style={{ paddingTop: 16 }}>
          <Text strong style={{ display: 'block', marginBottom: 16, color: '#262626' }}>
            Información general
          </Text>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                * Fabricante
              </Text>
              <Select
                style={{ width: '100%' }}
                value={newDeviceManufacturer || undefined}
                onChange={(value) => {
                  setNewDeviceManufacturer(value);
                  setNewDeviceModel('');
                }}
                placeholder="Seleccionar fabricante"
                suffixIcon={<LinkOutlined style={{ color: '#8c8c8c' }} />}
                options={mockManufacturers}
                data-testid="select-device-manufacturer"
              />
            </div>
            
            <div>
              <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                * Modelo
              </Text>
              <Select
                style={{ width: '100%' }}
                value={newDeviceModel || undefined}
                onChange={setNewDeviceModel}
                placeholder="Seleccionar modelo"
                suffixIcon={<LinkOutlined style={{ color: '#8c8c8c' }} />}
                options={newDeviceManufacturer ? mockModels[newDeviceManufacturer] || [] : []}
                disabled={!newDeviceManufacturer}
                data-testid="select-device-model"
              />
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                * Identificador
              </Text>
              <Input
                value={newDeviceIdentifier}
                onChange={(e) => setNewDeviceIdentifier(e.target.value)}
                placeholder=""
                data-testid="input-device-identifier"
              />
            </div>
            
            <div>
              <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                Descripción
              </Text>
              <TextArea
                value={newDeviceDescription}
                onChange={(e) => setNewDeviceDescription(e.target.value)}
                rows={3}
                maxLength={350}
                showCount
                placeholder=""
                data-testid="input-device-description"
              />
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                Teléfono
              </Text>
              <Input
                value={newDevicePhone}
                onChange={(e) => setNewDevicePhone(e.target.value)}
                placeholder=""
                data-testid="input-device-phone"
              />
            </div>
            
            <div>
              <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                Contraseña
              </Text>
              <Input
                value={newDevicePassword}
                onChange={(e) => setNewDevicePassword(e.target.value)}
                placeholder=""
                data-testid="input-device-password"
              />
            </div>
          </div>
        </div>
      </Modal>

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
              Perderás los cambios que no han sido guardados. ¿Estás seguro que deseas abandonar esta pantalla?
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

function renderFieldForForm(field: FieldDefinition, value: any, onChange: (key: string, val: any) => void) {
  const key = field.key;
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
          data-testid={`input-unit-${key}`}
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
          style={{ width: '100%' }}
          value={value || iconOptions[0]?.value}
          onChange={(v) => onChange(key, v)}
          options={iconOptions}
          data-testid={`select-unit-${key}`}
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
          data-testid={`select-unit-${key}`}
        />
      );
    }
    case 'checkbox':
      return (
        <Checkbox
          checked={!!value}
          onChange={(e: any) => onChange(key, e.target.checked)}
          data-testid={`checkbox-unit-${key}`}
        >
          {field.label}
        </Checkbox>
      );
    case 'number':
    case 'currency':
    case 'percentage':
      return (
        <Input
          type="number"
          value={value || ''}
          onChange={(e) => onChange(key, e.target.value)}
          placeholder={field.settings?.placeholder || ''}
          data-testid={`input-unit-${key}`}
        />
      );
    case 'location':
      return (
        <LocationPicker
          value={value || null}
          onChange={(v) => onChange(key, v)}
          data-testid={`input-unit-${key}`}
        />
      );
    case 'date':
    case 'datetime':
    case 'email':
    case 'phone':
    case 'url':
    case 'text':
    default:
      return (
        <Input
          value={value || ''}
          onChange={(e) => onChange(key, e.target.value)}
          placeholder={field.settings?.placeholder || ''}
          data-testid={`input-unit-${key}`}
        />
      );
  }
}

export default UnitForm;
