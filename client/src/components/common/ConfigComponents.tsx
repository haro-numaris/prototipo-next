import React from 'react';
import { Card, Typography, Row, Col, CardProps, RowProps, ColProps } from 'antd';
import { CardInterface } from 'antd/lib/card';

const { Text, Title } = Typography;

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
        marginBottom: 24, // Added separation
        ...style 
      }}
      {...props}
    >
      {children}
    </Card>
  );
};

export const ConfigSection: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => {
  return (
    <div style={{ marginBottom: 24, ...style }}>
      {children}
    </div>
  );
};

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

export const FormHelperText: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => {
  return (
    <Text type="secondary" style={{ fontSize: 13, display: 'block', marginTop: 4, ...style }}>
      {children}
    </Text>
  );
};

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
