import { expect, Page, test as base } from '@playwright/test';

/**
 * Every test fails if the browser logs a console error or an uncaught exception,
 * unless the test explicitly allows a pattern (e.g. an expected 402 for a declined card).
 */
export const test = base.extend<{ consoleGuard: { allow: (pattern: RegExp) => void } }>({
  consoleGuard: [
    async ({ page }, use) => {
      const allowed: RegExp[] = [];
      const problems: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() !== 'error' && msg.type() !== 'warning') return;
        const text = msg.text();
        if (!allowed.some((re) => re.test(text))) problems.push(`[${msg.type()}] ${text}`);
      });
      page.on('pageerror', (err) => problems.push(`[pageerror] ${err.message}`));
      await use({ allow: (pattern) => allowed.push(pattern) });
      expect(problems, 'browser console must be clean').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export async function demoLogin(page: Page, kind: 'customer' | 'admin', from = '/login') {
  await page.goto(from);
  await page.getByTestId(`demo-${kind}`).click();
  await page.waitForURL(kind === 'admin' ? /\/admin$/ : /\/account$/);
}

export async function clearSession(page: Page) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
}
