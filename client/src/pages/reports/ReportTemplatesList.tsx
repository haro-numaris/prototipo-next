import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from 'antd';
import { DefaultTable, DefaultTableColumn } from '../../components/common/DefaultTable';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

interface TemplateItem {
  id: string;
  name: string;
  type: string;
  units: number;
  lastExecution: string;
  createdBy: string;
}

const DEMO_TEMPLATES: TemplateItem[] = [
  { id: 'tpl-1', name: 'Reporte Semanal Flota Completa', type: 'Resumen Diario', units: 8, lastExecution: '08/12/2024, 02:30:15 PM', createdBy: 'usuario@email.com' },
  { id: 'tpl-2', name: 'Transferencias Zona Norte', type: 'Traslados y Paradas', units: 3, lastExecution: '05/12/2024, 09:45:22 AM', createdBy: 'usuario@email.com' },
  { id: 'tpl-3', name: 'Ubicaciones Mensual', type: 'Última Ubicación', units: 4, lastExecution: '01/12/2024, 11:20:45 AM', createdBy: 'usuario@email.com' },
  { id: 'tpl-4', name: 'Historial de Sensores Flota Refrigeración', type: 'Historial', units: 3, lastExecution: '10/12/2024, 03:15:30 PM', createdBy: 'usuario@email.com' },
];

const ReportTemplatesList: React.FC = () => {
  const navigate = useNavigate();

  const columns: DefaultTableColumn<TemplateItem>[] = [
    {
      key: 'name',
      title: 'Nombre',
      dataIndex: 'name',
      width: 280,
      isLink: true,
      sortable: true,
    },
    {
      key: 'type',
      title: 'Tipo',
      dataIndex: 'type',
      width: 180,
      sortable: true,
    },
    {
      key: 'units',
      title: 'Unidades',
      dataIndex: 'units',
      width: 100,
      sortable: true,
    },
    {
      key: 'lastExecution',
      title: 'Última ejecución',
      dataIndex: 'lastExecution',
      width: 220,
      sortable: true,
    },
    {
      key: 'createdBy',
      title: 'Creado por',
      dataIndex: 'createdBy',
      width: 200,
    },
    {
      key: 'generate',
      title: 'Generar',
      dataIndex: 'id',
      width: 140,
      render: (_: any) => (
        <Button
          type="primary"
          size="small"
          style={{ borderRadius: 4, fontWeight: 500 }}
          data-testid="button-generate-report"
          disabled
        >
          Crear reporte
        </Button>
      ),
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }} data-testid="templates-list-page">
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader title="Plantillas" />
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: '0 24px 24px 24px' }}>
        <ModulePanel>
          <DefaultTable
            columns={columns}
            data={DEMO_TEMPLATES}
            rowKey="id"
            onRowClick={(record) => navigate(`/reportes/plantillas/${record.id}`)}
            emptyTitle="No hay plantillas"
            emptyDescription="Aún no se han creado plantillas de reportes."
            paginationItemName="Plantillas"
          />
        </ModulePanel>
      </div>
    </div>
  );
};

export default ReportTemplatesList;
