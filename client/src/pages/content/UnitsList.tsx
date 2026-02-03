import React, { useState } from 'react';
import { Table, Button, Spin, Typography } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { CustomPagination } from '../../components/common/CustomPagination';
import { ColumnCustomizer, ColumnConfig } from '../../components/common/ColumnCustomizer';
import { TableConfigIcon } from '../../components/common/CustomIcons';
import { TableEmptyState } from '../../components/common/TableEmptyState';

const { Text } = Typography;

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
  const [pageSize] = useState(100);
  const [columnCustomizerOpen, setColumnCustomizerOpen] = useState(false);
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>([
    { key: 'name', title: 'Nombre', visible: true, pinned: true },
    { key: 'description', title: 'Descripción', visible: true },
    { key: 'type', title: 'Tipo', visible: true },
    { key: 'assignedDevice', title: 'Dispositivo asignado', visible: true },
    { key: 'createdBy', title: 'Creado por', visible: true },
    { key: 'createdAt', title: 'Fecha de creación', visible: true },
    { key: 'modifiedBy', title: 'Modificado por', visible: true },
    { key: 'modifiedAt', title: 'Fecha de modificación', visible: true },
  ]);

  const isLoading = false;

  const paginatedUnits = mockUnits.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const columns = [
    {
      title: 'Nombre',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      fixed: 'left' as const,
      sorter: (a: Unit, b: Unit) => a.name.localeCompare(b.name),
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
        >
          {name}
        </a>
      ),
    },
    {
      title: 'Descripción',
      dataIndex: 'description',
      key: 'description',
      width: 150,
      ellipsis: true,
      render: (text: string) => (
        <span 
          style={{ 
            color: '#3F3F3F',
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
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      ellipsis: true,
      render: (text: string) => (
        <span 
          style={{ 
            color: '#3F3F3F',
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
      title: 'Dispositivo asignado',
      dataIndex: 'assignedDevice',
      key: 'assignedDevice',
      width: 180,
      ellipsis: true,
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
      title: 'Creado por',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 200,
      ellipsis: true,
      render: (text: string) => (
        <span 
          style={{ 
            color: '#3F3F3F',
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
      title: 'Fecha de creación',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      ellipsis: true,
      sorter: (a: Unit, b: Unit) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      render: (text: string) => (
        <span 
          style={{ 
            color: '#3F3F3F',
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
      title: 'Modificado por',
      dataIndex: 'modifiedBy',
      key: 'modifiedBy',
      width: 200,
      ellipsis: true,
      render: (text: string) => (
        <span 
          style={{ 
            color: '#3F3F3F',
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
      title: 'Fecha de modificación',
      dataIndex: 'modifiedAt',
      key: 'modifiedAt',
      width: 180,
      ellipsis: true,
      sorter: (a: Unit, b: Unit) => new Date(a.modifiedAt).getTime() - new Date(b.modifiedAt).getTime(),
      render: (text: string) => (
        <span 
          style={{ 
            color: '#3F3F3F',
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
      title: (
        <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <ColumnCustomizer
            open={columnCustomizerOpen}
            onClose={() => setColumnCustomizerOpen(false)}
            columns={columnConfig}
            onApply={setColumnConfig}
          >
            <div 
              onClick={(e) => {
                e.stopPropagation();
                setColumnCustomizerOpen(true);
              }}
              style={{ cursor: 'pointer' }}
              data-testid="button-column-customizer"
            >
              <TableConfigIcon style={{ fontSize: 16, color: '#bfbfbf' }} />
            </div>
          </ColumnCustomizer>
        </div>
      ),
      key: 'actions',
      width: 48,
      fixed: 'right' as const,
      className: 'column-config-cell',
      render: () => <div style={{ width: 48 }} />,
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
        />
      </div>
      
      <div style={{ padding: '0 24px 24px 24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          <Spin spinning={isLoading}>
            <Table 
              className="module-table"
              columns={columns}
              dataSource={paginatedUnits}
              rowKey="id"
              pagination={false}
              scroll={{ x: 1200, y: 'calc(100vh - 280px)' }}
              locale={{
                emptyText: (
                  <TableEmptyState 
                    title="No hay unidades"
                    description="No se encontraron unidades."
                  />
                )
              }}
              onRow={(record) => ({
                onClick: () => navigate(`/contenido/unidades/${record.id}`),
                style: { cursor: 'pointer' }
              })}
            />
          </Spin>
        </ModulePanel>
        <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
          <CustomPagination
            current={currentPage}
            pageSize={pageSize}
            total={mockUnits.length}
            onChange={(page) => setCurrentPage(page)}
            itemName="Unidades"
          />
        </div>
      </div>
    </div>
  );
};

export default UnitsList;
