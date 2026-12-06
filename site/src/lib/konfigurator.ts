// Konfigurator poda: prostori, obloge, opcije i tekstovi za odabranu kombinaciju.
// Čisti modul (bez DOM-a i Three.js) da ga Vitest može testirati.

import type { ObjektValue } from './objekti';
import type { OblogaValue } from './obloge';

export type Opcija = { id: string; naziv: string; opis?: string };
export type Ton = Opcija & { boje: string[]; spoj: string };

/** Što scena treba nacrtati. */
export type Uzorak =
  | 'daska' | 'riblja' | 'chevron' | 'ploce'
  | 'pvc-tockice' | 'pvc-jednobojni'
  | 'tepih-monolitno' | 'tepih-sahovnica' | 'tepih-pomak'
  | 'premaz';

export type ProstorId = 'boravak' | 'ured' | 'ordinacija' | 'trgovina' | 'garaza';
export type OblogaId = 'lvt' | 'laminat' | 'parket' | 'pvc' | 'tepih' | 'premaz';

export type Prostor = Opcija & { id: ProstorId; objekt: ObjektValue; obloge: OblogaId[] };

export const PROSTORI: Prostor[] = [
  { id: 'boravak', naziv: 'Dnevni boravak', objekt: 'stambeni', obloge: ['lvt', 'laminat', 'parket'] },
  { id: 'ured', naziv: 'Ured', objekt: 'ured', obloge: ['lvt', 'tepih', 'pvc', 'laminat'] },
  { id: 'ordinacija', naziv: 'Ordinacija', objekt: 'zdravstvo', obloge: ['pvc', 'lvt'] },
  { id: 'trgovina', naziv: 'Trgovina', objekt: 'trgovina', obloge: ['lvt', 'pvc', 'premaz'] },
  { id: 'garaza', naziv: 'Garaža i skladište', objekt: 'industrija', obloge: ['premaz'] },
];

// ---------- tonovi ----------
const DRVO: Ton[] = [
  { id: 'svijetli', naziv: 'Svijetli hrast', boje: ['#D9BE96', '#CFB088', '#E2C9A3', '#C9A87E', '#D5B68D'], spoj: '#A8885F' },
  { id: 'prirodni', naziv: 'Prirodni hrast', boje: ['#B88A57', '#A87B4A', '#C29563', '#9E7244', '#B4844F'], spoj: '#6E4E2E' },
  { id: 'orah', naziv: 'Orah', boje: ['#6E4A33', '#5F3F2B', '#7A543A', '#664530', '#57392A'], spoj: '#32221A' },
  { id: 'sivi', naziv: 'Sivi hrast', boje: ['#A39B90', '#968E83', '#ADA59A', '#8C857B', '#9F978C'], spoj: '#6A635A' },
];
const KAMEN: Ton[] = [
  { id: 'beton', naziv: 'Svijetli beton', boje: ['#C9C6C0', '#C2BFB9', '#CFCCC6'], spoj: '#A29E97' },
  { id: 'antracit', naziv: 'Antracit', boje: ['#5A5856', '#53514F', '#605E5B'], spoj: '#3A3836' },
  { id: 'travertin', naziv: 'Travertin', boje: ['#D8CBB4', '#D1C3AA', '#DED2BC'], spoj: '#AE9F86' },
];
const PVC: Ton[] = [
  { id: 'siva', naziv: 'Siva', boje: ['#9C9E9E', '#6E7071', '#D4D5D3'], spoj: '#9C9E9E' },
  { id: 'bez', naziv: 'Bež', boje: ['#C8BDA9', '#9C907C', '#E6DECF'], spoj: '#C8BDA9' },
  { id: 'plava', naziv: 'Plavo siva', boje: ['#8FA1B1', '#66778A', '#C9D3DC'], spoj: '#8FA1B1' },
  { id: 'zelena', naziv: 'Zelena', boje: ['#9DB3A3', '#6F8A77', '#D2DDD4'], spoj: '#9DB3A3' },
];
const TEPIH: Ton[] = [
  { id: 'antracit', naziv: 'Antracit', boje: ['#4A4B4E', '#3E3F42', '#56575A'], spoj: '#333436' },
  { id: 'siva', naziv: 'Siva', boje: ['#8A8B8D', '#7D7E80', '#97989A'], spoj: '#6C6D6F' },
  { id: 'plava', naziv: 'Tamnoplava', boje: ['#4C5D73', '#435367', '#56687F'], spoj: '#38465A' },
];
const PREMAZ: Ton[] = [
  { id: 'svijetlo-siva', naziv: 'Svijetlo siva', boje: ['#B9BCBD'], spoj: '#B9BCBD' },
  { id: 'siva', naziv: 'Srednje siva', boje: ['#8E9294'], spoj: '#8E9294' },
  { id: 'bez', naziv: 'Bež', boje: ['#C9BDA4'], spoj: '#C9BDA4' },
  { id: 'zelena', naziv: 'Zelena', boje: ['#6F8B73'], spoj: '#6F8B73' },
];

