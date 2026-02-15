import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Typography, Tag, Button, Dropdown } from 'antd';
import { ArrowLeftOutlined, MoreOutlined } from '@ant-design/icons';
import { DefaultTable, DefaultTableColumn } from '../../components/common/DefaultTable';
import { ModulePageHeader } from '../../components/common/ModuleComponents';

const { Text } = Typography;

interface ReportRecord {
  id: string;
  status: string;
  unit: string;
  startDetected: string;
  lastUpdate: string;
  duration: string;
  endDetected: string;
  locationStart: string;
  locationEnd: string;
}

interface ReportData {
  id: string;
  name: string;
  type: string;
  executionDate: string;
  availableUntil: string;
  totalRecords: number;
  inProgress: number;
  finished: number;
  noCondition: number;
  dateRange: string;
  records: ReportRecord[];
}

const DEMO_REPORT_DATA: Record<string, ReportData> = {
  'rpt-1': {
    id: 'rpt-1',
    name: 'Análisis Diario Flota Completa',
    type: 'Resumen Diario',
    executionDate: '10/12/2024, 09:15:32 AM',
    availableUntil: '18/12/2025',
    totalRecords: 14,
    inProgress: 2,
    finished: 5,
    noCondition: 7,
    dateRange: '09/12/2024',
    records: [
      { id: 'r1', status: 'En curso', unit: 'T-1-124', startDetected: '18-11-2025, 10:00 AM', lastUpdate: '18-11-2025, 10:00 AM', duration: '4 días', endDetected: '—', locationStart: 'Lagos de Moreno, JAL', locationEnd: 'Lagos de Moreno, JAL' },
      { id: 'r2', status: 'En curso', unit: 'VAN-003', startDetected: '18-11-2025, 05:00 AM', lastUpdate: '18-11-2025, 05:00 AM', duration: '2 hrs', endDetected: '—', locationStart: 'Cuernavaca, MOR', locationEnd: 'Cuernavaca, MOR' },
      { id: 'r3', status: 'Finalizado', unit: 'VAN-003', startDetected: '18-11-2025, 04:00 AM', lastUpdate: '—', duration: '5 min', endDetected: '18-11-2025, 04:00 AM', locationStart: 'Puebla, PUE', locationEnd: 'Puebla, PUE' },
      { id: 'r4', status: 'Finalizado', unit: 'R-1-201', startDetected: '18-11-2025, 08:30 AM', lastUpdate: '—', duration: '55 min', endDetected: '18-11-2025, 08:30 AM', locationStart: 'Monterrey, NL', locationEnd: 'Monterrey, NL' },
      { id: 'r5', status: 'Finalizado', unit: 'CAR-007', startDetected: '18-11-2025, 09:00 AM', lastUpdate: '—', duration: '34 seg', endDetected: '18-11-2025, 09:00 AM', locationStart: 'Saltillo, COAH', locationEnd: 'Saltillo, COAH' },
      { id: 'r6', status: 'Finalizado', unit: 'R-1-201', startDetected: '17-11-2025, 10:00 AM', lastUpdate: '—', duration: '2 h 40m', endDetected: '17-11-2025, 10:00 AM', locationStart: 'Monclova, COAH', locationEnd: 'Monclova, COAH' },
      { id: 'r7', status: 'Finalizado', unit: 'R-1-201', startDetected: '05-11-2025, 10:00 AM', lastUpdate: '—', duration: '9 min', endDetected: '05-11-2025, 10:00 AM', locationStart: 'Monterrey, NL', locationEnd: 'Monterrey, NL' },
      { id: 'r8', status: 'Fin sin condición detectada', unit: 'CAR-007', startDetected: '10-10-2025, 10:00 AM', lastUpdate: '—', duration: '—', endDetected: '10-10-2025, 10:00 AM', locationStart: 'Linares, NL', locationEnd: 'Linares, NL' },
      { id: 'r9', status: 'Fin sin condición detectada', unit: 'VAN-003', startDetected: '18-11-2025, 09:00 AM', lastUpdate: '18-11-2025, 09:20 AM', duration: '—', endDetected: '1/08/2025', locationStart: 'Querétaro, QRO', locationEnd: 'Querétaro, QRO' },
      { id: 'r10', status: 'Fin sin condición detectada', unit: 'R-1-201', startDetected: '18-11-2025, 10:00 AM', lastUpdate: '18-11-2025, 10:00 AM', duration: '—', endDetected: '3/08/2025', locationStart: 'Celaya, GTO', locationEnd: 'Celaya, GTO' },
      { id: 'r11', status: 'Fin sin condición detectada', unit: 'R-1-201', startDetected: '18-11-2025, 10:00 AM', lastUpdate: '—', duration: '—', endDetected: '2/08/2025', locationStart: 'Celaya, GTO', locationEnd: 'Celaya, GTO' },
      { id: 'r12', status: 'Fin sin condición detectada', unit: 'CAR-007', startDetected: '18-11-2025, 10:00 AM', lastUpdate: '—', duration: '—', endDetected: '3/8/2025', locationStart: 'Irapuato, GTO', locationEnd: 'Irapuato, GTO' },
      { id: 'r13', status: 'Fin sin condición detectada', unit: 'CAR-007', startDetected: '18-11-2025, 10:00 AM', lastUpdate: '—', duration: '—', endDetected: '1/8/2025', locationStart: 'León, GTO', locationEnd: 'León, GTO' },
      { id: 'r14', status: 'Fin sin condición detectada', unit: 'VAN-003', startDetected: '18-11-2025, 10:00 AM', lastUpdate: '—', duration: '—', endDetected: '1/8/2025', locationStart: 'Guadalajara, JAL', locationEnd: 'Guadalajara, JAL' },
    ],
  },
};

