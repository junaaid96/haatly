import { expect, test } from './fixtures';

test.describe('Storefront', () => {
  test('home shows hero, CMS banners, categories and products', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Tell us the need/ })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Promotions' }).getByRole('link').first()).toBeVisible();
    await expect(page.getByText('Shop by category')).toBeVisible();
    await expect(page.locator('ht-product-card').first()).toBeVisible();
  });

  test('catalog filters, sorting and pagination work', async ({ page }) => {
    await page.goto('/products');
    await expect(page.getByRole('heading', { name: 'All products' })).toBeVisible();
    await page.getByRole('button', { name: /Home Office/ }).click();
    await expect(page).toHaveURL(/category=home-office/);
    await expect(page.getByRole('heading', { name: 'Home Office' })).toBeVisible();
    await page.getByLabel('Sort products').selectOption('price_asc');
    await expect(page).toHaveURL(/sort=price_asc/);
    const prices = await page.locator('ht-product-card ht-price span.font-display').allTextContents();
    const values = prices.map((p) => Number(p.replace(/[^0-9.]/g, '')));
    expect(values).toEqual([...values].sort((a, b) => a - b));
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page).toHaveURL(/\/products$/);
    await page.getByRole('navigation', { name: 'Pagination' }).getByRole('button', { name: '2' }).click();
    await expect(page).toHaveURL(/page=1/);
  });

  test('product page: variants, price history, reviews and add to cart as guest', async ({ page }) => {
    await page.goto('/products/nordlys-standing-desk');
    await expect(page.getByRole('heading', { level: 1, name: 'Nordlys Standing Desk' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Price history' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Ratings & reviews' })).toBeVisible();
    await page.getByRole('button', { name: /140 cm/ }).click();
    await page.getByRole('button', { name: 'Increase quantity' }).click();
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByText(/added to your cart/)).toBeVisible();
    await page.goto('/cart');
    await expect(page.getByText('Nordlys Standing Desk').first()).toBeVisible();
    await expect(page.getByText(/140 cm/)).toBeVisible();
  });

  test('compare products side by side', async ({ page }) => {
    await page.goto('/products?category=home-office');
    const cards = page.locator('ht-product-card');
    await cards.nth(0).getByRole('button', { name: 'Toggle compare' }).click();
    await cards.nth(1).getByRole('button', { name: 'Toggle compare' }).click();
    await page.goto('/compare');
    await expect(page.locator('table thead th')).toHaveCount(3);
    await expect(page.getByRole('cell', { name: 'Brand' })).toBeVisible();
    await page.getByRole('button', { name: 'Clear all' }).click();
    await expect(page.getByText('Nothing to compare yet')).toBeVisible();
  });

  test('smart (semantic) search understands budgets', async ({ page }) => {
    await page.goto('/search?q=something%20to%20keep%20my%20coffee%20hot%20under%20%2450');
    await expect(page.getByText(/Understood as/)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Under \$50/)).toBeVisible();
    await expect(page.locator('ht-product-card').first()).toBeVisible();
  });

  test('command palette opens with Ctrl+K and navigates', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Control+k');
    const palette = page.getByRole('dialog', { name: 'Command palette' });
    await expect(palette).toBeVisible();
    await page.getByRole('textbox', { name: 'Command' }).fill('compare');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/compare/);
  });

  test('dark mode toggles and persists', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Switch to dark mode' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.getByRole('button', { name: 'Switch to light mode' }).click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });
});
