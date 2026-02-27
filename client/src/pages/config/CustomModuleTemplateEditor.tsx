import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { message, Modal, Input } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { useCustomModulesStore, SectionDefinition, ModuleTemplateData, RelatedListDefinition } from '../../lib/customModulesStore';
import TemplateBuilder from './TemplateBuilder';

const CustomModuleTemplateEditor: React.FC = () => {
  const navigate = useNavigate();
  const { id: moduleId, templateId } = useParams<{ id: string; templateId: string }>();
  const isNew = templateId === 'new';

  const { createTemplate, updateTemplate, deleteTemplate, getTemplate, fetchTemplates } = useCustomModulesStore();

  const [initialSections, setInitialSections] = useState<SectionDefinition[] | undefined>(undefined);
  const [initialRelatedLists, setInitialRelatedLists] = useState<RelatedListDefinition[] | undefined>(undefined);
  const [initialUnusedFields, setInitialUnusedFields] = useState<any[] | undefined>(undefined);
  const [initialName, setInitialName] = useState(isNew ? 'Estándar' : '');
  const [initialDescription, setInitialDescription] = useState('');
  const [loaded, setLoaded] = useState(false);
  const existingTemplateRef = useRef<ModuleTemplateData | null>(null);
  const [renameModal, setRenameModal] = useState(false);
  const [renameValue, setRenameValue] = useState('');

  const ensureFieldIds = (fields: any[]) =>
    fields.map((f, i) => ({
      ...f,
      id: f.id || `field_${f.key || i}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    }));

  const ensureSectionIds = (sections: any[]) =>
    sections.map((s, i) => ({
      ...s,
      id: s.id || `sec_${i}_${Date.now()}`,
      name: s.name || s.title || 'General',
      fields: ensureFieldIds(s.fields || []),
    }));

  useEffect(() => {
    if (isNew && moduleId) {
      fetchTemplates(moduleId).then(() => {
        const allTemplates = useCustomModulesStore.getState().templates;
        const defaultTmpl = allTemplates.find(t => (t as any).isDefault || t.name === 'Predeterminada') || allTemplates[0];
        if (defaultTmpl) {
          if (defaultTmpl.sections && defaultTmpl.sections.length > 0) {
            setInitialSections(ensureSectionIds(defaultTmpl.sections));
          } else if (defaultTmpl.fields && defaultTmpl.fields.length > 0) {
            const legacySection: SectionDefinition = {
              id: 's_legacy_general',
              name: 'General',
              order: 0,
              fields: ensureFieldIds(defaultTmpl.fields.map(f => ({ ...f }))),
            };
            setInitialSections([legacySection]);
          } else {
            setInitialSections(undefined);
          }
          setInitialRelatedLists(defaultTmpl.relatedLists || []);
        }
        setLoaded(true);
      });
    } else if (!isNew && templateId) {
      getTemplate(templateId).then(tmpl => {
        if (tmpl) {
          existingTemplateRef.current = tmpl;
          setInitialName(tmpl.name);
          setInitialDescription('');

          if (tmpl.sections && tmpl.sections.length > 0) {
            setInitialSections(ensureSectionIds(tmpl.sections));
          } else if (tmpl.fields && tmpl.fields.length > 0) {
            const legacySection: SectionDefinition = {
              id: 's_legacy_general',
              name: 'General',
              order: 0,
              fields: ensureFieldIds(tmpl.fields.map(f => ({ ...f }))),
            };
            setInitialSections([legacySection]);
          } else {
            setInitialSections([]);
          }

          setInitialRelatedLists(tmpl.relatedLists || []);
          setInitialUnusedFields((tmpl as any).unusedFields || []);
          setLoaded(true);
        }
      });
    }
  }, [templateId, isNew, moduleId, getTemplate, fetchTemplates]);

  const handleSave = async (sections: SectionDefinition[], name: string, _description: string, relatedLists: RelatedListDefinition[], _variant?: string, _unusedFields?: any[]) => {
    try {
      const allFields = sections.flatMap(s => s.fields.filter(f => !f.locked));
      const existing = existingTemplateRef.current;

      const payload = {
        name,
        isActive: existing?.isActive ?? true,
        requiredTags: existing?.requiredTags || [],
        defaultTags: existing?.defaultTags || [],
        fields: allFields,
        sections,
        relatedLists,
        unusedFields: _unusedFields || [],
      };

      if (isNew && moduleId) {
        await createTemplate(moduleId, payload);
        message.success('Formulario creado correctamente');
        navigate(`/usuarios/modulos-personalizados/${moduleId}`);
      } else if (templateId) {
        await updateTemplate(templateId, payload);
        message.success('Formulario actualizado correctamente');
        navigate(`/usuarios/modulos-personalizados/${moduleId}`);
      }
    } catch {
      message.error('Error al guardar el formulario');
    }
  };

  const handleCancel = () => {
    navigate(`/usuarios/modulos-personalizados/${moduleId}`);
  };

  const handleRenameOpen = () => {
    setRenameValue(initialName);
    setRenameModal(true);
  };

  const handleRenameConfirm = async () => {
    if (!renameValue.trim() || !templateId) return;
    try {
      await updateTemplate(templateId, { name: renameValue.trim() });
      setInitialName(renameValue.trim());
      if (existingTemplateRef.current) {
        existingTemplateRef.current = { ...existingTemplateRef.current, name: renameValue.trim() };
      }
      message.success('Formulario renombrado');
      setRenameModal(false);
    } catch {
      message.error('Error al renombrar');
    }
  };

  const handleDeactivate = () => {
    const existing = existingTemplateRef.current;
    if (!existing || !templateId) return;
    Modal.confirm({
      title: 'Desactivar formulario',
      icon: <ExclamationCircleOutlined />,
      content: `¿Deseas desactivar el formulario "${initialName}"?`,
      okText: 'Desactivar',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await updateTemplate(templateId, { isActive: false });
          message.success('Formulario desactivado');
          navigate(`/usuarios/modulos-personalizados/${moduleId}`);
        } catch {
          message.error('Error al desactivar');
        }
      },
    });
  };

  const handleDelete = () => {
    if (!templateId) return;
    Modal.confirm({
      title: 'Eliminar formulario',
      icon: <ExclamationCircleOutlined />,
      content: `¿Estás seguro de eliminar el formulario "${initialName}"? Esta acción no se puede deshacer.`,
      okText: 'Eliminar',
      okButtonProps: { danger: true },
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await deleteTemplate(templateId, moduleId || '');
          message.success('Formulario eliminado');
          navigate(`/usuarios/modulos-personalizados/${moduleId}`);
        } catch {
          message.error('Error al eliminar');
        }
      },
    });
  };

  if (!loaded) return null;

  return (
    <>
      <TemplateBuilder
        initialSections={initialSections}
        initialRelatedLists={initialRelatedLists}
        initialUnusedFields={initialUnusedFields}
        templateName={initialName}
        templateDescription={initialDescription}
        onSave={handleSave}
        onCancel={handleCancel}
        saveLabel={isNew ? 'Crear formulario' : 'Guardar cambios'}
        headerTitle={isNew ? 'Crear formulario' : 'Editar formulario'}
        currentModuleId={moduleId}
        isEditing={!isNew}
        onRename={!isNew ? handleRenameOpen : undefined}
        onDeactivate={!isNew ? handleDeactivate : undefined}
        onDelete={!isNew ? handleDelete : undefined}
      />
      <Modal
        title="Renombrar formulario"
        open={renameModal}
        onOk={handleRenameConfirm}
        onCancel={() => setRenameModal(false)}
        okText="Guardar"
        cancelText="Cancelar"
        width={400}
      >
        <Input
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
          placeholder="Nombre del formulario"
          data-testid="input-rename-template"
          style={{ marginTop: 8 }}
        />
      </Modal>
    </>
  );
};

export default CustomModuleTemplateEditor;
