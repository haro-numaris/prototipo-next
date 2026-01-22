import React, { useState } from 'react';
import { Button, Typography, Popover } from 'antd';
import { CheckOutlined } from '@ant-design/icons';
import { useABTest, ABFlow } from '../lib/abTestContext';

const { Text } = Typography;

export function ABTestToggle() {
  const { flow, setFlow } = useABTest();
  const [open, setOpen] = useState(false);

  const flows: { key: ABFlow; label: string }[] = [
    { key: 'A', label: 'Alternativa A' },
    { key: 'B', label: 'MVP fase 1' },
    { key: 'C', label: 'MVP fase 2' },
  ];

  const handleSelectFlow = (selectedFlow: ABFlow) => {
    setFlow(selectedFlow);
    setOpen(false);
  };

  const content = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {flows.map((f) => (
        <Button
          key={f.key}
          type="primary"
          onClick={() => handleSelectFlow(f.key)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 16px',
            height: 'auto',
            background: '#000',
            borderColor: '#000',
            borderRadius: 8,
            minWidth: 120,
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
          }}
          data-testid={`flow-option-${f.key}`}
        >
          <Text style={{ color: '#fff', fontWeight: 500, fontSize: 13 }}>{f.label}</Text>
          {flow === f.key && <CheckOutlined style={{ color: '#fff', fontSize: 14, marginLeft: 8 }} />}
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
      overlayInnerStyle={{ background: 'transparent', boxShadow: 'none', padding: 0 }}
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
            {flows.find(f => f.key === flow)?.label || `Alternativa ${flow}`}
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
