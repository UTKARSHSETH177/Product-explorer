import React from 'react';
import type { Metadata } from 'next';
import './globals.css';
import { NavigationProvider } from '@/components/providers/NavigationProvider';
import { SWRProvider } from '@/components/providers/SWRProvider';

export const metadata: Metadata = {
  title: 'World of Books Explorer',
  description: 'Explore books, categories, and products from World of Books',
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="hi" dir="ltr">
      <body className="font-sans">
        <SWRProvider>
          <NavigationProvider>{children}</NavigationProvider>
        </SWRProvider>
      </body>
    </html>
  );
}
