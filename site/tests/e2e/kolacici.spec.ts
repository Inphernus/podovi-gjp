import { test, expect } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

test('obavijest o kolačićima se prikaže pri prvom posjetu i nakon „U redu” više ne vraća', async ({ page }) => {
  await page.goto('/');
  const obavijest = page.locator('[data-kolacici]');
  await expect(obavijest).toBeVisible();
  await expect(obavijest.locator('a')).toHaveAttribute('href', '/politika-privatnosti/#kolacici');
  await obavijest.getByRole('button', { name: 'U redu' }).click();
  await expect(obavijest).toBeHidden();
  await page.goto('/usluge/');
  await expect(page.locator('[data-kolacici]')).toBeHidden();
});

test('stranica ne postavlja nijedan kolačić', async ({ page, context }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'U redu' }).click();
  expect(await context.cookies()).toEqual([]);
});
