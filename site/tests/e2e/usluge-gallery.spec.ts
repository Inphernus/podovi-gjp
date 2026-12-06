import { test, expect } from '@playwright/test';

const FOKUS = ['/usluge/lvt-vinil/', '/usluge/tepih-ploce/', '/usluge/pvc-podovi/', '/usluge/epoksidni-podovi/'];
const OSTALE = [
  '/usluge/priprema-podloge/', '/usluge/linoleum/', '/usluge/gumeni-podovi/', '/usluge/pleteni-pvc/',
  '/usluge/tepih-u-roli/', '/usluge/tepih-na-gripere/', '/usluge/laminat/', '/usluge/dupli-podovi/', '/usluge/zavrsni-radovi/',
];

test.describe('bez JavaScripta', () => {
  test.use({ javaScriptEnabled: false });
  test('materijali su linkovi na 4 glavne usluge i vide se bez JS-a', async ({ page }) => {
    await page.goto('/');
    const kartice = page.locator('[data-usluge-materijali] [data-materijal]');
    await expect(kartice).toHaveCount(4);
    for (const href of FOKUS) await expect(page.locator(`[data-materijal][href="${href}"]`)).toHaveCount(1);
    await expect(kartice.first().locator('img')).toHaveAttribute('alt', /chevron/);
  });
});

test('ispod galerije je 8 kategorija s poveznicama na sve usluge', async ({ page }) => {
  await page.goto('/');
  const ostale = page.locator('[data-usluge-ostale]');
  await expect(ostale.locator('h3')).toHaveText([
    'Priprema podloge', 'Obloge u pločama', 'Obloge u roli', 'Tekstilne obloge', 'Dupli pod (kompjuterski)',
    'Lijevani podni sustavi', 'Premazi', 'Završni radovi',
  ]);
  for (const href of [...FOKUS, ...OSTALE]) await expect(ostale.locator(`a[href="${href}"]`).first()).toBeVisible();
  // stavke bez vlastite stranice su tekst, ne poveznica
  await expect(ostale.getByText('Gotovi parket', { exact: true })).toBeVisible();
  await expect(ostale.getByRole('link', { name: 'Gotovi parket' })).toHaveCount(0);
});

test('materijali preko ekrana: naslovi, slike i slaganje skrolanjem', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const kartice = page.locator('[data-materijal]');
  await expect(kartice.locator('h3')).toHaveText([
    'Podne obloge od vinila (LVT)', 'Tekstilne podne obloge (tepisi)', 'PVC podovi u roli', 'Epoksi podni sustavi',
  ]);
  for (let i = 0; i < 4; i++) await expect(kartice.nth(i).locator('img')).toHaveAttribute('alt', /.+/);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  // pri kraju sekcije prva kartica je smanjena (21st Stacking Cards), zadnja nije
  await page.locator('[data-usluge-materijali]').evaluate((el) => {
    const r = el.getBoundingClientRect();
    scrollTo({ top: scrollY + r.bottom - innerHeight - 5, behavior: 'instant' });
  });
  const mjerilo = (el: Element) => el.getBoundingClientRect().width / (el as HTMLElement).offsetWidth;
  await expect.poll(() => kartice.first().evaluate(mjerilo)).toBeLessThan(0.95);
  expect(await kartice.last().evaluate(mjerilo)).toBeGreaterThan(0.95);
});

test('mobitel: materijal ispunjava ekran i koristi uspravnu teksturu', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const k = page.locator('[data-materijal]').first();
  await k.scrollIntoViewIfNeeded();
  const h = await k.evaluate((el) => el.getBoundingClientRect().height);
  expect(h).toBeGreaterThan(812 * 0.75);
  await expect.poll(() => k.locator('img').evaluate((i: HTMLImageElement) => i.currentSrc)).toContain('uspravno');
});

test('kako radimo ima 6 koraka', async ({ page }) => {
  await page.goto('/');
  const koraci = page.locator('[data-proces] ol > li');
  await expect(koraci).toHaveCount(6);
  await expect(koraci.first()).toContainText('Uvid u gradilište');
});

test('FAQ ima 4 pitanja i jedan FAQPage JSON-LD', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-faq] details')).toHaveCount(4);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.filter((t) => t.includes('"FAQPage"'))).toHaveLength(1);
});