// ---------- obloge i njihova pitanja ----------
export type Pitanje = { id: string; naslov: string; opcije: Opcija[]; /** pitanje se prikazuje samo kad vrijedi */ uvjet?: (izbor: Record<string, string>) => boolean };

type Obloga = Opcija & {
  id: OblogaId;
  pitanja: Pitanje[];
  tonovi: (izbor: Record<string, string>) => Ton[];
};

const POLAGANJE = (ids: string[]): Pitanje => ({
  id: 'polaganje',
  naslov: 'Način polaganja',
  opcije: [
    { id: 'daska', naziv: 'Daske' },
    { id: 'riblja', naziv: 'Riblja kost' },
    { id: 'chevron', naziv: 'Chevron' },
    { id: 'ploce', naziv: 'Ploče' },
  ].filter((o) => ids.includes(o.id)),
});

export const OBLOGE: Obloga[] = [
  {
    id: 'lvt', naziv: 'Vinil (LVT)',
    pitanja: [
      POLAGANJE(['daska', 'riblja', 'chevron', 'ploce']),
      { id: 'sirina', naslov: 'Širina daske', opcije: [{ id: 'uska', naziv: 'Uske daske, 18 cm' }, { id: 'siroka', naziv: 'Široke daske, 23 cm' }], uvjet: (i) => i.polaganje === 'daska' },
    ],
    tonovi: (i) => (i.polaganje === 'ploce' ? KAMEN : DRVO) },
  { id: 'laminat', naziv: 'Laminat', pitanja: [POLAGANJE(['daska', 'riblja'])], tonovi: () => DRVO },
  { id: 'parket', naziv: 'Gotovi parket', pitanja: [POLAGANJE(['daska', 'riblja', 'chevron'])], tonovi: () => DRVO },
  {
    id: 'pvc', naziv: 'PVC u roli',
    pitanja: [
      { id: 'dekor', naslov: 'Dekor', opcije: [{ id: 'tockice', naziv: 'S točkicama' }, { id: 'jednobojni', naziv: 'Jednobojni' }] },
      { id: 'zavrsetak', naslov: 'Završetak uz zid', opcije: [{ id: 'holker', naziv: 'S holkerom' }, { id: 'lajsna', naziv: 'Bez holkera, s lajsnom' }] },
      { id: 'vrpca', naslov: 'Vrpca za zavarivanje spojeva', opcije: [{ id: 'ista', naziv: 'U boji poda' }, { id: 'kontrastna', naziv: 'Kontrastna' }] },
    ],
    tonovi: () => PVC,
  },
  {
    id: 'tepih', naziv: 'Tepih ploče',
    pitanja: [{ id: 'raspored', naslov: 'Raspored ploča', opcije: [{ id: 'monolitno', naziv: 'Monolitno' }, { id: 'sahovnica', naziv: 'Šahovnica' }, { id: 'pomak', naziv: 'S pomakom' }] }],
    tonovi: () => TEPIH,
  },
  {
    id: 'premaz', naziv: 'Podni premaz',
    pitanja: [{
      id: 'vrsta', naslov: 'Vrsta premaza',
      opcije: [
        { id: 'epoksidni', naziv: 'Epoksidni premaz' },
        { id: 'akrilni', naziv: 'Akrilni premaz' },
        { id: 'samorazlijevajuci', naziv: 'Epoksidni samorazlijevajući sustav' },
      ],
    }, {
      id: 'obrada', naslov: 'Završna obrada',
      opcije: [
        { id: 'glatka', naziv: 'Glatka' },
        { id: 'posip', naziv: 'S protukliznim posipom' },
        { id: 'cips', naziv: 'S dekorativnim čipsom' },
      ],
    }],
    tonovi: () => PREMAZ,
  },
];

