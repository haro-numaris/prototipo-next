import React, { useState, useEffect } from 'react';
import { 
  Switch, Select, Radio, Button, Typography, Space, Card, 
  Row, Col, Input, Checkbox, Tag, Divider, Tooltip, Form, Modal, Transfer, Popover
} from 'antd';
import { 
  PlusOutlined, DeleteOutlined, InfoCircleOutlined, 
  CheckCircleOutlined, StopOutlined, EyeOutlined, SaveOutlined, SearchOutlined, CloseOutlined,
  ExclamationCircleOutlined,
  CarOutlined, ApiOutlined, EnvironmentOutlined, BellOutlined, FileTextOutlined, CodeOutlined, RocketOutlined
} from '@ant-design/icons';
import { INITIAL_DATA, MODULES } from '../../lib/mockData';
import type { TransferDirection } from 'antd/es/transfer';
import { useABTest } from '../../lib/abTestContext';

const { Text, Title, Paragraph } = Typography;
const { Option } = Select;

export type ModuleAccessType = 'all' | 'show_selected' | 'hide_selected';

export interface AccessModuleConfig {
  id: string; // unique id for list rendering
  moduleKey: string | null;
  tags: string[];
  records: string[];
  accessType?: ModuleAccessType; // For Flow B
}

export interface AccessControlFormState {
  enabled: boolean;
  mode: 'custom' | 'rules';
  selectedRuleIds: string[];
  selectedRestrictionRuleIds: string[];
  limitType: 'allow' | 'restrict';
  modules: AccessModuleConfig[];
  saveAsRule: boolean;
  newRuleName: string;
  newRuleDescription: string;
  customRestrictions: AccessRestrictionConfig[];
}

export interface AccessRestrictionConfig {
  id: string;
  moduleKey: string | null;
  tags: string[];
  records: string[];
}

interface AccessControlFormProps {
  initialState?: Partial<AccessControlFormState>;
  onChange?: (state: AccessControlFormState) => void;
  hideControls?: boolean;
  showMainControl?: boolean;
  showRestrictions?: boolean;
  profileId?: string;
}

// Module access by profile - defines which modules are allowed for each profile
const PROFILE_MODULE_ACCESS: Record<string, Record<string, boolean>> = {
  'sys-owner': { units: true, devices: true, zones: true, events: true, reports: true, rules: true, commands: true },
  'sys-admin': { units: true, devices: true, zones: true, events: true, reports: true, rules: true, commands: true },
  'sys-config': { units: true, devices: true, zones: true, events: true, reports: true, rules: true, commands: false },
  'sys-operator': { units: true, devices: true, zones: true, events: true, reports: true, rules: false, commands: false },
  'sys-auditor': { units: true, devices: true, zones: true, events: true, reports: true, rules: false, commands: false },
};

// Mock records for the "Specific Records" selector
const MOCK_RECORDS = [
  { key: '1', title: 'Unidad 001 - Freightliner', description: 'Unidad 001 - Freightliner' },
  { key: '2', title: 'Unidad 002 - Kenworth', description: 'Unidad 002 - Kenworth' },
  { key: '3', title: 'Unidad 003 - Volvo', description: 'Unidad 003 - Volvo' },
  { key: '4', title: 'Almacén Central', description: 'Almacén Central' },
  { key: '5', title: 'Centro de Distribución Norte', description: 'Centro de Distribución Norte' },
  { key: '6', title: 'Sensor de Temperatura A1', description: 'Sensor de Temperatura A1' },
];

