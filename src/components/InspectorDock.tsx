import { ChevronDown, ChevronUp, RotateCcw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ModelId, ShaderControlsState } from '../types/portfolio';

interface InspectorDockProps {
  controls: ShaderControlsState;
  hoveredPart: string | null;
  onChange: (next: Partial<ShaderControlsState>) => void;
  onResetCamera: () => void;
  onExit: () => void;
}

const MODELS: { id: ModelId; label: string }[] = [
  { id: 'aether', label: 'Aether Core' },
  { id: 'chronos', label: 'Chronos Synth' },
  { id: 'aerovane', label: 'AeroVane' },
  { id: 'lumina', label: 'Lumina' },
  { id: 'monolith', label: 'Monolith' },
];

export function InspectorDock({
  controls,
  hoveredPart,
  onChange,
  onResetCamera,
  onExit,
}: InspectorDockProps) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        setCollapsed((prev) => !prev);
      } else if (e.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onExit]);

  return (
    <>
      {/* Top-Left Minimal Spec Readout (no mid-left/mid-right clutter) */}
      <div className="fixed top-20 left-6 z-30 pointer-events-none">
        <div className="inline-flex flex-col rounded-xl border border-white/12 bg-[#090B10]/94 px-4 py-2.5">
          <span className="text-xs font-medium text-[#A3FF12]">
            Interactive 3D Inspector · Drag to orbit · Scroll to zoom
          </span>
          <span className="text-xs text-[#EEF4FA] mt-0.5">
            {hoveredPart ? `Part: ${hoveredPart}` : 'Hover any sub-assembly to inspect'}
          </span>
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div
        className="fixed bottom-5 left-1/2 z-30 -translate-x-1/2 transition-transform duration-300 ease-out"
        style={{
          width: 'min(920px, 94vw)',
          transform: collapsed
            ? 'translate(-50%, calc(100% - 34px))'
            : 'translate(-50%, 0)',
        }}
      >
        <div className="flex justify-center mb-1.5">
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/12 bg-[#0A0D12]/95 px-3.5 py-1 text-xs font-medium text-[#94A3B8] hover:text-[#EEF4FA] cursor-pointer"
          >
            {collapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                Show Controls (H)
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                Hide Controls (H)
              </>
            )}
          </button>
        </div>

        <div className="rounded-2xl border border-white/12 bg-[#090B10]/96 p-4 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Model Switcher */}
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#050608] p-1">
              {MODELS.map((m) => {
                const active = controls.activeModel === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChange({ activeModel: m.id })}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#A3FF12] text-[#050608] font-semibold'
                        : 'text-[#94A3B8] hover:text-[#EEF4FA]'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            {/* Sliders */}
            <div className="flex flex-wrap items-center gap-5">
              <label className="flex items-center gap-2.5 text-xs text-[#94A3B8]">
                <span className="whitespace-nowrap">Explode</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={controls.explode}
                  onChange={(e) => onChange({ explode: parseFloat(e.target.value) })}
                  className="w-24 accent-[#A3FF12] cursor-pointer"
                />
              </label>

              <label className="flex items-center gap-2.5 text-xs text-[#94A3B8]">
                <span className="whitespace-nowrap">Shader</span>
                <input
                  type="range"
                  min="0"
                  max="0.65"
                  step="0.01"
                  value={controls.amplitude}
                  onChange={(e) => onChange({ amplitude: parseFloat(e.target.value) })}
                  className="w-24 accent-[#A3FF12] cursor-pointer"
                />
              </label>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChange({ wireframe: !controls.wireframe })}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  controls.wireframe
                    ? 'border-[#A3FF12] bg-[#A3FF12] text-[#050608] font-semibold'
                    : 'border-white/12 text-[#94A3B8] hover:text-[#EEF4FA]'
                }`}
              >
                Wireframe
              </button>

              <button
                type="button"
                onClick={() => onChange({ autoRotate: !controls.autoRotate })}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  controls.autoRotate
                    ? 'border-white/25 bg-white/10 text-[#EEF4FA]'
                    : 'border-white/12 text-[#94A3B8] hover:text-[#EEF4FA]'
                }`}
              >
                Auto-Orbit
              </button>

              <button
                type="button"
                onClick={onResetCamera}
                title="Reset Camera"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 text-[#94A3B8] hover:text-[#EEF4FA] hover:bg-white/5 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={onExit}
                title="Exit 3D Inspector"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 text-[#94A3B8] hover:text-[#EEF4FA] hover:bg-white/5 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
