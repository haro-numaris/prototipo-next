import React, { useEffect } from 'react';
import { Form, Input, message, Typography, Row, Col, Switch } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { ModuleFormPage } from '../../components/common/ModuleComponents';
import { ConfigCard } from '../../components/common/ConfigComponents';
import { FormLabel } from '../../components/common/ConfigComponents';
import { useCustomModulesStore } from '../../lib/customModulesStore';

const { Title } = Typography;
const { TextArea } = Input;

const CustomModuleForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id && id !== 'new');

  const { modules, fetchModules, createModule, updateModule } = useCustomModulesStore();
  const existingModule = isEditing ? modules.find(m => m.id === id) : null;

  const [form] = Form.useForm();

  useEffect(() => {
    if (!modules.length) fetchModules();
  }, [modules.length, fetchModules]);

  useEffect(() => {
    if (existingModule) {
      form.setFieldsValue({
        singularName: existingModule.singularName,
        pluralName: existingModule.pluralName,
        description: existingModule.description || '',
        icon: existingModule.icon || '',
        active: existingModule.active,
      });
    }
  }, [existingModule, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (isEditing && id) {
        await updateModule(id, {
          singularName: values.singularName,
          pluralName: values.pluralName,
          description: values.description || '',
          icon: values.icon || null,
          active: values.active ?? true,
        });
        message.success('Módulo actualizado correctamente');
        navigate(`/usuarios/modulos-personalizados/${id}`);
      } else {
        const newModule = await createModule({
          singularName: values.singularName,
          pluralName: values.pluralName,
          description: values.description || '',
          icon: values.icon || null,
          active: values.active ?? true,
          createdBy: 'Ana López',
        });
        message.success('Módulo creado — ahora define la plantilla base');
        navigate(`/usuarios/modulos-personalizados/${newModule.id}/plantillas/new`);
      }
    } catch (err: any) {
      if (err?.errorFields) return;
      message.error('Error al guardar el módulo');
    }
  };

  return (
    <ModuleFormPage
      title={isEditing ? 'Editar módulo' : 'Crear módulo'}
      onCancel={() => navigate(isEditing ? `/usuarios/modulos-personalizados/${id}` : '/usuarios/modulos-personalizados')}
      onSave={handleSubmit}
      saveLabel={isEditing ? 'Guardar cambios' : 'Guardar y continuar'}
      noContainer
    >
      <Form form={form} layout="vertical" initialValues={{ active: true }}>
        <ConfigCard bodyStyle={{ paddingBottom: 12 }}>
          <Title level={5} style={{ marginBottom: 24 }}>Información del módulo</Title>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="singularName"
                label={<FormLabel label="Nombre singular" style={{ marginBottom: 0 }} />}
                style={{ marginBottom: 12 }}
                rules={[{ required: true, message: 'El nombre singular es requerido' }]}
              >
                <Input data-testid="input-singular-name" placeholder="Ej. Inspección" size="large" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="pluralName"
                label={<FormLabel label="Nombre plural" style={{ marginBottom: 0 }} />}
                style={{ marginBottom: 12 }}
                rules={[{ required: true, message: 'El nombre plural es requerido' }]}
              >
                <Input data-testid="input-plural-name" placeholder="Ej. Inspecciones" size="large" />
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
          {isEditing && (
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
          )}
        </ConfigCard>
      </Form>
    </ModuleFormPage>
  );
};

export default CustomModuleForm;
