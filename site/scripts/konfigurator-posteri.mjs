// Snima statične slike konfiguratora (poster dok se 3D učitava + slika za naslovnu).
// Pokretanje uz upaljen dev server: node scripts/konfigurator-posteri.mjs [http://localhost:4323]
import { chromium } from '@playwright/test';

const baza = process.argv[2] ?? 'http://localhost:4323';
const SNIMKE = [
  ['boravak', 'prostor=boravak'],
  ['ured', 'prostor=ured'],
  ['ordinacija', 'prostor=ordinacija'],
  ['trgovina', 'prostor=trgovina'],
  ['garaza', 'prostor=garaza'],
  ['naslovna', 'prostor=boravak&obloga=parket&polaganje=riblja&ton=prirodni'],
];

const preglednik = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const stranica = await preglednik.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1.6 });
await stranica.addInitScript(() => localStorage.setItem('gjp-kolacici', '1'));
for (const [ime, upit] of SNIMKE) {
  await stranica.goto(`${baza}/konfigurator/?${upit}`);
  await stranica.waitForSelector('[data-poster].skriven', { timeout: 60000 });
  await stranica.addStyleTag({ content: '.konf-oznaka,.konf-pomoc,.konf-ucitavanje{display:none!important}' });
  await stranica.waitForTimeout(1200);
  const put = ime === 'naslovna' ? 'src/assets/konfigurator/naslovna.jpg' : `public/konfigurator/${ime}.jpg`;
  await stranica.locator('[data-platno]').screenshot({ path: put, type: 'jpeg', quality: 82 });
  console.log('snimljeno', ime);
}
await preglednik.close();
