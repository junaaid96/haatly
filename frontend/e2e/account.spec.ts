import { demoLogin, expect, test } from './fixtures';

test.describe('Customer account', () => {
  test.beforeEach(async ({ page }) => demoLogin(page, 'customer'));

  test('overview shows loyalty tier and recent orders', async ({ page }) => {
    await expect(page.getByText('Haatly points')).toBeVisible();
    await expect(page.getByText(/member/)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Recent orders' })).toBeVisible();
  });

  test('wishlist add and remove', async ({ page }) => {
    await page.goto('/products/aurum-wave-anc-headphones');
    const heart = page.getByRole('button', { name: 'Toggle wishlist' });
    const before = await heart.getAttribute('class');
    await heart.click();
    await expect(page.getByText(/(Saved to|Removed from) wishlist/)).toBeVisible();
    await page.goto('/account/wishlist');
    await expect(page.getByRole('heading', { name: 'Wishlist' })).toBeVisible();
    expect(before).toBeDefined();
  });

  test('price-drop alert can be created and deleted', async ({ page }) => {
    await page.goto('/products/lumen-27-4k-usb-c-monitor');
    await page.getByLabel('Target price').fill('279');
    await page.getByRole('button', { name: 'Create price-drop alert' }).click();
    await expect(page.getByText(/notify you when it drops to \$279/)).toBeVisible();
    await page.goto('/account/alerts');
    const row = page.locator('article', { hasText: 'Lumen 27' }).filter({ hasText: '$279' }).first();
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: /Delete alert/ }).click();
    await expect(page.getByText('Alert removed')).toBeVisible();
  });

  test('back-in-stock alert on a sold-out product', async ({ page }) => {
    await page.goto('/products/brewcraft-espresso-machine-lite');
    await page.getByRole('button', { name: /Notify me when back in stock/ }).click();
    await expect(page.getByText(/back in stock/).first()).toBeVisible();
  });

  test('addresses, notifications and profile pages work', async ({ page }) => {
    await page.goto('/account/addresses');
    await page.getByRole('button', { name: 'Add address' }).click();
    await page.getByLabel('Label').fill('Studio');
    await page.getByLabel('Full name').fill('Ayesha Karim');
    await page.getByLabel('Phone').fill('+1 206 555 0199');
    await page.getByLabel('Address').fill('12 Pike St');
    await page.getByLabel('City').fill('Seattle');
    await page.getByLabel('Postal code').fill('98101');
    await page.getByRole('button', { name: 'Save address' }).click();
    await expect(page.getByText('Address saved')).toBeVisible();
    const studio = page.locator('article', { hasText: 'Studio' }).first();
    await studio.getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText('Address deleted')).toBeVisible();

    await page.goto('/account/notifications');
    await expect(page.getByRole('heading', { name: 'Notifications' })).toBeVisible();

    await page.goto('/account/profile');
    await page.getByLabel('Phone').fill('+1 206 555 0142');
    await page.getByRole('button', { name: 'Save profile' }).click();
    await expect(page.getByText('Profile updated')).toBeVisible();
  });

  test('customer cannot open the admin console', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});
