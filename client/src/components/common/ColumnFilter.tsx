import React, { useState } from 'react';
import { Button, Select, TimePicker, DatePicker } from 'antd';
import type { FilterDropdownProps } from 'antd/es/table/interface';

interface ColumnFilterProps extends FilterDropdownProps {
  columnTitle: string;
  filterOptions?: { label: string; value: string }[];
  filterType?: 'select' | 'time' | 'date' | 'dateRange';
  conditionOptions?: { label: string; value: string }[];
}

export const ColumnFilter: React.FC<ColumnFilterProps> = ({
  columnTitle,
  filterOptions = [],
  filterType = 'select',
  conditionOptions,
  setSelectedKeys,
  selectedKeys,
  confirm,
  clearFilters,
}) => {
  const [condition, setCondition] = useState<string | undefined>(undefined);
  const [value, setValue] = useState<any>(undefined);

  const handleApply = () => {
    if (value !== undefined) {
      setSelectedKeys([value]);
    }
    confirm();
  };

  const handleClear = () => {
    setCondition(undefined);
    setValue(undefined);
    setSelectedKeys([]);
    clearFilters?.();
  };

  const handleCancel = () => {
    confirm({ closeDropdown: true });
  };

  return (
    <div style={{ 
      minWidth: 300,
      background: '#fff',
      borderRadius: 12,
      boxShadow: '0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12)'
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        padding: '12px 16px',
        borderBottom: '1px solid #f0f0f0'
      }}>
        <span style={{ 
          fontWeight: 500, 
          fontSize: 14,
          color: '#262626'
        }}>
          Filtrar - {columnTitle}
        </span>
        <Button 
          type="link" 
          onClick={handleClear}
          style={{ 
            padding: 0, 
            height: 'auto',
            color: selectedKeys.length > 0 ? '#1867FF' : '#8c8c8c',
            fontSize: 13
          }}
        >
          Limpiar filtros
        </Button>
      </div>

      <div style={{ padding: 16 }}>
        {conditionOptions && conditionOptions.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center',
              gap: 16
            }}>
              <span style={{ 
                fontSize: 13, 
                color: '#262626',
                fontWeight: 500,
                minWidth: 90
              }}>
                Por Condición
              </span>
              <Select
                placeholder="Seleccionar condición"
                value={condition}
                onChange={setCondition}
                style={{ flex: 1 }}
                options={conditionOptions}
                allowClear
              />
            </div>
          </div>
        )}

        <div>
          {filterType === 'select' && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center',
              gap: 16
            }}>
              {!conditionOptions && (
                <span style={{ 
                  fontSize: 13, 
                  color: '#262626',
                  fontWeight: 500,
                  minWidth: 90
                }}>
                  Por valor
                </span>
              )}
              <Select
                placeholder="Seleccionar valor"
                value={selectedKeys[0]}
                onChange={(val) => {
                  setValue(val);
                  setSelectedKeys(val ? [val] : []);
                }}
                style={{ flex: 1, marginLeft: conditionOptions ? 106 : 0 }}
                options={filterOptions}
                allowClear
              />
            </div>
          )}
          {filterType === 'time' && (
            <div style={{ marginLeft: conditionOptions ? 106 : 0 }}>
              <TimePicker
                placeholder="Seleccionar horario"
                value={value}
                onChange={(time) => {
                  setValue(time);
                  setSelectedKeys(time ? [time.format('HH:mm')] : []);
                }}
                style={{ width: '100%' }}
                format="HH:mm"
              />
            </div>
          )}
          {filterType === 'date' && (
            <div style={{ marginLeft: conditionOptions ? 106 : 0 }}>
              <DatePicker
                placeholder="Seleccionar fecha"
                value={value}
                onChange={(date) => {
                  setValue(date);
                  setSelectedKeys(date ? [date.format('YYYY-MM-DD')] : []);
                }}
                style={{ width: '100%' }}
              />
            </div>
          )}
        </div>
      </div>

      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between',
        gap: 8,
        padding: '12px 16px',
        borderTop: '1px solid #f0f0f0'
      }}>
        <Button 
          onClick={handleCancel}
          style={{ 
            borderRadius: 8,
            height: 36,
            minWidth: 80
          }}
        >
          Cancelar
        </Button>
        <Button 
          type="primary" 
          onClick={handleApply}
          style={{ 
            borderRadius: 8,
            height: 36,
            minWidth: 80,
            background: '#1867FF'
          }}
        >
          Aplicar
        </Button>
      </div>
    </div>
  );
};

export const createColumnFilter = (
  columnTitle: string,
  filterOptions: { label: string; value: string }[],
  filterType?: 'select' | 'time' | 'date' | 'dateRange',
  conditionOptions?: { label: string; value: string }[]
) => {
  return (props: FilterDropdownProps) => (
    <ColumnFilter
      {...props}
      columnTitle={columnTitle}
      filterOptions={filterOptions}
      filterType={filterType}
      conditionOptions={conditionOptions}
    />
  );
};
