// 21st.dev „Image Comparison” (@ibelick, Motion Primitives) — izvornik u podovi-gjp/komponente-21st/image-comparison.tsx.
// Prenesen doslovno (isti kontekst, spring, clip-path inset, klizač s left %). Jedine razlike, sve nužne:
// - uvoz iz 'motion/react' umjesto 'framer-motion' (isti paket); obični img/div + useMotionStil umjesto
//   motion.img/motion.div (puni motion ruši JS budžet naslovne, ponašanje je isto) (isti paket, Motion je jedina animacijska biblioteka projekta),
// - `cn` je lokalni join (projekt nema tailwind-merge),
// - slika prima srcSet/sizes/loading/fetchpriority (optimizirane slike iz Astra),
// - klizač je dostupan tipkovnicom: role="slider", strelice ±5 %, Home/End (WCAG 2.1.1).
import { useState, createContext, useContext, useRef } from 'react';
import {
  type MotionValue,
  type SpringOptions,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { pocetniStil, useMotionStil } from './motion-stil';

const cn = (...c: unknown[]) => c.filter(Boolean).join(' ');

const ImageComparisonContext = createContext<
  | {
      sliderPosition: number;
      setSliderPosition: (pos: number) => void;
      motionSliderPosition: MotionValue<number>;
    }
  | undefined
>(undefined);

type ImageComparisonProps = {
  children: React.ReactNode;
  className?: string;
  enableHover?: boolean;
  springOptions?: SpringOptions;
};

const DEFAULT_SPRING_OPTIONS = {
  bounce: 0,
  duration: 0,
};

function ImageComparison({
  children,
  className,
  enableHover,
  springOptions,
}: ImageComparisonProps) {
  const [isDragging, setIsDragging] = useState(false);
  const motionValue = useMotionValue(50);
  const motionSliderPosition = useSpring(
    motionValue,
    springOptions ?? DEFAULT_SPRING_OPTIONS
  );
  const [sliderPosition, setSliderPositionState] = useState(50);
  // nužno za tipkovnicu: isti put kao povlačenje (izvorna vrijednost + stanje)
  const setSliderPosition = (pos: number) => {
    motionValue.set(pos);
    setSliderPositionState(pos);
  };

  const handleDrag = (event: React.MouseEvent<HTMLElement> | React.TouchEvent<HTMLElement>) => {
    if (!isDragging && !enableHover) return;

    const containerRect = (
      event.currentTarget as HTMLElement
    ).getBoundingClientRect();
    const x =
      'touches' in event
        ? event.touches[0].clientX - containerRect.left
        : (event as React.MouseEvent<HTMLElement>).clientX - containerRect.left;

    const percentage = Math.min(
      Math.max((x / containerRect.width) * 100, 0),
      100
    );
    motionValue.set(percentage);
    setSliderPositionState(percentage);
  };

  return (
    <ImageComparisonContext.Provider
      value={{ sliderPosition, setSliderPosition, motionSliderPosition }}
    >
      <div
        data-21st
        className={cn(
          'relative select-none overflow-hidden',
          enableHover && 'cursor-ew-resize',
          className
        )}
        onMouseMove={handleDrag}
        onMouseDown={() => !enableHover && setIsDragging(true)}
        onMouseUp={() => !enableHover && setIsDragging(false)}
        onMouseLeave={() => !enableHover && setIsDragging(false)}
        onTouchMove={handleDrag}
        onTouchStart={() => !enableHover && setIsDragging(true)}
        onTouchEnd={() => !enableHover && setIsDragging(false)}
      >
        {children}
      </div>
    </ImageComparisonContext.Provider>
  );
}

const ImageComparisonImage = ({
  className,
  alt,
  src,
  position,
  srcSet,
  sizes,
  loading,
  fetchpriority,
}: {
  className?: string;
  alt: string;
  src: string;
  position: 'left' | 'right';
  srcSet?: string;
  sizes?: string;
  loading?: 'eager' | 'lazy';
  fetchpriority?: 'high' | 'auto';
}) => {
  const { motionSliderPosition } = useContext(ImageComparisonContext)!;
  const leftClipPath = useTransform(
    motionSliderPosition,
    (value) => `inset(0 0 0 ${value}%)`
  );
  const rightClipPath = useTransform(
    motionSliderPosition,
    (value) => `inset(0 ${100 - value}% 0 0)`
  );

  const ref = useRef<HTMLImageElement>(null);
  const stil = { clipPath: position === 'left' ? leftClipPath : rightClipPath };
  useMotionStil(ref, stil);

  return (
    <img
      ref={ref}
      {...({ src, srcSet, sizes, loading, fetchpriority, alt, decoding: 'async', draggable: false } as object)}
      className={cn('absolute inset-0 h-full w-full object-cover', className)}
      style={pocetniStil(stil)}
    />
  );
};

const ImageComparisonSlider = ({
  className,
  children,
  label = 'Usporedba slika',
}: {
  className: string;
  children?: React.ReactNode;
  label?: string;
}) => {
  const { motionSliderPosition, sliderPosition, setSliderPosition } = useContext(ImageComparisonContext)!;

  const left = useTransform(motionSliderPosition, (value) => `${value}%`);

  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const koraci: Record<string, number> = { ArrowLeft: sliderPosition - 5, ArrowDown: sliderPosition - 5, ArrowRight: sliderPosition + 5, ArrowUp: sliderPosition + 5, Home: 0, End: 100 };
    const novi = koraci[e.key];
    if (novi === undefined) return;
    e.preventDefault();
    setSliderPosition(Math.min(100, Math.max(0, novi)));
  };

  const ref = useRef<HTMLDivElement>(null);
  useMotionStil(ref, { left });

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(sliderPosition)}
      aria-orientation="horizontal"
      onKeyDown={onKeyDown}
      className={cn('absolute bottom-0 top-0 w-1 cursor-ew-resize', className)}
      style={pocetniStil({ left })}
    >
      {children}
    </div>
  );
};

export { ImageComparison, ImageComparisonImage, ImageComparisonSlider };
