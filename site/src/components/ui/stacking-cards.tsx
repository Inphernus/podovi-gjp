// 21st.dev „Stacking Cards” (@danielpetho, Fancy Components) — izvornik u podovi-gjp/komponente-21st/stacking-cards.tsx.
// Prenesen doslovno (useScroll start→end, scale do 1 − (n − i)·0.03, sticky top-0, top 5 % + 3 % po kartici).
// Razlike: obični div + useMotionStil umjesto motion.div (JS budžet, isto ponašanje), `cn` je lokalni join (projekt nema tailwind-merge) i oznaka data-21st na korijenu.
// author: Khoa Phan <https://www.pldkhoa.dev>
import {
  createContext,
  useContext,
  useRef,
  type HTMLAttributes,
  type PropsWithChildren,
} from 'react';
import {
  useScroll,
  useTransform,
  type MotionValue,
  type UseScrollOptions,
} from 'motion/react';
import { pocetniStil, useMotionStil } from './motion-stil';

const cn = (...c: unknown[]) => c.filter(Boolean).join(' ');

interface StackingCardsProps
  extends PropsWithChildren, HTMLAttributes<HTMLDivElement> {
  scrollOptions?: UseScrollOptions;
  scaleMultiplier?: number;
  totalCards: number;
}

interface StackingCardItemProps
  extends HTMLAttributes<HTMLDivElement>, PropsWithChildren {
  index: number;
  topPosition?: string;
}

export default function StackingCards({
  children,
  className,
  scrollOptions,
  scaleMultiplier,
  totalCards,
  ...props
}: StackingCardsProps) {
  const targetRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    offset: ['start start', 'end end'],
    ...scrollOptions,
    target: targetRef,
  });

  return (
    <StackingCardsContext.Provider
      value={{ progress: scrollYProgress, scaleMultiplier, totalCards }}
    >
      <div data-21st className={cn(className)} ref={targetRef} {...props}>
        {children}
      </div>
    </StackingCardsContext.Provider>
  );
}

const StackingCardItem = ({
  index,
  topPosition,
  className,
  children,
  ...props
}: StackingCardItemProps) => {
  const {
    progress,
    scaleMultiplier,
    totalCards = 0,
  } = useStackingCardsContext(); // Get from Context
  const scaleTo = 1 - (totalCards - index) * (scaleMultiplier ?? 0.03);
  const rangeScale = [index * (1 / totalCards), 1];
  const scale = useTransform(progress, rangeScale, [1, scaleTo]);
  const top = topPosition ?? `${5 + index * 3}%`;
  const ref = useRef<HTMLDivElement>(null);
  useMotionStil(ref, { top, scale });

  return (
    <div className={cn('h-full sticky top-0', className)} {...props}>
      <div
        ref={ref}
        className={'origin-top relative h-full'}
        style={pocetniStil({ top, scale })}
      >
        {children}
      </div>
    </div>
  );
};

const StackingCardsContext = createContext<{
  progress: MotionValue<number>;
  scaleMultiplier?: number;
  totalCards?: number;
} | null>(null);

export const useStackingCardsContext = () => {
  const context = useContext(StackingCardsContext);
  if (!context)
    throw new Error('StackingCardItem must be used within StackingCards');
  return context;
};

export { StackingCardItem };
