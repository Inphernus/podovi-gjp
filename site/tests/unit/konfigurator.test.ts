import { describe, expect, it } from 'vitest';
import {
  OBLOGE, PROSTORI, alternativa, izgledOd, konfiguratorHref, opisOd, pitanjaOd, ponudaZa, povrsinaRazred, procjena, uskladi,
} from '../../src/lib/konfigurator';
import { prefillFromQuery, prenesenoIzUrla } from '../../src/lib/nalog';

describe('konfigurator', () => {
  it('nepoznate vrijednosti zamjenjuje prvom dopuštenom', () => {
    const s = uskladi({ prostor: 'svemir', obloga: 'zlato', ton: 'x' });
    expect(s.prostor).toBe('boravak');
    expect(s.obloga).toBe('lvt');
    expect(s.polaganje).toBe('daska');
  });

  it('garaža dopušta samo podni premaz', () => {
    expect(uskladi({ prostor: 'garaza', obloga: 'parket' }).obloga).toBe('premaz');
  });

  it('PVC s holkerom crta holker i dodaje korak profila, bez holkera ne', () => {
    const s = uskladi({ prostor: 'ordinacija', obloga: 'pvc', zavrsetak: 'holker' });
    expect(izgledOd(s).holker).toBe(true);
    expect(opisOd(s).koraci.join(' ')).toMatch(/holker profil/);
    const b = uskladi({ ...s, zavrsetak: 'lajsna' });
    expect(izgledOd(b).holker).toBe(false);
    expect(opisOd(b).koraci.join(' ')).not.toMatch(/holker/);
  });

  it('epoksidni premaz je sjajan, akrilni nije, i šalju različitu oblogu formi', () => {
    const e = uskladi({ prostor: 'garaza', obloga: 'premaz', vrsta: 'epoksidni' });
    const a = uskladi({ ...e, vrsta: 'akrilni' });
    const sr = uskladi({ ...e, vrsta: 'samorazlijevajuci' });
    expect(izgledOd(e).sjaj).toBeGreaterThanOrEqual(0.5);
    expect(izgledOd(a).sjaj).toBeLessThan(0.5);
    expect(opisOd(sr).oblogaForme).toBe('epoksid');
    expect(opisOd(e).oblogaForme).toBe('premaz');
  });

  it('ploče kod LVT-a nude kamene tonove', () => {
    const s = uskladi({ obloga: 'lvt', polaganje: 'ploce', ton: 'orah' });
    expect(s.ton).toBe('beton');
  });

  it('svaka dopuštena kombinacija ima opis i izgled', () => {
    for (const p of PROSTORI)
      for (const o of p.obloge) {
        const ob = OBLOGE.find((x) => x.id === o)!;
        const s = uskladi({ prostor: p.id, obloga: o });
        for (const q of ob.pitanja)
          for (const opc of q.opcije) {
            const k = uskladi({ ...s, [q.id]: opc.id });
            expect(opisOd(k).koraci.length).toBeGreaterThan(2);
            expect(izgledOd(k).ton.boje.length).toBeGreaterThan(0);
          }
      }
  });

  it('poveznica na formu prenosi objekt, oblogu i napomenu', () => {
    const s = uskladi({ prostor: 'ordinacija', obloga: 'pvc', zavrsetak: 'holker' });
    const q = new URL(ponudaZa(s), 'http://x').searchParams;
    const a = prefillFromQuery(q);
    expect(a.objekt).toBe('zdravstvo');
    expect(a.obloga).toBe('pvc-rola');
    expect(a.napomena).toMatch(/^Iz konfiguratora: PVC u roli, .*s holkerom/);
  });

  it('usporedba nudi suprotnu izvedbu: holker/lajsna, epoksid/akril, drugi ton', () => {
    const pvc = uskladi({ prostor: 'ordinacija', obloga: 'pvc', zavrsetak: 'holker' });
    expect(alternativa(pvc).zavrsetak).toBe('lajsna');
    const pr = uskladi({ prostor: 'garaza', obloga: 'premaz', vrsta: 'epoksidni' });
    expect(alternativa(pr).vrsta).toBe('akrilni');
    const lvt = uskladi({ obloga: 'lvt', ton: 'sivi' });
    expect(alternativa(lvt).ton).toBe('svijetli');
  });

  it('LVT u ribljoj kosti prenosi raspored u formu', () => {
    const s = uskladi({ prostor: 'boravak', obloga: 'lvt', polaganje: 'riblja' });
    const a = prefillFromQuery(new URL(ponudaZa(s), 'http://x').searchParams);
    expect(a.raspored).toBe('riblja-kost');
    expect(prenesenoIzUrla(a)).toEqual(['Stambeni prostor', 'Vinil ploče', 'Riblja kost']);
  });

  it('raspored se ne prihvaća za oblogu bez rasporeda', () => {
    const a = prefillFromQuery(new URLSearchParams('obloga=epoksid&raspored=chevron'));
    expect(a.raspored).toBeUndefined();
  });

  it('širina daske pita se samo za LVT u daskama', () => {
    const daska = uskladi({ obloga: 'lvt', polaganje: 'daska', sirina: 'siroka' });
    expect(pitanjaOd(daska).map((p) => p.id)).toContain('sirina');
    expect(izgledOd(daska).element).toEqual([1.5, 0.23]);
    const riblja = uskladi({ obloga: 'lvt', polaganje: 'riblja', sirina: 'siroka' });
    expect(pitanjaOd(riblja).map((p) => p.id)).not.toContain('sirina');
    expect(riblja.sirina).toBeUndefined();
  });

  it('premaz s posipom je mat i dobiva sloj posipa, čips dobiva sloj čipsa', () => {
    const posip = uskladi({ prostor: 'garaza', obloga: 'premaz', vrsta: 'epoksidni', obrada: 'posip' });
    expect(izgledOd(posip).posip).toBe(true);
    expect(izgledOd(posip).sjaj).toBeLessThanOrEqual(0.25);
    expect(opisOd(posip).slojevi.some(([n]) => /posip/i.test(n))).toBe(true);
    const cips = uskladi({ prostor: 'garaza', obloga: 'premaz', vrsta: 'epoksidni', obrada: 'cips' });
    expect(izgledOd(cips).cips).toBe(true);
    expect(opisOd(cips).slojevi.some(([n]) => /čips/i.test(n))).toBe(true);
  });

  it('PVC vrpca i tepih s pomakom mijenjaju izgled', () => {
    expect(izgledOd(uskladi({ prostor: 'ordinacija', obloga: 'pvc', vrpca: 'kontrastna' })).vrpca).toBeTruthy();
    expect(izgledOd(uskladi({ prostor: 'ured', obloga: 'tepih', raspored: 'pomak' })).uzorak).toBe('tepih-pomak');
  });

  it('procjena dodaje otpad na materijal i dane na veće površine', () => {
    const riblja = opisOd(uskladi({ prostor: 'boravak', obloga: 'lvt', polaganje: 'riblja' }));
    expect(procjena(riblja, 40)).toEqual({ materijal: '44–46 m²', trajanje: riblja.trajanje });
    const ep = opisOd(uskladi({ prostor: 'garaza', obloga: 'premaz', vrsta: 'epoksidni' }));
    expect(procjena(ep, 120)).toEqual({ materijal: '120 m²', trajanje: '4–5 dana' });
    expect(procjena(ep, 0)).toBeNull();
    expect(procjena(ep, Number.NaN)).toBeNull();
  });

  it('površina ide u formu kao razred i u napomenu', () => {
    expect(povrsinaRazred(50)).toBe('do-50');
    expect(povrsinaRazred(51)).toBe('50-150');
    expect(povrsinaRazred(2000)).toBe('preko-1500');
    const s = uskladi({ prostor: 'garaza', obloga: 'premaz', vrsta: 'epoksidni' });
    const a = prefillFromQuery(new URL(ponudaZa(s, 120), 'http://x').searchParams);
    expect(a.povrsina).toBe('50-150');
    expect(a.napomena).toMatch(/Površina oko 120 m²\.$/);
    expect(new URL(ponudaZa(s, -3), 'http://x').searchParams.get('povrsina')).toBeNull();
  });

  it('stranice usluga vode u konfigurator s tom oblogom', () => {
    expect(konfiguratorHref('pvc-podovi')).toBe('/konfigurator/?prostor=ordinacija&obloga=pvc&zavrsetak=holker');
    expect(konfiguratorHref('nepostojeca')).toBeNull();
    for (const slug of ['lvt-vinil', 'laminat', 'pvc-podovi', 'tepih-ploce', 'epoksidni-podovi']) {
      const q = new URL(konfiguratorHref(slug)!, 'http://x').searchParams;
      const s = uskladi(Object.fromEntries(q));
      expect(s.obloga).toBe(q.get('obloga'));
    }
  });
});
