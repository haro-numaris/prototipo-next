import React from 'react';
import { InboxOutlined } from '@ant-design/icons';

interface TableEmptyStateProps {
  title?: string;
  description?: string;
}

export const TableEmptyState: React.FC<TableEmptyStateProps> = ({
  title = 'No hay datos',
  description = 'No se encontraron registros para mostrar.'
}) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '48px 24px',
      background: '#f5f7fa',
      minHeight: 200
    }}>
      <div style={{
        width: 80,
        height: 80,
        borderRadius: '50%',
        background: 'linear-gradient(180deg, #e6f0ff 0%, #d4e4ff 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16
      }}>
        <InboxOutlined style={{ fontSize: 36, color: '#7eb3ff' }} />
      </div>
      <div style={{
        fontSize: 16,
        fontWeight: 600,
        color: '#262626',
        marginBottom: 8,
        textAlign: 'center'
      }}>
        {title}
      </div>
      <div style={{
        fontSize: 14,
        color: '#8c8c8c',
        textAlign: 'center',
        maxWidth: 400
      }}>
        {description}
      </div>
    </div>
  );
};
