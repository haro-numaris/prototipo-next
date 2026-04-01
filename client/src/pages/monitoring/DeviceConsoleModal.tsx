import React, { useState } from 'react';
import { Modal, Button, Select, Dropdown, Tooltip, Empty } from 'antd';
import {
  CloseOutlined,
  InfoCircleOutlined,
  ReloadOutlined,
  DownOutlined,
  DesktopOutlined,
  SendOutlined,
} from '@ant-design/icons';
import { Monitor, Terminal } from 'lucide-react';

interface CommandRecord {
  id: string;
  time: string;
  command: string;
  sentBy: string;
  status: 'pending' | 'sent' | 'error' | 'cancelled' | 'response';
  chainCommands?: string[];
}

interface CommandDefinition {
  name: string;
  description: string;
}

const AVAILABLE_COMMANDS: CommandDefinition[] = [
  { name: 'Version_de_firmware', description: 'Obtener la version de firmware del dispositivo' },
  { name: 'Activar_trip_odometer', description: 'Activar el odómetro de viaje del dispositivo' },
  { name: 'Reiniciar_dispositivo', description: 'Reiniciar el dispositivo de forma remota' },
  { name: 'Obtener_ubicacion', description: 'Solicitar la ubicación actual del dispositivo' },
  { name: 'Configurar_intervalo', description: 'Configurar el intervalo de reporte del dispositivo' },
];

const MOCK_COMMANDS: CommandRecord[] = [
  { id: '1', time: '10:41:14 pm', command: 'Version_de_firmware', sentBy: 'mariana.manzo+test@numaris.com', status: 'sent', chainCommands: ['getver'] },
  { id: '2', time: '10:40:59 pm', command: 'Version_de_firmware', sentBy: 'mariana.manzo+test@numaris.com', status: 'sent' },
  { id: '3', time: '10:40:51 pm', command: 'Activar_trip_odometer', sentBy: 'mariana.manzo+test@numaris.com', status: 'sent' },
  { id: '4', time: '10:40:15 pm', command: 'Activar_trip_odometer', sentBy: 'mariana.manzo+test@numaris.com', status: 'sent' },
  { id: '5', time: '10:40:05 pm', command: 'Version_de_firmware', sentBy: 'mariana.manzo+test@numaris.com', status: 'cancelled' },
];

type FilterType = 'all' | 'pending' | 'sent' | 'error' | 'cancelled' | 'responses';

const FILTER_OPTIONS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'Todos los registros' },
  { key: 'pending', label: 'Pendientes' },
  { key: 'sent', label: 'Enviados' },
  { key: 'error', label: 'Con error' },
  { key: 'cancelled', label: 'Cancelados' },
  { key: 'responses', label: 'Respuestas de comandos' },
];

interface DeviceConsoleModalProps {
  open: boolean;
  onClose: () => void;
  unitName: string;
  unitLabel?: string;
}

