// Captures README screenshots from a running stack (backend :8081, frontend :4201).
// Usage: node scripts/screenshots.mjs   → writes ../docs/screenshots/*.png
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const BASE = process.env.E2E_BASE_URL ?? 'http://localhost:4201';
const OUT = new URL('../../docs/screenshots/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const errors = [];

async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, ...opts });
  const page = await ctx.newPage();
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(`${page.url()} ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`${page.url()} ${e.message}`));
  return page;
}
const settle = (page) => page.waitForLoadState('networkidle').catch(() => {});
async function shot(page, name, { tall = false } = {}) {
  await settle(page);
  for (const b of await page.getByRole('button', { name: 'Dismiss' }).all()) await b.click().catch(() => {});
  const size = page.viewportSize();
  if (tall) await page.setViewportSize({ width: size.width, height: 1500 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}${name}.png` });
  if (tall) await page.setViewportSize(size);
  console.log('📸', name);
}
async function login(page, kind, from = '/login') {
  await page.goto(BASE + from);
  await page.getByTestId(`demo-${kind}`).click();
  await page.waitForURL(kind === 'admin' ? /\/admin$/ : /\/account$/);
}

// ---------- Guest storefront ----------
let page = await newPage();
await page.goto(BASE + '/');
await shot(page, '01-home');
await page.goto(BASE + '/products?category=home-office&sort=rating');
await shot(page, '02-catalog-filters');
await page.goto(BASE + '/products/nordlys-standing-desk');
await shot(page, '03-product-detail');
await page.getByRole('heading', { name: 'Price history' }).scrollIntoViewIfNeeded();
await page.mouse.wheel(0, 250);
await shot(page, '04-price-history-and-alerts');
await page.goto(BASE + '/products/aurum-wave-anc-headphones');
await page.getByText('What people love').waitFor({ timeout: 60_000 });
await page.getByRole('heading', { name: 'Ratings & reviews' }).scrollIntoViewIfNeeded();
await shot(page, '05-ai-review-insights');
await page.goto(BASE + '/search?q=' + encodeURIComponent('something to keep my coffee hot under $50'));
await page.getByText(/Understood as/).waitFor({ timeout: 30_000 });
await shot(page, '06-smart-search');
await page.goto(BASE + '/bundle');
await page.getByLabel('What do you need?').fill('Home office setup');
await page.getByLabel('Budget').fill('500');
await page.getByRole('button', { name: /Build cart/ }).click();
await page.getByRole('heading', { name: /cart/ }).first().waitFor({ timeout: 60_000 });
await page.getByRole('button', { name: /Add bundle to cart/ }).waitFor({ timeout: 60_000 });
await shot(page, '07-ai-bundle-builder');
await page.goto(BASE + '/');
await page.getByRole('button', { name: /Ask Haatly AI/ }).click();
const panel = page.getByRole('region', { name: 'AI shopping assistant' });
await panel.getByLabel('Message').fill('I need quiet noise-cancelling headphones under $200');
await panel.getByRole('button', { name: 'Send' }).click();
await panel.locator('img').first().waitFor({ timeout: 90_000 });
await shot(page, '08-ai-assistant-chat');
await page.keyboard.press('Escape');
await page.goto(BASE + '/');
await page.keyboard.press('Control+k');
await page.getByRole('textbox', { name: 'Command' }).fill('desk');
await shot(page, '09-command-palette');
await page.keyboard.press('Escape');
await page.goto(BASE + '/products?category=electronics');
const cards = page.locator('ht-product-card');
await cards.nth(0).getByRole('button', { name: 'Toggle compare' }).click();
await cards.nth(1).getByRole('button', { name: 'Toggle compare' }).click();
await cards.nth(2).getByRole('button', { name: 'Toggle compare' }).click();
await page.goto(BASE + '/compare');
await shot(page, '10-compare');
await page.goto(BASE + '/login');
await shot(page, '11-login-demo-buttons');
await page.goto(BASE + '/admin/login');
await shot(page, '12-admin-login-demo-buttons');
await page.goto(BASE + '/');
await page.evaluate(() => localStorage.setItem('ht.theme', JSON.stringify('dark')));
await page.reload();
await shot(page, '13-dark-mode');
await page.evaluate(() => localStorage.setItem('ht.theme', JSON.stringify('light')));
await page.context().close();

