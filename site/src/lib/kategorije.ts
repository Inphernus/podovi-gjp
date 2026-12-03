// Kategorije usluga i njihove stavke (klijent, 3. 12. 2026.). Dijele ih naslovna (popis ispod galerije)
// i stranica /usluge/. Stavka sa slugom vodi na svoju stranicu usluge; stavka bez sluga zasad nema stranicu.
export const GRUPE = ['priprema', 'ploce', 'rola', 'tekstilne', 'dupli', 'lijevani', 'premazi', 'zavrsni'] as const;
export type Grupa = (typeof GRUPE)[number];

export type Stavka = { naziv: string; slug?: string };
export type Kategorija = { id: Grupa; naziv: string; stavke: Stavka[] };

export const KATEGORIJE: Kategorija[] = [
  { id: 'priprema', naziv: 'Priprema podloge', stavke: [{ naziv: 'Brušenje, sanacija i niveliranje', slug: 'priprema-podloge' }] },
  {
    id: 'ploce', naziv: 'Obloge u pločama',
    stavke: [{ naziv: 'Laminat', slug: 'laminat' }, { naziv: 'LVT', slug: 'lvt-vinil' }, { naziv: 'Gotovi parket' }],
  },
  {
    id: 'rola', naziv: 'Obloge u roli',
    stavke: [
      { naziv: 'Linoleum', slug: 'linoleum' },
      { naziv: 'PVC', slug: 'pvc-podovi' },
      { naziv: 'Guma', slug: 'gumeni-podovi' },
      { naziv: 'Pleteni PVC', slug: 'pleteni-pvc' },
    ],
  },
  {
    id: 'tekstilne', naziv: 'Tekstilne obloge',
    stavke: [
      { naziv: 'Tepih u roli', slug: 'tepih-u-roli' },
      { naziv: 'Tepih u pločama', slug: 'tepih-ploce' },
      { naziv: 'Tepih na gripere', slug: 'tepih-na-gripere' },
    ],
  },
  { id: 'dupli', naziv: 'Dupli pod (kompjuterski)', stavke: [{ naziv: 'Dupli pod', slug: 'dupli-podovi' }] },
  {
    id: 'lijevani', naziv: 'Lijevani podni sustavi',
    stavke: [{ naziv: 'Epoksi podni sustav', slug: 'epoksidni-podovi' }, { naziv: 'Poliuretanski podni sustav' }],
  },
  { id: 'premazi', naziv: 'Premazi', stavke: [{ naziv: 'Epoksidni premaz' }, { naziv: 'Akrilni premaz' }] },
  {
    id: 'zavrsni', naziv: 'Završni radovi',
    stavke: [{ naziv: 'Montaža podnih lajsni', slug: 'zavrsni-radovi' }, { naziv: 'Silikoniranje', slug: 'zavrsni-radovi' }],
  },
];
