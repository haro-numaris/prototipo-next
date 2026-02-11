import React, { useState } from 'react';
import { Button, Typography, Popover } from 'antd';
import { CheckOutlined } from '@ant-design/icons';
import { useABTest, ABVersion } from '../lib/abTestContext';

const { Text } = Typography;

export function ABTestToggle() {
  const { version, versionLabel, setVersion } = useABTest();
  const [open, setOpen] = useState(false);

  const versions: { key: ABVersion; label: string }[] = [
    { key: 'marzo', label: 'Versión Marzo' },
    { key: 'final', label: 'Versión Final' },
  ];

  const handleSelect = (v: ABVersion) => {
    setVersion(v);
    setOpen(false);
  };

  const content = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {versions.map((v) => (
        <Button
          key={v.key}
          type="primary"
          onClick={() => handleSelect(v.key)}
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
          data-testid={`version-option-${v.key}`}
        >
          <Text style={{ color: '#fff', fontWeight: 500, fontSize: 13 }}>{v.label}</Text>
          {version === v.key && <CheckOutlined style={{ color: '#fff', fontSize: 14, marginLeft: 8 }} />}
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
            {versionLabel}
          </Text>
        </Button>
      </div>
    </Popover>
  );
}
