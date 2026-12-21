import { test, expect } from '@playwright/test';

for (const [width, density, pixels] of [[392, 2, 576], [393, 2, 672], [390, 3, 864]]) {
  test(`product preload matches artwork at ${width}px and ${density}x`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width, height: 844 }, deviceScaleFactor: density });
    const artwork = [];
    page.on('request', (request) => {
      if (request.resourceType() === 'image' && request.url().includes('/amber-bloom-')) artwork.push(request.url());
    });
    await page.goto('/product/amber-bloom');
    const image = page.locator('.product-main-image');
    await expect.poll(() => image.evaluate((img) => img.naturalWidth)).toBe(pixels);
    expect(artwork).toEqual([await image.evaluate((img) => img.currentSrc)]);
    await page.close();
  });
}
