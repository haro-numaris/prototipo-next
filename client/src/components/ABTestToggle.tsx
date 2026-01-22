import React, { useState } from 'react';
import { Button, Typography, Popover } from 'antd';
import { CheckOutlined } from '@ant-design/icons';
import { useABTest, ABFlow } from '../lib/abTestContext';

const { Text } = Typography;

export function ABTestToggle() {
  const { flow, setFlow } = useABTest();
  const [open, setOpen] = useState(false);

  const flows: { key: ABFlow; label: string }[] = [
    { key: 'A', label: 'Flujo A' },
    { key: 'B', label: 'Flujo B' },
  ];

  const handleSelectFlow = (selectedFlow: ABFlow) => {
    setFlow(selectedFlow);
    setOpen(false);
  };

  const content = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 120 }}>
      {flows.map((f) => (
        <Button
          key={f.key}
          type="text"
          onClick={() => handleSelectFlow(f.key)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 12px',
            height: 'auto',
            background: flow === f.key ? '#f0f5ff' : 'transparent',
            borderRadius: 6,
          }}
          data-testid={`flow-option-${f.key}`}
        >
          <Text style={{ fontWeight: flow === f.key ? 600 : 400 }}>{f.label}</Text>
          {flow === f.key && <CheckOutlined style={{ color: '#1867FF', fontSize: 14 }} />}
        </Button>
      ))}
    </div>
  );

  return (
    <Popover
      content={content}
      trigger="click"
      open={open}
      onOpenChange={setOpen}
      placement="topLeft"
      arrow={false}
    >
      <div
        style={{
          position: 'fixed',
          bottom: 20,
          left: 20,
          zIndex: 1000,
        }}
        data-testid="ab-test-toggle"
      >
        <Button
          type="primary"
          style={{
            background: '#000',
            borderColor: '#000',
            borderRadius: 8,
            padding: '8px 16px',
            height: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          }}
        >
          <Text style={{ color: '#fff', fontSize: 13, fontWeight: 500 }}>
            Flujo {flow}
          </Text>
          <div
            style={{
              background: '#1867FF',
              color: '#fff',
              borderRadius: 4,
              padding: '2px 8px',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {flow}
          </div>
        </Button>
      </div>
    </Popover>
  );
}
