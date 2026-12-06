import { describe, expect, it } from 'vitest';
import { UZORCI, UZORCI_PO_USLUZI, renderUzorakSvg, type UzorakId } from '../../src/lib/uzorci';

const svi = Object.keys(UZORCI) as UzorakId[];

describe('uzorci slaganja', () => {
  it('svaki uzorak ima naziv, opis i SVG s vlastitim okvirom', () => {
    for (const id of svi) {
      expect(UZORCI[id].naziv.length).toBeGreaterThan(3);
      expect(UZORCI[id].opis.length).toBeGreaterThan(20);
      const svg = renderUzorakSvg(id);
      expect(svg).toContain(`data-uzorak="${id}"`);
      expect(svg).toContain(`clip-path="url(#okvir-${id})"`);
      expect(svg).toContain('aria-hidden="true"');
    }
  });

  it('isti uzorak daje isti SVG (deterministički tonovi)', () => {
    for (const id of svi) expect(renderUzorakSvg(id)).toBe(renderUzorakSvg(id));
  });

  it('riblja kost je zakrenuta za 45° i ima vodoravne i okomite daske', () => {
    const svg = renderUzorakSvg('riblja-kost');
    expect(svg).toContain('rotate(-45)');
    expect(svg).toContain('width="56" height="14"');
    expect(svg).toContain('width="14" height="56"');
  });

  it('chevron je od paralelograma, ne pravokutnika', () => {
    const svg = renderUzorakSvg('chevron');
    expect(svg).toContain('<polygon');
    expect(svg).not.toMatch(/<rect x=/);
  });

  it('LVT prikazuje sva četiri uzorka, laminat daske i riblju kost', () => {
    expect(UZORCI_PO_USLUZI['lvt-vinil']).toEqual(['daska', 'riblja-kost', 'chevron', 'veliki-format']);
    expect(UZORCI_PO_USLUZI.laminat).toEqual(['daska', 'riblja-kost']);
  });
});
