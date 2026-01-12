# Deployment Guide

## Production Deployment

### Backend Deployment

1. **Build the backend:**
   ```bash
   cd backend
   npm run build
   ```

2. **Set production environment variables:**
   ```env
   NODE_ENV=production
   DATABASE_URL=postgresql://user:password@host:5432/worldofbooks
   PORT=3001
   CORS_ORIGIN=https://your-frontend-domain.com
   ```

3. **Run migrations:**
   ```bash
   npm run migration:run
   ```

4. **Start the server:**
   ```bash
   npm run start:prod
   ```

### Frontend Deployment

1. **Build the frontend:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Set production environment variables:**
   ```env
   NEXT_PUBLIC_API_URL=https://your-backend-domain.com/api
   ```

3. **Start the server:**
   ```bash
   npm run start
   ```

## Docker Deployment (Optional)

Create `docker-compose.yml`:

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: worldofbooks
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      DATABASE_URL: postgresql://postgres:postgres@postgres:5432/worldofbooks
      PORT: 3001
    depends_on:
      - postgres

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://backend:3001/api
    depends_on:
      - backend
```

## Platform-Specific Deployment

### Vercel (Frontend)

1. Connect your GitHub repository to Vercel
2. Set environment variable: `NEXT_PUBLIC_API_URL`
3. Deploy automatically on push

### Railway / Render (Backend)

1. Connect your GitHub repository
2. Set environment variables (DATABASE_URL, PORT, etc.)
3. Deploy automatically on push

### Heroku

Backend:
```bash
heroku create your-backend-app
heroku addons:create heroku-postgresql
heroku config:set NODE_ENV=production
git push heroku main
```

Frontend:
```bash
heroku create your-frontend-app
heroku config:set NEXT_PUBLIC_API_URL=https://your-backend-app.herokuapp.com/api
git push heroku main
```

## Database Setup

For production, use managed PostgreSQL services like:
- AWS RDS
- Google Cloud SQL
- Azure Database for PostgreSQL
- Supabase
- Neon

## Monitoring & Logging

- Use services like Sentry for error tracking
- Configure logging with Winston or similar
- Set up monitoring with Prometheus/Grafana
- Use APM tools like New Relic or Datadog

## Security Checklist

- [ ] Use HTTPS for all connections
- [ ] Set secure CORS origins
- [ ] Use environment variables for secrets
- [ ] Enable rate limiting in production
- [ ] Set up database backups
- [ ] Configure firewall rules
- [ ] Use SSL for database connections
- [ ] Implement proper error handling
- [ ] Set up monitoring and alerts

