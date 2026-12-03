// Što se smije prikazati javno. Bez astro:content, pa ga Vitest može testirati.

type Env = { DEV?: boolean; PUBLIC_DRAFTOVI?: string };

// Savjeti nisu javni dok klijent ne složi tekstove (zahtjev 3. 12. 2026.): vide se samo u razvoju
// i uz PUBLIC_DRAFTOVI=1 (e2e). Kad budu spremni, ova funkcija vraća true.
export const savjetiVidljivi = (env: Env) => Boolean(env.DEV) || env.PUBLIC_DRAFTOVI === '1';

export const SAVJETI_JAVNI = savjetiVidljivi(import.meta.env);
