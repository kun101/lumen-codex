import { test, expect } from '@playwright/test';

test('a misspelled shop search can be corrected from the empty state', async ({ page }) => {
  await page.goto('/shop?q=lagoob');
  const suggestion = page.getByTestId('search-suggestion');
  await expect(suggestion).toHaveText('lagoon');
  await suggestion.click();
  await expect(page.getByTestId('search-input')).toHaveValue('lagoon');
  await expect(page.getByTestId('product-card').first()).toBeVisible();
  await expect(suggestion).toHaveCount(0);
});
