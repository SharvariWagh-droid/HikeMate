import { test, expect } from '@playwright/test';

function trackErrors(page) {
  const errors = [];
  page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

test('explore: search, filter, paginate and switch to the map', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/explore');
  await expect(page.getByRole('heading', { name: 'Explore trails' })).toBeVisible();
  await expect(page.getByText('49 trails found')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Pagination' })).toContainText('Page 1 of 6');
  await page.screenshot({ path: 'test-results/explore-list.png', fullPage: true });

  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page).toHaveURL(/page=2/);

  await page.getByRole('button', { name: 'Hard', exact: true }).click();
  await expect(page).toHaveURL(/difficulty=Hard/);
  await expect(page).not.toHaveURL(/page=2/);
  await expect(page.getByText(/^\d+ trails? found$/)).not.toHaveText('49 trails found');

  await page.getByLabel('Search trails').fill('zzzz-no-match');
  await expect(page.getByRole('heading', { name: 'No trails match these filters' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).first().click();
  await expect(page.getByText('49 trails found')).toBeVisible();

  await page.getByRole('button', { name: 'Map' }).click();
  await expect(page).toHaveURL(/view=map/);
  await expect(page.locator('.leaflet-marker-icon')).toHaveCount(49);
  // Pins are keyboard accessible: focus one and press Enter to open its popup.
  await page.locator('.leaflet-marker-icon[title="Kalsubai Peak"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: 'View trail →' })).toBeVisible();
  await page.screenshot({ path: 'test-results/explore-map.png' });
  expect(errors).toEqual([]);
});

test('trail detail: stats, map, live forecast and reviews', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/trails/kalsubai');
  await expect(page.getByRole('heading', { level: 1, name: 'Kalsubai Peak' })).toBeVisible();
  await expect(page.getByText('Distance (round trip)')).toBeVisible();
  await expect(page.getByText('1,646 m').first()).toBeVisible();
  await expect(page.getByText('Highest point in Maharashtra')).toBeVisible();
  await expect(page.locator('.leaflet-marker-icon')).toHaveCount(1);
  // Live data from Open-Meteo: a best-day banner (or "no good day") and 7 scored days.
  await expect(page.getByText(/Best day to go|No good hiking day this week/)).toBeVisible({
    timeout: 15000,
  });
  await expect(page.getByText(/^\d+% rain$/)).toHaveCount(7);
  await expect(page.getByText('Sunrise today')).toBeVisible();
  await expect(page.getByText('Live terrain elevation')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Reviews', exact: true })).toBeVisible();
  await page.screenshot({ path: 'test-results/trail-detail.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('trail detail still works when the weather service is down', async ({ page }) => {
  await page.route('**/api/v1/trails/*/weather', (route) =>
    route.fulfill({
      status: 502,
      contentType: 'application/json',
      body: JSON.stringify({ error: { code: 'WEATHER_UNAVAILABLE', message: 'down' } }),
    }),
  );
  await page.goto('/trails/lohagad');
  await expect(page.getByRole('heading', { level: 1, name: 'Lohagad' })).toBeVisible();
  await expect(page.getByText('The forecast is unavailable right now')).toBeVisible({
    timeout: 15000,
  });
  await expect(page.getByText('Vinchu Kata, the scorpion-tail ridge')).toBeVisible();
  await page.screenshot({ path: 'test-results/trail-weather-down.png' });
});

test('unknown trail shows the 404 page', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/trails/not-a-real-trail');
  await expect(page.getByRole('heading', { name: 'This trail does not exist' })).toBeVisible();
  // The API's 404 response is logged by the browser as a failed request; that is expected.
  expect(errors.filter((e) => !e.includes('404'))).toEqual([]);
});
