import React, { Suspense } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import ProductSearchClient from '@/components/products/ProductSearchClient';

export default function ProductSearchPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Suspense fallback={<div className="py-12 text-center">Loading...</div>}>
          <ProductSearchClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

