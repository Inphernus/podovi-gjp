// Tipovi objekta (korak 1 forme, traka na naslovnoj, filter referenci). Vrijednosti = TIPOVI_OBJEKTA u content.config.ts.
export const OBJEKTI = [
  { value: 'ured', label: 'Poslovni prostor / ured', kratko: 'Poslovni prostori' },
  { value: 'zdravstvo', label: 'Zdravstvena ustanova', kratko: 'Zdravstvene ustanove' },
  { value: 'obrazovanje', label: 'Škola, vrtić ili obrazovna ustanova', kratko: 'Škole i dječji vrtići' },
  { value: 'hotel', label: 'Hotel, turistički ili ugostiteljski objekt', kratko: 'Hoteli i ugostiteljski objekti' },
  { value: 'sport', label: 'Sportski objekt', kratko: 'Sportske dvorane i teretane' },
  { value: 'industrija', label: 'Industrijski ili skladišni prostor', kratko: 'Industrijski i skladišni prostori' },
  { value: 'trgovina', label: 'Trgovina ili retail', kratko: 'Trgovine i showroomi' },
  { value: 'stambeni', label: 'Stambeni prostor', kratko: 'Stambeni prostor' },
] as const;

export type ObjektValue = (typeof OBJEKTI)[number]['value'];
