// 3D prostor konfiguratora (Three.js). Soba se gleda iz kuta, pa se vidi velik dio poda
// i spoj poda sa dva zida (holker ili lajsna). Crta se samo kad se nešto promijeni.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import type { Izgled, ProstorId } from '../../lib/konfigurator';
import { nacrtaj } from './uzorci';

type V3 = [number, number, number];

type Soba = {
  w: number; d: number; h: number;
  zid: string; strop: string; lajsna: string;
  prozori: { z: number; sirina: number }[];
  kamera: V3; cilj: V3;
  /** z položaj na lijevom zidu za pogled na spoj sa zidom */
  spoj: number;
  /** slobodno mjesto na podu [x, z] za detalj i slojeve */
  detalj: [number, number];
  namjesti: (g: THREE.Group, s: Soba) => void;
};

// ---------- pomoćnici za namještaj ----------
const mat = (boja: string, rough = 0.8, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color: boja, roughness: rough, ...extra });

function kutija(g: THREE.Object3D, [w, h, d]: V3, [x, y, z]: V3, m: THREE.Material, rotY = 0) {
  const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  k.position.set(x, y + h / 2, z);
  k.rotation.y = rotY;
  k.castShadow = k.receiveShadow = true;
  g.add(k);
  return k;
}
function valjak(g: THREE.Object3D, r1: number, r2: number, h: number, [x, y, z]: V3, m: THREE.Material, seg = 24) {
  const k = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m);
  k.position.set(x, y + h / 2, z);
  k.castShadow = k.receiveShadow = true;
  g.add(k);
  return k;
}
function grupa(g: THREE.Object3D, [x, y, z]: V3, rotY = 0) {
  const n = new THREE.Group();
  n.position.set(x, y, z);
  n.rotation.y = rotY;
  g.add(n);
  return n;
}
function biljka(g: THREE.Object3D, p: V3, vel = 1) {
  const b = grupa(g, p);
  valjak(b, 0.17 * vel, 0.13 * vel, 0.36 * vel, [0, 0, 0], mat('#D9D3C9', 0.9));
  const lis = mat('#55704E', 0.85, { flatShading: true });
  const k1 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32 * vel, 1), lis);
  k1.position.set(0, 0.72 * vel, 0);
  const k2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 * vel, 1), lis);
  k2.position.set(0.12 * vel, 1.0 * vel, 0.05 * vel);
  for (const k of [k1, k2]) { k.castShadow = true; b.add(k); }
}
function stolica(g: THREE.Object3D, p: V3, rotY: number) {
  const s = grupa(g, p, rotY);
  const crna = mat('#2E3033', 0.6);
  valjak(s, 0.28, 0.28, 0.04, [0, 0.02, 0], crna, 5);
  valjak(s, 0.025, 0.025, 0.38, [0, 0.06, 0], mat('#8C8F93', 0.3, { metalness: 0.8 }));
  kutija(s, [0.48, 0.08, 0.48], [0, 0.44, 0], crna);
  kutija(s, [0.46, 0.5, 0.06], [0, 0.55, -0.22], crna);
}
function stol(g: THREE.Object3D, p: V3, rotY: number, [w, d]: [number, number], ploca = '#F1F0EC') {
  const s = grupa(g, p, rotY);
  kutija(s, [w, 0.03, d], [0, 0.72, 0], mat(ploca, 0.6));
  const noga = mat('#5A5D61', 0.4, { metalness: 0.6 });
  for (const sx of [-1, 1]) kutija(s, [0.05, 0.72, d - 0.1], [sx * (w / 2 - 0.06), 0, 0], noga);
  return s;
}
function slika(g: THREE.Object3D, [x, y, z]: V3, [w, h]: [number, number], rotY: number, boja: string) {
  const s = grupa(g, [x, y, z], rotY);
  kutija(s, [w, h, 0.03], [0, 0, 0], mat('#2B2420', 0.6));
  kutija(s, [w - 0.08, h - 0.08, 0.01], [0, 0.04, 0.02], mat(boja, 0.9));
}

