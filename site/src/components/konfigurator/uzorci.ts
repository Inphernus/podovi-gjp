// Crta bešavnu teksturu poda na canvas. Crta se u metrima (transformacija px/m),
// a veličina canvasa je cijeli broj perioda uzorka, pa se tekstura ponavlja bez šava.
import type { Izgled } from '../../lib/konfigurator';

export type Tekstura = { canvas: HTMLCanvasElement; metri: [number, number] };

const MAX_PX = 2048;
const CILJ_M = 2.4;

function hash(...n: number[]) {
  let h = 2166136261;
  for (const x of n) {
    h ^= x + 0x9e3779b9 + (h << 6) + (h >>> 2);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}
function rng(seed: number) {
  let s = Math.floor(seed * 2147483646) + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const mod = (a: number, n: number) => ((a % n) + n) % n;

export function nacrtaj(iz: Izgled): Tekstura {
  const [L, w] = iz.element;
  let W = CILJ_M, H = CILJ_M;
  const S2 = Math.SQRT2;
  switch (iz.uzorak) {
    case 'daska': W = Math.max(1, Math.round(CILJ_M / L)) * L * 1.5; H = Math.round(CILJ_M / w) * w; break;
    case 'riblja': W = Math.max(1, Math.round(CILJ_M / (w * S2))) * w * S2; H = Math.max(1, Math.round(CILJ_M / (L * S2))) * L * S2; break;
    case 'chevron': { const cw = L / S2, h = w * S2; W = Math.max(1, Math.round(CILJ_M / (2 * cw))) * 2 * cw; H = Math.max(1, Math.round(CILJ_M / h)) * h; break; }
    case 'ploce': W = Math.max(1, Math.round(CILJ_M / L)) * L; H = Math.max(1, Math.round(CILJ_M / (2 * w))) * 2 * w; break;
    case 'tepih-monolitno': case 'tepih-sahovnica': case 'tepih-pomak': W = H = 2; break;
    default: W = H = 2;
  }
  const P = Math.min(900, MAX_PX / Math.max(W, H));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * P);
  canvas.height = Math.round(H * P);
  const ctx = canvas.getContext('2d')!;
  const sx = canvas.width / W, sy = canvas.height / H;
  ctx.setTransform(sx, 0, 0, sy, 0, 0);
  const px = 1 / sx;
  const { boje, spoj } = iz.ton;
  const boja = (r: number) => boje[Math.floor(r * boje.length) % boje.length];

  /** Daska u lokalnim koordinatama: pravokutnik s godovima uzduž duže stranice. */
  const daska = (x: number, y: number, dw: number, dh: number, seed: number) => {
    const r = rng(seed);
    ctx.fillStyle = boja(r());
    ctx.fillRect(x, y, dw, dh);
    godovi(r, () => ctx.rect(x, y, dw, dh), dw >= dh ? [x, y, dw, dh, 0] : [x, y, dh, dw, 1]);
    ctx.strokeStyle = spoj;
    ctx.lineWidth = 1.4 * px;
    ctx.strokeRect(x, y, dw, dh);
  };

  /** Godovi: tanke valovite linije uzduž daske, unutar zadanog oblika. */
  const godovi = (r: () => number, oblik: () => void, [x, y, duz, sir, okomito]: number[]) => {
    ctx.save();
    ctx.beginPath();
    oblik();
    ctx.clip();
    const n = 5 + Math.floor(r() * 5);
    for (let i = 0; i < n; i++) {
      const o = r() * sir;
      const amp = sir * 0.06 * r();
      const fr = (2 + r() * 4) / duz;
      ctx.beginPath();
      for (let t = -0.05; t <= 1.05; t += 0.05) {
        const a = x + t * duz * (okomito ? 0 : 1) + (okomito ? o + Math.sin(t * duz * fr * 6.28) * amp : 0);
        const b = y + (okomito ? t * duz : o + Math.sin(t * duz * fr * 6.28) * amp);
        if (t <= -0.05) ctx.moveTo(okomito ? a : a, b); else ctx.lineTo(a, b);
      }
      ctx.strokeStyle = r() > 0.5 ? 'rgba(255,240,220,0.10)' : 'rgba(40,25,10,0.12)';
      ctx.lineWidth = (0.6 + r() * 1.6) * px;
      ctx.stroke();
    }
    ctx.restore();
  };

  /** Fini šum (mrlje) koji se ponavlja bez šava. */
  const sum = (broj: number, velicina: [number, number], bojeSuma: string[], seed: number) => {
    const r = rng(seed);
    for (let i = 0; i < broj; i++) {
      const x = r() * W, y = r() * H;
      const v = velicina[0] + r() * (velicina[1] - velicina[0]);
      ctx.fillStyle = bojeSuma[Math.floor(r() * bojeSuma.length)];
      const kut = r() * Math.PI;
      for (const dx of [-W, 0, W])
        for (const dy of [-H, 0, H]) {
          const X = x + dx, Y = y + dy;
          if (X < -v || X > W + v || Y < -v || Y > H + v) continue;
          ctx.beginPath();
          ctx.ellipse(X, Y, v, v * 0.6, kut, 0, Math.PI * 2);
          ctx.fill();
        }
    }
  };

  /** Zavareni spoj PVC role (rola širine 2 m = širina teksture). */
  const vrpca = () => {
    ctx.fillStyle = iz.vrpca ?? 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, 0, iz.vrpca ? 0.005 : 0.002, H);
    ctx.fillRect(W - (iz.vrpca ? 0.005 : 0.002), 0, iz.vrpca ? 0.005 : 0.002, H);
  };

  switch (iz.uzorak) {
    case 'daska': {
      const redova = Math.round(H / w);
      for (let red = 0; red < redova; red++) {
        const r = rng(hash(red, 1));
        const duljine: number[] = [];
        let zbroj = 0;
        while (zbroj < W - L * 0.4) {
          const d = Math.min(L * (0.6 + r() * 0.4), W - zbroj);
          duljine.push(d);
          zbroj += d;
        }
        duljine[duljine.length - 1] += W - zbroj;
        const pomak = r() * W;
        let x = pomak;
        duljine.forEach((d, k) => {
          for (const dx of [-W, 0]) daska(x + dx, red * w, d, w, hash(red, k, 2));
          x += d;
        });
      }
      break;
    }
    case 'riblja': {
      const a = w * S2, b = L * S2;
      const n = Math.round(W / a), m = Math.round(H / b);
      const c = Math.SQRT1_2;
      const rub = Math.ceil((2 * L) / a) + 2;
      for (let i = -rub; i < n + rub; i++)
        for (let j = -m - rub; j < rub; j++) {
          ctx.setTransform(sx * c, -sy * c, sx * c, sy * c, i * a * sx, -j * b * sy);
          const s1 = hash(mod(i, n), mod(j, m), 3), s2 = hash(mod(i, n), mod(j, m), 4);
          daska(0, 0, L, w, s1);
          daska(L, -L + w, w, L, s2);
        }
      ctx.setTransform(sx, 0, 0, sy, 0, 0);
      break;
    }
    case 'chevron': {
      const cw = L / S2, h = w * S2;
      const n = Math.round(W / (2 * cw)), m = Math.round(H / h);
      for (let k = 0; k < n; k++)
        for (let red = -Math.ceil(cw / h) - 1; red < m + 1; red++) {
          const x = k * 2 * cw, y = red * h;
          const dijelovi: [number[][], number][] = [
            [[[x, y], [x + cw, y + cw], [x + cw, y + cw + h], [x, y + h]], 1],
            [[[x + cw, y + cw], [x + 2 * cw, y], [x + 2 * cw, y + h], [x + cw, y + cw + h]], -1],
          ];
          dijelovi.forEach(([pts, smjer], d) => {
            const r = rng(hash(k, mod(red, m), d, 5));
            const put = () => { ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => ctx.lineTo(p[0], p[1])); ctx.closePath(); };
            ctx.beginPath(); put();
            ctx.fillStyle = boja(r()); ctx.fill();
            ctx.save();
            ctx.clip();
            const [x0, y0] = pts[0];
            const nl = 5 + Math.floor(r() * 5);
            for (let g = 0; g < nl; g++) {
              const o = r() * h;
              ctx.beginPath();
              ctx.moveTo(x0, y0 + o);
              ctx.lineTo(x0 + cw, y0 + o + smjer * cw);
              ctx.strokeStyle = r() > 0.5 ? 'rgba(255,240,220,0.10)' : 'rgba(40,25,10,0.12)';
              ctx.lineWidth = (0.6 + r() * 1.6) * px;
              ctx.stroke();
            }
            ctx.restore();
            ctx.beginPath(); put();
            ctx.strokeStyle = spoj; ctx.lineWidth = 1.4 * px; ctx.stroke();
          });
        }
      break;
    }
    case 'ploce': {
      const n = Math.round(W / L), m = Math.round(H / w);
      for (let red = 0; red < m; red++)
        for (let k = -1; k <= n; k++) {
          const x = k * L + (red % 2 ? L / 2 : 0);
          const r = rng(hash(mod(k + (red % 2 && k === n ? 0 : 0), n), red, 6));
          ctx.fillStyle = boja(r());
          ctx.fillRect(x, red * w, L, w);
          ctx.strokeStyle = spoj; ctx.lineWidth = 2.5 * px;
          ctx.strokeRect(x, red * w, L, w);
        }
      sum(1400, [0.002, 0.012], ['rgba(0,0,0,0.05)', 'rgba(255,255,255,0.06)'], 0.31);
      break;
    }
    case 'pvc-tockice': {
      ctx.fillStyle = boje[0]; ctx.fillRect(0, 0, W, H);
      sum(400, [0.05, 0.18], ['rgba(0,0,0,0.025)', 'rgba(255,255,255,0.03)'], 0.11);
      sum(9000, [0.0015, 0.004], [boje[1], boje[2], boje[2]], 0.12);
      vrpca();
      break;
    }
    case 'pvc-jednobojni': {
      ctx.fillStyle = boje[0]; ctx.fillRect(0, 0, W, H);
      sum(500, [0.06, 0.25], ['rgba(0,0,0,0.03)', 'rgba(255,255,255,0.035)'], 0.21);
      sum(3000, [0.001, 0.003], ['rgba(0,0,0,0.05)'], 0.22);
      vrpca();
      break;
    }
    case 'tepih-monolitno': case 'tepih-sahovnica': case 'tepih-pomak': {
      const sah = iz.uzorak === 'tepih-sahovnica';
      const n = Math.round(W / L);
      for (let i = iz.uzorak === 'tepih-pomak' ? -1 : 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const x = i * L + (iz.uzorak === 'tepih-pomak' && j % 2 ? L / 2 : 0), y = j * L;
          const r = rng(hash(i, j, 7));
          ctx.fillStyle = boje[0]; ctx.fillRect(x, y, L, L);
          const vodoravno = !sah || (i + j) % 2 === 0;
          for (let t = 0; t < L; t += 0.012) {
            ctx.fillStyle = r() > 0.35 ? spoj : boje[2];
            ctx.globalAlpha = 0.7;
            if (vodoravno) ctx.fillRect(x, y + t, L, 0.005); else ctx.fillRect(x + t, y, 0.005, L);
          }
          ctx.globalAlpha = 1;
          ctx.strokeStyle = spoj; ctx.lineWidth = 1.2 * px; ctx.strokeRect(x, y, L, L);
        }
      sum(5000, [0.001, 0.003], ['rgba(0,0,0,0.12)', 'rgba(255,255,255,0.06)'], 0.41);
      break;
    }
    default: {
      ctx.fillStyle = boje[0]; ctx.fillRect(0, 0, W, H);
      sum(350, [0.08, 0.3], ['rgba(0,0,0,0.02)', 'rgba(255,255,255,0.025)'], 0.51);
      if (iz.sjaj < 0.5) sum(6000, [0.001, 0.0025], ['rgba(0,0,0,0.06)', 'rgba(255,255,255,0.05)'], 0.52);
      if (iz.posip) sum(26000, [0.0006, 0.0014], ['rgba(0,0,0,0.16)', 'rgba(255,255,255,0.14)', 'rgba(120,110,90,0.18)'], 0.53);
      if (iz.cips) sum(5200, [0.002, 0.0045], ['#F2F0EB', '#2E2C2A', '#8D8A84', boje[0], '#B9A27E'], 0.54);
    }
  }
  return { canvas, metri: [W, H] };
}
