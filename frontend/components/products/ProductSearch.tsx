'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FiSearch, FiX, FiSliders } from 'react-icons/fi';
import { cn } from '@/lib/utils';

interface ProductSearchProps {
  onSearch?: (filters: Record<string, any>) => void;
}

export function ProductSearch({ onSearch }: ProductSearchProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [filters, setFilters] = useState({
    author: searchParams.get('author') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    min_rating: searchParams.get('min_rating') || '',
    publisher: searchParams.get('publisher') || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    
    if (search) params.set('search', search);
    if (filters.author) params.set('author', filters.author);
    if (filters.min_price) params.set('min_price', filters.min_price);
    if (filters.max_price) params.set('max_price', filters.max_price);
    if (filters.min_rating) params.set('min_rating', filters.min_rating);
    if (filters.publisher) params.set('publisher', filters.publisher);
    
    router.push(`/products/search?${params.toString()}`);
    if (onSearch) {
      onSearch({ search, ...filters });
    }
  };

  const clearFilters = () => {
    setSearch('');
    setFilters({
      author: '',
      min_price: '',
      max_price: '',
      min_rating: '',
      publisher: '',
    });
    router.push('/products/search');
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6" role="search" aria-label="Product search">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search Input */}
        <div className="flex-1 relative">
          <label htmlFor="search-input" className="sr-only">
            Search products
          </label>
          <input
            id="search-input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by title, author, or description..."
            className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
            aria-label="Search products"
          />
          <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" aria-hidden="true" />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              aria-label="Clear search"
            >
              <FiX className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Filter Toggle Button */}
        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className={cn(
            "px-6 py-3 border rounded-lg transition-colors flex items-center space-x-2",
            showFilters
              ? "bg-primary-600 text-white border-primary-600"
              : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
          )}
          aria-expanded={showFilters}
          aria-controls="filter-panel"
        >
          <FiSliders className="w-5 h-5" aria-hidden="true" />
          <span>Filters</span>
        </button>

        {/* Search Button */}
        <button
          type="submit"
          className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium flex items-center justify-center space-x-2"
        >
          <FiSearch className="w-5 h-5" aria-hidden="true" />
          <span>Search</span>
        </button>
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div
          id="filter-panel"
          className="mt-4 p-6 bg-gray-50 rounded-lg border border-gray-200"
          role="region"
          aria-labelledby="filters-heading"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 id="filters-heading" className="text-lg font-semibold">Advanced Filters</h3>
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Clear All
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Author Filter */}
            <div>
              <label htmlFor="author-filter" className="block text-sm font-medium text-gray-700 mb-1">
                Author
              </label>
              <input
                id="author-filter"
                type="text"
                value={filters.author}
                onChange={(e) => setFilters({ ...filters, author: e.target.value })}
                placeholder="Author name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                aria-label="Filter by author"
              />
            </div>

            {/* Price Range */}
            <div>
              <label htmlFor="min-price-filter" className="block text-sm font-medium text-gray-700 mb-1">
                Min Price ($)
              </label>
              <input
                id="min-price-filter"
                type="number"
                min="0"
                step="0.01"
                value={filters.min_price}
                onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
                placeholder="0.00"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                aria-label="Minimum price"
              />
            </div>

            <div>
              <label htmlFor="max-price-filter" className="block text-sm font-medium text-gray-700 mb-1">
                Max Price ($)
              </label>
              <input
                id="max-price-filter"
                type="number"
                min="0"
                step="0.01"
                value={filters.max_price}
                onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
                placeholder="1000.00"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                aria-label="Maximum price"
              />
            </div>

            {/* Rating Filter */}
            <div>
              <label htmlFor="min-rating-filter" className="block text-sm font-medium text-gray-700 mb-1">
                Min Rating (1-5)
              </label>
              <input
                id="min-rating-filter"
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={filters.min_rating}
                onChange={(e) => setFilters({ ...filters, min_rating: e.target.value })}
                placeholder="1.0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                aria-label="Minimum rating"
              />
            </div>

            {/* Publisher Filter */}
            <div>
              <label htmlFor="publisher-filter" className="block text-sm font-medium text-gray-700 mb-1">
                Publisher
              </label>
              <input
                id="publisher-filter"
                type="text"
                value={filters.publisher}
                onChange={(e) => setFilters({ ...filters, publisher: e.target.value })}
                placeholder="Publisher name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                aria-label="Filter by publisher"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}

