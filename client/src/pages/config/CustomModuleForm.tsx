import React, { useState, useEffect } from 'react';
import { Form, Input, message, Modal, Typography, Row, Col, Switch, Button } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeftOutlined, AppstoreOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { ModuleFormPage } from '../../components/common/ModuleComponents';
import { ConfigCard, FormLabel } from '../../components/common/ConfigComponents';
import { useCustomModulesStore, SectionDefinition, RelatedListDefinition, FieldDefinition } from '../../lib/customModulesStore';
import TemplateBuilder from './TemplateBuilder';
import {
  Type, AlignLeft, Hash, Calendar, Clock, CheckSquare,
  ChevronDown, ListChecks, Mail, Phone, Link2,
  Paperclip, Image as ImageIcon, ListOrdered, Users, Database, Navigation,
} from 'lucide-react';

const { Title, Text } = Typography;
const { TextArea } = Input;

const PREVIEW_FIELD_ICONS: Record<string, { icon: React.ComponentType<any>; bg: string; color: string }> = {
  text: { icon: Type, bg: '#EFF4FF', color: '#3B82F6' },
  textarea: { icon: AlignLeft, bg: '#F0EAFF', color: '#8B5CF6' },
  number: { icon: Hash, bg: '#EFF4FF', color: '#3B82F6' },
  long_number: { icon: Hash, bg: '#EFF4FF', color: '#3B82F6' },
  date: { icon: Calendar, bg: '#ECFDF3', color: '#10B981' },
  datetime: { icon: Clock, bg: '#ECFDF3', color: '#10B981' },
  checkbox: { icon: CheckSquare, bg: '#F0EAFF', color: '#8B5CF6' },
  select: { icon: ChevronDown, bg: '#FFF4E5', color: '#F59E0B' },
  radio: { icon: ChevronDown, bg: '#FFF4E5', color: '#F59E0B' },
  multiselect: { icon: ListChecks, bg: '#FFF4E5', color: '#F59E0B' },
  email: { icon: Mail, bg: '#EFF4FF', color: '#3B82F6' },
  phone: { icon: Phone, bg: '#EFF4FF', color: '#3B82F6' },
  url: { icon: Link2, bg: '#EFF4FF', color: '#3B82F6' },
  file: { icon: Paperclip, bg: '#FFF4E5', color: '#F59E0B' },
  image: { icon: ImageIcon, bg: '#FFF4E5', color: '#F59E0B' },
  autonumber_field: { icon: ListOrdered, bg: '#EFF4FF', color: '#3B82F6' },
  user_ref: { icon: Users, bg: '#F0EAFF', color: '#8B5CF6' },
  related_module: { icon: Database, bg: '#F0EAFF', color: '#8B5CF6' },
  location: { icon: Navigation, bg: '#FFF4E5', color: '#F59E0B' },
  currency: { icon: Hash, bg: '#ECFDF3', color: '#10B981' },
  measure: { icon: Hash, bg: '#ECFDF3', color: '#10B981' },
  distance: { icon: Hash, bg: '#ECFDF3', color: '#10B981' },
  percentage: { icon: Hash, bg: '#ECFDF3', color: '#10B981' },
};

const PREVIEW_FIELD_LABELS: Record<string, string> = {
  text: 'Texto', textarea: 'Texto multilínea', number: 'Número',
  long_number: 'Entero largo', date: 'Fecha', datetime: 'Fecha y hora',
  checkbox: 'Checkbox', select: 'Selección', radio: 'Selección',
  multiselect: 'Selección múltiple', email: 'Email', phone: 'Teléfono',
  url: 'URL', file: 'Archivo', image: 'Imagen',
  autonumber_field: 'Autonumeración', user_ref: 'Usuario(s)',
  related_module: 'Módulo relacionado', location: 'Ubicación',
  currency: 'Número', measure: 'Número', distance: 'Número', percentage: 'Número',
};

