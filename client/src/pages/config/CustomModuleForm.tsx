import React, { useState, useEffect, useMemo } from 'react';
import { Form, Input, message, Modal, Typography, Row, Col, Switch, Button, Select, Collapse, Radio, Checkbox } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { ExclamationCircleOutlined, CloseOutlined, AppstoreOutlined, SearchOutlined } from '@ant-design/icons';
import {
  Clipboard, Truck, MapPin, Users, Package, FileText, Settings, Shield,
  Wrench, Calendar, Tag, Bell, BarChart3, Fuel, Route, CircleDot,
  Building2, CreditCard, AlertTriangle, ClipboardList, Car, Gauge,
} from 'lucide-react';

const MODULE_ICON_OPTIONS = [
  { value: 'clipboard', label: 'Portapapeles', icon: Clipboard },
  { value: 'clipboard-list', label: 'Lista', icon: ClipboardList },
  { value: 'truck', label: 'Camión', icon: Truck },
  { value: 'car', label: 'Auto', icon: Car },
  { value: 'map-pin', label: 'Ubicación', icon: MapPin },
  { value: 'users', label: 'Usuarios', icon: Users },
  { value: 'package', label: 'Paquete', icon: Package },
  { value: 'file-text', label: 'Documento', icon: FileText },
  { value: 'settings', label: 'Configuración', icon: Settings },
  { value: 'shield', label: 'Seguridad', icon: Shield },
  { value: 'wrench', label: 'Herramienta', icon: Wrench },
  { value: 'calendar', label: 'Calendario', icon: Calendar },
  { value: 'tag', label: 'Etiqueta', icon: Tag },
  { value: 'bell', label: 'Notificación', icon: Bell },
  { value: 'bar-chart', label: 'Gráfica', icon: BarChart3 },
  { value: 'fuel', label: 'Combustible', icon: Fuel },
  { value: 'route', label: 'Ruta', icon: Route },
  { value: 'circle-dot', label: 'Punto', icon: CircleDot },
  { value: 'building', label: 'Edificio', icon: Building2 },
  { value: 'credit-card', label: 'Tarjeta', icon: CreditCard },
  { value: 'alert-triangle', label: 'Alerta', icon: AlertTriangle },
  { value: 'gauge', label: 'Medidor', icon: Gauge },
];
import { ModuleFormPage } from '../../components/common/ModuleComponents';
import { ConfigCard, FormLabel } from '../../components/common/ConfigComponents';
import { useCustomModulesStore, SectionDefinition, RelatedListDefinition, FieldDefinition } from '../../lib/customModulesStore';
import { useProfileStore } from '../../lib/profileStore';
import TemplateBuilder from './TemplateBuilder';

const { Title, Text } = Typography;
const { TextArea } = Input;

type VisibilityMode = 'admin_only' | 'all_profiles' | 'select_profiles';

interface WizardState {
  sections: SectionDefinition[];
  templateName: string;
  templateDescription: string;
  relatedLists: RelatedListDefinition[];
  unusedFields?: FieldDefinition[];
}

const CustomModuleForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id && id !== 'new');

  const { modules, fetchModules, createModule, updateModule, createTemplate } = useCustomModulesStore();
  const { profiles } = useProfileStore();
  const existingModule = isEditing ? modules.find(m => m.id === id) : null;

  const [form] = Form.useForm();
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [wizardState, setWizardState] = useState<WizardState | null>(null);
  const [saving, setSaving] = useState(false);

  const [visibilityMode, setVisibilityMode] = useState<VisibilityMode>('admin_only');
  const [selectedProfileIds, setSelectedProfileIds] = useState<string[]>([]);
  const [profileSearch, setProfileSearch] = useState('');

  const ADMIN_PROFILE_ID = 'sys-admin';

  const activeProfiles = useMemo(() =>
    profiles.filter(p => p.status === 'active'),
    [profiles]
  );

  const adminProfile = useMemo(() =>
    activeProfiles.find(p => p.id === ADMIN_PROFILE_ID),
    [activeProfiles]
  );

  const nonAdminProfiles = useMemo(() =>
    activeProfiles.filter(p => p.id !== ADMIN_PROFILE_ID),
    [activeProfiles]
  );

  const filteredNonAdminProfiles = useMemo(() => {
    if (!profileSearch.trim()) return nonAdminProfiles;
    const q = profileSearch.toLowerCase();
    return nonAdminProfiles.filter(p => p.name.toLowerCase().includes(q));
  }, [nonAdminProfiles, profileSearch]);

  const showAdminInList = useMemo(() => {
    if (!adminProfile) return false;
    if (!profileSearch.trim()) return true;
    return adminProfile.name.toLowerCase().includes(profileSearch.toLowerCase());
  }, [adminProfile, profileSearch]);

  const visibilityValid = visibilityMode !== 'select_profiles' || selectedProfileIds.length > 0;

  const getVisibilitySummary = (): string => {
    if (visibilityMode === 'admin_only') return 'Solo Administradores';
    if (visibilityMode === 'all_profiles') return 'Administrador + todos los perfiles';
    return `Administrador + ${selectedProfileIds.length} perfil${selectedProfileIds.length !== 1 ? 'es' : ''}`;
  };

  useEffect(() => {
    if (!modules.length) fetchModules();
  }, [modules.length, fetchModules]);

  useEffect(() => {
    if (existingModule) {
      form.setFieldsValue({
        moduleName: existingModule.moduleName,
        recordName: existingModule.recordName || '',
        description: existingModule.description || '',
        icon: existingModule.icon || '',
        active: existingModule.active,
      });
    }
  }, [existingModule, form]);

  useEffect(() => {
    if (!showModuleModal) {
      setVisibilityMode('admin_only');
      setSelectedProfileIds([]);
      setProfileSearch('');
    }
  }, [showModuleModal]);

  const handleBuilderSave = (sections: SectionDefinition[], templateName: string, templateDescription: string, relatedLists: RelatedListDefinition[], _variant?: string, unusedFields?: FieldDefinition[]) => {
    setWizardState({ sections, templateName, templateDescription, relatedLists, unusedFields });
    form.resetFields();
    setShowModuleModal(true);
  };

  const handleBuilderCancel = () => {
    navigate('/usuarios/modulos-personalizados');
  };

  const handleCreateModule = async () => {
    if (!visibilityValid) return;
    try {
      const values = await form.validateFields();
      if (!wizardState) return;

      setSaving(true);
      const newModule = await createModule({
        moduleName: values.moduleName,
        recordName: values.recordName || null,
        description: values.description || '',
        icon: values.icon || null,
        active: true,
        status: 'ACTIVE',
        createdBy: 'Ana López',
      });

      const allFields = wizardState.sections.flatMap(s => s.fields.filter(f => !f.locked));
      await createTemplate(newModule.id, {
        name: wizardState.templateName || 'Base',
        isActive: true,
        requiredTags: [],
        defaultTags: [],
        fields: allFields,
        sections: wizardState.sections,
        relatedLists: wizardState.relatedLists || [],
      });

      const summary = getVisibilitySummary();
      message.success(`Módulo creado. Visibilidad aplicada a: ${summary}`);
      setShowModuleModal(false);
      navigate(`/usuarios/modulos-personalizados/${newModule.id}`);
    } catch (err: any) {
      if (err?.errorFields) return;
      if (err?.code === 'MODULE_LIMIT_REACHED') {
        Modal.warning({
          title: (
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ExclamationCircleOutlined style={{ color: '#faad14' }} />
              Límite alcanzado
            </span>
          ),
          content: err.message,
          okText: 'Administrar módulos',
          onOk: () => navigate('/usuarios/modulos-personalizados'),
        });
        return;
      }
      message.error(err?.message || 'Error al crear el módulo');
    } finally {
      setSaving(false);
    }
  };

  const handleEditSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (isEditing && id) {
        await updateModule(id, {
          moduleName: values.moduleName,
          recordName: values.recordName || null,
          description: values.description || '',
          icon: values.icon || null,
          active: values.active ?? true,
        });
        message.success('Módulo actualizado correctamente');
        navigate(`/usuarios/modulos-personalizados/${id}`);
      }
    } catch (err: any) {
      if (err?.errorFields) return;
      message.error(err?.message || 'Error al actualizar el módulo');
    }
  };

  if (isEditing) {
    return (
      <ModuleFormPage
        title="Editar módulo"
        onCancel={() => navigate(`/usuarios/modulos-personalizados/${id}`)}
        onSave={handleEditSubmit}
        saveLabel="Guardar cambios"
        noContainer
      >
        <Form form={form} layout="vertical" initialValues={{ active: true }}>
          <ConfigCard bodyStyle={{ paddingBottom: 12 }}>
            <Title level={5} style={{ marginBottom: 24 }}>Información del módulo</Title>
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item
                  name="moduleName"
                  label={<FormLabel label="Nombre en plural" style={{ marginBottom: 0 }} />}
                  style={{ marginBottom: 12 }}
                  rules={[
                    { required: true, message: 'El nombre del módulo es requerido' },
                    { min: 2, message: 'Mínimo 2 caracteres' },
                    { max: 50, message: 'Máximo 50 caracteres' },
                  ]}
                >
                  <Input data-testid="input-module-name" placeholder="Ej. Conductores, Multas de tránsito" size="large" maxLength={50} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="recordName"
                  label={<FormLabel label="Nombre en singular" style={{ marginBottom: 0 }} />}
                  style={{ marginBottom: 12 }}
                >
                  <Input data-testid="input-record-name" placeholder="Ej. Conductor, Multa" size="large" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item
                  name="description"
                  label={<FormLabel label="Descripción" style={{ marginBottom: 0 }} />}
                  style={{ marginBottom: 12 }}
                >
                  <TextArea data-testid="input-description" placeholder="Describe brevemente el módulo..." rows={3} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="icon"
                  label={<FormLabel label="Icono (opcional)" style={{ marginBottom: 0 }} />}
                  style={{ marginBottom: 12 }}
                >
                  <Input data-testid="input-icon" placeholder="Ej. clipboard" size="large" />
                </Form.Item>
              </Col>
            </Row>
            <Row>
              <Col span={12}>
                <Form.Item
                  name="active"
                  label={<FormLabel label="Estado" style={{ marginBottom: 0 }} />}
                  valuePropName="checked"
                  style={{ marginBottom: 12 }}
                >
                  <Switch data-testid="switch-active" checkedChildren="Activo" unCheckedChildren="Inactivo" />
                </Form.Item>
              </Col>
            </Row>
          </ConfigCard>
        </Form>
      </ModuleFormPage>
    );
  }

  return (
    <>
      <TemplateBuilder
        initialSections={wizardState?.sections}
        templateName={wizardState?.templateName || 'Base'}
        templateDescription={wizardState?.templateDescription || ''}
        onSave={handleBuilderSave}
        onCancel={handleBuilderCancel}
        saveLabel="Guardar"
        headerTitle="Crear módulo"
      />

      <Modal
        open={showModuleModal}
        title={null}
        onCancel={() => setShowModuleModal(false)}
        footer={null}
        width={500}
        closable={false}
        destroyOnClose
        data-testid="modal-create-module"
        styles={{ body: { padding: '24px' } }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <Text strong style={{ fontSize: 16, color: '#1D2939' }}>Crear módulo</Text>
          <CloseOutlined onClick={() => setShowModuleModal(false)} style={{ fontSize: 12, color: '#98A2B3', cursor: 'pointer' }} />
        </div>

        <Form form={form} layout="vertical" requiredMark={false}>
          <Form.Item
            name="moduleName"
            label={<Text style={{ fontWeight: 500, fontSize: 13, color: '#344054' }}>
              Nombre del módulo (plural) <span style={{ color: '#F04438' }}>*</span>
            </Text>}
            style={{ marginBottom: 16 }}
            rules={[
              { required: true, message: 'El nombre del módulo es requerido' },
              { min: 2, message: 'Mínimo 2 caracteres' },
              { max: 50, message: 'Máximo 50 caracteres' },
            ]}
          >
            <Input data-testid="input-module-name" placeholder="Ej. Conductores" maxLength={50} style={{ borderRadius: 8 }} autoFocus />
          </Form.Item>

          <Form.Item
            name="recordName"
            label={<Text style={{ fontWeight: 500, fontSize: 13, color: '#344054' }}>
              Nombre en singular <span style={{ color: '#F04438' }}>*</span>
            </Text>}
            style={{ marginBottom: 16 }}
            rules={[
              { required: true, message: 'El nombre en singular es requerido' },
            ]}
          >
            <Input data-testid="input-record-name" placeholder="Ej. Conductor" style={{ borderRadius: 8 }} />
          </Form.Item>

          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <Form.Item
              name="icon"
              label={<Text style={{ fontWeight: 500, fontSize: 13, color: '#344054' }}>Icono</Text>}
              style={{ marginBottom: 0, flex: '0 0 calc(33.33% - 4px)' }}
            >
              <Select
                data-testid="select-icon"
                placeholder="Seleccionar"
                allowClear
                style={{ borderRadius: 8, width: '100%' }}
                optionLabelProp="label"
                options={MODULE_ICON_OPTIONS.map(opt => ({
                  value: opt.value,
                  label: (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <opt.icon size={14} strokeWidth={2} />
                      <span>{opt.label}</span>
                    </span>
                  ),
                }))}
              />
            </Form.Item>
            <Form.Item
              name="description"
              label={<Text style={{ fontWeight: 500, fontSize: 13, color: '#344054' }}>Descripción</Text>}
              style={{ marginBottom: 0, flex: 1 }}
            >
              <Input data-testid="input-description" placeholder="Describe brevemente el módulo..." style={{ borderRadius: 8 }} />
            </Form.Item>
          </div>
        </Form>

        <Collapse
          ghost
          size="small"
          style={{ marginBottom: 16, background: '#F9FAFB', borderRadius: 8 }}
          items={[{
            key: 'visibility',
            label: <Text style={{ fontSize: 13, color: '#344054', fontWeight: 500 }}>Visibilidad del módulo (opcional)</Text>,
            children: (
              <div>
                <Text style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 12 }}>
                  Define qué perfiles verán el módulo al crearlo. Podrás cambiarlo después en Configuración → Perfiles.
                </Text>
                <Radio.Group
                  value={visibilityMode}
                  onChange={e => {
                    setVisibilityMode(e.target.value);
                    if (e.target.value !== 'select_profiles') {
                      setSelectedProfileIds([]);
                      setProfileSearch('');
                    }
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                  data-testid="radio-visibility-mode"
                >
                  <Radio value="admin_only" data-testid="radio-admin-only">
                    <Text style={{ fontSize: 13, color: '#344054' }}>Solo Administradores</Text>
                  </Radio>
                  <Radio value="all_profiles" data-testid="radio-all-profiles">
                    <Text style={{ fontSize: 13, color: '#344054' }}>Todos los perfiles</Text>
                  </Radio>
                  <Radio value="select_profiles" data-testid="radio-select-profiles">
                    <Text style={{ fontSize: 13, color: '#344054' }}>Seleccionar perfiles…</Text>
                  </Radio>
                </Radio.Group>

                {visibilityMode === 'select_profiles' && (
                  <div style={{ marginTop: 12 }}>
                    <Input
                      prefix={<SearchOutlined style={{ color: '#98A2B3' }} />}
                      placeholder="Buscar perfil…"
                      value={profileSearch}
                      onChange={e => setProfileSearch(e.target.value)}
                      style={{ borderRadius: 8, marginBottom: 8 }}
                      data-testid="input-search-profile"
                      allowClear
                    />
                    <div style={{
                      maxHeight: 180, overflowY: 'auto',
                      border: '1px solid #E4E7EC', borderRadius: 8, padding: '4px 0',
                    }}>
                      {showAdminInList && adminProfile && (
                        <div
                          style={{
                            display: 'flex', alignItems: 'center', gap: 8,
                            padding: '6px 12px', background: '#F0F5FF', opacity: 0.8,
                          }}
                          data-testid={`checkbox-profile-${ADMIN_PROFILE_ID}`}
                        >
                          <Checkbox checked disabled />
                          <div>
                            <Text style={{ fontSize: 13, color: '#344054', fontWeight: 500 }}>{adminProfile.name} (siempre visible)</Text>
                            <Text style={{ fontSize: 11, color: '#98A2B3', marginLeft: 6 }}>Sistema</Text>
                          </div>
                        </div>
                      )}
                      {filteredNonAdminProfiles.length === 0 && !showAdminInList ? (
                        <div style={{ padding: '16px', textAlign: 'center' }}>
                          <Text style={{ color: '#98A2B3', fontSize: 13 }}>No hay perfiles que coincidan</Text>
                        </div>
                      ) : (
                        filteredNonAdminProfiles.map(p => (
                          <div
                            key={p.id}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 8,
                              padding: '6px 12px', cursor: 'pointer',
                              background: selectedProfileIds.includes(p.id) ? '#F0F5FF' : 'transparent',
                            }}
                            onClick={() => {
                              setSelectedProfileIds(prev =>
                                prev.includes(p.id) ? prev.filter(x => x !== p.id) : [...prev, p.id]
                              );
                            }}
                            data-testid={`checkbox-profile-${p.id}`}
                          >
                            <Checkbox checked={selectedProfileIds.includes(p.id)} />
                            <div>
                              <Text style={{ fontSize: 13, color: '#344054', fontWeight: 500 }}>{p.name}</Text>
                              {p.type === 'system' && (
                                <Text style={{ fontSize: 11, color: '#98A2B3', marginLeft: 6 }}>Sistema</Text>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    {!visibilityValid && (
                      <Text style={{ fontSize: 12, color: '#F04438', display: 'block', marginTop: 6 }} data-testid="text-visibility-error">
                        Selecciona al menos un perfil o elige otra opción.
                      </Text>
                    )}
                  </div>
                )}
              </div>
            ),
          }]}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={() => setShowModuleModal(false)} style={{ borderRadius: 8 }}>Cancelar</Button>
          <Button type="primary" onClick={handleCreateModule} loading={saving}
            disabled={!visibilityValid}
            style={{ borderRadius: 8, background: '#2F54EB' }} data-testid="button-create-module">
            Crear módulo
          </Button>
        </div>
      </Modal>
    </>
  );
};

export default CustomModuleForm;
