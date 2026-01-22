import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type ABFlow = 'A' | 'B' | 'C';

interface ABTestContextType {
  flow: ABFlow;
  setFlow: (flow: ABFlow) => void;
  toggleFlow: () => void;
}

const ABTestContext = createContext<ABTestContextType | undefined>(undefined);

export function ABTestProvider({ children }: { children: ReactNode }) {
  const [flow, setFlow] = useState<ABFlow>(() => {
    const saved = localStorage.getItem('abTestFlow');
    return (saved === 'A' || saved === 'B' || saved === 'C') ? saved : 'A';
  });

  useEffect(() => {
    localStorage.setItem('abTestFlow', flow);
  }, [flow]);

  const toggleFlow = () => {
    setFlow(prev => {
      if (prev === 'A') return 'B';
      if (prev === 'B') return 'C';
      return 'A';
    });
  };

  return (
    <ABTestContext.Provider value={{ flow, setFlow, toggleFlow }}>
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