function PreviewFieldIcon({ type }: { type: string }) {
  const cfg = PREVIEW_FIELD_ICONS[type] || { icon: Hash, bg: '#f0f0f0', color: '#999' };
  const IconComp = cfg.icon;
  return (
    <div style={{
      width: 24, height: 24, borderRadius: 6, background: cfg.bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <IconComp size={13} color={cfg.color} strokeWidth={2} />
    </div>
  );
}

interface WizardState {
  sections: SectionDefinition[];
  templateName: string;
  templateDescription: string;
  relatedLists: RelatedListDefinition[];
}

const CustomModuleForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id && id !== 'new');

  const { modules, fetchModules, createModule, updateModule, createTemplate } = useCustomModulesStore();
  const existingModule = isEditing ? modules.find(m => m.id === id) : null;

  const [form] = Form.useForm();
  const [wizardStep, setWizardStep] = useState<1 | 2>(isEditing ? 2 : 1);
  const [wizardState, setWizardState] = useState<WizardState | null>(null);

  useEffect(() => {
    if (!modules.length) fetchModules();
  }, [modules.length, fetchModules]);

  const moduleName = Form.useWatch('moduleName', form) || '';
  const recordName = Form.useWatch('recordName', form) || '';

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

  const handleBuilderContinue = (sections: SectionDefinition[], templateName: string, templateDescription: string, relatedLists: RelatedListDefinition[], _variant?: string, _unusedFields?: any[]) => {
    setWizardState({ sections, templateName, templateDescription, relatedLists });
    setWizardStep(2);
  };

  const handleBuilderCancel = () => {
    navigate('/usuarios/modulos-personalizados');
  };

  const handleSubmit = async () => {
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
      } else if (wizardState) {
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

        message.success('Módulo creado correctamente');
        navigate(`/usuarios/modulos-personalizados/${newModule.id}`);
      }
    } catch (err: any) {
      if (err?.errorFields) return;
      if (err?.code === 'MODULE_LIMIT_REACHED') {
        console.warn('[onCreateModuleBlockedByLimit]', {
          currentCount: modules.length,
          limit: 10,
          timestamp: new Date().toISOString(),
        });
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
    }
  };

  if (!isEditing && wizardStep === 1) {
    return (
      <TemplateBuilder
        initialSections={wizardState?.sections}
        templateName={wizardState?.templateName || 'Base'}
        templateDescription={wizardState?.templateDescription || ''}
        onSave={handleBuilderContinue}
        onCancel={handleBuilderCancel}
        saveLabel="Guardar"
        headerTitle="Crear módulo"
      />
    );
  }

  const previewModuleName = moduleName || 'Mi módulo';
  const previewRecordName = recordName || 'registro';
  const previewRecordNameCap = recordName
    ? recordName.charAt(0).toUpperCase() + recordName.slice(1)
    : 'Registro';

  const previewFields: FieldDefinition[] = wizardState
    ? wizardState.sections.flatMap(s => s.fields.filter(f => !f.locked))
    : [];

  if (isEditing) {
    return (
      <ModuleFormPage
        title="Editar módulo"
        onCancel={() => navigate(`/usuarios/modulos-personalizados/${id}`)}
        onSave={handleSubmit}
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
    <div style={{ minHeight: '100vh', background: '#F9FAFB' }}>
      <div style={{
        height: 56, padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: '#fff', borderBottom: '1px solid #E4E7EC',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => setWizardStep(1)}
            data-testid="button-back-to-builder" style={{ color: '#344054' }} />
          <Title level={4} style={{ margin: 0, fontSize: 16 }}>Identidad del módulo</Title>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button onClick={() => setWizardStep(1)} data-testid="button-back-step1" style={{ borderRadius: 8 }}>
            Volver al formulario base
          </Button>
          <Button type="primary" onClick={handleSubmit} data-testid="button-create-module"
            style={{ background: '#1867FF', borderRadius: 8, fontWeight: 500 }}>
            Crear módulo
          </Button>
        </div>
      </div>

      <div style={{ maxWidth: 800, margin: '32px auto', padding: '0 24px' }}>
        <Form form={form} layout="vertical">
          <ConfigCard bodyStyle={{ paddingBottom: 12 }}>
            <Title level={5} style={{ marginBottom: 4 }}>Identidad del módulo</Title>
            <Text style={{ color: '#667085', fontSize: 13, display: 'block', marginBottom: 24 }}>
              Define cómo se identificará tu módulo en la plataforma.
            </Text>

            <Row gutter={24}>
              <Col span={12}>
                <Form.Item
                  name="moduleName"
                  label={<FormLabel label="Nombre en plural" style={{ marginBottom: 0 }} />}
                  style={{ marginBottom: 16 }}
                  rules={[
                    { required: true, message: 'El nombre del módulo es requerido' },
                    { min: 2, message: 'Mínimo 2 caracteres' },
                    { max: 50, message: 'Máximo 50 caracteres' },
                  ]}
                  extra={<Text style={{ fontSize: 12, color: '#98A2B3' }}>Así aparecerá en el menú y en listados. Ej: Conductores, Multas de tránsito</Text>}
                >
                  <Input data-testid="input-module-name" placeholder="Ej. Conductores" size="large" maxLength={50} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="recordName"
                  label={<FormLabel label="Nombre en singular" style={{ marginBottom: 0 }} />}
                  style={{ marginBottom: 16 }}
                  extra={<Text style={{ fontSize: 12, color: '#98A2B3' }}>Se usa en acciones y mensajes. Ej: Conductor, Multa de tránsito</Text>}
                >
                  <Input data-testid="input-record-name" placeholder="Ej. Conductor" size="large" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={24}>
              <Col span={12}>
                <Form.Item
                  name="icon"
                  label={<FormLabel label="Icono (opcional)" style={{ marginBottom: 0 }} />}
                  style={{ marginBottom: 16 }}
                >
                  <Input data-testid="input-icon" placeholder="Ej. clipboard" size="large" />
                </Form.Item>
              </Col>
            </Row>
          </ConfigCard>

          <ConfigCard style={{ marginTop: 16 }} bodyStyle={{ paddingBottom: 12 }}>
            <Title level={5} style={{ marginBottom: 4 }}>Vista previa</Title>
            <Text style={{ color: '#667085', fontSize: 13, display: 'block', marginBottom: 20 }}>
              Así se verá tu módulo en la plataforma.
            </Text>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{
                background: '#F9FAFB', borderRadius: 10, padding: '16px 20px',
                border: '1px solid #E4E7EC',
              }}>
                <Text style={{ fontSize: 12, color: '#98A2B3', display: 'block', marginBottom: 8, fontWeight: 500 }}>MENÚ</Text>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <AppstoreOutlined style={{ color: '#1867FF', fontSize: 16 }} />
                  <Text style={{ fontWeight: 600, color: '#344054', fontSize: 14 }}>{previewModuleName}</Text>
                </div>
              </div>

              <div style={{
                background: '#F9FAFB', borderRadius: 10, padding: '16px 20px',
                border: '1px solid #E4E7EC',
              }}>
                <Text style={{ fontSize: 12, color: '#98A2B3', display: 'block', marginBottom: 8, fontWeight: 500 }}>BOTÓN DE ACCIÓN</Text>
                <Button type="primary" style={{ background: '#1867FF', borderRadius: 8 }}>
                  Crear {previewRecordNameCap}
                </Button>
              </div>

              <div style={{
                background: '#F9FAFB', borderRadius: 10, padding: '16px 20px',
                border: '1px solid #E4E7EC',
              }}>
                <Text style={{ fontSize: 12, color: '#98A2B3', display: 'block', marginBottom: 8, fontWeight: 500 }}>ESTADO VACÍO</Text>
                <Text style={{ color: '#667085', fontSize: 14 }}>
                  Aún no hay {recordName ? previewRecordName + 's' : 'registros'}
                </Text>
              </div>

              {previewFields.length > 0 && (
                <div style={{
                  background: '#F9FAFB', borderRadius: 10, padding: '16px 20px',
                  border: '1px solid #E4E7EC',
                }}>
                  <Text style={{ fontSize: 12, color: '#98A2B3', display: 'block', marginBottom: 10, fontWeight: 500 }}>
                    CAMPOS ({previewFields.length})
                  </Text>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {previewFields.map((f, i) => (
                      <div key={f.id || i} style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        background: '#fff', borderRadius: 8, padding: '8px 12px',
                        border: '1px solid #E4E7EC',
                      }}>
                        <PreviewFieldIcon type={f.type} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <Text style={{ fontSize: 13, fontWeight: 500, color: '#344054', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {f.label || 'Sin nombre'}
                          </Text>
                          <Text style={{ fontSize: 11, color: '#98A2B3' }}>
                            {PREVIEW_FIELD_LABELS[f.type] || f.type}
                          </Text>
                        </div>
                        {f.required && <span style={{ color: '#F04438', fontWeight: 600, fontSize: 14 }}>*</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </ConfigCard>
        </Form>
      </div>
    </div>
  );
};

export default CustomModuleForm;
