import React, { useState } from 'react';
import { PlusOutlined, UploadOutlined, MoreOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Dropdown, Button } from 'antd';
import type { MenuProps } from 'antd';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';
import ImportUnitsDevicesModal from '../../components/common/ImportUnitsDevicesModal';

export interface Device {
  id: string;
  identifier: string;
  manufacturer: string;
  model: string;
  type: string;
  description: string;
  phone: string;
  password: string;
  createdBy: string;
  createdAt: string;
  modifiedBy: string;
  modifiedAt: string;
  unitId?: string;
  unitName?: string;
}

export const mockDevices: Device[] = [
  { id: '1', identifier: '863719065382492', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'david.barba@numaris.com', createdAt: '17 Septiembre 2025, 22:15', modifiedBy: 'david.barba@numaris.com', modifiedAt: '17 Septiembre 2025, 22:15', unitId: '15', unitName: 'TNC 115' },
  { id: '2', identifier: '860896050072271', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'nicolas.rodriguez@numaris.com', createdAt: '15 Septiembre 2025, 10:30', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '15 Septiembre 2025, 10:30' },
  { id: '3', identifier: '860896050105147', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'nicolas.rodriguez@numaris.com', createdAt: '14 Septiembre 2025, 09:45', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '14 Septiembre 2025, 09:45' },
  { id: '4', identifier: '860896050197219', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'jesus.haro@numaris.com', createdAt: '13 Septiembre 2025, 14:20', modifiedBy: 'jesus.haro@numaris.com', modifiedAt: '13 Septiembre 2025, 14:20' },
  { id: '5', identifier: '860896050217389', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'jesus.haro@numaris.com', createdAt: '12 Septiembre 2025, 11:15', modifiedBy: 'jesus.haro@numaris.com', modifiedAt: '12 Septiembre 2025, 11:15' },
  { id: '6', identifier: '860896050343326', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'hector.almeida@easytrack.mx', createdAt: '11 Septiembre 2025, 16:45', modifiedBy: 'hector.almeida@easytrack.mx', modifiedAt: '11 Septiembre 2025, 16:45' },
  { id: '7', identifier: '860896050359538', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'alberto.barba@easytrack.mx', createdAt: '10 Septiembre 2025, 08:30', modifiedBy: 'alberto.barba@easytrack.mx', modifiedAt: '10 Septiembre 2025, 08:30' },
  { id: '8', identifier: '860896050367341', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'david.barba@numaris.com', createdAt: '9 Septiembre 2025, 13:00', modifiedBy: 'david.barba@numaris.com', modifiedAt: '9 Septiembre 2025, 13:00' },
  { id: '9', identifier: '860896050368091', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'nicolas.rodriguez@numaris.com', createdAt: '8 Septiembre 2025, 15:30', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '8 Septiembre 2025, 15:30' },
  { id: '10', identifier: '860896050369321', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'jesus.haro@numaris.com', createdAt: '7 Septiembre 2025, 10:00', modifiedBy: 'jesus.haro@numaris.com', modifiedAt: '7 Septiembre 2025, 10:00' },
  { id: '11', identifier: '860896050373463', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'hector.almeida@easytrack.mx', createdAt: '6 Septiembre 2025, 14:15', modifiedBy: 'hector.almeida@easytrack.mx', modifiedAt: '6 Septiembre 2025, 14:15' },
  { id: '12', identifier: '860896050376441', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'alberto.barba@easytrack.mx', createdAt: '5 Septiembre 2025, 09:30', modifiedBy: 'alberto.barba@easytrack.mx', modifiedAt: '5 Septiembre 2025, 09:30' },
  { id: '13', identifier: '860896050389287', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'david.barba@numaris.com', createdAt: '4 Septiembre 2025, 11:45', modifiedBy: 'david.barba@numaris.com', modifiedAt: '4 Septiembre 2025, 11:45' },
  { id: '14', identifier: '860896050402684', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'nicolas.rodriguez@numaris.com', createdAt: '3 Septiembre 2025, 16:00', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '3 Septiembre 2025, 16:00' },
  { id: '15', identifier: '860896050410562', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'jesus.haro@numaris.com', createdAt: '2 Septiembre 2025, 08:15', modifiedBy: 'jesus.haro@numaris.com', modifiedAt: '2 Septiembre 2025, 08:15' },
  { id: '16', identifier: '860896050425107', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'hector.almeida@easytrack.mx', createdAt: '1 Septiembre 2025, 13:30', modifiedBy: 'hector.almeida@easytrack.mx', modifiedAt: '1 Septiembre 2025, 13:30' },
  { id: '17', identifier: '860896050427863', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'alberto.barba@easytrack.mx', createdAt: '31 Agosto 2025, 10:45', modifiedBy: 'alberto.barba@easytrack.mx', modifiedAt: '31 Agosto 2025, 10:45' },
  { id: '18', identifier: '860896050428341', manufacturer: 'Teltonika', model: 'FMC130', type: 'GPS', description: '-', phone: '-', password: '-', createdBy: 'david.barba@numaris.com', createdAt: '30 Agosto 2025, 15:00', modifiedBy: 'david.barba@numaris.com', modifiedAt: '30 Agosto 2025, 15:00' },
];