const DeviceConsoleModal: React.FC<DeviceConsoleModalProps> = ({ open, onClose, unitName, unitLabel }) => {
  const [activeTab, setActiveTab] = useState<'activity' | 'commands'>('commands');
  const [selectedCommand, setSelectedCommand] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const filteredCommands = MOCK_COMMANDS.filter(cmd => {
    if (filter === 'all') return true;
    if (filter === 'pending') return cmd.status === 'pending';
    if (filter === 'sent') return cmd.status === 'sent';
    if (filter === 'error') return cmd.status === 'error';
    if (filter === 'cancelled') return cmd.status === 'cancelled';
    if (filter === 'responses') return cmd.status === 'response';
    return true;
  });

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={780}
      title={
        <span style={{ fontSize: 16, fontWeight: 600 }}>Consola de Dispositivo</span>
      }
      closeIcon={<CloseOutlined />}
      styles={{ body: { padding: 0 } }}
      data-testid="modal-device-console"
    >
      <div style={{ display: 'flex', minHeight: 420 }}>
        <div style={{ width: 200, borderRight: '1px solid #f0f0f0', padding: '16px 0' }}>
          <div style={{ padding: '0 16px', marginBottom: 4 }}>
            <a style={{ color: '#1867FF', fontWeight: 500, fontSize: 14 }} data-testid="link-device-name">
              {unitLabel || unitName}
            </a>
          </div>
          <div style={{ padding: '0 16px', marginBottom: 16, color: '#667085', fontSize: 13 }}>
            {unitName}
          </div>

          <div style={{ padding: '0 16px', marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#344054', textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Herramientas
            </span>
          </div>

          <div
            data-testid="tab-activity"
            onClick={() => setActiveTab('activity')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 16px',
              cursor: 'pointer',
              background: activeTab === 'activity' ? '#F0F5FF' : 'transparent',
              color: activeTab === 'activity' ? '#1867FF' : '#344054',
              fontWeight: activeTab === 'activity' ? 500 : 400,
              fontSize: 14,
            }}
          >
            <Monitor size={16} />
            Actividad
          </div>
          <div
            data-testid="tab-commands"
            onClick={() => setActiveTab('commands')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 16px',
              cursor: 'pointer',
              background: activeTab === 'commands' ? '#F0F5FF' : 'transparent',
              color: activeTab === 'commands' ? '#1867FF' : '#344054',
              fontWeight: activeTab === 'commands' ? 500 : 400,
              fontSize: 14,
            }}
          >
            <Terminal size={16} />
            Comandos
          </div>
        </div>

        <div style={{ flex: 1, padding: '20px 24px', display: 'flex', flexDirection: 'column' }}>
          {activeTab === 'activity' && (
            <div>
              <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Actividad</div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 280 }}>
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={<span style={{ color: '#667085' }}>No hay actividad disponible</span>}
                />
              </div>
            </div>
          )}

          {activeTab === 'commands' && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Comandos</div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 13, color: '#344054', marginBottom: 6 }}>Enviar comando</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Select
                    placeholder="Seleccionar comando"
                    style={{ flex: 1 }}
                    value={selectedCommand}
                    onChange={setSelectedCommand}
                    allowClear
                    data-testid="select-command"
                    optionRender={(option) => {
                      const cmd = AVAILABLE_COMMANDS.find(c => c.name === option.value);
                      return (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>{option.label}</span>
                          {cmd && (
                            <Tooltip title={cmd.description}>
                              <InfoCircleOutlined style={{ color: '#8c8c8c', fontSize: 14 }} />
                            </Tooltip>
                          )}
                        </div>
                      );
                    }}
                    options={AVAILABLE_COMMANDS.map(c => ({ label: c.name, value: c.name }))}
                  />
                  <Button type="primary" data-testid="button-send-command">
                    Enviar
                  </Button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: '#344054' }}>Historial de comandos</span>
                <Dropdown
                  menu={{
                    items: FILTER_OPTIONS.map(f => ({
                      key: f.key,
                      label: f.label,
                      onClick: () => setFilter(f.key),
                    })),
                  }}
                  trigger={['click']}
                >
                  <Button type="text" size="small" style={{ color: '#1867FF', fontSize: 13 }} data-testid="button-filter-commands">
                    {FILTER_OPTIONS.find(f => f.key === filter)?.label} <DownOutlined style={{ fontSize: 10 }} />
                  </Button>
                </Dropdown>
              </div>

              <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, flex: 1, overflow: 'auto' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 16px',
                  background: '#fafafa',
                  borderBottom: '1px solid #f0f0f0',
                  fontSize: 13,
                  fontWeight: 500,
                  color: '#344054',
                }}>
                  <span>31 de Marzo de 2026</span>
                  <Button type="text" icon={<ReloadOutlined />} size="small" data-testid="button-reload-commands" />
                </div>

                {filteredCommands.map((cmd) => (
                  <div key={cmd.id}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '10px 16px',
                        borderBottom: '1px solid #f5f5f5',
                        fontSize: 13,
                        gap: 12,
                      }}
                      data-testid={`command-row-${cmd.id}`}
                    >
                      <span style={{ color: '#667085', width: 90, flexShrink: 0 }}>{cmd.time}</span>
                      <span style={{ flex: 1, color: '#344054' }}>
                        {cmd.command} enviado por {cmd.sentBy}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        {cmd.chainCommands && (
                          <Button
                            type="link"
                            size="small"
                            style={{ fontSize: 12, padding: 0 }}
                            onClick={() => setExpandedRow(expandedRow === cmd.id ? null : cmd.id)}
                            data-testid={`button-toggle-chain-${cmd.id}`}
                          >
                            {expandedRow === cmd.id ? 'Ver menos' : 'Ver más'}
                          </Button>
                        )}
                        <Button type="link" danger size="small" style={{ fontSize: 12, padding: 0 }} data-testid={`button-cancel-${cmd.id}`}>
                          Cancelar
                        </Button>
                        <Tooltip title={`Comando: ${cmd.command}`}>
                          <InfoCircleOutlined style={{ color: '#8c8c8c', cursor: 'pointer' }} />
                        </Tooltip>
                      </div>
                    </div>
                    {expandedRow === cmd.id && cmd.chainCommands && (
                      <div style={{ padding: '8px 16px 8px 106px', background: '#fafafa', borderBottom: '1px solid #f5f5f5' }}>
                        <div style={{ fontSize: 12, color: '#667085', marginBottom: 4 }}>Cadena de comandos:</div>
                        {cmd.chainCommands.map((chain, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#344054', padding: '2px 0' }}>
                            <span style={{ color: '#8c8c8c', width: 20 }}>{i + 1}</span>
                            <code style={{ background: '#f0f0f0', padding: '1px 6px', borderRadius: 4, fontSize: 12 }}>{chain}</code>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {filteredCommands.length === 0 && (
                  <div style={{ padding: 40, textAlign: 'center' }}>
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Sin registros" />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default DeviceConsoleModal;