// ---------- stanje ----------
export type Stanje = { prostor: ProstorId; obloga: OblogaId; ton: string } & Record<string, string>;

/** Ispravlja stanje: nepoznate ili nedopuštene vrijednosti zamjenjuje prvom dopuštenom. */
export function uskladi(ulaz: Record<string, string | undefined>): Stanje {
  const prostor = PROSTORI.find((p) => p.id === ulaz.prostor) ?? PROSTORI[0];
  const obloga = OBLOGE.find((o) => o.id === ulaz.obloga && prostor.obloge.includes(o.id))
    ?? OBLOGE.find((o) => o.id === prostor.obloge[0])!;
  const s: Record<string, string> = { prostor: prostor.id, obloga: obloga.id };
  for (const p of obloga.pitanja) {
    if (p.uvjet && !p.uvjet(s)) continue;
    const v = ulaz[p.id];
    s[p.id] = p.opcije.some((o) => o.id === v) ? v! : p.opcije[0].id;
  }
  const tonovi = obloga.tonovi(s);
  s.ton = tonovi.some((t) => t.id === ulaz.ton) ? ulaz.ton! : tonovi[0].id;
  return s as Stanje;
}

export const prostorOd = (s: Stanje) => PROSTORI.find((p) => p.id === s.prostor)!;
export const oblogaOd = (s: Stanje) => OBLOGE.find((o) => o.id === s.obloga)!;
export const tonoviOd = (s: Stanje) => oblogaOd(s).tonovi(s);
export const tonOd = (s: Stanje) => tonoviOd(s).find((t) => t.id === s.ton)!;
/** Pitanja koja vrijede za trenutni odabir (uvjetna se preskaču). */
export const pitanjaOd = (s: Stanje) => oblogaOd(s).pitanja.filter((p) => !p.uvjet || p.uvjet(s));

// ---------- što scena crta ----------
export type Izgled = {
  uzorak: Uzorak;
  ton: Ton;
  /** 0 = mat, 1 = visoki sjaj (zrcalni odsjaj) */
  sjaj: number;
  holker: boolean;
  /** veličina elementa u metrima: [duljina, širina] */
  element: [number, number];
  /** boja vrpce na spojevima PVC role; null = u boji poda */
  vrpca?: string | null;
  posip?: boolean;
  cips?: boolean;
};

const ELEMENTI: Record<string, [number, number]> = {
  'lvt-daska': [1.22, 0.18], 'lvt-riblja': [0.63, 0.126], 'lvt-chevron': [0.6, 0.12], 'lvt-ploce': [0.9, 0.45],
  'laminat-daska': [1.38, 0.19], 'laminat-riblja': [0.6, 0.12],
  'parket-daska': [2.2, 0.19], 'parket-riblja': [0.6, 0.1], 'parket-chevron': [0.6, 0.1],
};

export function izgledOd(s: Stanje): Izgled {
  const ton = tonOd(s);
  if (s.obloga === 'pvc')
    return { uzorak: s.dekor === 'jednobojni' ? 'pvc-jednobojni' : 'pvc-tockice', ton, sjaj: 0.15, holker: s.zavrsetak === 'holker', element: [2, 2], vrpca: s.vrpca === 'kontrastna' ? '#3A3B3D' : null };
  if (s.obloga === 'tepih')
    return { uzorak: s.raspored === 'sahovnica' ? 'tepih-sahovnica' : s.raspored === 'pomak' ? 'tepih-pomak' : 'tepih-monolitno', ton, sjaj: 0, holker: false, element: [0.5, 0.5] };
  if (s.obloga === 'premaz') {
    const sjaj = s.vrsta === 'akrilni' ? 0.2 : s.vrsta === 'samorazlijevajuci' ? 1 : 0.85;
    return { uzorak: 'premaz', ton, sjaj: s.obrada === 'posip' ? Math.min(sjaj, 0.25) : sjaj, holker: false, element: [2, 2], posip: s.obrada === 'posip', cips: s.obrada === 'cips' };
  }
  if (s.obloga === 'lvt' && s.polaganje === 'daska' && s.sirina === 'siroka')
    return { uzorak: 'daska', ton, sjaj: 0.1, holker: false, element: [1.5, 0.23] };
  const pol = s.polaganje as Uzorak;
  return { uzorak: pol, ton, sjaj: s.obloga === 'lvt' ? 0.1 : s.obloga === 'laminat' ? 0.15 : 0.25, holker: false, element: ELEMENTI[`${s.obloga}-${pol}`] ?? [1.2, 0.18] };
}

