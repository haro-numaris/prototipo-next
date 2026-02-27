import { create } from 'zustand';
import { customModulesAPI } from './api';

export interface CustomModuleData {
  id: string;
  moduleName: string;
  recordName?: string | null;
  icon?: string | null;
  description?: string | null;
  active: boolean;
  status: 'ACTIVE' | 'INACTIVE';
  inactivatedAt?: string | null;
  inactivatedBy?: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface TagDefinitionData {
  id: string;
  moduleId: string;
  name: string;
  color?: string | null;
  isActive: boolean;
  createdAt: string;
}

export type FieldType =
  | 'text' | 'textarea' | 'number' | 'date' | 'datetime' | 'checkbox'
  | 'select' | 'radio' | 'multiselect'
  | 'email' | 'phone' | 'url'
  | 'currency' | 'measure' | 'distance' | 'percentage'
  | 'location'
  | 'file' | 'image' | 'autonumber_field' | 'long_number' | 'user_ref' | 'related_module'
  | 'icon_picker';

export interface FieldSettings {
  placeholder?: string;
  helpText?: string;
  defaultValue?: any;
  minLength?: number;
  maxLength?: number;
  regex?: string;
  min?: number;
  max?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  unit?: string;
  distanceUnit?: string;
  maxSelections?: number;
  minDate?: string;
  maxDate?: string;
  format?: 'entero' | 'decimal' | 'moneda' | 'porcentaje' | 'medida' | 'distancia';
  rounding?: 'normal' | 'none' | 'up' | 'down';
  render?: 'dropdown' | 'radio';
  alphabetical?: boolean;
  lat?: number;
  lng?: number;
  allowManualAddress?: boolean;
  namingMode?: 'manual' | 'autonumber';
  nameFieldLabel?: string;
  allowDuplicates?: boolean;
  autoPrefix?: string;
  autoSuffix?: string;
  autoStart?: number;
  countryDefault?: string;
  allowExtension?: boolean;
  encrypt?: boolean;
  numberType?: 'entero' | 'entero_largo';
  maxDigits?: number;
  allowNegative?: boolean;
  showSeparator?: boolean;
  singleLine?: boolean;
  showCharCount?: boolean;
  allowMultiple?: boolean;
  acceptedFormats?: string[];
  maxFileSize?: number;
  linkedModule?: string;
  recordFilter?: 'all' | 'custom';
  specificRecords?: string[];
  filterByTags?: string[];
  multipleUsers?: boolean;
}

export interface FieldDefinition {
  id: string;
  label: string;
  key: string;
  type: FieldType;
  required: boolean;
  options?: string[];
  settings?: FieldSettings;
  locked?: boolean;
  semiLocked?: 'no-remove' | 'toggle-required-only';
  colSpan?: 1 | 2;
  noDuplicates?: boolean;
  permissions?: Record<string, 'read_write' | 'read_only' | 'hidden'>;
  _mockRecordsWithData?: number;
  _mockRelationsCount?: number;
  _mockTemplatesCount?: number;
}

export interface SectionDefinition {
  id: string;
  name: string;
  locked?: boolean;
  order: number;
  fields: FieldDefinition[];
  columns?: 1 | 2;
}

export interface RelatedListDefinition {
  id: string;
  title: string;
  sourceModuleId: string;
  sourceFieldKey: string;
  displayColumns: string[];
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  pageSize: number;
  isActive: boolean;
  order: number;
}

export interface ModuleTemplateData {
  id: string;
  moduleId: string;
  name: string;
  isActive: boolean;
  requiredTags: string[];
  defaultTags: string[];
  fields: FieldDefinition[];
  sections?: SectionDefinition[];
  unusedFields?: FieldDefinition[];
  relatedLists?: RelatedListDefinition[];
  recordsCreatedCount: number;
  lastUsedAt: string | null;
  createdBy?: string | null;
  createdAt: string;
  updatedBy?: string | null;
  updatedAt: string;
}

export interface ModuleRecordData {
  id: string;
  moduleId: string;
  templateId: string;
  values: Record<string, any>;
  tags: string[];
  createdBy: string;
  createdAt: string;
  updatedBy?: string | null;
  updatedAt: string;
}

export interface ProfileModulePermissionData {
  id: number;
  profileId: string;
  moduleId: string;
  enabled: boolean;
  read: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  manageTemplates: boolean;
}

export interface AccessRuleModuleConfigData {
  id: number;
  accessRuleId: string;
  moduleId: string;
  mode: 'VIEW_ALL' | 'VIEW_ONLY' | 'HIDE';
  tagIds: string[];
  recordIds: string[];
}

export interface ModuleFieldDefinitionData {
  id: string;
  moduleId: string;
  key: string;
  label: string;
  type: string;
  isActive: boolean;
  isSystem: boolean;
  settings?: any;
  createdBy?: string | null;
  createdAt: string;
  usage?: {
    templates: number;
    reportTemplates: number;
    relations: number;
  };
}

export interface FieldUsageDetails {
  templates: { id: string; name: string }[];
  reportTemplates: { id: string; name: string; usageType: string }[];
}

interface CustomModulesStore {
  modules: CustomModuleData[];
  isLoading: boolean;
  fetchModules: () => Promise<void>;
  createModule: (data: Omit<CustomModuleData, 'id' | 'createdAt' | 'updatedAt'>) => Promise<CustomModuleData>;
  updateModule: (id: string, updates: Partial<CustomModuleData>) => Promise<void>;
  deleteModule: (id: string) => Promise<void>;
  deactivateModule: (id: string) => Promise<void>;
  activateModule: (id: string) => Promise<void>;
  permanentDeleteModule: (id: string) => Promise<{ counts: { templates: number; records: number; tags: number; permissions: number; accessRules: number } }>;
  getModule: (id: string) => CustomModuleData | undefined;

