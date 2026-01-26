import React, { useState, useEffect } from 'react';
import { 
  Form, Input, Button, Select, 
  Typography, Space, Row, Col, Tag, message, Radio, Modal, Transfer, Popover, Divider, Cascader, Empty
} from 'antd';
import type { TransferProps } from 'antd';
import { 
  EnvironmentOutlined, 
  CarOutlined, UserOutlined, FileTextOutlined,
  CheckCircleOutlined, StopOutlined,
  BellOutlined, BarChartOutlined, AlertOutlined,
  PlusOutlined, DeleteOutlined, SearchOutlined, RocketOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useScopesStore } from '../../lib/scopesStore';
import { useABTest } from '../../lib/abTestContext';
import { ConfigCard, ConfigRow, ConfigCol, FormLabel, FormHelperText, ConfigSection } from '../../components/common/ConfigComponents';

const { Title, Text } = Typography;
const { TextArea } = Input;

const MODULE_OPTIONS = [
  { label: 'Unidades', value: 'units', icon: <CarOutlined /> },
  { label: 'Zonas', value: 'zones', icon: <EnvironmentOutlined /> },
  { label: 'Eventos', value: 'events', icon: <BellOutlined /> },
  { label: 'Reglas', value: 'rules', icon: <FileTextOutlined /> },
  { label: 'Reportes', value: 'reports', icon: <BarChartOutlined /> },
  { label: 'Dispositivos', value: 'devices', icon: <AlertOutlined /> },
  { label: 'Comandos', value: 'commands', icon: <RocketOutlined /> },
];

const MOCK_TAGS = [
  { label: 'Sensor de temperatura', color: '#91caff' },
  { label: 'Santa Mónica', color: '#5cdbd3' },
  { label: 'Santa María', color: '#ffc069' },
  { label: 'Sensor de movimiento', color: '#95de64' },
  { label: 'Santa Clara', color: '#d9f7be' },
  { label: 'Zona Norte', color: '#91caff' },
  { label: 'Flota Premium', color: '#b37feb' },
  { label: 'Walmart', color: '#ffc069' },
  { label: 'CDMX', color: '#5cdbd3' },
  { label: 'Monterrey', color: '#95de64' },
  { label: 'Ventas', color: '#ff9c6e' },
];

const COMMANDS_BY_PARSER: Record<string, Record<string, { key: string; title: string }[]>> = {
  ruptela: {
    system: [
      { key: 'rup-sys-1', title: 'reporte_cada_10_seg' },
      { key: 'rup-sys-2', title: 'nuevo_log_prueba' },
    ],
    custom: [
      { key: 'rup-my-1', title: 'prueba_para_app' },
      { key: 'rup-my-2', title: 'Prueba_de_comando' },
      { key: 'rup-my-3', title: 'prueba' },
    ]
  },
  teltonika: {
    system: [
      { key: 'tel-sys-1', title: 'getinfo' },
      { key: 'tel-sys-2', title: 'getver' },
      { key: 'tel-sys-3', title: 'getstatus' },
    ],
    custom: [
      { key: 'tel-my-1', title: 'mi_comando_teltonika' },
    ]
  },
  suntech: {
    system: [
      { key: 'sun-sys-1', title: 'ST300CMD' },
      { key: 'sun-sys-2', title: 'ST300RPT' },
    ],
    custom: [
      { key: 'sun-my-1', title: 'comando_personalizado_1' },
      { key: 'sun-my-2', title: 'comando_personalizado_2' },
    ]
  }
};

const COMMAND_CASCADER_OPTIONS = [
  {
    value: 'ruptela',
    label: 'Ruptela',
    children: [
      { value: 'system', label: 'Comandos de Sistema' },
      { value: 'custom', label: 'Mis Comandos' },
    ]
  },
  {
    value: 'teltonika',
    label: 'Teltonika',
    children: [
      { value: 'system', label: 'Comandos de Sistema' },
      { value: 'custom', label: 'Mis Comandos' },
    ]
  },
  {
    value: 'suntech',
    label: 'Suntech',
    children: [
      { value: 'system', label: 'Comandos de Sistema' },
      { value: 'custom', label: 'Mis Comandos' },
    ]
  },
];

