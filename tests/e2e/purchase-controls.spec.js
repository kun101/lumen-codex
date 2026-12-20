import { test, expect } from '@playwright/test';

test('purchase choices survive cart updates and reset for another print', async ({ page }) => {
  await page.goto('/product/amber-bloom');
  const quantity = page.getByTestId('quantity-input');
  await page.getByTestId('size-A3').click();
  await quantity.fill('2');
  await page.getByTestId('add-to-cart').click();
  await expect(page.getByTestId('cart-count')).toHaveText('2');
  await expect(page.getByTestId('size-A3')).toHaveAttribute('aria-pressed', 'true');
  await expect(quantity).toHaveValue('2');

  await page.getByTestId('related-products').getByRole('link').first().click();
  await expect(page.getByTestId('size-A4')).toHaveAttribute('aria-pressed', 'true');
  await expect(quantity).toHaveValue('1');
  await expect(page.getByTestId('cart-count')).toHaveText('2');
});
