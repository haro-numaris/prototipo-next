import React, { useState } from 'react';
import { PlusOutlined, MoreOutlined, UploadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Dropdown, Button } from 'antd';
import type { MenuProps } from 'antd';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';
import ImportZonesModal, { CreatedZone } from '../../components/common/ImportZonesModal';

interface Zone {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  createdAt: string;
  modifiedBy: string;
  modifiedAt: string;
}

const initialMockZones: Zone[] = [
  { id: '1', name: 'test', description: '-', createdBy: 'hector.almeida@easytrack.mx', createdAt: '3 Febrero 2026, 09:23', modifiedBy: 'hector.almeida@easytrack.mx', modifiedAt: '3 Febrero 2026, 09:23' },
  { id: '2', name: 'Valle del rey', description: '-', createdBy: 'jesus.haro@numaris.com', createdAt: '30 Diciembre 2025, 13:26', modifiedBy: 'jesus.haro@numaris.com', modifiedAt: '30 Diciembre 2025, 13:26' },
  { id: '3', name: 'nueva arriba', description: '-', createdBy: 'mariana.manzo@numaris.com', createdAt: '30 Diciembre 2025, 10:02', modifiedBy: 'mariana.manzo@numaris.com', modifiedAt: '30 Diciembre 2025, 10:02' },
  { id: '4', name: 'México', description: '-', createdBy: 'mariana.manzo@numaris.com', createdAt: '30 Diciembre 2025, 09:48', modifiedBy: 'mariana.manzo@numaris.com', modifiedAt: '30 Diciembre 2025, 09:49' },
  { id: '5', name: 'nueva', description: '-', createdBy: 'mariana.manzo@numaris.com', createdAt: '29 Diciembre 2025, 11:55', modifiedBy: 'mariana.manzo@numaris.com', modifiedAt: '29 Diciembre 2025, 11:55' },
  { id: '6', name: 'Estadio AKRON', description: '-', createdBy: 'mariana.manzo@numaris.com', createdAt: '29 Diciembre 2025, 11:42', modifiedBy: 'mariana.manzo@numaris.com', modifiedAt: '29 Diciembre 2025, 11:42' },
  { id: '7', name: 'Centro de Guadalajara gra', description: '-', createdBy: 'mariana.manzo@numaris.com', createdAt: '29 Diciembre 2025, 10:09', modifiedBy: 'mariana.manzo@numaris.com', modifiedAt: '30 Diciembre 2025, 09:36' },
  { id: '8', name: 'Oficinas Numaris GDL', description: '-', createdBy: 'david.barba@numaris.com', createdAt: '16 Diciembre 2025, 12:58', modifiedBy: 'david.barba@numaris.com', modifiedAt: '16 Diciembre 2025, 12:58' },
  { id: '9', name: 'Expo Guadalajara', description: '-', createdBy: 'luis.bobadilla9@numaris.com', createdAt: '15 Diciembre 2025, 19:22', modifiedBy: 'luis.bobadilla9@numaris.com', modifiedAt: '15 Diciembre 2025, 19:22' },
];

const ZonesList: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [zones, setZones] = useState<Zone[]>(initialMockZones);
  const [testFileToLoad, setTestFileToLoad] = useState<'con_errores' | 'sin_errores' | 'erroneo' | null>(null);
  const pageSize = 100;

  const handleLoadTestFile = (type: 'con_errores' | 'sin_errores' | 'erroneo') => {
    setTestFileToLoad(type);
    setImportModalOpen(true);
  };

  const handleImportSuccess = (createdZones: CreatedZone[]) => {
    const newZones: Zone[] = createdZones.map(z => ({
      id: z.id,
      name: z.name,
      description: z.description,
      createdBy: z.createdBy,
      createdAt: z.createdAt,
      modifiedBy: z.modifiedBy,
      modifiedAt: z.modifiedAt,
    }));
    
    setZones(prev => [...newZones, ...prev]);
    setCurrentPage(1);
  };

  const headerMenuItems: MenuProps['items'] = [
    { 
      key: 'import', 
      label: 'Importar zonas',
      icon: <UploadOutlined />,
      onClick: () => setImportModalOpen(true),
    },
  ];

  const columns: DefaultTableColumn<Zone>[] = [
    {
      key: 'name',
      title: 'Nombre',
      dataIndex: 'name',
      width: 200,
      isLink: true,
    },
    {
      key: 'description',
      title: 'Descripción',
      dataIndex: 'description',
      width: 180,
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
          title="Zonas" 
          primaryAction={{
            label: 'Crear zona',
            onClick: () => navigate('/contenido/zonas/nueva'),
            icon: <PlusOutlined />
          }}
          extraAction={
            <Dropdown menu={{ items: headerMenuItems }} trigger={['click']}>
              <Button 
                data-testid="button-zones-menu"
                style={{ borderRadius: 8, width: 32, height: 32, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <MoreOutlined style={{ fontSize: 16 }} />
              </Button>
            </Dropdown>
          }
        />
      </div>
      
      <div style={{ padding: '0 24px 24px 24px', flex: zones.length > 0 ? 1 : 'none', display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          <DefaultTable
            columns={columns}
            data={zones}
            rowKey="id"
            onRowClick={(record) => navigate(`/contenido/zonas/${record.id}`)}
            emptyTitle="No hay zonas"
            emptyDescription="No se encontraron zonas."
          />
        </ModulePanel>
        
        <TablePagination
          current={currentPage}
          pageSize={pageSize}
          total={zones.length}
          onChange={(page: number) => setCurrentPage(page)}
          itemName="Zonas"
        />
      </div>

      <ImportZonesModal
        open={importModalOpen}
        onClose={() => {
          setImportModalOpen(false);
          setTestFileToLoad(null);
        }}
        onSuccess={handleImportSuccess}
        testFileToLoad={testFileToLoad}
        onTestFileLoaded={() => setTestFileToLoad(null)}
        existingZones={zones.map(z => ({ id: z.id, name: z.name }))}
      />

      {importModalOpen && (
        <div style={{ 
          position: 'fixed', 
          bottom: 40, 
          left: '50%', 
          transform: 'translateX(-50%)',
          display: 'flex', 
          gap: 12,
          zIndex: 2000
        }}>
          <Button
            onClick={() => handleLoadTestFile('con_errores')}
            style={{ background: '#1F1F1F', color: '#fff', border: 'none', borderRadius: 8, height: 40, padding: '0 20px' }}
            data-testid="button-load-test-errors"
          >
            Archivo con errores
          </Button>
          <Button
            onClick={() => handleLoadTestFile('sin_errores')}
            style={{ background: '#1F1F1F', color: '#fff', border: 'none', borderRadius: 8, height: 40, padding: '0 20px' }}
            data-testid="button-load-test-success"
          >
            Archivo sin errores
          </Button>
          <Button
            onClick={() => handleLoadTestFile('erroneo')}
            style={{ background: '#1F1F1F', color: '#fff', border: 'none', borderRadius: 8, height: 40, padding: '0 20px' }}
            data-testid="button-load-test-wrong"
          >
            Archivo erróneo
          </Button>
        </div>
      )}
    </div>
  );
};

export default ZonesList;
