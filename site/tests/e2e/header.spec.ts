import { test, expect } from '@playwright/test';

// Header po uzoru na Framer „Nova Glow Navigation” (zahtjev klijenta 6. 12. 2026.)
test('mobilni izbornik označava trenutnu stranicu', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/reference/');
  await page.getByRole('button', { name: 'Otvori izbornik' }).click();
  const meni = page.getByRole('navigation', { name: 'Mobilna navigacija' });
  await expect(meni.locator('a[aria-current="page"]')).toHaveText('Reference');
});

test.describe('desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('plutajuća pilula: logo, 5 poveznica u sredini, CTA desno', async ({ page }) => {
    await page.goto('/');
    const header = page.locator('header[data-glava]');
    const pilula = header.locator('.pilula');
    expect((await pilula.boundingBox())!.width).toBeLessThanOrEqual(1120);
    const nav = header.getByRole('navigation', { name: 'Glavna navigacija' });
    await expect(nav.getByRole('link')).toHaveCount(5);
    const p = (await pilula.boundingBox())!;
    const n = (await nav.boundingBox())!;
    expect(Math.abs(n.x + n.width / 2 - (p.x + p.width / 2))).toBeLessThan(2);
    const cta = header.locator('a.header-cta[href="/zatrazi-ponudu/"]');
    await expect(cta).toBeVisible();
    await expect(cta.locator('svg')).toHaveCount(1);
    await expect(header.getByRole('button', { name: 'Otvori izbornik' })).toBeHidden();
  });

  test('poveznica trenutne stranice je istaknuta, bez dupliciranog teksta', async ({ page }) => {
    await page.goto('/usluge/');
    await expect(page.locator('header nav[aria-label="Glavna navigacija"] a[aria-current="page"]')).toHaveText('Usluge');
  });

  test('header nema animacija (bez svjetla koje kruži, odsjaja ni tinjanja)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('header .kruzi, header .odsjaj')).toHaveCount(0);
    const animirani = await page.locator('header[data-glava]').evaluate((h) =>
      [h, ...h.querySelectorAll('*')].filter((e) => getComputedStyle(e).animationName !== 'none').map((e) => e.className),
    );
    expect(animirani).toEqual([]);
  });

  test('header ostaje vidljiv pri skrolanju i suzi se po širini, centriran', async ({ page }) => {
    await page.goto('/');
    const header = page.locator('header[data-glava]');
    const okvir = header.locator('.okvir');
    const prije = (await okvir.boundingBox())!;
    await page.mouse.wheel(0, 1200);
    await expect(header).toHaveAttribute('data-skrolano', '');
    await expect(okvir).toHaveCSS('max-width', '840px');
    await page.waitForTimeout(700);
    const poslije = (await okvir.boundingBox())!;
    expect(poslije.y).toBeGreaterThanOrEqual(0);
    expect(poslije.y).toBeLessThan(40);
    expect(poslije.width).toBeLessThan(prije.width);
    const vp = page.viewportSize()!;
    expect(Math.abs(poslije.x + poslije.width / 2 - vp.width / 2)).toBeLessThan(2);
    await page.mouse.wheel(0, -1200);
    await expect(header).not.toHaveAttribute('data-skrolano', '');
  });
});

test('mobilno: CTA skriven, gumb izbornika vidljiv', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const header = page.locator('header[data-glava]');
  await expect(header.locator('a.header-cta')).toBeHidden();
  await expect(header.getByRole('button', { name: 'Otvori izbornik' })).toBeVisible();
});
