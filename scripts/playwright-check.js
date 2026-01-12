#!/usr/bin/env node
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'], executablePath: '/ms-playwright/chromium-1129/chrome-linux/chrome' });
  const page = await browser.newPage();
  const url = process.env.URL || 'http://host.docker.internal:3000/navigation/1';
  console.log('Visiting', url);
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  page.on('request', req => console.log('REQ>', req.method(), req.url()));
  page.on('response', res => console.log('RES>', res.status(), res.url()));

  await page.goto(url, { waitUntil: 'networkidle' });
  // wait for product grid or "No products found."
  try {
    await page.waitForSelector('.grid', { timeout: 5000 });
  } catch (e) {
    console.warn('Grid not found in 5s');
  }
  const content = await page.content();
  // print a snippet
  const text = await page.textContent('main') || '';
  console.log('Main text snapshot:\n', text.substring(0, 1000));
  // also list product titles if present
  const titles = await page.$$eval('h3', els => els.map(e => e.textContent.trim()).slice(0, 20));
  console.log('Found', titles.length, 'h3 titles');
  if (titles.length) {
    console.log('Sample titles:', titles.slice(0, 5));
  }
  await browser.close();
})();