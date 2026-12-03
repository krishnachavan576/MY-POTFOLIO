import { ArrowUpRight, Box } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { PROJECTS } from '../data/portfolioData';
import { ModelId, ProjectCategory, ProjectItem } from '../types/portfolio';

interface WorkShowcaseProps {
  activeModel: ModelId;
  onInspectProjectModel: (modelId: Exclude<ModelId, 'aether'>) => void;
  onSelectCaseStudy: (project: ProjectItem) => void;
}

const FILTERS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Works' },
  { id: 'hardware', label: '3D Hardware' },
  { id: 'shaders', label: 'Custom Shaders' },
  { id: 'architecture', label: 'Architecture' },
];

export function WorkShowcase({
  activeModel,
  onInspectProjectModel,
  onSelectCaseStudy,
}: WorkShowcaseProps) {
  const [filter, setFilter] = useState<ProjectCategory>('all');
  const prefersReduced = useReducedMotion();

  const visibleProjects =
    filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  return (
    <section id="work" className="relative py-24 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/10"
        >
          <div>
            <p className="text-xs font-medium text-[#A3FF12] tracking-wide mb-2">
              Selected Artifacts
            </p>
            <h2
              className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#EEF4FA]"
              style={{ textWrap: 'balance' }}
            >
              Interactive 3D Case Studies
            </h2>
          </div>

          {/* Interactive Filter Segmented Control */}
          <div
            role="tablist"
            aria-label="Filter portfolio projects"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg border border-white/10 bg-[#0A0D12]"
          >
            {FILTERS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12] ${
                    active
                      ? 'bg-[#A3FF12] text-[#050608] font-semibold'
                      : 'text-[#94A3B8] hover:text-[#EEF4FA]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Project Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleProjects.map((project, idx) => {
            const isActiveInStage = activeModel === project.id;
            return (
              <motion.article
                key={project.id}
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: prefersReduced ? 0 : idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`group flex flex-col justify-between rounded-2xl border p-7 transition-colors duration-200 ${
                  isActiveInStage
                    ? 'border-[#A3FF12]/55 bg-[#0C1016]/95'
                    : 'border-white/10 bg-[#090B10]/94 hover:border-white/25'
                }`}
              >
                <div>
                  {/* Unboxed Metadata with Typographic Separators (Zero Pills) */}
                  <div className="flex items-center justify-between gap-4 text-xs text-[#94A3B8] mb-4">
                    <div className="flex items-center gap-2 font-mono-tabular">
                      <span className="text-[#A3FF12] font-medium">{project.number}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.year}</span>
                    </div>
                    {isActiveInStage && (
                      <span className="text-xs font-medium text-[#A3FF12]">
                        Active in Viewport
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-2xl font-semibold tracking-tight text-[#EEF4FA] mb-3">
                    {project.title}
                  </h3>

                  <p className="text-sm text-[#94A3B8] leading-relaxed mb-5">
                    {project.summary}
                  </p>

                  <p className="font-mono-tabular text-xs text-[#64748B] mb-6">
                    {project.stack}
                  </p>
                </div>

                <div className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-6">
                    {project.metrics.map((m) => (
                      <div key={m.label}>
                        <div className="font-mono-tabular text-sm font-semibold text-[#EEF4FA]">
                          {m.value}
                        </div>
                        <div className="text-xs text-[#64748B]">{m.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onInspectProjectModel(project.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#A3FF12] text-[#050608] text-xs font-semibold hover:bg-[#b8ff47] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12]"
                    >
                      <Box className="h-3.5 w-3.5" />
                      Launch 3D
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectCaseStudy(project)}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-white/12 text-xs font-medium text-[#EEF4FA] hover:bg-white/5 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3FF12]"
                    >
                      Details
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
