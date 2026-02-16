import React, { useState } from 'react';
import { Typography, Button, Dropdown, Tag, Input, Select, Table, Avatar } from 'antd';
import {
  ArrowLeftOutlined, MoreOutlined, WarningOutlined,
  ExclamationCircleOutlined, InfoCircleOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';

const { Title, Text } = Typography;
const { TextArea } = Input;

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

const unitDeviceMap: Record<string, string> = {
  'T-1-124': 'GPS-2041',
  'VAN-003': 'GPS-2044',
  'R-1-201': 'GPS-2043',
  'T-2-125': 'GPS-2042',
  'CAR-022': 'GPS-2050',
  'T-3-126': 'GPS-2049',
  'R-2-202': 'GPS-2047',
  'TRK-009': 'GPS-2046',
  'TRK-001': 'GPS-2053',
};

const severityConfig: Record<string, { color: string; bg: string; tagColor: string }> = {
  'Alta': { color: '#ff4d4f', bg: '#fff1f0', tagColor: 'red' },
  'Media': { color: '#faad14', bg: '#fff7e6', tagColor: 'orange' },
  'Informativo': { color: '#1890ff', bg: '#e6f7ff', tagColor: 'blue' },
};

const sectionCardStyle: React.CSSProperties = {
  border: '1px solid #E4E7EC',
  borderRadius: 16,
  overflow: 'hidden',
  marginBottom: 24,
};

const fieldLabelStyle: React.CSSProperties = {
  color: '#667085',
  fontSize: 13,
  marginBottom: 4,
  display: 'block',
};

const fieldValueStyle: React.CSSProperties = {
  color: '#1D2939',
  fontSize: 14,
  fontWeight: 500,
  display: 'block',
};

const EventDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<'info' | 'historial'>('info');
  const [messageExpanded, setMessageExpanded] = useState(false);
  const [noteSortOrder, setNoteSortOrder] = useState('recent');

  const event = DEMO_EVENTS.find(e => e.id === id);

  if (!event) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', flexDirection: 'column', gap: 16 }}>
        <Title level={4} data-testid="text-not-found">Evento no encontrado</Title>
        <Button onClick={() => navigate('/eventos')} data-testid="button-back-to-list">Volver a eventos</Button>
      </div>
    );
  }

  const config = severityConfig[event.severity] || { color: '#8c8c8c', bg: '#f5f5f5', tagColor: 'default' };

  const shortMessage = (
    <span>
      La unidad <span style={{ color: '#1867FF', textDecoration: 'underline' }}>{event.unitLabel}</span> excedió el límite de velocidad alcanzando <span style={{ color: '#1867FF', textDecoration: 'underline' }}>135 Km/h</span> en <span style={{ color: '#1867FF', textDecoration: 'underline' }}>{event.location.split(',')[0]}</span>
    </span>
  );

  const fullMessage = (
    <span>
      La unidad <span style={{ color: '#1867FF', textDecoration: 'underline' }}>{event.unitLabel}</span> excedió el límite de velocidad alcanzando <span style={{ color: '#1867FF', textDecoration: 'underline' }}>135 Km/h</span> en <span style={{ color: '#1867FF', textDecoration: 'underline' }}>{event.location}</span> el día {event.startDate}. El dispositivo asignado es <span style={{ color: '#1867FF', textDecoration: 'underline' }}>{unitDeviceMap[event.unitId] || 'N/A'}</span>. Además, se detectaron alertas similares en <span style={{ color: '#1867FF', textDecoration: 'underline' }}>Parque Industrial Monterrey</span> durante las últimas 2 semanas, por lo que se recomienda monitoreo continuo y una revisión del sistema de frenos en el próximo servicio programado.
    </span>
  );

  const ruleColumns = [
    {
      title: 'Nombre de la regla',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: 'Descripción',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Estado',
      dataIndex: 'estado',
      key: 'estado',
      render: (text: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#52c41a' }} />
          <span style={{ color: '#52c41a' }}>{text}</span>
        </div>
      ),
    },
    {
      title: 'Severidad',
      dataIndex: 'severity',
      key: 'severity',
      render: (severity: string) => {
        const sc = severityConfig[severity] || { tagColor: 'default' };
        return (
          <Tag color={sc.tagColor} style={{ borderRadius: 12 }} data-testid={`tag-rule-severity-${severity}`}>
            <WarningOutlined style={{ marginRight: 4 }} />
            {severity}
          </Tag>
        );
      },
    },
  ];

  const ruleData = [
    {
      key: '1',
      name: 'Exceso de velocidad',
      description: 'Detecta cuando un vehículo excede el límite de velocidad permitido',
      estado: 'Activada',
      severity: 'Alta',
    },
  ];

  const demoNotes = [
    {
      key: '1',
      initial: 'D',
      title: 'Documento adjunto',
      description: 'Se adjuntó la licencia de conducir. Descargar para ver más información',
      timestamp: '28/05/2025 10:15:00 por usuario@email.com',
    },
    {
      key: '2',
      initial: 'C',
      title: 'Comunicación con el conductor',
      description: 'Se realizó la llamada con el conductor para conocer el estatus',
      timestamp: '25/05/2025 09:30:00 por usuario@email.com',
    },
  ];

  const menuItems = [
    { key: 'close', label: 'Cerrar evento' },
    { key: 'assign', label: 'Asignar responsable' },
    { key: 'delete', label: 'Eliminar evento', danger: true },
  ];

  const tabStyle = (isActive: boolean): React.CSSProperties => ({
    padding: '12px 24px',
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: isActive ? 600 : 400,
    color: isActive ? '#1867FF' : '#667085',
    borderBottom: isActive ? '2px solid #1867FF' : '2px solid transparent',
    background: 'transparent',
    border: 'none',
    outline: 'none',
  });

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{
        background: '#fff',
        padding: '16px 24px',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/eventos')}
            style={{ borderRadius: 8 }}
            data-testid="button-back"
          />
          <Title level={4} style={{ margin: 0, fontWeight: 600, fontSize: 18 }} data-testid="text-event-title">
            {event.id} - {event.name} - {event.unitLabel}
          </Title>
        </div>
        <Dropdown
          menu={{
            items: menuItems,
            onClick: ({ key }) => {
              if (key === 'delete') {
                navigate('/eventos');
              }
            },
          }}
          trigger={['click']}
        >
          <Button
            icon={<MoreOutlined />}
            style={{ borderRadius: 8 }}
            data-testid="button-more-options"
          />
        </Dropdown>
      </div>

      <div style={{
        display: 'flex',
        borderBottom: '1px solid #f0f0f0',
        background: '#fff',
        flexShrink: 0,
      }}>
        <button
          style={tabStyle(activeTab === 'info')}
          onClick={() => setActiveTab('info')}
          data-testid="tab-info"
        >
          Información general
        </button>
        <button
          style={tabStyle(activeTab === 'historial')}
          onClick={() => setActiveTab('historial')}
          data-testid="tab-historial"
        >
          Historial del registro
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 24, background: '#fff' }}>
        {activeTab === 'info' ? (
          <div style={{ maxWidth: 1200 }}>
            <div id="section-info" style={sectionCardStyle}>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #E4E7EC' }}>
                <Text strong style={{ fontSize: 16 }} data-testid="section-title-info">Información general</Text>
              </div>
              <div style={{ padding: 24 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px 40px' }}>
                  <div>
                    <span style={fieldLabelStyle}>Nombre del evento</span>
                    <span style={fieldValueStyle} data-testid="text-event-name">{event.name}</span>
                  </div>
                  <div>
                    <span style={fieldLabelStyle}>Identificador</span>
                    <span style={fieldValueStyle} data-testid="text-event-id">{event.id}</span>
                  </div>
                  <div>
                    <span style={fieldLabelStyle}>Estatus</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }} data-testid="text-event-status">
                      <div style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: event.status === 'Abierto' ? '#52c41a' : '#8c8c8c',
                      }} />
                      <span style={{ ...fieldValueStyle, color: event.status === 'Abierto' ? '#52c41a' : '#8c8c8c' }}>
                        {event.status}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span style={fieldLabelStyle}>Severidad</span>
                    <Tag color={config.tagColor} style={{ borderRadius: 12 }} data-testid="tag-event-severity">
                      <WarningOutlined style={{ marginRight: 4 }} />
                      {event.severity}
                    </Tag>
                  </div>
                  <div>
                    <span style={fieldLabelStyle}>Inicio del evento</span>
                    <div>
                      <span style={fieldValueStyle} data-testid="text-event-start">{event.startDate}</span>
                      <a style={{ color: '#1867FF', fontSize: 13, marginLeft: 8 }} data-testid="link-view-history">Ver en historial</a>
                    </div>
                  </div>
                  <div>
                    <span style={fieldLabelStyle}>Cierre del evento</span>
                    <span style={fieldValueStyle} data-testid="text-event-end">---</span>
                  </div>
                  <div>
                    <span style={fieldLabelStyle}>Ubicación inicial</span>
                    <span style={fieldValueStyle} data-testid="text-event-location-start">{event.location}</span>
                  </div>
                  <div>
                    <span style={fieldLabelStyle}>Ubicación final</span>
                    <span style={fieldValueStyle} data-testid="text-event-location-end">---</span>
                  </div>
                  <div>
                    <span style={fieldLabelStyle}>Duración</span>
                    <span style={fieldValueStyle} data-testid="text-event-duration">18114 h 54 min</span>
                  </div>
                  <div>
                    <span style={fieldLabelStyle}>Unidad</span>
                    <a style={{ color: '#1867FF', fontWeight: 500, fontSize: 14 }} data-testid="link-event-unit">{event.unitLabel}</a>
                  </div>
                </div>

                <div style={{ marginTop: 24, padding: 16, background: '#FFF7F5', borderRadius: 8, border: '1px solid #FFE4DE' }}>
                  <Text strong style={{ color: '#E8684A', display: 'block', marginBottom: 8, fontSize: 14 }} data-testid="label-event-message">
                    Mensaje del evento
                  </Text>
                  <div style={{ fontSize: 14, lineHeight: 1.6, color: '#1D2939' }} data-testid="text-event-message">
                    {messageExpanded ? fullMessage : shortMessage}
                  </div>
                  <a
                    onClick={() => setMessageExpanded(!messageExpanded)}
                    style={{ color: '#1867FF', fontSize: 13, cursor: 'pointer', marginTop: 8, display: 'inline-block' }}
                    data-testid="button-toggle-message"
                  >
                    {messageExpanded ? 'Ver menos' : 'Ver más'}
                  </a>
                </div>
              </div>
            </div>

            <div id="section-reglas" style={sectionCardStyle}>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #E4E7EC' }}>
                <Text strong style={{ fontSize: 16 }} data-testid="section-title-reglas">Reglas</Text>
              </div>
              <div style={{ padding: 0 }}>
                <Table
                  columns={ruleColumns}
                  dataSource={ruleData}
                  pagination={false}
                  size="middle"
                  data-testid="table-rules"
                />
              </div>
            </div>

            <div id="section-notas" style={sectionCardStyle}>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #E4E7EC', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text strong style={{ fontSize: 16 }} data-testid="section-title-notas">Notas</Text>
                <Select
                  value={noteSortOrder}
                  onChange={setNoteSortOrder}
                  style={{ width: 200 }}
                  size="small"
                  data-testid="select-note-sort"
                >
                  <Select.Option value="recent">Recientes al principio</Select.Option>
                  <Select.Option value="oldest">Antiguos al principio</Select.Option>
                </Select>
              </div>
              <div style={{ padding: 24 }}>
                <TextArea
                  placeholder="Agregar nota..."
                  rows={3}
                  style={{ marginBottom: 24, borderRadius: 8 }}
                  data-testid="input-add-note"
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {demoNotes.map(note => (
                    <div key={note.key} style={{ display: 'flex', gap: 12, padding: 16, background: '#FAFAFA', borderRadius: 8 }} data-testid={`note-item-${note.key}`}>
                      <Avatar
                        size={36}
                        style={{ background: '#D9D9D9', color: '#595959', fontSize: 14, flexShrink: 0 }}
                      >
                        {note.initial}
                      </Avatar>
                      <div style={{ flex: 1 }}>
                        <Text strong style={{ display: 'block', marginBottom: 4, fontSize: 14 }} data-testid={`note-title-${note.key}`}>
                          {note.title}
                        </Text>
                        <Text style={{ display: 'block', color: '#667085', fontSize: 13, marginBottom: 8 }} data-testid={`note-description-${note.key}`}>
                          {note.description}
                        </Text>
                        <Text style={{ color: '#98A2B3', fontSize: 12 }} data-testid={`note-timestamp-${note.key}`}>
                          {note.timestamp}
                        </Text>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div id="section-adjuntos" style={sectionCardStyle}>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #E4E7EC' }}>
                <Text strong style={{ fontSize: 16 }} data-testid="section-title-adjuntos">Archivos adjuntos</Text>
              </div>
              <div style={{ padding: 24 }}>
                <Text style={{ color: '#667085' }} data-testid="text-no-attachments">No hay archivos adjuntos</Text>
              </div>
            </div>

            <div id="section-etiquetas" style={sectionCardStyle}>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #E4E7EC' }}>
                <Text strong style={{ fontSize: 16 }} data-testid="section-title-etiquetas">Etiquetas</Text>
              </div>
              <div style={{ padding: 24 }}>
                <Text style={{ color: '#667085' }} data-testid="text-no-tags">No hay etiquetas asignadas</Text>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ maxWidth: 1200 }}>
            <Title level={4} style={{ marginBottom: 16 }} data-testid="text-historial-title">Historial del registro</Title>
            <Text style={{ color: '#667085' }} data-testid="text-historial-content">Contenido del historial del registro...</Text>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventDetail;
