# World of Books Explorer

Production-ready product exploration platform that lets users navigate from high-level headings → categories → products → product detail pages powered by live, on-demand scraping from World of Books.

## 🏗️ Architecture Overview

### Technology Stack

**Frontend:**
- Next.js 14 (App Router) - React framework with server-side rendering
- TypeScript - Type-safe development
- Tailwind CSS - Utility-first CSS framework
- SWR - Data fetching and caching library
- React Icons - Icon library

**Backend:**
- NestJS - Progressive Node.js framework
- TypeScript - Type-safe development
- PostgreSQL - Relational database
- TypeORM - ORM for database operations
- BullMQ - Job queue for async processing
- Redis - Caching and queue management
- Playwright - Browser automation for scraping
- Winston - Structured logging
- Swagger/OpenAPI - API documentation

**Infrastructure:**
- Docker & Docker Compose - Containerization
- GitHub Actions - CI/CD pipeline

### Design Decisions

1. **Monorepo Structure**: Single repository for both frontend and backend simplifies development and deployment.
2. **Queue-based Scraping**: All scraping operations run asynchronously via BullMQ to avoid blocking request threads.
3. **Redis Caching**: Intelligent caching layer reduces database load and improves response times.
4. **Content-based Recommendations**: Simple but effective recommendation engine based on product similarity.
5. **RESTful API**: RESTful design with proper HTTP methods, versioned at `/api/v1`.
6. **Security First**: Input sanitization, validation, rate limiting, and proper error handling.
7. **Accessibility**: WCAG AA compliance with semantic HTML, ARIA labels, and keyboard navigation.
8. **Type Safety**: TypeScript throughout for better developer experience.
9. **Observability**: Comprehensive logging, error tracking, and metrics.
10. **Progressive Enhancement**: Core functionality works without JavaScript.

## 🏗️ Architecture

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: NestJS, TypeScript, PostgreSQL
- **Scraping**: Playwright with queue-based processing

## 📁 Project Structure

```
.
├── backend/          # NestJS application
├── frontend/         # Next.js application
└── README.md         # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd PD
```

2. Install dependencies:
```bash
npm run install:all
```

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Configure environment variables in `.env`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/worldofbooks
PORT=3001
SCRAPE_CACHE_TTL=3600
RATE_LIMIT_TPS=2
```

4. Setup PostgreSQL database:
```bash
# Create database
createdb worldofbooks

# Or using psql
psql -U postgres
CREATE DATABASE worldofbooks;
```

5. Run migrations:
```bash
npm run migration:run
```

6. Start backend server:
```bash
npm run start:dev
```

Backend will be available at `http://localhost:3001`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Create `.env.local` file:
```bash
cp .env.example .env.local
```

3. Configure environment variables:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

4. Start development server:
```bash
npm run dev
```

Frontend will be available at `http://localhost:3000`

## 🔧 Development

### Running Both Servers

Terminal 1 - Backend:
```bash
npm run dev:backend
```

Terminal 2 - Frontend:
```bash
npm run dev:frontend
```

## 📦 Build for Production

### Backend
```bash
npm run build:backend
cd backend
npm run start:prod
```

### Frontend
```bash
npm run build:frontend
cd frontend
npm run start
```

## 🌐 API Endpoints

### Navigation
- `GET /api/navigation` - Get all navigation headings
- `GET /api/navigation/:id` - Get navigation by ID
- `GET /api/navigation/slug/:slug` - Get navigation by slug

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/navigation/:navigationId` - Get categories by navigation ID
- `GET /api/categories/parent/:parentId` - Get subcategories by parent ID
- `GET /api/categories/:id` - Get category by ID

### Products
- `GET /api/products` - Get products (supports pagination, filters)
  - Query params: `page`, `limit`, `category_id`, `search`, `author`
- `GET /api/products/category/:categoryId` - Get products by category
- `GET /api/products/:id` - Get product details with reviews
- `GET /api/products/:id/related` - Get related products

### Scraping
- `POST /api/scrape/navigation` - Trigger navigation scrape from World of Books
- `POST /api/scrape/category/:categoryId` - Trigger category product scrape
- `POST /api/scrape/product/:productId` - Trigger product detail scrape

### View History
- `POST /api/view-history` - Create view history entry
- `GET /api/view-history/session/:sessionId` - Get view history by session
- `GET /api/view-history/user/:userId` - Get view history by user

## 🔐 Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://user:password@localhost:5432/worldofbooks
PORT=3001
NODE_ENV=development
SCRAPE_CACHE_TTL=3600
RATE_LIMIT_TPS=2
SCRAPE_DELAY_MS=1000
SCRAPE_RETRY_ATTEMPTS=3
CORS_ORIGIN=http://localhost:3000
```