// ---------- tekstovi ----------
export type Opis = {
  naslov: string;
  slojevi: [string, string][];
  koraci: string[];
  trajanje: string;
  otpad: string;
  savjeti: string[];
  oblogaForme: OblogaValue;
};

const ZAVRSNO_LAJSNA = 'Postavljamo lajsne i prijelazne profile.';

function osnovniOpis(s: Stanje): Opis {
  const ob = oblogaOd(s);
  const ton = tonOd(s);
  const odabir = pitanjaOd(s).map((p) => p.opcije.find((o) => o.id === s[p.id])!.naziv.toLowerCase());
  const naslov = [ob.naziv, ...odabir, ton.naziv.toLowerCase()].join(', ');

  const POL: Record<string, { otpad: string; dani: number; savjet: string }> = {
    daska: { otpad: 'oko 5–8 %', dani: 0, savjet: 'Klasično polaganje u redovima. Najbrže se izvodi i ima najmanje otpada.' },
    riblja: { otpad: 'oko 10–15 %', dani: 1, savjet: 'Riblja kost traži više rezanja uz zidove i precizno postavljen prvi red, zato polaganje traje dulje.' },
    chevron: { otpad: 'oko 10–15 %', dani: 1, savjet: 'Lamele za chevron tvornički su rezane pod kutom, pa je materijal nešto skuplji od običnih dasaka.' },
    ploce: { otpad: 'oko 5–10 %', dani: 0, savjet: 'Velike ploče s izgledom kamena ili betona dobro skrivaju tragove korištenja u prostorima s puno prometa.' },
  };

  switch (s.obloga) {
    case 'lvt': {
      const p = POL[s.polaganje];
      return {
        naslov, oblogaForme: 'lvt', otpad: p.otpad, trajanje: dani(3 + p.dani),
        savjeti: [p.savjet, ...(s.sirina === 'siroka' ? ['Široke daske imaju manje spojeva, pa prostor djeluje mirnije i veće.'] : [])],
        slojevi: [['LVT obloga', '2–2,5 mm, lijepljena'], ['Ljepilo', 'oko 1 mm'], ['Nivelir masa', '3–5 mm'], ['Temeljni premaz', 'veže masu za podlogu'], ['Estrih', 'postojeća podloga']],
        koraci: ['Mjerimo vlagu estriha CM metodom.', 'Brusimo i usisavamo podlogu.', 'Nanosimo temeljni premaz.', 'Niveliramo samorazlijevajućom masom i čekamo da se osuši.', 'Lijepimo LVT prema odabranom rasporedu.', ZAVRSNO_LAJSNA],
      };
    }
    case 'laminat': {
      const p = POL[s.polaganje];
      return {
        naslov, oblogaForme: 'laminat', otpad: p.otpad, trajanje: dani(2 + p.dani), savjeti: [p.savjet],
        slojevi: [['Laminat', '8–12 mm, klik spoj'], ['Podloga', 'prigušuje zvuk koraka'], ['PE folija', 'štiti od vlage iz estriha'], ['Estrih', 'postojeća podloga']],
        koraci: ['Provjeravamo ravninu i vlagu estriha.', 'Po potrebi izravnavamo veća odstupanja.', 'Postavljamo PE foliju i podlogu.', 'Polažemo laminat s dilatacijom uz zidove.', ZAVRSNO_LAJSNA],
      };
    }
    case 'parket': {
      const p = POL[s.polaganje];
      return {
        naslov, oblogaForme: 'parket', otpad: p.otpad, trajanje: dani(3 + p.dani), savjeti: [p.savjet],
        slojevi: [['Gotovi parket', '10–15 mm, završno obrađen'], ['Ljepilo', 'elastično, za parket'], ['Nivelir masa', 'po potrebi'], ['Estrih', 'postojeća podloga']],
        koraci: ['Mjerimo vlagu estriha CM metodom.', 'Brusimo podlogu i po potrebi niveliramo.', 'Nanosimo temeljni premaz.', 'Lijepimo parket prema odabranom rasporedu.', ZAVRSNO_LAJSNA],
      };
    }
    case 'pvc': {
      const holker = s.zavrsetak === 'holker';
      return {
        naslov, oblogaForme: 'pvc-rola', otpad: 'oko 5–10 %', trajanje: dani(holker ? 4 : 3),
        savjeti: holker
          ? ['Obloga se zaobljeno podiže uz zid, pa nema kuta u kojem se skuplja prljavština i pod se lako pere. Standard u zdravstvu, kuhinjama i prostorima s HACCP zahtjevima.']
          : ['Obloga završava kod zida, a spoj prekriva lajsna. Jednostavnije i brže od holkera, dovoljno za urede i prostore bez posebnih higijenskih zahtjeva.'],
        slojevi: [
          ['PVC obloga', '2 mm, u roli širine 2 m'],
          ...(holker ? [['Holker profil', 'zaobljeni prijelaz poda u zid'] as [string, string]] : []),
          ['Ljepilo za PVC', 'disperzijsko'], ['Nivelir masa', '3–5 mm'], ['Temeljni premaz', 'veže masu za podlogu'], ['Estrih', 'postojeća podloga'],
        ],
        koraci: [
          'Mjerimo vlagu estriha CM metodom.', 'Brusimo podlogu, nanosimo temeljni premaz i niveliramo.',
          ...(holker ? ['Uz zidove lijepimo holker profil.'] : []),
          'Lijepimo PVC u roli i valjamo ga da nema mjehura.',
          holker ? 'Oblogu podižemo uz zid preko profila i krojimo unutarnje i vanjske kutove.' : 'Obrezujemo oblogu uz zidove.',
          s.vrpca === 'kontrastna'
            ? 'Spojeve glodamo i zavarujemo vrućim zrakom kontrastnom PVC vrpcom, pa spojevi postaju dio dizajna.'
            : 'Spojeve glodamo i zavarujemo vrućim zrakom PVC vrpcom u boji poda, pa se spojevi gotovo ne vide.',
          holker ? 'Gornji rub holkera završavamo završnim profilom.' : ZAVRSNO_LAJSNA,
        ],
      };
    }
    case 'tepih': {
      const sah = s.raspored === 'sahovnica';
      return {
        naslov, oblogaForme: 'tepih-ploce', otpad: sah ? 'oko 3–5 %' : 'oko 5–7 %', trajanje: dani(2),
        savjeti: [
          sah
            ? 'Svaka ploča zakrenuta je za 90° u odnosu na susjednu. Spojevi se manje vide, a ploče se lakše slažu.'
            : s.raspored === 'pomak'
              ? 'Svaki red pomaknut je za pola ploče, kao zid od opeke. U dugim hodnicima spojevi se slabije primjećuju.'
              : 'Sve ploče gledaju u istom smjeru, pa pod izgleda kao tepih u roli.',
          'Oštećenu ploču zamijenimo pojedinačno, bez diranja ostatka poda.',
        ],
        slojevi: [['Tepih ploče', '50 × 50 cm'], ['Fiksir', 'drži ploče, a dopušta njihovo vađenje'], ['Nivelir masa', 'po potrebi'], ['Estrih ili dupli pod', 'postojeća podloga']],
        koraci: ['Provjeravamo ravninu i čistoću podloge.', 'Po potrebi niveliramo.', 'Nanosimo fiksir i čekamo da postane ljepljiv.', 'Polažemo ploče od sredine prostorije prema zidovima.', ZAVRSNO_LAJSNA],
      };
    }
    default: {
      const vrsta = s.vrsta;
      const garaza = s.prostor === 'garaza';
      const crte = garaza ? ['Iscrtavamo parkirna mjesta i oznake.'] : [];
      if (vrsta === 'akrilni')
        return {
          naslov, oblogaForme: 'premaz', otpad: 'nema', trajanje: dani(2),
          savjeti: ['Akrilni premaz je satenski, brzo se suši i ne žuti na suncu. Povoljniji je od epoksida, ali manje otporan na habanje i kemikalije, pa je za manje opterećene površine.'],
          slojevi: [['Akrilni završni premaz', '2 sloja, satenski'], ['Temeljni sloj', 'razrijeđeni akril'], ['Betonska podloga', 'brušena i očišćena']],
          koraci: ['Brusimo beton i usisavamo prašinu.', 'Popravljamo pukotine i oštećenja.', 'Nanosimo temeljni sloj.', 'Nanosimo dva sloja akrilnog premaza.', ...crte],
        };
      if (vrsta === 'samorazlijevajuci')
        return {
          naslov, oblogaForme: 'epoksid', otpad: 'nema', trajanje: dani(4),
          savjeti: ['Debeli sloj od 2 do 3 mm izravna sitne neravnine i daje bešavnu, visokosjajnu površinu za najveća opterećenja. Okvirno je pješački prohodan nakon jednog dana, a za vozila nakon oko tjedan dana.'],
          slojevi: [['Završni lak', 'zaštita od habanja i UV-a'], ['Epoksidni sloj', '2–3 mm, samorazlijevajući'], ['Temeljni premaz', 'epoksidni, s posipom kvarcnog pijeska'], ['Betonska podloga', 'brušena dijamantnim alatom']],
          koraci: ['Brusimo beton dijamantnim alatom.', 'Popravljamo pukotine i oštećenja.', 'Nanosimo temeljni premaz s posipom.', 'Razlijevamo epoksidni sloj nazubljenom gladilicom i odzračujemo ga valjkom.', 'Nanosimo završni lak.', ...crte],
        };
      return {
        naslov, oblogaForme: 'premaz', otpad: 'nema', trajanje: dani(3),
        savjeti: [
          'Epoksidni premaz je sjajan, lako se pere i otporan je na ulja i kemikalije. Okvirno je pješački prohodan nakon jednog dana, a za vozila nakon oko tjedan dana.',
          ...(garaza && s.obrada !== 'posip' ? ['Mokar sjajni pod može biti sklizak, zato za garaže preporučamo protuklizni posip.'] : []),
        ],
        slojevi: [['Završni epoksidni premaz', 'sjajni'], ['Prvi sloj premaza', 'epoksidni'], ['Temeljni premaz', 'epoksidni, upija se u beton'], ['Betonska podloga', 'brušena dijamantnim alatom']],
        koraci: ['Brusimo beton dijamantnim alatom i usisavamo.', 'Popravljamo pukotine i oštećenja.', 'Nanosimo temeljni premaz.', 'Nanosimo dva sloja epoksidnog premaza.', ...crte],
      };
    }
  }
}

