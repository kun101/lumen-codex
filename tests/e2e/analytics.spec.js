import { test, expect } from '@playwright/test';

for (const workers of [true, false]) {
  test(`Pulse records navigation, cart and purchase once ${workers ? 'with a worker' : 'without workers'}`, async ({ page }) => {
    if (!workers) await page.addInitScript(() => { window.Worker = undefined; });
    const events = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname === '/api/collect') events.push(JSON.parse(request.postData()));
    });

    const product = '/product/amber-bloom?from=shop';
    await page.goto(product);
    await expect.poll(() => events.length).toBe(1);
    expect(page.workers().some((worker) => worker.url().endsWith('/pulse-worker.js'))).toBe(workers);
    await page.getByTestId('add-to-cart').click();
    await expect.poll(() => events.length).toBe(2);
    await page.getByTestId('cart-link').click();
    await expect.poll(() => events.length).toBe(3);
    await page.getByTestId('checkout-button').click();
    const orderId = await page.getByTestId('order-id').innerText();
    await expect.poll(() => events.length).toBe(4);
    await page.goBack();
    await expect.poll(() => events.length).toBe(5);
    expect(events.map(({ type, path }) => [type, path])).toEqual([
      ['page_view', product],
      ['add_to_cart', product],
      ['page_view', '/cart'],
      ['purchase', '/cart'],
      ['page_view', product],
    ]);
    expect(events[1].props).toMatchObject({ size: 'A4', quantity: 1 });
    expect(events[3].props.orderId).toBe(orderId);
    expect(events[0].sid).toBeTruthy();
    expect(events.every((event) => event.sid === events[0].sid)).toBe(true);
  });
}
