import React, { useState } from 'react';
import { Popover, Button } from 'antd';
import { EyeFilled, EyeInvisibleFilled, MenuOutlined, PushpinFilled } from '@ant-design/icons';

export interface ColumnConfig {
  key: string;
  title: string;
  visible: boolean;
  pinned?: boolean;
}

interface ColumnCustomizerContentProps {
  columns: ColumnConfig[];
  onApply: (columns: ColumnConfig[]) => void;
  onClose: () => void;
}

const ColumnCustomizerContent: React.FC<ColumnCustomizerContentProps> = ({
  columns,
  onApply,
  onClose
}) => {
  const [localColumns, setLocalColumns] = useState<ColumnConfig[]>(columns);

  React.useEffect(() => {
    setLocalColumns(columns);
  }, [columns]);

  const toggleVisibility = (key: string) => {
    setLocalColumns(prev => 
      prev.map(col => 
        col.key === key && !col.pinned 
          ? { ...col, visible: !col.visible } 
          : col
      )
    );
  };

  const handleApply = () => {
    onApply(localColumns);
    onClose();
  };

  const handleCancel = () => {
    setLocalColumns(columns);
    onClose();
  };

  return (
    <div style={{ width: 280 }}>
      <div style={{ 
        padding: '12px 16px',
        borderBottom: '1px solid #f0f0f0',
        fontWeight: 600,
        fontSize: 14,
        color: '#262626'
      }}>
        Personalizar columnas
      </div>
      
      <div style={{ maxHeight: 300, overflowY: 'auto' }}>
        {localColumns.map((col) => (
          <div
            key={col.key}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 16px',
              borderBottom: '1px solid #f5f5f5',
              cursor: col.pinned ? 'default' : 'pointer'
            }}
            onClick={() => !col.pinned && toggleVisibility(col.key)}
          >
            <span style={{ 
              marginRight: 10, 
              color: col.pinned ? '#8F8F8F' : '#bfbfbf',
              display: 'flex',
              alignItems: 'center'
            }}>
              {col.pinned ? (
                <PushpinFilled style={{ fontSize: 12 }} />
              ) : (
                <MenuOutlined style={{ fontSize: 12 }} />
              )}
            </span>
            <span style={{ 
              flex: 1, 
              fontSize: 13,
              color: '#262626'
            }}>
              {col.title}
            </span>
            <span style={{ 
              color: col.pinned ? '#D9D9D9' : (col.visible ? '#3F3F3F' : '#bfbfbf'),
              display: 'flex',
              alignItems: 'center',
              cursor: col.pinned ? 'not-allowed' : 'pointer'
            }}>
              {col.visible ? (
                <EyeFilled style={{ fontSize: 14 }} />
              ) : (
                <EyeInvisibleFilled style={{ fontSize: 14 }} />
              )}
            </span>
          </div>
        ))}
      </div>

      <div style={{ 
        display: 'flex', 
        justifyContent: 'flex-end',
        gap: 8,
        padding: '12px 16px',
        borderTop: '1px solid #f0f0f0'
      }}>
        <Button 
          size="small"
          onClick={handleCancel}
          style={{ 
            borderRadius: 6,
            height: 32,
            minWidth: 90
          }}
        >
          Cancelar
        </Button>
        <Button 
          type="primary" 
          size="small"
          onClick={handleApply}
          style={{ 
            borderRadius: 6,
            height: 32,
            minWidth: 90,
            background: '#1867FF'
          }}
        >
          Aplicar
        </Button>
      </div>
    </div>
  );
};

interface ColumnCustomizerProps {
  open: boolean;
  onClose: () => void;
  columns: ColumnConfig[];
  onApply: (columns: ColumnConfig[]) => void;
  children: React.ReactNode;
}

export const ColumnCustomizer: React.FC<ColumnCustomizerProps> = ({
  open,
  onClose,
  columns,
  onApply,
  children
}) => {
  return (
    <Popover
      open={open}
      onOpenChange={(visible) => !visible && onClose()}
      trigger="click"
      placement="bottomRight"
      arrow={false}
      overlayInnerStyle={{ padding: 0, borderRadius: 12 }}
      content={
        <ColumnCustomizerContent
          columns={columns}
          onApply={onApply}
          onClose={onClose}
        />
      }
    >
      {children}
    </Popover>
  );
};
