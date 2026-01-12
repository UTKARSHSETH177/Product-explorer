'use client';

import { SWRConfig } from 'swr';
import { api } from '@/lib/api';

const fetcher = async (url: string) => {
  const { data } = await api.get(url);
  return data;
};

export function SWRProvider({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig
      value={{
        fetcher,
        revalidateOnFocus: false,
        revalidateOnReconnect: true,
        dedupingInterval: 2000,
        errorRetryCount: 3,
        errorRetryInterval: 5000,
      }}
    >
      {children}
    </SWRConfig>
  );
}

