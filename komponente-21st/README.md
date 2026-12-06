# Komponente s 21st.dev

Besplatni plan: 2 preuzimanja dnevno (reset u ponoć). Pravilo: komponente se prenose identično originalu (iste klase, oblik, animacija, ikone); mijenjaju se samo boje (tokeni), tekst i ono što funkcionalno mora.

| Datum | Komponenta | Datoteka | Za što | Napomena |
|---|---|---|---|---|
| 19. 10. | Hover Expand Gallery (@kedhareswer) | `hover-expand-gallery.tsx` | 4 glavne usluge na naslovnoj | doslovno; vodoravni (accordion) način i na desktopu, slika je link |
| 19. 10. | Choicebox (@halaska-studio) | `choicebox.tsx` | odabir odgovora u formi | doslovno; `kit-theme` rekonstruiran Geist vrijednostima, akcent hrast |
| 20. 10. | Interactive Hover Button (@dillionverma, Magic UI) | `interactive-hover-button.tsx` | primarni CTA „Zatraži ponudu” | doslovno kao HoverGumb.astro (pilula, točka, strelica); `<a>` umjesto buttona |
| 22. 10. | Centered Nav Header (@olewandowski1) | `centered-nav-header.tsx` | header i mobilna ladica | Header.astro; nativni `<dialog>` umjesto Radix Sheeta, „Sign In” → telefon |
| 22. 10. | Link Hover (@Shatlyk1011, MIT) | `link-hover.tsx` | — | nije efekt za nav linkove, nego sekcija s velikim popisom i fotkom koja uleti; čeka odluku gdje |
| 6. 12. | Stacking Cards (@danielpetho, Fancy Components) | `stacking-cards.tsx` | 4 materijala preko cijelog ekrana na naslovnoj (zamjenjuje Hover Expand Gallery) | doslovno; obični div + useMotionStil umjesto motion.div (JS budžet), sadržaj kartica iz Astra kroz slotove |
| 6. 12. | Image Comparison (@ibelick, Motion Primitives) | `image-comparison.tsx` | hero: ljepilo ↔ gotov pod | doslovno, ručka iz demoa Custom Slider; motion/react umjesto framer-motion, tipkovnica (role=slider), srcset |

## Još za preuzeti

| Dan | Komponenta | Link |
|---|---|---|
| 23. 10. | Interactive Hover Button, više stanja (slanje forme) | https://21st.dev/@Shatlyk1011/components/interactive-hover-button |

Wizard Steps i File Dropzone nisu potrebni: forma ima vlastite prijelaze i polje za prilog (19. 10.). Na 20. 10. kvota je bila 1 preuzimanje, ne 2.
