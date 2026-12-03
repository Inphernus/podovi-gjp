// Vrste obloge (korak 2 forme) i veza stranice usluge → unaprijed odabrana obloga u formi.
// Redom kao kategorije usluga (lib/kategorije.ts).
export const OBLOGE = [
  { value: 'lvt', label: 'LVT vinil ploče i daske' },
  { value: 'laminat', label: 'Laminat' },
  { value: 'parket', label: 'Gotovi parket' },
  { value: 'pvc-rola', label: 'PVC / vinil u roli' },
  { value: 'linoleum', label: 'Linoleum' },
  { value: 'guma', label: 'Gumeni pod' },
  { value: 'pleteni-pvc', label: 'Pleteni PVC' },
  { value: 'tepih-rola', label: 'Tepih u roli' },
  { value: 'tepih-ploce', label: 'Tepih u pločama' },
  { value: 'tepih-gripere', label: 'Tepih na gripere' },
  { value: 'dupli-pod', label: 'Dupli pod (kompjuterski)' },
  { value: 'epoksid', label: 'Epoksi podni sustav' },
  { value: 'poliuretan', label: 'Poliuretanski podni sustav' },
  { value: 'premaz', label: 'Epoksidni ili akrilni premaz' },
  { value: 'samo-priprema', label: 'Samo priprema podloge, niveliranje i brušenje' },
  { value: 'ne-znam', label: 'Nisam siguran, trebam savjet' },
] as const;

export type OblogaValue = (typeof OBLOGE)[number]['value'];

export const USLUGA_U_OBLOGU: Partial<Record<string, OblogaValue>> = {
  'pvc-podovi': 'pvc-rola',
  'lvt-vinil': 'lvt',
  linoleum: 'linoleum',
  'tepih-ploce': 'tepih-ploce',
  'tepih-u-roli': 'tepih-rola',
  'tepih-na-gripere': 'tepih-gripere',
  'pleteni-pvc': 'pleteni-pvc',
  'gumeni-podovi': 'guma',
  laminat: 'laminat',
  'epoksidni-podovi': 'epoksid',
  'dupli-podovi': 'dupli-pod',
  'priprema-podloge': 'samo-priprema',
};

export const ponudaHref = (uslugaSlug: string) => {
  const o = USLUGA_U_OBLOGU[uslugaSlug];
  return o ? `/zatrazi-ponudu/?obloga=${o}` : '/zatrazi-ponudu/';
};
