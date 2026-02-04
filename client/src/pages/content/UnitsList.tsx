import React, { useState, useEffect } from 'react';
import { PlusOutlined, UploadOutlined, MoreOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { Dropdown, Button, Spin, message, Modal } from 'antd';
import type { MenuProps } from 'antd';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';
import ImportUnitsDevicesModal from '../../components/common/ImportUnitsDevicesModal';

interface Unit {
  id: string;
  name: string;
  description: string | null;
  type: string;
  deviceId: string | null;
  createdBy: string;
  createdAt: string;
  modifiedBy: string;
  updatedAt: string;
}

interface DisplayUnit {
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

const UnitsList: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [units, setUnits] = useState<DisplayUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const pageSize = 100;

  const fetchUnits = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/units');
      if (response.ok) {
        const data: Unit[] = await response.json();
        const displayUnits: DisplayUnit[] = data.map(unit => ({
          id: unit.id,
          name: unit.name,
          description: unit.description || '-',
          type: unit.type === 'vehicle' ? 'Vehículo' : unit.type,
          assignedDevice: unit.deviceId || '-',
          createdBy: unit.createdBy,
          createdAt: formatDate(unit.createdAt),
          modifiedBy: unit.modifiedBy,
          modifiedAt: formatDate(unit.updatedAt),
        }));
        setUnits(displayUnits);
      }
    } catch (error) {
      console.error('Error fetching units:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnits();
  }, []);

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
    fetchUnits();
  };

  const columns: DefaultTableColumn<DisplayUnit>[] = [
    {
      key: 'name',
      title: 'Nombre',
      dataIndex: 'name',
      width: 200,
      fixed: 'left',
      sortable: true,
      render: (name: string, record: DisplayUnit) => (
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
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 48 }}>
              <Spin size="large" />
            </div>
          ) : (
            <DefaultTable
              columns={columns}
              data={units}
              rowKey="id"
              onRowClick={(record) => navigate(`/contenido/unidades/${record.id}`)}
              emptyTitle="No hay unidades"
              emptyDescription="No se encontraron unidades."
            />
          )}
        </ModulePanel>
        
        <TablePagination
          current={currentPage}
          pageSize={pageSize}
          total={units.length}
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

      <Button
        data-testid="button-reset-prototype"
        onClick={() => {
          Modal.confirm({
            title: 'Reiniciar prototipo',
            content: '¿Estás seguro de que deseas borrar todas las unidades y dispositivos? Esta acción no se puede deshacer.',
            okText: 'Sí, borrar todo',
            cancelText: 'Cancelar',
            okButtonProps: { danger: true },
            onOk: async () => {
              try {
                const response = await fetch('/api/reset-prototype', { method: 'DELETE' });
                if (response.ok) {
                  message.success('Prototipo reiniciado correctamente');
                  fetchUnits();
                } else {
                  message.error('Error al reiniciar el prototipo');
                }
              } catch (error) {
                message.error('Error al reiniciar el prototipo');
              }
            },
          });
        }}
        style={{
          position: 'fixed',
          bottom: 24,
          left: 24,
          background: '#262626',
          borderColor: '#262626',
          color: '#fff',
          borderRadius: 8,
        }}
      >
        Reiniciar prototipo <DeleteOutlined />
      </Button>
    </div>
  );
};

export default UnitsList;
