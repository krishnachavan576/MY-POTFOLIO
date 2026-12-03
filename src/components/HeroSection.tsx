import { ArrowDownRight, Box } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { HERO_METRICS, PORTFOLIO_OWNER } from '../data/portfolioData';

interface HeroSectionProps {
  onOpenInspector: () => void;
}

export function HeroSection({ onOpenInspector }: HeroSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="top"
      className="relative min-h-screen pt-24 pb-16 flex flex-col justify-between pointer-events-none"
    >
      <div className="mx-auto w-full max-w-7xl px-6 pt-10 md:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Typographic Hero Column */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 pointer-events-auto"
          >
            <p className="text-sm font-medium text-[#A3FF12] tracking-wide mb-4">
              {PORTFOLIO_OWNER.role} · {PORTFOLIO_OWNER.location}
            </p>

            <h1
              className="font-display font-semibold tracking-tight text-[#EEF4FA] leading-[1.06] mb-6"
              style={{
                fontSize: 'clamp(2.5rem, 4.6vw, 4.1rem)',
                textWrap: 'balance',
              }}
            >
              Java systems engineer building 3D web experiences.
            </h1>

            <p className="text-base md:text-lg text-[#94A3B8] leading-relaxed max-w-xl mb-8">
              I am <span className="text-[#EEF4FA] font-medium">Krishna Chavan</span>, a
              Java Developer working on the{' '}
              <span className="text-[#EEF4FA] font-medium">
                IndusInd Bank SMS System
              </span>
              —combining reliable banking messaging pipelines with interactive Three.js
              and custom GLSL shader craft.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#work"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#A3FF12] text-[#050608] text-sm font-semibold hover:bg-[#b8ff47] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12]"
              >
                Explore Selected Works
                <ArrowDownRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={onOpenInspector}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/15 bg-[#0A0D12]/92 text-sm font-medium text-[#EEF4FA] hover:border-[#A3FF12]/40 hover:bg-[#10151E] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12]"
              >
                <Box className="h-4 w-4 text-[#A3FF12]" />
                Inspect 3D Sculpture
              </button>
            </div>
          </motion.div>

          {/* Right Viewport Breathing Zone for Live 3D Sculpture */}
          <div className="lg:col-span-6 hidden lg:flex flex-col items-end justify-end min-h-[380px]">
            <div className="pointer-events-auto rounded-xl border border-white/10 bg-[#0A0D12]/90 px-4 py-3 text-right">
              <p className="text-xs font-medium text-[#EEF4FA]">
                Aether Kinetic Core
              </p>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                Custom GLSL Vertex Noise · Pointer Ripple · Scroll Choreography
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width 4-Column Metric Strip Below Split Hero */}
      <div className="mx-auto w-full max-w-7xl px-6 mt-14 pointer-events-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-white/10 rounded-xl bg-[#090B10]/94 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          {HERO_METRICS.map((metric) => (
            <div key={metric.label} className="px-6 py-5">
              <div className="font-mono-tabular text-xl md:text-2xl font-semibold text-[#EEF4FA]">
                {metric.value}
              </div>
              <div className="text-xs font-medium text-[#A3FF12] mt-1">
                {metric.label}
              </div>
              <div className="text-xs text-[#94A3B8] mt-0.5">{metric.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
