import Link from 'next/link';
import { NavigationList } from '@/components/navigation/NavigationList';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-4">
            World of Books Explorer
          </h1>
          <p className="text-lg text-center text-gray-600 mb-8">
            Discover books, explore categories, and find your next great read
          </p>
          
          <div className="mt-8">
            <NavigationList />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

