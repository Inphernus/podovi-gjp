// Uzorci slaganja daski i ploča (stranice LVT-a i laminata). Čisti SVG bez ovisnosti, pa ga Vitest može testirati.
export type UzorakId = 'daska' | 'riblja-kost' | 'chevron' | 'veliki-format';

export type Uzorak = { id: UzorakId; naziv: string; opis: string };

export const UZORCI: Record<UzorakId, Uzorak> = {
  daska: { id: 'daska', naziv: 'Klasični slog', opis: 'Daske u nizu s pomaknutim spojevima. Najmanje otpada i najbrža ugradnja.' },
  'riblja-kost': { id: 'riblja-kost', naziv: 'Riblja kost', opis: 'Daske pod pravim kutom u cik-cak nizu. Bezvremenski izgled za stanove i urede.' },
  chevron: { id: 'chevron', naziv: 'Chevron', opis: 'Krajevi daski rezani pod kutom, pa se spojevi nižu u ravne strelice.' },
  'veliki-format': { id: 'veliki-format', naziv: 'Veliki format', opis: 'Velike ploče s izgledom kamena ili betona i malo spojeva.' },
};

/** Koji se uzorci prikazuju na kojoj usluzi (slug → uzorci). */
export const UZORCI_PO_USLUZI: Record<string, UzorakId[]> = {
  'lvt-vinil': ['daska', 'riblja-kost', 'chevron', 'veliki-format'],
  laminat: ['daska', 'riblja-kost'],
};

const SIRINA = 240;
const VISINA = 180;
const DRVO = ['#B4834F', '#A8743F', '#9A6838', '#BF8F5C', '#A0703F', '#AD7B48'];
const KAMEN = ['#BDB8AF', '#B3AEA5', '#C6C1B8', '#ABA69D'];

// Deterministički „slučajni” ton po indeksu (isti SVG u svakom buildu)
const ton = (paleta: string[], i: number) => paleta[((i * 7919) % 101) % paleta.length];
const spoj = 'stroke="#4A3626" stroke-opacity="0.55" stroke-width="0.8"';
const r = (n: number) => Math.round(n * 100) / 100;

function daska(): string {
  const W = 18, L = 96, pomaci = [0, 40, 72, 24, 56, 12, 84, 32, 64, 8];
  let s = '';
  let n = 0;
  for (let red = 0; red * W < VISINA; red++) {
    for (let x = -pomaci[red % pomaci.length]; x < SIRINA; x += L) {
      s += `<rect x="${x}" y="${red * W}" width="${L}" height="${W}" fill="${ton(DRVO, n++)}" ${spoj}/>`;
    }
  }
  return s;
}

function ribljaKost(): string {
  // Stepenasti niz (vodoravna + okomita daska) ponovljen pomakom (L, −L), cijela grupa zakrenuta za 45°
  const W = 14, L = 56;
  let s = '';
  let n = 0;
  for (let k = -8; k <= 8; k++) {
    for (let m = -16; m <= 16; m++) {
      const x = m * W + k * L, y = m * W - k * L;
      s += `<rect x="${x}" y="${y}" width="${L}" height="${W}" fill="${ton(DRVO, n++)}" ${spoj}/>`;
      s += `<rect x="${x}" y="${y + W}" width="${W}" height="${L}" fill="${ton(DRVO, n++)}" ${spoj}/>`;
    }
  }
  return `<g transform="translate(${SIRINA / 2} ${VISINA / 2}) rotate(-45)">${s}</g>`;
}

function chevron(): string {
  // Stupci paralelograma pod 45°, susjedni stupci nagnuti suprotno pa spojevi tvore strelice
  const c = 40, h = 20;
  let s = '';
  let n = 0;
  for (let i = 0; i * c < SIRINA; i++) {
    const x0 = i * c, gore = i % 2 === 0;
    for (let y0 = -c - h; y0 < VISINA + h; y0 += h) {
      const t = gore
        ? [[x0, y0 + c], [x0 + c, y0], [x0 + c, y0 + h], [x0, y0 + h + c]]
        : [[x0, y0], [x0 + c, y0 + c], [x0 + c, y0 + c + h], [x0, y0 + h]];
      s += `<polygon points="${t.map(([a, b]) => `${r(a)},${r(b)}`).join(' ')}" fill="${ton(DRVO, n++)}" ${spoj}/>`;
    }
  }
  return s;
}

function velikiFormat(): string {
  const W = 120, H = 60;
  let s = '';
  let n = 0;
  for (let red = 0; red * H < VISINA; red++) {
    for (let x = red % 2 ? -W / 2 : 0; x < SIRINA; x += W) {
      s += `<rect x="${x}" y="${red * H}" width="${W}" height="${H}" fill="${ton(KAMEN, n++)}" stroke="#6E6A63" stroke-opacity="0.5" stroke-width="0.8"/>`;
    }
  }
  return s;
}

const CRTACI: Record<UzorakId, () => string> = {
  daska,
  'riblja-kost': ribljaKost,
  chevron,
  'veliki-format': velikiFormat,
};

/** SVG uzorka (240 × 180), dekorativan: naziv i opis su u tekstu pokraj. */
export function renderUzorakSvg(id: UzorakId): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIRINA} ${VISINA}" aria-hidden="true" focusable="false" data-uzorak="${id}">` +
    `<defs><clipPath id="okvir-${id}"><rect width="${SIRINA}" height="${VISINA}"/></clipPath></defs>` +
    `<g clip-path="url(#okvir-${id})">${CRTACI[id]()}</g></svg>`
  );
}
