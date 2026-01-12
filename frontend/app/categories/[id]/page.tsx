'use client';

import { useParams, useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ProductGrid } from '@/components/products/ProductGrid';
import { ProductPagination } from '@/components/products/ProductPagination';
import { LoadingSkeleton, ProductCardSkeleton } from '@/components/ui/LoadingSkeleton';
import { getProductsByCategory } from '@/lib/api';
import { useState } from 'react';

export default function CategoryDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const categoryId = params.id as string;
  
  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const limit = 20;

  const { data: category, isLoading: categoryLoading } = useSWR(
    categoryId ? `/categories/${categoryId}` : null,
  );

  const { data: productsData, isLoading: productsLoading } = useSWR(
    categoryId ? `/products/category/${categoryId}?page=${currentPage}&limit=${limit}` : null,
  );

  const handlePageChange = (page: number) => {
    router.push(`/categories/${categoryId}?page=${page}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (categoryLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-8">
          <LoadingSkeleton count={1} />
        </main>
        <Footer />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <p className="text-red-600">Category not found.</p>
            <Link href="/" className="text-primary-600 hover:text-primary-700 mt-4 inline-block">
              ← Back to Home
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            href={category.navigation_id ? `/navigation/${category.navigation_id}` : '/'}
            className="text-primary-600 hover:text-primary-700 mb-4 inline-block"
          >
            ← Back
          </Link>
          <h1 className="text-3xl font-bold mb-2">{category.title}</h1>
          {category.product_count !== undefined && (
            <p className="text-gray-600">
              {category.product_count} products found
            </p>
          )}
        </div>

        {productsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : productsData ? (
          <>
            <ProductGrid products={productsData.data || []} />
            <ProductPagination
              currentPage={currentPage}
              totalPages={productsData.totalPages || 1}
              onPageChange={handlePageChange}
            />
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600">No products found in this category.</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

