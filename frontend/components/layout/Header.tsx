'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiBook, FiHome } from 'react-icons/fi';
import { cn } from '@/lib/utils';

export function Header() {
  const pathname = usePathname();

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <FiBook className="w-6 h-6 text-primary-600" />
            <span className="text-xl font-bold text-gray-900">
              World of Books
            </span>
          </Link>

          <div className="flex items-center space-x-6">
            <Link
              href="/"
              className={cn(
                'flex items-center space-x-1 px-3 py-2 rounded-md transition-colors',
                pathname === '/'
                  ? 'text-primary-600 bg-primary-50'
                  : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50',
              )}
            >
              <FiHome className="w-5 h-5" />
              <span>Home</span>
            </Link>
            <Link
              href="/about"
              className={cn(
                'px-3 py-2 rounded-md transition-colors',
                pathname === '/about'
                  ? 'text-primary-600 bg-primary-50'
                  : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50',
              )}
            >
              About
            </Link>
            <Link
              href="/contact"
              className={cn(
                'px-3 py-2 rounded-md transition-colors',
                pathname === '/contact'
                  ? 'text-primary-600 bg-primary-50'
                  : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50',
              )}
            >
              Contact
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}