  tags: Record<string, TagDefinitionData[]>;
  fetchTags: (moduleId: string) => Promise<void>;
  createTag: (moduleId: string, data: { name: string; color?: string }) => Promise<TagDefinitionData>;
  updateTag: (id: string, updates: Partial<TagDefinitionData>) => Promise<void>;
  deleteTag: (id: string, moduleId: string) => Promise<void>;

  templates: Record<string, ModuleTemplateData[]>;
  fetchTemplates: (moduleId: string) => Promise<void>;
  createTemplate: (moduleId: string, data: any) => Promise<ModuleTemplateData>;
  updateTemplate: (id: string, updates: any) => Promise<void>;
  deleteTemplate: (id: string, moduleId: string) => Promise<void>;
  getTemplate: (id: string) => Promise<ModuleTemplateData | null>;
  duplicateTemplate: (moduleId: string, templateId: string) => Promise<ModuleTemplateData>;
  fetchActiveTemplateCount: (moduleId: string) => Promise<{ count: number; limit: number }>;

  records: Record<string, ModuleRecordData[]>;
  fetchRecords: (moduleId: string) => Promise<void>;
  createRecord: (moduleId: string, data: any) => Promise<ModuleRecordData>;
  updateRecord: (id: string, updates: any) => Promise<void>;
  deleteRecord: (id: string, moduleId: string) => Promise<void>;

  profilePermissions: Record<string, ProfileModulePermissionData[]>;
  fetchProfilePermissions: (profileId: string) => Promise<void>;
  upsertProfilePermission: (data: Omit<ProfileModulePermissionData, 'id'>) => Promise<void>;

  accessRuleConfigs: Record<string, AccessRuleModuleConfigData[]>;
  fetchAccessRuleConfigs: (accessRuleId: string) => Promise<void>;
  upsertAccessRuleConfig: (data: Omit<AccessRuleModuleConfigData, 'id'>) => Promise<void>;

