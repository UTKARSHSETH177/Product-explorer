import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FiMail, FiGithub, FiGlobe } from 'react-icons/fi';

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-4xl font-bold mb-6">Contact Us</h1>

          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-8 mb-8">
            <p className="text-lg text-gray-700 mb-6">
              Have questions, feedback, or suggestions? We would love to hear from you!
            </p>

            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="bg-primary-100 rounded-full p-3">
                  <FiMail className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Email</h3>
                  <p className="text-gray-600">
                    For inquiries, please reach out via email. We aim to respond within
                    24-48 hours.
                  </p>
                  <a
                    href="mailto:support@worldofbooksexplorer.com"
                    className="text-primary-600 hover:text-primary-700 mt-2 inline-block"
                  >
                    support@worldofbooksexplorer.com
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-primary-100 rounded-full p-3">
                  <FiGithub className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">GitHub</h3>
                  <p className="text-gray-600 mb-2">
                    Check out our repository for source code, issues, and contributions.
                  </p>
                  <a
                    href="https://github.com/your-username/world-of-books-explorer"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-700 inline-block"
                  >
                    github.com/your-username/world-of-books-explorer
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-primary-100 rounded-full p-3">
                  <FiGlobe className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Data Source</h3>
                  <p className="text-gray-600 mb-2">
                    All product data is sourced from World of Books.
                  </p>
                  <a
                    href="https://www.worldofbooks.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-700 inline-block"
                  >
                    www.worldofbooks.com
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <h3 className="font-semibold text-blue-900 mb-2">Privacy & Data</h3>
            <p className="text-blue-800 text-sm">
              This platform scrapes publicly available data from World of Books. We do
              not store any personal user information except for browsing history tied to
              anonymous session IDs for improving user experience. All data is cached and
              scraped ethically with proper rate limiting.
            </p>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
            <h3 className="font-semibold text-yellow-900 mb-2">Disclaimer</h3>
            <p className="text-yellow-800 text-sm">
              This is an educational project demonstrating web scraping, data management,
              and full-stack development. All product information is sourced from World
              of Books and used for demonstration purposes only.
            </p>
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

