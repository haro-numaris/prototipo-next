import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Select, Button, Tag, Modal, Input, Collapse, Dropdown, message } from 'antd';
import { PlusOutlined, CheckCircleFilled, CalendarOutlined, CarOutlined, LeftOutlined, RightOutlined, CloseOutlined, MoreOutlined, DownloadOutlined, EditOutlined, DeleteOutlined, BellOutlined } from '@ant-design/icons';
import { Wifi, AlertTriangle, Camera, MapPin, ArrowLeftRight } from 'lucide-react';
import { DefaultTable, DefaultTableColumn } from '../../components/common/DefaultTable';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { Typography } from 'antd';

const { Text } = Typography;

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

const REPORT_TYPES = [
  { key: 'resumen_diario', label: 'Resumen Diario', description: 'Resumen completo de actividades de la flota por día', icon: CalendarOutlined, isAntd: true },
  { key: 'traslados_paradas', label: 'Traslados y Paradas', description: 'Análisis detallado de movimientos y tiempos de parada', icon: ArrowLeftRight, isAntd: false },
  { key: 'ultima_ubicacion', label: 'Última Ubicación', description: 'Posición actual y estado de todas las unidades', icon: MapPin, isAntd: false },
  { key: 'conectividad', label: 'Conectividad', description: 'Estado de comunicación y conectividad de la flota', icon: Wifi, isAntd: false },
  { key: 'condiciones', label: 'Condiciones', description: 'Monitoreo de condiciones y alertas de sensores', icon: AlertTriangle, isAntd: false },
  { key: 'snapshot', label: 'Snapshot', description: 'Instantánea del estado actual con datos de sensores', icon: Camera, isAntd: false },
];

const STEP_LABELS = ['Tipo de reporte', 'Resumen de configuración', 'Confirmación'];