  fieldDefinitions: Record<string, ModuleFieldDefinitionData[]>;
  fetchFieldDefinitions: (moduleId: string) => Promise<void>;
  updateFieldDefinition: (id: string, updates: Partial<ModuleFieldDefinitionData>, moduleId: string) => Promise<void>;
  deleteFieldDefinition: (id: string, moduleId: string) => Promise<void>;
  bulkDeleteUnusedFields: (moduleId: string) => Promise<{ deletedCount: number; deletedFields: string[] }>;
  getFieldUsageDetails: (fieldId: string) => Promise<FieldUsageDetails>;
}

export const useCustomModulesStore = create<CustomModulesStore>((set, get) => ({
  modules: [],
  isLoading: false,

  fetchModules: async () => {
    set({ isLoading: true });
    try {
      const modules = await customModulesAPI.list();
      set({ modules, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  createModule: async (data) => {
    const module = await customModulesAPI.create(data);
    set(s => ({ modules: [module, ...s.modules] }));
    return module;
  },

  updateModule: async (id, updates) => {
    const module = await customModulesAPI.update(id, updates);
    set(s => ({ modules: s.modules.map(m => m.id === id ? { ...m, ...module } : m) }));
  },

  deleteModule: async (id) => {
    await customModulesAPI.delete(id);
    set(s => ({ modules: s.modules.filter(m => m.id !== id) }));
  },

  deactivateModule: async (id) => {
    const updated = await customModulesAPI.deactivate(id);
    set(s => ({ modules: s.modules.map(m => m.id === id ? { ...m, ...updated } : m) }));
  },

  activateModule: async (id) => {
    const updated = await customModulesAPI.activate(id);
    set(s => ({ modules: s.modules.map(m => m.id === id ? { ...m, ...updated } : m) }));
  },

  permanentDeleteModule: async (id) => {
    const result = await customModulesAPI.permanentDelete(id);
    set(s => ({ modules: s.modules.filter(m => m.id !== id) }));
    return result;
  },

  getModule: (id) => get().modules.find(m => m.id === id),

  tags: {},
  fetchTags: async (moduleId) => {
    const tags = await customModulesAPI.listTags(moduleId);
    set(s => ({ tags: { ...s.tags, [moduleId]: tags } }));
  },

  createTag: async (moduleId, data) => {
    const tag = await customModulesAPI.createTag(moduleId, data);
    set(s => ({ tags: { ...s.tags, [moduleId]: [...(s.tags[moduleId] || []), tag] } }));
    return tag;
  },

  updateTag: async (id, updates) => {
    const tag = await customModulesAPI.updateTag(id, updates);
    set(s => {
      const newTags = { ...s.tags };
      for (const modId of Object.keys(newTags)) {
        newTags[modId] = newTags[modId].map(t => t.id === id ? { ...t, ...tag } : t);
      }
      return { tags: newTags };
    });
  },

  deleteTag: async (id, moduleId) => {
    await customModulesAPI.deleteTag(id);
    set(s => ({ tags: { ...s.tags, [moduleId]: (s.tags[moduleId] || []).filter(t => t.id !== id) } }));
  },

  templates: {},
  fetchTemplates: async (moduleId) => {
    const templates = await customModulesAPI.listTemplates(moduleId);
    set(s => ({ templates: { ...s.templates, [moduleId]: templates } }));
  },

  createTemplate: async (moduleId, data) => {
    const template = await customModulesAPI.createTemplate(moduleId, data);
    set(s => ({ templates: { ...s.templates, [moduleId]: [template, ...(s.templates[moduleId] || [])] } }));
    return template;
  },

  updateTemplate: async (id, updates) => {
    const template = await customModulesAPI.updateTemplate(id, updates);
    set(s => {
      const newTemplates = { ...s.templates };
      for (const modId of Object.keys(newTemplates)) {
        newTemplates[modId] = newTemplates[modId].map(t => t.id === id ? { ...t, ...template } : t);
      }
      return { templates: newTemplates };
    });
  },

  deleteTemplate: async (id, moduleId) => {
    await customModulesAPI.deleteTemplate(id);
    set(s => ({ templates: { ...s.templates, [moduleId]: (s.templates[moduleId] || []).filter(t => t.id !== id) } }));
  },

  getTemplate: async (id) => {
    try {
      return await customModulesAPI.getTemplate(id);
    } catch {
      return null;
    }
  },

  duplicateTemplate: async (moduleId, templateId) => {
    const source = await customModulesAPI.getTemplate(templateId);
    if (!source) throw new Error('Formulario no encontrado');
    const duplicate = await customModulesAPI.createTemplate(moduleId, {
      moduleId,
      name: `${source.name} (copia)`,
      isActive: true,
      requiredTags: source.requiredTags,
      defaultTags: source.defaultTags,
      fields: source.fields,
      sections: source.sections,
      relatedLists: source.relatedLists,
    });
    set(s => ({ templates: { ...s.templates, [moduleId]: [duplicate, ...(s.templates[moduleId] || [])] } }));
    return duplicate;
  },

  fetchActiveTemplateCount: async (moduleId) => {
    const res = await fetch(`/api/custom-modules/${moduleId}/active-template-count`, { credentials: 'include' });
    if (!res.ok) throw new Error('Failed to fetch count');
    return res.json();
  },

  records: {},
  fetchRecords: async (moduleId) => {
    const records = await customModulesAPI.listRecords(moduleId);
    set(s => ({ records: { ...s.records, [moduleId]: records } }));
  },

  createRecord: async (moduleId, data) => {
    const record = await customModulesAPI.createRecord(moduleId, data);
    set(s => ({ records: { ...s.records, [moduleId]: [record, ...(s.records[moduleId] || [])] } }));
    return record;
  },

  updateRecord: async (id, updates) => {
    const record = await customModulesAPI.updateRecord(id, updates);
    set(s => {
      const newRecords = { ...s.records };
      for (const modId of Object.keys(newRecords)) {
        newRecords[modId] = newRecords[modId].map(r => r.id === id ? { ...r, ...record } : r);
      }
      return { records: newRecords };
    });
  },

  deleteRecord: async (id, moduleId) => {
    await customModulesAPI.deleteRecord(id);
    set(s => ({ records: { ...s.records, [moduleId]: (s.records[moduleId] || []).filter(r => r.id !== id) } }));
  },

  profilePermissions: {},
  fetchProfilePermissions: async (profileId) => {
    const perms = await customModulesAPI.getProfileModulePermissions(profileId);
    set(s => ({ profilePermissions: { ...s.profilePermissions, [profileId]: perms } }));
  },

  upsertProfilePermission: async (data) => {
    const perm = await customModulesAPI.upsertProfileModulePermission(data);
    set(s => {
      const existing = s.profilePermissions[data.profileId] || [];
      const idx = existing.findIndex(p => p.moduleId === data.moduleId);
      const updated = idx >= 0 ? existing.map((p, i) => i === idx ? perm : p) : [...existing, perm];
      return { profilePermissions: { ...s.profilePermissions, [data.profileId]: updated } };
    });
  },

  accessRuleConfigs: {},
  fetchAccessRuleConfigs: async (accessRuleId) => {
    const configs = await customModulesAPI.getAccessRuleModuleConfigs(accessRuleId);
    set(s => ({ accessRuleConfigs: { ...s.accessRuleConfigs, [accessRuleId]: configs } }));
  },

  upsertAccessRuleConfig: async (data) => {
    const config = await customModulesAPI.upsertAccessRuleModuleConfig(data);
    set(s => {
      const existing = s.accessRuleConfigs[data.accessRuleId] || [];
      const idx = existing.findIndex(c => c.moduleId === data.moduleId);
      const updated = idx >= 0 ? existing.map((c, i) => i === idx ? config : c) : [...existing, config];
      return { accessRuleConfigs: { ...s.accessRuleConfigs, [data.accessRuleId]: updated } };
    });
  },

  fieldDefinitions: {},
  fetchFieldDefinitions: async (moduleId) => {
    const resp = await fetch(`/api/custom-modules/${moduleId}/fields`, { credentials: 'include' });
    if (!resp.ok) throw new Error('Failed to fetch fields');
    const fields = await resp.json();
    set(s => ({ fieldDefinitions: { ...s.fieldDefinitions, [moduleId]: fields } }));
  },

  updateFieldDefinition: async (id, updates, moduleId) => {
    const resp = await fetch(`/api/module-fields/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(updates),
    });
    if (!resp.ok) throw new Error('Failed to update field');
    const updated = await resp.json();
    set(s => ({
      fieldDefinitions: {
        ...s.fieldDefinitions,
        [moduleId]: (s.fieldDefinitions[moduleId] || []).map(f => f.id === id ? { ...f, ...updated } : f),
      },
    }));
  },

  deleteFieldDefinition: async (id, moduleId) => {
    const resp = await fetch(`/api/module-fields/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (!resp.ok) {
      const err = await resp.json();
      throw new Error(err.message || 'Failed to delete field');
    }
    set(s => ({
      fieldDefinitions: {
        ...s.fieldDefinitions,
        [moduleId]: (s.fieldDefinitions[moduleId] || []).filter(f => f.id !== id),
      },
    }));
  },

  bulkDeleteUnusedFields: async (moduleId) => {
    const resp = await fetch(`/api/custom-modules/${moduleId}/fields/bulk-delete-unused`, {
      method: 'POST',
      credentials: 'include',
    });
    if (!resp.ok) throw new Error('Failed to bulk delete unused fields');
    const result = await resp.json();
    const { fetchFieldDefinitions } = get();
    await fetchFieldDefinitions(moduleId);
    return result;
  },

  getFieldUsageDetails: async (fieldId) => {
    const resp = await fetch(`/api/module-fields/${fieldId}/usage`, { credentials: 'include' });
    if (!resp.ok) throw new Error('Failed to fetch field usage');
    return await resp.json();
  },
}));
