import React, { useState, useEffect } from 'react';
import { Input, Select, DatePicker, Checkbox, InputNumber, Tag, Button, Upload, message, Typography } from 'antd';
import { InboxOutlined, DeleteOutlined, FileOutlined, PictureOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useCustomModulesStore, FieldDefinition, ModuleTemplateData, SectionDefinition } from '../../lib/customModulesStore';
import LocationPicker from '../../components/common/LocationPicker';

const { Text, Title } = Typography;
const { TextArea } = Input;
const { Dragger } = Upload;

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MAX_FILES = 5;

interface UploadedFile {
  uid: string;
  name: string;
  size: number;
  type: string;
  url: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const ImageUploadField: React.FC<{
  value: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
  multiple?: boolean;
  testId?: string;
}> = ({ value = [], onChange, multiple = false, testId }) => {
  const maxCount = multiple ? MAX_FILES : 1;

  const handleBeforeUpload = (file: File) => {
    if (file.size > MAX_FILE_SIZE) {
      message.error('El archivo supera el límite de 20 MB.');
      return Upload.LIST_IGNORE;
    }
    if (!file.type.startsWith('image/')) {
      message.error('Formato no permitido. Sube una imagen (JPG, PNG, etc.).');
      return Upload.LIST_IGNORE;
    }
    if (value.length >= maxCount) {
      message.error(`Máximo ${maxCount} ${maxCount === 1 ? 'imagen' : 'imágenes'}.`);
      return Upload.LIST_IGNORE;
    }
    const url = URL.createObjectURL(file);
    const newFile: UploadedFile = {
      uid: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: file.name,
      size: file.size,
      type: file.type,
      url,
    };
    onChange([...value, newFile]);
    return false;
  };

  const handleRemove = (uid: string) => {
    onChange(value.filter(f => f.uid !== uid));
  };

  const dropzoneStyle: React.CSSProperties = {
    border: '1px dashed #d9d9d9',
    borderRadius: 8,
    padding: 16,
  };

  if (value.length > 0) {
    return (
      <div data-testid={testId} style={dropzoneStyle}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {value.map(file => (
            <div
              key={file.uid}
              style={{
                position: 'relative',
                border: '1px solid #f0f0f0',
                borderRadius: 8,
                padding: 8,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                width: 140,
              }}
            >
              <img
                src={file.url}
                alt={file.name}
                style={{ width: 120, height: 90, objectFit: 'cover', borderRadius: 6 }}
              />
              <Text style={{ fontSize: 12, color: '#595959', textAlign: 'center', wordBreak: 'break-all', lineHeight: '16px' }}>
                {file.name.length > 20 ? file.name.slice(0, 17) + '...' : file.name}
              </Text>
              <Text style={{ fontSize: 11, color: '#8c8c8c' }}>{formatFileSize(file.size)}</Text>
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={() => handleRemove(file.uid)}
                style={{ position: 'absolute', top: 4, right: 4, background: 'rgba(255,255,255,0.85)', borderRadius: '50%', width: 24, height: 24, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                data-testid={`button-remove-image-${file.uid}`}
              />
            </div>
          ))}
          {value.length < maxCount && (
            <Upload
              beforeUpload={handleBeforeUpload as any}
              showUploadList={false}
              accept="image/*"
              multiple={false}
            >
              <div
                style={{
                  width: 140,
                  height: 130,
                  border: '1px dashed #d9d9d9',
                  borderRadius: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  gap: 4,
                  color: '#8c8c8c',
                }}
              >
                <PictureOutlined style={{ fontSize: 24 }} />
                <span style={{ fontSize: 12, color: '#1867FF' }}>+ Agregar imagen</span>
              </div>
            </Upload>
          )}
        </div>
      </div>
    );
  }

  return (
    <div data-testid={testId}>
      <Dragger
        beforeUpload={handleBeforeUpload as any}
        showUploadList={false}
        accept="image/*"
        multiple={multiple}
        style={{ borderRadius: 8 }}
        rootClassName="compact-dragger"
      >
        <PictureOutlined style={{ fontSize: 28, color: '#8c8c8c' }} />
        <p className="ant-upload-text" style={{ margin: '6px 0 2px', fontSize: 13 }}>Arrastra y suelta una imagen aquí</p>
        <p className="ant-upload-hint" style={{ margin: 0, fontSize: 13, color: '#1867FF' }}>o seleccionar imagen</p>
        <p className="ant-upload-hint" style={{ margin: '2px 0 0', fontSize: 11, color: '#8c8c8c' }}>Máx. 20 MB</p>
      </Dragger>
    </div>
  );
};

const FileUploadField: React.FC<{
  value: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
  multiple?: boolean;
  testId?: string;
}> = ({ value = [], onChange, multiple = false, testId }) => {
  const maxCount = multiple ? MAX_FILES : 1;

  const handleBeforeUpload = (file: File) => {
    if (file.size > MAX_FILE_SIZE) {
      message.error('El archivo supera el límite de 20 MB.');
      return Upload.LIST_IGNORE;
    }
    if (value.length >= maxCount) {
      message.error(`Máximo ${maxCount} ${maxCount === 1 ? 'archivo' : 'archivos'}.`);
      return Upload.LIST_IGNORE;
    }
    const url = URL.createObjectURL(file);
    const newFile: UploadedFile = {
      uid: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: file.name,
      size: file.size,
      type: file.type,
      url,
    };
    onChange([...value, newFile]);
    return false;
  };

  const handleRemove = (uid: string) => {
    onChange(value.filter(f => f.uid !== uid));
  };

  const dropzoneStyle: React.CSSProperties = {
    border: '1px dashed #d9d9d9',
    borderRadius: 8,
    padding: 16,
  };

  if (value.length > 0) {
    return (
      <div data-testid={testId} style={dropzoneStyle}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {value.map(file => (
            <div
              key={file.uid}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 12px',
                border: '1px solid #f0f0f0',
                borderRadius: 8,
                background: '#fafafa',
              }}
            >
              <FileOutlined style={{ fontSize: 18, color: '#8c8c8c' }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontSize: 13, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {file.name}
                </Text>
                <Text style={{ fontSize: 11, color: '#8c8c8c' }}>{formatFileSize(file.size)}</Text>
              </div>
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={() => handleRemove(file.uid)}
                data-testid={`button-remove-file-${file.uid}`}
              />
            </div>
          ))}
        </div>
        {value.length < maxCount && (
          <Upload
            beforeUpload={handleBeforeUpload as any}
            showUploadList={false}
            multiple={false}
          >
            <div
              style={{
                marginTop: 8,
                padding: '10px 0',
                border: '1px dashed #d9d9d9',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                gap: 6,
              }}
            >
              <InboxOutlined style={{ fontSize: 16, color: '#8c8c8c' }} />
              <span style={{ fontSize: 13, color: '#1867FF' }}>+ Agregar archivo</span>
            </div>
          </Upload>
        )}
        {multiple && (
          <Text style={{ display: 'block', marginTop: 6, fontSize: 11, color: '#8c8c8c' }}>
            Máx. 20 MB por archivo · Máx. {MAX_FILES} archivos
          </Text>
        )}
      </div>
    );
  }

  return (
    <div data-testid={testId}>
      <Dragger
        beforeUpload={handleBeforeUpload as any}
        showUploadList={false}
        multiple={multiple}
        style={{ borderRadius: 8 }}
        rootClassName="compact-dragger"
      >
        <InboxOutlined style={{ fontSize: 28, color: '#8c8c8c' }} />
        <p className="ant-upload-text" style={{ margin: '6px 0 2px', fontSize: 13 }}>Arrastra y suelta un archivo aquí</p>
        <p className="ant-upload-hint" style={{ margin: 0, fontSize: 13, color: '#1867FF' }}>o seleccionar archivo</p>
        <p className="ant-upload-hint" style={{ margin: '2px 0 0', fontSize: 11, color: '#8c8c8c' }}>
          Máx. 20 MB{multiple ? ` por archivo · Máx. ${MAX_FILES} archivos` : ''}
        </p>
      </Dragger>
    </div>
  );
};

const ModuleRecordForm: React.FC = () => {
  const navigate = useNavigate();
  const { moduleId, recordId } = useParams<{ moduleId: string; recordId: string }>();
  const isEdit = !!recordId && recordId !== 'nuevo';

  const {
    modules, fetchModules,
    templates, fetchTemplates,
    tags, fetchTags,
    records, fetchRecords,
    createRecord, updateRecord,
  } = useCustomModulesStore();

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [values, setValues] = useState<Record<string, any>>({});
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [removedDefaultTags, setRemovedDefaultTags] = useState<string[]>([]);
  const [platformUsers, setPlatformUsers] = useState<{ id: string; name: string; email: string }[]>([]);

  const module = modules.find(m => m.id === moduleId);
  const moduleTemplates = moduleId ? (templates[moduleId] || []) : [];
  const moduleTags = moduleId ? (tags[moduleId] || []) : [];
  const moduleRecords = moduleId ? (records[moduleId] || []) : [];
  const activeTemplates = moduleTemplates
    .filter(t => t.isActive)
    .sort((a, b) => {
      const aDate = a.lastUsedAt ? new Date(a.lastUsedAt).getTime() : 0;
      const bDate = b.lastUsedAt ? new Date(b.lastUsedAt).getTime() : 0;
      return bDate - aDate;
    });
  const selectedTemplate = moduleTemplates.find(t => t.id === selectedTemplateId);

  useEffect(() => {
    if (!modules.length) fetchModules();
    if (moduleId) {
      fetchTemplates(moduleId);
      fetchTags(moduleId);
      fetchRecords(moduleId);
    }
    fetch('/api/users', { credentials: 'include' })
      .then(r => r.ok ? r.json() : [])
      .then(users => setPlatformUsers(users.map((u: any) => ({ id: u.id, name: u.name, email: u.email }))))
      .catch(() => {});
  }, [moduleId]);

  useEffect(() => {
    if (isEdit && moduleRecords.length > 0 && recordId) {
      const existing = moduleRecords.find(r => r.id === recordId);
      if (existing) {
        setSelectedTemplateId(existing.templateId);
        setValues(existing.values || {});
        const tpl = moduleTemplates.find(t => t.id === existing.templateId);
        const requiredTagIds = tpl?.requiredTags || [];
        const defaultTagIds = tpl?.defaultTags || [];
        const autoTags = [...requiredTagIds, ...defaultTagIds];
        const additional = (existing.tags || []).filter(t => !autoTags.includes(t));
        setSelectedTags(additional);
      }
    }
  }, [isEdit, moduleRecords.length, moduleTemplates.length, recordId]);

  useEffect(() => {
    if (!isEdit && !selectedTemplateId && activeTemplates.length === 1) {
      setSelectedTemplateId(activeTemplates[0].id);
    }
  }, [isEdit, selectedTemplateId, activeTemplates]);

  useEffect(() => {
    if (selectedTemplate) {
      const allFields = selectedTemplate.sections && selectedTemplate.sections.length > 0
        ? selectedTemplate.sections.flatMap(s => s.fields)
        : (selectedTemplate.fields || []);
      const linkedModuleIds = new Set<string>();
      for (const f of allFields) {
        if (f.type === 'related_module' && f.settings?.linkedModule) {
          linkedModuleIds.add(f.settings.linkedModule);
        }
      }
      linkedModuleIds.forEach(id => {
        fetchRecords(id);
      });
    }
  }, [selectedTemplate]);

  const handleFieldChange = (fieldKey: string, value: any) => {
    setValues(prev => ({ ...prev, [fieldKey]: value }));
  };

  const getAllFields = (template: ModuleTemplateData): FieldDefinition[] => {
    if (template.sections && template.sections.length > 0) {
      return template.sections.flatMap(s => s.fields.filter(f => !f.locked));
    }
    return template.fields || [];
  };

  const handleSave = async () => {
    if (!selectedTemplateId) {
      message.error('Debes seleccionar una plantilla');
      return;
    }
    if (!selectedTemplate) return;

    const allFields = getAllFields(selectedTemplate);
    for (const field of allFields) {
      if (field.required && (values[field.key] === undefined || values[field.key] === '' || values[field.key] === null)) {
        message.error(`El campo "${field.label}" es requerido`);
        return;
      }
    }

    const requiredTagIds = selectedTemplate.requiredTags || [];
    const defaultTagIds = (selectedTemplate.defaultTags || []).filter(t => !removedDefaultTags.includes(t));
    const allTagsSet = new Set([...requiredTagIds, ...defaultTagIds, ...selectedTags]);
    const allTags = Array.from(allTagsSet);

    try {
      if (isEdit && recordId) {
        await updateRecord(recordId, { templateId: selectedTemplateId, values, tags: allTags });
        message.success('Registro actualizado correctamente');
      } else if (moduleId) {
        await createRecord(moduleId, {
          templateId: selectedTemplateId,
          values,
          tags: allTags,
          createdBy: 'admin@sistema.com',
        });
        message.success('Registro creado correctamente');
      }
      navigate(`/modulos/${moduleId}/registros`);
    } catch {
      message.error('Error al guardar el registro');
    }
  };

  const handleCancel = () => {
    if (isEdit) {
      navigate(`/modulos/${moduleId}/registros/${recordId}`);
    } else {
      navigate(`/modulos/${moduleId}/registros`);
    }
  };

  const renderField = (field: FieldDefinition) => {
    const value = values[field.key];
    const settings = field.settings || {};

    switch (field.type) {
      case 'text':
        return (
          <Input
            value={value || ''}
            onChange={e => handleFieldChange(field.key, e.target.value)}
            placeholder={settings.placeholder}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'textarea':
        return (
          <TextArea
            value={value || ''}
            onChange={e => handleFieldChange(field.key, e.target.value)}
            rows={3}
            placeholder={settings.placeholder}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'number':
        return (
          <InputNumber
            value={value}
            onChange={v => handleFieldChange(field.key, v)}
            style={{ width: '100%' }}
            min={settings.min}
            max={settings.max}
            precision={settings.decimals}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'currency':
        return (
          <InputNumber
            value={value}
            onChange={v => handleFieldChange(field.key, v)}
            style={{ width: '100%' }}
            min={settings.min}
            max={settings.max}
            precision={settings.decimals ?? 2}
            prefix={settings.prefix || '$'}
            suffix={settings.suffix || 'MXN'}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'measure':
        return (
          <InputNumber
            value={value}
            onChange={v => handleFieldChange(field.key, v)}
            style={{ width: '100%' }}
            min={settings.min}
            max={settings.max}
            precision={settings.decimals ?? 2}
            suffix={settings.unit || ''}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'distance':
        return (
          <InputNumber
            value={value}
            onChange={v => handleFieldChange(field.key, v)}
            style={{ width: '100%' }}
            min={settings.min}
            max={settings.max}
            precision={settings.decimals ?? 2}
            suffix={settings.distanceUnit || 'km'}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'percentage':
        return (
          <InputNumber
            value={value}
            onChange={v => handleFieldChange(field.key, v)}
            style={{ width: '100%' }}
            min={settings.min ?? 0}
            max={settings.max ?? 100}
            precision={settings.decimals ?? 1}
            suffix="%"
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'date':
        return (
          <DatePicker
            style={{ width: '100%' }}
            onChange={(_, dateStr) => handleFieldChange(field.key, dateStr)}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'datetime':
        return (
          <DatePicker
            showTime
            style={{ width: '100%' }}
            onChange={(_, dateStr) => handleFieldChange(field.key, dateStr)}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'checkbox':
        return (
          <Checkbox
            checked={!!value}
            onChange={e => handleFieldChange(field.key, e.target.checked)}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'select':
      case 'radio':
        return (
          <Select
            value={value || undefined}
            onChange={v => handleFieldChange(field.key, v)}
            style={{ width: '100%' }}
            placeholder="Seleccionar..."
            options={(field.options || []).map(opt => ({ label: opt, value: opt }))}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'multiselect':
        return (
          <Select
            mode="multiple"
            value={value || []}
            onChange={v => handleFieldChange(field.key, v)}
            style={{ width: '100%' }}
            placeholder="Seleccionar..."
            options={(field.options || []).map(opt => ({ label: opt, value: opt }))}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'url':
        return (
          <Input
            addonBefore="https://"
            value={value || ''}
            onChange={e => handleFieldChange(field.key, e.target.value)}
            placeholder={settings.placeholder}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'email':
        return (
          <Input
            type="email"
            value={value || ''}
            onChange={e => handleFieldChange(field.key, e.target.value)}
            placeholder={settings.placeholder || 'correo@ejemplo.com'}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'phone':
        return (
          <Input
            value={value || ''}
            onChange={e => handleFieldChange(field.key, e.target.value)}
            placeholder={settings.placeholder || 'Teléfono'}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'long_number':
        return (
          <Input
            value={value || ''}
            onChange={e => handleFieldChange(field.key, e.target.value)}
            placeholder={settings.placeholder || 'Número largo'}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'autonumber_field':
        return (
          <Input
            value={value || '(Auto)'}
            disabled
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'image':
        return (
          <ImageUploadField
            value={Array.isArray(value) ? value : []}
            onChange={files => handleFieldChange(field.key, files)}
            multiple={!!settings.multipleFiles}
            testId={`input-field-${field.key}`}
          />
        );
      case 'file':
        return (
          <FileUploadField
            value={Array.isArray(value) ? value : []}
            onChange={files => handleFieldChange(field.key, files)}
            multiple={!!settings.multipleFiles}
            testId={`input-field-${field.key}`}
          />
        );
      case 'user_ref':
        return (
          <Select
            mode={settings.multipleUsers ? 'multiple' : undefined}
            value={value || (settings.multipleUsers ? [] : undefined)}
            onChange={v => handleFieldChange(field.key, v)}
            style={{ width: '100%' }}
            placeholder="Seleccionar usuario..."
            showSearch
            optionFilterProp="label"
            options={platformUsers.map(u => ({
              label: u.name,
              value: u.id,
            }))}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'icon_picker':
        return (
          <Select
            value={value || undefined}
            onChange={v => handleFieldChange(field.key, v)}
            style={{ width: '100%' }}
            placeholder="Seleccionar icono..."
            options={(field.options || []).map(key => ({
              label: key.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
              value: key,
            }))}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'location':
        return (
          <LocationPicker
            value={value || null}
            onChange={(v) => handleFieldChange(field.key, v)}
            data-testid={`input-field-${field.key}`}
          />
        );
      case 'related_module': {
        const linkedModuleId = settings.linkedModule;
        const linkedMod = modules.find(m => m.id === linkedModuleId);
        const linkedRecords = linkedModuleId ? (records[linkedModuleId] || []) : [];
        return (
          <Select
            value={value || undefined}
            onChange={v => handleFieldChange(field.key, v)}
            style={{ width: '100%' }}
            placeholder={linkedMod ? `Seleccionar ${linkedMod.recordName || 'registro'}...` : 'Seleccionar...'}
            showSearch
            filterOption={(input, option) =>
              String(option?.label || '').toLowerCase().includes(input.toLowerCase())
            }
            options={linkedRecords.map(r => ({
              label: r.values?.['sys_name_id'] || r.values?.['nombre'] || r.id,
              value: r.id,
            }))}
            data-testid={`input-field-${field.key}`}
          />
        );
      }
      default:
        return (
          <Input
            value={value || ''}
            onChange={e => handleFieldChange(field.key, e.target.value)}
            data-testid={`input-field-${field.key}`}
          />
        );
    }
  };

  const renderSections = (template: ModuleTemplateData) => {
    const renderSectionFields = (fields: FieldDefinition[]) => {
      const visibleFields = fields.filter(f => {
        if (f.id === 'sys_name_id') return f.settings?.namingMode !== 'autonumber';
        return !f.locked;
      });
      return visibleFields.map(field => {
        const displayLabel = field.id === 'sys_name_id' && field.settings?.nameFieldLabel
          ? field.settings.nameFieldLabel
          : field.label;
        return (
          <div key={field.id} style={{ gridColumn: (field.colSpan === 2 || field.type === 'textarea' || field.type === 'location') ? '1 / -1' : undefined }}>
            <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
              {field.required && <span style={{ color: '#ff4d4f' }}>* </span>}
              {displayLabel}
            </Text>
            {field.settings?.helpText && (
              <Text style={{ fontSize: 12, color: '#999', display: 'block', marginBottom: 4 }}>{field.settings.helpText}</Text>
            )}
            {renderField(field)}
          </div>
        );
      });
    };

    if (template.sections && template.sections.length > 0) {
      const resolveFields = (sFields: any[]): FieldDefinition[] => {
        return sFields.map((f: any) => {
          if (typeof f === 'string') return (template.fields || []).find(tf => tf.id === f) || null;
          return f;
        }).filter(Boolean) as FieldDefinition[];
      };
      const filteredSections = template.sections
        .filter(s => !s.locked)
        .filter(s => {
          const resolved = resolveFields(s.fields);
          const visibleFields = resolved.filter(f => {
            if (f.id === 'sys_name_id') return f.settings?.namingMode !== 'autonumber';
            return !f.locked;
          });
          return visibleFields.length > 0;
        });

      return filteredSections.map((section, sIdx) => {
        const sectionName = section.name || (section as any).title || 'Información general';
        const sectionFields = resolveFields(section.fields);
        return (
          <div key={section.id} style={sIdx > 0 ? { borderTop: '1px solid #f0f0f0', marginTop: 24, paddingTop: 24 } : undefined}>
            <Title level={5} style={{ margin: '0 0 20px 0', fontWeight: 600 }}>{sectionName}</Title>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              {renderSectionFields(sectionFields)}
            </div>
          </div>
        );
      });
    }

    if (template.fields && template.fields.length > 0) {
      return (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            {renderSectionFields(template.fields)}
          </div>
        </div>
      );
    }

    return null;
  };

  const requiredTagIds = selectedTemplate?.requiredTags || [];
  const defaultTagIds = selectedTemplate?.defaultTags || [];
  const autoTagIds = [...requiredTagIds, ...defaultTagIds.filter(t => !removedDefaultTags.includes(t))];
  const availableTags = moduleTags.filter(t => !autoTagIds.includes(t.id) && !selectedTags.includes(t.id) && t.isActive);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ 
        background: '#fff', 
        padding: '16px 24px', 
        borderBottom: '1px solid #f0f0f0',
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Title level={4} style={{ margin: 0, fontWeight: 600, fontSize: 18 }}>
            {isEdit ? 'Editar registro' : `Crear ${module?.recordName || 'registro'}`}
          </Title>
          {activeTemplates.length > 1 && (
            <Select
              value={selectedTemplateId || undefined}
              onChange={v => {
                setSelectedTemplateId(v);
                setValues({});
                setSelectedTags([]);
                setRemovedDefaultTags([]);
              }}
              style={{ minWidth: 160 }}
              variant="outlined"
              placeholder="Plantilla..."
              disabled={isEdit}
              options={activeTemplates.map(t => ({ label: t.name, value: t.id }))}
              data-testid="select-template"
            />
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button onClick={handleCancel}>Cancelar</Button>
          <Button type="primary" onClick={handleSave}>Guardar</Button>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 24, background: '#fff' }}>
        <div style={{ margin: '0 auto' }}>
          {!isEdit && activeTemplates.length === 0 && (
            <div
              data-testid="text-no-active-templates"
              style={{
                textAlign: 'center',
                padding: '48px 24px',
                color: '#8c8c8c',
                fontSize: 14,
              }}
            >
              No hay plantillas activas en este módulo.
            </div>
          )}

          {selectedTemplate && (
            <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 24 }}>
              {renderSections(selectedTemplate)}

              {isEdit && (
                <div style={{ borderTop: '1px solid #f0f0f0', marginTop: 24, paddingTop: 24 }}>
                  <Title level={5} style={{ margin: '0 0 20px 0', fontWeight: 600 }}>Etiquetas</Title>

                  {requiredTagIds.length > 0 && (
                    <div style={{ marginBottom: 16 }}>
                      <Text style={{ display: 'block', marginBottom: 8, color: '#8c8c8c', fontSize: 13 }}>
                        Etiquetas requeridas (no se pueden remover)
                      </Text>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {requiredTagIds.map(tagId => {
                          const tagData = moduleTags.find(t => t.id === tagId);
                          return tagData ? (
                            <Tag key={tagId} color={tagData.color || '#1890ff'} style={{ borderRadius: 4 }}>
                              {tagData.name}
                            </Tag>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}

                  {defaultTagIds.length > 0 && (
                    <div style={{ marginBottom: 16 }}>
                      <Text style={{ display: 'block', marginBottom: 8, color: '#8c8c8c', fontSize: 13 }}>
                        Etiquetas predeterminadas
                      </Text>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {defaultTagIds.filter(t => !removedDefaultTags.includes(t)).map(tagId => {
                          const tagData = moduleTags.find(t => t.id === tagId);
                          return tagData ? (
                            <Tag
                              key={tagId}
                              color={tagData.color || '#1890ff'}
                              closable
                              onClose={() => setRemovedDefaultTags(prev => [...prev, tagId])}
                              style={{ borderRadius: 4 }}
                            >
                              {tagData.name}
                            </Tag>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <Text style={{ display: 'block', marginBottom: 8, color: '#8c8c8c', fontSize: 13 }}>
                      Etiquetas adicionales
                    </Text>
                    <Select
                      mode="multiple"
                      value={selectedTags}
                      onChange={setSelectedTags}
                      style={{ width: '100%', maxWidth: 400 }}
                      placeholder="Seleccionar etiquetas adicionales..."
                      options={availableTags.map(t => ({ label: t.name, value: t.id }))}
                      data-testid="select-additional-tags"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModuleRecordForm;
