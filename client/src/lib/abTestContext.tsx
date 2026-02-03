import React, { createContext, useContext, ReactNode } from 'react';

export type ABVersion = 'marzo';
export type ABFlow = 'B';

interface ABTestContextType {
  version: ABVersion;
  flow: ABFlow;
  versionLabel: string;
}

const ABTestContext = createContext<ABTestContextType | undefined>(undefined);

export function ABTestProvider({ children }: { children: ReactNode }) {
  const version: ABVersion = 'marzo';
  const versionLabel = 'Versión Marzo';
  const flow: ABFlow = 'B';

  return (
    <ABTestContext.Provider value={{ version, flow, versionLabel }}>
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
