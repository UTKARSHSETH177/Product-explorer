'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { generateSessionId } from '@/lib/utils';
import { createViewHistory } from '@/lib/api';

interface NavigationContextType {
  sessionId: string;
  history: Array<{ path: string; timestamp: Date }>;
  addToHistory: (path: string, metadata?: Record<string, any>) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(
  undefined,
);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [sessionId, setSessionId] = useState<string>('');
  const [history, setHistory] = useState<Array<{ path: string; timestamp: Date }>>([]);
  const pathname = usePathname();

  useEffect(() => {
    const session = generateSessionId();
    setSessionId(session);
  }, []);

  const addToHistory = useCallback(async (
    path: string,
    metadata: Record<string, any> = {},
  ) => {
    const entry = { path, timestamp: new Date() };
    setHistory((prev) => [...prev, entry]);

    // Persist to backend
    if (sessionId) {
      try {
        await createViewHistory({
          session_id: sessionId,
          path_json: { path, ...metadata },
          path_name: path,
        });
      } catch (error) {
        console.error('Failed to save view history:', error);
      }
    }
  }, [sessionId]);

  useEffect(() => {
    if (sessionId && pathname) {
      addToHistory(pathname, { timestamp: new Date().toISOString() });
    }
  }, [pathname, sessionId, addToHistory]);

  return (
    <NavigationContext.Provider value={{ sessionId, history, addToHistory }}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within NavigationProvider');
  }
  return context;
}

