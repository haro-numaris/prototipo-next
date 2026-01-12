import React, { useState, useEffect } from 'react';
import { 
  Typography, Button, Steps, Select, Input, Card, Tag, Space, Row, Col, Alert, DatePicker, message
} from 'antd';
import { 
  CheckCircleOutlined, StopOutlined, WarningOutlined, ClockCircleOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import { useSupportSessionsStore } from '../../lib/supportSessionsStore';
import { INITIAL_DATA } from '../../lib/mockData';
import { useScopesStore } from '../../lib/scopesStore';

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

  const [currentStep, setCurrentStep] = useState(0);
  
  const [category, setCategory] = useState<string>(cloneData?.category || '');
  const [description, setDescription] = useState(cloneData?.description || '');
  const [reference, setReference] = useState(cloneData?.reference || '');
  
  const [selectedProfileId, setSelectedProfileId] = useState<string>(cloneData?.profileId || '');
  
  const [allowedRules, setAllowedRules] = useState<string[]>(cloneData?.accessRules?.allowed || []);
  const [restrictedRules, setRestrictedRules] = useState<string[]>(cloneData?.accessRules?.restricted || []);
  
  const [durationPreset, setDurationPreset] = useState<number | null>(4);
  const [customExpiry, setCustomExpiry] = useState<dayjs.Dayjs | null>(null);

  const selectedProfile = profiles.find(p => p.id === selectedProfileId);
  const isAdminProfile = selectedProfile?.name === 'Administrador';

  const getExpiryDate = () => {
    if (customExpiry) return customExpiry.toDate();
    if (durationPreset) {
      const date = new Date();
      date.setHours(date.getHours() + durationPreset);
      return date;
    }
    return new Date();
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return category && description.trim().length > 0 && (durationPreset || customExpiry);
      case 1: return selectedProfileId && !isAdminProfile;
      default: return true;
    }
  };

  const handleNext = () => {
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCreate = () => {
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
      createdBy: 'Carlos Mendoza',
      expiresAt: getExpiryDate().toISOString()
    });
    
    message.success('Sesión de soporte creada correctamente');
    navigate(`/usuarios/soporte/${sessionId}`);
  };

  const allowedScopes = scopes.filter(s => s.strategy === 'inclusion');
  const restrictedScopes = scopes.filter(s => s.strategy === 'exclusion');

  const isGlobalAccess = allowedRules.length === 0 && restrictedRules.length === 0;

  const steps = [
    {
      title: 'Información de la sesión',
      content: (
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <Card bordered style={{ borderColor: '#f0f0f0' }}>
            <div style={{ marginBottom: 24 }}>
              <Title level={5} style={{ marginTop: 0, marginBottom: 8 }}>Motivo</Title>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <Text style={{ display: 'block', marginBottom: 8 }}>
                    <span style={{ color: '#ff4d4f' }}>*</span> Categoría
                  </Text>
                  <Select
                    style={{ width: '100%' }}
                    placeholder="Seleccionar categoría..."
                    value={category || undefined}
                    onChange={setCategory}
                    options={CATEGORIES}
                  />
                </div>
                
                <div>
                  <Text style={{ display: 'block', marginBottom: 8 }}>
                    <span style={{ color: '#ff4d4f' }}>*</span> Descripción
                  </Text>
                  <TextArea
                    rows={3}
                    placeholder="Describe el problema o solicitud de soporte..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    showCount
                    maxLength={500}
                  />
                </div>
                
                <div>
                  <Text style={{ display: 'block', marginBottom: 8 }}>Referencia/Ticket (opcional)</Text>
                  <Input
                    placeholder="Ej: TKT-2024-0891"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                  />
                </div>
              </div>
            </div>
            
            <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 24 }}>
              <Title level={5} style={{ marginTop: 0, marginBottom: 8 }}>Duración</Title>
              <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
                Al expirar, el acceso se revoca automáticamente.
              </Text>
              
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
                {DURATION_PRESETS.map(preset => (
                  <Button
                    key={preset.hours}
                    type={durationPreset === preset.hours && !customExpiry ? 'primary' : 'default'}
                    onClick={() => {
                      setDurationPreset(preset.hours);
                      setCustomExpiry(null);
                    }}
                  >
                    {preset.label}
                  </Button>
                ))}
                <Button
                  type={customExpiry ? 'primary' : 'default'}
                  onClick={() => {
                    setDurationPreset(null);
                    setCustomExpiry(dayjs().add(4, 'hours'));
                  }}
                >
                  Personalizado
                </Button>
              </div>
              
              {customExpiry !== null && (
                <div style={{ marginBottom: 16 }}>
                  <Text style={{ display: 'block', marginBottom: 8 }}>Expira el</Text>
                  <DatePicker
                    showTime
                    style={{ width: '100%' }}
                    value={customExpiry}
                    onChange={(date) => setCustomExpiry(date)}
                    format="DD/MM/YYYY HH:mm"
                    disabledDate={(current) => current && current < dayjs().startOf('day')}
                  />
                </div>
              )}
              
              <div style={{ padding: 12, background: '#fafafa', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
                <ClockCircleOutlined style={{ fontSize: 18, color: '#1890ff' }} />
                <div>
                  <Text strong style={{ fontSize: 13 }}>La sesión expirará el:</Text>
                  <Text style={{ display: 'block', fontSize: 13 }}>
                    {getExpiryDate().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })} a las {getExpiryDate().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )
    },
    {
      title: 'Permiso y acceso',
      content: (
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <Card bordered style={{ borderColor: '#f0f0f0' }}>
            <div style={{ marginBottom: 24 }}>
              <Title level={5} style={{ marginTop: 0, marginBottom: 8 }}>Perfil del agente</Title>
              <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
                Define qué puede hacer el agente durante la sesión.
              </Text>
              
              <Select
                style={{ width: '100%' }}
                placeholder="Seleccionar perfil..."
                value={selectedProfileId || undefined}
                onChange={setSelectedProfileId}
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
                <div style={{ marginTop: 12, padding: 12, background: '#fafafa', borderRadius: 8 }}>
                  <Text strong>{selectedProfile.name}</Text>
                  <Paragraph type="secondary" style={{ margin: '4px 0 0 0', fontSize: 13 }}>
                    {selectedProfile.description}
                  </Paragraph>
                </div>
              )}
            </div>
            
            <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 24 }}>
              <Title level={5} style={{ marginTop: 0, marginBottom: 8 }}>Reglas de acceso</Title>
              <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
                Define qué puede ver el agente. Si no configuras reglas, tendrá acceso global.
              </Text>
              
              <Row gutter={24}>
                <Col span={12}>
                  <div style={{ marginBottom: 16 }}>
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
                  </div>
                </Col>
                <Col span={12}>
                  <div style={{ marginBottom: 16 }}>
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
                  </div>
                </Col>
              </Row>
              
              {isGlobalAccess && (
                <Alert
                  type="warning"
                  showIcon
                  icon={<WarningOutlined />}
                  message="Esta sesión otorgará acceso global. Recomendamos delimitar el acceso."
                />
              )}
            </div>
          </Card>
        </div>
      )
    },
    {
      title: 'Resumen',
      content: (
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <Card bordered style={{ borderColor: '#f0f0f0' }}>
            <Title level={5} style={{ marginTop: 0 }}>Resumen de la sesión</Title>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ padding: 16, background: '#fafafa', borderRadius: 8 }}>
                <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Motivo</Text>
                <Text strong>{category}</Text>
                <Paragraph style={{ margin: '4px 0 0 0', fontSize: 13 }}>{description}</Paragraph>
                {reference && <Tag style={{ marginTop: 8 }}>{reference}</Tag>}
              </div>
              
              <Row gutter={16}>
                <Col span={12}>
                  <div style={{ padding: 16, background: '#fafafa', borderRadius: 8, height: '100%' }}>
                    <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Perfil del agente</Text>
                    <Text strong>{selectedProfile?.name}</Text>
                  </div>
                </Col>
                <Col span={12}>
                  <div style={{ padding: 16, background: '#fafafa', borderRadius: 8, height: '100%' }}>
                    <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Expiración</Text>
                    <Text strong>
                      {getExpiryDate().toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })} {getExpiryDate().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </div>
                </Col>
              </Row>
              
              <div style={{ padding: 16, background: '#fafafa', borderRadius: 8 }}>
                <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>Control de acceso</Text>
                {isGlobalAccess ? (
                  <Tag color="orange">Acceso global</Tag>
                ) : (
                  <Space wrap>
                    {allowedRules.map(rule => (
                      <Tag key={rule} color="success">{rule}</Tag>
                    ))}
                    {restrictedRules.map(rule => (
                      <Tag key={rule} color="error">{rule}</Tag>
                    ))}
                  </Space>
                )}
              </div>
              
              {isGlobalAccess && (
                <Alert
                  type="warning"
                  showIcon
                  icon={<WarningOutlined />}
                  message="Esta sesión otorgará acceso global. Recomendamos delimitar el acceso."
                />
              )}
            </div>
          </Card>
        </div>
      )
    }
  ];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ 
        padding: '16px 24px', 
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        gap: 16
      }}>
        <Button type="text" onClick={() => navigate('/usuarios/soporte')} style={{ padding: '4px 8px' }}>
          ←
        </Button>
        <Title level={5} style={{ margin: 0 }}>Nueva sesión de soporte</Title>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <Steps 
            current={currentStep} 
            items={steps.map(s => ({ title: s.title }))}
            style={{ marginBottom: 32 }}
          />
          
          <div style={{ minHeight: 300 }}>
            {steps[currentStep].content}
          </div>
        </div>
      </div>

      <div style={{ 
        padding: '16px 24px', 
        borderTop: '1px solid #f0f0f0',
        display: 'flex',
        justifyContent: 'space-between'
      }}>
        <Button onClick={() => navigate('/usuarios/soporte')}>Cancelar</Button>
        <Space>
          {currentStep > 0 && (
            <Button onClick={handlePrev}>Anterior</Button>
          )}
          {currentStep < steps.length - 1 ? (
            <Button type="primary" onClick={handleNext} disabled={!canProceed()}>
              Siguiente
            </Button>
          ) : (
            <Button type="primary" onClick={handleCreate}>
              Crear sesión
            </Button>
          )}
        </Space>
      </div>
    </div>
  );
};

export default SupportSessionNew;
