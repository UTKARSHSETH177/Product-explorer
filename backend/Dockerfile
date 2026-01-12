FROM node:18-bullseye-slim AS base

# Install dependencies only when needed
FROM base AS deps
# Install system packages required for playwright
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    python3 \
    make \
    g++ \
    wget \
    libgbm1 \
    libgbm-dev \
    libgtk-3-0 \
    libglib2.0-0 \
    libnss3 \
    libxss1 \
    libasound2 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libxcomposite1 \
    libxdamage1 \
    libxrandr2 \
    libpangocairo-1.0-0 \
    libxcb1 \
    libx11-xcb1 \
    libxkbfile1 \
    libxrender1 \
    libxcursor1 \
    libdrm2 \
    libcurl4 \
    libgconf-2-4 \
    fonts-liberation && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Ensure Playwright installs browsers to a shared path that will be copied to the runner
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./
COPY nest-cli.json ./

RUN npm install
# Download Playwright browsers (and native deps were installed above)
RUN npx playwright install --with-deps

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /ms-playwright /ms-playwright
COPY . .

RUN npm run build

# Production image, copy all the files and run nest
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

# Install runtime dependencies for Playwright (so the browser binary can run)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgbm1 \
    libgtk-3-0 \
    libglib2.0-0 \
    libnss3 \
    libxss1 \
    libasound2 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libxcomposite1 \
    libxdamage1 \
    libxrandr2 \
    libpangocairo-1.0-0 \
    libxcb1 \
    libx11-xcb1 \
    libxkbfile1 \
    libxrender1 \
    libxcursor1 \
    libdrm2 \
    libcurl4 \
    fonts-liberation && rm -rf /var/lib/apt/lists/*

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nestjs

# Copy built application and browsers
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/package*.json ./
COPY --from=builder /ms-playwright /ms-playwright
RUN chown -R nestjs:nodejs /ms-playwright

USER nestjs

EXPOSE 3001

ENV PORT=3001

CMD ["node", "dist/main.js"]