const DevicesList: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const pageSize = 100;

  const menuItems: MenuProps['items'] = [
    {
      key: 'import',
      label: 'Importar (CSV)',
      icon: <UploadOutlined />,
      onClick: () => setImportModalOpen(true),
    },
  ];

  const handleImportSuccess = () => {
    setCurrentPage(1);
  };

  const columns: DefaultTableColumn<Device>[] = [
    {
      key: 'identifier',
      title: 'Identificador',
      dataIndex: 'identifier',
      width: 200,
      fixed: 'left',
      sortable: true,
      render: (identifier: string, record: Device) => (
        <a 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/contenido/dispositivos/${record.id}`);
          }}
          style={{ 
            color: '#1867FF', 
            fontWeight: 500,
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={identifier}
          data-testid={`link-device-${record.id}`}
        >
          {identifier}
        </a>
      ),
    },
    {
      key: 'manufacturer',
      title: 'Fabricante',
      dataIndex: 'manufacturer',
      width: 150,
    },
    {
      key: 'model',
      title: 'Modelo',
      dataIndex: 'model',
      width: 120,
    },
    {
      key: 'type',
      title: 'Tipo',
      dataIndex: 'type',
      width: 100,
    },
    {
      key: 'description',
      title: 'Descripción',
      dataIndex: 'description',
      width: 200,
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title="Dispositivos" 
          primaryAction={{
            label: 'Crear Dispositivo',
            onClick: () => navigate('/contenido/dispositivos/new'),
            icon: <PlusOutlined />
          }}
          extraAction={
            <Dropdown menu={{ items: menuItems }} trigger={['click']}>
              <Button 
                data-testid="button-devices-menu"
                style={{ borderRadius: 8, width: 32, height: 32, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <MoreOutlined style={{ fontSize: 16 }} />
              </Button>
            </Dropdown>
          }
        />
      </div>
      
      <div style={{ padding: '0 24px 24px 24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          <DefaultTable
            columns={columns}
            data={mockDevices}
            rowKey="id"
            onRowClick={(record) => navigate(`/contenido/dispositivos/${record.id}`)}
            emptyTitle="No hay dispositivos"
            emptyDescription="No se encontraron dispositivos."
          />
        </ModulePanel>
        
        <TablePagination
          current={currentPage}
          pageSize={pageSize}
          total={mockDevices.length}
          onChange={(page: number) => setCurrentPage(page)}
          itemName="Dispositivos"
        />
      </div>

      <ImportUnitsDevicesModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        origin="devices"
        onSuccess={handleImportSuccess}
      />
    </div>
  );
};

export default DevicesList;