const StepIndicator: React.FC<{ current: number }> = ({ current }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 24 }}>
    {STEP_LABELS.map((label, idx) => {
      const completed = idx < current;
      const active = idx === current;
      return (
        <React.Fragment key={idx}>
          {idx > 0 && (
            <div style={{ width: 60, height: 2, background: completed ? '#1867FF' : '#E4E7EC', margin: '0 4px' }} />
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {completed ? (
              <CheckCircleFilled style={{ fontSize: 22, color: '#1867FF' }} />
            ) : (
              <div style={{
                width: 22, height: 22, borderRadius: '50%',
                background: active ? '#1867FF' : '#fff',
                border: active ? 'none' : '2px solid #D0D5DD',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 600,
                color: active ? '#fff' : '#667085',
              }}>
                {idx + 1}
              </div>
            )}
            <span style={{ fontSize: 13, fontWeight: active ? 600 : 400, color: active ? '#1D2939' : completed ? '#1867FF' : '#667085', whiteSpace: 'nowrap' }}>
              {label}
            </span>
          </div>
        </React.Fragment>
      );
    })}
  </div>
);

const CreateReportModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const [step, setStep] = useState(0);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState('today');
  const [unitsFilter, setUnitsFilter] = useState('all');
  const [reportName, setReportName] = useState('');

  const selectedTypeObj = REPORT_TYPES.find(t => t.key === selectedType);

  const generatedName = useMemo(() => {
    if (!selectedTypeObj) return '';
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    return `${selectedTypeObj.label.replace(/\s+/g, '_')}_${mm}${dd}_${hh}${min}`;
  }, [selectedTypeObj]);

  const handleNext = () => {
    if (step === 0 && !selectedType) return;
    if (step === 1) {
      setReportName(generatedName);
    }
    setStep(s => s + 1);
  };

  const handleBack = () => setStep(s => s - 1);

  const handleGenerate = () => {
    message.success('Reporte solicitado exitosamente');
    onClose();
    setStep(0);
    setSelectedType(null);
    setDateFilter('today');
    setUnitsFilter('all');
    setReportName('');
  };

  const handleCancel = () => {
    onClose();
    setStep(0);
    setSelectedType(null);
    setDateFilter('today');
    setUnitsFilter('all');
    setReportName('');
  };

  const dateLabel = dateFilter === 'today' ? 'Hoy' : dateFilter === 'yesterday' ? 'Ayer' : dateFilter === 'last7' ? 'Últimos 7 días' : 'Últimos 30 días';

  return (
    <Modal
      open={open}
      onCancel={handleCancel}
      footer={null}
      title={null}
      closable={false}
      width={720}
      centered
      destroyOnClose
      data-testid="modal-create-report"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <span style={{ fontSize: 18, fontWeight: 600, color: '#1D2939' }}>Crear reporte</span>
        <CloseOutlined onClick={handleCancel} style={{ fontSize: 16, color: '#98A2B3', cursor: 'pointer' }} data-testid="button-close-modal" />
      </div>

      <StepIndicator current={step} />

      {step === 0 && (
        <div>
          <div style={{ textAlign: 'center', marginBottom: 20, color: '#667085', fontSize: 14 }}>
            Elige el tipo de reporte que deseas generar
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            {REPORT_TYPES.map(rt => {
              const isSelected = selectedType === rt.key;
              const IconComp = rt.icon;
              return (
                <div
                  key={rt.key}
                  data-testid={`card-type-${rt.key}`}
                  onClick={() => { setSelectedType(rt.key); setStep(1); }}
                  style={{
                    border: isSelected ? '2px solid #1867FF' : '1px solid #E4E7EC',
                    borderRadius: 12,
                    padding: 16,
                    cursor: 'pointer',
                    textAlign: 'center',
                    background: isSelected ? '#F0F5FF' : '#fff',
                    transition: 'all 0.15s',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <div style={{ fontSize: 24, color: isSelected ? '#1867FF' : '#667085' }}>
                    {rt.isAntd ? <IconComp style={{ fontSize: 24 }} /> : <IconComp size={24} />}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1D2939' }}>{rt.label}</div>
                  <div style={{ fontSize: 12, color: '#667085', lineHeight: 1.4 }}>{rt.description}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {step === 1 && selectedTypeObj && (
        <div>
          <div style={{ marginBottom: 20, fontSize: 14, color: '#667085' }}>
            Configura los filtros requeridos para: <strong style={{ color: '#1D2939' }}>{selectedTypeObj.label}</strong>
          </div>

          <div style={{ border: '1px solid #E4E7EC', borderRadius: 12, padding: 20, marginBottom: 16 }}>
            <div style={{ fontSize: 13, color: '#667085', marginBottom: 12 }}>
              Define el rango de fechas para el reporte.
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <CalendarOutlined style={{ color: '#667085' }} />
              <span style={{ fontWeight: 600, color: '#1D2939', fontSize: 14 }}>Fecha</span>
            </div>
            <Select
              value={dateFilter}
              onChange={setDateFilter}
              style={{ width: '100%' }}
              data-testid="select-date-filter"
              options={[
                { value: 'today', label: 'Hoy (Día de generación del reporte)' },
                { value: 'yesterday', label: 'Ayer' },
                { value: 'last7', label: 'Últimos 7 días' },
                { value: 'last30', label: 'Últimos 30 días' },
              ]}
            />
          </div>

          <div style={{ border: '1px solid #E4E7EC', borderRadius: 12, padding: 20, marginBottom: 16 }}>
            <div style={{ fontSize: 13, color: '#667085', marginBottom: 12 }}>
              <span style={{ color: '#ff4d4f' }}>*</span> Selecciona las unidades o etiquetas para las que se generará el reporte.
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <CarOutlined style={{ color: '#667085' }} />
              <span style={{ fontWeight: 600, color: '#1D2939', fontSize: 14 }}>Unidades</span>
            </div>
            <Select
              value={unitsFilter}
              onChange={setUnitsFilter}
              style={{ width: '100%' }}
              data-testid="select-units-filter"
              options={[
                { value: 'all', label: 'Todas las unidades' },
                { value: 'tagged', label: 'Por etiqueta' },
                { value: 'manual', label: 'Selección manual' },
              ]}
            />
          </div>

          <Collapse
            ghost
            items={[{
              key: 'advanced',
              label: <span style={{ fontWeight: 600, color: '#1D2939', fontSize: 14 }}>Configuración avanzada</span>,
              children: (
                <div style={{ padding: '8px 0', color: '#667085', fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>Geocoding</span>
                    <span style={{ color: '#1D2939' }}>Configuración actual</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Formato de exportación</span>
                    <span style={{ color: '#1D2939' }}>PDF</span>
                  </div>
                </div>
              ),
            }]}
            style={{ border: '1px solid #E4E7EC', borderRadius: 12 }}
          />
        </div>
      )}

      {step === 2 && selectedTypeObj && (
        <div>
          <div style={{ border: '1px solid #E4E7EC', borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#1D2939', marginBottom: 16 }}>Confirmación</div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: '#667085', marginBottom: 6 }}>Nombre del reporte</div>
              <Input
                value={reportName}
                onChange={e => setReportName(e.target.value)}
                data-testid="input-report-name"
                style={{ borderRadius: 8 }}
              />
            </div>

            <div style={{ fontSize: 14, fontWeight: 600, color: '#1D2939', marginBottom: 12 }}>Resumen de configuración</div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              <div style={{ background: '#F9FAFB', borderRadius: 8, padding: 12 }}>
                <div style={{ fontSize: 13, color: '#667085' }}>
                  <span style={{ fontWeight: 600 }}>Fecha:</span> {dateLabel}
                </div>
              </div>
              <div style={{ background: '#F9FAFB', borderRadius: 8, padding: 12 }}>
                <div style={{ fontSize: 13, color: '#667085', marginBottom: 2 }}>
                  <span style={{ fontWeight: 600 }}>Unidades:</span> {unitsFilter === 'all' ? '0' : '—'}
                </div>
                <div style={{ fontSize: 13, color: '#667085' }}>
                  <span style={{ fontWeight: 600 }}>Etiquetas:</span> 0
                </div>
              </div>
            </div>

            <div style={{ background: '#F9FAFB', borderRadius: 8, padding: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#1D2939', marginBottom: 4 }}>Configuración avanzada</div>
              <div style={{ fontSize: 13, color: '#667085' }}>Geocoding: Configuración actual</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginTop: 16, padding: 12, background: '#F0F5FF', borderRadius: 8 }}>
            <BellOutlined style={{ fontSize: 16, color: '#1867FF', marginTop: 2, flexShrink: 0 }} />
            <span style={{ fontSize: 13, color: '#475467', lineHeight: 1.5 }}>
              Al finalizar el reporte, recibirás una notificación por correo electrónico y en el Centro de notificaciones de la plataforma.
            </span>
          </div>
        </div>
      )}

      {step > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, paddingTop: 16, borderTop: '1px solid #F2F4F7' }}>
          <div>
            <Button icon={<LeftOutlined />} onClick={handleBack} data-testid="button-back">
              Anterior
            </Button>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <Button onClick={handleCancel} data-testid="button-cancel">Cancelar</Button>
            {step < 2 ? (
              <Button
                type="primary"
                onClick={handleNext}
                data-testid="button-next"
              >
                Siguiente <RightOutlined />
              </Button>
            ) : (
              <Button type="primary" onClick={handleGenerate} data-testid="button-generate">
                Generar reporte
              </Button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
};

const ReportsList: React.FC = () => {
  const navigate = useNavigate();
  const [userFilter, setUserFilter] = useState<string>('all');
  const [createModalOpen, setCreateModalOpen] = useState(false);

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
            <Tag
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                color: config.color, background: config.bg, border: 'none',
                borderRadius: 20, fontWeight: 500, fontSize: 12, padding: '2px 10px',
              }}
              data-testid={`tag-status-${value}`}
            >
              <span style={{ display: 'inline-block', width: 10, height: 10, border: '2px solid #1867FF', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
              {value}
            </Tag>
          );
        }
        return (
          <Tag
            style={{
              color: config.color,
              background: config.bg,
              border: 'none',
              borderRadius: 20,
              fontWeight: 500,
              fontSize: 12,
              padding: '2px 10px',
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
    {
      key: 'row_actions',
      title: '',
      dataIndex: 'id',
      width: 48,
      render: (_: string, record: ReportItem) => {
        const isProcessing = record.status === 'En proceso';
        const menuItems = [
          { key: 'download', label: 'Descargar CSV', icon: <DownloadOutlined /> },
          { key: 'rename', label: 'Renombrar', icon: <EditOutlined /> },
          { key: 'delete', label: <span style={{ color: '#cf1322' }}>Eliminar reporte</span>, icon: <DeleteOutlined style={{ color: '#cf1322' }} /> },
        ];
        return (
          <Dropdown
            menu={{
              items: menuItems,
              onClick: ({ key }) => {
                if (key === 'delete') message.info('Eliminar reporte (demo)');
                if (key === 'download') message.info('Descargando CSV (demo)');
                if (key === 'rename') message.info('Renombrar reporte (demo)');
              },
            }}
            trigger={['click']}
            disabled={isProcessing}
          >
            <Button
              type="text"
              size="small"
              icon={<MoreOutlined style={{ fontSize: 16 }} />}
              data-testid={`button-row-actions-${record.id}`}
              style={{ color: isProcessing ? '#d9d9d9' : '#98A2B3' }}
              disabled={isProcessing}
              onClick={(e) => e.stopPropagation()}
            />
          </Dropdown>
        );
      },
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
                onClick={() => setCreateModalOpen(true)}
              >
                Crear reporte
              </Button>
            </div>
          }
        />
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: 0 }}>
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

      <CreateReportModal open={createModalOpen} onClose={() => setCreateModalOpen(false)} />
    </div>
  );
};

export default ReportsList;
