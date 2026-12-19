import { test, expect } from '@playwright/test';

test('first keyboard activation opens chat and preserves the conversation', async ({ page }) => {
  await page.goto('/');
  const launcher = page.getByTestId('chat-launcher');
  await launcher.focus();
  await page.keyboard.press('Enter');
  const chat = page.getByRole('dialog', { name: 'Chat with Lumen Prints' });
  await expect(chat).toBeVisible();
  await expect(launcher).toBeFocused();
  await chat.getByLabel('Message').fill('Can you help?');
  await chat.getByRole('button', { name: 'Send' }).click();
  await expect(chat.getByText('Thanks! A member of our team will reply shortly.')).toBeVisible();
  await chat.getByLabel('Close chat').click();
  await expect(chat).toBeHidden();
  await launcher.click();
  await expect(chat.getByText('Can you help?')).toBeVisible();
});
