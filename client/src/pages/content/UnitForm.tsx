import React, { useState } from 'react';
import { Typography, Button, Input, Select, Dropdown, message } from 'antd';
import { CarOutlined, LinkOutlined, DownOutlined, CheckOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';

const { Title, Text } = Typography;
const { TextArea } = Input;

const mockUnits: Record<string, any> = {
  '1': { id: '1', name: 'Uniadad de prueba 123', description: '', plates: '', vin: '', assignedDevice: '' },
  '15': { id: '15', name: 'Daniel Sanchez', description: '', plates: '', vin: '', assignedDevice: '863719067340225' },
};

const UnitForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  
  const existingUnit = id ? mockUnits[id] : null;
  
  const [template, setTemplate] = useState('vehicle');
  const [name, setName] = useState(existingUnit?.name || '');
  const [description, setDescription] = useState(existingUnit?.description || '');
  const [plates, setPlates] = useState(existingUnit?.plates || '');
  const [vin, setVin] = useState(existingUnit?.vin || '');
  const [assignedDevice, setAssignedDevice] = useState(existingUnit?.assignedDevice || '');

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

  const templateItems = [
    { 
      key: 'vehicle', 
      label: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {template === 'vehicle' && <CheckOutlined style={{ color: '#1867FF' }} />}
          <span style={{ marginLeft: template === 'vehicle' ? 0 : 22 }}>Vehículo</span>
        </div>
      )
    },
    { 
      key: 'template', 
      label: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {template === 'template' && <CheckOutlined style={{ color: '#1867FF' }} />}
          <span style={{ marginLeft: template === 'template' ? 0 : 22 }}>Nueva unidad de prueba</span>
        </div>
      )
    },
  ];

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
                onClick: ({ key }) => key !== 'header' && setTemplate(key)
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
                {template === 'vehicle' ? 'Vehículo' : 'Nueva unidad de prueba'}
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
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24 }}>
            <Title level={5} style={{ margin: '0 0 20px 0', fontWeight: 600 }}>Información general</Title>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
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
              
              <div>
                <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                  * Ícono
                </Text>
                <Select
                  style={{ width: '100%' }}
                  defaultValue="car"
                  data-testid="select-unit-icon"
                  options={[
                    { value: 'car', label: <span><CarOutlined style={{ marginRight: 8 }} /></span> }
                  ]}
                />
              </div>
              
              <div>
                <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                  Descripción
                </Text>
                <TextArea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  maxLength={350}
                  showCount
                  placeholder=""
                  data-testid="input-unit-description"
                />
              </div>
              
              <div>
                <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                  Placas
                </Text>
                <Input 
                  value={plates}
                  onChange={(e) => setPlates(e.target.value)}
                  placeholder=""
                  data-testid="input-unit-plates"
                />
              </div>
              
              <div style={{ gridColumn: '1 / 2' }}>
                <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                  VIN
                </Text>
                <Input 
                  value={vin}
                  onChange={(e) => setVin(e.target.value)}
                  placeholder=""
                  data-testid="input-unit-vin"
                />
              </div>
            </div>
            
            <div style={{ borderTop: '1px solid #f0f0f0', marginTop: 24, paddingTop: 24 }}>
              <Title level={5} style={{ margin: '0 0 20px 0', fontWeight: 600 }}>Información de sistema</Title>
              
              <div>
                <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                  Dispositivo asignado
                </Text>
                <Select
                  style={{ width: '50%' }}
                  value={assignedDevice || undefined}
                  onChange={setAssignedDevice}
                  placeholder="Seleccionar Dispositivo"
                  allowClear
                  suffixIcon={<LinkOutlined style={{ color: '#8c8c8c' }} />}
                  data-testid="select-unit-device"
                  options={[
                    { value: '863719067340225', label: '863719067340225' },
                    { value: '865124070147220', label: '865124070147220' },
                    { value: '865124070147154', label: '865124070147154' },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnitForm;
