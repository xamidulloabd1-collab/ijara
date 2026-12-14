import { test, expect } from '@playwright/test';

test('landing page loads', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('toping');
});

test('discover page shows listings', async ({ page }) => {
  await page.goto('/discover');
  await expect(page.locator('h1')).toContainText('Discover');
  await page.waitForTimeout(1500);
  const cards = page.locator('article');
  expect(await cards.count()).toBeGreaterThan(0);
});

test('calculator works', async ({ page }) => {
  await page.goto('/calculator');
  await expect(page.locator('h1')).toContainText('Rental cost');
  await expect(page.locator('text=Total rent')).toBeVisible();
});

test('map page loads', async ({ page }) => {
  await page.goto('/map');
  await expect(page.locator('h1')).toContainText('Map');
});

test('settings page has backup buttons', async ({ page }) => {
  await page.goto('/settings');
  await expect(page.locator('text=Create backup')).toBeVisible();
});
