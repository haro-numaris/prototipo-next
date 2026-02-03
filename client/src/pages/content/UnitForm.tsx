import React, { useState } from 'react';
import { Typography, Button, Input, Select, Dropdown, message, Modal, Divider } from 'antd';
import { CarOutlined, LinkOutlined, DownOutlined, CheckOutlined, PlusOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';

const { Title, Text } = Typography;
const { TextArea } = Input;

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
  
  const [template, setTemplate] = useState('vehicle');
  const [name, setName] = useState(existingUnit?.name || '');
  const [description, setDescription] = useState(existingUnit?.description || '');
  const [plates, setPlates] = useState(existingUnit?.plates || '');
  const [vin, setVin] = useState(existingUnit?.vin || '');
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
                    { value: 'car', label: <span style={{ fontSize: 18 }}>🚗</span> },
                    { value: 'pickup', label: <span style={{ fontSize: 18 }}>🛻</span> },
                    { value: 'van', label: <span style={{ fontSize: 18 }}>🚐</span> },
                    { value: 'truck', label: <span style={{ fontSize: 18 }}>🚚</span> },
                    { value: 'bus', label: <span style={{ fontSize: 18 }}>🚌</span> },
                    { value: 'motorcycle', label: <span style={{ fontSize: 18 }}>🏍️</span> },
                    { value: 'tractor', label: <span style={{ fontSize: 18 }}>🚜</span> },
                    { value: 'excavator', label: <span style={{ fontSize: 18 }}>🏗️</span> },
                    { value: 'trailer', label: <span style={{ fontSize: 18 }}>🚛</span> },
                    { value: 'ambulance', label: <span style={{ fontSize: 18 }}>🚑</span> },
                    { value: 'police', label: <span style={{ fontSize: 18 }}>🚓</span> },
                    { value: 'taxi', label: <span style={{ fontSize: 18 }}>🚕</span> },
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
                  style={{ width: 'calc(50% - 12px)' }}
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
            </div>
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

export default UnitForm;