const getTagColor = (tag: string) => {
  const colors = [
    'blue', 'cyan', 'gold', 'green', 'lime', 'magenta', 'orange', 'purple', 'red', 'volcano', 'geekblue'
  ];
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

const TagSelector: React.FC<{
  value: string[];
  onChange: (value: string[]) => void;
  options: string[];
  disabled?: boolean;
  placeholder?: string;
}> = ({ value = [], onChange, options, disabled, placeholder = 'Seleccionar etiquetas' }) => {
  const [open, setOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  const filteredOptions = options.filter(opt => 
    opt.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleToggleTag = (tag: string) => {
    const newValue = value.includes(tag)
      ? value.filter(t => t !== tag)
      : [...value, tag];
    onChange(newValue);
  };

  const handleClear = () => {
    onChange([]);
    setSearchText('');
  };

  const content = (
    <div style={{ width: 300, padding: '8px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, padding: '0 8px' }}>
         <Input 
           prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />} 
           placeholder="Busca una etiqueta" 
           bordered={false}
           value={searchText}
           onChange={e => setSearchText(e.target.value)}
           style={{ paddingLeft: 0, width: 200 }}
         />
         <a onClick={handleClear} style={{ fontSize: 13 }}>Limpiar</a>
      </div>
      <Divider style={{ margin: '8px 0' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '0 8px', maxHeight: 200, overflowY: 'auto' }}>
        {filteredOptions.length > 0 ? filteredOptions.map(tag => {
            const isSelected = value.includes(tag);
            const color = getTagColor(tag);
            return (
                <div
                    key={tag}
                    onClick={() => handleToggleTag(tag)}
                    style={{ 
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 12px',
                        cursor: 'pointer',
                        borderRadius: 4,
                        background: isSelected ? '#e6f7ff' : 'transparent',
                        transition: 'background 0.2s',
                    }}
                    onMouseEnter={e => {
                        if (!isSelected) e.currentTarget.style.background = '#f5f5f5';
                    }}
                    onMouseLeave={e => {
                        if (!isSelected) e.currentTarget.style.background = 'transparent';
                    }}
                >
                    <Tag
                        color={color}
                        style={{ margin: 0 }}
                    >
                        {tag}
                    </Tag>
                    {isSelected && <CheckCircleOutlined style={{ color: '#1867FF' }} />}
                </div>
            )
        }) : (
            <Text type="secondary" style={{ fontSize: 12, padding: 8 }}>No se encontraron etiquetas</Text>
        )}
      </div>
    </div>
  );

  return (
    <Popover
        content={content}
        trigger="click"
        open={open && !disabled}
        onOpenChange={(visible) => !disabled && setOpen(visible)}
        placement="bottomLeft"
        overlayInnerStyle={{ padding: 0 }}
    >
        <div 
            style={{ 
                border: open ? '1px solid #1867FF' : '1px solid #d9d9d9', 
                borderRadius: 6, 
                padding: '4px 11px', 
                minHeight: 40,
                cursor: disabled ? 'not-allowed' : 'pointer',
                background: disabled ? '#f5f5f5' : '#fff',
                display: 'flex',
                flexWrap: 'nowrap',
                gap: 4,
                alignItems: 'center',
                overflow: 'hidden',
                boxShadow: open ? '0 0 0 2px rgba(24, 103, 255, 0.2)' : 'none',
                transition: 'border-color 0.2s, box-shadow 0.2s'
            }}
            onMouseEnter={(e) => { if (!disabled && !open) e.currentTarget.style.borderColor = '#1867FF'; }}
            onMouseLeave={(e) => { if (!disabled && !open) e.currentTarget.style.borderColor = '#d9d9d9'; }}
        >
            {value.length === 0 && (
                <span style={{ 
                    color: '#bfbfbf', 
                    fontSize: 14, 
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%',
                    display: 'inline-block' 
                }}>
                    {placeholder}
                </span>
            )}
            {value.slice(0, 2).map(tag => (
                <Tag 
                    key={tag} 
                    closable={!disabled}
                    onClose={(e) => {
                        e.stopPropagation();
                        handleToggleTag(tag);
                    }}
                    color="blue"
                    style={{ marginRight: 0, flexShrink: 0 }}
                >
                    {tag}
                </Tag>
            ))}
            {value.length > 2 && (
                <Tag style={{ marginRight: 0 }}>+{value.length - 2}</Tag>
            )}
        </div>
    </Popover>
  )
};

export const AccessControlForm: React.FC<AccessControlFormProps> = ({ 
  initialState, 
  onChange,
  hideControls = false,
  showMainControl,
  showRestrictions,
  profileId = 'sys-operator'
}) => {
  const { flow } = useABTest();
  
  // Determine visibility based on props, defaulting to true if not specified
  // If hideControls is explicitly true, it overrides showMainControl to false (legacy support)
  const shouldShowMainControl = showMainControl !== undefined ? showMainControl : !hideControls;
  const shouldShowRestrictions = showRestrictions !== undefined ? showRestrictions : !hideControls;

  const [state, setState] = useState<AccessControlFormState>({
    enabled: initialState?.enabled || false,
    mode: initialState?.mode || 'custom',
    selectedRuleIds: initialState?.selectedRuleIds || [],
    selectedRestrictionRuleIds: initialState?.selectedRestrictionRuleIds || [],
    limitType: initialState?.limitType || 'allow',
    modules: initialState?.modules || [{ id: '1', moduleKey: null, tags: [], records: [] }],
    saveAsRule: false,
    newRuleName: '',
    newRuleDescription: '',
    customRestrictions: initialState?.customRestrictions || []
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [currentModuleId, setCurrentModuleId] = useState<string | null>(null);
  const [targetKeys, setTargetKeys] = useState<string[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  useEffect(() => {
    if (initialState) {
        setState(prev => {
            const nextState = {
                ...prev,
                ...initialState,
                // Ensure mode is updated if provided in initialState
                mode: initialState.mode || prev.mode
            };
            
            // Prevent infinite loop by checking if state actually changed
            if (JSON.stringify(prev) === JSON.stringify(nextState)) {
                return prev;
            }
            return nextState;
        });
    }
  }, [initialState]);

  useEffect(() => {
    if (onChange) {
      onChange(state);
    }
  }, [state, onChange]);

  const updateState = (updates: Partial<AccessControlFormState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const handleAddModule = () => {
    updateState({
      modules: [
        ...state.modules, 
        { id: Math.random().toString(36).substr(2, 9), moduleKey: null, tags: [], records: [] }
      ]
    });
  };

  const handleRemoveModule = (id: string) => {
    updateState({
      modules: state.modules.filter(m => m.id !== id)
    });
  };

  const updateModule = (id: string, updates: Partial<AccessModuleConfig>) => {
    updateState({
      modules: state.modules.map(m => m.id === id ? { ...m, ...updates } : m)
    });
  };

  const openRecordModal = (moduleId: string, currentRecords: string[]) => {
    setCurrentModuleId(moduleId);
    setTargetKeys(currentRecords);
    setModalVisible(true);
  };

  const handleModalOk = () => {
    if (currentModuleId) {
      updateModule(currentModuleId, { records: targetKeys });
    }
    setModalVisible(false);
  };

  const handleModalCancel = () => {
    setModalVisible(false);
    setCurrentModuleId(null);
    setTargetKeys([]);
  };

  const handleTransferChange = (nextTargetKeys: string[], direction: TransferDirection, moveKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
  };

  const handleTransferSelectChange = (sourceSelectedKeys: string[], targetSelectedKeys: string[]) => {
    setSelectedKeys([...sourceSelectedKeys, ...targetSelectedKeys]);
  };

  // Get the selected rule for Flow B when in 'rules' mode
  const selectedRule = (flow === 'B' || flow === 'C') && state.mode === 'rules' && state.selectedRuleIds.length > 0
    ? INITIAL_DATA.scopes.find(s => s.id === state.selectedRuleIds[0])
    : null;

  const isRuleSelected = (flow === 'B' || flow === 'C') && state.mode === 'rules' && selectedRule !== null;

  const getModuleConfig = (moduleKey: string) => {
    // In Flow B with a rule selected, use the rule's module config
    if (isRuleSelected && selectedRule) {
      const ruleModuleConfig = selectedRule.modules.find(m => m.moduleKey === moduleKey);
      if (ruleModuleConfig) {
        return {
          id: moduleKey,
          moduleKey,
          tags: ruleModuleConfig.tags || [],
          records: ruleModuleConfig.records || [],
          accessType: 'show_selected' as ModuleAccessType
        };
      }
      // Module not in rule = all access
      return { 
        id: moduleKey, 
        moduleKey, 
        tags: [], 
        records: [],
        accessType: 'all' as ModuleAccessType
      };
    }
    
    const found = state.modules.find(m => m.moduleKey === moduleKey);
    if (found) {
      return {
        ...found,
        accessType: found.accessType || ((found.tags && found.tags.length > 0) || (found.records && found.records.length > 0) ? 'limited' : 'all')
      };
    }
    return { 
      id: moduleKey, 
      moduleKey, 
      tags: [], 
      records: [],
      accessType: 'all' as ModuleAccessType
    };
  };

  const handleUpdateModuleConfig = (moduleKey: string, updates: Partial<AccessModuleConfig>) => {
    const existingIndex = state.modules.findIndex(m => m.moduleKey === moduleKey);
    let newModules = [...state.modules];

    if (existingIndex >= 0) {
      newModules[existingIndex] = { ...newModules[existingIndex], ...updates };
    } else {
      newModules.push({ 
        id: moduleKey, 
        moduleKey, 
        tags: [], 
        records: [], 
        ...updates 
      });
    }

    // Clean up empty configs if we want to save space, but for UI stability it's fine to keep them
    // or we can filter them out only on submit.
    // However, the `getModuleConfig` relies on finding them or returning default.
    // If we update state, it will be reflected.

    updateState({ modules: newModules });
  };

  const handleAddRestriction = () => {
    updateState({
        customRestrictions: [
            ...state.customRestrictions,
            { id: Math.random().toString(36).substr(2, 9), moduleKey: null, tags: [], records: [] }
        ]
    });
  };

  const handleRemoveRestriction = (id: string) => {
      updateState({
          customRestrictions: state.customRestrictions.filter(r => r.id !== id)
      });
  };

  const handleUpdateRestriction = (id: string, updates: Partial<AccessRestrictionConfig>) => {
      updateState({
          customRestrictions: state.customRestrictions.map(r => r.id === id ? { ...r, ...updates } : r)
      });
  };

  const getModuleIcon = (moduleKey: string) => {
    switch (moduleKey) {
      case 'units': return <CarOutlined />;
      case 'devices': return <ApiOutlined />;
      case 'zones': return <EnvironmentOutlined />;
      case 'events': return <BellOutlined />;
      case 'reports': return <FileTextOutlined />;
      case 'rules': return <CodeOutlined />;
      case 'commands': return <RocketOutlined />;
      default: return <InfoCircleOutlined />;
    }
  };

  const getModuleAccessText = (moduleKey: string, tagsCount: number, recordsCount: number) => {
    if (tagsCount === 0 && recordsCount === 0) {
      switch (moduleKey) {
        case 'units': return 'Todas las unidades';
        case 'devices': return 'Todos los dispositivos';
        case 'zones': return 'Todas las zonas';
        case 'events': return 'Todos los eventos';
        case 'reports': return 'Todos los reportes';
        case 'rules': return 'Todas las reglas';
        case 'commands': return 'Todos los comandos';
        default: return 'Todos';
      }
    }
    return 'Limitado';
  };

  const getModuleAllText = (moduleKey: string) => {
    switch (moduleKey) {
      case 'units': return 'Todas las unidades';
      case 'devices': return 'Todos los dispositivos';
      case 'zones': return 'Todas las zonas';
      case 'events': return 'Todos los eventos';
      case 'reports': return 'Todos los reportes';
      case 'rules': return 'Todas las reglas';
      case 'commands': return 'Todos los comandos';
      default: return 'Todos los registros';
    }
  };

  const getAccessTypeOptions = (moduleKey: string) => [
    { value: 'all', label: getModuleAllText(moduleKey) },
    { value: 'show_selected', label: 'Solo mostrar seleccionados' },
    { value: 'hide_selected', label: 'Ocultar seleccionados' }
  ];

  const renderCustomLimitFlow = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginTop: 0 }}>
      {/* 4.2 Límite por módulo */}
      <div>
        <div style={{ display: 'flex', flexDirection: 'column', marginBottom: 16 }}>
            {(flow === 'B' || flow === 'C') ? (
                <Text strong style={{ fontSize: 16 }}>Visibilidad por módulos</Text>
            ) : (
                <Text type="secondary">En caso de no especificar un límite a un módulo, el usuario podrá ver todos los registros de este.</Text>
            )}
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ background: '#fff', border: '1px solid #d9d9d9', borderRadius: 8 }}>
                <div style={{ padding: '16px 16px 12px 16px' }}>
                    <Row gutter={[16, 16]}>
                        <Col span={(flow === 'B' || flow === 'C') ? 3 : 5}>
                            <Text type="secondary" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>Módulo</Text>
                        </Col>
                        {(flow === 'B' || flow === 'C') && (
                            <Col span={3}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <Tooltip 
                                        title="El Acceso de perfil determina los módulos que el usuario tiene permiso de ver. Al cambiar de perfil, se conservará la visibilidad de registros previamente seleccionada."
                                        placement="top"
                                    >
                                        <InfoCircleOutlined style={{ fontSize: 12, color: '#8c8c8c', cursor: 'pointer' }} />
                                    </Tooltip>
                                    <Text type="secondary" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>Acceso de perfil</Text>
                                </div>
                            </Col>
                        )}
                        <Col span={(flow === 'B' || flow === 'C') ? 5 : 5}>
                            <Text type="secondary" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>Acceso de visibilidad</Text>
                        </Col>
                        <Col span={(flow === 'B' || flow === 'C') ? 6 : 7}>
                            <Text type="secondary" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>Limitar por etiquetas</Text>
                        </Col>
                        <Col span={(flow === 'B' || flow === 'C') ? 7 : 7}>
                            <Text type="secondary" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>Limitar a registros específicos</Text>
                        </Col>
                    </Row>
                </div>
                <Divider style={{ margin: 0 }} />
                
                {MODULES.map((moduleDef, index) => {
                    const modConfig = getModuleConfig(moduleDef.key);
                    const accessText = getModuleAccessText(moduleDef.key, modConfig.tags.length, modConfig.records.length);
                    const isLimited = accessText === 'Limitado';
                    const currentAccessType = modConfig.accessType || 'all';
                    
                    // Check profile access for this module
                    const profileAccess = PROFILE_MODULE_ACCESS[profileId] || PROFILE_MODULE_ACCESS['sys-operator'];
                    const isModuleAllowed = profileAccess[moduleDef.key] !== false;
                    
                    // In Flow B/C: disable all inputs when a rule is selected, when profile denies access, or when accessType is 'all'
                    const isInputsEnabled = (flow === 'B' || flow === 'C') 
                        ? (isRuleSelected ? false : (isModuleAllowed && currentAccessType !== 'all')) 
                        : true;
                    
                    return (
                        <React.Fragment key={moduleDef.key}>
                            {index > 0 && <Divider style={{ margin: 0 }} />}
                            <div style={{ padding: 16 }}>
                                <Row gutter={[16, 16]} align="middle">
                                    <Col span={(flow === 'B' || flow === 'C') ? 3 : 5}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <div style={{ 
                                                width: 24, 
                                                height: 24, 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'center',
                                                color: '#000000',
                                                fontSize: '16px',
                                                flexShrink: 0
                                            }}>
                                                {getModuleIcon(moduleDef.key)}
                                            </div>
                                            <Text style={{ fontSize: 13, fontWeight: 500, color: '#595959', whiteSpace: 'nowrap' }}>
                                                {moduleDef.label}
                                            </Text>
                                        </div>
                                    </Col>
                                    
                                    {(flow === 'B' || flow === 'C') && (
                                        <Col span={3}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                {isModuleAllowed ? (
                                                    <>
                                                        <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 14, flexShrink: 0 }} />
                                                        <Text style={{ color: '#52c41a', fontSize: 12, whiteSpace: 'nowrap' }}>Permitido</Text>
                                                    </>
                                                ) : (
                                                    <>
                                                        <StopOutlined style={{ color: '#ff4d4f', fontSize: 14, flexShrink: 0 }} />
                                                        <Text style={{ color: '#ff4d4f', fontSize: 12, whiteSpace: 'nowrap' }}>Denegado</Text>
                                                    </>
                                                )}
                                            </div>
                                        </Col>
                                    )}
                                    
                                    <Col span={(flow === 'B' || flow === 'C') ? 5 : 5}>
                                        {(flow === 'B' || flow === 'C') ? (
                                            !isModuleAllowed ? (
                                                <Tooltip title="Permiso denegado por perfil">
                                                    <Tag 
                                                        color="error"
                                                        style={{ 
                                                            padding: '4px 12px',
                                                            fontSize: 13,
                                                            fontWeight: 500,
                                                            borderRadius: 6,
                                                            cursor: 'default'
                                                        }}
                                                    >
                                                        Denegado
                                                    </Tag>
                                                </Tooltip>
                                            ) : (
                                                <Select
                                                    value={currentAccessType}
                                                    onChange={(val) => handleUpdateModuleConfig(moduleDef.key, { 
                                                        accessType: val as ModuleAccessType,
                                                        tags: val === 'all' ? [] : modConfig.tags,
                                                        records: val === 'all' ? [] : modConfig.records
                                                    })}
                                                    options={getAccessTypeOptions(moduleDef.key)}
                                                    style={{ width: '100%' }}
                                                    size="large"
                                                    disabled={isRuleSelected}
                                                />
                                            )
                                        ) : (
                                            <Tag 
                                                color={isLimited ? 'orange' : 'blue'}
                                                style={{ 
                                                    padding: '4px 12px',
                                                    fontSize: 13,
                                                    fontWeight: 500,
                                                    borderRadius: 6
                                                }}
                                            >
                                                {accessText}
                                            </Tag>
                                        )}
                                    </Col>

                                    <Col span={(flow === 'B' || flow === 'C') ? 6 : 7}>
                                        <TagSelector
                                            value={modConfig.tags}
                                            onChange={(val) => handleUpdateModuleConfig(moduleDef.key, { tags: val })}
                                            options={INITIAL_DATA.tags}
                                            disabled={!isInputsEnabled}
                                            placeholder={`Etiquetas de ${moduleDef.label.toLowerCase()}`}
                                        />
                                    </Col>
                                    
                                    <Col span={(flow === 'B' || flow === 'C') ? 7 : 7}>
                                        <div 
                                            onClick={() => isInputsEnabled && openRecordModal(moduleDef.key, modConfig.records)}
                                            style={{ cursor: isInputsEnabled ? 'pointer' : 'not-allowed', opacity: isInputsEnabled ? 1 : 0.5 }}
                                        >
                                            <Select
                                                mode="multiple"
                                                placeholder={`${moduleDef.label} ${moduleDef.label.endsWith('as') || moduleDef.label.endsWith('a') ? 'específicas' : 'específicos'}`}
                                                style={{ width: '100%', pointerEvents: 'none' }}
                                                value={modConfig.records}
                                                size="large"
                                                open={false}
                                                disabled={!isInputsEnabled}
                                                maxTagCount={1}
                                                maxTagPlaceholder={(omittedValues) => `+${omittedValues.length}`}
                                                options={MOCK_RECORDS.map(r => ({ label: r.title, value: r.key }))}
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

        {/* 6. Guardar como regla de acceso - Only show in custom mode and not in Flow B */}
        {state.mode === 'custom' && flow !== 'B' && (
         <div style={{ marginTop: 16 }}>
            <Checkbox 
                checked={state.saveAsRule} 
                onChange={e => updateState({ saveAsRule: e.target.checked })}
            >
                Guardar como regla de acceso para reutilizarla con otros usuarios
            </Checkbox>
            
            {state.saveAsRule && (
                <div style={{ marginTop: 12, paddingLeft: 24 }}>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Input 
                                placeholder="Nombre de la regla" 
                                value={state.newRuleName}
                                onChange={e => updateState({ newRuleName: e.target.value })}
                                size="large"
                            />
                        </Col>
                        <Col span={12}>
                            <Input 
                                placeholder="Descripción (Recomendado)" 
                                value={state.newRuleDescription}
                                onChange={e => updateState({ newRuleDescription: e.target.value })}
                                size="large"
                            />
                        </Col>
                    </Row>
                </div>
            )}
         </div>
        )}

      </div>
    </div>
  );

  const renderRuleDetailsTable = () => {
    // Only show if at least one rule (inclusion or exclusion) is selected
    if (state.selectedRuleIds.length === 0 && state.selectedRestrictionRuleIds.length === 0) {
        return null;
    }

    const selectedLimitRuleId = state.selectedRuleIds[0];
    const selectedLimitScope = INITIAL_DATA.scopes.find(s => s.id === selectedLimitRuleId);
    
    // For Flow C, show expanded table with profile access and visibility columns (same as custom but disabled)
    if (flow === 'C') {
      return (
        <div style={{ border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ padding: '12px 16px', background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                <Row gutter={[8, 8]}>
                    <Col span={4}>
                        <Text type="secondary" style={{ fontSize: 12 }}>Módulo</Text>
                    </Col>
                    <Col span={4}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <InfoCircleOutlined style={{ fontSize: 12, color: '#8c8c8c' }} />
                            <Text type="secondary" style={{ fontSize: 12 }}>Acceso de perfil</Text>
                        </div>
                    </Col>
                    <Col span={5}>
                        <Text type="secondary" style={{ fontSize: 12 }}>Acceso de visibilidad</Text>
                    </Col>
                    <Col span={6}>
                        <Text type="secondary" style={{ fontSize: 12 }}>Limitar por etiquetas</Text>
                    </Col>
                    <Col span={5}>
                        <Text type="secondary" style={{ fontSize: 12 }}>Limitar a registros específicos</Text>
                    </Col>
                </Row>
            </div>
            
            {/* Body */}
            <div style={{ background: '#fff' }}>
                {MODULES.map((moduleDef, index) => {
                    // Check profile access (simulated - first 5 modules are allowed, last 2 denied for demo)
                    const isAllowed = index < 5;
                    
                    // Determine visibility access text
                    let visibilityText = getModuleAccessText(moduleDef.key, 0, 0);
                    let tagsValue: string[] = [];
                    
                    if (selectedLimitScope) {
                        // @ts-ignore
                        const moduleConfig = selectedLimitScope.modules?.find((m: any) => m.moduleKey === moduleDef.key);
                        if (moduleConfig?.tags?.length > 0) {
                            tagsValue = moduleConfig.tags;
                        }
                    }

                    return (
                        <React.Fragment key={moduleDef.key}>
                            {index > 0 && <Divider style={{ margin: 0 }} />}
                            <div style={{ padding: '12px 16px' }}>
                                <Row gutter={[8, 8]} align="middle">
                                    <Col span={4}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <div style={{ 
                                                width: 24, 
                                                height: 24, 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'center',
                                                color: '#000000',
                                                fontSize: '16px'
                                            }}>
                                                {getModuleIcon(moduleDef.key)}
                                            </div>
                                            <Text style={{ fontSize: 13, fontWeight: 500, color: '#595959' }}>
                                                {moduleDef.label}
                                            </Text>
                                        </div>
                                    </Col>
                                    <Col span={4}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            {isAllowed ? (
                                                <>
                                                    <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 14 }} />
                                                    <Text style={{ color: '#52c41a', fontSize: 12 }}>Permitido</Text>
                                                </>
                                            ) : (
                                                <>
                                                    <StopOutlined style={{ color: '#ff4d4f', fontSize: 14 }} />
                                                    <Text style={{ color: '#ff4d4f', fontSize: 12 }}>Denegado</Text>
                                                </>
                                            )}
                                        </div>
                                    </Col>
                                    <Col span={5}>
                                        <Select
                                            value={visibilityText}
                                            style={{ width: '100%' }}
                                            size="middle"
                                            disabled
                                        >
                                            <Option value={visibilityText}>{visibilityText}</Option>
                                        </Select>
                                    </Col>
                                    <Col span={6}>
                                        <Select
                                            placeholder={`Etiquetas de ${moduleDef.label.toLowerCase()}`}
                                            style={{ width: '100%' }}
                                            size="middle"
                                            disabled
                                            value={tagsValue.length > 0 ? tagsValue : undefined}
                                            mode={tagsValue.length > 0 ? "multiple" : undefined}
                                        >
                                            {tagsValue.map(tag => (
                                                <Option key={tag} value={tag}>{tag}</Option>
                                            ))}
                                        </Select>
                                    </Col>
                                    <Col span={5}>
                                        <Select
                                            placeholder={`${moduleDef.label} específic${moduleDef.label === 'Zonas' || moduleDef.label === 'Reglas' ? 'a' : 'o'}s`}
                                            style={{ width: '100%' }}
                                            size="middle"
                                            disabled
                                        />
                                    </Col>
                                </Row>
                            </div>
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
      );
    }
    
    return (
       <div style={{ marginTop: 24, border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
           {/* Header */}
           <div style={{ padding: '12px 16px', background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
               <Row gutter={[16, 16]}>
                   <Col span={12}>
                       <Text type="secondary" style={{ fontSize: 12 }}>Módulo</Text>
                   </Col>
                   <Col span={12}>
                       <Text type="secondary" style={{ fontSize: 12 }}>Acceso</Text>
                   </Col>
               </Row>
           </div>
           
           {/* Body */}
           <div style={{ background: '#fff' }}>
               {MODULES.map((moduleDef, index) => {
                   // Determine access for this module
                   // Default: All Access (Blue Tag)
                   let accessNode: React.ReactNode = (
                       <Tag color="blue" style={{ margin: 0 }}>
                           {getModuleAccessText(moduleDef.key, 0, 0)} 
                       </Tag>
                   );
                   
                   if (selectedLimitScope) {
                       // Find config for this module in the scope
                       // @ts-ignore - modules property exists in mockData
                       const moduleConfig = selectedLimitScope.modules?.find((m: any) => m.moduleKey === moduleDef.key);
                       
                       if (moduleConfig) {
                           const hasTags = moduleConfig.tags && moduleConfig.tags.length > 0;
                           const hasRecords = moduleConfig.records && moduleConfig.records.length > 0;
                           
                           if (hasTags || hasRecords) {
                               // Limited
                               accessNode = (
                                   <Space direction="vertical" size={2} style={{ width: '100%' }}>
                                       {hasTags && (
                                           <div style={{ fontSize: 13, color: '#595959' }}>
                                               Limitado por etiquetas: <Text strong>{moduleConfig.tags.join(', ')}</Text>
                                           </div>
                                       )}
                                       {hasRecords && (
                                            <div style={{ fontSize: 13, color: '#595959' }}>
                                               Limitado por registros: <Text strong>{moduleConfig.records.length} seleccionados</Text>
                                            </div>
                                       )}
                                   </Space>
                               );
                           }
                       }
                   }

                   return (
                       <React.Fragment key={moduleDef.key}>
                           {index > 0 && <Divider style={{ margin: 0 }} />}
                           <div style={{ padding: '12px 16px' }}>
                               <Row gutter={[16, 16]} align="middle">
                                   <Col span={12}>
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
                                               {getModuleIcon(moduleDef.key)}
                                           </div>
                                           <Text style={{ fontSize: 14, fontWeight: 500, color: '#595959' }}>
                                               {moduleDef.label}
                                           </Text>
                                       </div>
                                   </Col>
                                   <Col span={12}>
                                       {accessNode}
                                   </Col>
                               </Row>
                           </div>
                       </React.Fragment>
                   );
               })}
           </div>
       </div>
    );
  };

  return (
    <div>
       {/* 2. Control de Acceso - Replaces Limitar Acceso Switch */}
       {shouldShowMainControl && (
       <div style={{ marginBottom: state.enabled ? 24 : 0 }}>
          <Row gutter={16}>
            <Col span={12}>
              <div style={{ marginBottom: 8 }}>
                <Text type="secondary" style={{ fontSize: 14 }}>Visibilidad de registros</Text>
              </div>
              <Select
                size="large"
                value={!state.enabled ? 'global' : state.mode}
                onChange={(val) => {
                  if (val === 'global') {
                    updateState({ enabled: false, mode: 'custom' });
                  } else if (val === 'custom') {
                    updateState({ enabled: true, mode: 'custom' });
                  } else if (val === 'rules') {
                    updateState({ enabled: true, mode: 'rules' });
                  }
                }}
                style={{ width: '100%' }}
              >
                <Option value="global">Global</Option>
                <Option value="custom">Acceso personalizado</Option>
                {flow !== 'B' && <Option value="rules">Limitar con reglas de acceso</Option>}
              </Select>
            </Col>
            {state.enabled && state.mode === 'rules' && (flow === 'C' || flow === 'A') && (
              <Col span={12}>
                <div style={{ marginBottom: 8 }}>
                  <Text type="secondary" style={{ fontSize: 14 }}>Aplicar reglas de límite de acceso</Text>
                </div>
                <Select
                  placeholder={
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <ExclamationCircleOutlined style={{ color: '#faad14' }} />
                      <span>Seleccionar regla...</span>
                    </div>
                  }
                  style={{ width: '100%' }}
                  size="large"
                  value={state.selectedRuleIds[0]}
                  onChange={val => updateState({ selectedRuleIds: val ? [val] : [] })}
                  allowClear
                  optionLabelProp="label"
                >
                  {INITIAL_DATA.scopes.filter(s => s.strategy === 'inclusion').map(scope => (
                    <Option 
                      key={scope.id} 
                      value={scope.id}
                      label={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <ExclamationCircleOutlined style={{ color: '#faad14' }} />
                          <span>{scope.name}</span>
                        </div>
                      }
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', padding: '4px 0' }}>
                        <Text strong>{scope.name}</Text>
                        <Text type="secondary" style={{ fontSize: 12 }}>{scope.description}</Text>
                      </div>
                    </Option>
                  ))}
                </Select>
              </Col>
            )}
          </Row>
       </div>
       )}

       {/* Flow B: Show based on mode - rules or custom */}
       {flow === 'B' && state.enabled && shouldShowMainControl && (
           <div style={{ marginTop: 24 }}>
               {renderCustomLimitFlow()}
           </div>
       )}
       
       {/* Flow C: Show custom limit flow or rule details table */}
       {flow === 'C' && state.enabled && shouldShowMainControl && (
           <div style={{ marginTop: 24 }}>
               {state.mode === 'rules' ? renderRuleDetailsTable() : renderCustomLimitFlow()}
           </div>
       )}

       {/* Flow A: Show based on enabled state */}
       {flow === 'A' && state.enabled && shouldShowMainControl && (
           <>
             {state.mode === 'rules' ? (
                 <div style={{ marginTop: !shouldShowMainControl ? 0 : 24 }}>
                      {renderRuleDetailsTable()}
                 </div>
             ) : (
                 renderCustomLimitFlow()
             )}

             {/* 6. Guardar como regla de acceso - Only show in custom mode */}
             {state.mode === 'custom' && (
             <div style={{ marginTop: 16 }}>
                {/* Checkbox moved inside renderCustomLimitFlow to be before restrictions */}
             </div>
             )}
           </>
       )}
      
       {/* 7. New Restrictions Section - Now separated from Limit Access flow - Hidden in Flow B */}
       {flow === 'A' && shouldShowRestrictions && !shouldShowMainControl && (
        <div style={{ marginTop: shouldShowMainControl ? 32 : 0, borderTop: shouldShowMainControl ? '1px solid #f0f0f0' : 'none', paddingTop: shouldShowMainControl ? 24 : 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                     <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <StopOutlined style={{ color: '#faad14', fontSize: '16px' }} />
                        <Text strong style={{ fontSize: 16 }}>Aplicar restricción</Text>
                     </div>
                     <div style={{ marginTop: 4 }}>
                         <Text type="secondary" style={{ fontSize: 13 }}>
                             Al agregar una restricción el usuario dejará de tener acceso a el o los registros especificados.
                         </Text>
                     </div>
                </div>
            </div>

            {state.customRestrictions.length > 0 && (
            <div style={{ background: '#fff', border: '1px solid #d9d9d9', borderRadius: 8 }}>
                <div style={{ padding: '16px 16px 12px 16px' }}>
                    <Row gutter={[16, 16]}>
                        <Col span={8}>
                            <Text type="secondary" style={{ fontSize: 12 }}>Módulo al que aplica el límite</Text>
                        </Col>
                        <Col span={7}>
                            <Text type="secondary" style={{ fontSize: 12 }}>Limitar por etiquetas</Text>
                        </Col>
                        <Col span={7}>
                            <Text type="secondary" style={{ fontSize: 12 }}>Limitar a registros específicos</Text>
                        </Col>
                        <Col span={2}></Col>
                    </Row>
                </div>
                
                {state.customRestrictions.map((restriction, index) => {
                    const restrictionModuleDef = MODULES.find(m => m.key === restriction.moduleKey);
                    const moduleLabel = restrictionModuleDef ? restrictionModuleDef.label : 'registros';
                    const suffix = moduleLabel.endsWith('as') || moduleLabel.endsWith('a') ? 'específicas' : 'específicos';

                    return (
                        <React.Fragment key={restriction.id}>
                            <Divider style={{ margin: 0 }} />
                            <div style={{ padding: 16 }}>
                                <Row gutter={[16, 16]} align="middle">
                                    <Col span={8}>
                                        <Select
                                            size="large"
                                            placeholder="Seleccionar módulo"
                                            style={{ width: '100%' }}
                                            value={restriction.moduleKey}
                                            onChange={val => handleUpdateRestriction(restriction.id, { moduleKey: val })}
                                        >
                                            {MODULES.map(m => (
                                                <Option key={m.key} value={m.key}>{m.label}</Option>
                                            ))}
                                        </Select>
                                    </Col>
                                    <Col span={7}>
                                        <TagSelector
                                            value={restriction.tags}
                                            onChange={val => handleUpdateRestriction(restriction.id, { tags: val })}
                                            options={INITIAL_DATA.tags}
                                            placeholder={`Etiquetas de ${moduleLabel.toLowerCase()}`}
                                        />
                                    </Col>
                                    <Col span={7}>
                                        <Select
                                            size="large"
                                            mode="multiple"
                                            placeholder={`${moduleLabel} ${suffix}`}
                                            style={{ width: '100%', minHeight: 40 }}
                                            value={restriction.records}
                                            onChange={val => handleUpdateRestriction(restriction.id, { records: val })}
                                            options={MOCK_RECORDS.map(r => ({ label: r.title, value: r.key }))}
                                            maxTagCount="responsive"
                                            maxTagTextLength={20}
                                        />
                                    </Col>
                                    <Col span={2} style={{ textAlign: 'right' }}>
                                        <Button 
                                            type="text" 
                                            icon={<CloseOutlined style={{ color: '#ff4d4f' }} />} 
                                            onClick={() => handleRemoveRestriction(restriction.id)}
                                        />
                                    </Col>
                                </Row>
                            </div>
                        </React.Fragment>
                    );
                })}
            </div>
            )}
                
            <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: 12 }}>
                <Button 
                    onClick={handleAddRestriction}
                    icon={<PlusOutlined />}
                    style={{ 
                        borderRadius: 6,
                        borderColor: '#1867FF',
                        color: '#1867FF',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        height: 32,
                        padding: '0 12px'
                    }}
                >
                    Agregar restricción
                </Button>
            </div>
        </div>
       )}

      <Modal
        title="Seleccionar registros"
        open={modalVisible}
        onOk={() => {
            if (currentModuleId) {
              handleUpdateModuleConfig(currentModuleId, { records: targetKeys });
            }
            setModalVisible(false);
        }}
        onCancel={handleModalCancel}
        width={800}
        okText="Continuar"
        cancelText="Cancelar"
      >
        <Typography.Paragraph type="secondary">
          Selecciona los registros que deseas incluir en esta regla de acceso. Puedes elegir todos o solo algunos del total disponible.
        </Typography.Paragraph>
        <Transfer
          dataSource={MOCK_RECORDS}
          titles={['Disponibles', 'Seleccionados']}
          targetKeys={targetKeys}
          selectedKeys={selectedKeys}
          onChange={handleTransferChange}
          onSelectChange={handleTransferSelectChange}
          render={item => item.title}
          listStyle={{
            width: '100%',
            height: 300,
          }}
          showSearch
          filterOption={(inputValue, item) =>
            item.title.indexOf(inputValue) > -1
          }
          locale={{
              itemUnit: 'registro',
              itemsUnit: 'registros',
              searchPlaceholder: 'Buscar...',
              notFoundContent: 'Sin resultados'
          }}
        />
        <div style={{ marginTop: 16 }}>
            <Text>Registros seleccionados: {targetKeys.length}</Text>
        </div>
      </Modal>

    </div>
  );
};
