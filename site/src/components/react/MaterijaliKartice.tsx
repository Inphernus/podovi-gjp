// Sekcija Usluge: četiri glavna materijala preko cijelog ekrana, 21st.dev Stacking Cards.
// Sadržaj kartica renderira Astro (UslugeSekcija.astro) kao statični HTML i predaje ga u imenovanim
// slotovima k0, k1, …; island samo omata svaku karticu u StackingCardItem (JS ostaje mali).
import type { ComponentChildren } from 'preact';
import StackingCards, { StackingCardItem } from '../ui/stacking-cards';

export default function MaterijaliKartice(props: { broj: number } & Record<string, ComponentChildren>) {
  const broj = props.broj as number;
  return (
    <StackingCards totalCards={broj} className="materijali">
      {Array.from({ length: broj }, (_, i) => (
        <StackingCardItem key={i} index={i} className="materijal-mjesto">
          {props[`k${i}`]}
        </StackingCardItem>
      ))}
    </StackingCards>
  );
}
