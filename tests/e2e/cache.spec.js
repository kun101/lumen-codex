import { test, expect } from '@playwright/test';

test('only versioned assets can be cached across deploys', async ({ request }) => {
  const html = await request.get('/shop');
  const script = (await html.text()).match(/src="(\/assets\/[^"]+\.js)"/)[1];
  const asset = await request.get(script);
  expect(asset.headers()['cache-control']).toContain('immutable');
  for (const response of [html, await request.get('/api/storefront'), await request.get('/css/typography.css')]) {
    expect(response.headers()['cache-control']).toContain('no-store');
  }
});
