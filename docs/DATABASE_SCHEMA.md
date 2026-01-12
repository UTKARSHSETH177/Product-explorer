# Database Schema Documentation

## Overview

The World of Books Explorer uses PostgreSQL database with the following schema structure. All timestamps are stored in UTC.

## Entities

### navigation

Top-level navigation headings scraped from World of Books.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| title | VARCHAR(255) | NOT NULL | Navigation heading title |
| slug | VARCHAR(255) | UNIQUE, NOT NULL | URL-friendly identifier |
| url | VARCHAR(500) | NULLABLE | Source URL on World of Books |
| last_scraped_at | TIMESTAMP | NULLABLE | Last scraping timestamp |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `slug` (UNIQUE)

**Relationships:**
- One-to-Many with `category`

---

### category

Categories and subcategories organized hierarchically.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| navigation_id | UUID | FOREIGN KEY, NOT NULL | Reference to navigation |
| parent_id | UUID | FOREIGN KEY, NULLABLE | Self-referencing for subcategories |
| title | VARCHAR(255) | NOT NULL | Category title |
| slug | VARCHAR(255) | NOT NULL | URL-friendly identifier |
| url | VARCHAR(500) | NULLABLE | Source URL on World of Books |
| product_count | INTEGER | DEFAULT 0 | Number of products in category |
| last_scraped_at | TIMESTAMP | NULLABLE | Last scraping timestamp |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `(slug, navigation_id)` (UNIQUE)
- `navigation_id`
- `parent_id`

**Relationships:**
- Many-to-One with `navigation`
- Many-to-One with `category` (self-referencing for parent)
- One-to-Many with `product`

---

### product

Product listings with basic metadata.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| source_id | VARCHAR(255) | UNIQUE, NOT NULL | Source identifier from World of Books |
| title | VARCHAR(500) | NOT NULL | Product title |
| author | VARCHAR(255) | NULLABLE | Author name |
| price | DECIMAL(10,2) | NULLABLE | Product price |
| currency | VARCHAR(10) | DEFAULT 'USD' | Currency code |
| image_url | VARCHAR(1000) | NULLABLE | Product image URL |
| source_url | VARCHAR(1000) | UNIQUE, NOT NULL | Source URL on World of Books |
| category_id | UUID | FOREIGN KEY, NULLABLE | Reference to category |
| last_scraped_at | TIMESTAMP | NULLABLE | Last scraping timestamp |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `source_id` (UNIQUE)
- `source_url` (UNIQUE)
- `last_scraped_at`
- `category_id`

**Relationships:**
- Many-to-One with `category`
- One-to-One with `product_detail`
- One-to-Many with `review`

---

### product_detail

Detailed product information including specifications, ratings, and metadata.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| product_id | UUID | FOREIGN KEY, UNIQUE, NOT NULL | Reference to product |
| description | TEXT | NULLABLE | Product description |
| specs | JSONB | NULLABLE | Additional specifications (JSON) |
| ratings_avg | DECIMAL(3,2) | NULLABLE | Average rating (1-5) |
| reviews_count | INTEGER | DEFAULT 0 | Number of reviews |
| publisher | VARCHAR(255) | NULLABLE | Publisher name |
| isbn | VARCHAR(50) | NULLABLE | ISBN number |
| publication_date | DATE | NULLABLE | Publication date |
| language | VARCHAR(100) | NULLABLE | Language |
| pages | INTEGER | NULLABLE | Number of pages |

**Indexes:**
- `product_id` (UNIQUE, FOREIGN KEY)

**Relationships:**
- One-to-One with `product`

---

### review

User reviews and ratings for products.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| product_id | UUID | FOREIGN KEY, NOT NULL | Reference to product |
| author | VARCHAR(255) | NULLABLE | Review author name |
| rating | INTEGER | NULLABLE | Rating (1-5) |
| text | TEXT | NULLABLE | Review text |
| title | VARCHAR(255) | NULLABLE | Review title |
| review_date | DATE | NULLABLE | Review date |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `product_id`

**Relationships:**
- Many-to-One with `product`

---

### scrape_job

Job tracking for scraping operations.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| target_url | VARCHAR(1000) | NOT NULL | Target URL to scrape |
| target_type | ENUM | NOT NULL | Type of scrape (navigation, category, product, product_detail) |
| status | ENUM | DEFAULT 'pending' | Job status (pending, running, completed, failed, cancelled) |
| started_at | TIMESTAMP | NULLABLE | Job start timestamp |
| finished_at | TIMESTAMP | NULLABLE | Job completion timestamp |
| error_log | TEXT | NULLABLE | Error details if failed |
| metadata | JSONB | NULLABLE | Additional job metadata (JSON) |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `status`
- `target_type`
- `started_at`

**Enums:**
- `target_type`: `navigation`, `category`, `product`, `product_detail`
- `status`: `pending`, `running`, `completed`, `failed`, `cancelled`

---

### view_history

User navigation and browsing history.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | NULLABLE | User identifier (if authenticated) |
| session_id | VARCHAR(255) | NOT NULL | Session identifier |
| path_json | JSONB | NOT NULL | Navigation path data (JSON) |
| path_name | VARCHAR(500) | NULLABLE | Path name |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `session_id`
- `user_id`
- `created_at`

---

## Relationships Diagram

```
navigation (1) ────< (many) category
                           │
                           │ (1)
                           │
                           └───< (many) product
                                      │
                                      │ (1)
                                      ├─── (1) product_detail
                                      │
                                      └───< (many) review

scrape_job (independent)
view_history (independent)
```

## Seed Data

A seed script is provided at `backend/src/scripts/seed.ts` to populate the database with sample data for development and testing.

### Running the Seed Script

```bash
cd backend
npm run seed
```

This will create:
- 3 navigation items
- 6 categories (2 per navigation)
- 15 products (5 per category)
- 10 product details
- Multiple reviews

## Migration Strategy

In production, use TypeORM migrations instead of synchronize. To generate a migration:

```bash
npm run migration:generate -- -n MigrationName
npm run migration:run
```

## Database Connection

The application uses TypeORM with PostgreSQL. Connection configuration is managed through environment variables:

- `DATABASE_URL`: Full PostgreSQL connection string
- OR individual variables: `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`

## Performance Considerations

1. **Indexes**: All foreign keys and frequently queried columns are indexed
2. **JSONB**: Used for flexible data storage (specs, metadata) with PostgreSQL's native JSON querying
3. **Caching**: Redis caching layer for frequently accessed data
4. **Pagination**: All list endpoints support pagination to limit result sets

## Backup Recommendations

- Regular automated backups of PostgreSQL data
- Backup Redis cache if using persistent storage
- Maintain migration history in version control

