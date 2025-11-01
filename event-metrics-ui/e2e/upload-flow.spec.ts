import { test, expect } from '@playwright/test';

test.describe('Upload Flow', () => {
  test('should upload CSV and navigate to batches', async ({ page }) => {
    await page.goto('/upload');

    // Check page title
    await expect(page.locator('h1')).toContainText('Upload CSV');

    // Upload file
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('test-data/sample-events.csv');

    // Click upload button
    await page.click('button:has-text("Upload CSV")');

    // Wait for success message
    await expect(page.locator('text=Upload Successful')).toBeVisible();

    // Should redirect to batches page
    await page.waitForURL('/batches', { timeout: 5000 });
  });

  test('should display validation error for invalid file', async ({ page }) => {
    await page.goto('/upload');

    // Try to upload non-CSV file
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('test-data/invalid.txt');

    // Should show error
    await expect(page.locator('text=Only CSV files are allowed')).toBeVisible();
  });
});