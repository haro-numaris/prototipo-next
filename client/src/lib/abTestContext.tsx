import React, { createContext, useContext, useState, ReactNode } from 'react';

export type ABVersion = 'marzo' | 'final';
export type ABFlow = 'B' | 'C';

interface ABTestContextType {
  version: ABVersion;
  flow: ABFlow;
  versionLabel: string;
  setVersion: (v: ABVersion) => void;
}

const ABTestContext = createContext<ABTestContextType | undefined>(undefined);

export function ABTestProvider({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState<ABVersion>('marzo');

  const flow: ABFlow = version === 'marzo' ? 'B' : 'C';
  const versionLabel = version === 'marzo' ? 'Versión Marzo' : 'Versión Final';

  return (
    <ABTestContext.Provider value={{ version, flow, versionLabel, setVersion }}>
      {children}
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
