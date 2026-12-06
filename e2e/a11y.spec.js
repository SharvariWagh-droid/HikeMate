import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Automated accessibility scan (axe-core, WCAG 2.1 A and AA rules) of every public page,
// in light and dark mode. Automated checks catch roughly a third of real problems, so
// keyboard and screen-reader checks are still done by hand (see docs).
const PAGES = [
  { name: 'home', path: '/', ready: { role: 'heading', name: 'Kalsubai Peak' } },
  { name: 'explore', path: '/explore', ready: { role: 'heading', name: 'Anjaneri' } },
  {
    name: 'trail',
    path: '/trails/lohagad',
    ready: { role: 'heading', name: 'Reviews', exact: true },
  },
  { name: 'login', path: '/login', ready: { role: 'heading', name: 'Welcome back' } },
  { name: 'credits', path: '/credits', ready: { role: 'link', name: 'Lohagad' } },
  {
    name: '404',
    path: '/no-such-page',
    ready: { role: 'heading', name: 'This trail does not exist' },
  },
];

for (const theme of ['light', 'dark']) {
  for (const { name, path, ready } of PAGES) {
    test(`${name} page has no accessibility violations (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('hikemate-theme', t), theme);
      await page.goto(path);
      await expect(
        page.getByRole(ready.role, { name: ready.name, exact: ready.exact }),
      ).toBeVisible();
      // Let entry transitions and lazy images settle before measuring colours.
      await page.waitForLoadState('networkidle');

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        // Leaflet's map tiles are third-party images inside the map widget.
        .exclude('.leaflet-container')
        .analyze();
      const summary = results.violations.map((v) => ({
        rule: v.id,
        impact: v.impact,
        targets: v.nodes.slice(0, 5).map((n) => n.target.join(' ')),
      }));
      expect(summary).toEqual([]);
    });
  }
}
