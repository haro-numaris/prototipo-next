import React, { useState, useEffect, useCallback } from 'react';
import { Badge, Typography, Spin, Button, Empty, Table, Tag, Dropdown, message, Modal } from 'antd';
import { ArrowLeftOutlined, PlusOutlined, MoreOutlined, EyeOutlined, CopyOutlined, DeleteOutlined, EditOutlined, ExclamationCircleOutlined, SettingOutlined } from '@ant-design/icons';
import '../../styles/moduleTable.css';
import { useNavigate, useParams } from 'react-router-dom';
import { SectionDefinition, FieldDefinition, FieldType, RelatedListDefinition } from '../../lib/customModulesStore';
import TemplateBuilder from './TemplateBuilder';
import { ColumnCustomizer, ColumnConfig } from '../../components/common/ColumnCustomizer';
import { TableConfigIcon } from '../../components/common/CustomIcons';

const { Title, Text } = Typography;

interface SystemTemplate {
  id: string;
  moduleId: string;
  name: string;
  isActive: boolean;
  sections: SectionDefinition[];
  relatedLists: RelatedListDefinition[];
  unusedFields?: FieldDefinition[];
  createdBy: string;
  createdAt: string;
}

const SYS_TEMPLATES_KEY = 'sysModuleTemplates';

function getSystemTemplates(moduleId: string): SystemTemplate[] {
  try {
    const all = JSON.parse(localStorage.getItem(SYS_TEMPLATES_KEY) || '[]') as SystemTemplate[];
    return all.filter(t => t.moduleId === moduleId);
  } catch { return []; }
}

function saveSystemTemplate(template: SystemTemplate) {
  try {
    const all = JSON.parse(localStorage.getItem(SYS_TEMPLATES_KEY) || '[]') as SystemTemplate[];
    const idx = all.findIndex(t => t.id === template.id);
    if (idx >= 0) all[idx] = template;
    else all.push(template);
    localStorage.setItem(SYS_TEMPLATES_KEY, JSON.stringify(all));
  } catch {}
}

function deleteSystemTemplate(templateId: string) {
  try {
    const all = JSON.parse(localStorage.getItem(SYS_TEMPLATES_KEY) || '[]') as SystemTemplate[];
    localStorage.setItem(SYS_TEMPLATES_KEY, JSON.stringify(all.filter(t => t.id !== templateId)));
  } catch {}
}

const sectionCardStyle: React.CSSProperties = {
  border: '1px solid #E4E7EC',
  borderRadius: 16,
  overflow: 'hidden',
  marginBottom: 16,
};

interface SystemModuleConfig {
  id: string;
  moduleName: string;
  recordName: string;
  description: string;
  icon: string;
  apiEndpoint: string;
}

interface SystemField {
  key: string;
  label: string;
  type: string;
  isActive: boolean;
  usedInForms: boolean;
  options?: string[];
}

const FIELD_TYPE_LABELS: Record<string, string> = {
  text: 'Texto', textarea: 'Área de texto', number: 'Número', date: 'Fecha', datetime: 'Fecha y hora',
  checkbox: 'Casilla', select: 'Selección', radio: 'Radio', multiselect: 'Multiselección',
  email: 'Email', phone: 'Teléfono', url: 'URL', currency: 'Moneda', measure: 'Medida',
  distance: 'Distancia', percentage: 'Porcentaje', tags: 'Etiquetas',
  icon_picker: 'Icono', related_module: 'Relación',
};

const SYSTEM_MODULES: Record<string, SystemModuleConfig> = {
  sys_units: {
    id: 'sys_units',
    moduleName: 'Unidades',
    recordName: 'Unidad',
    description: 'Gestión de unidades de la flota, incluyendo vehículos y equipos.',
    icon: '🚛',
    apiEndpoint: '/api/units',
  },
  sys_devices: {
    id: 'sys_devices',
    moduleName: 'Dispositivos',
    recordName: 'Dispositivo',
    description: 'Gestión de dispositivos GPS y sensores asociados a las unidades.',
    icon: '📡',
    apiEndpoint: '/api/devices',
  },
  sys_zones: {
    id: 'sys_zones',
    moduleName: 'Zonas',
    recordName: 'Zona',
    description: 'Definición de zonas geográficas para monitoreo y alertas.',
    icon: '📍',
    apiEndpoint: '/api/zones',
  },
};

