/**
 * NUMARIS/NEXT STYLE LIBRARY - Config Components
 * 
 * Form and configuration components:
 * - ConfigCard: Styled card wrapper
 * - ConfigSection: Section with margin
 * - FormLabel: Label with required indicator
 * - FormHelperText: Secondary helper text
 * - ConfigRow / ConfigCol: Grid wrappers
 */

import React from 'react';
import { Card, Typography, Row, Col, CardProps, RowProps, ColProps } from 'antd';

const { Text, Title } = Typography;

// --- CONFIG CARD ---

export interface ConfigCardProps extends CardProps {
  children: React.ReactNode;
}

export const ConfigCard: React.FC<ConfigCardProps> = ({ children, style, ...props }) => {
  return (
    <Card 
      bordered
      style={{ 
        borderRadius: 12, 
        borderColor: '#d9d9d9',
        boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
        marginBottom: 24,
        ...style 
      }}
      {...props}
    >
      {children}
    </Card>
  );
};

// --- CONFIG SECTION ---

export const ConfigSection: React.FC<{ 
  children: React.ReactNode; 
  style?: React.CSSProperties 
}> = ({ children, style }) => {
  return (
    <div style={{ marginBottom: 24, ...style }}>
      {children}
    </div>
  );
};

// --- FORM LABEL ---

export interface FormLabelProps {
  label: string;
  required?: boolean;
  style?: React.CSSProperties;
}

export const FormLabel: React.FC<FormLabelProps> = ({ label, required, style }) => {
  return (
    <Text strong style={{ display: 'block', marginBottom: 8, ...style }}>
      {required && <span style={{ color: '#ff4d4f', marginRight: 4 }}>*</span>}
      {label}
    </Text>
  );
};

// --- FORM HELPER TEXT ---

export const FormHelperText: React.FC<{ 
  children: React.ReactNode; 
  style?: React.CSSProperties 
}> = ({ children, style }) => {
  return (
    <Text type="secondary" style={{ fontSize: 13, display: 'block', marginTop: 4, ...style }}>
      {children}
    </Text>
  );
};

// --- GRID WRAPPERS ---

export const ConfigRow: React.FC<RowProps> = ({ children, gutter = 16, ...props }) => {
  return (
    <Row gutter={gutter} {...props}>
      {children}
    </Row>
  );
};

export const ConfigCol: React.FC<ColProps> = ({ children, ...props }) => {
  return (
    <Col {...props}>
      {children}
    </Col>
  );
};

// --- STATUS BADGE ---

export type StatusType = 'active' | 'pending' | 'inactive' | 'error';

interface StatusBadgeProps {
  status: StatusType;
  label?: string;
}

const STATUS_CONFIG: Record<StatusType, { bg: string; color: string; defaultLabel: string }> = {
  active: { bg: '#f6ffed', color: '#52c41a', defaultLabel: 'Activo' },
  pending: { bg: '#fffbe6', color: '#faad14', defaultLabel: 'Pendiente' },
  inactive: { bg: '#f5f5f5', color: '#8c8c8c', defaultLabel: 'Inactivo' },
  error: { bg: '#fff1f0', color: '#ff4d4f', defaultLabel: 'Error' },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label }) => {
  const config = STATUS_CONFIG[status];
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: 10,
      fontSize: 12,
      fontWeight: 500,
      background: config.bg,
      color: config.color,
    }}>
      {label || config.defaultLabel}
    </span>
  );
};
