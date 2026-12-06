import { describe, it, expect } from 'vitest';
import { savjetiVidljivi, referenceVidljive } from '../../src/lib/vidljivost';

for (const [ime, fn] of [['savjeti', savjetiVidljivi], ['reference', referenceVidljive]] as const) {
  describe(ime, () => {
    it('u produkciji i u lokalnom pregledu nisu javni', () => {
      expect(fn({ DEV: false })).toBe(false);
      expect(fn({ DEV: true })).toBe(false);
      expect(fn({ DEV: false, PUBLIC_DRAFTOVI: '0' })).toBe(false);
    });
    it('vide se samo uz PUBLIC_DRAFTOVI=1', () => {
      expect(fn({ DEV: false, PUBLIC_DRAFTOVI: '1' })).toBe(true);
    });
  });
}
