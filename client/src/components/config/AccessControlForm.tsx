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
import { useScopesStore } from '../../lib/scopesStore';
import { useCustomModulesStore } from '../../lib/customModulesStore';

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
  onCreateNewRule?: () => void;
  hideCreateNewRule?: boolean;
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

// Commands data by parser and type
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

const PARSER_OPTIONS = [
  { value: 'ruptela', label: 'Ruptela' },
  { value: 'teltonika', label: 'Teltonika' },
  { value: 'suntech', label: 'Suntech' },
];

const COMMAND_TYPE_OPTIONS = [
  { value: 'system', label: 'Comandos de Sistema' },
  { value: 'custom', label: 'Mis Comandos' },
];

const getTagColor = (tag: string): { bg: string; text: string; border: string } => {
  const colors = [
    { bg: '#e6f4ff', text: '#0958d9', border: '#91caff' },
    { bg: '#e6fffb', text: '#08979c', border: '#87e8de' },
    { bg: '#fffbe6', text: '#d48806', border: '#ffe58f' },
    { bg: '#f6ffed', text: '#389e0d', border: '#b7eb8f' },
    { bg: '#fff0f6', text: '#c41d7f', border: '#ffadd2' },
    { bg: '#fff7e6', text: '#d46b08', border: '#ffd591' },
    { bg: '#f9f0ff', text: '#722ed1', border: '#d3adf7' },
    { bg: '#fff1f0', text: '#cf1322', border: '#ffa39e' },
    { bg: '#fff2e8', text: '#d4380d', border: '#ffbb96' },
    { bg: '#f0f5ff', text: '#1d39c4', border: '#adc6ff' },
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
                        style={{ 
                            margin: 0, 
                            backgroundColor: color.bg, 
                            color: color.text, 
                            borderColor: color.border 
                        }}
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
                borderRadius: 8, 
                padding: '4px 12px', 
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
  profileId = 'sys-operator',
  onCreateNewRule,
  hideCreateNewRule = false
}) => {
  const { flow } = useABTest();
  const { scopes: accessRules } = useScopesStore();
  const { modules: customModules, fetchModules: fetchCustomModules } = useCustomModulesStore();

  useEffect(() => {
    fetchCustomModules();
  }, [fetchCustomModules]);

  const activeCustomModules = customModules.filter(m => m.active);
  const allModules = [
    ...MODULES,
    ...activeCustomModules.map(m => ({ key: `custom_${m.id}`, label: m.moduleName })),
  ];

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
  const [commandParser, setCommandParser] = useState<string>('ruptela');
  const [commandType, setCommandType] = useState<string>('custom');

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
    // In Flow B/C with a rule selected, use the rule's restrictionsByModule config
    if (isRuleSelected && selectedRule) {
      // Check restrictionsByModule first (preferred), then fall back to modules array
      const restrictionsByModule = (selectedRule as any).restrictionsByModule;
      if (restrictionsByModule && restrictionsByModule[moduleKey]) {
        const moduleRestriction = restrictionsByModule[moduleKey];
        return {
          id: moduleKey,
          moduleKey,
          tags: moduleRestriction.tags || [],
          records: moduleRestriction.records || [],
          accessType: moduleRestriction.accessType || 'show_selected' as ModuleAccessType
        };
      }
      
      // Fall back to modules array if restrictionsByModule not available
      const ruleModuleConfig = selectedRule.modules?.find((m: any) => m.moduleKey === moduleKey);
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
      <Divider style={{ margin: '8px 0' }} />

      {/* Nombre y descripción de la regla - hide when hideCreateNewRule is true */}
      {!hideCreateNewRule && (
        <div>
          <Row gutter={16}>
            <Col span={12}>
              <div style={{ marginBottom: 8 }}>
                <Text style={{ fontSize: 14 }}>Nombre de la regla</Text>
              </div>
              <Input 
                placeholder="Ej: Zona Norte" 
                value={state.newRuleName}
                onChange={e => updateState({ newRuleName: e.target.value })}
                size="large"
              />
            </Col>
            <Col span={12}>
              <div style={{ marginBottom: 8 }}>
                <Text style={{ fontSize: 14 }}>Descripción <Text type="secondary" style={{ fontSize: 12 }}>(Recomendado)</Text></Text>
              </div>
              <Input 
                placeholder="Describe el propósito de esta regla de acceso..." 
                value={state.newRuleDescription}
                onChange={e => updateState({ newRuleDescription: e.target.value })}
                size="large"
              />
            </Col>
          </Row>
        </div>
      )}

      {/* 4.2 Límite por módulo */}
      <div>
                
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ background: '#fff', border: '1px solid #d9d9d9', borderRadius: 8 }}>
                <div style={{ padding: '16px 16px 12px 16px' }}>
                    <Row gutter={[16, 16]}>
                        <Col span={4}>
                            <Text type="secondary" style={{ fontSize: 14, whiteSpace: 'nowrap' }}>Módulo</Text>
                        </Col>
                        <Col span={6}>
                            <Text type="secondary" style={{ fontSize: 14, whiteSpace: 'nowrap' }}>Acceso</Text>
                        </Col>
                        <Col span={7}>
                            <Text type="secondary" style={{ fontSize: 14, whiteSpace: 'nowrap' }}>Limitar por etiquetas</Text>
                        </Col>
                        <Col span={7}>
                            <Text type="secondary" style={{ fontSize: 14, whiteSpace: 'nowrap' }}>Limitar a registros específicos</Text>
                        </Col>
                    </Row>
                </div>
                <Divider style={{ margin: 0 }} />
                
                {allModules.map((moduleDef, index) => {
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
                                    <Col span={4}>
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
                                    
                                    <Col span={6}>
                                        {(flow === 'B' || flow === 'C') ? (
                                            !isModuleAllowed ? (
                                                <Tooltip title="Tu perfil no tiene permiso de ver este módulo.">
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
                                                        No disponible con el perfil seleccionado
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

                                    <Col span={7}>
                                        {isModuleAllowed ? (
                                            <TagSelector
                                                value={modConfig.tags}
                                                onChange={(val) => handleUpdateModuleConfig(moduleDef.key, { tags: val })}
                                                options={INITIAL_DATA.tags}
                                                disabled={!isInputsEnabled}
                                                placeholder={`Etiquetas de ${moduleDef.label.toLowerCase()}`}
                                            />
                                        ) : null}
                                    </Col>
                                    
                                    <Col span={7}>
                                        {isModuleAllowed ? (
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
                                        ) : null}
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
  );

  const renderRuleDetailsTable = () => {
    // Only show if at least one rule (inclusion or exclusion) is selected
    if (state.selectedRuleIds.length === 0 && state.selectedRestrictionRuleIds.length === 0) {
        return null;
    }

    const selectedLimitRuleId = state.selectedRuleIds[0];
    // First try to find in accessRules (store), then fall back to INITIAL_DATA
    const selectedLimitScope = accessRules.find(s => s.id === selectedLimitRuleId) || INITIAL_DATA.scopes.find(s => s.id === selectedLimitRuleId);
    
    // For Flow B and C, show expanded table with module, access, tags and records columns
    if (flow === 'B' || flow === 'C') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ padding: '12px 16px', background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                <Row gutter={[8, 8]}>
                    <Col span={4}>
                        <Text type="secondary" style={{ fontSize: 14 }}>Módulo</Text>
                    </Col>
                    <Col span={6}>
                        <Text type="secondary" style={{ fontSize: 14 }}>Acceso</Text>
                    </Col>
                    <Col span={7}>
                        <Text type="secondary" style={{ fontSize: 14 }}>Etiquetas seleccionadas</Text>
                    </Col>
                    <Col span={7}>
                        <Text type="secondary" style={{ fontSize: 14 }}>Registros seleccionados</Text>
                    </Col>
                </Row>
            </div>
            
            {/* Body */}
            <div style={{ background: '#fff' }}>
                {allModules.map((moduleDef, index) => {
                    // Check profile access based on actual profile permissions
                    const profileAccess = PROFILE_MODULE_ACCESS[profileId] || PROFILE_MODULE_ACCESS['sys-operator'];
                    const isAllowed = profileAccess[moduleDef.key] !== false;
                    
                    // Determine visibility access text
                    let visibilityText = getModuleAccessText(moduleDef.key, 0, 0);
                    let tagsValue: string[] = [];
                    let recordsValue: string[] = [];
                    
                    if (selectedLimitScope) {
                        // Check restrictionsByModule first, then fall back to modules
                        const restrictionsByModule = (selectedLimitScope as any).restrictionsByModule;
                        if (restrictionsByModule && restrictionsByModule[moduleDef.key]) {
                            const moduleRestriction = restrictionsByModule[moduleDef.key];
                            if (moduleRestriction.tags?.length > 0) {
                                tagsValue = moduleRestriction.tags;
                            }
                            if (moduleRestriction.records?.length > 0) {
                                recordsValue = moduleRestriction.records;
                            }
                        } else {
                            // @ts-ignore
                            const moduleConfig = selectedLimitScope.modules?.find((m: any) => m.moduleKey === moduleDef.key);
                            if (moduleConfig?.tags?.length > 0) {
                                tagsValue = moduleConfig.tags;
                            }
                            if (moduleConfig?.records?.length > 0) {
                                recordsValue = moduleConfig.records;
                            }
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
                                    <Col span={6}>
                                        {!isAllowed ? (
                                            <Tooltip title="Tu perfil no tiene permiso de ver este módulo.">
                                                <Tag color="error" style={{ margin: 0 }}>
                                                    No disponible con el perfil seleccionado
                                                </Tag>
                                            </Tooltip>
                                        ) : (tagsValue.length > 0 || recordsValue.length > 0) ? (
                                            <Tag color="orange" style={{ margin: 0 }}>
                                                Solo mostrar seleccionados
                                            </Tag>
                                        ) : (
                                            <Tag color="blue" style={{ margin: 0 }}>
                                                Todos
                                            </Tag>
                                        )}
                                    </Col>
                                    <Col span={7}>
                                        {isAllowed ? (
                                            tagsValue.length > 0 ? (
                                                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                                                    {tagsValue.slice(0, 2).map(tag => (
                                                        <Tag key={tag} style={{ margin: 0 }}>{tag}</Tag>
                                                    ))}
                                                    {tagsValue.length > 2 && (
                                                        <Tag style={{ margin: 0 }}>+{tagsValue.length - 2}</Tag>
                                                    )}
                                                </div>
                                            ) : (
                                                <Text type="secondary">-</Text>
                                            )
                                        ) : (
                                            <Text type="secondary">-</Text>
                                        )}
                                    </Col>
                                    <Col span={7}>
                                        {isAllowed ? (
                                            recordsValue.length > 0 ? (
                                                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                                                    {recordsValue.slice(0, 2).map(record => (
                                                        <Tag key={record} style={{ margin: 0 }}>{record}</Tag>
                                                    ))}
                                                    {recordsValue.length > 2 && (
                                                        <Tag style={{ margin: 0 }}>+{recordsValue.length - 2}</Tag>
                                                    )}
                                                </div>
                                            ) : (
                                                <Text type="secondary">-</Text>
                                            )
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
      );
    }
    
    return (
       <div style={{ marginTop: 24, border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
           {/* Header */}
           <div style={{ padding: '12px 16px', background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
               <Row gutter={[16, 16]}>
                   <Col span={12}>
                       <Text type="secondary" style={{ fontSize: 14 }}>Módulo</Text>
                   </Col>
                   <Col span={12}>
                       <Text type="secondary" style={{ fontSize: 14 }}>Acceso</Text>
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
              <Select
                size="large"
                value={!state.enabled ? 'global' : (state.mode === 'rules' && state.selectedRuleIds.length > 0 ? `rule-${state.selectedRuleIds[0]}` : (hideCreateNewRule ? 'global' : state.mode))}
                onChange={(val) => {
                  if (val === 'global') {
                    updateState({ enabled: false, mode: 'custom', selectedRuleIds: [], modules: [{ id: '1', moduleKey: null, tags: [], records: [] }] });
                  } else if (val === 'custom') {
                    updateState({ enabled: true, mode: 'custom', selectedRuleIds: [] });
                  } else if (val.startsWith('rule-')) {
                    const ruleId = val.replace('rule-', '');
                    updateState({ enabled: true, mode: 'rules', selectedRuleIds: [ruleId] });
                  }
                }}
                style={{ width: '100%' }}
                labelRender={({ value }) => {
                  if (value === 'custom' && !hideCreateNewRule) {
                    return (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1867FF' }}>
                        <PlusOutlined />
                        <span>Nueva regla de acceso</span>
                      </div>
                    );
                  }
                  if (typeof value === 'string' && value.startsWith('rule-')) {
                    const ruleId = value.replace('rule-', '');
                    // Try to find by ID first, then by matching name via INITIAL_DATA
                    let rule = accessRules.find(r => r.id === ruleId);
                    if (!rule) {
                      // Look up the original rule name from INITIAL_DATA and find matching scope
                      const originalRule = INITIAL_DATA.scopes.find(s => s.id === ruleId);
                      if (originalRule) {
                        rule = accessRules.find(r => r.name === originalRule.name);
                      }
                    }
                    return rule?.name || 'Seleccionar regla';
                  }
                  return 'Global';
                }}
                dropdownRender={(menu) => (
                  <div style={{ display: 'flex', flexDirection: 'column', maxHeight: 300 }}>
                    <div style={{ flex: 1, overflow: 'auto' }}>
                      {menu}
                    </div>
                    {!hideCreateNewRule && (
                      <>
                        <Divider style={{ margin: 0 }} />
                        <div 
                          style={{ 
                            padding: '8px 12px', 
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                            color: '#1867FF',
                            background: '#fff',
                            position: 'sticky',
                            bottom: 0
                          }}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (onCreateNewRule) {
                              onCreateNewRule();
                            } else {
                              updateState({ enabled: true, mode: 'custom', selectedRuleIds: [] });
                            }
                          }}
                        >
                          <PlusOutlined />
                          <span>Nueva regla de acceso</span>
                        </div>
                      </>
                    )}
                  </div>
                )}
              >
                <Select.OptGroup label={<Text type="secondary" style={{ fontSize: 12 }}>Acceso completo</Text>}>
                  <Option value="global">
                    <div style={{ display: 'flex', flexDirection: 'column', padding: '4px 0' }}>
                      <span style={{ fontWeight: 500 }}>Global</span>
                      <span style={{ fontSize: 12, color: '#8c8c8c' }}>El usuario puede ver todos los registros sin restricciones</span>
                    </div>
                  </Option>
                </Select.OptGroup>
                {accessRules.filter(r => r.status === 'active').length > 0 && (
                  <Select.OptGroup label={<Text type="secondary" style={{ fontSize: 12 }}>Reglas de acceso</Text>}>
                    {accessRules.filter(r => r.status === 'active').map(rule => (
                      <Option key={rule.id} value={`rule-${rule.id}`}>
                        <div style={{ display: 'flex', flexDirection: 'column', padding: '4px 0' }}>
                          <span style={{ fontWeight: 500 }}>{rule.name}</span>
                          <span style={{ fontSize: 12, color: '#8c8c8c' }}>{rule.description}</span>
                        </div>
                      </Option>
                    ))}
                  </Select.OptGroup>
                )}
              </Select>
              {state.enabled && state.mode === 'custom' && !hideCreateNewRule && (
                <Text type="secondary" style={{ fontSize: 12, marginTop: 8, display: 'block' }}>
                  Esta regla se guardará en tu listado al enviar la invitación al nuevo usuario
                </Text>
              )}
            </Col>
                      </Row>
       </div>
       )}

       {/* Flow B: Show based on mode - rules or custom */}
       {flow === 'B' && state.enabled && shouldShowMainControl && (
           <div style={{ marginTop: 24 }}>
               {state.mode === 'rules' ? renderRuleDetailsTable() : renderCustomLimitFlow()}
           </div>
       )}
       
       {/* Flow C: Show custom limit flow or rule details table */}
       {flow === 'C' && state.enabled && shouldShowMainControl && (
           <div style={{ marginTop: 24 }}>
               {state.mode === 'rules' ? renderRuleDetailsTable() : (!hideCreateNewRule ? renderCustomLimitFlow() : null)}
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
                            <Text type="secondary" style={{ fontSize: 14 }}>Módulo al que aplica el límite</Text>
                        </Col>
                        <Col span={7}>
                            <Text type="secondary" style={{ fontSize: 14 }}>Limitar por etiquetas</Text>
                        </Col>
                        <Col span={7}>
                            <Text type="secondary" style={{ fontSize: 14 }}>Limitar a registros específicos</Text>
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
        title={currentModuleId === 'commands' ? 'Seleccionar comandos' : 'Seleccionar registros'}
        open={modalVisible}
        onOk={() => {
            if (currentModuleId) {
              handleUpdateModuleConfig(currentModuleId, { records: targetKeys });
            }
            setModalVisible(false);
        }}
        onCancel={handleModalCancel}
        width={800}
        okText="Guardar"
        cancelText="Cancelar"
      >
        {currentModuleId === 'commands' ? (
          <>
            <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
              <div style={{ flex: 1 }}>
                <Text style={{ display: 'block', marginBottom: 8, fontSize: 13 }}>Parser</Text>
                <Select
                  value={commandParser}
                  onChange={setCommandParser}
                  options={PARSER_OPTIONS}
                  style={{ width: '100%' }}
                  size="large"
                />
              </div>
              <div style={{ flex: 1 }}>
                <Text style={{ display: 'block', marginBottom: 8, fontSize: 13 }}>Tipo de comando</Text>
                <Select
                  value={commandType}
                  onChange={setCommandType}
                  options={COMMAND_TYPE_OPTIONS}
                  style={{ width: '100%' }}
                  size="large"
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 24 }}>
              <div style={{ flex: 1 }}>
                <Text strong style={{ display: 'block', marginBottom: 12 }}>Disponible</Text>
                <div style={{ border: '1px solid #d9d9d9', borderRadius: 8, height: 300, overflow: 'auto' }}>
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', background: '#fafafa' }}>
                    <Text strong style={{ fontSize: 13 }}>Nombre</Text>
                  </div>
                  {(COMMANDS_BY_PARSER[commandParser]?.[commandType] || [])
                    .filter(cmd => !targetKeys.includes(cmd.key))
                    .map(cmd => (
                      <div 
                        key={cmd.key} 
                        onClick={() => setTargetKeys([...targetKeys, cmd.key])}
                        style={{ 
                          padding: '10px 16px', 
                          borderBottom: '1px solid #f0f0f0', 
                          cursor: 'pointer',
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <Text style={{ color: '#1867FF' }}>{cmd.title}</Text>
                      </div>
                    ))}
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <Text strong style={{ display: 'block', marginBottom: 12 }}>Seleccionado</Text>
                <div style={{ border: '1px solid #d9d9d9', borderRadius: 8, minHeight: 300, padding: 12 }}>
                  {PARSER_OPTIONS.map(parser => {
                    const parserCommands = Object.entries(COMMANDS_BY_PARSER[parser.value] || {}).flatMap(([type, cmds]) => 
                      cmds.filter(cmd => targetKeys.includes(cmd.key)).map(cmd => ({ ...cmd, type }))
                    );
                    if (parserCommands.length === 0) return null;
                    return (
                      <div key={parser.value} style={{ marginBottom: 12 }}>
                        <div 
                          style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center',
                            padding: '8px 12px',
                            background: '#fafafa',
                            borderRadius: 6,
                            marginBottom: 8
                          }}
                        >
                          <Text strong style={{ fontSize: 13 }}>{parser.label} · {parserCommands.length}</Text>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingLeft: 8 }}>
                          {parserCommands.map(cmd => (
                            <Tag 
                              key={cmd.key} 
                              closable 
                              onClose={() => setTargetKeys(targetKeys.filter(k => k !== cmd.key))}
                              style={{ margin: 0 }}
                            >
                              {cmd.title}
                            </Tag>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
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
          </>
        )}
      </Modal>

    </div>
  );
};
