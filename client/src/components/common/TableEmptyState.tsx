import React from 'react';
import { Button } from 'antd';
import { InboxOutlined } from '@ant-design/icons';

interface TableEmptyStateProps {
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  isError?: boolean;
}

export const TableEmptyState: React.FC<TableEmptyStateProps> = ({
  title = 'No hay datos',
  description = 'No se encontraron registros para mostrar.',
  actionText,
  onAction,
  isError = false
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
        {isError ? (
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <rect x="8" y="14" width="24" height="16" rx="2" fill="#7eb3ff" stroke="#4a90d9" strokeWidth="1.5"/>
            <circle cx="20" cy="22" r="3" fill="#ff6b6b"/>
            <path d="M20 19v3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="20" cy="24" r="0.75" fill="#fff"/>
            <path d="M12 8c0-1 1-2 2-2h12c1 0 2 1 2 2v6H12V8z" fill="#a8d4ff"/>
            <path d="M15 4l2 3M25 4l-2 3" stroke="#7eb3ff" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M13 4c2-2 12-2 14 0" stroke="#7eb3ff" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        ) : (
          <InboxOutlined style={{ fontSize: 36, color: '#7eb3ff' }} />
        )}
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
        marginBottom: actionText ? 16 : 0,
        textAlign: 'center',
        maxWidth: 400
      }}>
        {description}
      </div>
      {actionText && onAction && (
        <Button
          type="primary"
          onClick={onAction}
          style={{
            borderRadius: 8,
            height: 36,
            background: '#1867FF'
          }}
        >
          {actionText}
        </Button>
      )}
    </div>
  );
};
