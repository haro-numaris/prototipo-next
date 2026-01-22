import React from 'react';
import emptyStateIcon from '../../assets/empty-state-icon.png';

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
      <img 
        src={emptyStateIcon} 
        alt="Empty state" 
        style={{ 
          width: 80, 
          height: 80, 
          marginBottom: 16 
        }} 
      />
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
