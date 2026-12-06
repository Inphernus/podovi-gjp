// Lagana zamjena za <motion.div style={{ x: MotionValue }}>: Motion i dalje računa vrijednosti
// (useScroll, useSpring, useTransform), a ovdje se samo upisuju u style elementa. Puni `motion`
// ili LazyMotion ruše JS budžet naslovne (≤ 30 KB gzip), a ponašanje je isto.
import { useLayoutEffect, type RefObject } from 'react';
import type { MotionValue } from 'motion/react';

type Stil = Record<string, MotionValue<string> | MotionValue<number> | string>;

const vrijednost = (v: Stil[string]) => (typeof v === 'object' ? v.get() : v);

/** Početne vrijednosti za SSR i prvi prikaz. */
export const pocetniStil = (stil: Stil) =>
  Object.fromEntries(Object.entries(stil).map(([k, v]) => [k, k === 'scale' ? undefined : vrijednost(v)]).filter(([, v]) => v !== undefined));

/** Pretplati element na MotionValue vrijednosti; `scale` se upisuje kao transform. */
export function useMotionStil(ref: RefObject<HTMLElement | null>, stil: Stil) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const odjave = Object.entries(stil).map(([k, v]) => {
      const upisi = (x: string | number) => {
        if (k === 'scale') el.style.transform = `scale(${x})`;
        else el.style.setProperty(k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()), String(x));
      };
      if (typeof v !== 'object') return () => {};
      upisi(v.get());
      return v.on('change', upisi);
    });
    return () => odjave.forEach((o) => o());
  }, [ref, ...Object.values(stil)]);
}