const SYSTEM_MODULE_FIELDS: Record<string, SystemField[]> = {
  sys_units: [
    { key: 'name', label: 'Nombre', type: 'text', isActive: true, usedInForms: true },
    { key: 'icon', label: 'Icono', type: 'icon_picker', isActive: true, usedInForms: true, options: ['truck', 'car', 'clipboard', 'package', 'route', 'fuel', 'gauge', 'wrench', 'circle-dot'] },
    { key: 'description', label: 'Descripción', type: 'textarea', isActive: true, usedInForms: true },
    { key: 'plates', label: 'Placas', type: 'text', isActive: true, usedInForms: true },
    { key: 'vin', label: 'VIN', type: 'text', isActive: true, usedInForms: true },
  ],
  sys_devices: [
    { key: 'manufacturer', label: 'Fabricante', type: 'select', isActive: true, usedInForms: true, options: ['Queclink', 'Teltonika', 'CalAmp', 'Ruptela', 'Concox', 'Meitrack', 'Suntech', 'Coban', 'Xirgo', 'Otro'] },
    { key: 'model', label: 'Modelo', type: 'select', isActive: true, usedInForms: true, options: ['GV300', 'GV500', 'GV55', 'GL300', 'FMB920', 'FMB120', 'FMB140', 'FMC130', 'LMU-2630', 'Otro'] },
    { key: 'parser', label: 'Parser', type: 'select', isActive: true, usedInForms: true, options: ['Queclink', 'Teltonika', 'CalAmp', 'Ruptela', 'Concox', 'Meitrack', 'Suntech', 'Coban', 'Xirgo', 'Otro'] },
    { key: 'identifier', label: 'Identificador', type: 'text', isActive: true, usedInForms: true },
    { key: 'description', label: 'Descripción', type: 'textarea', isActive: true, usedInForms: true },
    { key: 'phone', label: 'Teléfono', type: 'phone', isActive: true, usedInForms: true },
    { key: 'password', label: 'Contraseña', type: 'text', isActive: true, usedInForms: true },
  ],
  sys_zones: [
    { key: 'name', label: 'Nombre', type: 'text', isActive: true, usedInForms: true },
    { key: 'icon', label: 'Icono', type: 'icon_picker', isActive: true, usedInForms: true, options: ['map-pin', 'building', 'package', 'shield', 'alert-triangle', 'circle-dot', 'tag', 'settings'] },
    { key: 'description', label: 'Descripción', type: 'textarea', isActive: true, usedInForms: true },
  ],
};

const SystemModuleDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [recordCount, setRecordCount] = useState(0);
  const [customTemplates, setCustomTemplates] = useState<SystemTemplate[]>([]);

  const refreshTemplates = useCallback(() => {
    if (id) setCustomTemplates(getSystemTemplates(id));
  }, [id]);
  const [templateColConfig, setTemplateColConfig] = useState<ColumnConfig[]>([
    { key: 'name', title: 'Nombre', visible: true },
    { key: 'status', title: 'Estado', visible: true },
    { key: 'records', title: 'Registros', visible: true },
    { key: 'createdBy', title: 'Creado por', visible: true },
  ]);
  const [templateColOpen, setTemplateColOpen] = useState(false);
  const [sysFieldsTab, setSysFieldsTab] = useState<'in_use' | 'unused'>('in_use');
  const [showKeyColumn, setShowKeyColumn] = useState(false);
  const [fieldColConfig, setFieldColConfig] = useState<ColumnConfig[]>(() => {
    try {
      const saved = localStorage.getItem('sysModuleFieldCols');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      { key: 'label', title: 'Nombre del campo', visible: true },
      { key: 'type', title: 'Tipo', visible: true },
      { key: 'status', title: 'Estado', visible: true },
      { key: 'templates', title: 'Formularios', visible: true },
      { key: 'identificationKey', title: 'Identificador interno (integraciones)', visible: false },
    ];
  });
  const [fieldColOpen, setFieldColOpen] = useState(false);

  const handleFieldColApply = (cols: ColumnConfig[]) => {
    setFieldColConfig(cols);
    try { localStorage.setItem('sysModuleFieldCols', JSON.stringify(cols)); } catch {}
  };

  const copyIdentifier = async (key: string) => {
    if (!key) return;
    try {
      await navigator.clipboard.writeText(key);
      message.success('Identificador copiado.');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = key;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      message.success('Identificador copiado.');
    }
  };

  const config = id ? SYSTEM_MODULES[id] : null;
  const systemFields = id ? SYSTEM_MODULE_FIELDS[id] || [] : [];

  useEffect(() => {
    if (!config || !id) return;
    setLoading(true);
    refreshTemplates();
    Promise.all([
      fetch(config.apiEndpoint, { credentials: 'include' }),
      fetch('/api/custom-modules/stats', { credentials: 'include' }).then(r => r.json()).then(stats => {
        if (stats[id]) setRecordCount(stats[id].records || 0);
      }).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [config?.apiEndpoint, id, refreshTemplates]);

  const handleDeleteTemplate = (templateId: string, templateName: string) => {
    Modal.confirm({
      title: 'Eliminar formulario',
      icon: <ExclamationCircleOutlined />,
      content: `¿Estás seguro de que quieres eliminar el formulario "${templateName}"?`,
      okText: 'Eliminar',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: () => {
        deleteSystemTemplate(templateId);
        refreshTemplates();
        message.success('Formulario eliminado');
      },
    });
  };

  const handleToggleActive = (templateId: string) => {
    const all = JSON.parse(localStorage.getItem(SYS_TEMPLATES_KEY) || '[]') as SystemTemplate[];
    const tpl = all.find(t => t.id === templateId);
    if (tpl) {
      tpl.isActive = !tpl.isActive;
      localStorage.setItem(SYS_TEMPLATES_KEY, JSON.stringify(all));
      refreshTemplates();
      message.success(tpl.isActive ? 'Formulario activado' : 'Formulario desactivado');
    }
  };

  const totalTemplateCount = 1 + customTemplates.length;
  const activeTemplateCount = 1 + customTemplates.filter(t => t.isActive).length;
  const canCreateTemplate = totalTemplateCount < 10;

  if (!config) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <Text>Módulo no encontrado</Text>
      </div>
    );
  }

  const allModuleFields = React.useMemo(() => {
    const baseFields = [...systemFields];
    const seenKeys = new Set(baseFields.map(f => f.key));

    const defaultSections: SectionDefinition[] = (() => {
      try {
        const saved = localStorage.getItem(`sysDefaultTemplate_${id}`);
        if (saved) return JSON.parse(saved);
      } catch {}
      return [];
    })();
    const defaultUnused: FieldDefinition[] = (() => {
      try {
        const saved = localStorage.getItem(`sysDefaultTemplateUF_${id}`);
        if (saved) return JSON.parse(saved);
      } catch {}
      return [];
    })();

    const allTemplateFields: { field: FieldDefinition; isUnused: boolean }[] = [];
    for (const s of defaultSections) {
      for (const f of s.fields) {
        if (!f.locked) allTemplateFields.push({ field: f, isUnused: false });
      }
    }
    for (const f of defaultUnused) {
      allTemplateFields.push({ field: f, isUnused: true });
    }
    for (const tpl of customTemplates) {
      for (const s of tpl.sections) {
        for (const f of s.fields) {
          if (!f.locked) allTemplateFields.push({ field: f, isUnused: false });
        }
      }
      for (const f of (tpl.unusedFields || [])) {
        allTemplateFields.push({ field: f, isUnused: true });
      }
    }

    const dynamicInUseKeys = new Set<string>();
    const dynamicUnusedFields: SystemField[] = [];
    for (const { field, isUnused } of allTemplateFields) {
      if (seenKeys.has(field.key)) continue;
      seenKeys.add(field.key);
      if (isUnused) {
        dynamicUnusedFields.push({ key: field.key, label: field.label, type: field.type, isActive: false, usedInForms: false });
      } else {
        dynamicInUseKeys.add(field.key);
        baseFields.push({ key: field.key, label: field.label, type: field.type, isActive: true, usedInForms: true });
      }
    }
    for (const uf of dynamicUnusedFields) {
      if (!dynamicInUseKeys.has(uf.key)) {
        baseFields.push(uf);
      }
    }

    return baseFields;
  }, [systemFields, customTemplates, id]);

  const uniqueFieldTypes = Array.from(new Set(allModuleFields.map(f => f.type)));

  const sysFieldsInUse = allModuleFields.filter(f => f.isActive);
  const sysFieldsUnused = allModuleFields.filter(f => !f.isActive);

  const sysFieldColumnsInUse = [
    {
      title: 'Nombre del campo',
      dataIndex: 'label',
      key: 'label',
      width: showKeyColumn ? '35%' : '45%',
      render: (label: string) => (
        <Text style={{ fontWeight: 500, color: '#1D2939' }}>{label}</Text>
      ),
    },
    ...(showKeyColumn ? [{
      title: 'Clave',
      dataIndex: 'key',
      key: 'fieldKey',
      width: '20%',
      render: (key: string) => (
        <Text style={{ fontSize: 12, fontFamily: 'monospace', color: '#667085' }}>{key}</Text>
      ),
    }] : []),
    {
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
      width: '25%',
      filters: uniqueFieldTypes.map(t => ({ text: FIELD_TYPE_LABELS[t] || t, value: t })),
      onFilter: (value: any, record: SystemField) => record.type === value,
      render: (type: string) => (
        <Tag style={{ borderRadius: 4, fontSize: 12, margin: 0 }}>{FIELD_TYPE_LABELS[type] || type}</Tag>
      ),
    },
    {
      title: 'Formularios',
      key: 'templates',
      width: showKeyColumn ? '20%' : '30%',
      render: () => (
        <Text style={{ color: '#1867FF' }}>1</Text>
      ),
    },
  ];

  const sysFieldColumnsUnused = [
    {
      title: 'Nombre del campo',
      dataIndex: 'label',
      key: 'label',
      width: '45%',
      render: (label: string) => (
        <Text style={{ fontWeight: 500, color: '#1D2939' }}>{label}</Text>
      ),
    },
    {
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
      width: '25%',
      filters: uniqueFieldTypes.map(t => ({ text: FIELD_TYPE_LABELS[t] || t, value: t })),
      onFilter: (value: any, record: SystemField) => record.type === value,
      render: (type: string) => (
        <Tag style={{ borderRadius: 4, fontSize: 12, margin: 0 }}>{FIELD_TYPE_LABELS[type] || type}</Tag>
      ),
    },
    {
      title: 'Formularios',
      key: 'templates',
      width: '20%',
      render: () => (
        <Text style={{ color: '#98A2B3' }}>0</Text>
      ),
    },
    {
      title: '',
      key: 'actions',
      width: 48,
      align: 'right' as const,
      render: (_: any, record: SystemField) => (
        <Dropdown
          menu={{
            items: [
              {
                key: 'delete',
                label: 'Eliminar',
                icon: <DeleteOutlined />,
                danger: true,
                onClick: () => message.info(`Campo "${record.label}" marcado para eliminación`),
              },
            ],
          }}
          trigger={['click']}
        >
          <div style={{ cursor: 'pointer', textAlign: 'right' }}>
            <MoreOutlined style={{ fontSize: 16 }} />
          </div>
        </Dropdown>
      ),
    },
  ];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{
        background: '#fff',
        padding: '16px 24px',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/usuarios/modulos-personalizados')}
            style={{ borderRadius: 8 }}
            data-testid="button-back"
          />
          <Title level={4} style={{ margin: 0, fontWeight: 600, fontSize: 18 }}>
            {config.moduleName}
          </Title>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24, background: '#fff' }}>
        <div id="section-info" style={sectionCardStyle}>
          <div style={{ padding: '20px 24px' }}>
            <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Información general</Text>
          </div>
          <div style={{ padding: '0 24px 24px' }}>
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
                <Spin data-testid="loading-spinner" />
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
                <div>
                  <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Nombre en plural</Text>
                  <Text data-testid="text-module-name" style={{ fontWeight: 500 }}>{config.moduleName}</Text>
                </div>
                <div>
                  <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Nombre en singular</Text>
                  <Text data-testid="text-record-name" style={{ fontWeight: 500 }}>{config.recordName}</Text>
                </div>
                <div>
                  <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>Estado</Text>
                  <div data-testid="text-status">
                    <Badge status="success" text="Activo" />
                  </div>
                </div>
                <div>
                  <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block' }}>API Name</Text>
                  <Text data-testid="text-api-name" style={{ fontWeight: 500, fontFamily: 'monospace', fontSize: 13 }}>
                    {config.moduleName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}
                  </Text>
                </div>
                <div>
                  <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 2 }}>Creado por:</Text>
                  <Text data-testid="text-created-by" style={{ fontWeight: 500 }}>Sistema</Text>
                </div>
                <div>
                  <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 2 }}>Modificado por:</Text>
                  <Text data-testid="text-modified-by" style={{ fontWeight: 500 }}>-</Text>
                </div>
              </div>
            )}
          </div>
        </div>

        <div id="section-templates" style={sectionCardStyle}>
          <div style={{ padding: '20px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <Text strong style={{ fontSize: 15, color: '#1D2939' }}>
                  Formularios{' '}
                  <span
                    data-testid="text-active-template-count"
                    style={{ fontSize: 13, fontWeight: 400, color: '#667085', marginLeft: 4 }}
                  >
                    {activeTemplateCount}/10
                  </span>
                </Text>
              </div>
              <Button
                data-testid="button-new-template"
                disabled={!canCreateTemplate}
                onClick={() => navigate(`/usuarios/modulos-personalizados/sistema/${id}/plantillas/nueva`)}
                style={{ color: '#2F54EB', borderColor: '#2F54EB', height: 32, width: 120, fontWeight: 500, padding: 0 }}
              >
                Nuevo formulario
              </Button>
            </div>
          </div>
          <div style={{ padding: '0 24px 24px' }}>
            <Table
              className="module-table"
              columns={[
                {
                  title: 'Nombre',
                  dataIndex: 'name',
                  key: 'name',
                  render: (text: string, record: any) => (
                    <a
                      data-testid={`link-template-${record.key}`}
                      onClick={(e) => { e.stopPropagation(); navigate(`/usuarios/modulos-personalizados/sistema/${id}/plantillas/${record.key}`); }}
                      style={{ color: '#1867FF', fontWeight: 500, cursor: 'pointer' }}
                    >
                      {text}
                    </a>
                  ),
                },
                {
                  title: 'Estado',
                  dataIndex: 'status',
                  key: 'status',
                  width: 130,
                  render: (active: boolean) => (
                    <Badge
                      status={active ? 'success' : 'default'}
                      text={active ? 'Activa' : 'Inactiva'}
                      style={{ color: active ? '#3F3F3F' : '#8c8c8c' }}
                    />
                  ),
                },
                {
                  title: 'Registros',
                  dataIndex: 'records',
                  key: 'records',
                  width: 100,
                  render: (count: number) => <span style={{ color: '#3F3F3F', fontSize: 13 }}>{count ?? 0}</span>,
                },
                {
                  title: 'Creado por',
                  dataIndex: 'createdBy',
                  key: 'createdBy',
                  width: 130,
                  render: (text: string) => <span style={{ color: '#3F3F3F', fontSize: 13 }}>{text || '-'}</span>,
                },
                {
                  title: (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
                      <ColumnCustomizer open={templateColOpen} onClose={() => setTemplateColOpen(false)} columns={templateColConfig} onApply={setTemplateColConfig}>
                        <div onClick={(e: React.MouseEvent) => { e.stopPropagation(); setTemplateColOpen(true); }} style={{ cursor: 'pointer' }} data-testid="button-template-col-customizer">
                          <TableConfigIcon style={{ fontSize: 16, color: '#bfbfbf' }} />
                        </div>
                      </ColumnCustomizer>
                    </div>
                  ),
                  key: 'config',
                  width: 48,
                  render: (_: any, record: any) => record.key !== 'default' ? (
                    <Dropdown
                      menu={{
                        items: [
                          { key: 'edit', label: 'Editar', icon: <EditOutlined /> },
                          { key: 'toggle', label: record.status ? 'Desactivar' : 'Activar', icon: <EyeOutlined /> },
                          { type: 'divider' },
                          { key: 'delete', label: 'Eliminar', icon: <DeleteOutlined />, danger: true },
                        ],
                        onClick: ({ key: action, domEvent }) => {
                          domEvent.stopPropagation();
                          if (action === 'edit') navigate(`/usuarios/modulos-personalizados/sistema/${id}/plantillas/${record.key}`);
                          else if (action === 'toggle') handleToggleActive(record.key);
                          else if (action === 'delete') handleDeleteTemplate(record.key, record.name);
                        },
                      }}
                      trigger={['click']}
                    >
                      <div onClick={e => e.stopPropagation()} style={{ cursor: 'pointer', textAlign: 'right' }}>
                        <MoreOutlined style={{ fontSize: 16 }} data-testid={`button-template-menu-${record.key}`} />
                      </div>
                    </Dropdown>
                  ) : null,
                },
              ].filter(col => {
                if (col.key === 'config') return true;
                const cfg = templateColConfig.find(c => c.key === col.key);
                return cfg ? cfg.visible : true;
              })}
              dataSource={[
                { key: 'default', name: 'Predeterminada', status: true, records: recordCount, createdBy: 'Sistema' },
                ...customTemplates.map(t => ({
                  key: t.id,
                  name: t.name,
                  status: t.isActive,
                  records: 0,
                  createdBy: t.createdBy,
                })),
              ]}
              rowKey="key"
              pagination={false}
              size="middle"
              onRow={(record) => ({
                onClick: () => navigate(`/usuarios/modulos-personalizados/sistema/${id}/plantillas/${record.key}`),
                style: { cursor: 'pointer' },
              })}
            />
          </div>
        </div>

        <div id="section-fields" style={{ ...sectionCardStyle, marginTop: 16 }}>
          <div style={{ padding: '20px 24px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text strong style={{ fontSize: 15, color: '#1D2939' }}>Campos del módulo</Text>
            </div>
            <div style={{ display: 'flex', gap: 0, marginTop: 16, borderBottom: '1px solid #E4E7EC' }}>
              <div
                data-testid="tab-sys-fields-in-use"
                onClick={() => setSysFieldsTab('in_use')}
                style={{
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: sysFieldsTab === 'in_use' ? 600 : 400,
                  color: sysFieldsTab === 'in_use' ? '#1867FF' : '#667085',
                  borderBottom: sysFieldsTab === 'in_use' ? '2px solid #1867FF' : '2px solid transparent',
                  marginBottom: -1,
                }}
              >
                Campos en uso {sysFieldsInUse.length > 0 && <span style={{ color: '#98A2B3', fontWeight: 400 }}>({sysFieldsInUse.length})</span>}
              </div>
              <div
                data-testid="tab-sys-fields-unused"
                onClick={() => setSysFieldsTab('unused')}
                style={{
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: sysFieldsTab === 'unused' ? 600 : 400,
                  color: sysFieldsTab === 'unused' ? '#1867FF' : '#667085',
                  borderBottom: sysFieldsTab === 'unused' ? '2px solid #1867FF' : '2px solid transparent',
                  marginBottom: -1,
                }}
              >
                Campos sin utilizar {sysFieldsUnused.length > 0 && <span style={{ color: '#98A2B3', fontWeight: 400 }}>({sysFieldsUnused.length})</span>}
              </div>
            </div>
          </div>
          <div style={{ padding: '16px 24px 24px' }}>
            {sysFieldsTab === 'in_use' ? (
              <Table
                className="module-table"
                columns={sysFieldColumnsInUse}
                dataSource={sysFieldsInUse}
                rowKey="key"
                pagination={false}
                size="middle"
                locale={{
                  emptyText: (
                    <div style={{ textAlign: 'center', padding: '32px 0' }} data-testid="text-empty-sys-fields-in-use">
                      <Empty description="No hay campos en uso" />
                    </div>
                  )
                }}
              />
            ) : (
              <Table
                className="module-table"
                columns={sysFieldColumnsUnused}
                dataSource={sysFieldsUnused}
                rowKey="key"
                pagination={false}
                size="middle"
                locale={{
                  emptyText: (
                    <div style={{ textAlign: 'center', padding: '32px 0' }} data-testid="text-empty-sys-fields-unused">
                      <Empty description="No hay campos sin utilizar" />
                    </div>
                  )
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemModuleDetail;

export const SystemModuleTemplateEditor: React.FC = () => {
  const navigate = useNavigate();
  const { id, templateId } = useParams<{ id: string; templateId: string }>();

  const config = id ? SYSTEM_MODULES[id] : null;
  const systemFields = id ? SYSTEM_MODULE_FIELDS[id] || [] : [];

  if (!config) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <Text>Módulo no encontrado</Text>
      </div>
    );
  }

  const isNew = templateId === 'nueva';
  const isDefault = templateId === 'default';

  let existingTemplate: SystemTemplate | null = null;
  if (!isNew && !isDefault && templateId && id) {
    const templates = getSystemTemplates(id);
    existingTemplate = templates.find(t => t.id === templateId) || null;
    if (!existingTemplate) {
      return (
        <div style={{ padding: 48, textAlign: 'center' }}>
          <Text>Formulario no encontrado</Text>
          <div style={{ marginTop: 16 }}>
            <Button onClick={() => navigate(`/usuarios/modulos-personalizados/sistema/${id}`)}>Volver al módulo</Button>
          </div>
        </div>
      );
    }
  }

  const fieldsWithoutName = systemFields.filter(f => f.key !== 'name');
  const sectionFields: FieldDefinition[] = fieldsWithoutName.map((f) => ({
    id: `sys_field_${f.key}`,
    label: f.label,
    key: f.key,
    type: f.type as FieldType,
    required: f.key !== 'description',
    settings: {},
    ...(f.options ? { options: f.options } : {}),
  }));
  const defaultSections: SectionDefinition[] = [{
    id: 's_system_general',
    name: 'Información general',
    order: 0,
    fields: sectionFields,
  }];

  const getDefaultTemplateSections = (): SectionDefinition[] => {
    try {
      const saved = localStorage.getItem(`sysDefaultTemplate_${id}`);
      if (saved) return JSON.parse(saved);
    } catch {}
    return defaultSections;
  };

  const initialSections = isDefault
    ? getDefaultTemplateSections()
    : existingTemplate
      ? existingTemplate.sections
      : getDefaultTemplateSections();

  const initialRelatedLists = isDefault
    ? (() => { try { const s = localStorage.getItem(`sysDefaultTemplateRL_${id}`); return s ? JSON.parse(s) : []; } catch { return []; } })()
    : existingTemplate?.relatedLists || (() => { try { const s = localStorage.getItem(`sysDefaultTemplateRL_${id}`); return s ? JSON.parse(s) : []; } catch { return []; } })();
  const DEMO_UNUSED_FIELDS: FieldDefinition[] = [
    { id: 'demo_unused_1', label: 'Observaciones', key: 'observaciones', type: 'textarea' as any, required: false, settings: {}, _mockRecordsWithData: 0, _mockTemplatesCount: 0, _mockRelationsCount: 0 },
    { id: 'demo_unused_2', label: 'Referencia interna', key: 'referencia_interna', type: 'text' as any, required: false, settings: {}, _mockRecordsWithData: 8, _mockTemplatesCount: 1, _mockRelationsCount: 0 },
  ];
  const initialUnusedFields: FieldDefinition[] = isDefault
    ? (() => {
        try {
          const s = localStorage.getItem(`sysDefaultTemplateUF_${id}`);
          const parsed: FieldDefinition[] = s ? JSON.parse(s) : [];
          if (id === 'sys_units') {
            const existingIds = new Set(parsed.map((f: any) => f.id));
            const missing = DEMO_UNUSED_FIELDS.filter(d => !existingIds.has(d.id));
            if (missing.length > 0) return [...missing, ...parsed];
          }
          return parsed;
        } catch { return id === 'sys_units' ? DEMO_UNUSED_FIELDS : []; }
      })()
    : existingTemplate?.unusedFields || [];
  const initialName = isDefault ? 'Predeterminada' : existingTemplate?.name || '';

  const handleSave = async (sections: SectionDefinition[], name: string, description: string, relatedLists: RelatedListDefinition[], _variant?: string, unusedFields?: any[]) => {
    if (isDefault) {
      try {
        localStorage.setItem(`sysDefaultTemplate_${id}`, JSON.stringify(sections));
        localStorage.setItem(`sysDefaultTemplateRL_${id}`, JSON.stringify(relatedLists));
        if (unusedFields) localStorage.setItem(`sysDefaultTemplateUF_${id}`, JSON.stringify(unusedFields));
      } catch {}
      message.success('Formulario del sistema actualizado');
    } else if (isNew) {
      const newTemplate: SystemTemplate = {
        id: `systpl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        moduleId: id!,
        name: name || 'Nuevo formulario',
        isActive: true,
        sections,
        relatedLists,
        unusedFields: unusedFields || [],
        createdBy: 'Admin',
        createdAt: new Date().toISOString(),
      };
      saveSystemTemplate(newTemplate);
      message.success('Formulario creado exitosamente');
    } else if (existingTemplate) {
      saveSystemTemplate({
        ...existingTemplate,
        name: name || existingTemplate.name,
        sections,
        relatedLists,
        unusedFields: unusedFields || [],
      });
      message.success('Formulario actualizado');
    }
    navigate(`/usuarios/modulos-personalizados/sistema/${id}`);
  };

  const handleCancel = () => {
    navigate(`/usuarios/modulos-personalizados/sistema/${id}`);
  };

  const headerLabel = isNew
    ? `${config.moduleName} — Nuevo formulario`
    : `${config.moduleName} — Editar formulario`;

  const isEditingCustom = !isNew && !isDefault && !!existingTemplate;

  const handleEditorRename = () => {
    if (!existingTemplate) return;
    const newName = prompt('Nuevo nombre del formulario:', existingTemplate.name);
    if (newName && newName.trim()) {
      saveSystemTemplate({ ...existingTemplate, name: newName.trim() });
      message.success('Formulario renombrado');
      navigate(`/usuarios/modulos-personalizados/sistema/${id}`);
    }
  };

  const handleEditorDeactivate = () => {
    if (!existingTemplate) return;
    Modal.confirm({
      title: 'Desactivar formulario',
      icon: <ExclamationCircleOutlined />,
      content: `¿Deseas desactivar el formulario "${existingTemplate.name}"?`,
      okText: 'Desactivar',
      cancelText: 'Cancelar',
      onOk: () => {
        saveSystemTemplate({ ...existingTemplate, isActive: false });
        message.success('Formulario desactivado');
        navigate(`/usuarios/modulos-personalizados/sistema/${id}`);
      },
    });
  };

  const handleEditorDelete = () => {
    if (!existingTemplate) return;
    Modal.confirm({
      title: 'Eliminar formulario',
      icon: <ExclamationCircleOutlined />,
      content: `¿Estás seguro de eliminar el formulario "${existingTemplate.name}"? Esta acción no se puede deshacer.`,
      okText: 'Eliminar',
      okButtonProps: { danger: true },
      cancelText: 'Cancelar',
      onOk: () => {
        deleteSystemTemplate(existingTemplate.id);
        message.success('Formulario eliminado');
        navigate(`/usuarios/modulos-personalizados/sistema/${id}`);
      },
    });
  };

  return (
    <TemplateBuilder
      initialSections={initialSections}
      initialRelatedLists={initialRelatedLists}
      initialUnusedFields={initialUnusedFields}
      templateName={isNew ? '' : initialName}
      templateDescription=""
      onSave={handleSave}
      onCancel={handleCancel}
      saveLabel={isNew ? 'Crear formulario' : 'Guardar cambios'}
      headerTitle={isNew ? undefined : headerLabel}
      currentModuleId={id}
      isEditing={isEditingCustom}
      onRename={isEditingCustom ? handleEditorRename : undefined}
      onDeactivate={isEditingCustom ? handleEditorDeactivate : undefined}
      onDelete={isEditingCustom ? handleEditorDelete : undefined}
    />
  );
};
