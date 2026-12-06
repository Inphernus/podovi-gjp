import { test, expect } from '@playwright/test';

// Hero: 21st.dev Image Comparison, ljepilo (lijevo) ↔ gotov pod (desno)
test('klizač se pomiče tipkovnicom i ima opisane slike', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  const klizac = page.locator('.hero .hero-klizac [role="slider"]');
  await expect(klizac).toHaveAttribute('aria-valuenow', '50');
  await klizac.focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
  await expect(klizac).toHaveAttribute('aria-valuenow', '75');
  await page.keyboard.press('Home');
  await expect(klizac).toHaveAttribute('aria-valuenow', '0');
  await expect(page.locator('.hero img[alt^="Ljepilo"]')).toHaveCount(1);
  await expect(page.locator('.hero img[alt^="Gotov"]')).toHaveCount(1);
});

test('povlačenje mišem pomiče ručku', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  const okvir = page.locator('.hero .hero-klizac');
  const b = (await okvir.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width * 0.2, b.y + b.height / 2, { steps: 5 });
  await page.mouse.up();
  const v = Number(await page.locator('.hero [role="slider"]').getAttribute('aria-valuenow'));
  expect(v).toBeLessThan(30);
  // slika se stvarno reže na novom mjestu (MotionValue → style)
  await expect.poll(() => page.locator('.hero img[alt^="Gotov"]').evaluate((i) => (i as HTMLElement).style.clipPath)).not.toContain('50%');
});

test.describe('bez JavaScripta', () => {
  test.use({ javaScriptEnabled: false });
  test('obje slike su vidljive (podijeljene na pola)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hero img[alt^="Ljepilo"]')).toBeVisible();
    await expect(page.locator('.hero img[alt^="Gotov"]')).toBeVisible();
  });
});
