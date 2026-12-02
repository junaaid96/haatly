import { demoLogin, expect, test } from './fixtures';

test.describe('Returns & refunds', () => {
  test('order delivered by admin → customer requests a return → admin refunds', async ({ page, browser }) => {
    // Customer places a cash-on-delivery order
    await demoLogin(page, 'customer');
    await page.goto('/products/loom-co-organic-cotton-tee');
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByText(/added to your cart/)).toBeVisible();
    await page.goto('/checkout');
    await page.getByText('Cash on delivery', { exact: true }).click();
    await page.getByRole('button', { name: 'Place order' }).click();
    await expect(page).toHaveURL(/order-confirmation/, { timeout: 30_000 });
    const orderNumber = page.url().split('/').pop()!;

    // Cash-on-delivery orders go straight to Processing; admin fulfils it all the way to Delivered
    const admin = await browser.newPage();
    await demoLogin(admin, 'admin', '/admin/login');
    await admin.goto(`/admin/orders/${orderNumber}`);
    for (const [status, label] of [
      ['SHIPPED', 'Shipped'],
      ['DELIVERED', 'Delivered'],
    ]) {
      await admin.getByLabel('New status').selectOption(status);
      await admin.getByRole('button', { name: 'Update & notify customer' }).click();
      await expect(admin.getByText(`Order moved to ${label}`)).toBeVisible();
    }

    // Customer requests a return (live page picks up the new status)
    await page.goto(`/account/orders/${orderNumber}`);
    await page.getByRole('button', { name: /Return items/ }).click();
    await page.getByLabel('Why are you returning it?').fill('Arrived with a scratch on the side');
    await page.getByRole('button', { name: 'Request return' }).click();
    await expect(page.locator('ht-status-badge').first()).toHaveText('Return requested');

    // Admin approves the refund; the customer sees it live
    await admin.reload();
    await expect(admin.getByText(/Arrived with a scratch/).first()).toBeVisible();
    await admin.getByLabel('New status').selectOption('REFUNDED');
    await admin.getByRole('button', { name: 'Update & notify customer' }).click();
    await expect(admin.getByText('Order moved to Refunded')).toBeVisible();
    await admin.close();

    await expect(page.locator('ht-status-badge').first()).toHaveText('Refunded', { timeout: 15_000 });
  });
});

test.describe('AI features (work with or without a model)', () => {
  test('bundle builder turns a need + budget into a cart', async ({ page }) => {
    await page.goto('/bundle');
    await page.getByLabel('What do you need?').fill('Home office setup');
    await page.getByLabel('Budget').fill('500');
    await page.getByRole('button', { name: /Build cart/ }).click();
    await expect(page.getByRole('heading', { name: /Your “Home office setup” cart/ })).toBeVisible({ timeout: 60_000 });
    const total = await page.getByText(/of your \$500 budget/).textContent();
    expect(Number(total!.match(/(\d+)%/)![1])).toBeLessThanOrEqual(100);
    await page.getByRole('button', { name: /Add bundle to cart/ }).click();
    await expect(page.getByText(/items added to your cart/)).toBeVisible();
  });

  test('assistant chat answers with product suggestions', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Ask Haatly AI/ }).click();
    const panel = page.getByRole('region', { name: 'AI shopping assistant' });
    await panel.getByLabel('Message').fill('I need a quiet wireless mouse');
    await panel.getByRole('button', { name: 'Send' }).click();
    await expect(panel.locator('img').first()).toBeVisible({ timeout: 60_000 });
  });

  test('product page shows review insights', async ({ page }) => {
    await page.goto('/products/aurum-wave-anc-headphones');
    await expect(page.getByText(/AI review summary|Review highlights/)).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText('What people love')).toBeVisible();
  });
});
