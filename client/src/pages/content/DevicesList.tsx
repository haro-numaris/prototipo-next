import React, { useState, useEffect } from 'react';
import { PlusOutlined, UploadOutlined, MoreOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Dropdown, Button, Spin } from 'antd';
import type { MenuProps } from 'antd';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';
import ImportUnitsDevicesModal from '../../components/common/ImportUnitsDevicesModal';

interface ApiDevice {
  id: string;
  identifier: string;
  name: string | null;
  description: string | null;
  manufacturer: string | null;
  model: string | null;
  phone: string | null;
  password: string | null;
  status: string;
  createdBy: string;
  createdAt: string;
  modifiedBy: string;
  updatedAt: string;
}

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

const DevicesList: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [testFileToLoad, setTestFileToLoad] = useState<'con_errores' | 'sin_errores' | 'erroneo' | null>(null);
  const pageSize = 100;

  const handleLoadTestFile = (type: 'con_errores' | 'sin_errores' | 'erroneo') => {
    setTestFileToLoad(type);
    setImportModalOpen(true);
  };

  const fetchDevices = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/devices');
      if (response.ok) {
        const data: ApiDevice[] = await response.json();
        const displayDevices: Device[] = data.map(device => ({
          id: device.id,
          identifier: device.identifier,
          manufacturer: device.manufacturer || '-',
          model: device.model || '-',
          type: 'GPS',
          description: device.description || '-',
          phone: device.phone || '-',
          password: device.password || '-',
          createdBy: device.createdBy,
          createdAt: formatDate(device.createdAt),
          modifiedBy: device.modifiedBy,
          modifiedAt: formatDate(device.updatedAt),
        }));
        setDevices(displayDevices);
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const menuItems: MenuProps['items'] = [
    {
      key: 'import',
      label: 'Importar unidades',
      icon: <UploadOutlined />,
      onClick: () => setImportModalOpen(true),
    },
  ];

  const handleImportSuccess = () => {
    setCurrentPage(1);
    fetchDevices();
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
      
      <div style={{ padding: '0 24px 24px 24px', flex: devices.length > 0 ? 1 : 'none', display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 48 }}>
              <Spin size="large" />
            </div>
          ) : (
            <DefaultTable
              columns={columns}
              data={devices}
              rowKey="id"
              onRowClick={(record) => navigate(`/contenido/dispositivos/${record.id}`)}
              emptyTitle="No hay dispositivos"
              emptyDescription="No se encontraron dispositivos."
            />
          )}
        </ModulePanel>
        
        <TablePagination
          current={currentPage}
          pageSize={pageSize}
          total={devices.length}
          onChange={(page: number) => setCurrentPage(page)}
          itemName="Dispositivos"
        />
      </div>

      <ImportUnitsDevicesModal
        open={importModalOpen}
        onClose={() => {
          setImportModalOpen(false);
          setTestFileToLoad(null);
        }}
        origin="devices"
        onSuccess={handleImportSuccess}
        testFileToLoad={testFileToLoad}
        onTestFileLoaded={() => setTestFileToLoad(null)}
      />

      {importModalOpen && (
        <div style={{ 
          position: 'fixed', 
          bottom: 24, 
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

export default DevicesList;
