import React, { useState } from 'react';
import { 
  Typography, Button, Select, Input, Tag, Space, Alert, DatePicker, message, Divider
} from 'antd';
import { 
  CheckCircleOutlined, StopOutlined, WarningOutlined, ClockCircleOutlined,
  TeamOutlined, UserOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import { useSupportSessionsStore } from '../../lib/supportSessionsStore';
import { INITIAL_DATA } from '../../lib/mockData';
import { useScopesStore } from '../../lib/scopesStore';
import { 
  ConfigCard, ConfigSection, FormLabel, FormHelperText, ConfigRow, ConfigCol 
} from '../../components/common/ConfigComponents';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const CATEGORIES = [
  { value: 'Incidencia', label: 'Incidencia' },
  { value: 'Configuración', label: 'Configuración' },
  { value: 'Datos', label: 'Datos' },
  { value: 'Reportes', label: 'Reportes' },
  { value: 'Otro', label: 'Otro' },
];

const DURATION_PRESETS = [
  { label: '2 horas', hours: 2 },
  { label: '4 horas', hours: 4 },
  { label: '8 horas', hours: 8 },
  { label: '24 horas', hours: 24 },
];

interface CloneData {
  category: string;
  description: string;
  reference?: string;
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
  const scopes = useScopesStore((state) => state.scopes);
  const profiles = INITIAL_DATA.profiles;

  const cloneData = (location.state as { cloneFrom?: CloneData })?.cloneFrom;

  const [category, setCategory] = useState<string>(cloneData?.category || '');
  const [description, setDescription] = useState(cloneData?.description || '');
  const [reference, setReference] = useState(cloneData?.reference || '');
  
  const [sessionType] = useState<'open'>('open');
  // const [selectedProfileId, setSelectedProfileId] = useState<string>(cloneData?.profileId || ''); // Removed profile selection
  // Using a default profile ID for logic compatibility, assuming 'sys-operator' or similar exists in INITIAL_DATA
  // In a real app, this might come from a default config.
  const defaultProfileId = 'sys-operator'; 
  
  // const [allowedRules, setAllowedRules] = useState<string[]>(cloneData?.accessRules?.allowed || []); // Removed access rules UI
  // const [restrictedRules, setRestrictedRules] = useState<string[]>(cloneData?.accessRules?.restricted || []); // Removed access rules UI
  
  // const [durationPreset, setDurationPreset] = useState<number | null>(4); // Removed time config UI
  // const [customExpiry, setCustomExpiry] = useState<dayjs.Dayjs | null>(null); // Removed time config UI
  // const [startTime, setStartTime] = useState<dayjs.Dayjs>(dayjs()); // Removed time config UI
  // const [startType, setStartType] = useState<'on_accept' | 'specific'>('on_accept'); // Removed time config UI
  
  // const [specificEmail, setSpecificEmail] = useState(''); // Removed specific email UI as sessionType is fixed to 'open'

  // const selectedProfile = profiles.find(p => p.id === selectedProfileId);
  // const isAdminProfile = selectedProfile?.name === 'Administrador';

  const getExpiryDate = () => {
    // Default 24h expiration
    const baseDate = new Date();
    baseDate.setHours(baseDate.getHours() + 24);
    return baseDate;
  };

  const handleCreate = () => {
    if (!category || description.trim().length === 0) {
      message.error('Por favor completa los campos obligatorios (Categoría y Descripción)');
      return;
    }

    const sessionId = addSession({
      status: 'requested',
      category,
      description,
      reference: reference || undefined,
      profileId: defaultProfileId,
      profileName: profiles.find(p => p.id === defaultProfileId)?.name || 'Operador',
      accessRules: {
        allowed: [],
        restricted: []
      },
      invitedEmail: undefined,
      createdBy: 'Carlos Mendoza',
      expiresAt: getExpiryDate().toISOString()
    });
    
    message.success('Sesión de soporte creada correctamente');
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
            <Title level={4} style={{ margin: 0, fontWeight: 600 }}>Nueva sesión de soporte</Title>
            <Text type="secondary">Crea un acceso temporal para personal de soporte</Text>
          </div>
        </div>
        <Space>
          <Button onClick={() => navigate('/usuarios/soporte')}>Cancelar</Button>
          <Button type="primary" onClick={handleCreate}>
            Crear sesión
          </Button>
        </Space>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        <div style={{ maxWidth: '98%', margin: '0 auto' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <ConfigCard title="Información de la sesión" style={{ marginBottom: 32 }}>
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
              
              <ConfigSection style={{ marginBottom: 0 }}>
                <FormLabel label="Referencia/Ticket (opcional)" />
                <Input
                  placeholder="Ej: TKT-2024-0891"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  size="large"
                />
              </ConfigSection>
            </ConfigCard>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportSessionNew;
