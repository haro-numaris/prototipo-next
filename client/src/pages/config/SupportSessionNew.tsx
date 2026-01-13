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
  
  const [selectedProfileId, setSelectedProfileId] = useState<string>(cloneData?.profileId || '');
  
  const [allowedRules, setAllowedRules] = useState<string[]>(cloneData?.accessRules?.allowed || []);
  const [restrictedRules, setRestrictedRules] = useState<string[]>(cloneData?.accessRules?.restricted || []);
  
  const [durationPreset, setDurationPreset] = useState<number | null>(4);
  const [customExpiry, setCustomExpiry] = useState<dayjs.Dayjs | null>(null);
  const [startTime, setStartTime] = useState<dayjs.Dayjs>(dayjs());
  const [startType, setStartType] = useState<'on_accept' | 'specific'>('on_accept');
  
  const [sessionType, setSessionType] = useState<'open' | 'specific'>('open');
  const [specificEmail, setSpecificEmail] = useState('');

  const selectedProfile = profiles.find(p => p.id === selectedProfileId);
  const isAdminProfile = selectedProfile?.name === 'Administrador';

  const getExpiryDate = () => {
    if (customExpiry) return customExpiry.toDate();
    if (durationPreset) {
      const baseDate = startType === 'specific' ? startTime.toDate() : new Date();
      baseDate.setHours(baseDate.getHours() + durationPreset);
      return baseDate;
    }
    return new Date();
  };

  const allowedScopes = scopes.filter(s => s.strategy === 'inclusion');
  const restrictedScopes = scopes.filter(s => s.strategy === 'exclusion');
  const isGlobalAccess = allowedRules.length === 0 && restrictedRules.length === 0;

  const handleCreate = () => {
    if (!category || description.trim().length === 0) {
      message.error('Por favor completa los campos obligatorios (Categoría y Descripción)');
      return;
    }

    if (sessionType === 'specific') {
      if (!specificEmail.trim()) {
        message.error('Debes especificar el email del agente');
        return;
      }
      
      if (!specificEmail.trim().toLowerCase().endsWith('@numaris.com')) {
        message.error('El email del agente debe ser del dominio @numaris.com');
        return;
      }
    }

    if (!selectedProfileId) {
      message.error('Debes seleccionar un perfil para el agente');
      return;
    }

    if (isAdminProfile) {
      message.error('El perfil Administrador no es válido');
      return;
    }

    const sessionId = addSession({
      status: 'requested',
      category,
      description,
      reference: reference || undefined,
      profileId: selectedProfileId,
      profileName: selectedProfile?.name || '',
      accessRules: {
        allowed: allowedRules,
        restricted: restrictedRules
      },
      invitedEmail: sessionType === 'specific' ? specificEmail : undefined,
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
            
            {/* Tipo de sesión */}
            <div style={{ marginBottom: 32 }}>
              <FormLabel label="Tipo de sesión" required style={{ marginBottom: 12 }} />
              <ConfigRow>
                <ConfigCol span={12}>
                  <div 
                    onClick={() => setSessionType('open')}
                    style={{ 
                      padding: 20,
                      border: sessionType === 'open' ? '2px solid #1890ff' : '1px solid #d9d9d9',
                      borderRadius: 8,
                      cursor: 'pointer',
                      background: sessionType === 'open' ? '#e6f7ff' : '#fff',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <TeamOutlined style={{ fontSize: 20, color: '#1890ff' }} />
                      <Text strong style={{ fontSize: 15 }}>Sesión de soporte abierta</Text>
                    </div>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      El equipo de soporte tomará tu solicitud y serás atendido por el primer agente de soporte disponible.
                    </Text>
                  </div>
                </ConfigCol>
                <ConfigCol span={12}>
                  <div 
                    onClick={() => setSessionType('specific')}
                    style={{ 
                      padding: 20,
                      border: sessionType === 'specific' ? '2px solid #1890ff' : '1px solid #d9d9d9',
                      borderRadius: 8,
                      cursor: 'pointer',
                      background: sessionType === 'specific' ? '#e6f7ff' : '#fff',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <UserOutlined style={{ fontSize: 20, color: '#1890ff' }} />
                      <Text strong style={{ fontSize: 15 }}>Sesión con agente soporte específico</Text>
                    </div>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      Podrás especificar el email de la persona que necesitas que tome tu solicitud.
                    </Text>
                  </div>
                </ConfigCol>
              </ConfigRow>
            </div>

            <ConfigCard title="Información de la sesión" style={{ marginBottom: 32 }}>
              {sessionType === 'specific' && (
                <ConfigSection style={{ width: '50%' }}>
                  <FormLabel label="Email del agente" required />
                  <Input 
                    placeholder="ejemplo@numaris.com"
                    value={specificEmail}
                    onChange={(e) => setSpecificEmail(e.target.value)}
                    size="large"
                    prefix={<UserOutlined style={{ color: '#bfbfbf' }} />}
                  />
                  <FormHelperText>
                    Solo usuarios con dominio @numaris.com pueden ser agentes de soporte.
                  </FormHelperText>
                </ConfigSection>
              )}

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

            <ConfigCard title="Configuración de tiempo de sesión" style={{ marginBottom: 32 }}>
              <ConfigSection>
                <FormHelperText style={{ marginBottom: 12, marginTop: 0 }}>
                  Selecciona cuándo inicia y cuánto tiempo durará la sesión. Al expirar, el acceso se revoca automáticamente.
                </FormHelperText>

                <ConfigRow style={{ marginBottom: 16 }}>
                  <ConfigCol span={12}>
                    <FormLabel label="Inicio de sesión" />
                    <Select
                      style={{ width: '100%' }}
                      value={startType}
                      onChange={setStartType}
                      size="large"
                      options={[
                        { value: 'on_accept', label: 'A partir de que sea aceptada por el agente' },
                        { value: 'specific', label: 'Fecha y hora específica' }
                      ]}
                    />
                  </ConfigCol>
                  <ConfigCol span={12}>
                    {startType === 'specific' && (
                      <>
                        <FormLabel label="Fecha y hora de inicio" />
                        <DatePicker 
                          showTime 
                          style={{ width: '100%' }} 
                          value={startTime}
                          onChange={(date) => {
                            if (date) setStartTime(date);
                          }}
                          format="DD/MM/YYYY HH:mm"
                          size="large"
                        />
                      </>
                    )}
                  </ConfigCol>
                </ConfigRow>

                <ConfigRow style={{ marginBottom: 16 }}>
                  <ConfigCol span={12}>
                    <FormLabel label="Duración de la sesión" />
                    <Select
                      style={{ width: '100%' }}
                      placeholder="Seleccionar duración"
                      value={durationPreset !== null ? durationPreset : 'custom'}
                      onChange={(value) => {
                        if (value === 'custom') {
                          setDurationPreset(null);
                          setCustomExpiry(dayjs().add(4, 'hours'));
                        } else {
                          setDurationPreset(value as number);
                          setCustomExpiry(null);
                        }
                      }}
                      size="large"
                    >
                      {DURATION_PRESETS.map(preset => (
                        <Select.Option key={preset.hours} value={preset.hours}>
                          {preset.label}
                        </Select.Option>
                      ))}
                      <Select.Option value="custom">Personalizado</Select.Option>
                    </Select>
                  </ConfigCol>
                  <ConfigCol span={12}>
                    {customExpiry !== null && durationPreset === null && (
                      <>
                        <FormLabel label="Fecha y hora de expiración" />
                        <DatePicker
                          showTime
                          style={{ width: '100%' }}
                          value={customExpiry}
                          onChange={(date) => setCustomExpiry(date)}
                          format="DD/MM/YYYY HH:mm"
                          disabledDate={(current) => current && current < dayjs().startOf('day')}
                          size="large"
                        />
                      </>
                    )}
                  </ConfigCol>
                </ConfigRow>
              </ConfigSection>
              
              <div style={{ padding: 16, background: '#f6ffed', borderRadius: 8, border: '1px solid #b7eb8f' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <ClockCircleOutlined style={{ fontSize: 18, color: '#52c41a' }} />
                  <Text style={{ fontSize: 13 }}>
                    <span style={{ fontWeight: 600, color: '#135200' }}>Expiración programada: </span>
                    {startType === 'on_accept' 
                      ? `La sesión expirará ${durationPreset} horas después de ser aceptada.`
                      : `${getExpiryDate().toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' })} a las ${getExpiryDate().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}`
                    }
                  </Text>
                </div>
              </div>
            </ConfigCard>

            <ConfigCard title="Permisos y Acceso" style={{ marginBottom: 32 }}>
              <ConfigSection>
                <FormLabel label="Perfil del agente" required />
                <FormHelperText style={{ marginBottom: 12, marginTop: 0 }}>
                  Este perfil determinará las capacidades funcionales del agente durante la sesión.
                </FormHelperText>
                
                <Select
                  style={{ width: '100%' }}
                  placeholder="Seleccionar perfil..."
                  value={selectedProfileId || undefined}
                  onChange={setSelectedProfileId}
                  size="large"
                >
                  {profiles.map(profile => (
                    <Select.Option 
                      key={profile.id} 
                      value={profile.id}
                      disabled={profile.name === 'Administrador'}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>{profile.name}</span>
                        {profile.name === 'Administrador' && (
                          <Tag color="error" style={{ marginLeft: 8 }}>No disponible</Tag>
                        )}
                      </div>
                    </Select.Option>
                  ))}
                </Select>
                
                {isAdminProfile && (
                  <Alert
                    type="error"
                    showIcon
                    style={{ marginTop: 12 }}
                    message="El perfil Administrador no está disponible para sesiones de soporte."
                  />
                )}
                
                {selectedProfile && !isAdminProfile && (
                  <div style={{ marginTop: 12, padding: 12, background: '#fafafa', borderRadius: 8, border: '1px solid #f0f0f0' }}>
                    <Text strong>{selectedProfile.name}</Text>
                    <Paragraph type="secondary" style={{ margin: '4px 0 0 0', fontSize: 13 }}>
                      {selectedProfile.description}
                    </Paragraph>
                  </div>
                )}
              </ConfigSection>

              <Divider />

              <div>
                <Title level={5} style={{ marginBottom: 8 }}>Control de acceso</Title>
                <FormHelperText style={{ marginBottom: 16, marginTop: 0 }}>
                  Define qué registros puede ver el agente. Si no seleccionas reglas, tendrá acceso a todos los registros permitidos por su perfil.
                </FormHelperText>
                
                <ConfigRow gutter={24}>
                  <ConfigCol span={24} md={12} style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <CheckCircleOutlined style={{ color: '#52c41a' }} />
                      <Text strong>Acceso permitido</Text>
                    </div>
                    <Select
                      mode="multiple"
                      style={{ width: '100%' }}
                      placeholder="Seleccionar reglas..."
                      value={allowedRules}
                      onChange={setAllowedRules}
                      size="large"
                    >
                      {allowedScopes.map(scope => (
                        <Select.Option key={scope.id} value={scope.name}>
                          <Space>
                            <span style={{ width: 10, height: 10, borderRadius: 2, background: scope.color, display: 'inline-block' }} />
                            {scope.name}
                          </Space>
                        </Select.Option>
                      ))}
                    </Select>
                  </ConfigCol>
                  <ConfigCol span={24} md={12} style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <StopOutlined style={{ color: '#ff4d4f' }} />
                      <Text strong>Acceso restringido</Text>
                    </div>
                    <Select
                      mode="multiple"
                      style={{ width: '100%' }}
                      placeholder="Seleccionar reglas..."
                      value={restrictedRules}
                      onChange={setRestrictedRules}
                      size="large"
                    >
                      {restrictedScopes.map(scope => (
                        <Select.Option key={scope.id} value={scope.name}>
                          <Space>
                            <span style={{ width: 10, height: 10, borderRadius: 2, background: scope.color, display: 'inline-block' }} />
                            {scope.name}
                          </Space>
                        </Select.Option>
                      ))}
                    </Select>
                  </ConfigCol>
                </ConfigRow>
                
                {isGlobalAccess && (
                  <Alert
                    type="warning"
                    showIcon
                    icon={<WarningOutlined />}
                    message={
                      <span>
                        <Text strong>Acceso global:</Text> El agente podrá ver todos los registros sin restricciones adicionales.
                      </span>
                    }
                    style={{ marginTop: 8 }}
                  />
                )}
              </div>
            </ConfigCard>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportSessionNew;
