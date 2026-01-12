#!/usr/bin/env node
const { chromium } = require('playwright');
const { execSync } = require('child_process');

function findChromiumBinary() {
  const candidates = [
    '/ms-playwright/*/chrome-linux/chrome',
    '/ms-playwright/*/chromium-*/chrome-linux/chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome-stable',
    '/snap/bin/chromium'
  ];

  for (const c of candidates) {
    try {
      const out = execSync(`bash -lc "ls -d ${c} 2>/dev/null || true"`, { encoding: 'utf8' }).trim();
      if (out) {
        const lines = out.split(/\r?\n/).filter(Boolean);
        if (lines.length) return lines[0];
      }
    } catch (e) {
      // ignore
    }
  }

  // Try which
  try {
    const w = execSync('bash -lc "which chromium || which chromium-browser || which google-chrome-stable || which chromium-browser-stable 2>/dev/null || true"', { encoding: 'utf8' }).trim();
    if (w) return w.split(/\r?\n/)[0];
  } catch (e) {
    // ignore
  }

  return null;
}

(async () => {
  let browser;

  // Determine a suitable URL to visit; prefer a valid navigation UUID from the backend so we avoid ParseUUID validation errors
  let url = process.env.URL;
  if (!url) {
    try {
      const resp = await fetch('http://host.docker.internal:3001/api/v1/navigation');
      const navResp = await resp.json();
      const items = Array.isArray(navResp) ? navResp : (navResp && Array.isArray(navResp.data) ? navResp.data : []);
      if (items && items.length) {
        url = `http://host.docker.internal:3000/navigation/${items[0].id}`;
        console.log('Using first navigation id from API:', items[0].id);
      } else {
        url = 'http://host.docker.internal:3000/navigation/1';
        console.warn('No navigation items returned, falling back to', url);
      }
    } catch (e) {
      url = 'http://host.docker.internal:3000/navigation/1';
      console.warn('Failed to fetch navigation list, falling back to', url, e.message);
    }
  }
  console.log('Visiting', url);

  // Try launching without executablePath first (Playwright image usually bundles browsers)
  try {
    browser = await chromium.launch({ args: ['--no-sandbox'] });
    console.log('Launched chromium without explicit executablePath');
  } catch (err) {
    console.warn('Launch without explicit path failed:', err.message);
    const bin = findChromiumBinary();
    if (!bin) {
      console.error('No Chromium binary found in container. Candidates checked.');
      process.exit(1);
    }
    console.log('Using detected chromium binary:', bin);
    browser = await chromium.launch({ args: ['--no-sandbox'], executablePath: bin });
  }

  const page = await browser.newPage();
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  page.on('request', req => console.log('REQ>', req.method(), req.url()));
  page.on('response', res => console.log('RES>', res.status(), res.url()));

  await page.goto(url, { waitUntil: 'networkidle' });

  // Attempt to navigate into the first category on the navigation page so we can see products
  let categoryHref = null;
  try {
    categoryHref = await page.$eval('a[href^="/categories/"]', a => a.getAttribute('href'));
  } catch (e) {
    console.warn('No category link found on navigation page');
  }

  if (categoryHref) {
    const full = `http://host.docker.internal:3000${categoryHref}`;
    console.log('Navigating to first category:', full);
    await page.goto(full, { waitUntil: 'networkidle' });
  } else {
    console.log('Staying on navigation page (no categories found)');
  }

  // Wait for product grid or "No products found." (category page uses a grid for products)
  try {
    await page.waitForSelector('.grid', { timeout: 10000 });
  } catch (e) {
    console.warn('Grid not found in 10s');
  }

  const hrefs = await page.$$eval('a[href^="/products/"]', els => els.map(a => a.getAttribute('href')));
  console.log('Product link hrefs (first 20):', hrefs.slice(0,20));
  console.log('Window location:', await page.evaluate(() => location.href));
  const text = await page.textContent('main') || '';
  console.log('Main text snapshot:\n', text.substring(0,800));

  const success = hrefs && hrefs.length;
  await browser.close();
  if (!success) {
    console.error('ERROR: no product links found');
    process.exit(2);
  }
  console.log('SUCCESS: product links found');
  process.exit(0);
})();