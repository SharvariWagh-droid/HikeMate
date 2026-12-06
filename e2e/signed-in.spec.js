import { test, expect } from '@playwright/test';

// The signed-in journey against a real Firebase project. It needs a throwaway
// email/password account, so it only runs when E2E_EMAIL and E2E_PASSWORD are set
// (never in CI). It cleans up after itself with "Delete my data".
const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;
const shots = process.env.E2E_SCREENSHOTS ?? 'test-results';

test.skip(!email || !password, 'Set E2E_EMAIL and E2E_PASSWORD to run the signed-in tests');
test.setTimeout(120_000);

test('log, review, save, track progress and delete my data', async ({ page }) => {
  const errors = [];
  page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
  page.on('pageerror', (err) => errors.push(err.message));

  // Protected pages send signed-out visitors to the sign-in page.
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByText('No hikes logged yet')).toBeVisible();

  // Log a hike from the trail page.
  await page.goto('/trails/lohagad');
  await page.getByRole('button', { name: 'Mark as completed' }).click();
  const logDialog = page.getByRole('dialog', { name: 'Log your hike: Lohagad' });
  await logDialog.getByRole('radio', { name: '4 stars' }).check({ force: true });
  await logDialog.getByLabel('Hours').fill('3');
  await logDialog.getByLabel('Minutes').fill('75');
  await logDialog.getByRole('button', { name: 'Save hike' }).click();
  await expect(logDialog.getByText('Use whole hours and 0–59 minutes.')).toBeVisible();
  await logDialog.getByLabel('Minutes').fill('30');
  await logDialog.getByRole('button', { name: 'Save hike' }).click();
  await expect(page.getByText('Logged Lohagad. Nice work!')).toBeVisible();
  await expect(page.getByText('You have completed this trail once.')).toBeVisible();

  // Wishlist toggle.
  await page.getByRole('button', { name: 'Save for later' }).click();
  await expect(page.getByRole('button', { name: 'Saved' })).toHaveAttribute('aria-pressed', 'true');

  // One review per trail.
  await page.getByRole('radio', { name: '5 stars' }).check({ force: true });
  await page.getByLabel('Your review (optional)').fill('Easy climb, great monsoon views.');
  await page.getByRole('button', { name: 'Post review' }).click();
  await expect(page.getByText('You reviewed this trail.', { exact: false })).toBeVisible();
  await expect(page.getByText('Easy climb, great monsoon views.')).toBeVisible();

  // Dashboard numbers come from the hike above.
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Hi Trail, here is your progress' }),
  ).toBeVisible();
  await expect(page.getByText('1 different trail')).toBeVisible();
  // The chart library loads lazily; the dev server can take a while to serve it.
  await expect(page.getByRole('img', { name: /hikes per month/i })).toBeVisible({
    timeout: 20_000,
  });
  await expect(page.getByText('First Steps (earned)')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Lohagad' }).first()).toBeVisible();
  await page.screenshot({ path: `${shots}/dashboard-light.png`, fullPage: true });

  // Yearly goal (stored in this browser).
  await page.getByRole('button', { name: 'Change yearly goal' }).click();
  await page.getByLabel('Hikes this year').fill('5');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('of 5 hikes')).toBeVisible();

  // Edit the hike and clear its rating.
  await page.getByRole('button', { name: /^Edit hike on/ }).click();
  const editDialog = page.getByRole('dialog', { name: 'Edit hike' });
  await expect(editDialog.getByLabel('Hours')).toHaveValue('3');
  await editDialog.getByRole('button', { name: 'Clear rating' }).click();
  await editDialog.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Hike updated')).toBeVisible();

  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await page.screenshot({ path: `${shots}/dashboard-dark.png`, fullPage: true });
  await page.getByRole('button', { name: 'Switch to light mode' }).click();

  // Wishlist page.
  await page.goto('/wishlist');
  await expect(page.getByText('1 trail saved for later.', { exact: false })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Lohagad' })).toBeVisible();

  // Profile: rename, then delete everything.
  await page.goto('/profile');
  const newName = `Trail Tester ${Date.now() % 10_000}`;
  await page.getByLabel('Display name').fill(newName);
  await page.getByRole('button', { name: 'Save name' }).click();
  await expect(page.getByText('Name updated')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(newName);
  await expect(page.getByText('Saved trails')).toBeVisible();
  await page.screenshot({ path: `${shots}/profile.png`, fullPage: true });

  await page.getByRole('button', { name: 'Delete my data' }).click();
  await page.getByRole('button', { name: 'Yes, delete everything' }).click();
  await expect(page.getByText('All your HikeMate data was deleted.')).toBeVisible();

  await page.goto('/dashboard');
  await expect(page.getByText('No hikes logged yet')).toBeVisible();
  await page.goto('/wishlist');
  await expect(page.getByText('Your wishlist is empty')).toBeVisible();

  expect(errors).toEqual([]);
});