const MOCK_RECORDS: Record<string, { key: string; title: string; group?: string }[]> = {
  units: [
    { key: 'unit-001', title: 'Honda XJH-45' },
    { key: 'unit-002', title: 'Isuzu - Café 5' },
    { key: 'unit-003', title: 'Honda Civic CJH' },
    { key: 'unit-004', title: 'March - Reparto 1' },
    { key: 'unit-005', title: 'Unidad de Reparto GDL' },
    { key: 'unit-006', title: 'Unidad de Reparto CDMX' },
    { key: 'unit-007', title: 'Unidad de Reparto GTO' },
    { key: 'unit-008', title: 'Unidad de Reparto Querétaro' },
    { key: 'unit-009', title: 'Camión 001' },
    { key: 'unit-010', title: 'Camión 002' },
    { key: 'unit-011', title: 'Van 22' },
    { key: 'unit-012', title: 'Camioneta 15' },
  ],
  zones: [
    { key: 'zone-001', title: 'Geocerca Patio Principal' },
    { key: 'zone-002', title: 'Geocerca Almacén Norte' },
    { key: 'zone-003', title: 'Ruta CDMX-Monterrey' },
    { key: 'zone-004', title: 'Zona Centro CDMX' },
    { key: 'zone-005', title: 'Corredor Industrial QRO' },
  ],
  rules: [
    { key: 'rule-001', title: 'Regla de velocidad' },
    { key: 'rule-002', title: 'Regla de geocerca' },
    { key: 'rule-003', title: 'Regla de horario' },
  ],
  events: [
    { key: 'event-001', title: 'Exceso de velocidad' },
    { key: 'event-002', title: 'Entrada a geocerca' },
    { key: 'event-003', title: 'Salida de geocerca' },
    { key: 'event-004', title: 'Motor encendido' },
    { key: 'event-005', title: 'Motor apagado' },
  ],
  reports: [
    { key: 'report-001', title: 'Reporte de viajes' },
    { key: 'report-002', title: 'Reporte de eventos' },
    { key: 'report-003', title: 'Reporte de kilometraje' },
  ],
  devices: [
    { key: 'device-001', title: 'GPS Tracker 001' },
    { key: 'device-002', title: 'GPS Tracker 002' },
    { key: 'device-003', title: 'Sensor de combustible 01' },
  ],
  users: [
    { key: 'user-001', title: 'Juan Pérez' },
    { key: 'user-002', title: 'María García' },
    { key: 'user-003', title: 'Carlos Mendoza' },
  ],
  commands: [],
};

interface ModuleRestriction {
  tags: string[];
  records: string[];
  accessType?: 'all' | 'show_selected' | 'hide_selected';
}

const MOCK_SCOPES = [
  { 
    id: '2', 
    name: 'Zona Norte', 
    description: 'Limitado a unidades y operaciones en la región norte.',
    strategy: 'inclusion' as const,
    color: '#1890ff',
    restrictionsByModule: {
      units: { tags: ['Zona Norte', 'Walmart'], records: [], accessType: 'show_selected' as const },
      zones: { tags: ['Centro'], records: [], accessType: 'show_selected' as const }
    }
  },
  { 
    id: '3', 
    name: 'Flota Premium', 
    description: 'Acceso exclusivo a vehículos de gama alta.',
    strategy: 'inclusion' as const,
    color: '#722ed1',
    restrictionsByModule: {
      units: { tags: ['Flota Premium'], records: ['unit-1', 'unit-2'], accessType: 'show_selected' as const }
    }
  },
  {
    id: '4',
    name: 'Sin Ventas',
    description: 'Acceso global excepto departamento de ventas.',
    strategy: 'exclusion' as const,
    color: '#faad14',
    restrictionsByModule: {
      events: { tags: ['Ventas'], records: [], accessType: 'show_selected' as const }
    }
  }
];

const COLORS = ['#1890ff', '#722ed1', '#faad14', '#52c41a', '#eb2f96', '#13c2c2', '#fa541c'];

const MODULES_WITHOUT_TAGS_MARZO = ['events', 'rules', 'reports', 'devices', 'commands'];

const ScopeFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { version } = useABTest();
  const isEditMode = Boolean(id);
  const { scopes, addScope, updateScope } = useScopesStore();
  const existingScope = isEditMode ? scopes.find(s => s.id === id) || MOCK_SCOPES.find(s => s.id === id) : null;
  
  const [form] = Form.useForm();
  const [strategy, setStrategy] = useState<'inclusion' | 'exclusion' | null>(existingScope?.strategy || 'inclusion');
  // We don't really need selectedModules state for rendering anymore, but we can keep it if needed for compatibility
  // Just ignoring it for now as we iterate MODULE_OPTIONS
  // @ts-ignore
  const [selectedModules, setSelectedModules] = useState<string[]>(existingScope?.restrictionsByModule ? Object.keys(existingScope.restrictionsByModule) : []);
  // @ts-ignore
  const [restrictionsByModule, setRestrictionsByModule] = useState<{ [key: string]: ModuleRestriction }>(existingScope?.restrictionsByModule || {});
  const [name, setName] = useState(existingScope?.name || '');
  const [description, setDescription] = useState(existingScope?.description || '');

  useEffect(() => {
    if (existingScope) {
      setStrategy(existingScope.strategy);
      setName(existingScope.name);
      setDescription(existingScope.description);
      // @ts-ignore - restrictionsByModule might not be in the strict Scope type yet
      if (existingScope.restrictionsByModule) {
        // @ts-ignore
        setRestrictionsByModule(existingScope.restrictionsByModule);
        // @ts-ignore
        setSelectedModules(Object.keys(existingScope.restrictionsByModule));
      }
    }
  }, [existingScope]);
  
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [transferModuleKey, setTransferModuleKey] = useState<string | null>(null);
  const [tempTargetKeys, setTempTargetKeys] = useState<string[]>([]);
  const [tagSearchByModule, setTagSearchByModule] = useState<{ [key: string]: string }>({});
  const [tagPopoverOpen, setTagPopoverOpen] = useState<{ [key: string]: boolean }>({});
  const [commandCascaderValue, setCommandCascaderValue] = useState<string[]>([]);

  const openTransferModal = (moduleKey: string) => {
    setTransferModuleKey(moduleKey);
    setTempTargetKeys(restrictionsByModule[moduleKey]?.records || []);
    setCommandCascaderValue([]);
    setTransferModalOpen(true);
  };

  const handleTransferChange = (nextTargetKeys: React.Key[]) => {
    setTempTargetKeys(nextTargetKeys as string[]);
  };

  const handleTransferConfirm = () => {
    if (transferModuleKey) {
      handleModuleRecordsChange(transferModuleKey, tempTargetKeys);
    }
    setTransferModalOpen(false);
    setTransferModuleKey(null);
  };

  const handleModuleTagsChange = (moduleKey: string, tags: string[]) => {
    setRestrictionsByModule(prev => ({
      ...prev,
      [moduleKey]: { 
        tags, 
        records: prev[moduleKey]?.records || [] 
      }
    }));
  };

  const handleModuleRecordsChange = (moduleKey: string, records: string[]) => {
    setRestrictionsByModule(prev => ({
      ...prev,
      [moduleKey]: { 
        tags: prev[moduleKey]?.tags || [], 
        records,
        accessType: prev[moduleKey]?.accessType || 'all'
      }
    }));
  };

  const handleModuleAccessTypeChange = (moduleKey: string, accessType: 'all' | 'show_selected' | 'hide_selected') => {
    setRestrictionsByModule(prev => ({
      ...prev,
      [moduleKey]: { 
        tags: accessType === 'all' ? [] : (prev[moduleKey]?.tags || []), 
        records: accessType === 'all' ? [] : (prev[moduleKey]?.records || []),
        accessType
      }
    }));
  };

  const handleSave = () => {
    if (!name.trim()) {
      message.error('El nombre es requerido');
      return;
    }
    if (!strategy) {
      message.error('Selecciona un tipo de regla');
      return;
    }
    
    // Check if any module has restrictions configured
    const hasRestrictions = Object.values(restrictionsByModule).some(
      r => (r.tags && r.tags.length > 0) || (r.records && r.records.length > 0)
    );

    // If no restrictions, maybe warn or allow it (meaning "All Access" or "No Access" depending on strategy)
    // The previous validation required at least one selected module.
    // Now we can check if at least one module has config, or just allow saving.
    // Let's assume user wants to configure at least something if they are creating a scope.
    // But maybe they want a blank scope? Let's warn if empty.
    
    // Actually, let's just save.

    const scopeData = {
      name: name.trim(),
      description: description.trim(),
      strategy,
      tags: Object.values(restrictionsByModule).flatMap(r => r.tags),
      color: existingScope?.color || COLORS[Math.floor(Math.random() * COLORS.length)],
      restrictionsByModule
    };

    if (isEditMode && id) {
      updateScope(id, scopeData);
      message.success('Regla de acceso actualizada correctamente');
    } else {
      addScope(scopeData);
      message.success('Regla de acceso creada correctamente');
    }
    navigate('/usuarios/alcance');
  };

  return (
    <div style={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      background: '#fff'
    }}>
      {/* Header */}
      <div style={{ 
        padding: '16px 24px', 
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#fff',
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Title level={5} style={{ margin: 0 }}>
            {isEditMode ? 'Editar regla de acceso' : 'Nueva regla de acceso'}
          </Title>
        </div>
        <Space size={16}>
          <Button onClick={() => navigate('/usuarios/alcance')}>Cancelar</Button>
          <Button type="primary" onClick={handleSave}>Guardar</Button>
        </Space>
      </div>

      {/* Form Content */}
      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        <div style={{ maxWidth: '98%', margin: '0 auto' }}>
          {/* Información general */}
          <div style={{ 
            background: '#fff', 
            border: '1px solid #f0f0f0', 
            borderRadius: 8, 
            padding: 24,
            marginBottom: 24
          }}>
            <Title level={5} style={{ margin: 0, marginBottom: 20 }}>Información general</Title>
            
            <Row gutter={24}>
              <Col span={12}>
                <div style={{ marginBottom: 16 }}>
                  <Text style={{ display: 'block', marginBottom: 8 }}>
                    <span style={{ color: '#ff4d4f' }}>*</span> Nombre
                  </Text>
                  <Input 
                    size="large"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej: Zona Norte"
                  />
                </div>
              </Col>
              <Col span={12}>
                <div>
                  <Text style={{ display: 'block', marginBottom: 8 }}>
                    Descripción <span style={{ color: '#8c8c8c', fontSize: 12, fontWeight: 400 }}>(Recomendado)</span>
                  </Text>
                  <Input 
                    size="large"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe el propósito de esta regla de acceso..."
                    showCount
                    maxLength={350}
                  />
                </div>
              </Col>
            </Row>

          </div>

          {/* Configuración por módulo */}
          <div style={{ 
            background: '#fff', 
            border: '1px solid #f0f0f0', 
            borderRadius: 8, 
            padding: 24
          }}>
            <Title level={5} style={{ margin: 0, marginBottom: 8 }}>Acceso</Title>
            <Text type="secondary" style={{ display: 'block', marginBottom: 20 }}>
              <span style={{ color: '#ff4d4f' }}>*</span> Define qué etiquetas o registros aplican a este módulo. Si no agregas criterios, no se aplicará ninguna regla en este módulo.
            </Text>

            <div style={{ background: '#fff', border: '1px solid #d9d9d9', borderRadius: 8 }}>
                <div style={{ padding: '16px 16px 12px 16px' }}>
                    <Row gutter={[16, 16]}>
                        <Col span={6}>
                            <Text type="secondary" style={{ fontSize: 14 }}>Módulo</Text>
                        </Col>
                        <Col span={6}>
                            <Text type="secondary" style={{ fontSize: 14 }}>Acceso de visibilidad</Text>
                        </Col>
                        <Col span={6}>
                            <Text type="secondary" style={{ fontSize: 14 }}>Limitar por etiquetas</Text>
                        </Col>
                        <Col span={6}>
                            <Text type="secondary" style={{ fontSize: 14 }}>Limitar a registros específicos</Text>
                        </Col>
                    </Row>
                </div>
                <Divider style={{ margin: 0 }} />
                
                {MODULE_OPTIONS.map((moduleDef, index) => {
                    const currentTags = restrictionsByModule[moduleDef.value]?.tags || [];
                    const currentRecords = restrictionsByModule[moduleDef.value]?.records || [];
                    const currentAccessType = restrictionsByModule[moduleDef.value]?.accessType || 'all';
                    
                    // Generate access options based on module type
                    let allLabel = `Todos los ${moduleDef.label.toLowerCase()}`;
                    if (moduleDef.value === 'units') allLabel = 'Todas las unidades';
                    if (moduleDef.value === 'zones') allLabel = 'Todas las zonas';
                    if (moduleDef.value === 'rules') allLabel = 'Todas las reglas';
                    if (moduleDef.value === 'reports') allLabel = 'Todos los reportes';
                    if (moduleDef.value === 'events') allLabel = 'Todos los eventos';
                    if (moduleDef.value === 'devices') allLabel = 'Todos los dispositivos';
                    if (moduleDef.value === 'commands') allLabel = 'Todos los comandos';

                    const accessOptions = [
                        { value: 'all', label: allLabel },
                        { value: 'show_selected', label: 'Solo seleccionados' },
                        { value: 'hide_selected', label: 'Ocultar seleccionados' },
                    ];

                    return (
                        <React.Fragment key={moduleDef.value}>
                            {index > 0 && <Divider style={{ margin: 0 }} />}
                            <div style={{ padding: 16 }}>
                                <Row gutter={[16, 16]} align="middle">
                                    <Col span={6}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <div style={{ 
                                                width: 32, 
                                                height: 32, 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'center',
                                                color: '#000000',
                                                fontSize: '18px'
                                            }}>
                                                {moduleDef.icon}
                                            </div>
                                            <Text style={{ fontSize: 14, fontWeight: 500, color: '#595959' }}>
                                                {moduleDef.label}
                                            </Text>
                                        </div>
                                    </Col>

                                    <Col span={6}>
                                        <Select
                                            value={currentAccessType}
                                            onChange={(val) => handleModuleAccessTypeChange(moduleDef.value, val)}
                                            style={{ width: '100%' }}
                                            size="large"
                                            options={accessOptions}
                                        />
                                    </Col>
                                    
                                    <Col span={6}>
                                        {currentAccessType !== 'all' && !(version === 'marzo' && MODULES_WITHOUT_TAGS_MARZO.includes(moduleDef.value)) ? (
                                            <Popover
                                                trigger="click"
                                                open={tagPopoverOpen[moduleDef.value] || false}
                                                onOpenChange={(open) => setTagPopoverOpen(prev => ({ ...prev, [moduleDef.value]: open }))}
                                                placement="bottomLeft"
                                                content={
                                                    <div style={{ width: 280 }}>
                                                        <Input
                                                            placeholder="Buscar etiquetas..."
                                                            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                                                            value={tagSearchByModule[moduleDef.value] || ''}
                                                            onChange={(e) => setTagSearchByModule(prev => ({ ...prev, [moduleDef.value]: e.target.value }))}
                                                            style={{ marginBottom: 12 }}
                                                        />
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflow: 'auto', padding: '4px 0' }}>
                                                            {MOCK_TAGS
                                                                .filter(t => !tagSearchByModule[moduleDef.value] || t.label.toLowerCase().includes(tagSearchByModule[moduleDef.value].toLowerCase()))
                                                                .map(tag => {
                                                                    const isSelected = currentTags.includes(tag.label);
                                                                    return (
                                                                        <div key={tag.label} style={{ display: 'flex' }}>
                                                                            <Tag
                                                                                onClick={() => {
                                                                                    if (isSelected) {
                                                                                        handleModuleTagsChange(moduleDef.value, currentTags.filter(t => t !== tag.label));
                                                                                    } else {
                                                                                        handleModuleTagsChange(moduleDef.value, [...currentTags, tag.label]);
                                                                                    }
                                                                                }}
                                                                                style={{
                                                                                    backgroundColor: `${tag.color}20`,
                                                                                    borderColor: tag.color,
                                                                                    color: tag.color,
                                                                                    cursor: 'pointer',
                                                                                    opacity: isSelected ? 1 : 0.7,
                                                                                    fontWeight: isSelected ? 600 : 400,
                                                                                    margin: 0,
                                                                                    padding: '4px 12px',
                                                                                    fontSize: 13,
                                                                                    borderRadius: 4,
                                                                                }}
                                                                            >
                                                                                {tag.label}
                                                                            </Tag>
                                                                        </div>
                                                                    );
                                                                })}
                                                        </div>
                                                    </div>
                                                }
                                            >
                                                <Select
                                                    size="large"
                                                    mode="multiple"
                                                    placeholder="Seleccionar etiquetas"
                                                    style={{ width: '100%' }}
                                                    value={currentTags}
                                                    open={false}
                                                    maxTagCount={1}
                                                    tagRender={(props) => {
                                                        const tagData = MOCK_TAGS.find(t => t.label === props.value);
                                                        return (
                                                            <Tag
                                                                closable
                                                                onClose={props.onClose}
                                                                style={{
                                                                    backgroundColor: tagData ? `${tagData.color}20` : undefined,
                                                                    borderColor: tagData?.color,
                                                                    color: tagData?.color,
                                                                }}
                                                            >
                                                                {props.label}
                                                            </Tag>
                                                        );
                                                    }}
                                                />
                                            </Popover>
                                        ) : (
                                            <Text type="secondary">-</Text>
                                        )}
                                    </Col>
                                    
                                    <Col span={6}>
                                        {currentAccessType !== 'all' ? (
                                            <div 
                                                onClick={() => openTransferModal(moduleDef.value)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <Select
                                                    mode="multiple"
                                                    placeholder="Buscar registros..."
                                                    style={{ width: '100%', pointerEvents: 'none' }}
                                                    value={currentRecords}
                                                    size="large"
                                                    open={false}
                                                    maxTagCount={1}
                                                    maxTagPlaceholder={(omittedValues) => `+${omittedValues.length}`}
                                                    options={[]} 
                                                    tagRender={(props) => (
                                                        <Tag 
                                                            color="blue" 
                                                            closable={false}
                                                            style={{ marginRight: 3 }}
                                                        >
                                                            {props.label}
                                                        </Tag>
                                                    )}
                                                />
                                            </div>
                                        ) : (
                                            <Text type="secondary">-</Text>
                                        )}
                                    </Col>
                                </Row>
                            </div>
                        </React.Fragment>
                    );
                })}
            </div>
          </div>
        </div>
      </div>

      {/* Transfer Modal */}
      <Modal
        title={`Seleccionar ${transferModuleKey ? MODULE_OPTIONS.find(m => m.value === transferModuleKey)?.label.toLowerCase() : ''}`}
        open={transferModalOpen}
        onCancel={() => setTransferModalOpen(false)}
        width={800}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text type="secondary">
              {transferModuleKey ? MODULE_OPTIONS.find(m => m.value === transferModuleKey)?.label : ''} seleccionados: {tempTargetKeys.length}
            </Text>
            <Space size={16}>
              <Button onClick={() => setTransferModalOpen(false)}>Cancelar</Button>
              <Button type="primary" onClick={handleTransferConfirm}>Guardar</Button>
            </Space>
          </div>
        }
      >
        {transferModuleKey === 'commands' ? (
          <>
            <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
              Selecciona los registros que deseas incluir en esta regla de acceso. Puedes elegir todos o solo algunos del total disponible.
            </Text>
            <div style={{ display: 'flex', gap: 24 }}>
              <div style={{ flex: 1, border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <Text>
                    {commandCascaderValue.length === 2 
                      ? (COMMANDS_BY_PARSER[commandCascaderValue[0]]?.[commandCascaderValue[1]] || []).filter(cmd => !tempTargetKeys.includes(cmd.key)).length 
                      : 0} Disponibles
                  </Text>
                </div>
                <Divider style={{ margin: 0 }} />
                <div style={{ padding: '8px 12px' }}>
                  <Cascader
                    options={COMMAND_CASCADER_OPTIONS}
                    value={commandCascaderValue}
                    onChange={(value) => setCommandCascaderValue(value)}
                    placeholder="Selecciona parser y tipo"
                    style={{ width: '100%' }}
                    size="middle"
                    expandTrigger="click"
                  />
                </div>
                <div style={{ height: 300, overflow: 'auto' }}>
                  {commandCascaderValue.length === 2 ? (
                    <>
                      {(COMMANDS_BY_PARSER[commandCascaderValue[0]]?.[commandCascaderValue[1]] || [])
                        .filter(cmd => !tempTargetKeys.includes(cmd.key))
                        .map(cmd => (
                          <div 
                            key={cmd.key} 
                            onClick={() => setTempTargetKeys([...tempTargetKeys, cmd.key])}
                            style={{ 
                              padding: '8px 12px', 
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            <div style={{ width: 16, height: 16, border: '1px solid #d9d9d9', borderRadius: 4 }} />
                            <Text style={{ color: '#1867FF' }}>{cmd.title}</Text>
                          </div>
                        ))}
                      {(COMMANDS_BY_PARSER[commandCascaderValue[0]]?.[commandCascaderValue[1]] || [])
                        .filter(cmd => !tempTargetKeys.includes(cmd.key)).length === 0 && (
                        <div style={{ padding: 40, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No hay datos" />
                        </div>
                      )}
                    </>
                  ) : (
                    <div style={{ padding: 40, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No hay datos" />
                    </div>
                  )}
                </div>
              </div>
                            <div style={{ flex: 1, border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <Text>{tempTargetKeys.length} Seleccionados</Text>
                </div>
                <Divider style={{ margin: 0 }} />
                <div style={{ padding: '8px 12px' }}>
                  <Input placeholder="Buscar..." prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />} />
                </div>
                <div style={{ height: 300, overflow: 'auto' }}>
                  {tempTargetKeys.length > 0 ? (
                    <>
                      {COMMAND_CASCADER_OPTIONS.flatMap(parser => 
                        Object.entries(COMMANDS_BY_PARSER[parser.value] || {}).flatMap(([_, cmds]) => 
                          cmds.filter(cmd => tempTargetKeys.includes(cmd.key))
                        )
                      ).map(cmd => (
                        <div 
                          key={cmd.key} 
                          onClick={() => setTempTargetKeys(tempTargetKeys.filter(k => k !== cmd.key))}
                          style={{ 
                            padding: '8px 12px', 
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <div style={{ width: 16, height: 16, border: '1px solid #d9d9d9', borderRadius: 4 }} />
                          <Text style={{ color: '#1867FF' }}>{cmd.title}</Text>
                        </div>
                      ))}
                    </>
                  ) : (
                    <div style={{ padding: 40, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No hay datos" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
              Selecciona los registros que deseas incluir en esta regla de acceso.
            </Text>
            <div style={{ display: 'flex', gap: 24 }}>
              <div style={{ flex: 1, border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <Text>
                    {(MOCK_RECORDS[transferModuleKey || ''] || []).filter(r => !tempTargetKeys.includes(r.key)).length} Disponibles
                  </Text>
                </div>
                <Divider style={{ margin: 0 }} />
                <div style={{ padding: '8px 12px' }}>
                  <Input placeholder="Buscar..." prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />} />
                </div>
                <div style={{ height: 300, overflow: 'auto' }}>
                  {(MOCK_RECORDS[transferModuleKey || ''] || [])
                    .filter(r => !tempTargetKeys.includes(r.key)).length > 0 ? (
                    <>
                      {(MOCK_RECORDS[transferModuleKey || ''] || [])
                        .filter(r => !tempTargetKeys.includes(r.key))
                        .map(record => (
                          <div 
                            key={record.key} 
                            onClick={() => setTempTargetKeys([...tempTargetKeys, record.key])}
                            style={{ 
                              padding: '8px 12px', 
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            <div style={{ width: 16, height: 16, border: '1px solid #d9d9d9', borderRadius: 4 }} />
                            <Text style={{ color: '#1867FF' }}>{record.title}</Text>
                          </div>
                        ))}
                    </>
                  ) : (
                    <div style={{ padding: 40, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No hay datos" />
                    </div>
                  )}
                </div>
              </div>
              <div style={{ flex: 1, border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <Text>{tempTargetKeys.length} Seleccionados</Text>
                </div>
                <Divider style={{ margin: 0 }} />
                <div style={{ padding: '8px 12px' }}>
                  <Input placeholder="Buscar..." prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />} />
                </div>
                <div style={{ height: 300, overflow: 'auto' }}>
                  {tempTargetKeys.length > 0 ? (
                    <>
                      {(MOCK_RECORDS[transferModuleKey || ''] || [])
                        .filter(r => tempTargetKeys.includes(r.key))
                        .map(record => (
                          <div 
                            key={record.key} 
                            onClick={() => setTempTargetKeys(tempTargetKeys.filter(k => k !== record.key))}
                            style={{ 
                              padding: '8px 12px', 
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            <div style={{ width: 16, height: 16, border: '1px solid #d9d9d9', borderRadius: 4 }} />
                            <Text style={{ color: '#1867FF' }}>{record.title}</Text>
                          </div>
                        ))}
                    </>
                  ) : (
                    <div style={{ padding: 40, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No hay datos" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default ScopeFormPage;
