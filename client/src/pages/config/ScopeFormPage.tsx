import React, { useState, useEffect } from 'react';
import { 
  Form, Input, Button, Select, 
  Typography, Space, Row, Col, Tag, message, Radio, Modal, Transfer, Popover, Divider
} from 'antd';
import type { TransferProps } from 'antd';
import { 
  EnvironmentOutlined, 
  CarOutlined, UserOutlined, FileTextOutlined,
  CheckCircleOutlined, StopOutlined,
  BellOutlined, BarChartOutlined, AlertOutlined,
  PlusOutlined, DeleteOutlined, SearchOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useScopesStore } from '../../lib/scopesStore';
import { ConfigCard, ConfigRow, ConfigCol, FormLabel, FormHelperText, ConfigSection } from '../../components/common/ConfigComponents';

const { Title, Text } = Typography;
const { TextArea } = Input;

const MODULE_OPTIONS = [
  { label: 'Unidades', value: 'units', icon: <CarOutlined /> },
  { label: 'Zonas', value: 'zones', icon: <EnvironmentOutlined /> },
  { label: 'Reglas', value: 'rules', icon: <FileTextOutlined /> },
  { label: 'Eventos', value: 'events', icon: <BellOutlined /> },
  { label: 'Reportes', value: 'reports', icon: <BarChartOutlined /> },
  { label: 'Dispositivos', value: 'devices', icon: <AlertOutlined /> },
  { label: 'Usuarios', value: 'users', icon: <UserOutlined /> },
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

const MOCK_RECORDS: Record<string, { key: string; title: string }[]> = {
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
};

interface ModuleRestriction {
  tags: string[];
  records: string[];
}

const MOCK_SCOPES = [
  { 
    id: '2', 
    name: 'Zona Norte', 
    description: 'Limitado a unidades y operaciones en la región norte.',
    strategy: 'inclusion' as const,
    color: '#1890ff',
    restrictionsByModule: {
      units: { tags: ['Zona Norte', 'Walmart'] },
      zones: { tags: ['Centro'] }
    }
  },
  { 
    id: '3', 
    name: 'Flota Premium', 
    description: 'Acceso exclusivo a vehículos de gama alta.',
    strategy: 'inclusion' as const,
    color: '#722ed1',
    restrictionsByModule: {
      units: { tags: ['Flota Premium', 'VIP'] }
    }
  },
  {
    id: '4',
    name: 'Sin Ventas',
    description: 'Acceso global excepto departamento de ventas.',
    strategy: 'exclusion' as const,
    color: '#faad14',
    restrictionsByModule: {
      events: { tags: ['Ventas'] }
    }
  }
];

const COLORS = ['#1890ff', '#722ed1', '#faad14', '#52c41a', '#eb2f96', '#13c2c2', '#fa541c'];

const ScopeFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const { scopes, addScope, updateScope } = useScopesStore();
  const existingScope = isEditMode ? scopes.find(s => s.id === id) || MOCK_SCOPES.find(s => s.id === id) : null;
  
  const [form] = Form.useForm();
  const [strategy, setStrategy] = useState<'inclusion' | 'exclusion' | null>(existingScope?.strategy || null);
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

  const openTransferModal = (moduleKey: string) => {
    setTransferModuleKey(moduleKey);
    setTempTargetKeys(restrictionsByModule[moduleKey]?.records || []);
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
        records 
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
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button type="text" onClick={() => navigate('/usuarios/alcance')} style={{ padding: '4px 8px' }}>
            ←
          </Button>
          <Title level={5} style={{ margin: 0 }}>
            {isEditMode ? 'Editar regla de acceso' : 'Nueva regla de acceso'}
          </Title>
        </div>
        <Space>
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
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe el propósito de esta regla de acceso..."
                    showCount
                    maxLength={350}
                  />
                </div>
              </Col>
            </Row>

            <Divider style={{ margin: '16px 0 24px 0' }} />

            {/* Tipo de regla - Cards selector */}
            <div style={{ marginBottom: 0 }}>
              <Text style={{ display: 'block', marginBottom: 12 }}>
                <span style={{ color: '#ff4d4f' }}>*</span> Tipo de regla de acceso
              </Text>
              <Row gutter={16}>
                <Col span={12}>
                  <div 
                    onClick={() => setStrategy('inclusion')}
                    style={{ 
                      padding: 20,
                      border: strategy === 'inclusion' ? '2px solid #52c41a' : '1px solid #d9d9d9',
                      borderRadius: 8,
                      cursor: 'pointer',
                      background: strategy === 'inclusion' ? '#f6ffed' : '#fff',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <CheckCircleOutlined style={{ fontSize: 20, color: '#52c41a' }} />
                      <Text strong style={{ fontSize: 15 }}>Acceso permitido</Text>
                    </div>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      El usuario solo podrá ver los registros que coincidan con las etiquetas seleccionadas.
                    </Text>
                  </div>
                </Col>
                <Col span={12}>
                  <div 
                    onClick={() => setStrategy('exclusion')}
                    style={{ 
                      padding: 20,
                      border: strategy === 'exclusion' ? '2px solid #ff4d4f' : '1px solid #d9d9d9',
                      borderRadius: 8,
                      cursor: 'pointer',
                      background: strategy === 'exclusion' ? '#fff2f0' : '#fff',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <StopOutlined style={{ fontSize: 20, color: '#ff4d4f' }} />
                      <Text strong style={{ fontSize: 15 }}>Acceso restringido</Text>
                    </div>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      El usuario verá todo excepto los registros que coincidan con las etiquetas seleccionadas.
                    </Text>
                  </div>
                </Col>
              </Row>
            </div>
          </div>

          {/* Configuración por módulo */}
          <div style={{ 
            background: '#fff', 
            border: '1px solid #f0f0f0', 
            borderRadius: 8, 
            padding: 24
          }}>
            <Title level={5} style={{ margin: 0, marginBottom: 8 }}>Criterios de acceso por módulo</Title>
            <Text type="secondary" style={{ display: 'block', marginBottom: 20 }}>
              <span style={{ color: '#ff4d4f' }}>*</span> Define qué etiquetas o registros aplican a este módulo. Si no agregas criterios, no se aplicará ninguna regla en este módulo.
            </Text>

            <div style={{ background: '#fff', border: '1px solid #d9d9d9', borderRadius: 8 }}>
                <div style={{ padding: '16px 16px 12px 16px' }}>
                    <Row gutter={[16, 16]}>
                        <Col span={6}>
                            <Text type="secondary" style={{ fontSize: 12 }}>Módulo</Text>
                        </Col>
                        <Col span={6}>
                            <Text type="secondary" style={{ fontSize: 12 }}>Acceso</Text>
                        </Col>
                        <Col span={6}>
                            <Text type="secondary" style={{ fontSize: 12 }}>Limitar por etiquetas</Text>
                        </Col>
                        <Col span={6}>
                            <Text type="secondary" style={{ fontSize: 12 }}>Limitar a registros específicos</Text>
                        </Col>
                    </Row>
                </div>
                <Divider style={{ margin: 0 }} />
                
                {MODULE_OPTIONS.map((moduleDef, index) => {
                    const currentTags = restrictionsByModule[moduleDef.value]?.tags || [];
                    const currentRecords = restrictionsByModule[moduleDef.value]?.records || [];
                    const hasLimits = currentTags.length > 0 || currentRecords.length > 0;
                    
                    let accessText = `Todos los ${moduleDef.label.toLowerCase()}`;
                    if (moduleDef.value === 'units') accessText = 'Todas las unidades';
                    if (moduleDef.value === 'zones') accessText = 'Todas las zonas';
                    if (moduleDef.value === 'rules') accessText = 'Todas las reglas';
                    if (moduleDef.value === 'reports') accessText = 'Todos los reportes';
                    if (moduleDef.value === 'events') accessText = 'Todos los eventos';
                    if (moduleDef.value === 'devices') accessText = 'Todos los dispositivos';
                    if (moduleDef.value === 'users') accessText = 'Todos los usuarios';

                    if (hasLimits) accessText = 'Limitado';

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
                                        <Tag color={hasLimits ? 'warning' : 'blue'} style={{ margin: 0 }}>
                                            {accessText}
                                        </Tag>
                                    </Col>
                                    
                                    <Col span={6}>
                                        <Select
                                            mode="multiple"
                                            placeholder="Seleccionar etiquetas"
                                            style={{ width: '100%' }}
                                            value={currentTags}
                                            onChange={(val) => handleModuleTagsChange(moduleDef.value, val)}
                                            options={MOCK_TAGS.map(t => ({ label: t.label, value: t.label }))}
                                            maxTagCount={1}
                                            showSearch
                                        />
                                    </Col>
                                    
                                    <Col span={6}>
                                        <div 
                                            onClick={() => openTransferModal(moduleDef.value)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <Select
                                                mode="multiple"
                                                placeholder="Buscar registros..."
                                                style={{ width: '100%', pointerEvents: 'none' }}
                                                value={currentRecords}
                                                size="middle"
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
        width={700}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text type="secondary">
              {transferModuleKey ? MODULE_OPTIONS.find(m => m.value === transferModuleKey)?.label : ''} seleccionados: {tempTargetKeys.length}
            </Text>
            <Space>
              <Button onClick={() => setTransferModalOpen(false)}>Cancelar</Button>
              <Button type="primary" onClick={handleTransferConfirm}>Continuar</Button>
            </Space>
          </div>
        }
      >
        <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
          Selecciona los registros que deseas incluir en esta regla de acceso. Puedes elegir todos o solo algunos del total disponible.
        </Text>
        <Transfer
          dataSource={transferModuleKey ? MOCK_RECORDS[transferModuleKey] || [] : []}
          titles={[`${transferModuleKey ? (MOCK_RECORDS[transferModuleKey]?.length || 0) - tempTargetKeys.length : 0} Disponibles`, `${tempTargetKeys.length} Seleccionados`]}
          targetKeys={tempTargetKeys}
          onChange={handleTransferChange}
          onSelectChange={(sourceSelectedKeys, targetSelectedKeys) => {
            // Auto-transfer: when selecting from source, move to target
            if (sourceSelectedKeys.length > 0) {
              setTempTargetKeys([...tempTargetKeys, ...(sourceSelectedKeys as string[])]);
            }
            // When selecting from target, remove from target
            if (targetSelectedKeys.length > 0) {
              setTempTargetKeys(tempTargetKeys.filter(key => !(targetSelectedKeys as string[]).includes(key)));
            }
          }}
          render={(item) => item.title}
          showSearch
          showSelectAll={false}
          selectAllLabels={[() => null, () => null]}
          operations={[]}
          filterOption={(inputValue, item) => item.title.toLowerCase().includes(inputValue.toLowerCase())}
          listStyle={{ width: 300, height: 350 }}
          locale={{
            itemUnit: 'elemento',
            itemsUnit: 'elementos',
            searchPlaceholder: 'Buscar...',
            notFoundContent: 'Sin resultados'
          }}
        />
      </Modal>
    </div>
  );
};

export default ScopeFormPage;
