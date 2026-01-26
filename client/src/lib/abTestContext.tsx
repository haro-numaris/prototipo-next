import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { FloatButton, Tooltip } from 'antd';
import { SwapOutlined } from '@ant-design/icons';

export type ABVersion = 'marzo' | 'final';

interface ABTestContextType {
  version: ABVersion;
  setVersion: (version: ABVersion) => void;
  toggleVersion: () => void;
  versionLabel: string;
}

const ABTestContext = createContext<ABTestContextType | undefined>(undefined);

export function ABTestProvider({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState<ABVersion>(() => {
    const saved = localStorage.getItem('abTestVersion');
    if (saved === 'marzo' || saved === 'final') return saved;
    return 'final';
  });

  useEffect(() => {
    localStorage.setItem('abTestVersion', version);
  }, [version]);

  const toggleVersion = () => {
    setVersion(prev => prev === 'marzo' ? 'final' : 'marzo');
  };

  const versionLabel = version === 'marzo' ? 'Versión Marzo' : 'Versión Final';

  return (
    <ABTestContext.Provider value={{ version, setVersion, toggleVersion, versionLabel }}>
      {children}
      <Tooltip title={`Cambiar a ${version === 'marzo' ? 'Versión Final' : 'Versión Marzo'}`} placement="right">
        <FloatButton
          onClick={toggleVersion}
          style={{
            left: 24,
            bottom: 24,
            right: 'auto',
            backgroundColor: '#0B0B0B',
            color: '#fff',
          }}
          icon={<SwapOutlined style={{ color: '#fff' }} />}
          description={
            <span style={{ 
              color: '#fff', 
              fontSize: 10, 
              whiteSpace: 'nowrap',
              lineHeight: 1.2
            }}>
              {version === 'marzo' ? 'MAR' : 'FINAL'}
            </span>
          }
          type="default"
        />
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
