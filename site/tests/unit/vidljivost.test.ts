import { describe, it, expect } from 'vitest';
import { savjetiVidljivi } from '../../src/lib/vidljivost';

describe('savjetiVidljivi', () => {
  it('u produkciji savjeti nisu javni', () => {
    expect(savjetiVidljivi({ DEV: false })).toBe(false);
    expect(savjetiVidljivi({ DEV: false, PUBLIC_DRAFTOVI: '0' })).toBe(false);
  });
  it('vide se u razvoju i uz PUBLIC_DRAFTOVI=1', () => {
    expect(savjetiVidljivi({ DEV: true })).toBe(true);
    expect(savjetiVidljivi({ DEV: false, PUBLIC_DRAFTOVI: '1' })).toBe(true);
  });
});
