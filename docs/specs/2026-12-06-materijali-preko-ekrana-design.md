# Naslovna: materijali preko cijelog ekrana (6. 12. 2026.)

## Zašto

Stranicu će promovirati osoba s više od milijun pratitelja. Većina posjetitelja dolazi s Instagrama,
na mobitelu, i u par sekundi odlučuje je li ovo ozbiljna firma. Stranica predstavlja kumovu firmu,
ali i Daria kao autora weba, pa mora izgledati vrhunski, a sve postojeće funkcije moraju ostati.

## Cilj

Sekcija Usluge na naslovnoj prikazuje četiri glavna materijala tako da svaki na mobitelu ispuni
ekran pravom teksturom klijenta. Skrolanjem se materijali slažu jedan preko drugoga, kao karte.

## Nije cilj (ovaj korak)

- Slagalica uzoraka za vinil (daska, riblja kost, chevron…): čeka fotke izvedenih primjera.
- Video i filmske scene.
- Kontakt podaci, domena, Netlify oznaka, forma prilagođena privatnim osobama: posebni koraci.
  Kontakt podaci (TODO-kum) moraju biti riješeni prije početka promocije.

## Što ne smije biti

- Spora naslovna na mobitelu ili u pregledniku unutar Instagrama.
- Probijen JS budžet naslovne (≤ 30 KB gzip; sada 12,9 KB).
- Pokvaren presjek, forma ili popis svih usluga.
- Efekti radi efekata.

## Pristupi

1. **Teksture u postojeću galeriju** (21st Hover Expand Gallery). Malo posla, ali na mobitelu su
   to trake od 220 px. Odbijeno: nedovoljan dojam na mobitelu.
2. **Svaki materijal preko cijelog ekrana, slaganje skrolanjem** (odabrano, klijent 6. 12.).
3. Filmski pristup s videom: odgođen dok nema snimki s gradilišta.

## Kako (odluke)

- **Komponenta:** 21st.dev „Stacking Cards” (@danielpetho, Fancy Components),
  https://21st.dev/@danielpetho/components/stacking-cards. Kartice se zalijepe i smanjuju jedna
  ispod druge dok skrolaš. Koristi Motion, koji je već jedina animacijska biblioteka projekta.
  Prenosi se identično originalu. Mijenjaju se samo sadržaj (slika, tekst, link), boje i ono što
  funkcionalno mora (Preact island, poveznica na uslugu). Oznaka `[data-21st]`.
  _Moja odluka:_ odabrana je jer koristi Motion, a ne GSAP ni Lenis (druga biblioteka), i jer je
  najkorištenija od pronađenih. Druga opcija bez ovisnosti bila je „Sticky stack” (@xevrion),
  ali ju je malo ljudi koristilo.
- **Sadržaj, četiri kartice** (redom kao sada):
  1. Podne obloge od vinila (LVT): `lvt-chevron.jpg`, /usluge/lvt-vinil/
  2. Tekstilne podne obloge (tepisi): `tepih-ploce.jpg`, /usluge/tepih-ploce/
  3. PVC podovi u roli: `pvc-rola.jpg`, /usluge/pvc-podovi/
  4. Epoksi podni sustavi: `epoksi.jpg`, /usluge/epoksidni-podovi/
  Na svakoj kartici su naslov, kratki opis i meta tekst iz sadašnje galerije.
- **Slike:** originali u `podovi-gjp/slike-klijent/kategorije/` (izvan gita), u web idu kroz
  `site/src/assets/kategorije/` i Astro `<Image>` (AVIF/WebP, srcset). Prva kartica se učitava
  normalno, ostale lijeno.
- **Mobitel:** kartica je visoka kao ekran (`100svh`), tekst na tamnom prijelazu preko teksture
  radi čitljivosti (kontrast ≥ 4,5).
- **Desktop:** kartice široke kao sadržaj (`.wrap`), visoke oko 80 % ekrana.
- **Bez JS-a ili uz smanjeno kretanje:** kartice stoje jedna ispod druge, bez slaganja i skaliranja,
  i sve se vidi.
- **Ostaje:** naslov sekcije, uvodna rečenica i popis svih kategorija ispod (`KATEGORIJE`).
- **Uklanja se:** Hover Expand Gallery iz sekcije Usluge (datoteka ostaje dok se ne potvrdi da je
  nitko drugi ne koristi).

## Drugo preuzimanje s 21st.dev: klizač prije/poslije u heroju

Klijent ima 2 preuzimanja dnevno; prvo ide na Stacking Cards, drugo na ovo.

- **Komponenta:** 21st.dev „Image Comparison” (@ibelick, Motion Primitives),
  https://21st.dev/@ibelick/components/image-comparison. Povlačenjem ručke prelazi se s jedne slike
  na drugu. Koristi framer-motion, koji se u projektu uvozi kao `motion/react` (isti paket, Motion).
  Prenosi se identično, uz oznaku `[data-21st]`.
- **Sadržaj:** lijevo „Ljepilo na podlozi” (`ljepilo.jpg`), desno „Gotov pod” (`gotov-pod.jpg`).
  Zamjenjuje današnje dvije preklopljene fotke u heroju.
- **Pristupačnost:** ručka se može pomicati strelicama (`role="slider"`, `aria-valuenow`). Ako
  original to nema, dodaje se kao nužna funkcionalnost.
- **Bez JS-a:** prikazuje se gotov pod, a ljepilo je ispod kao manja slika (današnje rješenje).
- **Rizik:** dvije fotke nisu snimljene iz istog kuta, pa se rubovi kod ručke neće poklapati.
  Svejedno se čita kao prije i poslije. Kad kum snimi isti kadar prije i poslije, samo se
  zamijene slike.
- _Moja odluka:_ odabrana je jer je iz poznate biblioteke (Motion Primitives), najviše se
  instalira i koristi Motion. Alternative bez ovisnosti imale su manje korisnika.

## Provjera

- Vizualno: mobitel 375 px i desktop 1440 px, snimke zaslona.
- `npm test`, `npm run e2e` (testove galerije zamijeniti testovima kartica: 4 kartice, svaka je
  link na svoju uslugu, slika ima alt), `npm run check`, `npm run budzet`.
- Lighthouse: pristupačnost 100 na naslovnoj.

## Ostavljeno izvođaču

Točni razmaci, gradijent preko slike, veličine naslova unutar postojeće tipografske skale.
