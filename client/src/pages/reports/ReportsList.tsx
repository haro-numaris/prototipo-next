import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Select, Button, Tag } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { DefaultTable, DefaultTableColumn } from '../../components/common/DefaultTable';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

interface ReportItem {
  id: string;
  name: string;
  status: string;
  type: string;
  requestDate: string;
  user: string;
  configuration: string;
}

const DEMO_REPORTS: ReportItem[] = [
  { id: 'rpt-1', name: 'Análisis Diario Flota Completa', status: 'Generado', type: 'Resumen Diario', requestDate: '10/12/2024, 09:15:32 AM', user: 'usuario@email.com', configuration: '8 unidades, 09/12/2024' },
  { id: 'rpt-2', name: 'Conectividad Flota Completa', status: 'En proceso', type: 'Conectividad', requestDate: '11/12/2024, 10:30:22 AM', user: 'usuario@email.com', configuration: '8 unidades, 10/12/2024 - 11/12/2024' },
  { id: 'rpt-3', name: 'Movimientos Zona Norte', status: 'Generado', type: 'Traslados y Paradas', requestDate: '10/12/2024, 08:45:18 AM', user: 'usuario@email.com', configuration: '5 unidades, 08/12/2024 - 09/12/2024' },
  { id: 'rpt-4', name: 'Posiciones Unidades Críticas', status: 'Generado', type: 'Última Ubicación', requestDate: '09/12/2024, 04:30:45 PM', user: 'usuario@email.com', configuration: '3 unidades, 02/12/2024 - 08/12/2024' },
  { id: 'rpt-5', name: 'Historial Sensores Temperatura', status: 'Generado', type: 'Historial', requestDate: '12/12/2024, 11:20:15 AM', user: 'admin@empresa.com', configuration: '4 unidades, 05/12/2024 - 11/12/2024' },
  { id: 'rpt-6', name: 'Condiciones Críticas Semanal', status: 'Error', type: 'Condiciones', requestDate: '11/12/2024, 02:45:30 PM', user: 'admin@empresa.com', configuration: '6 unidades, 04/12/2024 - 10/12/2024' },
  { id: 'rpt-7', name: 'Traslados Zona Sur Mensual', status: 'En cola', type: 'Traslados y Paradas', requestDate: '12/12/2024, 01:30:12 PM', user: 'supervisor@empresa.c...', configuration: '5 unidades, 12/11/2024 - 12/12/2024' },
  { id: 'rpt-8', name: 'Conectividad Nocturna', status: 'En cola', type: 'Conectividad', requestDate: '12/12/2024, 04:22:33 PM', user: 'analista@datos.com', configuration: '8 unidades, 11/12/2024 - 12/12/2024' },
  { id: 'rpt-9', name: 'Reporte Mensual', status: 'Tiempo excedido', type: 'Resumen Mensual', requestDate: '13/12/2024, 10:00:00 AM', user: 'usuario@email.com', configuration: '1 unidad, 13/12/2024' },
];

const statusConfig: Record<string, { color: string; bg: string; border: string }> = {
  'Generado': { color: '#389e0d', bg: '#f6ffed', border: '#b7eb8f' },
  'En proceso': { color: '#1867FF', bg: '#e6f0ff', border: '#91caff' },
  'Error': { color: '#cf1322', bg: '#fff1f0', border: '#ffa39e' },
  'En cola': { color: '#d4b106', bg: '#fffbe6', border: '#ffe58f' },
  'Tiempo excedido': { color: '#cf1322', bg: '#fff1f0', border: '#ffa39e' },
};

const ReportsList: React.FC = () => {
  const navigate = useNavigate();
  const [userFilter, setUserFilter] = useState<string>('all');

  const filteredData = userFilter === 'all'
    ? DEMO_REPORTS
    : DEMO_REPORTS.filter(r => r.user === userFilter);

  const uniqueUsers = Array.from(new Set(DEMO_REPORTS.map(r => r.user)));

  const columns: DefaultTableColumn<ReportItem>[] = [
    {
      key: 'name',
      title: 'Nombre',
      dataIndex: 'name',
      width: 240,
      isLink: true,
      sortable: true,
    },
    {
      key: 'status',
      title: 'Estado',
      dataIndex: 'status',
      width: 140,
      render: (value: string) => {
        const config = statusConfig[value] || statusConfig['En proceso'];
        if (value === 'En proceso') {
          return (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: config.color, animation: 'pulse 1.5s infinite' }} />
              <span style={{ color: config.color, fontWeight: 500, fontSize: 13 }}>{value}</span>
            </span>
          );
        }
        return (
          <Tag
            style={{
              color: config.color,
              background: config.bg,
              borderColor: config.border,
              borderRadius: 4,
              fontWeight: 500,
              fontSize: 12,
            }}
            data-testid={`tag-status-${value}`}
          >
            {value}
          </Tag>
        );
      },
      filters: [
        { text: 'Generado', value: 'Generado' },
        { text: 'En proceso', value: 'En proceso' },
        { text: 'Error', value: 'Error' },
        { text: 'En cola', value: 'En cola' },
        { text: 'Tiempo excedido', value: 'Tiempo excedido' },
      ],
      onFilter: (value: string, record: ReportItem) => record.status === value,
    },
    {
      key: 'type',
      title: 'Tipo',
      dataIndex: 'type',
      width: 160,
      sortable: true,
    },
    {
      key: 'requestDate',
      title: 'Fecha Solicitud',
      dataIndex: 'requestDate',
      width: 200,
      sortable: true,
    },
    {
      key: 'user',
      title: 'Usuario',
      dataIndex: 'user',
      width: 200,
    },
    {
      key: 'configuration',
      title: 'Configuración',
      dataIndex: 'configuration',
      width: 260,
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }} data-testid="reports-list-page">
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title="Reportes"
          extraAction={
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Select
                value={userFilter}
                onChange={setUserFilter}
                style={{ width: 200 }}
                data-testid="select-user-filter"
              >
                <Select.Option value="all">Todos los usuarios</Select.Option>
                {uniqueUsers.map(u => (
                  <Select.Option key={u} value={u}>{u}</Select.Option>
                ))}
              </Select>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                data-testid="button-create-report"
                disabled
              >
                Crear reporte
              </Button>
            </div>
          }
        />
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: '0 24px 24px 24px' }}>
        <ModulePanel>
          <DefaultTable
            columns={columns}
            data={filteredData}
            rowKey="id"
            onRowClick={(record) => navigate(`/reportes/${record.id}`)}
            emptyTitle="No hay reportes"
            emptyDescription="Aún no se han generado reportes."
            paginationItemName="Reportes"
          />
        </ModulePanel>
      </div>
    </div>
  );
};

export default ReportsList;
