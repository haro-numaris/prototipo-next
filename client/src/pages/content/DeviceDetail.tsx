import React, { useState } from 'react';
import { Typography, Button, Tabs, Input, Dropdown, Table, Avatar } from 'antd';
import { ArrowLeftOutlined, EditOutlined, MoreOutlined, PlusOutlined, DownOutlined, ExclamationCircleFilled, ClockCircleOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { ModulePanel } from '../../components/common/ModuleComponents';
import { mockDevices, Device } from './DevicesList';

const { Title, Text } = Typography;

interface Note {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  isError?: boolean;
}

const mockNotes: Note[] = [
  { id: '1', title: 'título de prueba', content: 'prueba', author: 'jesus.haro@numaris.com', date: '03 Febrero 2026', isError: false },
  { id: '2', title: 'nueva', content: '', author: 'mariana.manzo@numaris.com', date: '28 Enero 2026', isError: true },
];

const DeviceDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState('general');
  const [activeSection, setActiveSection] = useState('info');
  const [newNote, setNewNote] = useState('');

  const device = mockDevices.find(d => d.id === id);

  if (!device) {
    return <div style={{ padding: 24 }}>Dispositivo no encontrado</div>;
  }

  const sidebarItems = [
    { key: 'info', label: 'Información general' },
    { key: 'unit', label: 'Unidad' },
    { key: 'notes', label: 'Notas' },
    { key: 'attachments', label: 'Archivos adjuntos' },
  ];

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
    setActiveSection(sectionId);
    const element = document.getElementById(`section-${sectionId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div style={{ display: 'flex', height: '100%' }}>
      <div style={{ 
        width: 200, 
        borderRight: '1px solid #f0f0f0', 
        padding: '24px 0',
        flexShrink: 0,
        background: '#fff'
      }}>
        {sidebarItems.map(item => (
          <div
            key={item.key}
            onClick={() => scrollToSection(item.key)}
            style={{
              padding: '10px 24px',
              cursor: 'pointer',
              background: activeSection === item.key ? '#E6F4FF' : 'transparent',
              borderRight: activeSection === item.key ? '2px solid #1867FF' : '2px solid transparent',
              color: activeSection === item.key ? '#1867FF' : '#3F3F3F',
              fontWeight: activeSection === item.key ? 500 : 400,
            }}
            data-testid={`sidebar-${item.key}`}
          >
            {item.label}
          </div>
        ))}
      </div>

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
              type="text" 
              icon={<ArrowLeftOutlined />} 
              onClick={() => navigate('/contenido/dispositivos')}
              data-testid="button-back"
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
                  { key: 'delete', label: 'Eliminar dispositivo', danger: true }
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
                <Text style={{ color: '#8c8c8c' }}>
                  Configuración avanzada del dispositivo
                </Text>
              </ModulePanel>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeviceDetail;
