import { demoLogin, expect, test } from './fixtures';

test.describe('Cart → checkout → order', () => {
  test('guest cart merges on login, checkout with coupon + card, then live tracking page', async ({ page }) => {
    // Guest adds an item
    await page.goto('/products/kestrel-silent-wireless-mouse');
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByText(/added to your cart/)).toBeVisible();

    // Checkout requires sign-in; one-click demo login returns to checkout
    await page.goto('/cart');
    await page.getByRole('button', { name: /Checkout/ }).click();
    await expect(page).toHaveURL(/\/login\?returnUrl=%2Fcheckout/);
    await page.getByTestId('demo-customer').click();
    await expect(page).toHaveURL(/\/checkout$/);

    // Guest cart was merged into the customer's cart
    await expect(page.getByRole('complementary').getByText('Kestrel Silent Wireless Mouse')).toBeVisible();

    // Delivery + coupon
    await page.getByText('Express', { exact: true }).click();
    await page.getByLabel('Coupon code').fill('welcome10');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByText('WELCOME10 applied')).toBeVisible();
    await expect(page.getByText(/Coupon WELCOME10/)).toBeVisible();

    // Pay with the simulated card (pre-filled 4242…)
    await page.getByRole('button', { name: 'Place order' }).click();
    await expect(page).toHaveURL(/\/order-confirmation\/HT-/, { timeout: 30_000 });
    await expect(page.getByRole('heading', { name: /Your order is placed/ })).toBeVisible();
    await expect(page.getByText(/Card •••• 4242/)).toBeVisible();

    await page.getByRole('link', { name: /Track order live/ }).click();
    await expect(page.getByRole('heading', { name: 'Tracking' })).toBeVisible();
    await expect(page.getByText(/Live updates on/)).toBeVisible();
    await expect(page.locator('ht-status-badge').first()).toHaveText('Paid');

    // Customer can cancel before shipping (two-step confirm), stock is restored
    await page.getByRole('button', { name: 'Cancel order' }).click();
    await page.getByRole('button', { name: 'Yes, cancel order' }).click();
    await expect(page.locator('ht-status-badge').first()).toHaveText('Cancelled');
  });

  test('declined test card shows a friendly error', async ({ page, consoleGuard }) => {
    consoleGuard.allow(/status of 402/);
    await demoLogin(page, 'customer');
    await page.goto('/products/inkwell-dot-grid-notebook');
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByText(/added to your cart/)).toBeVisible();
    await page.goto('/checkout');
    await page.getByLabel('Card number').fill('4000 0000 0000 0002');
    await page.getByRole('button', { name: 'Place order' }).click();
    await expect(page.getByText(/card was declined/)).toBeVisible();
    // Cash on delivery succeeds
    await page.getByText('Cash on delivery', { exact: true }).click();
    await page.getByRole('button', { name: 'Place order' }).click();
    await expect(page).toHaveURL(/\/order-confirmation\/HT-/, { timeout: 30_000 });
  });

  test('new customer can register and gets 100 welcome points', async ({ page }) => {
    const email = `e2e+${Date.now()}@haatly.dev`;
    await page.goto('/register');
    await page.getByLabel('Full name').fill('Test Shopper');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill('Shopper123');
    await page.getByLabel('Confirm password').fill('Shopper123');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByText('Welcome bonus')).toBeVisible();
    await expect(page.getByText('100', { exact: true })).toBeVisible();
  });
});
