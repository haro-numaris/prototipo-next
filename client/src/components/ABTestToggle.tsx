import React from 'react';
import { Switch, Typography } from 'antd';
import { useABTest } from '../lib/abTestContext';

const { Text } = Typography;

export function ABTestToggle() {
  const { flow, toggleFlow } = useABTest();

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 20,
        left: 20,
        zIndex: 1000,
        background: '#000',
        padding: '8px 16px',
        borderRadius: 8,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      }}
      data-testid="ab-test-toggle"
    >
      <Text style={{ color: '#fff', fontSize: 13, fontWeight: 500 }}>
        Flujo {flow}
      </Text>
      <Switch
        checked={flow === 'B'}
        onChange={toggleFlow}
        checkedChildren="B"
        unCheckedChildren="A"
        style={{ backgroundColor: flow === 'B' ? '#1867FF' : '#666' }}
      />
    </div>
  );
}
