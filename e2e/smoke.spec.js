import { test, expect } from '@playwright/test';

// Collects console errors and uncaught exceptions so any page that logs one fails the test.
function trackErrors(page) {
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

test('home page renders and reaches the API', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  await expect(page).toHaveTitle(/HikeMate/);
  await expect(page.getByRole('heading', { name: 'HikeMate' })).toBeVisible();
  await expect(page.getByTestId('api-status')).toHaveText('ok');
  await page.screenshot({ path: 'test-results/phase0-home.png' });
  expect(errors).toEqual([]);
});

test('API docs render in the browser', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('http://localhost:4000/api/docs/');
  await expect(page.getByRole('heading', { name: /HikeMate API/ })).toBeVisible();
  await expect(page.getByText('/api/v1/hikes/stats')).toBeVisible();
  await page.screenshot({ path: 'test-results/phase2-api-docs.png', fullPage: false });
  expect(errors).toEqual([]);
});
