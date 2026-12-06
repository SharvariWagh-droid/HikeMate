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

test('landing page shows the hero, steps, featured trails and credits', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  await expect(page).toHaveTitle('HikeMate');
  await expect(page.getByRole('link', { name: 'HikeMate home' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Find your trail/);
  await expect(page.getByRole('heading', { name: 'How HikeMate works' })).toBeVisible();
  // Featured trails come from the real API.
  await expect(page.getByRole('heading', { name: 'Kedarkantha' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Kalsubai Peak' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Sandakphu' })).toBeVisible();
  await expect(page.getByText(/49 curated treks/)).toBeVisible();
  // Required credits stay in the footer as one short line.
  await expect(page.getByRole('link', { name: 'Open-Meteo' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Photo credits' })).toBeVisible();
  await page.screenshot({ path: 'test-results/home-desktop.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('sign-in page renders its form', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  // With Firebase configured we see the form; without it (CI) a clear notice instead.
  const notice = page.getByText('Sign-in is not configured');
  const google = page.getByRole('button', { name: 'Continue with Google' });
  await expect(notice.or(google)).toBeVisible();
  if (await google.isVisible()) {
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByText('Please enter a valid email address.')).toBeVisible();
    await page.getByRole('button', { name: 'Create an account' }).click();
    await expect(page.getByLabel('Your name')).toBeVisible();
  }
  await page.screenshot({ path: 'test-results/login.png' });
  expect(errors).toEqual([]);
});

test('unknown pages show a friendly 404', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { name: 'This trail does not exist' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('dark mode is remembered after a reload', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  // The class alone is not enough: the page background itself must turn dark (forest-950).
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(12, 29, 20)');
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible();
  await page.screenshot({ path: 'test-results/home-dark.png' });
  expect(errors).toEqual([]);
});

test('mobile menu opens and closes after navigating', async ({ page }) => {
  const errors = trackErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Open menu' });
  await toggle.click();
  await expect(page.locator('#mobile-menu')).toBeVisible();
  await page.screenshot({ path: 'test-results/home-mobile-menu.png' });
  await page.locator('#mobile-menu').getByRole('link', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator('#mobile-menu')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('API docs render in the browser', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('http://localhost:4000/api/docs/');
  await expect(page.getByRole('heading', { name: /HikeMate API/ })).toBeVisible();
  await expect(page.getByText('/api/v1/hikes/stats')).toBeVisible();
  expect(errors).toEqual([]);
});