const dani = (d: number) => `${d}–${d + 1} dana`;

export function opisOd(s: Stanje): Opis {
  const o = osnovniOpis(s);
  if (s.obloga !== 'premaz' || s.obrada === 'glatka') return o;
  const [vrh, ...ostali] = o.slojevi;
  const zadnji = o.koraci.findIndex((k) => /iscrtavamo/i.test(k));
  const umetni = (k: string[]) => (zadnji < 0 ? [...o.koraci, ...k] : [...o.koraci.slice(0, zadnji), ...k, ...o.koraci.slice(zadnji)]);
  if (s.obrada === 'posip')
    return {
      ...o,
      slojevi: [vrh, ['Protuklizni posip', 'kvarcni pijesak u svježem sloju'], ...ostali],
      koraci: umetni(['U svježi sloj posipamo kvarcni pijesak, a nakon sušenja ga zatvaramo završnim slojem.']),
      savjeti: [...o.savjeti, 'Posip daje hrapavu površinu koja ne kliže ni kad je mokra, ali se nešto teže čisti od glatke.'],
    };
  return {
    ...o,
    slojevi: [['Prozirni završni lak', 'zatvara čips'], ['Dekorativni čips', 'obojene ljuspice'], vrh, ...ostali.filter(([n]) => !/lak/i.test(n))],
    koraci: umetni(['U svježi sloj posipamo dekorativni čips.', 'Višak čipsa uklanjamo i pod zatvaramo prozirnim lakom.']),
    savjeti: [...o.savjeti, 'Čips skriva prašinu i sitna oštećenja, a pod izgleda kao kamen u boji.'],
  };
}