- `DATABASE_URL` - PostgreSQL connection string (required)
- `PORT` - Backend server port (default: 3001)
- `NODE_ENV` - Environment (development/production)
- `SCRAPE_CACHE_TTL` - Cache TTL in seconds (default: 3600)
- `RATE_LIMIT_TPS` - Rate limit requests per second (default: 2)
- `SCRAPE_DELAY_MS` - Delay between scrape requests in milliseconds (default: 1000)
- `SCRAPE_RETRY_ATTEMPTS` - Number of retry attempts for failed scrapes (default: 3)
- `CORS_ORIGIN` - Frontend URL for CORS (default: http://localhost:3000)

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

- `NEXT_PUBLIC_API_URL` - Backend API URL (required)

## 📝 Features

### Core Features
- ✅ Real-time on-demand scraping from World of Books
- ✅ Navigation headings → Categories → Products → Product details flow
- ✅ Responsive design (desktop & mobile)
- ✅ WCAG AA accessibility compliance
- ✅ Client-side caching with SWR
- ✅ Navigation history persistence (client-side and backend)

### Scraping & Data Management
- ✅ On-demand scraping with Crawlee + Playwright
- ✅ Smart caching with TTL to avoid excessive scraping
- ✅ Rate limiting and exponential backoff
- ✅ Deduplication of scrape results
- ✅ Product pagination and filtering
- ✅ Related product recommendations

### User Experience
- ✅ Skeleton loading states
- ✅ Smooth transitions and animations
- ✅ Error handling with user-friendly messages
- ✅ Product reviews and ratings display
- ✅ Image optimization with Next.js Image
- ✅ Breadcrumb navigation

### Technical
- ✅ TypeScript for type safety
- ✅ RESTful API architecture
- ✅ PostgreSQL database with proper relationships
- ✅ Error handling and logging
- ✅ Request validation with DTOs
- ✅ CORS configuration

## 🤝 Contributing

Please follow the code style guidelines and ensure all tests pass before submitting PRs.

## 🚀 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy

**Backend:**
```bash
cd backend
npm run build
npm run start:prod
```

**Frontend:**
```bash
cd frontend
npm run build
npm run start
```

## 🗄️ Database Schema

The application uses the following main entities:

- **navigation** - Top-level navigation headings
- **category** - Categories and subcategories with hierarchical structure
- **product** - Product listings with metadata
- **product_detail** - Detailed product information including specs, reviews
- **review** - User reviews and ratings for products
- **scrape_job** - Job tracking for scraping operations
- **view_history** - User navigation and browsing history

## 🔒 Ethical Scraping

This platform implements ethical web scraping practices:

- ✅ Respects robots.txt and terms of service
- ✅ Implements rate limiting and delays between requests
- ✅ Uses exponential backoff for retries
- ✅ Caches results to avoid repeated requests
- ✅ Proper user agent identification
- ✅ Deduplication of scrape results
- ✅ Job tracking and error logging

## 📝 Notes

- Database schema is automatically created in development mode using TypeORM synchronize
- For production, use migrations instead of synchronize
- Scraping uses Playwright with headless browser for JavaScript-rendered content
- All scraped data is cached with configurable TTL
- Navigation history is persisted both client-side and in the database

## 🐛 Troubleshooting

### Backend won't start
- Check PostgreSQL is running: `pg_isready`
- Verify DATABASE_URL is correct
- Check port 3001 is available

### Frontend can't connect to backend
- Verify NEXT_PUBLIC_API_URL is set correctly
- Check CORS_ORIGIN in backend matches frontend URL
- Ensure backend is running on correct port

### Scraping fails
- Check internet connection
- Verify World of Books website is accessible
- Check rate limiting settings
- Review scrape job logs in database

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm run test          # Unit tests
npm run test:e2e      # Integration tests
npm run test:cov      # Coverage report
```

### Frontend Tests

```bash
cd frontend
npm run test          # Unit tests (when configured)
npm run lint          # Lint check
```

## 🐳 Docker

### Using Docker Compose (Recommended)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Rebuild after changes
docker-compose up -d --build
```

### Individual Docker Builds

**Backend:**
```bash
cd backend
docker build -t worldofbooks-backend .
docker run -p 3001:3001 worldofbooks-backend
```

**Frontend:**
```bash
cd frontend
docker build -t worldofbooks-frontend .
docker run -p 3000:3000 worldofbooks-frontend
```

## 📊 API Documentation

Once the backend is running, visit:
- Swagger UI: `http://localhost:3001/api/docs`
- API Base: `http://localhost:3001/api/v1`

The Swagger documentation includes:
- All endpoints with descriptions
- Request/response schemas
- Example values
- Try-it-out functionality

## 🗄️ Database Schema

See [docs/DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md) for complete database schema documentation.

### Seeding Database

```bash
cd backend
npm run seed
```

This creates sample data for development and testing.

## 🔒 Security Features

- ✅ Input sanitization and validation
- ✅ SQL injection prevention (TypeORM parameterized queries)
- ✅ XSS protection (sanitization)
- ✅ Rate limiting (configurable per endpoint)
- ✅ CORS configuration
- ✅ Environment variable validation
- ✅ Secure headers
- ✅ Error message sanitization (production mode)

## ⚡ Performance Features

- ✅ Redis caching layer
- ✅ Query result caching
- ✅ Database indexing
- ✅ Pagination for all list endpoints
- ✅ Image optimization (Next.js Image)
- ✅ Code splitting (Next.js automatic)
- ✅ SWR for client-side caching

## 📈 Observability

- ✅ Structured logging with Winston
- ✅ Request/response logging
- ✅ Error tracking and logging
- ✅ Performance metrics (request duration)
- ✅ Daily rotating log files (production)
- ✅ Log levels (debug, info, warn, error)

## 🔄 Queue System

Scraping operations are handled via BullMQ queue:
- ✅ Async job processing (non-blocking)
- ✅ Retry logic with exponential backoff
- ✅ Job status tracking
- ✅ Idempotent job handling
- ✅ Failed job persistence

## ♿ Accessibility

- ✅ Semantic HTML elements
- ✅ ARIA labels and roles
- ✅ Keyboard navigation support
- ✅ Focus indicators
- ✅ Screen reader support
- ✅ Color contrast compliance (WCAG AA)
- ✅ Alt text for images
- ✅ Form labels

## 🔍 Search Features

Advanced product search with filters:
- ✅ Full-text search (title, author, description)
- ✅ Price range filtering
- ✅ Rating filtering
- ✅ Author filtering
- ✅ Publisher filtering
- ✅ ISBN search
- ✅ Sorting (price, rating, date, title)
- ✅ Pagination support

## 🤖 Recommendations

Content-based recommendation system:
- ✅ Similar products based on category
- ✅ Author-based recommendations
- ✅ Rating-based similarity
- ✅ Popular products
- ✅ Recently added products
- ✅ Personalized recommendations

## 🚀 CI/CD

GitHub Actions pipeline includes:
- ✅ Linting checks
- ✅ Type checking
- ✅ Unit tests
- ✅ Integration tests
- ✅ Build verification
- ✅ Docker build testing
- ✅ Code coverage reports

## 📝 Additional Documentation

- [Database Schema](./docs/DATABASE_SCHEMA.md) - Complete database documentation
- [Deployment Guide](./DEPLOYMENT.md) - Production deployment instructions
- [API Documentation](http://localhost:3001/api/docs) - Swagger/OpenAPI docs

## 🐛 Troubleshooting

See [Troubleshooting section in main README](#-troubleshooting) above.

## 📄 License

MIT

