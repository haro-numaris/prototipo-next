import React, { useState } from 'react';
import { 
  Table, Input, Dropdown, message, Modal, Space, Tag
} from 'antd';
import { SearchOutlined, PlusOutlined, MoreOutlined, EditOutlined, CopyOutlined, StopOutlined, CheckCircleOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useProfileStore, ProfileData } from '../../lib/profileStore';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';

const ProfilesList: React.FC = () => {
  const navigate = useNavigate();
  const profiles = useProfileStore((state) => state.profiles);
  const { deleteProfile, toggleStatus, duplicateProfile } = useProfileStore();
  const [searchText, setSearchText] = useState('');
  const [toggleModal, setToggleModal] = useState<{ open: boolean; profile: ProfileData | null }>({ open: false, profile: null });

  const handleToggleConfirm = () => {
    if (toggleModal.profile) {
      toggleStatus(toggleModal.profile.id);
      message.success(toggleModal.profile.status === 'active' ? 'Perfil desactivado' : 'Perfil activado');
    }
    setToggleModal({ open: false, profile: null });
  };

  const filteredProfiles = profiles.filter(profile => {
    return profile.name.toLowerCase().includes(searchText.toLowerCase());
  });

  const isAdmin = (record: ProfileData) => record.id === 'sys-admin';

  const getRowActions = (record: ProfileData) => ({
    items: [
      ...(isAdmin(record) ? [] : [{
        key: 'edit',
        label: 'Editar',
        icon: <EditOutlined />,
        onClick: () => navigate(`/usuarios/perfiles/${record.id}/edit`)
      }]),
      {
        key: 'clone',
        label: 'Duplicar',
        icon: <CopyOutlined />,
        onClick: () => {
          const newId = duplicateProfile(record.id);
          message.success('Perfil duplicado correctamente');
          navigate(`/usuarios/perfiles/${newId}`);
        }
      },
      {
        key: 'toggle',
        label: record.status === 'active' ? 'Ocultar' : 'Mostrar',
        icon: record.status === 'active' ? <StopOutlined /> : <CheckCircleOutlined />,
        onClick: () => setToggleModal({ open: true, profile: record })
      },
      ...(isAdmin(record) ? [] : [{ type: 'divider' as const }]),
      ...(isAdmin(record) ? [] : [{
        key: 'delete',
        label: 'Eliminar',
        icon: <DeleteOutlined />,
        danger: true,
        disabled: record.userCount > 0,
        onClick: () => {
          if (record.userCount > 0) {
            message.error('No se puede eliminar un perfil con usuarios asignados');
          } else {
            deleteProfile(record.id);
            message.success('Perfil eliminado');
          }
        }
      }]),
    ]
  });

  const columns = [
    {
      title: 'Nombre',
      dataIndex: 'name',
      key: 'name',
      width: 150,
      sorter: (a: ProfileData, b: ProfileData) => a.name.localeCompare(b.name),
      render: (text: string, record: ProfileData) => (
        <a 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/usuarios/perfiles/${record.id}`);
          }}
          style={{ color: '#1890ff', fontWeight: 500 }}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'Descripción',
      dataIndex: 'description',
      key: 'description',
      render: (text: string) => <span style={{ color: '#666' }}>{text}</span>,
    },
    {
      title: 'Tipo',
      key: 'type',
      width: 120,
      filters: [
        { text: 'Sistema', value: 'system' },
        { text: 'Personalizado', value: 'custom' },
      ],
      onFilter: (value: any, record: ProfileData) => record.type === value,
      render: (_: any, record: ProfileData) => (
        <Space>
          {record.type === 'system' ? (
              <Tag color="purple" bordered={false}>Sistema</Tag>
          ) : (
              <Tag color="cyan" bordered={false}>Personalizado</Tag>
          )}
        </Space>
      ),
    },
    {
      title: 'Visibilidad',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      filters: [
        { text: 'Visible', value: 'active' },
        { text: 'Oculto', value: 'inactive' },
      ],
      onFilter: (value: any, record: ProfileData) => record.status === value,
      render: (status: string) => (
        <span style={{ color: status === 'active' ? '#262626' : '#bfbfbf' }}>
          {status === 'active' ? 'Visible' : 'Oculto'}
        </span>
      ),
    },
    {
      title: 'Usuarios',
      dataIndex: 'userCount',
      key: 'userCount',
      width: 110,
      sorter: (a: ProfileData, b: ProfileData) => a.userCount - b.userCount,
    },
    {
      title: '',
      key: 'actions',
      width: 48,
      fixed: 'right' as const,
      render: (_: any, record: ProfileData) => (
        <Dropdown 
          menu={getRowActions(record)} 
          trigger={['click']} 
          placement="bottomRight"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{ 
              cursor: 'pointer', 
              padding: '4px 8px',
              display: 'flex',
              justifyContent: 'center'
            }}
          >
            <MoreOutlined style={{ fontSize: 16 }} />
          </div>
        </Dropdown>
      ),
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader 
          title="Perfiles" 
          searchBar={
            <Input 
              placeholder="Buscar perfil" 
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />} 
              style={{ width: 250 }}
              onChange={e => setSearchText(e.target.value)}
            />
          }
          primaryAction={{
            label: 'Crear perfil',
            onClick: () => navigate('/usuarios/perfiles/new'),
            icon: <PlusOutlined />
          }}
        />
      </div>
      
      <div style={{ flex: 1, padding: '0 24px 24px 24px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <ModulePanel padding={0}>
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Table 
              className="module-table"
              columns={columns} 
              dataSource={filteredProfiles} 
              rowKey="id"
              pagination={{ 
                position: ['bottomRight'], 
                defaultPageSize: 10,
                showSizeChanger: false,
                showTotal: (total, range) => `${range[0]}-${range[1]} de ${total} Perfiles`,
                style: { padding: '16px 24px' }
              }}
              scroll={{ y: 'calc(100vh - 280px)' }}
              style={{ flex: 1, overflow: 'hidden' }}
              onRow={(record) => ({
                onClick: () => navigate(`/usuarios/perfiles/${record.id}`),
                style: { cursor: 'pointer' }
              })}
            />
          </div>
        </ModulePanel>
      </div>

      <Modal
        title={
          <span>
            <ExclamationCircleOutlined style={{ color: '#faad14', marginRight: 8 }} />
            {toggleModal.profile?.status === 'active' ? 'Desactivar perfil' : 'Activar perfil'}
          </span>
        }
        open={toggleModal.open}
        onOk={handleToggleConfirm}
        onCancel={() => setToggleModal({ open: false, profile: null })}
        okText={toggleModal.profile?.status === 'active' ? 'Desactivar' : 'Activar'}
        cancelText="Cancelar"
        okButtonProps={{ danger: toggleModal.profile?.status === 'active' }}
      >
        {toggleModal.profile?.status === 'active' ? (
          <p>
            Al desactivar el perfil <strong>"{toggleModal.profile?.name}"</strong>, este no aparecerá 
            en el listado de perfiles disponibles al invitar o editar usuarios.
            <br /><br />
            Los usuarios que actualmente tienen este perfil asignado no serán afectados.
          </p>
        ) : (
          <p>
            Al activar el perfil <strong>"{toggleModal.profile?.name}"</strong>, este volverá a estar 
            disponible en el listado de perfiles al invitar o editar usuarios.
          </p>
        )}
      </Modal>
    </div>
  );
};

export default ProfilesList;
