import React, { useState } from 'react';
import { PlusOutlined, UploadOutlined, MoreOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Dropdown, Button } from 'antd';
import type { MenuProps } from 'antd';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';
import ImportUnitsDevicesModal from '../../components/common/ImportUnitsDevicesModal';

interface Unit {
  id: string;
  name: string;
  description: string;
  type: string;
  assignedDevice: string;
  createdBy: string;
  createdAt: string;
  modifiedBy: string;
  modifiedAt: string;
}

const mockUnits: Unit[] = [
  { id: '1', name: 'Unidad de prueba 123', description: '-', type: 'Vehículo', assignedDevice: '-', createdBy: 'jesus.haro@numaris.com', createdAt: '16 Diciembre 2025, 12:34', modifiedBy: 'jesus.haro@numaris.com', modifiedAt: '16 Diciembre 2025, 12:34' },
  { id: '2', name: 'prueba', description: 'ads', type: 'Vehículo', assignedDevice: '-', createdBy: 'jesus.haro@numaris.com', createdAt: '7 Noviembre 2025, 13:49', modifiedBy: 'jesus.haro@numaris.com', modifiedAt: '7 Noviembre 2025, 13:49' },
  { id: '3', name: 'test1234567', description: '-', type: 'Vehículo', assignedDevice: '-', createdBy: 'nicolas.rodriguez@numaris.com', createdAt: '31 Octubre 2025, 15:43', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '31 Octubre 2025, 15:43' },
  { id: '4', name: 'test4321', description: '-', type: 'Vehículo', assignedDevice: '-', createdBy: 'nicolas.rodriguez@numaris.com', createdAt: '31 Octubre 2025, 15:43', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '31 Octubre 2025, 15:43' },
  { id: '5', name: 'test 123456', description: '-', type: 'Vehículo', assignedDevice: '-', createdBy: 'nicolas.rodriguez@numaris.com', createdAt: '31 Octubre 2025, 15:40', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '31 Octubre 2025, 15:40' },
  { id: '6', name: 'test 12345', description: '-', type: 'Vehículo', assignedDevice: '-', createdBy: 'nicolas.rodriguez@numaris.com', createdAt: '31 Octubre 2025, 15:39', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '31 Octubre 2025, 15:39' },
  { id: '7', name: 'test 1234', description: '-', type: 'Vehículo', assignedDevice: '-', createdBy: 'nicolas.rodriguez@numaris.com', createdAt: '31 Octubre 2025, 15:39', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '31 Octubre 2025, 15:39' },
  { id: '8', name: 'Unidad de prueba X', description: 'Esta es una unidad de prueba', type: 'Vehículo', assignedDevice: 'Nueva unidad de prueba', createdBy: 'jesus.haro@numaris.com', createdAt: '24 Octubre 2025, 15:59', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '24 Octubre 2025, 15:59' },
  { id: '9', name: 'test', description: '-', type: 'Vehículo', assignedDevice: '-', createdBy: 'nicolas.rodriguez@numaris.com', createdAt: '16 Octubre 2025, 10:14', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '16 Octubre 2025, 10:14' },
  { id: '10', name: 'TestOct9', description: '-', type: 'Vehículo', assignedDevice: '-', createdBy: 'hector.almeida@easytrack.mx', createdAt: '9 Octubre 2025, 13:08', modifiedBy: 'hector.almeida@easytrack.mx', modifiedAt: '9 Octubre 2025, 13:08' },
  { id: '11', name: 'test1234567889', description: '-', type: 'Vehículo', assignedDevice: '-', createdBy: 'nicolas.rodriguez@numaris.com', createdAt: '9 Octubre 2025, 11:44', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '9 Octubre 2025, 11:44' },
  { id: '12', name: 'test', description: '-', type: 'Vehículo', assignedDevice: '-', createdBy: 'nicolas.rodriguez@numaris.com', createdAt: '9 Octubre 2025, 11:42', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '9 Octubre 2025, 11:42' },
  { id: '13', name: 'teeest', description: '-', type: 'Vehículo', assignedDevice: '-', createdBy: 'nicolas.rodriguez@numaris.com', createdAt: '9 Octubre 2025, 11:40', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '9 Octubre 2025, 11:40' },
  { id: '14', name: 'test 1234556', description: '-', type: 'Vehículo', assignedDevice: 'prueba', createdBy: 'nicolas.rodriguez@numaris.com', createdAt: '9 Octubre 2025, 11:38', modifiedBy: 'nicolas.rodriguez@numaris.com', modifiedAt: '9 Octubre 2025, 11:38' },
  { id: '15', name: 'Daniel Sanchez', description: '-', type: 'Vehículo', assignedDevice: '863719067340225', createdBy: 'david.barba@numaris.com', createdAt: '29 Septiembre 2025, 13:32', modifiedBy: 'david.barba@numaris.com', modifiedAt: '3 Octubre 2025, 12:56' },
  { id: '16', name: 'TCV-dorito-1306', description: '-', type: 'Vehículo', assignedDevice: '865124070147220', createdBy: 'alberto.barba@easytrack.mx', createdAt: '22 Septiembre 2025, 18:20', modifiedBy: 'alberto.barba@easytrack.mx', modifiedAt: '22 Septiembre 2025, 18:20' },
  { id: '17', name: 'TCV-dorito-1305', description: '-', type: 'Vehículo', assignedDevice: '865124070147154', createdBy: 'alberto.barba@easytrack.mx', createdAt: '22 Septiembre 2025, 18:20', modifiedBy: 'alberto.barba@easytrack.mx', modifiedAt: '22 Septiembre 2025, 18:20' },
  { id: '18', name: 'TCV-dorito-1304', description: '-', type: 'Vehículo', assignedDevice: '863719069593706', createdBy: 'alberto.barba@easytrack.mx', createdAt: '22 Septiembre 2025, 18:20', modifiedBy: 'alberto.barba@easytrack.mx', modifiedAt: '22 Septiembre 2025, 18:20' },
];

