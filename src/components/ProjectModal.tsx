import { Box, X } from 'lucide-react';
import { useEffect } from 'react';
import { ModelId, ProjectItem } from '../types/portfolio';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onLaunchModel: (modelId: Exclude<ModelId, 'aether'>) => void;
}

export function ProjectModal({
  project,
  onClose,
  onLaunchModel,
}: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 md:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#090B10] p-6 md:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#94A3B8] font-mono-tabular mb-2">
              <span className="text-[#A3FF12]">{project.number}</span>
              <span aria-hidden="true">·</span>
              <span>{project.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{project.year}</span>
            </div>
            <h3
              id="modal-project-title"
              className="font-display text-2xl md:text-3xl font-semibold text-[#EEF4FA]"
            >
              {project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 text-[#94A3B8] hover:text-[#EEF4FA] hover:bg-white/5 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="py-6 space-y-5 text-sm">
          <div>
            <h4 className="text-xs font-medium text-[#A3FF12] mb-1.5">Overview</h4>
            <p className="text-[#CBD5E1] leading-relaxed">{project.summary}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <h4 className="text-xs font-medium text-[#A3FF12] mb-1.5">
                Engineering Challenge
              </h4>
              <p className="text-[#94A3B8] leading-relaxed">{project.challenge}</p>
            </div>

            <div>
              <h4 className="text-xs font-medium text-[#A3FF12] mb-1.5">
                Procedural Solution
              </h4>
              <p className="text-[#94A3B8] leading-relaxed">{project.solution}</p>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#050608] p-4">
            <h4 className="text-xs font-medium text-[#EEF4FA] mb-1">
              Shader & Rendering Architecture
            </h4>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              {project.shaderNotes}
            </p>
          </div>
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

          <button
            type="button"
            onClick={() => {
              onLaunchModel(project.id);
              onClose();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#A3FF12] text-[#050608] text-xs font-semibold hover:bg-[#b8ff47] transition-colors cursor-pointer"
          >
            <Box className="h-4 w-4" />
            Load in 3D Inspector
          </button>
        </div>
      </div>
    </div>
  );
}
