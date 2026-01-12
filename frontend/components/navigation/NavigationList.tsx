'use client';

import useSWR from 'swr';
import Link from 'next/link';
import { FiBook, FiChevronRight, FiRefreshCw } from 'react-icons/fi';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { scrapeNavigation } from '@/lib/api';
import { useState } from 'react';

export function NavigationList() {
  const { data, error, isLoading, mutate } = useSWR('/navigation');
  const [isScraping, setIsScraping] = useState(false);

  const handleScrape = async () => {
    setIsScraping(true);
    try {
      await scrapeNavigation();
      await mutate(); // Refresh data
    } catch (error) {
      console.error('Failed to scrape navigation:', error);
      alert('Failed to scrape navigation. Please try again.');
    } finally {
      setIsScraping(false);
    }
  };

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 mb-4">Failed to load navigation items.</p>
        <button
          onClick={handleScrape}
          disabled={isScraping}
          className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isScraping ? 'Scraping...' : 'Scrape Navigation'}
        </button>
      </div>
    );
  }

  if (isLoading) {
    return <LoadingSkeleton count={6} />;
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600 mb-4">No navigation items found.</p>
        <button
          onClick={handleScrape}
          disabled={isScraping}
          className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2 mx-auto"
        >
          <FiRefreshCw className={isScraping ? 'animate-spin' : ''} />
          <span>{isScraping ? 'Scraping...' : 'Scrape Navigation from World of Books'}</span>
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Navigation Headings</h2>
        <button
          onClick={handleScrape}
          disabled={isScraping}
          className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2 text-sm"
        >
          <FiRefreshCw className={isScraping ? 'animate-spin' : ''} />
          <span>{isScraping ? 'Scraping...' : 'Refresh'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.map((item: any) => (
          <Link
            key={item.id}
            href={`/navigation/${item.id}`}
            className="block p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200 hover:border-primary-300"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FiBook className="w-6 h-6 text-primary-600 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {item.title}
                  </h3>
                  {item.last_scraped_at && (
                    <p className="text-sm text-gray-500 mt-1">
                      Last scraped: {new Date(item.last_scraped_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
              <FiChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

