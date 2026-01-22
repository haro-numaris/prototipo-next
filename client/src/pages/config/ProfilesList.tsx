import React, { useState } from 'react';
import { 
  Table, Input, Dropdown, message, Modal, Select, Typography, Alert, Space
} from 'antd';
import { SearchOutlined, PlusOutlined, MoreOutlined, EditOutlined, CopyOutlined, StopOutlined, CheckCircleOutlined, DeleteOutlined, ExclamationCircleOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useProfileStore, ProfileData } from '../../lib/profileStore';
import { useUsersStore } from '../../lib/usersStore';
import { useAuth } from '../../lib/authContext';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import { TableConfigIcon } from '../../components/common/CustomIcons';
import { CustomPagination } from '../../components/common/CustomPagination';
import { ColumnCustomizer, ColumnConfig } from '../../components/common/ColumnCustomizer';
import { createColumnFilter } from '../../components/common/ColumnFilter';

const { Text } = Typography;
const { Option } = Select;

const ProfilesList: React.FC = () => {
  const navigate = useNavigate();
  const profiles = useProfileStore((state) => state.profiles);
  const { deleteProfile, toggleStatus, duplicateProfile } = useProfileStore();
  const { users, updateUser } = useUsersStore();
  const { currentUser } = useAuth();
  
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [toggleModal, setToggleModal] = useState<{ open: boolean; profile: ProfileData | null }>({ open: false, profile: null });
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; profile: ProfileData | null }>({ open: false, profile: null });
  const [targetProfileId, setTargetProfileId] = useState<string>('');
  const [columnCustomizerOpen, setColumnCustomizerOpen] = useState(false);
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>([
    { key: 'name', title: 'Nombre', visible: true, pinned: true },
    { key: 'description', title: 'Descripción', visible: true },
    { key: 'createdBy', title: 'Creado por', visible: true },
    { key: 'visibility', title: 'Visibilidad', visible: true },
    { key: 'users', title: 'Usuarios', visible: true },
    { key: 'createdAt', title: 'Fecha de creación', visible: false },
    { key: 'modifiedBy', title: 'Modificado por', visible: false },
    { key: 'modifiedAt', title: 'Fecha de modificación', visible: false },
  ]);

  const handleToggleConfirm = () => {
    if (toggleModal.profile) {
      toggleStatus(toggleModal.profile.id);
      message.success(toggleModal.profile.status === 'active' ? 'Perfil desactivado' : 'Perfil activado');
    }
    setToggleModal({ open: false, profile: null });
  };

  const handleDeleteClick = (record: ProfileData) => {
    setDeleteModal({ open: true, profile: record });
    setTargetProfileId('');
  };

  const handleConfirmDelete = async () => {
    const profile = deleteModal.profile;
    if (!profile) return;

    const usersInProfile = users.filter(u => u.profileId === profile.id);
    const hasUsers = usersInProfile.length > 0;

    if (hasUsers) {
      if (!targetProfileId) {
        message.error('Debes seleccionar un perfil para reasignar a los usuarios');
        return;
      }

      // Reassign users
      try {
        const updatePromises = usersInProfile.map(user => 
          updateUser(user.id, { profileId: targetProfileId }, currentUser)
        );
        await Promise.all(updatePromises);
        message.success(`${usersInProfile.length} usuarios reasignados correctamente`);
      } catch (error: any) {
        message.error('Error al reasignar usuarios: ' + error.message);
        return;
      }
    }

    deleteProfile(profile.id);
    message.success('Perfil eliminado');
    setDeleteModal({ open: false, profile: null });
  };

  const filteredProfiles = profiles.filter(profile => {
    return profile.name.toLowerCase().includes(searchText.toLowerCase());
  });

  const paginatedProfiles = filteredProfiles.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const isAdmin = (record: ProfileData) => record.id === 'sys-admin';
  const isOwner = (record: ProfileData) => record.id === 'sys-owner';
  const isProtectedProfile = (record: ProfileData) => isAdmin(record) || isOwner(record);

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
      ...(isProtectedProfile(record) ? [] : [{
        key: 'toggle',
        label: record.status === 'active' ? 'Ocultar' : 'Mostrar',
        icon: record.status === 'active' ? <StopOutlined /> : <CheckCircleOutlined />,
        onClick: () => setToggleModal({ open: true, profile: record })
      }]),
      ...(isProtectedProfile(record) ? [] : [{ type: 'divider' as const }]),
      ...(isProtectedProfile(record) ? [] : [{
        key: 'delete',
        label: 'Eliminar',
        icon: <DeleteOutlined />,
        danger: true,
        onClick: () => handleDeleteClick(record)
      }]),
    ]
  });

  const columns = [
    {
      title: 'Nombre',
      dataIndex: 'name',
      key: 'name',
      width: '22%',
      sorter: (a: ProfileData, b: ProfileData) => a.name.localeCompare(b.name),
      render: (text: string, record: ProfileData) => (
        <a 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/usuarios/perfiles/${record.id}`);
          }}
          style={{ color: '#1867FF', fontWeight: 500 }}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'Descripción',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (text: string) => (
        <span style={{ 
          color: '#3F3F3F',
          display: 'block',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          maxWidth: 400
        }}>
          {text}
        </span>
      ),
    },
    {
      title: 'Creado por',
      key: 'createdBy',
      width: 150,
      filterDropdown: createColumnFilter(
        'Creado por',
        Array.from(new Set(profiles.map(p => p.createdBy || 'Ana López'))).map(name => ({ label: name, value: name }))
      ),
      onFilter: (value: any, record: ProfileData) => (record.createdBy || 'Ana López') === value,
      sorter: (a: ProfileData, b: ProfileData) => (a.createdBy || 'Ana López').localeCompare(b.createdBy || 'Ana López'),
      render: (_: any, record: ProfileData) => (
        <span style={{ color: '#3F3F3F', fontSize: 13 }}>
          {record.createdBy || 'Ana López'}
        </span>
      ),
    },
    {
      title: 'Visibilidad',
      dataIndex: 'status',
      key: 'visibility',
      width: 130,
      filterDropdown: createColumnFilter(
        'Visibilidad',
        [
          { label: 'Visible', value: 'active' },
          { label: 'Oculto', value: 'inactive' },
        ]
      ),
      onFilter: (value: any, record: ProfileData) => record.status === value,
      render: (status: string) => (
        <span style={{ color: status === 'active' ? '#3F3F3F' : '#bfbfbf' }}>
          {status === 'active' ? 'Visible' : 'Oculto'}
        </span>
      ),
    },
    {
      title: 'Usuarios',
      dataIndex: 'id',
      key: 'users',
      width: 110,
      sorter: (a: ProfileData, b: ProfileData) => {
        const countA = users.filter(u => u.profileId === a.id).length;
        const countB = users.filter(u => u.profileId === b.id).length;
        return countA - countB;
      },
      render: (profileId: string) => users.filter(u => u.profileId === profileId).length,
    },
    {
      title: 'Fecha de creación',
      key: 'createdAt',
      width: 170,
      sorter: (a: ProfileData, b: ProfileData) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime(),
      render: (_: any, record: ProfileData) => (
        <span style={{ color: '#8c8c8c', fontSize: 13 }}>
          {record.createdAt ? new Date(record.createdAt).toLocaleDateString() : '11/15/2023'}
        </span>
      ),
    },
    {
      title: 'Modificado por',
      key: 'modifiedBy',
      width: 150,
      render: (_: any, record: ProfileData) => (
        <span style={{ color: '#3F3F3F', fontSize: 13 }}>
          {record.modifiedBy || '--'}
        </span>
      ),
    },
    {
      title: 'Fecha de modificación',
      key: 'modifiedAt',
      width: 180,
      sorter: (a: ProfileData, b: ProfileData) => new Date(a.modifiedAt || 0).getTime() - new Date(b.modifiedAt || 0).getTime(),
      render: (_: any, record: ProfileData) => (
        <span style={{ color: '#8c8c8c', fontSize: 13 }}>
          {record.modifiedAt ? new Date(record.modifiedAt).toLocaleDateString() : '--'}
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
            >
              <TableConfigIcon style={{ fontSize: 16, color: '#bfbfbf' }} />
            </div>
          </ColumnCustomizer>
        </div>
      ),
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
              padding: '4px 0',
              display: 'flex',
              justifyContent: 'flex-end',
              width: '100%'
            }}
          >
            <MoreOutlined style={{ fontSize: 16 }} />
          </div>
        </Dropdown>
      ),
    },
  ];

  const visibleColumns = columns.filter(col => {
    if (col.key === 'actions') return true;
    const config = columnConfig.find(c => c.key === col.key);
    return config ? config.visible : true;
  });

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
      
      <div style={{ padding: '0 24px 24px 24px' }}>
        <ModulePanel padding={0}>
          <Table 
            className="module-table"
            columns={visibleColumns} 
            dataSource={paginatedProfiles} 
            rowKey="id"
            pagination={false}
            onRow={(record) => ({
              onClick: () => navigate(`/usuarios/perfiles/${record.id}`),
              style: { cursor: 'pointer' }
            })}
          />
        </ModulePanel>
        <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
          <CustomPagination
            current={currentPage}
            pageSize={pageSize}
            total={filteredProfiles.length}
            onChange={(page) => setCurrentPage(page)}
            itemName="Perfiles"
          />
        </div>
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

      {/* Delete / Reassign Modal */}
      <Modal
        title={
          <span>
             <DeleteOutlined style={{ color: '#ff4d4f', marginRight: 8 }} />
             Eliminar Perfil
          </span>
        }
        open={deleteModal.open}
        onOk={handleConfirmDelete}
        onCancel={() => setDeleteModal({ open: false, profile: null })}
        okText="Eliminar"
        okButtonProps={{ danger: true, style: { color: 'white' } }}
        cancelText="Cancelar"
      >
        {deleteModal.profile && (
          <div>
             <p>¿Estás seguro que deseas eliminar el perfil <strong>{deleteModal.profile.name}</strong>?</p>
             
             {users.filter(u => u.profileId === deleteModal.profile?.id).length > 0 ? (
               <div style={{ marginTop: 16 }}>
                 <Alert
                   type="warning"
                   showIcon
                   message="Acción requerida"
                   description={
                     <div style={{ marginTop: 8 }}>
                       <Text>
                         Este perfil tiene <strong>{users.filter(u => u.profileId === deleteModal.profile?.id).length} usuarios</strong> asignados. 
                         Debes reasignarlos a otro perfil antes de eliminarlo.
                       </Text>
                       <div style={{ marginTop: 12 }}>
                         <Text strong style={{ display: 'block', marginBottom: 4 }}>Nuevo perfil para los usuarios:</Text>
                         <Select
                           style={{ width: '100%' }}
                           placeholder="Selecciona un perfil"
                           value={targetProfileId}
                           onChange={setTargetProfileId}
                         >
                           {profiles
                             .filter(p => p.id !== deleteModal.profile?.id && p.status === 'active')
                             .map(p => (
                               <Option key={p.id} value={p.id}>{p.name}</Option>
                             ))
                           }
                         </Select>
                       </div>
                     </div>
                   }
                 />
               </div>
             ) : (
               <p style={{ color: '#3F3F3F' }}>Esta acción no se puede deshacer.</p>
             )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ProfilesList;
