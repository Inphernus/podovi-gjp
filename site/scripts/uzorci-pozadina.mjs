// Generira pozadinske uzorke sekcija (public/uzorci/*.svg): krupni, rijetki spojevi daski u linijama.
// Svaka pločica se besprijekorno ponavlja. Pokretanje: node scripts/uzorci-pozadina.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const BOJA = '#2B2420';
const svg = (w, h, d) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${d}" fill="none" stroke="${BOJA}" stroke-width="1.25"/></svg>`;
const rect = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;

// Klasični slog: daske 6 : 1, spojevi pomaknuti za trećinu
function daska(okomito = false) {
  const L = 264, W = 44, pomaci = [0, 88, 176];
  let d = '';
  pomaci.forEach((p, red) => {
    for (const x of [-p, L - p]) d += okomito ? rect(red * W, x, W, L) : rect(x, red * W, L, W);
  });
  return okomito ? svg(W * 3, L, d) : svg(L, W * 3, d);
}

// Chevron: stupci paralelograma pod 45°, susjedni nagnuti suprotno
function chevron() {
  const c = 110, h = 40;
  let d = `M0 0V${h}M${c} 0V${h}M${2 * c} 0V${h}`;
  for (let k = -4; k <= 1; k++) {
    const y = k * h;
    d += `M0 ${y + c}L${c} ${y}M${c} ${y}L${2 * c} ${y + c}`;
  }
  return svg(2 * c, h, d);
}

// Riblja kost: stepenasti niz vodoravne i okomite daske; rešetka (W, W) i (L, −L), pravokutna pločica 8W × 8W
function ribljaKost() {
  const W = 30, L = 4 * W, T = 8 * W;
  let d = '';
  for (let k = -3; k <= 3; k++) {
    for (let m = -12; m <= 12; m++) {
      const x = m * W + k * L, y = m * W - k * L;
      if (x > T || y > T + L || x + L < 0 || y + L < 0) continue;
      d += rect(x, y, L, W) + rect(x, y + W, W, L);
    }
  }
  return svg(T, T, d);
}

// Veliki format: ploče 2 : 1 s pomakom za pola
function ploce() {
  const W = 220, H = 110;
  return svg(W, 2 * H, rect(0, 0, W, H) + rect(-W / 2, H, W, H) + rect(W / 2, H, W, H));
}

mkdirSync('public/uzorci', { recursive: true });
const uzorci = { daska: daska(), 'daska-okomito': daska(true), chevron: chevron(), 'riblja-kost': ribljaKost(), ploce: ploce() };
for (const [ime, s] of Object.entries(uzorci)) {
  writeFileSync(`public/uzorci/${ime}.svg`, s);
  console.log(ime, s.length, 'B');
}
