import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FiBook, FiZap, FiDatabase, FiGlobe, FiShield } from 'react-icons/fi';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-6">About World of Books Explorer</h1>

          <div className="prose max-w-none mb-8">
            <p className="text-lg text-gray-700 mb-6">
              World of Books Explorer is a production-ready product exploration platform
              that enables users to navigate from high-level headings → categories →
              products → product detail pages powered by live, on-demand scraping from
              World of Books.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                <FiBook className="w-8 h-8 text-primary-600 mb-4" />
                <h2 className="text-xl font-semibold mb-2">Book Discovery</h2>
                <p className="text-gray-600">
                  Explore thousands of books across various categories and genres. Find
                  your next great read with our intuitive navigation system.
                </p>
              </div>

              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                <FiZap className="w-8 h-8 text-primary-600 mb-4" />
                <h2 className="text-xl font-semibold mb-2">Real-time Scraping</h2>
                <p className="text-gray-600">
                  Powered by on-demand scraping technology that fetches the latest
                  product information directly from World of Books.
                </p>
              </div>

              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                <FiDatabase className="w-8 h-8 text-primary-600 mb-4" />
                <h2 className="text-xl font-semibold mb-2">Smart Caching</h2>
                <p className="text-gray-600">
                  Intelligent caching system ensures fast load times while respecting
                  rate limits and reducing server load.
                </p>
              </div>

              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                <FiShield className="w-8 h-8 text-primary-600 mb-4" />
                <h2 className="text-xl font-semibold mb-2">Ethical Scraping</h2>
                <p className="text-gray-600">
                  Our scraping respects robots.txt, implements rate limiting, and follows
                  best practices for ethical web scraping.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-8">
              <h2 className="text-2xl font-semibold mb-4">Technology Stack</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">Frontend</h3>
                  <ul className="list-disc list-inside text-gray-600 space-y-1">
                    <li>Next.js 14 (App Router)</li>
                    <li>TypeScript</li>
                    <li>Tailwind CSS</li>
                    <li>SWR for data fetching</li>
                    <li>React Icons</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Backend</h3>
                  <ul className="list-disc list-inside text-gray-600 space-y-1">
                    <li>NestJS</li>
                    <li>TypeScript</li>
                    <li>PostgreSQL</li>
                    <li>TypeORM</li>
                    <li>Crawlee + Playwright</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-8">
              <h2 className="text-2xl font-semibold mb-4">Features</h2>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Responsive design for desktop and mobile devices</li>
                <li>WCAG AA accessibility compliance</li>
                <li>Skeleton loading states and smooth transitions</li>
                <li>Client-side and backend navigation history persistence</li>
                <li>Product pagination and filtering</li>
                <li>Product reviews and ratings</li>
                <li>Related product recommendations</li>
                <li>On-demand scraping with caching</li>
                <li>Rate limiting and error handling</li>
              </ul>
            </div>

            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
              <h2 className="text-2xl font-semibold mb-4">Data Source</h2>
              <p className="text-gray-700 mb-4">
                All product data is scraped from{' '}
                <a
                  href="https://www.worldofbooks.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:text-primary-700 underline"
                >
                  World of Books
                </a>
                . The platform respects their terms of service and implements ethical
                scraping practices including:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Respecting robots.txt</li>
                <li>Rate limiting and delays between requests</li>
                <li>Exponential backoff for retries</li>
                <li>Caching results to avoid repeated requests</li>
                <li>Proper user agent identification</li>
              </ul>
            </div>
          </div>

          <div className="mt-8">
            <Link
              href="/"
              className="text-primary-600 hover:text-primary-700 inline-flex items-center space-x-2"
            >
              <span>← Back to Home</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

