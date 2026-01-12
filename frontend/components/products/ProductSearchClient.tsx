'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import { ProductGrid } from '@/components/products/ProductGrid';
import { ProductPagination } from '@/components/products/ProductPagination';
import { ProductSearch } from '@/components/products/ProductSearch';
import { ProductCardSkeleton } from '@/components/ui/LoadingSkeleton';
import { getProducts } from '@/lib/api';

export default function ProductSearchClient() {
  const searchParams = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);
  const search = searchParams.get('search') || '';
  const author = searchParams.get('author') || '';
  const min_price = searchParams.get('min_price');
  const max_price = searchParams.get('max_price');
  const min_rating = searchParams.get('min_rating');
  const publisher = searchParams.get('publisher');

  const filters: Record<string, any> = {
    page,
    limit: 20,
  };

  if (search) filters.search = search;
  if (author) filters.author = author;
  if (min_price) filters.min_price = parseFloat(min_price);
  if (max_price) filters.max_price = parseFloat(max_price);
  if (min_rating) filters.min_rating = parseFloat(min_rating);
  if (publisher) filters.publisher = publisher;

  const { data, error, isLoading, mutate } = useSWR(
    [`/products/search`, filters],
    () => getProducts(filters),
    {
      revalidateOnFocus: false,
      keepPreviousData: true,
    }
  );

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', newPage.toString());
    window.location.href = `/products/search?${params.toString()}`;
  };

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Search Products</h1>
        <ProductSearch onSearch={mutate} />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">Failed to load products. Please try again.</p>
        </div>
      ) : data && data.data && data.data.length > 0 ? (
        <>
          <div className="mb-4 text-gray-600">
            Found {data.total} products (Page {data.page} of {data.totalPages})
          </div>
          <ProductGrid products={data.data} />
          <ProductPagination
            currentPage={data.page}
            totalPages={data.totalPages}
            onPageChange={handlePageChange}
          />
        </>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg mb-4">No products found.</p>
          <p className="text-gray-500">Try adjusting your search filters.</p>
        </div>
      )}
    </>
  );
}