// ---------- Mobile ----------
page = await newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto(BASE + '/');
await shot(page, '14-mobile-home');
await page.goto(BASE + '/products/aurum-wave-anc-headphones');
await shot(page, '15-mobile-product');
await page.context().close();

// ---------- Customer ----------
page = await newPage();
await login(page, 'customer');
await shot(page, '16-account-loyalty');
await page.goto(BASE + '/products/kestrel-low-profile-mechanical-keyboard');
await page.getByRole('button', { name: 'Add to cart' }).click();
await page.goto(BASE + '/products/nordlys-felt-desk-mat');
await page.getByRole('button', { name: 'Add to cart' }).click();
await page.goto(BASE + '/cart');
await shot(page, '17-cart');
await page.goto(BASE + '/checkout');
await page.getByLabel('Coupon code').fill('WELCOME10');
await page.getByRole('button', { name: 'Apply' }).click();
await page.getByText('WELCOME10 applied').waitFor();
await shot(page, '18-checkout', { tall: true });
await page.getByRole('button', { name: 'Place order' }).click();
await page.waitForURL(/order-confirmation/, { timeout: 30_000 });
await shot(page, '19-order-confirmation');
const orderNumber = page.url().split('/').pop();
await page.goto(BASE + '/account/orders/' + orderNumber);
await shot(page, '20-live-order-tracking');
await page.goto(BASE + '/account/wishlist');
await shot(page, '21-wishlist');
await page.goto(BASE + '/account/alerts');
await shot(page, '22-price-alerts');
await page.goto(BASE + '/account/notifications');
await shot(page, '23-notifications');
// Return request on a delivered order, if one is still returnable
await page.goto(BASE + '/account/orders');
await shot(page, '24-order-history');
const customer = page;

// ---------- Admin ----------
page = await newPage();
await login(page, 'admin', '/admin/login');
await shot(page, '25-admin-dashboard', { tall: true });
await page.goto(BASE + '/admin/orders/' + orderNumber);
await shot(page, '26-admin-order-workflow');
await page.goto(BASE + '/admin/products/new');
await page.getByLabel('Name', { exact: true }).fill('Terra Trail Bamboo Bottle');
await page.getByLabel('Category').selectOption({ label: '🏕️ Sports & Outdoors' });
await page.getByLabel('Key features / keywords').fill('bamboo lid, 750 ml, keeps drinks cold for 24 hours, leak-proof');
await page.getByRole('button', { name: /Generate copy & SEO/ }).click();
await page.getByText(/Last generated by/).waitFor({ timeout: 90_000 });
await page.getByRole('button', { name: 'Dismiss' }).first().click().catch(() => {});
await page.waitForTimeout(500);
await shot(page, '27-admin-ai-copywriter', { tall: true });
await page.goto(BASE + '/admin/products');
await shot(page, '28-admin-products');
await page.goto(BASE + '/admin/inventory');
await shot(page, '29-admin-inventory');
await page.goto(BASE + '/admin/banners');
await shot(page, '30-admin-cms-banners');
await page.goto(BASE + '/admin/coupons');
await shot(page, '31-admin-coupons');
await page.goto(BASE + '/admin/users');
await shot(page, '32-admin-users');
await page.goto(BASE + '/admin/catalog');
await shot(page, '33-admin-categories-brands');

// cancel the screenshot order so stock is restored
await customer.goto(BASE + '/account/orders/' + orderNumber);
await customer.getByRole('button', { name: 'Cancel order' }).click();
await customer.getByRole('button', { name: 'Yes, cancel order' }).click();
await customer.locator('ht-status-badge').first().getByText('Cancelled').waitFor();

await browser.close();
if (errors.length) {
  console.error('Console problems:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('All screenshots captured with a clean console.');
