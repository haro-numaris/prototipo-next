import React, { useState } from 'react';
import { WarningOutlined, ExclamationCircleOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

interface EventItem {
  id: string;
  name: string;
  startDate: string;
  unitId: string;
  unitLabel: string;
  location: string;
  status: string;
  severity: string;
}

const DEMO_EVENTS: EventItem[] = [
  { id: 'evt-1', name: 'Exceso de velocidad', startDate: '22/01/25, 14:30', unitId: 'T-1-124', unitLabel: 'T-1-124', location: 'Anillo Perif. Nte. Manuel Gómez Morín 767, Monterrey', status: 'Abierto', severity: 'Alta' },
  { id: 'evt-2', name: 'Entrada a zona restringida', startDate: '22/01/25, 13:15', unitId: 'VAN-003', unitLabel: 'VAN-003', location: 'Zona Restringida Norte Industrial, Monterrey', status: 'Abierto', severity: 'Alta' },
  { id: 'evt-3', name: 'Temperatura de carga crítica', startDate: '21/01/25, 09:20', unitId: 'R-1-201', unitLabel: 'R-1-201', location: 'Bodega central - Ruta 85, Guadalupe', status: 'Cerrado', severity: 'Media' },
  { id: 'evt-4', name: 'Exceso de velocidad', startDate: '23/01/25, 10:45', unitId: 'T-2-125', unitLabel: 'T-2-125', location: 'Autopista México-Querétaro km 45', status: 'Abierto', severity: 'Alta' },
  { id: 'evt-5', name: 'Parada prolongada sin autorización', startDate: '23/01/25, 16:20', unitId: 'CAR-022', unitLabel: 'CAR-022', location: 'Av. Insurgentes Sur 1234, CDMX', status: 'Abierto', severity: 'Informativo' },
  { id: 'evt-6', name: 'Exceso de velocidad', startDate: '24/01/25, 08:15', unitId: 'T-3-126', unitLabel: 'T-3-126', location: 'Carretera Saltillo-Monterrey km 22', status: 'Abierto', severity: 'Alta' },
  { id: 'evt-7', name: 'Temperatura de carga crítica', startDate: '24/01/25, 12:45', unitId: 'R-2-202', unitLabel: 'R-2-202', location: 'Centro de distribución Norte, Monterrey', status: 'Abierto', severity: 'Media' },
  { id: 'evt-8', name: 'Exceso de velocidad', startDate: '20/01/25, 15:30', unitId: 'TRK-009', unitLabel: 'TRK-009', location: 'Autopista México-Querétaro km 78', status: 'Cerrado', severity: 'Alta' },
  { id: 'evt-9', name: 'Mantenimiento preventivo programado', startDate: '25/01/25, 09:00', unitId: 'TRK-001', unitLabel: 'TRK-001', location: 'Taller central - Av. Industrial 456, Monterrey', status: 'Abierto', severity: 'Informativo' },
];

const severityConfig: Record<string, { color: string; bg: string; label: string }> = {
  'Alta': { color: '#ff4d4f', bg: '#fff1f0', label: 'Alta' },
  'Media': { color: '#faad14', bg: '#fff7e6', label: 'Media' },
  'Informativo': { color: '#1890ff', bg: '#e6f7ff', label: 'Informativo' },
};

const getSeverityIcon = (severity: string) => {
  const config = severityConfig[severity];
  if (!config) return null;
  if (severity === 'Alta') {
    return <ExclamationCircleOutlined style={{ color: config.color, fontSize: 14 }} />;
  }
  if (severity === 'Media') {
    return <WarningOutlined style={{ color: config.color, fontSize: 14 }} />;
  }
  return <InfoCircleOutlined style={{ color: config.color, fontSize: 14 }} />;
};

const EventsList: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const columns: DefaultTableColumn<EventItem>[] = [
    {
      key: 'id',
      title: 'Identificador',
      dataIndex: 'id',
      width: 130,
      fixed: 'left',
      render: (id: string, record: EventItem) => (
        <a
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/eventos/${record.id}`);
          }}
          style={{
            color: '#1867FF',
            fontWeight: 500,
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={id}
          data-testid={`link-event-id-${record.id}`}
        >
          {id}
        </a>
      ),
    },
    {
      key: 'name',
      title: 'Evento',
      dataIndex: 'name',
      width: 250,
      filters: [
        { text: 'Exceso de velocidad', value: 'Exceso de velocidad' },
        { text: 'Entrada a zona restringida', value: 'Entrada a zona restringida' },
        { text: 'Temperatura de carga crítica', value: 'Temperatura de carga crítica' },
        { text: 'Parada prolongada sin autorización', value: 'Parada prolongada sin autorización' },
      ],
      onFilter: (value: any, record: EventItem) => record.name === value,
      render: (name: string, record: EventItem) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} data-testid={`text-event-name-${record.id}`}>
          <div style={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: `${severityConfig[record.severity]?.color || '#8c8c8c'}15`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            {getSeverityIcon(record.severity)}
          </div>
          <span style={{
            color: '#1D2939',
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }} title={name}>
            {name}
          </span>
        </div>
      ),
    },
    {
      key: 'startDate',
      title: 'Inicio del evento',
      dataIndex: 'startDate',
      width: 160,
      render: (date: string) => (
        <span style={{ color: '#3F3F3F' }} data-testid="text-event-start-date">
          {date}
        </span>
      ),
    },
    {
      key: 'unitLabel',
      title: 'Unidad',
      dataIndex: 'unitLabel',
      width: 140,
      render: (label: string, record: EventItem) => (
        <a
          onClick={(e) => {
            e.stopPropagation();
          }}
          style={{
            color: '#1867FF',
            fontWeight: 500,
          }}
          data-testid={`link-unit-${record.unitId}`}
        >
          {label}
        </a>
      ),
    },
    {
      key: 'location',
      title: 'Ubicación',
      dataIndex: 'location',
      width: 200,
      render: (loc: string) => (
        <span style={{
          color: '#3F3F3F',
          display: 'block',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }} title={loc} data-testid="text-event-location">
          {loc}
        </span>
      ),
    },
    {
      key: 'status',
      title: 'Estatus',
      dataIndex: 'status',
      width: 120,
      filters: [
        { text: 'Abierto', value: 'Abierto' },
        { text: 'Cerrado', value: 'Cerrado' },
      ],
      onFilter: (value: any, record: EventItem) => record.status === value,
      filterMultiple: false,
      render: (status: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }} data-testid={`text-status-${status.toLowerCase()}`}>
          <div style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: status === 'Abierto' ? '#52c41a' : '#8c8c8c',
          }} />
          <span style={{ color: status === 'Abierto' ? '#52c41a' : '#8c8c8c' }}>
            {status}
          </span>
        </div>
      ),
    },
    {
      key: 'severity',
      title: 'Severidad',
      dataIndex: 'severity',
      width: 150,
      filters: [
        { text: 'Alta', value: 'Alta' },
        { text: 'Media', value: 'Media' },
        { text: 'Informativo', value: 'Informativo' },
      ],
      onFilter: (value: any, record: EventItem) => record.severity === value,
      render: (severity: string) => {
        const config = severityConfig[severity] || { color: '#8c8c8c', bg: '#f5f5f5', label: severity };
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: config.bg,
              borderRadius: 999,
              padding: '4px 14px 4px 10px',
              whiteSpace: 'nowrap',
            }}
            data-testid={`severity-${severity.toLowerCase()}`}
          >
            <WarningOutlined style={{ color: config.color, fontSize: 14 }} />
            <span style={{ color: config.color, fontWeight: 500, fontSize: 13 }}>{config.label}</span>
          </span>
        );
      },
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title="Todos los eventos"
        />
      </div>

      <div style={{ padding: '0 24px 24px 24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <ModulePanel padding={0}>
          <DefaultTable
            columns={columns}
            data={DEMO_EVENTS}
            rowKey="id"
            onRowClick={(record) => navigate(`/eventos/${record.id}`)}
            emptyTitle="No hay eventos"
            emptyDescription="No se encontraron eventos registrados."
          />
        </ModulePanel>

        <TablePagination
          current={currentPage}
          pageSize={pageSize}
          total={DEMO_EVENTS.length}
          onChange={(page: number) => setCurrentPage(page)}
          itemName="Eventos"
        />
      </div>
    </div>
  );
};

export default EventsList;
