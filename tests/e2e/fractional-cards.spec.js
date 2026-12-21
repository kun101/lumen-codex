import { test, expect } from '@playwright/test';

for (const [density, width, expected] of [
  [2.25, 402, 400],
  [2.5, 368, 400],
  [2.5, 369, 512],
  [2.625, 438, 512],
  [2.625, 439, 672],
]) {
  test(`shop cards fit ${width}px screens at ${density}x`, async ({ browser }) => {
    const page = await browser.newPage({ deviceScaleFactor: density, viewport: { width, height: 844 } });
    await page.goto('/shop');
    const image = page.getByTestId('product-image').first();
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img) => img.naturalWidth)).toBe(expected);
    expect(await image.evaluate((img) => img.getBoundingClientRect().width * devicePixelRatio)).toBeLessThanOrEqual(expected);
    await page.close();
  });
}
