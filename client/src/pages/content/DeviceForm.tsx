import React, { useState, useEffect } from 'react';
import { Typography, Button, Input, Select, message, Modal, Spin } from 'antd';
import { LinkOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';

const { Title, Text } = Typography;
const { TextArea } = Input;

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
  
  const [manufacturer, setManufacturer] = useState('');
  const [model, setModel] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  
  const [confirmCloseModalOpen, setConfirmCloseModalOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit && id) {
      fetch(`/api/devices/${id}`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data) {
            setExistingDevice(data);
            setManufacturer(data.manufacturer?.toLowerCase() || '');
            setModel(data.model?.toLowerCase() || '');
            setIdentifier(data.identifier || '');
            setDescription(data.description === '-' ? '' : data.description || '');
            setPhone(data.phone === '-' ? '' : data.phone || '');
            setPassword(data.password === '-' ? '' : data.password || '');
          }
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const hasFormChanges = () => {
    if (isEdit) {
      return manufacturer !== (existingDevice?.manufacturer.toLowerCase() || '') ||
             model !== (existingDevice?.model.toLowerCase() || '') ||
             identifier !== (existingDevice?.identifier || '') ||
             description !== (existingDevice?.description === '-' ? '' : existingDevice?.description || '') ||
             phone !== (existingDevice?.phone === '-' ? '' : existingDevice?.phone || '') ||
             password !== (existingDevice?.password === '-' ? '' : existingDevice?.password || '');
    }
    return manufacturer || model || identifier || description || phone || password;
  };

  const handleSave = () => {
    const errors: Record<string, string> = {};
    if (!manufacturer) errors.manufacturer = 'Fabricante es un campo obligatorio';
    if (!model) errors.model = 'Modelo es un campo obligatorio';
    if (!identifier) errors.identifier = 'Identificador es un campo obligatorio';
    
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
            <Title level={5} style={{ margin: '0 0 20px 0', fontWeight: 600 }}>Información general</Title>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <div>
                <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                  * Fabricante
                </Text>
                <Select
                  style={{ width: '100%' }}
                  value={manufacturer || undefined}
                  onChange={(value) => {
                    setManufacturer(value);
                    setModel('');
                    setValidationErrors({ ...validationErrors, manufacturer: '' });
                  }}
                  placeholder="Seleccionar fabricante"
                  suffixIcon={<LinkOutlined style={{ color: '#8c8c8c' }} />}
                  options={mockManufacturers}
                  status={validationErrors.manufacturer ? 'error' : undefined}
                  data-testid="select-manufacturer"
                />
                {validationErrors.manufacturer && (
                  <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{validationErrors.manufacturer}</Text>
                )}
              </div>
              
              <div>
                <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                  * Modelo
                </Text>
                <Select
                  style={{ width: '100%' }}
                  value={model || undefined}
                  onChange={(value) => {
                    setModel(value);
                    setValidationErrors({ ...validationErrors, model: '' });
                  }}
                  placeholder="Seleccionar modelo"
                  suffixIcon={<LinkOutlined style={{ color: '#8c8c8c' }} />}
                  options={manufacturer ? mockModels[manufacturer] || [] : []}
                  disabled={!manufacturer}
                  status={validationErrors.model ? 'error' : undefined}
                  data-testid="select-model"
                />
                {validationErrors.model && (
                  <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{validationErrors.model}</Text>
                )}
              </div>
              
              <div>
                <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                  * Identificador
                </Text>
                <Input
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setValidationErrors({ ...validationErrors, identifier: '' });
                  }}
                  placeholder=""
                  status={validationErrors.identifier ? 'error' : undefined}
                  data-testid="input-identifier"
                />
                {validationErrors.identifier && (
                  <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{validationErrors.identifier}</Text>
                )}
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
                  data-testid="input-description"
                />
              </div>
              
              <div>
                <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                  Teléfono
                </Text>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder=""
                  data-testid="input-phone"
                />
              </div>
              
              <div>
                <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                  Contraseña
                </Text>
                <Input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder=""
                  data-testid="input-password"
                />
              </div>
            </div>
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

export default DeviceForm;
