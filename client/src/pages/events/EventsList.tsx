import React, { useState, useMemo } from 'react';
import { Select, Tag } from 'antd';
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
  { id: 'evt-1', name: 'Exceso de velocidad', startDate: '22/01/24, 14:30', unitId: 'unit-1', unitLabel: 'Unidad 001', location: 'Anillo Perif. Nte. Manu...', status: 'Abierto', severity: 'Alta' },
  { id: 'evt-2', name: 'Entrada a zona restringida', startDate: '22/01/24, 13:15', unitId: 'unit-2', unitLabel: 'Unidad 002', location: '42 Wallaby Way, Sydney', status: 'Abierto', severity: 'Alta' },
  { id: 'evt-3', name: 'Temperatura de carga crítica', startDate: '21/01/24, 09:20', unitId: 'unit-3', unitLabel: 'Unidad 003', location: 'Bodega central - Ruta ...', status: 'Cerrado', severity: 'Media' },
  { id: 'evt-4', name: 'Exceso de velocidad', startDate: '23/01/24, 10:45', unitId: 'unit-4', unitLabel: 'Unidad 004', location: '90210 Sunset Bouleva...', status: 'Abierto', severity: 'Alta' },
  { id: 'evt-5', name: 'Parada prolongada sin autorización', startDate: '23/01/24, 16:20', unitId: 'unit-5', unitLabel: 'Unidad 005', location: 'Powell Street, San Fra...', status: 'Abierto', severity: 'Informativo' },
  { id: 'evt-6', name: 'Exceso de velocidad', startDate: '24/01/24, 08:15', unitId: 'unit-6', unitLabel: 'Unidad 006', location: 'Wisteria Lane, Fairview', status: 'Abierto', severity: 'Alta' },
  { id: 'evt-7', name: 'Temperatura de carga crítica', startDate: '24/01/24, 12:45', unitId: 'unit-7', unitLabel: 'Unidad 007', location: '1 Hacker Way, Menlo ...', status: 'Abierto', severity: 'Media' },
  { id: 'evt-8', name: 'Exceso de velocidad', startDate: '20/01/24, 15:30', unitId: 'unit-8', unitLabel: 'Unidad 008', location: '1600 Amphitheatre Pk...', status: 'Cerrado', severity: 'Alta' },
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
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [severityFilter, setSeverityFilter] = useState<string | undefined>(undefined);
  const [tagFilter, setTagFilter] = useState<string | undefined>(undefined);
  const pageSize = 10;

  const filteredEvents = useMemo(() => {
    let result = DEMO_EVENTS;
    if (statusFilter) {
      result = result.filter(e => e.status === statusFilter);
    }
    if (severityFilter) {
      result = result.filter(e => e.severity === severityFilter);
    }
    return result;
  }, [statusFilter, severityFilter, tagFilter]);

  const clearFilters = () => {
    setStatusFilter(undefined);
    setSeverityFilter(undefined);
    setTagFilter(undefined);
  };

  const hasActiveFilters = statusFilter || severityFilter || tagFilter;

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
        >
          <Select
            placeholder="Todos los estados"
            allowClear
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            style={{ width: 180 }}
            data-testid="filter-status"
          >
            <Select.Option value="Abierto">Abierto</Select.Option>
            <Select.Option value="Cerrado">Cerrado</Select.Option>
          </Select>
          <Select
            placeholder="Todas las severidades"
            allowClear
            value={severityFilter}
            onChange={(val) => setSeverityFilter(val)}
            style={{ width: 180 }}
            data-testid="filter-severity"
          >
            <Select.Option value="Alta">Alta</Select.Option>
            <Select.Option value="Media">Media</Select.Option>
            <Select.Option value="Informativo">Informativo</Select.Option>
          </Select>
          <Select
            placeholder="Todas las etiquetas"
            allowClear
            value={tagFilter}
            onChange={(val) => setTagFilter(val)}
            style={{ width: 180 }}
            data-testid="filter-tags"
          >
            <Select.Option value="velocidad">Velocidad</Select.Option>
            <Select.Option value="zona">Zona</Select.Option>
            <Select.Option value="temperatura">Temperatura</Select.Option>
          </Select>
          {hasActiveFilters && (
            <a
              onClick={clearFilters}
              style={{ color: '#1867FF', fontSize: 14, cursor: 'pointer', alignSelf: 'center' }}
              data-testid="button-clear-filters"
            >
              Limpiar todo
            </a>
          )}
        </ModulePageHeader>
      </div>

      <div style={{ padding: '0 24px 24px 24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <ModulePanel padding={0}>
          <DefaultTable
            columns={columns}
            data={filteredEvents}
            rowKey="id"
            onRowClick={(record) => navigate(`/eventos/${record.id}`)}
            emptyTitle="No hay eventos"
            emptyDescription="No se encontraron eventos registrados."
          />
        </ModulePanel>

        <TablePagination
          current={currentPage}
          pageSize={pageSize}
          total={filteredEvents.length}
          onChange={(page: number) => setCurrentPage(page)}
          itemName="Eventos"
        />
      </div>
    </div>
  );
};

export default EventsList;
