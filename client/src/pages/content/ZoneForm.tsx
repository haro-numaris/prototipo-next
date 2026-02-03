import React, { useState } from 'react';
import { Typography, Button, Input, Select, message } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';

const { Title, Text } = Typography;
const { TextArea } = Input;

const ZoneForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);
  
  const [name, setName] = useState(isEditing ? 'test' : '');
  const [icon, setIcon] = useState('📍');
  const [description, setDescription] = useState('');
  const [radius, setRadius] = useState('300');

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
          <Title level={5} style={{ margin: '0 0 20px 0', fontWeight: 600 }}>Información general</Title>
          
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
          
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
              <Text style={{ color: '#ff4d4f' }}>*</Text>
              <Text style={{ fontWeight: 500 }}>Ícono</Text>
            </div>
            <Select 
              value={icon}
              onChange={setIcon}
              style={{ width: '100%' }}
              options={[
                { value: '📍', label: '📍 Pin' },
                { value: '🏢', label: '🏢 Edificio' },
                { value: '🏠', label: '🏠 Casa' },
                { value: '🏭', label: '🏭 Fábrica' },
                { value: '⭐', label: '⭐ Estrella' },
              ]}
              data-testid="select-zone-icon"
            />
          </div>
          
          <div>
            <Text style={{ fontWeight: 500, display: 'block', marginBottom: 8 }}>Descripción</Text>
            <TextArea 
              placeholder="Agregar descripción"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              showCount
              maxLength={350}
              data-testid="input-zone-description"
            />
          </div>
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

export default ZoneForm;
