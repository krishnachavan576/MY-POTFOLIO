import { Maximize2, RotateCcw } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { ModelId, ShaderControlsState } from '../types/portfolio';

interface ShaderLabSectionProps {
  controls: ShaderControlsState;
  onChange: (next: Partial<ShaderControlsState>) => void;
  onReset: () => void;
  onOpenInspector: () => void;
}

const MODEL_OPTIONS: { id: ModelId; label: string }[] = [
  { id: 'aether', label: 'Aether Core' },
  { id: 'chronos', label: 'Chronos Synth' },
  { id: 'aerovane', label: 'AeroVane Drone' },
  { id: 'lumina', label: 'Lumina Terrain' },
  { id: 'monolith', label: 'Monolith Pavilion' },
];

const HUE_OPTIONS: { id: ShaderControlsState['accentHue']; label: string; hex: string }[] = [
  { id: 'lime', label: 'Neon Lime', hex: '#A3FF12' },
  { id: 'frost', label: 'Frost White', hex: '#EEF4FA' },
  { id: 'emerald', label: 'Verdant', hex: '#22C55E' },
];

export function ShaderLabSection({
  controls,
  onChange,
  onReset,
  onOpenInspector,
}: ShaderLabSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section id="shader-lab" className="relative py-24 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Interactive Shader & Kinematics Console */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#090B10]/94 p-7 md:p-8"
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-medium text-[#A3FF12] tracking-wide mb-1.5">
                  Real-Time WebGL Pipeline
                </p>
                <h2
                  className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#EEF4FA]"
                  style={{ textWrap: 'balance' }}
                >
                  Interactive Shader & Kinematics Lab
                </h2>
              </div>

              <button
                type="button"
                onClick={onReset}
                title="Reset shader uniforms"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/10 text-xs font-medium text-[#94A3B8] hover:text-[#EEF4FA] hover:bg-white/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            {/* Active 3D Model Selector */}
            <div className="mb-6">
              <div className="text-xs font-medium text-[#94A3B8] mb-2.5">
                Active Procedural 3D Rig
              </div>
              <div className="flex flex-wrap gap-1.5 p-1 rounded-lg border border-white/10 bg-[#050608]">
                {MODEL_OPTIONS.map((m) => {
                  const active = controls.activeModel === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChange({ activeModel: m.id })}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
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
            </div>

            {/* Shader Uniforms Sliders */}
            <div className="space-y-5 mb-6">
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="shader-freq" className="font-medium text-[#EEF4FA]">
                    GLSL Wave Frequency
                  </label>
                  <span className="font-mono-tabular text-[#A3FF12]">
                    {controls.frequency.toFixed(2)} Hz
                  </span>
                </div>
                <input
                  id="shader-freq"
                  type="range"
                  min="0.6"
                  max="4.2"
                  step="0.05"
                  value={controls.frequency}
                  onChange={(e) => onChange({ frequency: parseFloat(e.target.value) })}
                  className="w-full accent-[#A3FF12] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="shader-amp" className="font-medium text-[#EEF4FA]">
                    Vertex Displacement Amplitude
                  </label>
                  <span className="font-mono-tabular text-[#A3FF12]">
                    {controls.amplitude.toFixed(2)} m
                  </span>
                </div>
                <input
                  id="shader-amp"
                  type="range"
                  min="0"
                  max="0.65"
                  step="0.01"
                  value={controls.amplitude}
                  onChange={(e) => onChange({ amplitude: parseFloat(e.target.value) })}
                  className="w-full accent-[#A3FF12] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="explode-slider" className="font-medium text-[#EEF4FA]">
                    Exploded Assembly Separation
                  </label>
                  <span className="font-mono-tabular text-[#A3FF12]">
                    {Math.round(controls.explode * 100)}%
                  </span>
                </div>
                <input
                  id="explode-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={controls.explode}
                  onChange={(e) => onChange({ explode: parseFloat(e.target.value) })}
                  className="w-full accent-[#A3FF12] cursor-pointer"
                />
              </div>
            </div>

            {/* Shader Palette & Toggles */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-white/10">
              <div className="flex items-center gap-2">
                {HUE_OPTIONS.map((hue) => {
                  const active = controls.accentHue === hue.id;
                  return (
                    <button
                      key={hue.id}
                      type="button"
                      onClick={() => onChange({ accentHue: hue.id })}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'border-[#A3FF12] bg-[#0F141B] text-[#EEF4FA]'
                          : 'border-white/10 bg-[#050608] text-[#94A3B8] hover:text-[#EEF4FA]'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: hue.hex }}
                      />
                      {hue.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChange({ wireframe: !controls.wireframe })}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    controls.wireframe
                      ? 'border-[#A3FF12] bg-[#A3FF12] text-[#050608] font-semibold'
                      : 'border-white/10 text-[#94A3B8] hover:text-[#EEF4FA]'
                  }`}
                >
                  Wireframe
                </button>

                <button
                  type="button"
                  onClick={onOpenInspector}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#EEF4FA] text-[#050608] text-xs font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Fullscreen
                </button>
              </div>
            </div>
          </motion.div>

          {/* Right Open Space for Unobstructed 3D Stage */}
          <div className="lg:col-span-6 hidden lg:flex flex-col items-end justify-center min-h-[420px] pointer-events-none">
            <div className="pointer-events-auto max-w-xs rounded-xl border border-white/10 bg-[#090B10]/90 p-5">
              <p className="text-xs font-medium text-[#A3FF12] mb-1">
                Tip: Live Shader Uniforms
              </p>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Switch to <strong className="text-[#EEF4FA]">Aether Core</strong> or{' '}
                <strong className="text-[#EEF4FA]">Lumina Terrain</strong> to see
                frequency and amplitude mutate the GLSL vertex shader in real time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
