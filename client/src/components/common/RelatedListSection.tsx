import React, { useEffect, useState, useMemo } from 'react';
import { Typography, Button, Table, Empty, Pagination, Tag } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useCustomModulesStore, RelatedListDefinition, ModuleRecordData } from '../../lib/customModulesStore';
import { useDemoAccess, DEMO_CONDUCTORES } from '../../lib/demoAccessContext';

const { Text } = Typography;

const sectionCardStyle: React.CSSProperties = {
  border: '1px solid #E4E7EC',
  borderRadius: 16,
  overflow: 'hidden',
  marginBottom: 24,
};

interface RelatedListSectionProps {
  rl: RelatedListDefinition;
  currentRecordId: string;
}

export function RelatedListSection({ rl, currentRecordId }: RelatedListSectionProps) {
  const navigate = useNavigate();
  const { records, fetchRecords, templates, fetchTemplates, modules } = useCustomModulesStore();
  const { canAccessModule, getVisibleRecords, getFieldPermission, isFieldVisible } = useDemoAccess();
  const [page, setPage] = useState(1);

  const srcModule = modules.find(m => m.id === rl.sourceModuleId);

  useEffect(() => {
    if (rl.sourceModuleId) {
      fetchRecords(rl.sourceModuleId);
      fetchTemplates(rl.sourceModuleId);
    }
  }, [rl.sourceModuleId]);

  if (rl.sourceModuleId && !canAccessModule(rl.sourceModuleId)) {
    return null;
  }

  if (rl.sourceModuleId && rl.sourceFieldKey && !isFieldVisible(rl.sourceModuleId, rl.sourceFieldKey)) {
    return null;
  }

  const sourceRecords = rl.sourceModuleId ? (records[rl.sourceModuleId] || []) : [];
  const sourceTemplates = rl.sourceModuleId ? (templates[rl.sourceModuleId] || []) : [];

  const sourceFields = (() => {
    if (sourceTemplates.length === 0) return [];
    const tmpl = sourceTemplates.find(t => t.isActive) || sourceTemplates[0];
    if (tmpl.sections && tmpl.sections.length > 0) {
      return tmpl.sections.flatMap((s: any) => s.fields.filter((f: any) => !f.locked));
    }
    return (tmpl.fields || []).filter((f: any) => !f.locked);
  })();

  const allRecordsForModule = useMemo(() => {
    if (!rl.sourceModuleId) return sourceRecords;
    const demoRecords = DEMO_CONDUCTORES.filter(d => d.moduleId === rl.sourceModuleId);
    if (demoRecords.length > 0) {
      return getVisibleRecords(rl.sourceModuleId, demoRecords);
    }
    return sourceRecords;
  }, [sourceRecords, rl.sourceModuleId, getVisibleRecords]);

  const filteredRecords = useMemo(() => {
    if (!rl.sourceFieldKey) return [];
    return allRecordsForModule.filter((r: any) => {
      const val = r.values?.[rl.sourceFieldKey];
      return val === currentRecordId;
    });
  }, [allRecordsForModule, rl.sourceFieldKey, currentRecordId]);

  const sortedRecords = useMemo(() => {
    if (!rl.sortBy) return filteredRecords;
    return [...filteredRecords].sort((a: any, b: any) => {
      const aVal = a.values?.[rl.sortBy!] ?? '';
      const bVal = b.values?.[rl.sortBy!] ?? '';
      const cmp = String(aVal).localeCompare(String(bVal));
      return rl.sortDir === 'desc' ? -cmp : cmp;
    });
  }, [filteredRecords, rl.sortBy, rl.sortDir]);

  const displayCols = rl.displayColumns.length > 0
    ? rl.displayColumns
    : sourceFields.slice(0, 4).map((f: any) => f.key);

  const visibleDisplayCols = displayCols.filter(colKey =>
    isFieldVisible(rl.sourceModuleId, colKey)
  );

  const columns = visibleDisplayCols.map(colKey => {
    const fieldDef = sourceFields.find((f: any) => f.key === colKey);
    return {
      title: fieldDef?.label || colKey,
      dataIndex: colKey,
      key: colKey,
      render: (_: any, rec: any) => {
        const val = rec.values?.[colKey];
        if (val === null || val === undefined || val === '') return <Text style={{ color: '#98A2B3' }}>—</Text>;
        if (typeof val === 'boolean') return val ? 'Sí' : 'No';
        if (Array.isArray(val)) return val.join(', ');
        return String(val);
      },
    };
  });

  const isSourceInactive = srcModule?.status === 'INACTIVE';

  return (
    <div style={sectionCardStyle} data-testid={`related-list-section-${rl.id}`}>
      <div style={{ padding: '20px 24px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text strong style={{ fontSize: 15, color: '#1D2939' }}>{srcModule?.moduleName || rl.title || 'Lista relacionada'}</Text>
          {srcModule && !isSourceInactive && (
            <Button
              size="small"
              icon={<PlusOutlined />}
              onClick={() => navigate(`/modulos/${rl.sourceModuleId}/registros/nuevo`)}
              data-testid={`button-new-related-record-${rl.id}`}
              style={{ color: '#1867FF', borderColor: '#1867FF' }}
            >
              {srcModule.recordName ? `Nuevo ${srcModule.recordName}` : 'Nuevo registro'}
            </Button>
          )}
        </div>
      </div>
      <div style={{ padding: '16px 24px 24px' }}>
        {isSourceInactive ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Tag color="default" style={{ borderRadius: 4 }}>Inactivo</Tag>
            <Text style={{ color: '#98A2B3' }}>
              El módulo origen está inactivo. Actívalo para ver los registros relacionados.
            </Text>
          </div>
        ) : filteredRecords.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={<Text style={{ color: '#98A2B3' }}>Sin registros relacionados</Text>}
          />
        ) : (
          <>
            <Table
              dataSource={sortedRecords.slice((page - 1) * rl.pageSize, page * rl.pageSize)}
              columns={columns}
              rowKey="id"
              size="middle"
              pagination={false}
              onRow={(rec: any) => ({
                style: { cursor: 'pointer' },
                onClick: () => navigate(`/modulos/${rl.sourceModuleId}/registros/${rec.id}`),
              })}
              data-testid={`table-related-list-${rl.id}`}
              style={{ marginBottom: sortedRecords.length > rl.pageSize ? 16 : 0 }}
            />
            {sortedRecords.length > rl.pageSize && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
                <Text style={{ color: '#667085', fontSize: 13 }}>
                  {(page - 1) * rl.pageSize + 1} - {Math.min(page * rl.pageSize, sortedRecords.length)} {rl.title}
                </Text>
                <Pagination
                  current={page}
                  total={sortedRecords.length}
                  pageSize={rl.pageSize}
                  onChange={setPage}
                  size="small"
                  showSizeChanger={false}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

interface AutoRelatedListsProps {
  targetModuleId: string;
  currentRecordId: string;
  excludeRelatedListIds?: string[];
}

export function AutoRelatedLists({ targetModuleId, currentRecordId, excludeRelatedListIds }: AutoRelatedListsProps) {
  const { modules, fetchModules, templates, fetchTemplates } = useCustomModulesStore();
  const { canAccessModule } = useDemoAccess();

  useEffect(() => {
    fetchModules();
  }, []);

  useEffect(() => {
    modules.forEach(m => {
      if (!templates[m.id]) {
        fetchTemplates(m.id);
      }
    });
  }, [modules]);

  const relatedLists = useMemo(() => {
    const excluded = new Set(excludeRelatedListIds || []);
    const results: RelatedListDefinition[] = [];
    for (const mod of modules) {
      if (!canAccessModule(mod.id)) continue;
      const modTemplates = templates[mod.id] || [];
      for (const tmpl of modTemplates) {
        if (!tmpl.isActive) continue;
        const rls = (tmpl.relatedLists || []) as RelatedListDefinition[];
        for (const rl of rls) {
          if (rl.isActive && rl.sourceModuleId === targetModuleId && !excluded.has(rl.id)) {
            results.push(rl);
          }
        }

        const allFields: any[] = tmpl.sections && tmpl.sections.length > 0
          ? tmpl.sections.flatMap((s: any) => s.fields || [])
          : (tmpl.fields || []);

        for (const field of allFields) {
          if (field.type === 'related_module' && field.settings?.linkedModule === targetModuleId) {
            const existsAlready = results.some(r => r.sourceModuleId === mod.id && r.sourceFieldKey === field.key);
            if (!existsAlready) {
              results.push({
                id: `auto-${mod.id}-${field.key}`,
                title: mod.moduleName,
                sourceModuleId: mod.id,
                sourceFieldKey: field.key,
                displayColumns: [],
                pageSize: 5,
                isActive: true,
                order: results.length,
              });
            }
          }
        }
      }
    }
    return results.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [modules, templates, targetModuleId, excludeRelatedListIds]);

  if (relatedLists.length === 0) return null;

  return (
    <>
      {relatedLists.map(rl => (
        <RelatedListSection key={rl.id} rl={rl} currentRecordId={currentRecordId} />
      ))}
    </>
  );
}
