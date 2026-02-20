import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { message } from 'antd';
import { useCustomModulesStore, SectionDefinition, ModuleTemplateData, RelatedListDefinition } from '../../lib/customModulesStore';
import TemplateBuilder from './TemplateBuilder';

const CustomModuleTemplateEditor: React.FC = () => {
  const navigate = useNavigate();
  const { id: moduleId, templateId } = useParams<{ id: string; templateId: string }>();
  const isNew = templateId === 'new';

  const { createTemplate, updateTemplate, getTemplate } = useCustomModulesStore();

  const [initialSections, setInitialSections] = useState<SectionDefinition[] | undefined>(undefined);
  const [initialRelatedLists, setInitialRelatedLists] = useState<RelatedListDefinition[] | undefined>(undefined);
  const [initialName, setInitialName] = useState(isNew ? 'Estándar' : '');
  const [initialDescription, setInitialDescription] = useState('');
  const [loaded, setLoaded] = useState(isNew);
  const existingTemplateRef = useRef<ModuleTemplateData | null>(null);

  useEffect(() => {
    if (!isNew && templateId) {
      getTemplate(templateId).then(tmpl => {
        if (tmpl) {
          existingTemplateRef.current = tmpl;
          setInitialName(tmpl.name);
          setInitialDescription('');

          if (tmpl.sections && tmpl.sections.length > 0) {
            setInitialSections(tmpl.sections);
          } else if (tmpl.fields && tmpl.fields.length > 0) {
            const legacySection: SectionDefinition = {
              id: 's_legacy_general',
              name: 'General',
              order: 0,
              fields: tmpl.fields.map(f => ({ ...f })),
            };
            setInitialSections([legacySection]);
          } else {
            setInitialSections([]);
          }

          setInitialRelatedLists(tmpl.relatedLists || []);
          setLoaded(true);
        }
      });
    }
  }, [templateId, isNew, getTemplate]);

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
      };

      if (isNew && moduleId) {
        await createTemplate(moduleId, payload);
        message.success('Plantilla creada correctamente');
        navigate(`/usuarios/modulos-personalizados/${moduleId}`);
      } else if (templateId) {
        await updateTemplate(templateId, payload);
        message.success('Plantilla actualizada correctamente');
        navigate(`/usuarios/modulos-personalizados/${moduleId}`);
      }
    } catch {
      message.error('Error al guardar la plantilla');
    }
  };

  const handleCancel = () => {
    navigate(`/usuarios/modulos-personalizados/${moduleId}`);
  };

  if (!loaded) return null;

  return (
    <TemplateBuilder
      initialSections={initialSections}
      initialRelatedLists={initialRelatedLists}
      templateName={initialName}
      templateDescription={initialDescription}
      onSave={handleSave}
      onCancel={handleCancel}
      saveLabel={isNew ? 'Crear plantilla' : 'Guardar cambios'}
      headerTitle={isNew ? 'Crear plantilla' : 'Editar plantilla'}
      currentModuleId={moduleId}
    />
  );
};

export default CustomModuleTemplateEditor;
