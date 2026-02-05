import React, { useState, useEffect } from 'react';
import { PlusOutlined, MoreOutlined, UploadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Dropdown, Button, Spin } from 'antd';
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

interface APIZone {
  id: string;
  name: string;
  description: string | null;
  createdBy: string;
  createdAt: string;
  modifiedBy: string;
  updatedAt: string;
}

const formatDate = (dateString: string | null): string => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  const day = date.getDate();
  const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${day} ${month} ${year}, ${hours}:${minutes}`;
};

const ZonesList: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(true);
  const [testFileToLoad, setTestFileToLoad] = useState<'con_errores' | 'sin_errores' | 'erroneo' | null>(null);
  const pageSize = 100;

  const handleLoadTestFile = (type: 'con_errores' | 'sin_errores' | 'erroneo') => {
    setTestFileToLoad(type);
    setImportModalOpen(true);
  };

  const fetchZones = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/zones');
      if (response.ok) {
        const data: APIZone[] = await response.json();
        const displayZones: Zone[] = data.map(zone => ({
          id: zone.id,
          name: zone.name,
          description: zone.description || '-',
          createdBy: zone.createdBy,
          createdAt: formatDate(zone.createdAt),
          modifiedBy: zone.modifiedBy,
          modifiedAt: formatDate(zone.updatedAt),
        }));
        setZones(displayZones);
      }
    } catch (error) {
      console.error('Error fetching zones:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchZones();
  }, []);

  const handleImportSuccess = (createdZones: CreatedZone[]) => {
    fetchZones();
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
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 48 }}>
              <Spin size="large" />
            </div>
          ) : (
            <DefaultTable
              columns={columns}
              data={zones}
              rowKey="id"
              onRowClick={(record) => navigate(`/contenido/zonas/${record.id}`)}
              emptyTitle="No hay zonas"
              emptyDescription="No se encontraron zonas."
            />
          )}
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
