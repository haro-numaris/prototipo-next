import React, { useState } from 'react';
import { 
  Table, Input, Button, Badge, Space, Avatar, Select, DatePicker, Dropdown, MenuProps 
} from 'antd';
import { 
  Search, Plus, Filter, Download, MoreHorizontal, FileText, Calendar 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// --- MOCK DATA ---
const REPORTS_DATA = [
  {
    id: '1',
    name: 'Actividad Diaria - Flota Norte',
    type: 'PDF',
    date: '2023-10-24',
    author: { name: 'Ana García', avatar: null },
    status: 'completed',
  },
  {
    id: '2',
    name: 'Consumo de Combustible - Octubre',
    type: 'Excel',
    date: '2023-10-23',
    author: { name: 'Carlos Ruiz', avatar: null },
    status: 'completed',
  },
  {
    id: '3',
    name: 'Reporte de Infracciones - Q3',
    type: 'PDF',
    date: '2023-10-22',
    author: { name: 'Ana García', avatar: null },
    status: 'processing',
  },
  {
    id: '4',
    name: 'Mantenimiento Preventivo',
    type: 'Excel',
    date: '2023-10-20',
    author: { name: 'Sistema', avatar: null },
    status: 'error',
  },
  {
    id: '5',
    name: 'Resumen Mensual de Rutas',
    type: 'PDF',
    date: '2023-10-18',
    author: { name: 'Carlos Ruiz', avatar: null },
    status: 'completed',
  },
];

const ReportsList: React.FC = () => {
  const navigate = useNavigate();

  // --- RENDER HELPERS ---
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
            Completado
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
            Procesando
          </span>
        );
      case 'error':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
            Error
          </span>
        );
      default:
        return null;
    }
  };

  const getTypeBadge = (type: string) => (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
      {type}
    </span>
  );

  const columns = [
    {
      title: 'NOMBRE DEL REPORTE',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <span className="font-medium text-gray-900">{text}</span>,
    },
    {
      title: 'TIPO',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => getTypeBadge(type),
    },
    {
      title: 'FECHA DE CREACIÓN',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => (
        <div className="flex items-center text-gray-500">
          <Calendar size={14} className="mr-2" />
          {new Date(date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
        </div>
      ),
    },
    {
      title: 'GENERADO POR',
      dataIndex: 'author',
      key: 'author',
      render: (author: any) => (
        <div className="flex items-center">
          <Avatar size="small" className="mr-2 bg-blue-100 text-blue-600">
            {author.name.charAt(0)}
          </Avatar>
          <span className="text-gray-700">{author.name}</span>
        </div>
      ),
    },
    {
      title: 'ESTADO',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusBadge(status),
    },
    {
      title: '',
      key: 'actions',
      align: 'right' as const,
      render: () => (
        <Space>
          <Button 
            type="text" 
            icon={<Download size={16} className="text-gray-500 hover:text-gray-700" />} 
          />
          <Dropdown menu={{ items: [{ label: 'Renombrar', key: '1' }, { label: 'Eliminar', key: '2', danger: true }] }}>
            <Button type="text" icon={<MoreHorizontal size={16} className="text-gray-500" />} />
          </Dropdown>
        </Space>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Page Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Reportes Generados</h1>
          <p className="text-gray-500 mt-1">Gestiona y descarga tus reportes de actividad de flota.</p>
        </div>
        <Button 
          type="primary" 
          icon={<Plus size={16} />} 
          className="bg-blue-600 hover:bg-blue-700 h-10 px-4 flex items-center"
        >
          Nuevo Reporte
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap gap-4 mb-6">
        <Input 
          prefix={<Search size={16} className="text-gray-400" />} 
          placeholder="Buscar reporte..." 
          className="w-64"
        />
        <Select 
          placeholder="Tipo de Reporte" 
          style={{ width: 160 }}
          options={[{ label: 'PDF', value: 'pdf' }, { label: 'Excel', value: 'excel' }]}
        />
        <Select 
          placeholder="Estado" 
          style={{ width: 160 }}
          options={[
            { label: 'Completado', value: 'completed' }, 
            { label: 'Procesando', value: 'processing' },
            { label: 'Error', value: 'error' }
          ]}
        />
        <DatePicker.RangePicker style={{ width: 240 }} />
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <Table 
          columns={columns} 
          dataSource={REPORTS_DATA} 
          rowKey="id"
          pagination={{ 
            total: 50, 
            showTotal: (total, range) => `Mostrando ${range[0]}-${range[1]} de ${total}`,
            pageSize: 10,
            itemRender: (_, type, originalElement) => {
              if (type === 'prev') return <Button type="text">Anterior</Button>;
              if (type === 'next') return <Button type="text">Siguiente</Button>;
              return originalElement;
            }
          }}
          className="ant-table-custom"
        />
      </div>

      <style>{`
        .ant-table-custom .ant-table-thead > tr > th {
          background: #f9fafb !important;
          color: #6b7280;
          font-size: 0.75rem;
          text-transform: uppercase;
          font-weight: 500;
          letter-spacing: 0.05em;
          border-bottom: 1px solid #e5e7eb;
        }
        .ant-table-custom .ant-table-tbody > tr > td {
          border-bottom: 1px solid #f3f4f6;
          padding: 16px 16px;
        }
        .ant-table-custom .ant-table-tbody > tr:hover > td {
          background: #f9fafb !important;
        }
        .ant-pagination {
          padding: 16px;
          border-top: 1px solid #e5e7eb;
          margin: 0 !important;
          display: flex;
          align-items: center;
          justify-content: flex-end;
        }
      `}</style>
    </div>
  );
};

export default ReportsList;