// ---------- sobe ----------
const SOBE: Record<ProstorId, Soba> = {
  boravak: {
    w: 6.4, d: 5.6, h: 2.75, zid: '#E4DED4', strop: '#F4F2EE', lajsna: '#F6F4F0',
    prozori: [{ z: -0.4, sirina: 1.8 }],
    kamera: [2.75, 1.75, 2.35], cilj: [-1.2, 0.25, -1.1], spoj: -1.5, detalj: [0.9, 0.5],
    namjesti(g, s) {
      const zid = -s.d / 2;
      const sofa = grupa(g, [-0.2, 0, zid + 0.5]);
      const tkanina = mat('#7B8378', 0.95);
      kutija(sofa, [2.3, 0.4, 0.95], [0, 0.04, 0], tkanina);
      kutija(sofa, [2.3, 0.48, 0.22], [0, 0.4, -0.36], tkanina);
      for (const sx of [-1, 1]) kutija(sofa, [0.2, 0.62, 0.95], [sx * 1.15, 0.04, 0], tkanina);
      const jastuk = mat('#8D958A', 0.95);
      for (const sx of [-0.52, 0.52]) kutija(sofa, [1.0, 0.14, 0.7], [sx, 0.44, 0.08], jastuk);
      kutija(sofa, [0.42, 0.36, 0.14], [-0.75, 0.55, -0.18], mat('#C7A27A', 0.95), 0.2);

      const stolic = grupa(g, [-0.2, 0, zid + 1.75]);
      kutija(stolic, [1.15, 0.05, 0.6], [0, 0.36, 0], mat('#4E3B2E', 0.5));
      const crno = mat('#2B2420', 0.5);
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kutija(stolic, [0.035, 0.36, 0.035], [sx * 0.52, 0, sz * 0.25], crno);
      kutija(stolic, [0.25, 0.04, 0.18], [0.2, 0.41, 0.05], mat('#B04A2F', 0.7));

      const fotelja = grupa(g, [-s.w / 2 + 0.95, 0, 0.6], Math.PI / 2 - 0.35);
      const koza = mat('#B48A60', 0.7);
      kutija(fotelja, [0.85, 0.42, 0.8], [0, 0.05, 0], koza);
      kutija(fotelja, [0.85, 0.45, 0.16], [0, 0.42, -0.32], koza);
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kutija(fotelja, [0.04, 0.05, 0.04], [sx * 0.37, 0, sz * 0.33], crno);

      const lampa = grupa(g, [1.3, 0, zid + 0.35]);
      valjak(lampa, 0.16, 0.16, 0.03, [0, 0, 0], crno);
      valjak(lampa, 0.012, 0.012, 1.45, [0, 0.03, 0], crno, 8);
      valjak(lampa, 0.17, 0.24, 0.3, [0, 1.4, 0], mat('#EFE9DF', 0.9, { emissive: '#FFE7C4', emissiveIntensity: 0.35 }));

      biljka(g, [-s.w / 2 + 0.4, 0, zid + 0.4], 1.2);
      slika(g, [-0.2, 1.25, zid + 0.02], [1.1, 0.75], 0, '#B9A58A');

      const komoda = grupa(g, [s.w / 2 - 0.3, 0, -0.3], -Math.PI / 2);
      kutija(komoda, [1.6, 0.55, 0.42], [0, 0.08, 0], mat('#E7E2DA', 0.7));
      for (const sx of [-1, 1]) kutija(komoda, [0.04, 0.08, 0.38], [sx * 0.7, 0, 0], crno);
    },
  },
  ured: {
    w: 8, d: 6.6, h: 2.9, zid: '#E3E3DF', strop: '#F6F6F4', lajsna: '#9C9E9E',
    prozori: [{ z: -1.6, sirina: 1.6 }, { z: 0.6, sirina: 1.6 }],
    kamera: [3.5, 2.0, 2.85], cilj: [-1.6, 0.2, -1.4], spoj: -0.5, detalj: [1.6, 1.8],
    namjesti(g, s) {
      for (const [x, z] of [[-1.9, -1.55], [-0.3, -1.55], [-1.9, 0.75], [-0.3, 0.75]]) {
        const st = stol(g, [x, 0, z], 0, [1.5, 0.75]);
        kutija(st, [0.6, 0.36, 0.03], [0, 0.82, -0.22], mat('#1F2124', 0.4));
        kutija(st, [0.08, 0.1, 0.12], [0, 0.75, -0.22], mat('#5A5D61', 0.4));
        stolica(g, [x, 0, z + 0.6], Math.PI);
      }
      kutija(g, [2.4, 0.75, 0.45], [0.5, 0, -s.d / 2 + 0.24], mat('#D9D6D0', 0.7));
      kutija(g, [0.45, 1.9, 0.45], [2.2, 0, -s.d / 2 + 0.24], mat('#D9D6D0', 0.7));
      biljka(g, [-s.w / 2 + 0.4, 0, -s.d / 2 + 0.4], 1.4);
      biljka(g, [1.3, 0.75, -s.d / 2 + 0.24], 0.5);
      slika(g, [-1.1, 1.35, -s.d / 2 + 0.02], [1.6, 0.8], 0, '#8FA1B1');
    },
  },
  ordinacija: {
    w: 5.6, d: 4.8, h: 2.75, zid: '#DDE5E1', strop: '#F6F7F6', lajsna: '#9C9E9E',
    prozori: [{ z: 0.5, sirina: 1.4 }],
    kamera: [2.35, 1.75, 1.95], cilj: [-1.0, 0.15, -0.95], spoj: 1.4, detalj: [0.4, 1.3],
    namjesti(g, s) {
      const krevet = grupa(g, [-s.w / 2 + 0.55, 0, -0.9]);
      const bijelo = mat('#F3F3F1', 0.5);
      kutija(krevet, [0.7, 0.08, 1.9], [0, 0.55, 0], bijelo);
      for (const sz of [-1, 1]) kutija(krevet, [0.6, 0.55, 0.08], [0, 0, sz * 0.85], mat('#C9CCCF', 0.4, { metalness: 0.5 }));
      kutija(krevet, [0.68, 0.1, 1.88], [0, 0.63, 0], mat('#8FB1C4', 0.7));
      kutija(krevet, [0.5, 0.08, 0.35], [0, 0.73, -0.7], bijelo);

      const ormar = grupa(g, [0.6, 0, -s.d / 2 + 0.31]);
      kutija(ormar, [2.0, 0.86, 0.6], [0, 0, 0], bijelo);
      kutija(ormar, [2.04, 0.04, 0.62], [0, 0.86, 0], mat('#C9CBC8', 0.4));
      kutija(ormar, [0.45, 0.04, 0.35], [-0.5, 0.88, 0.02], mat('#B7BBBE', 0.2, { metalness: 0.7 }));
      kutija(ormar, [2.0, 0.7, 0.35], [0, 1.5, -0.12], bijelo);
      for (let i = 0; i < 4; i++) kutija(ormar, [0.012, 0.6, 0.01], [-0.75 + i * 0.5, 0.12, 0.3], mat('#D5D7D5', 0.5));

      const st = stol(g, [s.w / 2 - 0.4, 0, -0.9], Math.PI / 2, [1.2, 0.65]);
      kutija(st, [0.5, 0.32, 0.03], [0, 0.8, -0.2], mat('#1F2124', 0.4));
      stolica(g, [s.w / 2 - 1.0, 0, -0.9], Math.PI / 2);
      valjak(g, 0.2, 0.2, 0.05, [0.2, 0.5, 0.2], mat('#2E3033', 0.6));
      valjak(g, 0.025, 0.025, 0.5, [0.2, 0, 0.2], mat('#8C8F93', 0.3, { metalness: 0.8 }));
      valjak(g, 0.25, 0.25, 0.03, [0.2, 0, 0.2], mat('#2E3033', 0.6), 5);
      biljka(g, [s.w / 2 - 0.4, 0, 0.4], 1);
    },
  },
  trgovina: {
    w: 8, d: 6.6, h: 3, zid: '#E6E3DD', strop: '#F7F6F3', lajsna: '#9C9E9E',
    prozori: [{ z: 0.4, sirina: 2.6 }],
    kamera: [3.5, 2.0, 2.85], cilj: [-1.6, 0.2, -1.3], spoj: -1.4, detalj: [2.2, 1.8],
    namjesti(g, s) {
      const r = (i: number) => ['#B04A2F', '#C7A27A', '#5C6E7E', '#7B8378', '#D9CDB8', '#2B2420'][i % 6];
      const bijelo = mat('#F3F2EF', 0.6);
      for (let k = 0; k < 4; k++) {
        const x = -s.w / 2 + 1.0 + k * 1.15;
        const pol = grupa(g, [x, 0, -s.d / 2 + 0.25]);
        kutija(pol, [1.1, 1.9, 0.04], [0, 0, -0.2], bijelo);
        for (let p = 0; p < 4; p++) {
          kutija(pol, [1.1, 0.03, 0.42], [0, 0.1 + p * 0.45, 0], bijelo);
          for (let b = 0; b < 4; b++) kutija(pol, [0.2, 0.2 + ((b + p + k) % 3) * 0.05, 0.25], [-0.38 + b * 0.25, 0.13 + p * 0.45, 0], mat(r(b + p * 2 + k), 0.8));
        }
      }
      const pult = grupa(g, [-s.w / 2 + 0.6, 0, 1.3], Math.PI / 2);
      kutija(pult, [2.2, 1.0, 0.6], [0, 0, 0], mat('#4E3B2E', 0.6));
      kutija(pult, [2.26, 0.04, 0.66], [0, 1.0, 0], mat('#F1F0EC', 0.4));
      const stolic = grupa(g, [0.9, 0, 0.3]);
      valjak(stolic, 0.55, 0.55, 0.04, [0, 0.72, 0], mat('#E7E2DA', 0.6));
      valjak(stolic, 0.05, 0.05, 0.72, [0, 0, 0], mat('#2B2420', 0.5));
      for (let b = 0; b < 5; b++) kutija(stolic, [0.22, 0.12, 0.3], [Math.cos(b * 1.3) * 0.28, 0.76, Math.sin(b * 1.3) * 0.28], mat(r(b), 0.8), b);
      biljka(g, [s.w / 2 - 0.5, 0, -s.d / 2 + 0.5], 1.3);
    },
  },
  garaza: {
    w: 13, d: 11, h: 3, zid: '#DAD9D5', strop: '#B9B7B2', lajsna: '#3C3E40',
    prozori: [],
    kamera: [5.6, 2.3, 4.6], cilj: [-2.4, 0.1, -2.2], spoj: 0.8, detalj: [0, 1.2],
    namjesti(g, s) {
      const siva = mat('#C9C8C4', 0.9);
      const tamna = mat('#3C3E40', 0.85);
      const zuta = mat('#E2B124', 0.7);
      for (const [x, z] of [[-2.8, -1.5], [2.4, -1.5], [-2.8, 3.2], [2.4, 3.2]]) {
        kutija(g, [0.5, s.h, 0.5], [x, 0, z], siva);
        kutija(g, [0.52, 1.0, 0.52], [x, 0, z], tamna);
        kutija(g, [0.53, 0.18, 0.53], [x, 1.0, z], zuta);
      }
      // traka na zidovima: tamni donji dio i žuta crta
      for (const [w, d, x, z] of [[s.w, 0.02, 0, -s.d / 2 + 0.01], [0.02, s.d, -s.w / 2 + 0.01, 0]] as const) {
        kutija(g, [w, 1.0, d], [x, 0, z], tamna);
        kutija(g, [w, 0.12, d], [x, 1.0, z], zuta);
      }
      // svjetla na stropu
      const svjetlo = mat('#FFFFFF', 0.5, { emissive: '#FFFFFF', emissiveIntensity: 2 });
      for (let x = -4.5; x <= 4.5; x += 3) for (let z = -3.5; z <= 3.5; z += 3.5) kutija(g, [1.3, 0.05, 0.12], [x, s.h - 0.08, z], svjetlo);
      // parkirna mjesta uz stražnji zid
      const crta = new THREE.MeshStandardMaterial({ color: '#F2F2EF', roughness: 0.4 });
      const red = -s.d / 2 + 5;
      for (let x = -5.5; x <= 5.5; x += 2.5) {
        const c = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 5), crta);
        c.rotation.x = -Math.PI / 2;
        c.position.set(x, 0.004, -s.d / 2 + 2.5);
        c.receiveShadow = true;
        g.add(c);
      }
      const poprecna = new THREE.Mesh(new THREE.PlaneGeometry(11.12, 0.12), crta);
      poprecna.rotation.x = -Math.PI / 2;
      poprecna.position.set(0, 0.004, red);
      poprecna.receiveShadow = true;
      g.add(poprecna);
    },
  },
};

