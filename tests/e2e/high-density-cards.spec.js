import { test, expect } from '@playwright/test';

test.use({ deviceScaleFactor: 3, viewport: { width: 480, height: 844 } });

test('shop cards use the smaller high-density source only where it fits', async ({ page }) => {
  await page.goto('/shop');
  const image = page.getByTestId('product-image').first();
  await image.scrollIntoViewIfNeeded();
  for (const [width, expected] of [[480, 672], [481, 864]]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => image.evaluate((img) => img.naturalWidth)).toBe(expected);
    expect(await image.evaluate((img) => img.naturalWidth >= img.getBoundingClientRect().width * 3)).toBe(true);
  }
});
