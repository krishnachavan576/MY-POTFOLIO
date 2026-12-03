import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { CAPABILITIES, PORTFOLIO_OWNER } from '../data/portfolioData';

export function AboutSection() {
  const prefersReduced = useReducedMotion();
  const [imgError, setImgError] = useState(false);

  return (
    <section id="about" className="relative py-24 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Editorial Studio Portrait */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative h-full min-h-[380px] overflow-hidden rounded-2xl border border-white/10 bg-[#050608]">
              {!imgError ? (
                <img
                  src={PORTFOLIO_OWNER.avatarPath}
                  alt={`${PORTFOLIO_OWNER.name}, ${PORTFOLIO_OWNER.role}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full min-h-[380px] w-full flex-col items-center justify-center bg-gradient-to-br from-[#0D1117] to-[#050608] p-8 text-center">
                  <div className="font-display text-3xl font-semibold text-[#EEF4FA]">
                    {PORTFOLIO_OWNER.name}
                  </div>
                  <div className="mt-2 text-sm text-[#94A3B8]">
                    {PORTFOLIO_OWNER.role}
                  </div>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/92 via-black/60 to-transparent p-6">
                <p className="font-display text-lg font-semibold text-[#EEF4FA]">
                  {PORTFOLIO_OWNER.name}
                </p>
                <p className="text-xs text-[#A3FF12] mt-0.5">
                  {PORTFOLIO_OWNER.role} · {PORTFOLIO_OWNER.phone}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Engineering Philosophy & Capabilities */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-white/10 bg-[#090B10]/94 p-7 md:p-9"
          >
            <div>
              <p className="text-xs font-medium text-[#A3FF12] tracking-wide mb-2">
                About & Experience
              </p>
              <h2
                className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#EEF4FA] mb-4"
                style={{ textWrap: 'balance' }}
              >
                Banking reliability meets interactive 3D engineering.
              </h2>
              <p className="text-sm md:text-base text-[#94A3B8] leading-relaxed mb-8 max-w-2xl">
                As a Java Developer working on the{' '}
                <span className="text-[#EEF4FA] font-medium">
                  IndusInd Bank SMS System
                </span>
                , I build dependable, high-throughput messaging workflows for critical
                customer alerts. Alongside backend Java engineering, I craft
                zero-bloat 3D web experiences using React, Three.js, and custom GLSL
                shaders.
              </p>
            </div>

            <div className="divide-y divide-white/10">
              {CAPABILITIES.map((cap) => (
                <div key={cap.index} className="py-5 first:pt-0 last:pb-0">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-1.5">
                    <h3 className="font-display text-lg font-semibold text-[#EEF4FA]">
                      {cap.index}. {cap.title}
                    </h3>
                    <span className="font-mono-tabular text-xs text-[#A3FF12]">
                      {cap.tools}
                    </span>
                  </div>
                  <p className="text-sm text-[#94A3B8] leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