// ---------- kvadratura ----------
const RAZREDI: [number, string][] = [[50, 'do-50'], [150, '50-150'], [500, '150-500'], [1500, '500-1500'], [Infinity, 'preko-1500']];
/** Vrijednost odgovora „Površina” u formi za upisane m². */
export const povrsinaRazred = (m2: number) => RAZREDI.find(([g]) => m2 <= g)![1];

export type Procjena = { materijal: string; trajanje: string };

/** Okvirna količina materijala (s otpadom) i trajanje za upisanu površinu. */
export function procjena(o: Opis, m2: number): Procjena | null {
  if (!Number.isFinite(m2) || m2 < 1 || m2 > 100000) return null;
  const pc = o.otpad.match(/(\d+)(?:–(\d+))?/);
  const [a, b] = pc ? [Number(pc[1]), Number(pc[2] ?? pc[1])] : [0, 0];
  const lo = Math.ceil(m2 * (1 + a / 100)), hi = Math.ceil(m2 * (1 + b / 100));
  const materijal = lo === hi ? `${lo} m²` : `${lo}–${hi} m²`;
  const osnova = Number(o.trajanje.match(/^(\d+)/)![1]);
  const d = osnova + (m2 > 50 ? Math.ceil((m2 - 50) / 120) : 0);
  return { materijal, trajanje: dani(d) };
}

