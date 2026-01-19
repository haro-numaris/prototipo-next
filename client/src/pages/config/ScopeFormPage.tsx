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
  const [selectedModules, setSelectedModules] = useState<string[]>(existingScope?.restrictionsByModule ? Object.keys(existingScope.restrictionsByModule) : []);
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

  const handleTransferChange: TransferProps['onChange'] = (nextTargetKeys) => {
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
    if (selectedModules.length === 0) {
      message.error('Debes seleccionar al menos un módulo en Criterios de acceso');
      return;
    }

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
                <span style={{ color: '#ff4d4f' }}>*</span> Tipo de regla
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
            <Title level={5} style={{ margin: 0, marginBottom: 8 }}>
              <span style={{ color: '#ff4d4f' }}>*</span> Criterios de acceso por módulo
            </Title>
            <Text type="secondary" style={{ display: 'block', marginBottom: 20 }}>
              Define qué etiquetas o registros aplican a este módulo. Si no agregas criterios, no se aplicará ninguna regla en este módulo.
            </Text>

            {/* Added modules */}
            {selectedModules.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 16 }}>
                {selectedModules.map((moduleKey) => {
                  const mod = MODULE_OPTIONS.find(m => m.value === moduleKey);
                  if (!mod) return null;
                  const currentTags = restrictionsByModule[moduleKey]?.tags || [];
                  const currentRecords = restrictionsByModule[moduleKey]?.records || [];
                  const totalSelections = currentTags.length + currentRecords.length;
                  
                  return (
                    <div 
                      key={moduleKey}
                      style={{ 
                        padding: 16,
                        background: '#fff',
                        borderRadius: 8,
                        border: '1px solid #1890ff'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                        <span style={{ color: '#1890ff' }}>{mod.icon}</span>
                        <Text strong>{mod.label}</Text>
                        {totalSelections > 0 && (
                          <Tag color="blue" style={{ marginLeft: 8 }}>
                            {totalSelections} seleccionado{totalSelections > 1 ? 's' : ''}
                          </Tag>
                        )}
                        <Button 
                          type="text" 
                          icon={<DeleteOutlined />} 
                          size="small"
                          danger
                          style={{ marginLeft: 'auto' }}
                          onClick={() => {
                            setSelectedModules(selectedModules.filter(m => m !== moduleKey));
                            const newRestrictions = { ...restrictionsByModule };
                            delete newRestrictions[moduleKey];
                            setRestrictionsByModule(newRestrictions);
                          }}
                        />
                      </div>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Popover
                            trigger="click"
                            open={tagPopoverOpen[moduleKey] || false}
                            onOpenChange={(open) => setTagPopoverOpen(prev => ({ ...prev, [moduleKey]: open }))}
                            placement="bottomLeft"
                            content={
                              <div style={{ width: 280 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                  <Input
                                    prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                                    placeholder="Busca una etiqueta"
                                    value={tagSearchByModule[moduleKey] || ''}
                                    onChange={(e) => setTagSearchByModule(prev => ({ ...prev, [moduleKey]: e.target.value }))}
                                    style={{ flex: 1 }}
                                    variant="borderless"
                                  />
                                  <Button 
                                    type="link" 
                                    style={{ padding: 0 }}
                                    onClick={() => handleModuleTagsChange(moduleKey, [])}
                                  >
                                    Limpiar
                                  </Button>
                                </div>
                                <div style={{ maxHeight: 220, overflowY: 'auto' }}>
                                  {MOCK_TAGS
                                    .filter(tag => 
                                      !tagSearchByModule[moduleKey] || 
                                      tag.label.toLowerCase().includes((tagSearchByModule[moduleKey] || '').toLowerCase())
                                    )
                                    .map(tag => {
                                      const isSelected = currentTags.includes(tag.label);
                                      return (
                                        <div
                                          key={tag.label}
                                          onClick={() => {
                                            if (isSelected) {
                                              handleModuleTagsChange(moduleKey, currentTags.filter(t => t !== tag.label));
                                            } else {
                                              handleModuleTagsChange(moduleKey, [...currentTags, tag.label]);
                                            }
                                          }}
                                          style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '8px 12px',
                                            borderRadius: 6,
                                            marginBottom: 4,
                                            cursor: 'pointer',
                                            background: isSelected ? '#e6f7ff' : 'transparent',
                                            transition: 'background 0.2s'
                                          }}
                                        >
                                          <Tag 
                                            style={{ 
                                              background: tag.color, 
                                              border: 'none',
                                              borderRadius: 4,
                                              color: '#000',
                                              fontWeight: 500
                                            }}
                                          >
                                            {tag.label}
                                          </Tag>
                                          {isSelected && (
                                            <CheckCircleOutlined style={{ color: '#1890ff', fontSize: 16 }} />
                                          )}
                                        </div>
                                      );
                                    })}
                                </div>
                              </div>
                            }
                          >
                            <div 
                              style={{ 
                                width: '100%', 
                                minHeight: 32,
                                padding: '4px 11px',
                                border: '1px solid #d9d9d9',
                                borderRadius: 6,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: 4,
                                background: '#fff'
                              }}
                            >
                              {currentTags.length > 0 ? (
                                <>
                                  {currentTags.slice(0, 3).map(tagLabel => {
                                    const tagData = MOCK_TAGS.find(t => t.label === tagLabel);
                                    return (
                                      <Tag 
                                        key={tagLabel}
                                        closable
                                        onClose={(e) => {
                                          e.stopPropagation();
                                          handleModuleTagsChange(moduleKey, currentTags.filter(t => t !== tagLabel));
                                        }}
                                        style={{ 
                                          background: tagData?.color || '#f0f0f0', 
                                          border: 'none',
                                          borderRadius: 4,
                                          margin: 0
                                        }}
                                      >
                                        {tagLabel}
                                      </Tag>
                                    );
                                  })}
                                  {currentTags.length > 3 && (
                                    <Tag style={{ background: '#f0f0f0', border: '1px dashed #d9d9d9', margin: 0 }}>
                                      +{currentTags.length - 3}...
                                    </Tag>
                                  )}
                                  <span style={{ marginLeft: 'auto', color: '#bfbfbf', fontSize: 12 }}>▼</span>
                                </>
                              ) : (
                                <>
                                  <span style={{ color: '#bfbfbf', flex: 1 }}>Seleccionar etiquetas...</span>
                                  <span style={{ color: '#bfbfbf', fontSize: 12 }}>▼</span>
                                </>
                              )}
                            </div>
                          </Popover>
                        </Col>
                        <Col span={12}>
                          <div 
                            onClick={() => openTransferModal(moduleKey)}
                            style={{ 
                              width: '100%', 
                              height: 32,
                              padding: '4px 11px',
                              border: '1px solid #d9d9d9',
                              borderRadius: 6,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              background: '#fff'
                            }}
                          >
                            <span style={{ color: currentRecords.length > 0 ? '#000' : '#bfbfbf' }}>
                              {currentRecords.length > 0 
                                ? `${currentRecords.length} ${mod.label.toLowerCase()} seleccionado${currentRecords.length > 1 ? 's' : ''}`
                                : `${mod.label} específicos...`
                              }
                            </span>
                            <span style={{ color: '#bfbfbf', fontSize: 12 }}>▼</span>
                          </div>
                        </Col>
                      </Row>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Add module button */}
            {selectedModules.length < MODULE_OPTIONS.length && (
              <Select
                style={{ width: '100%' }}
                placeholder={
                  <Space>
                    <PlusOutlined />
                    <span>Agregar módulo...</span>
                  </Space>
                }
                value={null}
                onChange={(value) => {
                  if (value && !selectedModules.includes(value)) {
                    setSelectedModules([...selectedModules, value]);
                  }
                }}
                options={MODULE_OPTIONS
                  .filter(mod => !selectedModules.includes(mod.value))
                  .map(mod => ({ 
                    label: (
                      <Space>
                        {mod.icon}
                        <span>{mod.label}</span>
                      </Space>
                    ), 
                    value: mod.value 
                  }))
                }
              />
            )}

            {selectedModules.length === 0 && (
              <Text type="secondary" style={{ display: 'block', textAlign: 'center', marginTop: 12, fontSize: 13 }}>
                No hay módulos configurados. Esta regla no tendrá restricciones de visibilidad.
              </Text>
            )}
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
              setTempTargetKeys([...tempTargetKeys, ...sourceSelectedKeys]);
            }
            // When selecting from target, remove from target
            if (targetSelectedKeys.length > 0) {
              setTempTargetKeys(tempTargetKeys.filter(key => !targetSelectedKeys.includes(key)));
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