// ---------- holker ----------
function holkerGeometrija(duljina: number) {
  const r = 0.06, vis = 0.1, t = 0.004;
  const s = new THREE.Shape();
  const N = 10;
  for (let i = 0; i <= N; i++) {
    const a = -Math.PI / 2 - (i / N) * (Math.PI / 2);
    const x = r + r * Math.cos(a), y = r + r * Math.sin(a);
    if (i === 0) s.moveTo(x + 0.01, y); else s.lineTo(x, y);
  }
  s.lineTo(0, vis);
  s.lineTo(-t, vis);
  for (let i = N; i >= 0; i--) {
    const a = -Math.PI / 2 - (i / N) * (Math.PI / 2);
    s.lineTo(r + (r + t) * Math.cos(a), r + (r + t) * Math.sin(a));
  }
  s.lineTo(0.01 + r, -t);
  return new THREE.ExtrudeGeometry(s, { depth: duljina, bevelEnabled: false, curveSegments: 1 });
}

// ---------- slojevi (rastavljeni pod) ----------
// [uzorak naziva, debljina u prikazu (m), boja; '' = boja obloge]
const SLOJ_IZGLED: [RegExp, number, string][] = [
  [/ljepil/i, 0.02, '#CDBE9B'], [/nivelir/i, 0.045, '#BAB6AF'], [/temeljni/i, 0.015, '#D8C9A6'],
  [/estrih/i, 0.12, '#8F8B84'], [/beton/i, 0.13, '#7A7771'], [/folij/i, 0.01, '#BFD3DA'],
  [/podlog/i, 0.025, '#5E6B5A'], [/fiksir/i, 0.012, '#E3D9B8'], [/lak/i, 0.012, '#F4F4F2'],
  [/sloj|premaz/i, 0.025, ''],
];
const izgledSloja = (naziv: string): [number, string] => {
  const n = SLOJ_IZGLED.find(([re]) => re.test(naziv));
  return n ? [n[1], n[2]] : [0.03, '#A9A59E'];
};

