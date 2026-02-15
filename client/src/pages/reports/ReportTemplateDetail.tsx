import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Typography, Tag, Button, Dropdown } from 'antd';
import { MoreOutlined } from '@ant-design/icons';
import { DefaultTable, DefaultTableColumn } from '../../components/common/DefaultTable';
import { ModulePageHeader } from '../../components/common/ModuleComponents';

const { Text } = Typography;

interface TemplateData {
  id: string;
  name: string;
  type: string;
  dateConfig: string;
  units: number;
  tags: number;
  dateRange: string;
}

const DEMO_TEMPLATES: Record<string, TemplateData> = {
  'tpl-1': { id: 'tpl-1', name: 'Reporte Semanal Flota Completa', type: 'Resumen Diario', dateConfig: 'Personalizado', units: 8, tags: 3, dateRange: '02/12/2024 - 08/12/2024' },
  'tpl-2': { id: 'tpl-2', name: 'Transferencias Zona Norte', type: 'Traslados y Paradas', dateConfig: 'Última semana', units: 3, tags: 1, dateRange: '05/12/2024 - 12/12/2024' },
  'tpl-3': { id: 'tpl-3', name: 'Ubicaciones Mensual', type: 'Última Ubicación', dateConfig: 'Último mes', units: 4, tags: 2, dateRange: '12/11/2024 - 12/12/2024' },
  'tpl-4': { id: 'tpl-4', name: 'Historial de Sensores Flota Refrigeración', type: 'Historial', dateConfig: 'Personalizado', units: 3, tags: 2, dateRange: '01/12/2024 - 10/12/2024' },
};

interface EmptyRecord {
  id: string;
}

const ReportTemplateDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const template = id ? DEMO_TEMPLATES[id] : null;
  const data = template || { id: 'unknown', name: 'Plantilla', type: '—', dateConfig: '—', units: 0, tags: 0, dateRange: '—' };

  const columns: DefaultTableColumn<EmptyRecord>[] = [
    { key: 'status', title: 'Estado', dataIndex: 'status', width: 100, sortable: true },
    { key: 'unit', title: 'Unidad', dataIndex: 'unit', width: 120, sortable: true },
    { key: 'startDetected', title: 'Inicio detectado', dataIndex: 'startDetected', width: 180, sortable: true },
    { key: 'lastUpdate', title: 'Última actualización', dataIndex: 'lastUpdate', width: 180, sortable: true },
    { key: 'duration', title: 'Duración Aproximada', dataIndex: 'duration', width: 160, sortable: true },
    { key: 'endDetected', title: 'Fin detectado', dataIndex: 'endDetected', width: 160, sortable: true },
    { key: 'locationStart', title: 'Ubicación', dataIndex: 'locationStart', width: 180 },
    { key: 'locationEnd', title: 'Ubicación', dataIndex: 'locationEnd', width: 180 },
  ];

  const menuItems = [
    { key: 'edit', label: 'Editar' },
    { key: 'duplicate', label: 'Duplicar' },
    { key: 'delete', label: 'Eliminar', danger: true },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }} data-testid="template-detail-page">
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title={
            <div>
              <div>Plantilla: {data.name}</div>
              <div style={{ fontSize: 13, fontWeight: 400, color: '#667085', marginTop: 2 }}>{data.type}</div>
            </div>
          }
          backAction={() => navigate('/reportes/plantillas')}
          extraAction={
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Button data-testid="button-configuration" disabled>Configuración</Button>
              <Dropdown menu={{ items: menuItems }} trigger={['click']}>
                <Button icon={<MoreOutlined />} data-testid="button-template-more" />
              </Dropdown>
            </div>
          }
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 0', marginBottom: 0 }}>
          <Text style={{ fontSize: 13, color: '#667085' }}>Configuración:</Text>
          <Text style={{ fontSize: 13, color: '#3F3F3F' }}>Fecha: {data.dateConfig}</Text>
          <Text style={{ fontSize: 13, color: '#3F3F3F' }}>Unidades: {data.units}</Text>
          <Text style={{ fontSize: 13, color: '#3F3F3F' }}>Etiquetas: {data.tags}</Text>
          <Text style={{ fontSize: 13, color: '#1867FF', cursor: 'pointer' }} data-testid="link-view-config">Ver</Text>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Text style={{ fontSize: 13, color: '#667085' }}>0 registros</Text>
            <Text style={{ fontSize: 13, color: '#667085' }}>Fecha: {data.dateRange}</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Text style={{ fontSize: 12, color: '#667085' }}>Total unidades: {data.units}</Text>
            <Text style={{ fontSize: 12, color: '#667085' }}>Total Km: -- km</Text>
            <Text style={{ fontSize: 12, color: '#667085' }}>Promedio diario: -- km</Text>
            <Text style={{ fontSize: 12, color: '#667085' }}>Vel. Máxima: -- km/h</Text>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '0 24px 24px 24px', display: 'flex', flexDirection: 'column' }}>
        <DefaultTable
          columns={columns}
          data={[]}
          rowKey="id"
          emptyTitle="Estás visualizando la configuración de una plantilla"
          emptyDescription="Los resultados de la tabla se mostrarán una vez generado el reporte"
          scrollX={1400}
        />
      </div>
    </div>
  );
};

export default ReportTemplateDetail;
