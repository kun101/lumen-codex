import { test, expect } from '@playwright/test';

test('expanding reviews shows the complete list in API order', async ({ page, request }) => {
  const response = await request.get('/api/products/amber-bloom');
  const { reviews } = await response.json();
  await page.goto('/product/amber-bloom');
  const items = page.getByTestId('review-item');
  await expect(items).toHaveCount(5);
  await page.getByTestId('show-all-reviews').click();
  await expect(items).toHaveCount(reviews.length);
  await expect(items.locator('.review-body')).toHaveText(reviews.map((review) => review.body));
  await expect(page.getByTestId('show-all-reviews')).toHaveCount(0);
});
