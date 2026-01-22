import React, { useState } from 'react';
import { Modal, Button } from 'antd';
import { EyeOutlined, EyeInvisibleOutlined, HolderOutlined, PushpinFilled } from '@ant-design/icons';

export interface ColumnConfig {
  key: string;
  title: string;
  visible: boolean;
  pinned?: boolean;
}

interface ColumnCustomizerProps {
  open: boolean;
  onClose: () => void;
  columns: ColumnConfig[];
  onApply: (columns: ColumnConfig[]) => void;
}

export const ColumnCustomizer: React.FC<ColumnCustomizerProps> = ({
  open,
  onClose,
  columns,
  onApply
}) => {
  const [localColumns, setLocalColumns] = useState<ColumnConfig[]>(columns);

  React.useEffect(() => {
    setLocalColumns(columns);
  }, [columns, open]);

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
    <Modal
      open={open}
      onCancel={handleCancel}
      footer={null}
      closable={false}
      width={360}
      styles={{
        body: { padding: 0 },
        content: { borderRadius: 12, overflow: 'hidden' }
      }}
    >
      <div style={{ 
        padding: '16px 20px',
        borderBottom: '1px solid #f0f0f0',
        fontWeight: 600,
        fontSize: 15,
        color: '#262626'
      }}>
        Personalizar columnas
      </div>
      
      <div style={{ maxHeight: 400, overflowY: 'auto' }}>
        {localColumns.map((col) => (
          <div
            key={col.key}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '12px 20px',
              borderBottom: '1px solid #f5f5f5',
              cursor: col.pinned ? 'default' : 'pointer'
            }}
            onClick={() => !col.pinned && toggleVisibility(col.key)}
          >
            <span style={{ 
              marginRight: 12, 
              color: col.pinned ? '#faad14' : '#bfbfbf',
              display: 'flex',
              alignItems: 'center'
            }}>
              {col.pinned ? (
                <PushpinFilled style={{ fontSize: 14 }} />
              ) : (
                <HolderOutlined style={{ fontSize: 14 }} />
              )}
            </span>
            <span style={{ 
              flex: 1, 
              fontSize: 14,
              color: '#262626'
            }}>
              {col.title}
            </span>
            <span style={{ 
              color: col.visible ? '#262626' : '#bfbfbf',
              display: 'flex',
              alignItems: 'center'
            }}>
              {col.visible ? (
                <EyeOutlined style={{ fontSize: 16 }} />
              ) : (
                <EyeInvisibleOutlined style={{ fontSize: 16 }} />
              )}
            </span>
          </div>
        ))}
      </div>

      <div style={{ 
        display: 'flex', 
        justifyContent: 'center',
        gap: 12,
        padding: '16px 20px',
        borderTop: '1px solid #f0f0f0'
      }}>
        <Button 
          onClick={handleCancel}
          style={{ 
            borderRadius: 8,
            height: 36,
            minWidth: 100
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
            minWidth: 100,
            background: '#1867FF'
          }}
        >
          Aplicar
        </Button>
      </div>
    </Modal>
  );
};
