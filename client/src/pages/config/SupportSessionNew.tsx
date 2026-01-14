import React, { useState } from 'react';
import { 
  Typography, Button, Select, Input, Tag, Space, Alert, message, Card, Radio
} from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSupportSessionsStore, TicketPriority } from '../../lib/supportSessionsStore';
import { INITIAL_DATA } from '../../lib/mockData';
import { 
  ConfigCard, ConfigSection, FormLabel, ConfigRow, ConfigCol 
} from '../../components/common/ConfigComponents';
import { DevWrap } from '../../components/dev/DevWrap';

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
      profileId: 'support_admin_limited',
      profileName: 'Soporte (Admin limitado)',
      accessRules: {
        allowed: ['global'],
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
            <DevWrap name="NewSessionForm" id="sessions.form" file="pages/config/SupportSessionNew.tsx">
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
            </DevWrap>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportSessionNew;
