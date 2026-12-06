# Materijali preko ekrana i klizač prije/poslije: plan izvedbe

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (izvodi se u ovoj sesiji). Koraci su checkboxovi.

**Cilj:** sekcija Usluge s 4 materijala preko cijelog ekrana koji se slažu skrolanjem, i klizač ljepilo ↔ gotov pod u heroju.

**Arhitektura:** dvije 21st.dev komponente prenesene doslovno u `site/src/components/ui/` kao Preact compat islandi.
Astro stranica priprema optimizirane slike (`getImage`) i predaje URL-ove islandima.

**Tehnologije:** Astro 7, Preact compat, Motion (`motion/react`), Tailwind 4, Vitest, Playwright.

**Spec:** `docs/specs/2026-12-06-materijali-preko-ekrana-design.md`

## Opća ograničenja

- Komponente identične originalu (klase, oblik, animacija). Mijenjaju se samo sadržaj, boje i nužna funkcionalnost. Oznaka `data-21st`.
- Jedna animacijska biblioteka: Motion. `framer-motion` uvoz se mijenja u `motion/react`.
- JS budžet naslovne ≤ 30 KB gzip (`npm run budzet`).
- Tekst na hrvatskom, bez ćirilice (`tekst.test.ts`).
- Lighthouse a11y 100 na naslovnoj.

## Na što paziti u pregledu

1. **Mobitel, vodoravno povlačenje klizača:** ne smije blokirati okomito skrolanje stranice (`touch-action: pan-y` na kontejneru).
2. **Tipkovnica:** klizač se pomiče strelicama i ima `role="slider"` s `aria-valuenow`.
3. **Bez JS-a:** u heroju se vide obje slike, a kartice su čitljive (sticky radi i bez JS-a).
4. **Čitljivost teksta na svijetlim teksturama** (PVC, epoksi): kontrast ≥ 4,5 pomoću tamnog prijelaza.
5. **Instagram preglednik i stariji Safari:** `100svh` s rezervnom vrijednošću `100vh`.

---

### Zadatak 1: Klizač prije/poslije u heroju

**Datoteke:** novo `site/src/components/ui/image-comparison.tsx`; izmjena `site/src/components/astro/Hero.astro`; test `site/tests/e2e/hero-klizac.spec.ts`.

- [ ] Test: `.hero [data-21st] [role=slider]` postoji, `aria-valuenow="50"`; ArrowRight ×5 → vrijednost 75 (korak 5); obje slike imaju neprazan alt; bez JS-a su vidljive obje slike.
- [ ] Prenijeti komponentu doslovno; dodati nužno: `srcSet`/`sizes` na sliku, `cn` kao lokalni join, tipkovnicu (`role=slider`, strelice ±5, Home/End) na `ImageComparisonSlider`, `touch-action: pan-y`, pointer-capture nije potreban (original ostaje).
- [ ] Hero: `<ImageComparison client:idle>` s ljepilom (lijevo) i gotovim podom (desno), ručka iz demoa „Custom Slider”, natpisi „Ljepilo na podlozi” / „Gotov pod”. Fallback bez JS-a: postojeće dvije figure u `<noscript>`-neovisnom obliku (SSR prikazuje klizač na 50 %).
- [ ] e2e prolazi, commit.

### Zadatak 2: Materijali preko cijelog ekrana

**Datoteke:** novo `site/src/components/ui/stacking-cards.tsx`, `site/src/assets/kategorije/*.jpg`; izmjena `site/src/components/astro/UslugeSekcija.astro`; test `site/tests/e2e/usluge-gallery.spec.ts` (galerija → kartice).

- [ ] Test: 4 kartice `[data-materijal]`, svaka je link na `/usluge/lvt-vinil/`, `/usluge/tepih-ploce/`, `/usluge/pvc-podovi/`, `/usluge/epoksidni-podovi/`, s naslovima iz sadašnje galerije; svaka ima pozadinsku sliku; kontrast naslova ≥ 4,5; popis `[data-usluge-ostale]` ostaje.
- [ ] Prenijeti komponentu doslovno (`StackingCards`, `StackingCardItem`), samo `cn` lokalno.
- [ ] Kartica: item `h-[100svh]`, kartica iz demoa (`h-[80%] sm:h-[70%] … w-11/12 rounded-3xl mx-auto relative`, `px-8 py-10`), umjesto boje tekstura kao `<img>` (object-cover) preko cijele kartice i tamni prijelaz; naslov, meta, opis, „Pogledaj uslugu”.
- [ ] Ukloniti Hover Expand Gallery iz sekcije (datoteka ostaje).
- [ ] e2e i budžet prolaze, commit.

### Zadatak 3: Završna provjera

- [ ] `npm test`, `npm run check`, `npm run e2e`, `npm run budzet`.
- [ ] Snimke mobitel 375 i desktop 1440; Lighthouse a11y naslovne.
- [ ] README u `komponente-21st/` ažuriran; commit.
