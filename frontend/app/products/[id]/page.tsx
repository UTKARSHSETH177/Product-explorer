'use client';

import { useParams } from 'next/navigation';
import useSWR from 'swr';
import Link from 'next/link';
import Image from 'next/image';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ProductDetailSkeleton, ProductCardSkeleton } from '@/components/ui/LoadingSkeleton';
import { ProductGrid } from '@/components/products/ProductGrid';
import { formatPrice, formatDate, truncateText } from '@/lib/utils';
import { getProductById, getRelatedProducts, scrapeProductDetail } from '@/lib/api';
import { FiBook, FiImage, FiRefreshCw, FiStar } from 'react-icons/fi';
import { useState } from 'react';

export default function ProductDetailPage() {
  const params = useParams();
  const productId = params.id as string;
  const [isScraping, setIsScraping] = useState(false);

  const { data: product, error, isLoading, mutate } = useSWR(
    productId ? `/products/${productId}` : null,
  );

  const { data: relatedProducts } = useSWR(
    productId ? `/products/${productId}/related` : null,
  );

  const handleScrape = async () => {
    setIsScraping(true);
    try {
      await scrapeProductDetail(productId);
      await mutate();
    } catch (error) {
      console.error('Failed to scrape product detail:', error);
      alert('Failed to scrape product detail. Please try again.');
    } finally {
      setIsScraping(false);
    }
  };

  if (isLoading || !product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-8">
          <ProductDetailSkeleton />
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <p className="text-red-600">Failed to load product details.</p>
            <Link href="/" className="text-primary-600 hover:text-primary-700 mt-4 inline-block">
              ← Back to Home
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const detail = product.detail;
  const reviews = product.reviews || [];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            href={product.category_id ? `/categories/${product.category_id}` : '/'}
            className="text-primary-600 hover:text-primary-700 mb-4 inline-block"
          >
            ← Back
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Product Image */}
            <div className="relative h-96 bg-gray-100 rounded-lg overflow-hidden">
              {product.image_url ? (
                <Image
                  src={product.image_url}
                  alt={product.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <FiImage className="w-24 h-24 text-gray-400" />
                </div>
              )}
            </div>

            {/* Product Info */}
            <div>
              <h1 className="text-3xl font-bold mb-4">{product.title}</h1>
              
              {product.author && (
                <p className="text-lg text-gray-600 mb-4">
                  <span className="font-semibold">Author:</span> {product.author}
                </p>
              )}

              <div className="mb-6">
                <span className="text-3xl font-bold text-primary-600">
                  {formatPrice(product.price, product.currency)}
                </span>
              </div>

              {detail && (
                <>
                  {detail.ratings_avg && (
                    <div className="flex items-center space-x-2 mb-4">
                      <div className="flex items-center">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <FiStar
                            key={i}
                            className={`w-5 h-5 ${
                              i < Math.round(detail.ratings_avg || 0)
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-gray-600">
                        {detail.ratings_avg.toFixed(1)} ({detail.reviews_count || 0} reviews)
                      </span>
                    </div>
                  )}

                  {detail.publisher && (
                    <p className="text-gray-600 mb-2">
                      <span className="font-semibold">Publisher:</span> {detail.publisher}
                    </p>
                  )}

                  {detail.isbn && (
                    <p className="text-gray-600 mb-2">
                      <span className="font-semibold">ISBN:</span> {detail.isbn}
                    </p>
                  )}

                  {detail.publication_date && (
                    <p className="text-gray-600 mb-2">
                      <span className="font-semibold">Publication Date:</span>{' '}
                      {formatDate(detail.publication_date)}
                    </p>
                  )}

                  {detail.language && (
                    <p className="text-gray-600 mb-2">
                      <span className="font-semibold">Language:</span> {detail.language}
                    </p>
                  )}

                  {detail.pages && (
                    <p className="text-gray-600 mb-4">
                      <span className="font-semibold">Pages:</span> {detail.pages}
                    </p>
                  )}
                </>
              )}

              <button
                onClick={handleScrape}
                disabled={isScraping}
                className="w-full px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2 mb-4"
              >
                <FiRefreshCw className={isScraping ? 'animate-spin' : ''} />
                <span>
                  {isScraping ? 'Scraping Details...' : 'Refresh Product Details'}
                </span>
              </button>

              <a
                href={product.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center px-4 py-2 border border-primary-600 text-primary-600 rounded-md hover:bg-primary-50 transition-colors"
              >
                View on World of Books
              </a>
            </div>
          </div>
        </div>

        {/* Description */}
        {detail && detail.description && (
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4">Description</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{detail.description}</p>
          </div>
        )}

        {/* Specifications */}
        {detail && detail.specs && Object.keys(detail.specs).length > 0 && (
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4">Specifications</h2>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(detail.specs).map(([key, value]) => (
                <div key={key}>
                  <dt className="font-semibold text-gray-900">{key}:</dt>
                  <dd className="text-gray-600">{String(value)}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* Reviews */}
        {reviews.length > 0 && (
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              Reviews ({reviews.length})
            </h2>
            <div className="space-y-6">
              {reviews.map((review: any) => (
                <div key={review.id} className="border-b border-gray-200 pb-6 last:border-0">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-semibold">{review.author || 'Anonymous'}</p>
                      {review.review_date && (
                        <p className="text-sm text-gray-500">
                          {formatDate(review.review_date)}
                        </p>
                      )}
                    </div>
                    {review.rating && (
                      <div className="flex items-center">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <FiStar
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  {review.title && (
                    <h3 className="font-semibold mb-2">{review.title}</h3>
                  )}
                  <p className="text-gray-700">{review.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Related Products */}
        {relatedProducts && relatedProducts.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-6">Related Products</h2>
            <ProductGrid products={relatedProducts} />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

