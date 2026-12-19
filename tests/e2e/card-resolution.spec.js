import { test, expect } from '@playwright/test';

test.use({ deviceScaleFactor: 2 });

test('shop cards retain enough intrinsic pixels at 2x', async ({ page }) => {
  await page.goto('/shop');
  const image = page.getByTestId('product-image').first();
  for (const width of [1280, 390, 560, 575]) {
    await page.setViewportSize({ width, height: 850 });
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img) =>
      img.complete && img.naturalWidth >= 2 * img.getBoundingClientRect().width
    )).toBe(true);
  }
});
