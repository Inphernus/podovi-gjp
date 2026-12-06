import { it, expect } from 'vitest';
import { nadjiPlaceholdere, provjeraUkljucena } from '../../scripts/placeholderi.mjs';

it('pronalazi datoteke s TODO-kum', () => {
  expect(
    nadjiPlaceholdere([
      { path: 'index.html', text: '<a href="tel:TODO-kum">TODO-kum</a>' },
      { path: 'usluge/index.html', text: 'sve u redu' },
      { path: 'llms.txt', text: 'Telefon: TODO-kum' },
    ]),
  ).toEqual(['index.html', 'llms.txt']);
});

it('prazan popis kad nema placeholdera', () => {
  expect(nadjiPlaceholdere([{ path: 'a.html', text: 'Podovi GJP' }])).toEqual([]);
});

it('provjera radi samo na produkciji i može se privremeno isključiti', () => {
  expect(provjeraUkljucena({ CONTEXT: 'production' })).toBe(true);
  expect(provjeraUkljucena({ CONTEXT: 'deploy-preview' })).toBe(false);
  expect(provjeraUkljucena({})).toBe(false);
  expect(provjeraUkljucena({ CONTEXT: 'production', DOPUSTI_TODO_KUM: '1' })).toBe(false);
});
