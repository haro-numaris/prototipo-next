import React, { useState, ReactNode } from 'react';
import { Table, Spin } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { CustomPagination } from './CustomPagination';
import { ColumnCustomizer, ColumnConfig } from './ColumnCustomizer';
import { TableConfigIcon } from './CustomIcons';
import { TableEmptyState } from './TableEmptyState';

export interface DefaultTableColumn<T> {
  key: string;
  title: string;
  dataIndex: string;
  width?: number;
  fixed?: 'left' | 'right';
  sortable?: boolean;
  isLink?: boolean;
  linkColor?: string;
  align?: 'left' | 'center' | 'right';
  render?: (value: any, record: T, index: number) => ReactNode;
  filters?: { text: string; value: string }[];
  onFilter?: (value: any, record: T) => boolean;
  filterMultiple?: boolean;
}

export interface DefaultTableProps<T> {
  columns: DefaultTableColumn<T>[];
  data: T[];
  rowKey: string;
  loading?: boolean;
  onRowClick?: (record: T) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  paginationItemName?: string;
  pageSize?: number;
  scrollY?: string;
  scrollX?: number | string | boolean;
  showColumnCustomizer?: boolean;
  initialHiddenColumns?: string[];
}

export interface DefaultTableWithPaginationProps<T> extends DefaultTableProps<T> {
  currentPage?: number;
  onPageChange?: (page: number) => void;
}

export function DefaultTable<T extends Record<string, any>>({
  columns,
  data,
  rowKey,
  loading = false,
  onRowClick,
  emptyTitle = 'No hay datos',
  emptyDescription = 'No se encontraron registros.',
  pageSize = 100,
  scrollY = 'calc(100vh - 280px)',
  scrollX,
  showColumnCustomizer = true,
  initialHiddenColumns = [],
}: DefaultTableProps<T>) {
  const [columnCustomizerOpen, setColumnCustomizerOpen] = useState(false);
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(
    columns.map(col => ({
      key: col.key,
      title: col.title,
      visible: !initialHiddenColumns.includes(col.key),
      pinned: col.fixed === 'left',
    }))
  );

  const defaultTextRender = (text: string, isLink: boolean = false, linkColor?: string) => (
    <span 
      style={{ 
        color: isLink ? (linkColor || '#1867FF') : '#3F3F3F',
        fontWeight: isLink ? 500 : 400,
        display: 'block',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}
      title={text}
    >
      {text}
    </span>
  );

  const tableColumns: ColumnsType<T> = columns
    .filter(col => {
      const config = columnConfig.find(c => c.key === col.key);
      return config ? config.visible : true;
    })
    .map(col => ({
      title: col.title,
      dataIndex: col.dataIndex,
      key: col.key,
      width: col.width || 150,
      fixed: col.fixed,
      ellipsis: true,
      align: col.align,
      sorter: col.sortable 
        ? (a: T, b: T) => {
            const aVal = a[col.dataIndex];
            const bVal = b[col.dataIndex];
            if (typeof aVal === 'string' && typeof bVal === 'string') {
              return aVal.localeCompare(bVal);
            }
            return 0;
          }
        : undefined,
      filters: col.filters,
      onFilter: col.onFilter as any,
      filterMultiple: col.filterMultiple ?? true,
      render: col.render || ((value: any) => defaultTextRender(String(value ?? '-'), col.isLink, col.linkColor)),
    }));

  if (showColumnCustomizer) {
    tableColumns.push({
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
    });
  }

  const totalWidth = tableColumns.reduce((sum, col) => sum + (Number(col.width) || 150), 0);
  const isEmpty = data.length === 0;

  return (
    <Spin spinning={loading}>
      <Table 
        className="module-table"
        columns={tableColumns}
        dataSource={data}
        rowKey={rowKey}
        pagination={false}
        scroll={{ 
          x: scrollX !== undefined ? (scrollX === false ? undefined : scrollX) : Math.max(totalWidth, 1200), 
          y: isEmpty ? undefined : (scrollY === 'auto' ? undefined : scrollY)
        }}
        locale={{
          emptyText: (
            <TableEmptyState 
              title={emptyTitle}
              description={emptyDescription}
            />
          )
        }}
        onRow={onRowClick ? (record) => ({
          onClick: () => onRowClick(record),
          style: { cursor: 'pointer' }
        }) : undefined}
      />
    </Spin>
  );
}

export interface TablePaginationProps {
  current: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
  itemName: string;
}

export function TablePagination({ current, pageSize, total, onChange, itemName }: TablePaginationProps) {
  if (total === 0) return null;
  
  return (
    <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
      <CustomPagination
        current={current}
        pageSize={pageSize}
        total={total}
        onChange={onChange}
        itemName={itemName}
      />
    </div>
  );
}

export default DefaultTable;
