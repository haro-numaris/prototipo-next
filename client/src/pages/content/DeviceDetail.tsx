import React, { useState, useEffect } from 'react';
import { Typography, Button, Tabs, Input, Dropdown, Table, Avatar, Modal, Select, Checkbox, Radio, Spin } from 'antd';
import { ArrowLeftOutlined, EditOutlined, MoreOutlined, PlusOutlined, DownOutlined, ExclamationCircleFilled, ClockCircleOutlined, SettingOutlined, LinkOutlined, SwapOutlined, CopyOutlined, DeleteOutlined, DesktopOutlined, ReloadOutlined, SendOutlined, FileTextOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { ModulePanel } from '../../components/common/ModuleComponents';
import { Device } from './DevicesList';
import { AutoRelatedLists } from '../../components/common/RelatedListSection';

const { Title, Text } = Typography;

interface Note {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  isError?: boolean;
}

interface SystemSensor {
  id: string;
  name: string;
  parameter: string;
  description: string;
}

interface CustomSensor {
  id: string;
  parameter: string;
  sensor: string;
  unit?: string;
}

const mockNotes: Note[] = [
  { id: '1', title: 'título de prueba', content: 'prueba', author: 'jesus.haro@numaris.com', date: '03 Febrero 2026', isError: false },
  { id: '2', title: 'nueva', content: '', author: 'mariana.manzo@numaris.com', date: '28 Enero 2026', isError: true },
];

interface SystemSensorConfig {
  id: string;
  name: string;
  parameter: string;
  parameterValue: string;
  description: string;
  hasMultiplierSum: boolean;
  multiplier?: string;
  sum?: string;
  invertValue?: boolean;
}

const mockSystemSensors: SystemSensorConfig[] = [
  { id: '1', name: 'Odómetro', parameter: 'Total Odometer', parameterValue: 'total_odometer', description: 'Odómetro del dispositivo en km', hasMultiplierSum: true, multiplier: '0.001', sum: '0' },
  { id: '2', name: 'Ignición', parameter: 'Ignition', parameterValue: 'ignition', description: 'Detección de ignición', hasMultiplierSum: false, invertValue: false },
  { id: '3', name: 'Botón de pánico', parameter: 'Digital Input 3', parameterValue: 'digital_input_3', description: 'Detección de botón de pánico / SOS', hasMultiplierSum: false, invertValue: false },
];

const mockDeviceParameters = [
  { value: 'total_odometer', label: 'Total Odometer', unit: 'Sin especificar' },
  { value: 'ignition', label: 'Ignition', unit: 'Sin especificar' },
  { value: 'digital_input_1', label: 'Digital Input 1', unit: 'Sin especificar' },
  { value: 'digital_input_2', label: 'Digital Input 2', unit: 'Sin especificar' },
  { value: 'digital_input_3', label: 'Digital Input 3', unit: 'Sin especificar' },
  { value: 'pulse_counter_din1', label: 'Pulse Counter Din1', unit: 'Sin especificar' },
  { value: 'pulse_counter_din2', label: 'Pulse Counter Din2', unit: 'Sin especificar' },
];

const mockSensors = [
  { value: 'apertura_caja', label: 'apertura_caja', unit: 'Sin especificar' },
  { value: 'toma_de_fuerza_2', label: 'toma_de_fuerza_2', unit: 'Sin especificar' },
  { value: 'nuevo_prueba_3', label: 'nuevo_prueba_3', unit: 'Sin especificar' },
  { value: 'apertura_copiloto', label: 'apertura_copiloto', unit: 'Sin especificar' },
  { value: 'prueba_sensor', label: 'prueba_sensor', unit: 'Sin especificar' },
];

const mockCopyDevices = [
  { id: '101', identifier: '863719066029101', unitName: 'TCV-dorito-558' },
  { id: '102', identifier: '863719065276900', unitName: 'TCV-dorito-138' },
  { id: '103', identifier: '863719068167676', unitName: 'TCV-dorito-960' },
  { id: '104', identifier: '863719068514547', unitName: 'TCV-dorito-1168' },
  { id: '105', identifier: '863719067181454', unitName: 'Trigo U28' },
  { id: '106', identifier: '863719066774267', unitName: 'TCV-dorito-454' },
  { id: '107', identifier: '863719068566737', unitName: 'TCV-dorito-1186' },
  { id: '108', identifier: '863719068540104', unitName: 'TCV-dorito-1183' },
];

const DeviceDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState('general');
  const [newNote, setNewNote] = useState('');
  
  const [copyConfigModalOpen, setCopyConfigModalOpen] = useState(false);
  const [selectedCopyDevice, setSelectedCopyDevice] = useState<string | null>(null);
  
  const [sensorAssignModalOpen, setSensorAssignModalOpen] = useState(false);
  const [selectedParameter, setSelectedParameter] = useState<string | null>(null);
  const [selectedSensor, setSelectedSensor] = useState<string | null>(null);
  const [invertValue, setInvertValue] = useState(false);
  
  const [systemSensorModalOpen, setSystemSensorModalOpen] = useState(false);
  const [editingSystemSensor, setEditingSystemSensor] = useState<SystemSensorConfig | null>(null);
  const [systemSensorParam, setSystemSensorParam] = useState<string>('');
  const [systemSensorMultiplier, setSystemSensorMultiplier] = useState<string>('0.001');
  const [systemSensorSum, setSystemSensorSum] = useState<string>('0');
  const [systemSensorInvert, setSystemSensorInvert] = useState(false);
  
  const [consoleModalOpen, setConsoleModalOpen] = useState(false);
  const [consoleActiveTab, setConsoleActiveTab] = useState<'activity' | 'commands'>('activity');
  const [selectedCommand, setSelectedCommand] = useState<string | null>(null);

  const [device, setDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDevice = async () => {
      if (!id) return;
      try {
        const response = await fetch(`/api/devices/${id}`);
        if (response.ok) {
          const data = await response.json();
          setDevice({
            id: data.id,
            identifier: data.identifier,
            manufacturer: data.manufacturer || '-',
            model: data.model || '-',
            parser: data.parser || '-',
            type: 'GPS',
            description: data.description || '-',
            phone: data.phone || '-',
            password: data.password || '-',
            createdBy: data.createdBy,
            createdAt: data.createdAt,
            modifiedBy: data.modifiedBy,
            modifiedAt: data.updatedAt,
          });
        }
      } catch (error) {
        console.error('Error fetching device:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDevice();
  }, [id]);

  if (loading) {
    return <div style={{ padding: 24, display: 'flex', justifyContent: 'center' }}><Spin size="large" /></div>;
  }

  if (!device) {
    return <div style={{ padding: 24 }}>Dispositivo no encontrado</div>;
  }

  const unitColumns = [
    {
      title: 'Nombre de la unidad',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <a style={{ color: '#1867FF' }}>{name}</a>
      ),
    },
    { title: 'Descripción', dataIndex: 'description', key: 'description' },
    { title: 'Fecha de creación', dataIndex: 'createdAt', key: 'createdAt' },
  ];

  const unitData = device.unitName ? [
    { key: '1', name: device.unitName, description: '-', createdAt: 'Sep 17, 10:15pm' }
  ] : [];

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(`section-${sectionId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenSensorAssign = () => {
    setSelectedParameter(null);
    setSelectedSensor(null);
    setInvertValue(false);
    setSensorAssignModalOpen(true);
  };

  const handleOpenSystemSensorConfig = (sensor: SystemSensorConfig) => {
    setEditingSystemSensor(sensor);
    setSystemSensorParam(sensor.parameterValue);
    if (sensor.hasMultiplierSum) {
      setSystemSensorMultiplier(sensor.multiplier || '0.001');
      setSystemSensorSum(sensor.sum || '0');
    } else {
      setSystemSensorInvert(sensor.invertValue || false);
    }
    setSystemSensorModalOpen(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ flex: 1, overflow: 'auto' }}>
        <div style={{ 
          background: '#fff', 
          padding: '16px 24px', 
          borderBottom: '1px solid #f0f0f0',
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          position: 'sticky',
          top: 0,
          zIndex: 10
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={() => navigate('/contenido/dispositivos')}
              data-testid="button-back"
              style={{ borderRadius: 8 }}
            />
            <Title level={4} style={{ margin: 0, fontWeight: 600, fontSize: 18 }}>
              {device.identifier}
            </Title>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Button 
              icon={<EditOutlined />}
              onClick={() => navigate(`/contenido/dispositivos/${id}/edit`)}
              data-testid="button-edit"
            >
              Editar
            </Button>
            <Dropdown
              menu={{
                items: [
                  { key: 'console', label: 'Consola del dispositivo', icon: <DesktopOutlined />, onClick: () => setConsoleModalOpen(true) },
                  { key: 'duplicate', label: 'Duplicar dispositivo', icon: <CopyOutlined /> },
                  { key: 'delete', label: 'Eliminar dispositivo', icon: <DeleteOutlined />, danger: true }
                ]
              }}
              trigger={['click']}
            >
              <Button icon={<MoreOutlined />} data-testid="button-more" />
            </Dropdown>
          </div>
        </div>

        <div style={{ padding: 24 }}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              { key: 'general', label: 'Información general' },
              { key: 'advanced', label: 'Configuración Avanzada' },
            ]}
          />

          {activeTab === 'general' && (
            <div style={{ marginTop: 24 }}>
              <div id="section-info">
                <ModulePanel>
                  <Title level={5} style={{ margin: '0 0 24px 0', fontWeight: 600 }}>
                    Información general
                  </Title>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px 48px' }}>
                    <div>
                      <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginBottom: 4 }}>
                        Fabricante:
                      </Text>
                      <Text style={{ color: '#262626' }}>{device.manufacturer}</Text>
                    </div>
                    <div>
                      <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginBottom: 4 }}>
                        Modelo:
                      </Text>
                      <Text style={{ color: '#262626' }}>{device.model}</Text>
                    </div>
                    <div>
                      <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginBottom: 4 }}>
                        Parser:
                      </Text>
                      <Text style={{ color: '#262626' }}>{(device as any).parser || '-'}</Text>
                    </div>
                    <div>
                      <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginBottom: 4 }}>
                        Identificador:
                      </Text>
                      <Text style={{ color: '#262626' }}>{device.identifier}</Text>
                    </div>
                    <div>
                      <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginBottom: 4 }}>
                        Descripción:
                      </Text>
                      <Text style={{ color: '#262626' }}>{device.description}</Text>
                    </div>
                    <div>
                      <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginBottom: 4 }}>
                        Teléfono:
                      </Text>
                      <Text style={{ color: '#262626' }}>{device.phone}</Text>
                    </div>
                    <div>
                      <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginBottom: 4 }}>
                        Contraseña:
                      </Text>
                      <Text style={{ color: '#262626' }}>{device.password}</Text>
                    </div>
                    <div>
                      <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginBottom: 4 }}>
                        Creado por:
                      </Text>
                      <Text style={{ color: '#262626' }}>{device.createdBy}</Text>
                      <Text style={{ color: '#8c8c8c', marginLeft: 8 }}>{device.createdAt}</Text>
                    </div>
                    <div>
                      <Text style={{ color: '#8c8c8c', fontSize: 12, display: 'block', marginBottom: 4 }}>
                        Modificado por:
                      </Text>
                      <Text style={{ color: '#262626' }}>{device.modifiedBy}</Text>
                      <Text style={{ color: '#8c8c8c', marginLeft: 8 }}>{device.modifiedAt}</Text>
                    </div>
                  </div>
                </ModulePanel>
              </div>

              <div id="section-unit" style={{ marginTop: 24 }}>
                <ModulePanel>
                  <Title level={5} style={{ margin: '0 0 16px 0', fontWeight: 600 }}>
                    Unidad
                  </Title>
                  <Table
                    columns={unitColumns}
                    dataSource={unitData}
                    pagination={false}
                    size="small"
                    locale={{ emptyText: 'Sin unidad asignada' }}
                  />
                </ModulePanel>
              </div>

              <div style={{ marginTop: 24 }}>
                <AutoRelatedLists targetModuleId="sys_devices" currentRecordId={id || '1'} />
              </div>

              <div id="section-notes" style={{ marginTop: 24 }}>
                <ModulePanel>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <Title level={5} style={{ margin: 0, fontWeight: 600 }}>
                      Notas
                    </Title>
                    <Dropdown
                      menu={{
                        items: [
                          { key: 'recent', label: 'Recientes al principio' },
                          { key: 'oldest', label: 'Más antiguas primero' },
                        ]
                      }}
                      trigger={['click']}
                    >
                      <Button type="text" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        Recientes al principio <DownOutlined style={{ fontSize: 10 }} />
                      </Button>
                    </Dropdown>
                  </div>
                  
                  <Input
                    placeholder="Agregar nota..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    style={{ marginBottom: 24 }}
                    data-testid="input-new-note"
                  />

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {mockNotes.map(note => (
                      <div key={note.id} style={{ display: 'flex', gap: 12 }}>
                        <Avatar 
                          size={32} 
                          style={{ 
                            background: note.isError ? '#FF4D4F' : '#8c8c8c',
                            flexShrink: 0
                          }}
                          icon={note.isError ? <ExclamationCircleFilled /> : undefined}
                        >
                          {!note.isError && note.author.charAt(0).toUpperCase()}
                        </Avatar>
                        <div>
                          <Text strong style={{ display: 'block' }}>{note.title}</Text>
                          {note.content && <Text style={{ color: '#595959' }}>{note.content}</Text>}
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                            <ClockCircleOutlined style={{ color: '#8c8c8c', fontSize: 12 }} />
                            <Text style={{ color: '#8c8c8c', fontSize: 12 }}>
                              {note.date} por {note.author}
                            </Text>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ModulePanel>
              </div>

              <div id="section-attachments" style={{ marginTop: 24 }}>
                <ModulePanel>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Title level={5} style={{ margin: 0, fontWeight: 600 }}>
                        Archivos adjuntos
                      </Title>
                      <Text style={{ color: '#8c8c8c' }}>No tienes archivos adjuntos</Text>
                    </div>
                    <Button icon={<PlusOutlined />} data-testid="button-attach">
                      Adjuntar
                    </Button>
                  </div>
                </ModulePanel>
              </div>
            </div>
          )}

          {activeTab === 'advanced' && (
            <div style={{ marginTop: 24 }}>
              <ModulePanel>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                  <Title level={5} style={{ margin: 0, fontWeight: 600 }}>
                    Configuración Avanzada
                  </Title>
                  <Dropdown
                    menu={{
                      items: [
                        { 
                          key: 'copy', 
                          label: 'Copiar configuración desde...', 
                          icon: <DownOutlined style={{ transform: 'rotate(-90deg)' }} />,
                          onClick: () => setCopyConfigModalOpen(true)
                        }
                      ]
                    }}
                    trigger={['click']}
                  >
                    <Button icon={<MoreOutlined />} data-testid="button-advanced-more" />
                  </Dropdown>
                </div>

                <div style={{ marginBottom: 32 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <LinkOutlined style={{ color: '#8c8c8c' }} />
                    <Text strong>Sensores de sistema</Text>
                  </div>
                  <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 16 }}>
                    Los sensores de sistema se utilizan en diferentes secciones de la plataforma y están configurados de forma automática. Si deseas cambiar el parámetro del dispositivo del cual se toma dicho valor, da clic en el ícono de configuración.
                  </Text>

                  <div style={{ display: 'flex', border: '1px solid #f0f0f0', borderRadius: 8, background: '#fafafa' }}>
                    {mockSystemSensors.map((sensor, index) => (
                      <div 
                        key={sensor.id}
                        style={{ 
                          flex: 1,
                          padding: '12px 16px',
                          borderRight: index < mockSystemSensors.length - 1 ? '1px solid #f0f0f0' : 'none',
                          background: '#fff'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                          <Text strong style={{ fontSize: 14 }}>{sensor.name}</Text>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Text style={{ color: '#1867FF', fontSize: 13 }}>{sensor.parameter}</Text>
                            <Button 
                              type="text" 
                              size="small" 
                              icon={<SettingOutlined style={{ color: '#8c8c8c' }} />}
                              onClick={() => handleOpenSystemSensorConfig(sensor)}
                              data-testid={`button-config-sensor-${sensor.id}`}
                            />
                          </div>
                        </div>
                        <Text style={{ color: '#8c8c8c', fontSize: 12 }}>{sensor.description}</Text>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <LinkOutlined style={{ color: '#8c8c8c' }} />
                      <Text strong>Sensores personalizados</Text>
                    </div>
                    <Button icon={<PlusOutlined />} onClick={handleOpenSensorAssign} data-testid="button-assign-sensor">
                      Asignar
                    </Button>
                  </div>
                  <Text style={{ color: '#8c8c8c', display: 'block' }}>
                    Tu dispositivo arroja muchísima información de gran utilidad. Aquí podrás asignar cualquier parámetro del dispositivo a sensores que la plataforma pueda interpretar y con ello generar reportes y muchas cosas más.
                  </Text>
                </div>
              </ModulePanel>
            </div>
          )}
        </div>
      </div>

      <Modal
        title="Copiar configuración"
        open={copyConfigModalOpen}
        onCancel={() => setCopyConfigModalOpen(false)}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={() => setCopyConfigModalOpen(false)}>Cancelar</Button>
            <Button type="primary" disabled={!selectedCopyDevice}>Continuar</Button>
          </div>
        }
        width={600}
      >
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Radio checked disabled />
            <Text>Selecciona el dispositivo del que deseas copiar su configuración.</Text>
          </div>
          
          <div style={{ border: '1px solid #f0f0f0', borderRadius: 8 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', padding: '12px 16px', borderBottom: '1px solid #f0f0f0', background: '#fafafa' }}>
              <Text strong>Identificador</Text>
              <Text strong>Unidad asignada</Text>
            </div>
            <div style={{ maxHeight: 300, overflow: 'auto' }}>
              {mockCopyDevices.map(dev => (
                <div 
                  key={dev.id}
                  onClick={() => setSelectedCopyDevice(dev.id)}
                  style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '1fr 1fr', 
                    padding: '12px 16px', 
                    borderBottom: '1px solid #f0f0f0',
                    cursor: 'pointer',
                    background: selectedCopyDevice === dev.id ? '#E6F4FF' : 'transparent'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Radio checked={selectedCopyDevice === dev.id} />
                    <a style={{ color: '#1867FF' }}>{dev.identifier}</a>
                  </div>
                  <Text>{dev.unitName}</Text>
                </div>
              ))}
            </div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 16 }}>
            <Button size="small" icon={<ArrowLeftOutlined />} disabled />
            <Text style={{ color: '#8c8c8c' }}>1 - 100 Elementos</Text>
            <Button size="small" icon={<ArrowLeftOutlined style={{ transform: 'rotate(180deg)' }} />} />
          </div>
        </div>
      </Modal>

      <Modal
        title="Asignación de Sensor"
        open={sensorAssignModalOpen}
        onCancel={() => setSensorAssignModalOpen(false)}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={() => setSensorAssignModalOpen(false)}>Cancelar</Button>
            <Button type="primary" disabled={!selectedParameter || !selectedSensor}>Guardar</Button>
          </div>
        }
        width={600}
      >
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 24 }}>
            <div style={{ 
              width: 64, 
              height: 64, 
              background: '#F0F5FF', 
              borderRadius: 8, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <LinkOutlined style={{ fontSize: 24, color: '#1867FF' }} />
            </div>
            <Text style={{ color: '#595959' }}>
              A continuación, selecciona un parámetro disponible de la lista desplegable de tu dispositivo. Asócialo a tu sensor para comenzar a recibir la información necesaria.
            </Text>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 40px 1fr', gap: 16, alignItems: 'flex-start', marginBottom: 24 }}>
            <div>
              <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                * Parámetro del dispositivo
              </Text>
              <Select
                style={{ width: '100%' }}
                placeholder="Selecciona valor"
                value={selectedParameter}
                onChange={setSelectedParameter}
                options={mockDeviceParameters.map(p => ({
                  value: p.value,
                  label: (
                    <div>
                      <div>{p.label}</div>
                      <div style={{ fontSize: 11, color: '#8c8c8c' }}>Unidad: {p.unit}</div>
                    </div>
                  )
                }))}
                data-testid="select-parameter"
              />
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 32 }}>
              <SwapOutlined style={{ color: '#1867FF', fontSize: 20 }} />
            </div>
            
            <div>
              <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                * Sensor
              </Text>
              <Select
                style={{ width: '100%' }}
                placeholder="Selecciona valor"
                value={selectedSensor}
                onChange={setSelectedSensor}
                dropdownRender={(menu) => (
                  <>
                    {menu}
                    <div style={{ padding: '8px 12px', borderTop: '1px solid #f0f0f0' }}>
                      <Button type="link" icon={<PlusOutlined />} style={{ padding: 0, color: '#1867FF' }}>
                        Nuevo sensor
                      </Button>
                    </div>
                  </>
                )}
                options={mockSensors.map(s => ({
                  value: s.value,
                  label: (
                    <div>
                      <div>{s.label}</div>
                      <div style={{ fontSize: 11, color: '#8c8c8c' }}>Unidad: {s.unit}</div>
                    </div>
                  )
                }))}
                data-testid="select-sensor"
              />
            </div>
          </div>

          {selectedParameter && selectedSensor && (
            <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <SettingOutlined style={{ color: '#8c8c8c' }} />
                <Text strong>Modificadores</Text>
              </div>
              <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 16 }}>
                Utiliza los siguientes modificadores para realizar conversiones al valor del parámetro del dispositivo, de modo que corresponda con la unidad de medida del sensor seleccionado.
              </Text>
              <Checkbox 
                checked={invertValue} 
                onChange={(e) => setInvertValue(e.target.checked)}
              >
                Invertir valor
              </Checkbox>
            </div>
          )}
        </div>
      </Modal>

      <Modal
        title={editingSystemSensor?.name || 'Configurar Sensor'}
        open={systemSensorModalOpen}
        onCancel={() => setSystemSensorModalOpen(false)}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={() => setSystemSensorModalOpen(false)}>Cancelar</Button>
            <Button type="primary">Guardar</Button>
          </div>
        }
        width={500}
      >
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 24 }}>
            <div style={{ 
              width: 64, 
              height: 64, 
              background: '#F0F5FF', 
              borderRadius: 8, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <LinkOutlined style={{ fontSize: 24, color: '#1867FF' }} />
            </div>
            <Text style={{ color: '#595959' }}>
              A continuación, selecciona un parámetro disponible de la lista desplegable de tu dispositivo. Asócialo a tu sensor para comenzar a recibir la información necesaria.
            </Text>
          </div>

          <div style={{ marginBottom: 24 }}>
            <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
              * Parámetro del dispositivo
            </Text>
            <Select
              style={{ width: '100%' }}
              value={systemSensorParam}
              onChange={setSystemSensorParam}
              options={mockDeviceParameters.map(p => ({
                value: p.value,
                label: (
                  <div>
                    <div>{p.label}</div>
                    <div style={{ fontSize: 11, color: '#8c8c8c' }}>Unidad: {p.unit}</div>
                  </div>
                )
              }))}
              data-testid="select-system-param"
            />
          </div>

          <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <SettingOutlined style={{ color: '#8c8c8c' }} />
              <Text strong>Modificadores</Text>
            </div>
            <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 16 }}>
              Utiliza los siguientes modificadores para realizar conversiones al valor del parámetro del dispositivo, de modo que corresponda con la unidad de medida del sensor seleccionado.
            </Text>
            
            {editingSystemSensor?.hasMultiplierSum ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                    Multiplicación
                  </Text>
                  <Input
                    value={systemSensorMultiplier}
                    onChange={(e) => setSystemSensorMultiplier(e.target.value)}
                    data-testid="input-multiplier"
                  />
                </div>
                <div>
                  <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                    Suma
                  </Text>
                  <Input
                    value={systemSensorSum}
                    onChange={(e) => setSystemSensorSum(e.target.value)}
                    data-testid="input-sum"
                  />
                </div>
              </div>
            ) : (
              <Checkbox 
                checked={systemSensorInvert} 
                onChange={(e) => setSystemSensorInvert(e.target.checked)}
              >
                Invertir valor
              </Checkbox>
            )}
          </div>
        </div>
      </Modal>

      <Modal
        title="Consola de Dispositivo"
        open={consoleModalOpen}
        onCancel={() => setConsoleModalOpen(false)}
        footer={null}
        width={700}
      >
        <div style={{ display: 'flex', gap: 24 }}>
          <div style={{ width: 200, borderRight: '1px solid #f0f0f0', paddingRight: 16 }}>
            <a style={{ color: '#1867FF', display: 'block', marginBottom: 4 }}>{device?.identifier}</a>
            <Text style={{ color: '#8c8c8c', display: 'block', marginBottom: 16 }}>{device?.unitName || '-'}</Text>
            
            <Text strong style={{ display: 'block', marginBottom: 8, color: '#8c8c8c', fontSize: 12 }}>
              Herramientas
            </Text>
            
            <div
              onClick={() => setConsoleActiveTab('activity')}
              style={{
                padding: '8px 12px',
                cursor: 'pointer',
                borderRadius: 6,
                background: consoleActiveTab === 'activity' ? '#f5f5f5' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 4
              }}
            >
              <FileTextOutlined style={{ color: consoleActiveTab === 'activity' ? '#262626' : '#8c8c8c' }} />
              <Text style={{ color: consoleActiveTab === 'activity' ? '#262626' : '#595959' }}>Actividad</Text>
            </div>
            
            <div
              onClick={() => setConsoleActiveTab('commands')}
              style={{
                padding: '8px 12px',
                cursor: 'pointer',
                borderRadius: 6,
                background: consoleActiveTab === 'commands' ? '#f5f5f5' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <SendOutlined style={{ color: consoleActiveTab === 'commands' ? '#262626' : '#8c8c8c' }} />
              <Text style={{ color: consoleActiveTab === 'commands' ? '#262626' : '#595959' }}>Comandos</Text>
            </div>
          </div>
          
          <div style={{ flex: 1 }}>
            {consoleActiveTab === 'activity' && (
              <div>
                <Title level={5} style={{ margin: '0 0 16px 0', fontWeight: 600 }}>Actividad</Title>
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  padding: '60px 20px',
                  color: '#8c8c8c'
                }}>
                  <div style={{ 
                    width: 80, 
                    height: 80, 
                    background: '#f5f5f5', 
                    borderRadius: '50%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    marginBottom: 16
                  }}>
                    <FileTextOutlined style={{ fontSize: 32, color: '#bfbfbf' }} />
                  </div>
                  <Text style={{ color: '#8c8c8c' }}>No hay actividad disponible</Text>
                </div>
              </div>
            )}
            
            {consoleActiveTab === 'commands' && (
              <div>
                <Title level={5} style={{ margin: '0 0 16px 0', fontWeight: 600 }}>Comandos</Title>
                
                <div style={{ marginBottom: 24 }}>
                  <Text style={{ display: 'block', marginBottom: 8, color: '#3F3F3F' }}>
                    Enviar comando
                  </Text>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Select
                      style={{ flex: 1 }}
                      placeholder="Seleccionar comando"
                      value={selectedCommand}
                      onChange={setSelectedCommand}
                      options={[
                        { value: 'reboot', label: 'Reiniciar dispositivo' },
                        { value: 'status', label: 'Consultar estado' },
                        { value: 'config', label: 'Configurar parámetros' },
                      ]}
                    />
                    <Button type="primary" disabled={!selectedCommand}>Enviar</Button>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <Text style={{ color: '#3F3F3F' }}>Historial de comandos</Text>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Dropdown
                      menu={{
                        items: [
                          { key: 'all', label: 'Todos los registros' },
                          { key: 'success', label: 'Exitosos' },
                          { key: 'failed', label: 'Fallidos' },
                        ]
                      }}
                      trigger={['click']}
                    >
                      <Button type="text" size="small" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        Todos los registros <DownOutlined style={{ fontSize: 10 }} />
                      </Button>
                    </Dropdown>
                    <Button type="text" size="small" icon={<ReloadOutlined />} />
                  </div>
                </div>
                
                <div style={{ 
                  border: '1px solid #f0f0f0', 
                  borderRadius: 8, 
                  padding: '60px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Text style={{ color: '#8c8c8c' }}>No hay comandos ejecutados en esta unidad.</Text>
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DeviceDetail;