/** Poveznica na formu s prostorom, oblogom i odabirom u napomeni. */
export function ponudaZa(s: Stanje, m2?: number): string {
  const imaM2 = m2 !== undefined && procjena(opisOd(s), m2) !== null;
  const q = new URLSearchParams({
    objekt: prostorOd(s).objekt,
    obloga: opisOd(s).oblogaForme,
    napomena: `Iz konfiguratora: ${opisOd(s).naslov}.${imaM2 ? ` Površina oko ${Math.round(m2!)} m².` : ''}`,
  });
  if (imaM2) q.set('povrsina', povrsinaRazred(m2!));
  const raspored = { daska: 'daska', riblja: 'riblja-kost', chevron: 'chevron', ploce: 'veliki-format' }[s.polaganje ?? ''];
  if (raspored) q.set('raspored', raspored);
  return `/zatrazi-ponudu/?${q}`;
}

/** Druga varijanta za usporedbu: ono po čemu se ta obloga najviše razlikuje. */
export function alternativa(s: Stanje): Stanje {
  if (s.obloga === 'pvc') return uskladi({ ...s, zavrsetak: s.zavrsetak === 'holker' ? 'lajsna' : 'holker' });
  if (s.obloga === 'premaz') return uskladi({ ...s, vrsta: s.vrsta === 'akrilni' ? 'epoksidni' : 'akrilni' });
  if (s.obloga === 'tepih') return uskladi({ ...s, raspored: s.raspored === 'sahovnica' ? 'monolitno' : 'sahovnica' });
  const t = tonoviOd(s);
  const i = t.findIndex((x) => x.id === s.ton);
  return uskladi({ ...s, ton: t[(i + 1) % t.length].id });
}

/** Stranica usluge → konfigurator s tom oblogom (samo za obloge koje konfigurator prikazuje). */
const USLUGA_U_KONFIGURATOR: Partial<Record<string, string>> = {
  'lvt-vinil': 'prostor=boravak&obloga=lvt&polaganje=riblja&ton=prirodni',
  laminat: 'prostor=boravak&obloga=laminat',
  'pvc-podovi': 'prostor=ordinacija&obloga=pvc&zavrsetak=holker',
  'tepih-ploce': 'prostor=ured&obloga=tepih',
  'epoksidni-podovi': 'prostor=garaza&obloga=premaz&vrsta=epoksidni',
};
export const konfiguratorHref = (uslugaSlug: string) => {
  const q = USLUGA_U_KONFIGURATOR[uslugaSlug];
  return q ? `/konfigurator/?${q}` : null;
};
