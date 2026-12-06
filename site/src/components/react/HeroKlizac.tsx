// Hero: ljepilo ↔ gotov pod, 21st.dev Image Comparison s ručkom iz izvornog demoa „Custom Slider”.
// Slike priprema Hero.astro (getImage), ovdje se samo slaže.
import { ImageComparison, ImageComparisonImage, ImageComparisonSlider } from '../ui/image-comparison';

export type Slika = { src: string; srcSet: string; alt: string };

export default function HeroKlizac({ prije, poslije, sizes }: { prije: Slika; poslije: Slika; sizes: string }) {
  return (
    <ImageComparison className="hero-klizac h-full w-full touch-pan-y rounded-lg border border-border" springOptions={{ bounce: 0.3 }}>
      {/* u izvorniku 'right' ostaje vidljiv lijevo od ručke (inset s desna), 'left' desno od nje */}
      <ImageComparisonImage {...prije} sizes={sizes} position="right" loading="eager" />
      <ImageComparisonImage {...poslije} sizes={sizes} position="left" loading="eager" fetchpriority="high" />
      <span className="natpis natpis-prije" aria-hidden="true">Ljepilo na podlozi</span>
      <span className="natpis natpis-poslije" aria-hidden="true">Gotov pod</span>
      <ImageComparisonSlider label="Ljepilo na podlozi ili gotov pod" className="w-2 bg-white/50 backdrop-blur-sm transition-colors hover:bg-white/80">
        <div className="absolute left-1/2 top-1/2 h-8 w-6 -translate-x-1/2 -translate-y-1/2 rounded-[4px] bg-white" />
      </ImageComparisonSlider>
    </ImageComparison>
  );
}
