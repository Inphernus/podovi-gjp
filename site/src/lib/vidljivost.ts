// Što se smije prikazati javno. Bez astro:content, pa ga Vitest može testirati.

type Env = { DEV?: boolean; PUBLIC_DRAFTOVI?: string };

// Skriveni dijelovi weba vide se samo uz PUBLIC_DRAFTOVI=1 (e2e testovi). Lokalni pregled (npm run dev)
// prikazuje isto što i produkcija, da klijent vidi točno ono što ide van (zahtjev 6. 12. 2026.).
const draftovi = (env: Env) => env.PUBLIC_DRAFTOVI === '1';

// Savjeti: dok klijent ne složi tekstove (zahtjev 3. 12. 2026.)
export const savjetiVidljivi = draftovi;
// Reference: dok kum ne pošalje stvarne projekte (zahtjev 6. 12. 2026.)
export const referenceVidljive = draftovi;

export const SAVJETI_JAVNI = savjetiVidljivi(import.meta.env);
export const REFERENCE_JAVNE = referenceVidljive(import.meta.env);
