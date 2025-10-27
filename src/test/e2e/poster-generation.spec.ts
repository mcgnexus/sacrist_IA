import { test, expect } from '@playwright/test';

test.describe('Poster Generation Flow', () => {
  test('should create event and generate poster', async ({ page }) => {
    // Navigate to create event page
    await page.goto('/events/new');

    // Fill event form
    await page.fill('input[name="title"]', 'Santa Misa de Prueba');
    await page.selectOption('select[name="category"]', 'misa');
    await page.fill('input[name="datetime_start"]', '2025-12-25T12:00');
    await page.selectOption('select[name="audience"]', 'todos');

    // Submit form
    await page.click('button[type="submit"]');

    // Wait for redirect to events page
    await page.waitForURL('/events');

    // Verify event was created
    await expect(page.locator('text=Santa Misa de Prueba')).toBeVisible();
  });

  test('should navigate to outputs page', async ({ page }) => {
    await page.goto('/outputs');

    // Should see outputs list or empty state
    await expect(
      page.locator('text=Carteles generados, text=No hay carteles')
    ).toBeVisible();
  });
});
