import React, { useState, useEffect, useCallback } from 'react';
import {
  Form, Input, Switch, Select, Button, Typography, message, Space, Card, Empty
} from 'antd';
import { PlusOutlined, DeleteOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { ModuleFormPage } from '../../components/common/ModuleComponents';
import { ConfigCard, FormLabel } from '../../components/common/ConfigComponents';
import { useCustomModulesStore, FieldDefinition } from '../../lib/customModulesStore';

const { Title, Text } = Typography;

const FIELD_TYPES = [
  { value: 'text', label: 'Texto' },
  { value: 'textarea', label: 'Texto largo' },
  { value: 'number', label: 'Número' },
  { value: 'date', label: 'Fecha' },
  { value: 'datetime', label: 'Fecha y hora' },
  { value: 'checkbox', label: 'Casilla' },
  { value: 'select', label: 'Selección' },
  { value: 'multiselect', label: 'Selección múltiple' },
  { value: 'url', label: 'URL' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Teléfono' },
];

const generateKey = (label: string) =>
  label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

const CustomModuleTemplateEditor: React.FC = () => {
  const navigate = useNavigate();
  const { id: moduleId, templateId } = useParams<{ id: string; templateId: string }>();
  const isNew = templateId === 'new';

  const {
    tags, fetchTags, createTemplate, updateTemplate, getTemplate
  } = useCustomModulesStore();

  const moduleTags = moduleId ? tags[moduleId] || [] : [];
  const activeTagOptions = moduleTags.filter(t => t.isActive).map(t => ({ label: t.name, value: t.id }));

  const [form] = Form.useForm();
  const [fields, setFields] = useState<FieldDefinition[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (moduleId) fetchTags(moduleId);
  }, [moduleId, fetchTags]);

  useEffect(() => {
    if (!isNew && templateId) {
      getTemplate(templateId).then(tmpl => {
        if (tmpl) {
          form.setFieldsValue({
            name: tmpl.name,
            isActive: tmpl.isActive,
            requiredTags: tmpl.requiredTags || [],
            defaultTags: tmpl.defaultTags || [],
          });
          setFields(tmpl.fields || []);
        }
      });
    }
  }, [templateId, isNew, getTemplate, form]);

  const addField = () => {
    const newField: FieldDefinition = {
      id: `field_${Date.now()}`,
      label: '',
      key: '',
      type: 'text',
      required: false,
      options: [],
    };
    setFields([...fields, newField]);
  };

  const updateField = (index: number, updates: Partial<FieldDefinition>) => {
    setFields(prev => prev.map((f, i) => {
      if (i !== index) return f;
      const updated = { ...f, ...updates };
      if (updates.label !== undefined && !f.key) {
        updated.key = generateKey(updates.label);
      }
      return updated;
    }));
  };

  const removeField = (index: number) => {
    setFields(prev => prev.filter((_, i) => i !== index));
  };

  const moveField = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= fields.length) return;
    const newFields = [...fields];
    [newFields[index], newFields[newIndex]] = [newFields[newIndex], newFields[index]];
    setFields(newFields);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const payload = {
        name: values.name,
        isActive: values.isActive ?? true,
        requiredTags: values.requiredTags || [],
        defaultTags: values.defaultTags || [],
        fields,
      };

      if (isNew && moduleId) {
        const created = await createTemplate(moduleId, payload);
        message.success('Plantilla creada correctamente');
        navigate(`/usuarios/modulos-personalizados/${moduleId}`);
      } else if (templateId) {
        await updateTemplate(templateId, payload);
        message.success('Plantilla actualizada correctamente');
        navigate(`/usuarios/modulos-personalizados/${moduleId}`);
      }
    } catch (err: any) {
      if (err?.errorFields) return;
      message.error('Error al guardar la plantilla');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModuleFormPage
      title={isNew ? 'Nueva plantilla' : 'Editar plantilla'}
      onCancel={() => navigate(`/usuarios/modulos-personalizados/${moduleId}`)}
      onSave={handleSubmit}
      saveLabel={isNew ? 'Crear plantilla' : 'Guardar cambios'}
      noContainer
    >
      <Form form={form} layout="vertical" initialValues={{ isActive: true, requiredTags: [], defaultTags: [] }}>
        <ConfigCard bodyStyle={{ paddingBottom: 12 }}>
          <Title level={5} style={{ marginBottom: 24 }}>Información de la plantilla</Title>
          <Form.Item
            name="name"
            label={<FormLabel label="Nombre de la plantilla" style={{ marginBottom: 0 }} />}
            style={{ marginBottom: 16 }}
            rules={[{ required: true, message: 'El nombre es requerido' }]}
          >
            <Input data-testid="input-template-name" placeholder="Ej. Inspección general" size="large" />
          </Form.Item>

          <Form.Item
            name="isActive"
            label={<FormLabel label="Estado" style={{ marginBottom: 0 }} />}
            valuePropName="checked"
            style={{ marginBottom: 16 }}
          >
            <Switch data-testid="switch-template-active" checkedChildren="Activa" unCheckedChildren="Inactiva" />
          </Form.Item>

          <Form.Item
            name="requiredTags"
            label={<FormLabel label="Etiquetas obligatorias del registro" style={{ marginBottom: 0 }} />}
            style={{ marginBottom: 16 }}
          >
            <Select
              data-testid="select-required-tags"
              mode="multiple"
              placeholder="Seleccionar etiquetas obligatorias"
              options={activeTagOptions}
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item
            name="defaultTags"
            label={<FormLabel label="Etiquetas por default" style={{ marginBottom: 0 }} />}
            style={{ marginBottom: 12 }}
          >
            <Select
              data-testid="select-default-tags"
              mode="multiple"
              placeholder="Seleccionar etiquetas por default"
              options={activeTagOptions}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </ConfigCard>

        <ConfigCard>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Title level={5} style={{ margin: 0 }}>Campos del formulario</Title>
            <Button
              data-testid="button-add-field"
              type="dashed"
              icon={<PlusOutlined />}
              onClick={addField}
            >
              Agregar campo
            </Button>
          </div>

          {fields.length === 0 ? (
            <Empty description="Aún no hay campos definidos" data-testid="text-empty-fields" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {fields.map((field, index) => (
                <Card
                  key={field.id}
                  size="small"
                  data-testid={`field-item-${index}`}
                  style={{ border: '1px solid #f0f0f0', borderRadius: 8 }}
                  extra={
                    <Space>
                      <Button
                        data-testid={`button-move-up-${index}`}
                        type="text"
                        size="small"
                        icon={<ArrowUpOutlined />}
                        disabled={index === 0}
                        onClick={() => moveField(index, 'up')}
                      />
                      <Button
                        data-testid={`button-move-down-${index}`}
                        type="text"
                        size="small"
                        icon={<ArrowDownOutlined />}
                        disabled={index === fields.length - 1}
                        onClick={() => moveField(index, 'down')}
                      />
                      <Button
                        data-testid={`button-delete-field-${index}`}
                        type="text"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => removeField(index)}
                      />
                    </Space>
                  }
                >
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 12, alignItems: 'end' }}>
                    <div>
                      <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 12 }}>Etiqueta</Text>
                      <Input
                        data-testid={`input-field-label-${index}`}
                        value={field.label}
                        onChange={e => updateField(index, { label: e.target.value })}
                        placeholder="Nombre del campo"
                        size="small"
                      />
                    </div>
                    <div>
                      <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 12 }}>Clave</Text>
                      <Input
                        data-testid={`input-field-key-${index}`}
                        value={field.key}
                        onChange={e => updateField(index, { key: e.target.value })}
                        placeholder="clave_campo"
                        size="small"
                      />
                    </div>
                    <div>
                      <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 12 }}>Tipo</Text>
                      <Select
                        data-testid={`select-field-type-${index}`}
                        value={field.type}
                        onChange={val => updateField(index, { type: val as FieldDefinition['type'] })}
                        options={FIELD_TYPES}
                        style={{ width: '100%' }}
                        size="small"
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 4 }}>
                      <Text style={{ fontSize: 12 }}>Requerido</Text>
                      <Switch
                        data-testid={`switch-field-required-${index}`}
                        size="small"
                        checked={field.required}
                        onChange={checked => updateField(index, { required: checked })}
                      />
                    </div>
                  </div>

                  {(field.type === 'select' || field.type === 'multiselect') && (
                    <div style={{ marginTop: 12 }}>
                      <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 12 }}>Opciones</Text>
                      <Select
                        data-testid={`select-field-options-${index}`}
                        mode="tags"
                        style={{ width: '100%' }}
                        placeholder="Escribe y presiona Enter para agregar opciones"
                        value={field.options || []}
                        onChange={vals => updateField(index, { options: vals })}
                        size="small"
                      />
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </ConfigCard>
      </Form>
    </ModuleFormPage>
  );
};

export default CustomModuleTemplateEditor;