const glatko = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// ---------- scena ----------
export type Pogled = 'prostor' | 'spoj' | 'detalj' | 'slojevi';
export type Scena = {
  postavi: (prostor: ProstorId, izgled: Izgled, slojevi: string[]) => void;
  pogled: (p: Pogled) => void;
  usporedi: (izgledA: Izgled | null) => void;
  podjela: (udio: number) => void;
  /** Kopija trenutnog kadra (za spremanje slike). */
  snimi: () => HTMLCanvasElement;
  unisti: () => void;
};

export function pokreni(canvas: HTMLCanvasElement): Scena {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const oznake = new CSS2DRenderer();
  oznake.domElement.className = 'konf-oznake-slojeva';
  canvas.parentElement!.appendChild(oznake.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const okolina = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = okolina;
  scene.environmentIntensity = 0.35;

  const camera = new THREE.PerspectiveCamera(52, 1, 0.03, 60);
  const controls = new OrbitControls(camera, canvas);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.5;
  // Na dodir: vodoravni potez okreće pogled, okomiti skrola stranicu (OrbitControls inače postavi 'none').
  const okretanje = true;
  canvas.style.touchAction = 'pan-y';
  const bezPokreta = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hemi = new THREE.HemisphereLight('#FFFFFF', '#BFB6A8', 1.0);
  const sunce = new THREE.DirectionalLight('#FFF4E5', 2.6);
  sunce.castShadow = true;
  sunce.shadow.mapSize.set(2048, 2048);
  sunce.shadow.bias = -0.0004;
  sunce.shadow.normalBias = 0.02;
  sunce.shadow.radius = 4;
  scene.add(hemi, sunce, sunce.target);

  let soba: THREE.Group | null = null;
  let pod: THREE.Group | null = null;
  let podA: THREE.Group | null = null;
  let slojevi: THREE.Group | null = null;
  let trenutniProstor: ProstorId | null = null;
  let trenutniIzgled: Izgled | null = null;
  let naziviSlojeva: string[] = [];
  let trenutniPogled: Pogled = 'prostor';
  let udio = 0.5;
  let treba = true;

  const ocisti = (o: THREE.Object3D) => {
    o.traverse((c) => {
      const m = c as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const x of mats) {
        if (!x.userData.dijeljeno) (x as THREE.MeshStandardMaterial).map?.dispose();
        x.dispose();
      }
      if (c instanceof Reflector) c.dispose();
      // Oznake slojeva su HTML elementi; uklanjanje roditeljske grupe ih ne briše iz DOM-a.
      if (c instanceof CSS2DObject) c.element.remove();
    });
    o.removeFromParent();
  };

  // ---------- kamera ----------
  let let_: { odP: THREE.Vector3; odC: THREE.Vector3; doP: THREE.Vector3; doC: THREE.Vector3; t0: number } | null = null;

  function granice() {
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;
    controls.update();
    const az = controls.getAzimuthalAngle(), po = controls.getPolarAngle();
    const siroko = trenutniPogled === 'prostor';
    controls.minAzimuthAngle = az - (siroko ? 0.45 : 0.6);
    controls.maxAzimuthAngle = az + (siroko ? 0.3 : 0.6);
    controls.minPolarAngle = Math.max(0.05, po - 0.2);
    controls.maxPolarAngle = Math.min(po + 0.15, Math.PI / 2 - 0.03);
  }

  function polozaj(p: Pogled): [V3, V3] {
    const s = SOBE[trenutniProstor!];
    const [dx, dz] = s.detalj;
    switch (p) {
      case 'spoj': return [[-s.w / 2 + 0.95, 0.42, s.spoj + 0.8], [-s.w / 2 + 0.02, 0.07, s.spoj]];
      case 'detalj': return [[dx + 0.5, 0.7, dz + 0.5], [dx - 0.05, 0, dz - 0.05]];
      case 'slojevi': {
        // Na uskom zaslonu blok ide ulijevo da oznake desno stanu.
        const u = camera.aspect < 1.2 ? 0.55 : 0.1;
        return [[dx + 1.55 + u, 1.25, dz + 1.75 - u], [dx + u, 0.55, dz - u]];
      }
      default: return [s.kamera, s.cilj];
    }
  }

  function letiDo(p: Pogled, odmah = false) {
    trenutniPogled = p;
    const [pos, cilj] = polozaj(p);
    if (odmah || bezPokreta) {
      let_ = null;
      camera.position.set(...pos);
      controls.target.set(...cilj);
      granice();
      treba = true;
      return;
    }
    controls.enabled = false;
    let_ = { odP: camera.position.clone(), odC: controls.target.clone(), doP: new THREE.Vector3(...pos), doC: new THREE.Vector3(...cilj), t0: performance.now() };
  }

  // ---------- soba ----------
  function izgradiSobu(id: ProstorId) {
    if (soba) ocisti(soba);
    const s = SOBE[id];
    soba = new THREE.Group();
    const zid = mat(s.zid, 0.95);
    const ravnina = (w: number, h: number, m: THREE.Material, p: V3, rot: V3) => {
      const k = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      k.position.set(...p);
      k.rotation.set(...rot);
      k.receiveShadow = true;
      soba!.add(k);
    };
    ravnina(s.w, s.h, zid, [0, s.h / 2, -s.d / 2], [0, 0, 0]);
    ravnina(s.d, s.h, zid, [-s.w / 2, s.h / 2, 0], [0, Math.PI / 2, 0]);
    ravnina(s.d, s.h, zid, [s.w / 2, s.h / 2, 0], [0, -Math.PI / 2, 0]);
    ravnina(s.w, s.h, zid, [0, s.h / 2, s.d / 2], [0, Math.PI, 0]);
    ravnina(s.w, s.d, mat(s.strop, 0.95), [0, s.h, 0], [Math.PI / 2, 0, 0]);

    const okvir = mat('#F7F6F3', 0.5);
    const staklo = new THREE.MeshBasicMaterial({ color: '#F4F8FA' });
    for (const p of s.prozori) {
      const v = 1.55, dno = 0.75;
      const st = new THREE.Mesh(new THREE.PlaneGeometry(p.sirina, v), staklo);
      st.position.set(-s.w / 2 + 0.005, dno + v / 2, p.z);
      st.rotation.y = Math.PI / 2;
      soba.add(st);
      const x = -s.w / 2 + 0.03;
      kutija(soba, [0.07, 0.07, p.sirina + 0.07], [x, dno - 0.035, p.z], okvir);
      kutija(soba, [0.07, 0.07, p.sirina + 0.07], [x, dno + v - 0.035, p.z], okvir);
      for (const dz of [-p.sirina / 2, 0, p.sirina / 2]) kutija(soba, [0.07, v, 0.06], [x, dno, p.z + dz], okvir);
      kutija(soba, [0.22, 0.04, p.sirina + 0.15], [-s.w / 2 + 0.11, dno - 0.04, p.z], okvir);
    }
    s.namjesti(soba, s);
    scene.add(soba);

    const zp = s.prozori[0];
    if (zp) {
      sunce.position.set(-s.w / 2 - 3, 4.2, zp.z + 1.2);
      sunce.target.position.set(0.8, 0, zp.z - 0.4);
      sunce.intensity = 2.3;
      hemi.intensity = 0.7;
    } else {
      sunce.position.set(-2, s.h + 5, 1);
      sunce.target.position.set(0, 0, 0);
      sunce.intensity = 1.6;
      hemi.intensity = 1.35;
    }
    const sc = sunce.shadow.camera as THREE.OrthographicCamera;
    const m = Math.max(s.w, s.d) * 0.75;
    sc.left = sc.bottom = -m; sc.right = sc.top = m; sc.near = 0.5; sc.far = 30;
    sc.updateProjectionMatrix();
  }

  // ---------- pod ----------
  function napraviPod(s: Soba, iz: Izgled): THREE.Group {
    const g = new THREE.Group();
    const { canvas: c, metri } = nacrtaj(iz);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1 / metri[0], 1 / metri[1]);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const sjajno = iz.sjaj >= 0.5;
    const podMat = new THREE.MeshPhysicalMaterial({
      map: tex,
      roughness: sjajno ? 0.18 : 0.75 - iz.sjaj * 0.9,
      clearcoat: iz.sjaj,
      clearcoatRoughness: sjajno ? 0.04 : 0.35,
      envMapIntensity: 0.6 + iz.sjaj,
      transparent: sjajno,
      opacity: sjajno ? 1 - iz.sjaj * 0.24 : 1,
    });
    g.userData.mapa = tex;

    const geo = new THREE.PlaneGeometry(s.w, s.d);
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * s.w, uv.getY(i) * s.d);
    const p = new THREE.Mesh(geo, podMat);
    p.rotation.x = -Math.PI / 2;
    p.receiveShadow = true;
    g.add(p);

    if (sjajno) {
      const ref = new Reflector(new THREE.PlaneGeometry(s.w, s.d), {
        textureWidth: 1024, textureHeight: 1024, color: new THREE.Color('#9A9A9A'), clipBias: 0.003,
      });
      ref.rotation.x = -Math.PI / 2;
      ref.position.y = -0.002;
      // Kod usporedbe se crta s izrezom (scissor); odraz se mora iscrtati cijeli.
      const izvorni = ref.onBeforeRender.bind(ref);
      ref.onBeforeRender = (...a: Parameters<typeof ref.onBeforeRender>) => {
        const bio = renderer.getScissorTest();
        renderer.setScissorTest(false);
        izvorni(...a);
        renderer.setScissorTest(bio);
      };
      g.add(ref);
    }

    const zidovi: { duljina: number; pos: V3; rot: number }[] = [
      { duljina: s.w, pos: [s.w / 2, 0, -s.d / 2], rot: -Math.PI / 2 },
      { duljina: s.d, pos: [-s.w / 2, 0, -s.d / 2], rot: 0 },
      { duljina: s.d, pos: [s.w / 2, 0, s.d / 2], rot: Math.PI },
      { duljina: s.w, pos: [-s.w / 2, 0, s.d / 2], rot: Math.PI / 2 },
    ];
    if (iz.holker) {
      const hm = podMat.clone();
      hm.transparent = false;
      hm.opacity = 1;
      hm.userData.dijeljeno = true;
      for (const z of zidovi) {
        const h = new THREE.Mesh(holkerGeometrija(z.duljina), hm);
        h.position.set(...z.pos);
        h.rotation.y = z.rot;
        h.receiveShadow = true;
        g.add(h);
      }
      const profil = mat('#8E9091', 0.5);
      kutija(g, [s.w, 0.008, 0.008], [0, 0.1, -s.d / 2 + 0.004], profil);
      kutija(g, [0.008, 0.008, s.d], [-s.w / 2 + 0.004, 0.1, 0], profil);
    } else if (iz.uzorak !== 'premaz') {
      const lm = mat(iz.uzorak.startsWith('pvc') || iz.uzorak.startsWith('tepih') ? '#8E9091' : s.lajsna, 0.6);
      kutija(g, [s.w, 0.07, 0.014], [0, 0, -s.d / 2 + 0.007], lm);
      kutija(g, [0.014, 0.07, s.d], [-s.w / 2 + 0.007, 0, 0], lm);
      kutija(g, [0.014, 0.07, s.d], [s.w / 2 - 0.007, 0, 0], lm);
    }
    scene.add(g);
    return g;
  }

  // ---------- slojevi ----------
  let slojeviAnim: { od: number; do: number; t0: number } | null = null;
  let slojeviT = 0;

  function izgradiSlojeve() {
    if (slojevi) ocisti(slojevi);
    slojevi = null;
    if (!pod || !trenutniIzgled || trenutniPogled !== 'slojevi') return;
    const s = SOBE[trenutniProstor!];
    const g = new THREE.Group();
    g.position.set(s.detalj[0], 0, s.detalj[1]);
    const lista = naziviSlojeva.filter((n) => !/holker/i.test(n));
    const dijelovi = lista.map((naziv, i) => {
      const [deb, boja] = i === 0 ? [0.03, ''] : izgledSloja(naziv);
      let m: THREE.MeshStandardMaterial;
      if (i === 0 || (boja === '' && trenutniIzgled!.uzorak === 'premaz')) {
        m = new THREE.MeshStandardMaterial({ map: pod!.userData.mapa, roughness: 0.6 });
        m.userData.dijeljeno = true;
        if (i > 0) m.color.set('#C9C9C9');
      } else {
        m = mat(boja || trenutniIzgled!.ton.boje[0], 0.85, /folij|lak/i.test(naziv) ? { transparent: true, opacity: 0.6 } : {});
      }
      const k = new THREE.Mesh(new THREE.BoxGeometry(1, deb, 1), m);
      k.castShadow = true;
      g.add(k);
      const el = document.createElement('div');
      el.className = 'konf-sloj';
      el.textContent = naziv;
      const o = new CSS2DObject(el);
      o.center.set(0, 0.5);
      k.add(o);
      o.position.set(0.56, 0, 0);
      return { k, el, deb };
    });
    // od dna prema vrhu: složeni položaj i rastavljeni položaj
    let y = 0, yR = 0.3;
    const n = dijelovi.length;
    for (let i = n - 1; i >= 0; i--) {
      const d = dijelovi[i];
      d.k.userData.slozeno = y + d.deb / 2;
      d.k.userData.rastavljeno = yR + d.deb / 2;
      d.k.userData.red = n - 1 - i;
      y += d.deb;
      yR += d.deb + 0.13;
    }
    g.userData.dijelovi = dijelovi;
    slojevi = g;
    scene.add(g);
    rasporedSlojeva();
  }

  function rasporedSlojeva() {
    if (!slojevi) return;
    const t = slojeviT;
    slojevi.scale.setScalar(Math.max(0.001, glatko(Math.min(1, t * 2.5))));
    for (const d of slojevi.userData.dijelovi as { k: THREE.Mesh; el: HTMLElement }[]) {
      const u = d.k.userData;
      const e = glatko(Math.min(1, Math.max(0, t * 1.6 - 0.3 - u.red * 0.06)));
      d.k.position.y = u.slozeno + (u.rastavljeno - u.slozeno) * e;
      d.el.style.opacity = String(Math.max(0, (t - 0.75) * 4));
    }
  }

  function prikaziSlojeve(da: boolean) {
    if (da) {
      if (!slojevi) izgradiSlojeve();
      slojeviAnim = bezPokreta ? null : { od: slojeviT, do: 1, t0: performance.now() };
      if (bezPokreta) { slojeviT = 1; rasporedSlojeva(); }
    } else if (slojevi) {
      slojeviAnim = bezPokreta ? null : { od: slojeviT, do: 0, t0: performance.now() };
      if (bezPokreta) { slojeviT = 0; ocisti(slojevi); slojevi = null; }
    }
    treba = true;
  }

  // ---------- crtanje ----------
  function velicina() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    oznake.setSize(w, h);
    camera.aspect = w / h;
    camera.fov = w / h < 1.1 ? 62 : 52;
    camera.updateProjectionMatrix();
    treba = true;
  }
  const ro = new ResizeObserver(velicina);
  ro.observe(canvas);

  function nacrtajKadar() {
    if (podA && pod) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const x = Math.round(w * udio);
      renderer.setScissorTest(true);
      podA.visible = true; pod.visible = false;
      renderer.setScissor(0, 0, x, h);
      renderer.render(scene, camera);
      podA.visible = false; pod.visible = true;
      renderer.setScissor(x, 0, w - x, h);
      renderer.render(scene, camera);
      renderer.setScissorTest(false);
    } else {
      renderer.render(scene, camera);
    }
    if (slojevi) oznake.render(scene, camera);
  }

  controls.addEventListener('change', () => (treba = true));
  let rafId = 0;
  const petlja = (sada: number) => {
    rafId = requestAnimationFrame(petlja);
    if (let_) {
      const t = Math.min(1, (sada - let_.t0) / 900);
      const e = glatko(t);
      camera.position.lerpVectors(let_.odP, let_.doP, e);
      controls.target.lerpVectors(let_.odC, let_.doC, e);
      camera.lookAt(controls.target);
      treba = true;
      if (t >= 1) {
        let_ = null;
        granice();
        controls.enabled = okretanje;
      }
    } else if (controls.enabled && controls.update()) treba = true;
    if (slojeviAnim) {
      const t = Math.min(1, (sada - slojeviAnim.t0) / 1100);
      slojeviT = slojeviAnim.od + (slojeviAnim.do - slojeviAnim.od) * t;
      rasporedSlojeva();
      treba = true;
      if (t >= 1) {
        if (slojeviAnim.do === 0 && slojevi) { ocisti(slojevi); slojevi = null; }
        slojeviAnim = null;
      }
    }
    if (!treba) return;
    treba = false;
    nacrtajKadar();
  };
  rafId = requestAnimationFrame(petlja);

  return {
    postavi(prostor, izgled, nazivi) {
      trenutniIzgled = izgled;
      naziviSlojeva = nazivi;
      const novaSoba = prostor !== trenutniProstor;
      if (novaSoba) {
        trenutniProstor = prostor;
        izgradiSobu(prostor);
        if (podA) { ocisti(podA); podA = null; }
      }
      if (pod) ocisti(pod);
      pod = napraviPod(SOBE[prostor], izgled);
      if (novaSoba) {
        if (slojevi) { ocisti(slojevi); slojevi = null; slojeviT = 0; slojeviAnim = null; }
        letiDo('prostor', true);
      } else if (trenutniPogled === 'slojevi') {
        izgradiSlojeve();
      }
      velicina();
    },
    pogled(p) {
      letiDo(p);
      prikaziSlojeve(p === 'slojevi');
    },
    usporedi(izgledA) {
      if (podA) { ocisti(podA); podA = null; }
      if (izgledA && trenutniProstor) {
        podA = napraviPod(SOBE[trenutniProstor], izgledA);
        podA.visible = false;
      }
      treba = true;
    },
    snimi() {
      nacrtajKadar();
      const c = document.createElement('canvas');
      c.width = canvas.width;
      c.height = canvas.height;
      // drawImage odmah nakon crtanja čita još važeći WebGL međuspremnik
      c.getContext('2d')!.drawImage(canvas, 0, 0);
      return c;
    },
    podjela(u) {
      udio = Math.min(1, Math.max(0, u));
      treba = true;
    },
    unisti() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      for (const g of [soba, pod, podA, slojevi]) if (g) ocisti(g);
      oznake.domElement.remove();
      okolina.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
