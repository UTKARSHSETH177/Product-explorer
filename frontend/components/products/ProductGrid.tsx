'use client';

import Link from 'next/link';
import Image from 'next/image';
import { FiBook, FiImage, FiChevronRight } from 'react-icons/fi';
import { formatPrice, truncateText } from '@/lib/utils';
import { ProductCardSkeleton } from '@/components/ui/LoadingSkeleton';

interface Product {
  id: string;
  title: string;
  author: string | null;
  price: number | null;
  currency: string;
  image_url: string | null;
  category?: {
    id: string;
    title: string;
  };
}

interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
}

export function ProductGrid({ products, isLoading }: ProductGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="text-center py-12">
        <FiBook className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-600 text-lg">No products found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <Link
          key={product.id}
          href={`/products/${product.id}`}
          className="group bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          aria-label={`View details for ${product.title}`}
        >
          <div className="relative h-64 bg-gray-100 overflow-hidden" role="img" aria-label={product.title}>
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={`${product.title}${product.author ? ` by ${product.author}` : ''}`}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
              />
            ) : (
              <div className="flex items-center justify-center h-full" aria-hidden="true">
                <FiImage className="w-16 h-16 text-gray-400" />
              </div>
            )}
          </div>
          <div className="p-4">
            <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
              {truncateText(product.title, 60)}
            </h3>
            {product.author && (
              <p className="text-sm text-gray-600 mb-2 line-clamp-1">
                by {product.author}
              </p>
            )}
            {product.category && (
              <p className="text-xs text-gray-500 mb-2">{product.category.title}</p>
            )}
            <div className="flex items-center justify-between mt-4">
              <span className="text-lg font-bold text-primary-600">
                {formatPrice(product.price, product.currency)}
              </span>
              <FiChevronRight className="w-5 h-5 text-gray-400 group-hover:text-primary-600 transition-colors" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

