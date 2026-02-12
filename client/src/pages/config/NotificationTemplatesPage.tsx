import React, { useEffect, useState } from 'react';
import { Typography, Button, Space, Popconfirm, message, Tag, Spin, Input } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, CopyOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useNotificationsStore } from '../../lib/notificationsStore';
import { useAuth } from '../../lib/authContext';
import { DefaultTable, DefaultTableColumn, TablePagination } from '../../components/common/DefaultTable';
import { ModulePanel, ModulePageHeader } from '../../components/common/ModuleComponents';
import TemplateEditorModal from './TemplateEditor';

const { Text } = Typography;

const varFriendlyNames: Record<string, string> = {
  companyName: 'Nombre de la compañía', firstName: 'Nombre', lastName: 'Apellido',
  'event.url': 'URL del evento', 'event.url_web': 'URL pública', 'location.url_gmaps': 'URL Google Maps',
  'event.time_local': 'Hora local', 'unit.name': 'Nombre de la unidad', 'unit_name': 'Nombre de la unidad',
  unidad: 'ID de Unidad', evento: 'Nombre del evento', ubicacion: 'Ubicación',
  hora: 'Hora', fecha: 'Fecha', velocidad: 'Velocidad', conductor: 'Conductor',
  timestamp: 'Fecha y hora', device_name: 'Nombre del dispositivo', zone_name: 'Nombre de la zona',
  'regla.nombre': 'Nombre de la regla', severidad: 'Severidad', 'unidad.nombre': 'Nombre de la unidad',
};

const renderSubjectWithVars = (text: string) => {
  const parts = text.split(/(\{\{[\w.]+\}\})/g);
  return parts.map((part, i) => {
    const match = part.match(/^\{\{([\w.]+)\}\}$/);
    if (match) {
      const friendly = varFriendlyNames[match[1]] || match[1];
      return <span key={i} style={{ fontWeight: 600 }}>{friendly}</span>;
    }
    return <span key={i}>{part}</span>;
  });
};

const categoryLabels: Record<string, string> = {
  alertas_operativas: 'Alertas Operativas',
  mantenimiento: 'Mantenimiento',
  reportes: 'Reportes',
  comunicacion_interna: 'Comunicación',
  marketing: 'Marketing',
};

const statusConfig: Record<string, { label: string; color: string }> = {
  active: { label: 'Activa', color: 'green' },
  inactive: { label: 'Inactiva', color: 'default' },
  draft: { label: 'Borrador', color: 'orange' },
};

const NotificationTemplatesPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { templates, fetchTemplates, deleteTemplate } = useNotificationsStore();
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalEditId, setModalEditId] = useState<string | null>(null);
  const [modalDuplicateId, setModalDuplicateId] = useState<string | null>(null);
  const pageSize = 10;
  const canManageTemplates = currentUser.permissions.notifications.manage_templates;

  useEffect(() => {
    setLoading(true);
    fetchTemplates().finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    await deleteTemplate(id);
    message.success('Plantilla eliminada');
    fetchTemplates();
  };

  const emailTemplates = templates.filter((t: any) => !t.channel || t.channel === 'email');
  const filteredTemplates = searchText
    ? emailTemplates.filter((t: any) => t.name?.toLowerCase().includes(searchText.toLowerCase()))
    : emailTemplates;
  const paginatedTemplates = filteredTemplates.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const columns: DefaultTableColumn<any>[] = [
    {
      key: 'name',
      title: 'Nombre',
      dataIndex: 'name',
      width: 220,
      fixed: 'left',
      sortable: true,
      isLink: true,
      render: (name: string) => (
        <span style={{ color: '#1867FF', fontWeight: 500, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={name}>
          {name}
        </span>
      ),
    },
    {
      key: 'subjectTemplate',
      title: 'Asunto',
      dataIndex: 'subjectTemplate',
      width: 250,
      render: (subject: string, record: any) => {
        const s = subject || record.subject || '-';
        return (
          <span style={{ color: '#3F3F3F', fontSize: 13, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={s}>
            {renderSubjectWithVars(s)}
          </span>
        );
      },
    },
    {
      key: 'status',
      title: 'Estado',
      dataIndex: 'status',
      width: 100,
      render: (_: any, record: any) => {
        const st = (record as any).status || 'active';
        const cfg = statusConfig[st] || statusConfig.active;
        return <Tag color={cfg.color} style={{ borderRadius: 4 }}>{cfg.label}</Tag>;
      },
    },
    {
      key: 'createdAt',
      title: 'Fecha de creación',
      dataIndex: 'createdAt',
      width: 180,
      sortable: true,
      render: (_: any, record: any) => {
        const date = (record as any).createdAt;
        if (!date) return <span style={{ color: '#667085', fontSize: 13 }}>-</span>;
        const d = new Date(date);
        const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
        const formatted = `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
        return <span style={{ color: '#667085', fontSize: 13 }}>{formatted}</span>;
      },
    },
  ];

  return (
    <div className="module-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <ModulePageHeader
          title="Plantillas de Email"
          primaryAction={canManageTemplates ? { label: 'Nueva plantilla', onClick: () => { setModalEditId(null); setModalDuplicateId(null); setModalOpen(true); }, icon: <PlusOutlined /> } : undefined}
        />
      </div>

      <div style={{ padding: '0 24px 24px 24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {!canManageTemplates ? (
          <ModulePanel padding={0}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 64 }}>
              <LockOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
              <Text strong style={{ fontSize: 16, marginBottom: 8 }}>Acceso restringido</Text>
              <Text style={{ color: '#8c8c8c', textAlign: 'center', maxWidth: 400 }}>
                No tienes permiso para administrar plantillas de notificación. Contacta a un administrador para obtener acceso.
              </Text>
            </div>
          </ModulePanel>
        ) : (
          <>
            <ModulePanel padding={0}>
              {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 48 }}>
                  <Spin size="large" />
                </div>
              ) : (
                <DefaultTable
                  columns={columns}
                  data={paginatedTemplates}
                  rowKey="id"
                  onRowClick={(record) => navigate(`/usuarios/plantillas/${record.id}`)}
                  emptyTitle="No hay plantillas de email"
                  emptyDescription="Crea tu primera plantilla para personalizar las notificaciones por correo."
                />
              )}
            </ModulePanel>

            <TablePagination
              current={currentPage}
              pageSize={pageSize}
              total={filteredTemplates.length}
              onChange={(page: number) => setCurrentPage(page)}
              itemName="Plantillas"
            />
          </>
        )}
      </div>

      <TemplateEditorModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setModalEditId(null); setModalDuplicateId(null); fetchTemplates(); }}
        editId={modalEditId}
        duplicateId={modalDuplicateId}
      />
    </div>
  );
};

export default NotificationTemplatesPage;
