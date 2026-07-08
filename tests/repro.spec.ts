import {test, expect} from '@playwright/test';

// Hard navigation: the proxy redirect is applied correctly, including
// the `basePath`. Passes even on 16.3 (only client-side navigations
// are affected).
test('hard navigation to /a redirects to /', async ({page}) => {
  await page.goto('/base/path/a');
  await expect(page).toHaveURL('/base/path');
  await expect(page.getByTestId('page')).toHaveText('slug: a');
});

// Client-side (soft) navigation: the proxy redirect is applied to the
// URL (since 16.3.0-canary.71), but the `basePath` is not added back —
// the address bar ends up at `/` instead of `/base/path`.
// This FAILS, demonstrating the regression.
test('client-side navigation to /a should redirect to /', async ({page}) => {
  await page.goto('/base/path/two');
  await page.getByRole('link', {name: 'Go to /a'}).click();
  await expect(page).toHaveURL('/base/path');
  await expect(page.getByTestId('page')).toHaveText('slug: a');
});