const UnitsList: React.FC = () => {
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

  const columns: DefaultTableColumn<Unit>[] = [
    {
      key: 'name',
      title: 'Nombre',
      dataIndex: 'name',
      width: 200,
      fixed: 'left',
      sortable: true,
      render: (name: string, record: Unit) => (
        <a 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/contenido/unidades/${record.id}`);
          }}
          style={{ 
            color: '#1867FF', 
            fontWeight: 500,
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={name}
          data-testid={`link-unit-${record.id}`}
        >
          {name}
        </a>
      ),
    },
    {
      key: 'description',
      title: 'Descripción',
      dataIndex: 'description',
      width: 150,
    },
    {
      key: 'type',
      title: 'Tipo',
      dataIndex: 'type',
      width: 100,
    },
    {
      key: 'assignedDevice',
      title: 'Dispositivo asignado',
      dataIndex: 'assignedDevice',
      width: 180,
      render: (text: string) => (
        <span 
          style={{ 
            color: text !== '-' ? '#1867FF' : '#3F3F3F',
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={text}
        >
          {text}
        </span>
      ),
    },
    {
      key: 'createdBy',
      title: 'Creado por',
      dataIndex: 'createdBy',
      width: 200,
    },
    {
      key: 'createdAt',
      title: 'Fecha de creación',
      dataIndex: 'createdAt',
      width: 180,
      sortable: true,
    },
    {
      key: 'modifiedBy',
      title: 'Modificado por',
      dataIndex: 'modifiedBy',
      width: 200,
    },
    {
      key: 'modifiedAt',
      title: 'Fecha de modificación',
      dataIndex: 'modifiedAt',
      width: 180,
      sortable: true,
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title="Unidades" 
          primaryAction={{
            label: 'Crear Unidad',
            onClick: () => navigate('/contenido/unidades/new'),
            icon: <PlusOutlined />
          }}
          extraAction={
            <Dropdown menu={{ items: menuItems }} trigger={['click']}>
              <Button 
                data-testid="button-units-menu"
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
            data={mockUnits}
            rowKey="id"
            onRowClick={(record) => navigate(`/contenido/unidades/${record.id}`)}
            emptyTitle="No hay unidades"
            emptyDescription="No se encontraron unidades."
          />
        </ModulePanel>
        
        <TablePagination
          current={currentPage}
          pageSize={pageSize}
          total={mockUnits.length}
          onChange={(page: number) => setCurrentPage(page)}
          itemName="Unidades"
        />
      </div>

      <ImportUnitsDevicesModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        origin="units"
        onSuccess={handleImportSuccess}
      />
    </div>
  );
};

export default UnitsList;
