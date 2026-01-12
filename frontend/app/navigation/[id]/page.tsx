'use client';

import { useParams } from 'next/navigation';
import useSWR from 'swr';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { FiBook, FiChevronRight, FiRefreshCw } from 'react-icons/fi';
import { scrapeCategory } from '@/lib/api';
import { useState } from 'react';

export default function NavigationDetailPage() {
  const params = useParams();
  const navigationId = params.id as string;
  
  const { data: navigation, error, isLoading, mutate: mutateNav } = useSWR(
    navigationId ? `/navigation/${navigationId}` : null,
  );
  
  const { data: categories, isLoading: categoriesLoading, mutate: mutateCategories } = useSWR(
    navigationId ? `/categories/navigation/${navigationId}` : null,
  );
  
  const [scrapingCategory, setScrapingCategory] = useState<string | null>(null);

  const handleScrapeCategory = async (categoryId: string) => {
    setScrapingCategory(categoryId);
    try {
      await scrapeCategory(categoryId);
      await mutateCategories();
    } catch (error) {
      console.error('Failed to scrape category:', error);
      alert('Failed to scrape category. Please try again.');
    } finally {
      setScrapingCategory(null);
    }
  };

  if (isLoading || !navigation) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-8">
          <LoadingSkeleton count={6} />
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
            <p className="text-red-600">Failed to load navigation details.</p>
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
            href="/"
            className="text-primary-600 hover:text-primary-700 mb-4 inline-block"
          >
            ← Back to Home
          </Link>
          <h1 className="text-3xl font-bold mb-2">{navigation.title}</h1>
          {navigation.last_scraped_at && (
            <p className="text-gray-600">
              Last scraped: {new Date(navigation.last_scraped_at).toLocaleString()}
            </p>
          )}
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-4">Categories</h2>
          
          {categoriesLoading ? (
            <LoadingSkeleton count={6} />
          ) : !categories || categories.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <p className="text-gray-600 mb-4">No categories found.</p>
              <p className="text-sm text-gray-500">
                Categories will appear here after scraping navigation items.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category: any) => (
                <div
                  key={category.id}
                  className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <FiBook className="w-6 h-6 text-primary-600" />
                      <div>
                        <h3 className="text-lg font-semibold">{category.title}</h3>
                        <p className="text-sm text-gray-500">
                          {category.product_count || 0} products
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/categories/${category.id}`}
                      className="text-primary-600 hover:text-primary-700"
                    >
                      <FiChevronRight className="w-5 h-5" />
                    </Link>
                  </div>
                  
                  <button
                    onClick={() => handleScrapeCategory(category.id)}
                    disabled={scrapingCategory === category.id}
                    className="w-full px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2 text-sm"
                  >
                    <FiRefreshCw
                      className={
                        scrapingCategory === category.id ? 'animate-spin' : ''
                      }
                    />
                    <span>
                      {scrapingCategory === category.id
                        ? 'Scraping...'
                        : 'Scrape Products'}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

