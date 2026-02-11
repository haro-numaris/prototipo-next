import React, { useState } from 'react';
import { Typography, Button, Dropdown, message, Tooltip } from 'antd';
import { UploadOutlined, MoreOutlined, LoadingOutlined, DownloadOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { ModulePageHeader } from '../../components/common/ModuleComponents';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';
import { useMigrationStore, MigrationRecord } from '../../lib/migrationStore';
import { useABTest } from '../../lib/abTestContext';
import ImportModal from '../../components/common/ImportModal';
import { ABTestToggle } from '../../components/ABTestToggle';

const statusConfig: Record<string, { bg: string; color: string; icon?: boolean }> = {
  'Terminado': { bg: '#D1FAE5', color: '#065F46' },
  'En proceso': { bg: '#DBEAFE', color: '#1D4ED8', icon: true },
  'Cancelado': { bg: '#F3F4F6', color: '#374151' },
  'En cola': { bg: '#FEF9C3', color: '#854D0E' },
  'Finalizado': { bg: '#D1FAE5', color: '#065F46' },
  'Error': { bg: '#FEE2E2', color: '#991B1B' },
};

const formatDate = (dateString: string | null): string => {
  if (!dateString) return '-';
  return dateString;
};

const downloadErrorCSV = (record: MigrationRecord) => {
  const rows = [
    ['Unidad', 'Identificador de dispositivo', 'Error'],
    ['Camión-045', '123456789012345', 'IMEI duplicado en el sistema'],
    ['Unidad-102', '987654321098765', 'Fabricante no soportado: GARMIN'],
    ['Van-078', '111222333444555', 'Modelo no reconocido para TELTONIKA'],
  ];
  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `errores_importacion_${record.name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

const MigrationAssistant: React.FC = () => {
  const { flow } = useABTest();
  const { migrations, addMigration, updateMigrationStatus } = useMigrationStore();
  const [currentPage, setCurrentPage] = useState(1);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const pageSize = 10;

  const filteredMigrations = flow === 'B'
    ? migrations.filter(m => m.type !== 'Zonas')
    : migrations;

  const paginatedData = filteredMigrations.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleImportSuccess = (type: 'Zonas' | 'Unidades y dispositivos', totalRecords: number, importedRecords: number) => {
    const typeLabel = type === 'Zonas' ? 'zonas' : 'unidades y dispositivos';
    message.success(`Se ha iniciado la importación de las ${typeLabel} seleccionadas.`);
    const id = addMigration(type, totalRecords, 0);

    setTimeout(() => {
      updateMigrationStatus(id, 'En proceso');
    }, 5000);

    setTimeout(() => {
      updateMigrationStatus(id, 'Terminado', importedRecords);
    }, 10000);

    setImportModalOpen(false);
  };

  const columns: DefaultTableColumn<any>[] = [
    {
      key: 'name',
      title: 'Catálogo',
      dataIndex: 'name',
      width: 200,
      render: (_: any, record: MigrationRecord) => (
        <span data-testid={`text-name-${record.id}`} style={{ fontWeight: 500, color: '#1D2939' }}>
          {record.name}
        </span>
      ),
    },
    {
      key: 'type',
      title: 'Tipo',
      dataIndex: 'type',
      width: 250,
      render: (_: any, record: MigrationRecord) => (
        <span data-testid={`text-type-${record.id}`} style={{ color: '#3F3F3F', fontSize: 13 }}>
          {record.type}
        </span>
      ),
    },
    {
      key: 'status',
      title: 'Estado',
      dataIndex: 'status',
      width: 150,
      render: (_: any, record: MigrationRecord) => {
        const cfg = statusConfig[record.status] || { bg: '#F3F4F6', color: '#374151' };
        return (
          <span
            data-testid={`tag-status-${record.id}`}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '2px 10px', borderRadius: 999,
              background: cfg.bg, color: cfg.color,
              fontSize: 12, fontWeight: 500, border: 'none',
            }}
          >
            {cfg.icon && <LoadingOutlined spin style={{ fontSize: 10 }} />}
            {record.status}
          </span>
        );
      },
    },
    {
      key: 'records',
      title: 'Registros importados',
      dataIndex: 'importedRecords',
      width: 180,
      render: (_: any, record: MigrationRecord) => (
        <span data-testid={`text-records-${record.id}`} style={{ color: '#3F3F3F', fontSize: 13 }}>
          {record.importedRecords}/{record.totalRecords}
        </span>
      ),
    },
    {
      key: 'createdBy',
      title: 'Importado por',
      dataIndex: 'createdBy',
      width: 250,
      render: (_: any, record: MigrationRecord) => (
        <span data-testid={`text-createdby-${record.id}`} style={{ color: '#3F3F3F', fontSize: 13 }}>
          {record.createdBy}
        </span>
      ),
    },
    {
      key: 'createdAt',
      title: 'Fecha de importación',
      dataIndex: 'createdAt',
      width: 250,
      render: (_: any, record: MigrationRecord) => (
        <span data-testid={`text-date-${record.id}`} style={{ color: '#8c8c8c', fontSize: 13 }}>
          {formatDate(record.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      title: '',
      dataIndex: 'id',
      width: 50,
      render: (_: any, record: MigrationRecord) => {
        const allImported = record.importedRecords === record.totalRecords && record.totalRecords > 0;
        if (allImported) {
          return (
            <MoreOutlined style={{ color: '#d9d9d9', cursor: 'not-allowed', fontSize: 16 }} data-testid={`button-actions-${record.id}`} />
          );
        }
        const items: MenuProps['items'] = [
          {
            key: 'download-errors',
            icon: <DownloadOutlined />,
            label: 'Descargar errores de importación',
            onClick: () => downloadErrorCSV(record),
          },
        ];
        return (
          <Dropdown menu={{ items }} trigger={['click']}>
            <Button
              type="text"
              icon={<MoreOutlined style={{ fontSize: 16 }} />}
              size="small"
              data-testid={`button-actions-${record.id}`}
              onClick={e => e.stopPropagation()}
            />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div style={{ padding: 0, display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ overflow: 'auto', flex: 1, padding: '0' }}>
        <ModulePageHeader
          title="Importar datos"
          primaryAction={{
            label: 'Importar',
            icon: <UploadOutlined />,
            onClick: () => setImportModalOpen(true),
          }}
        />
        <div style={{ padding: '0 24px' }}>
          <DefaultTable
            columns={columns}
            data={paginatedData}
            rowKey="id"
            initialHiddenColumns={['type', 'createdBy']}
          />
          <TablePagination
            current={currentPage}
            pageSize={pageSize}
            total={filteredMigrations.length}
            onChange={setCurrentPage}
            itemName="Importaciones"
          />
        </div>
      </div>

      <ImportModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onSuccess={handleImportSuccess}
      />
      <ABTestToggle />
    </div>
  );
};

export default MigrationAssistant;
