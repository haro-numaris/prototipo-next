import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Tooltip } from 'antd';
import { SwapOutlined } from '@ant-design/icons';

export type ABVersion = 'marzo' | 'final';
export type ABFlow = 'A' | 'B' | 'C';

interface ABTestContextType {
  version: ABVersion;
  flow: ABFlow;
  setVersion: (version: ABVersion) => void;
  toggleVersion: () => void;
  versionLabel: string;
}

const ABTestContext = createContext<ABTestContextType | undefined>(undefined);

export function ABTestProvider({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState<ABVersion>(() => {
    const saved = localStorage.getItem('abTestVersion');
    if (saved === 'marzo' || saved === 'final') return saved;
    return 'marzo';
  });

  useEffect(() => {
    localStorage.setItem('abTestVersion', version);
  }, [version]);

  const toggleVersion = () => {
    setVersion(prev => prev === 'marzo' ? 'final' : 'marzo');
  };

  const versionLabel = version === 'marzo' ? 'Versión Marzo' : 'Versión Final';
  
  // Flow B for marzo version (simplified), Flow C for final version (production MVP)
  const flow: ABFlow = version === 'marzo' ? 'B' : 'C';

  return (
    <ABTestContext.Provider value={{ version, flow, setVersion, toggleVersion, versionLabel }}>
      {children}
      <Tooltip title={`Cambiar a ${version === 'marzo' ? 'Versión Final' : 'Versión Marzo'}`} placement="right">
        <button
          onClick={toggleVersion}
          style={{
            position: 'fixed',
            left: 24,
            bottom: 24,
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            backgroundColor: version === 'final' ? '#F5730A' : '#0B0B0B',
            color: '#fff',
            border: 'none',
            borderRadius: 20,
            padding: '8px 16px',
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 500,
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          }}
        >
          <span style={{ color: '#ffffff' }}>{versionLabel}</span>
          <SwapOutlined style={{ fontSize: 14 }} />
        </button>
      </Tooltip>
    </ABTestContext.Provider>
  );
}

export function useABTest() {
  const context = useContext(ABTestContext);
  if (!context) {
    throw new Error('useABTest must be used within an ABTestProvider');
  }
  return context;
}
