import React, { useState } from 'react';
import { 
  Typography, Button, Select, Input, Tag, Space, Alert, message, Card, Radio
} from 'antd';
import { 
  InfoCircleOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSupportSessionsStore, TicketPriority } from '../../lib/supportSessionsStore';
import { INITIAL_DATA } from '../../lib/mockData';
import { 
  ConfigCard, ConfigSection, FormLabel, ConfigRow, ConfigCol 
} from '../../components/common/ConfigComponents';

const { Title, Text } = Typography;
const { TextArea } = Input;

const CATEGORIES = [
  { value: 'Incidencia', label: 'Incidencia' },
  { value: 'Configuración', label: 'Configuración' },
  { value: 'Datos', label: 'Datos' },
  { value: 'Reportes', label: 'Reportes' },
  { value: 'Otro', label: 'Otro' },
];

const PRIORITIES = [
  { value: 'low', label: 'Baja' },
  { value: 'medium', label: 'Media' },
  { value: 'high', label: 'Alta' },
];

const MODULE_OPTIONS = [
  'Unidades', 'Zonas', 'Reglas', 'Eventos', 'Reportes', 'Dispositivos'
];

interface CloneData {
  category: string;
  description: string;
  profileId: string;
  accessRules: {
    allowed: string[];
    restricted: string[];
  };
}

const SupportSessionNew: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addSession } = useSupportSessionsStore();
  
  const cloneData = (location.state as { cloneFrom?: CloneData })?.cloneFrom;

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<string>(cloneData?.category || '');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [description, setDescription] = useState(cloneData?.description || '');
  
  // Access Control Mock State
  const [accessScope, setAccessScope] = useState<'global' | 'limited'>('global');
  const [mockModuleSelections, setMockModuleSelections] = useState<Record<string, { tags: string[], records: string[] }>>({});

  const handleCreate = () => {
    if (!subject || !category || description.trim().length === 0) {
      message.error('Por favor completa los campos obligatorios');
      return;
    }

    const sessionId = addSession({
      subject,
      status: 'open',
      priority,
      category,
      description,
      profileId: 'sys-support-readonly',
      profileName: 'Soporte (solo lectura)',
      accessRules: {
        allowed: accessScope === 'global' ? ['global'] : [],
        restricted: []
      },
      createdBy: 'Carlos Mendoza',
    });
    
    message.success('Ticket de soporte creado correctamente');
    navigate(`/usuarios/soporte/${sessionId}`);
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ 
        padding: '16px 24px', 
        background: '#fff',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button type="text" onClick={() => navigate('/usuarios/soporte')} style={{ padding: '4px 8px' }}>
            ←
          </Button>
          <div>
            <Title level={4} style={{ margin: 0, fontWeight: 600 }}>Nuevo ticket de soporte</Title>
            <Text type="secondary">Abre un ticket para comunicarte con soporte y dar seguimiento al caso.</Text>
          </div>
        </div>
        <Space>
          <Button onClick={() => navigate('/usuarios/soporte')}>Cancelar</Button>
          <Button type="primary" onClick={handleCreate}>
            Crear ticket
          </Button>
        </Space>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        <div style={{ maxWidth: '98%', margin: '0 auto' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <ConfigCard title="Información del ticket">
              <ConfigSection>
                <FormLabel label="Asunto" required />
                <Input 
                  placeholder="Ej: Problema con reporte de combustible" 
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  size="large"
                />
              </ConfigSection>

              <ConfigRow>
                <ConfigCol span={12}>
                  <ConfigSection>
                    <FormLabel label="Categoría" required />
                    <Select
                      style={{ width: '100%' }}
                      placeholder="Seleccionar categoría..."
                      value={category || undefined}
                      onChange={setCategory}
                      options={CATEGORIES}
                      size="large"
                    />
                  </ConfigSection>
                </ConfigCol>
                <ConfigCol span={12}>
                  <ConfigSection>
                    <FormLabel label="Prioridad" />
                    <Select
                      style={{ width: '100%' }}
                      value={priority}
                      onChange={setPriority}
                      options={PRIORITIES}
                      size="large"
                    />
                  </ConfigSection>
                </ConfigCol>
              </ConfigRow>
              
              <ConfigSection>
                <FormLabel label="Descripción" required />
                <TextArea
                  rows={4}
                  placeholder="Describe el problema o solicitud de soporte..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  showCount
                  maxLength={500}
                />
              </ConfigSection>
            </ConfigCard>

            <ConfigCard title="Acceso del soporte">
              <Alert 
                message="El agente inicia con acceso de solo lectura." 
                type="info" 
                showIcon 
                style={{ marginBottom: 24 }}
              />
              
              <ConfigSection>
                <FormLabel label="Perfil del agente" />
                <Select
                  style={{ width: '100%' }}
                  value="sys-support-readonly"
                  disabled
                  options={[{ value: 'sys-support-readonly', label: 'Soporte (solo lectura)' }]}
                  size="large"
                />
              </ConfigSection>

              <ConfigSection>
                <FormLabel label="Control de acceso" />
                <Radio.Group 
                  value={accessScope} 
                  onChange={(e) => setAccessScope(e.target.value)}
                  optionType="button"
                  buttonStyle="solid"
                >
                  <Radio.Button value="global">Global</Radio.Button>
                  <Radio.Button value="limited">Limitado</Radio.Button>
                </Radio.Group>
              </ConfigSection>

              {accessScope === 'limited' && (
                <div style={{ 
                  background: '#fafafa', 
                  padding: 16, 
                  borderRadius: 8,
                  border: '1px solid #f0f0f0',
                  marginTop: 16 
                }}>
                  <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
                    Define los criterios de acceso para cada módulo (simulación):
                  </Text>
                  
                  {MODULE_OPTIONS.map(module => (
                    <div key={module} style={{ marginBottom: 12 }}>
                      <Text strong style={{ display: 'block', marginBottom: 4 }}>{module}</Text>
                      <Space style={{ width: '100%' }}>
                        <Select 
                          mode="multiple" 
                          placeholder="Etiquetas..." 
                          style={{ width: 250 }}
                          options={[{label: 'Norte', value: 'norte'}, {label: 'Sur', value: 'sur'}]}
                        />
                        <Select 
                          mode="multiple" 
                          placeholder="Registros específicos..." 
                          style={{ width: 250 }}
                          options={[{label: 'Item 1', value: '1'}, {label: 'Item 2', value: '2'}]}
                        />
                      </Space>
                    </div>
                  ))}
                </div>
              )}

              <Text type="secondary" style={{ marginTop: 16, display: 'block', fontSize: 13 }}>
                <InfoCircleOutlined /> Para editar o hacer cambios, el agente deberá solicitar permiso dentro del ticket y tú deberás aprobarlo.
              </Text>
            </ConfigCard>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportSessionNew;