const statusColors: Record<string, string> = {
  'En curso': '#1867FF',
  'Finalizado': '#3F3F3F',
  'Fin sin condición detectada': '#3F3F3F',
};

const ReportDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const report = id ? DEMO_REPORT_DATA[id] : null;

  if (!report) {
    const fallback: ReportData = {
      id: id || 'unknown',
      name: 'Reporte',
      type: 'Resumen',
      executionDate: '—',
      availableUntil: '—',
      totalRecords: 0,
      inProgress: 0,
      finished: 0,
      noCondition: 0,
      dateRange: '—',
      records: [],
    };
    return renderReport(fallback, navigate);
  }

  return renderReport(report, navigate);
};

function renderReport(report: ReportData, navigate: ReturnType<typeof useNavigate>) {
  const columns: DefaultTableColumn<ReportRecord>[] = [
    {
      key: 'status',
      title: 'Estado',
      dataIndex: 'status',
      width: 100,
      sortable: true,
      render: (value: string) => (
        <Text style={{ color: statusColors[value] || '#3F3F3F', fontSize: 13 }}>{value}</Text>
      ),
      filters: [
        { text: 'En curso', value: 'En curso' },
        { text: 'Finalizado', value: 'Finalizado' },
        { text: 'Fin sin condición detectada', value: 'Fin sin condición detectada' },
      ],
      onFilter: (value: string, record: ReportRecord) => record.status === value,
    },
    {
      key: 'unit',
      title: 'Unidad',
      dataIndex: 'unit',
      width: 120,
      sortable: true,
      render: (value: string) => (
        <Text strong style={{ fontSize: 13 }}>{value}</Text>
      ),
      filters: Array.from(new Set(report.records.map(r => r.unit))).map(u => ({ text: u, value: u })),
      onFilter: (value: string, record: ReportRecord) => record.unit === value,
    },
    {
      key: 'startDetected',
      title: 'Inicio detectado',
      dataIndex: 'startDetected',
      width: 180,
      sortable: true,
    },
    {
      key: 'lastUpdate',
      title: 'Última actualización',
      dataIndex: 'lastUpdate',
      width: 180,
      sortable: true,
    },
    {
      key: 'duration',
      title: 'Duración Aproximada',
      dataIndex: 'duration',
      width: 160,
      sortable: true,
    },
    {
      key: 'endDetected',
      title: 'Fin detectado',
      dataIndex: 'endDetected',
      width: 160,
      sortable: true,
    },
    {
      key: 'locationStart',
      title: 'Ubicación',
      dataIndex: 'locationStart',
      width: 180,
      render: (value: string) => (
        <Text style={{ color: '#1867FF', fontSize: 13 }}>{value}</Text>
      ),
    },
    {
      key: 'locationEnd',
      title: 'Ubicación',
      dataIndex: 'locationEnd',
      width: 180,
      render: (value: string) => (
        <Text style={{ color: '#1867FF', fontSize: 13 }}>{value}</Text>
      ),
    },
  ];

  const menuItems = [
    { key: 'download', label: 'Descargar' },
    { key: 'duplicate', label: 'Duplicar' },
    { key: 'delete', label: 'Eliminar', danger: true },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }} data-testid="report-detail-page">
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title={
            <div>
              <div>{report.name}</div>
              <div style={{ fontSize: 13, fontWeight: 400, color: '#667085', marginTop: 2 }}>{report.type} / Fecha de ejecución: {report.executionDate}</div>
            </div>
          }
          backAction={() => navigate('/reportes')}
          extraAction={
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Text style={{ color: '#667085', fontSize: 13 }}>Disponible hasta: {report.availableUntil}</Text>
              <Button data-testid="button-save-template" disabled>Guardar como plantilla</Button>
              <Dropdown menu={{ items: menuItems }} trigger={['click']}>
                <Button icon={<MoreOutlined />} data-testid="button-more-options" />
              </Dropdown>
            </div>
          }
        />

        <div data-testid="report-summary-stats" style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '12px 0', borderBottom: '1px solid #f0f0f0', marginBottom: 0 }}>
          <StatBadge label="Total registros" value={report.totalRecords} />
          <StatBadge label="En curso" value={report.inProgress} />
          <StatBadge label="Finalizados" value={report.finished} />
          <StatBadge label="Fin sin condición detectada" value={report.noCondition} />
          <StatBadge label={`Fecha: ${report.dateRange}`} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Text style={{ fontSize: 13, color: '#667085' }}>{report.totalRecords} registros</Text>
            <Text style={{ fontSize: 13, color: '#667085' }}>Fecha: {report.dateRange}</Text>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Text style={{ fontSize: 12, color: '#667085' }}>Total unidades: {Array.from(new Set(report.records.map(r => r.unit))).length}</Text>
            <Text style={{ fontSize: 12, color: '#667085' }}>Total Km: -- km</Text>
            <Text style={{ fontSize: 12, color: '#667085' }}>Promedio diario: -- km</Text>
            <Text style={{ fontSize: 12, color: '#667085' }}>Vel. Máxima: -- km/h</Text>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '0 24px 24px 24px' }}>
        <DefaultTable
          columns={columns}
          data={report.records}
          rowKey="id"
          emptyTitle="Sin registros"
          emptyDescription="No se encontraron registros para este reporte."
          scrollX={1400}
        />
      </div>
    </div>
  );
}

const StatBadge: React.FC<{ label: string; value?: number }> = ({ label, value }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 12px', background: '#f5f5f5', borderRadius: 6, fontSize: 13 }}>
    {value !== undefined && <Text strong style={{ fontSize: 13 }}>{value}</Text>}
    <Text style={{ color: '#667085', fontSize: 13 }}>{label}</Text>
  </div>
);

export default ReportDetail;
