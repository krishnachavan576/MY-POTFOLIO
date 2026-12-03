/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { HeroSection } from './components/HeroSection';
import { InspectorDock } from './components/InspectorDock';
import { Navbar } from './components/Navbar';
import { ProjectModal } from './components/ProjectModal';
import { ShaderLabSection } from './components/ShaderLabSection';
import { WorkShowcase } from './components/WorkShowcase';
import { PortfolioStage } from './three/PortfolioStage';
import { ModelId, ProjectItem, ShaderControlsState } from './types/portfolio';

const DEFAULT_CONTROLS: ShaderControlsState = {
  activeModel: 'aether',
  frequency: 1.8,
  amplitude: 0.22,
  accentHue: 'lime',
  explode: 0,
  wireframe: false,
  autoRotate: true,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<PortfolioStage | null>(null);

  const [controls, setControls] = useState<ShaderControlsState>(DEFAULT_CONTROLS);
  const [inspectMode, setInspectMode] = useState(false);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  // Initialize Three.js WebGL Stage once
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    let stage: PortfolioStage | null = null;
    try {
      stage = new PortfolioStage(container, DEFAULT_CONTROLS, {
        onHoverPart: (label) => setHoveredPart(label),
        onContextLost: (lost) => setContextLost(lost),
      });
      stageRef.current = stage;
    } catch {
      setContextLost(true);
    }

    const updateScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      const progress = window.scrollY / maxScroll;
      stageRef.current?.setScrollProgress(progress);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScroll);
      stage?.dispose();
      stageRef.current = null;
    };
  }, []);

  // Sync shader & model control state without tearing down WebGL context
  useEffect(() => {
    stageRef.current?.updateControlsState(controls);
  }, [controls]);

  // Sync interactive OrbitControls Inspect Mode
  useEffect(() => {
    stageRef.current?.setInspectMode(inspectMode);
  }, [inspectMode]);

  const handleControlChange = useCallback((patch: Partial<ShaderControlsState>) => {
    setControls((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetControls = useCallback(() => {
    setControls(DEFAULT_CONTROLS);
  }, []);

  const handleInspectProjectModel = useCallback(
    (modelId: Exclude<ModelId, 'aether'>) => {
      setControls((prev) => ({ ...prev, activeModel: modelId, explode: 0 }));
      setInspectMode(true);
    },
    [],
  );

  const handleResetCamera = useCallback(() => {
    stageRef.current?.resetCamera();
  }, []);

  const handleToggleInspect = useCallback(() => {
    setInspectMode((prev) => !prev);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#050608] text-[#EEF4FA] overflow-x-hidden">
      {/* Isolated Full-Viewport Three.js WebGL Stage */}
      <div
        ref={canvasMountRef}
        aria-hidden={!inspectMode}
        className={`fixed inset-0 z-0 ${
          inspectMode ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      />

      {/* Graceful WebGL Fallback Surface */}
      {contextLost && (
        <div className="fixed inset-0 z-0 flex items-center justify-center bg-[#050608] p-8 text-center">
          <div className="max-w-md rounded-2xl border border-white/10 bg-[#0A0D12] p-6">
            <p className="text-sm font-medium text-[#A3FF12] mb-1">
              WebGL Graphics Unavailable
            </p>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Your browser paused or disabled hardware 3D acceleration. The portfolio
              content remains accessible below.
            </p>
          </div>
        </div>
      )}

      {/* Subtle Vignette Readability Layer */}
      {!inspectMode && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[1] pointer-events-none bg-gradient-to-r from-[#050608]/80 via-[#050608]/30 to-transparent"
        />
      )}

      {/* Strict 3-Zone Top Bar */}
      <Navbar inspectMode={inspectMode} onToggleInspect={handleToggleInspect} />

      {/* Main Scroll Choreography Narrative */}
      <main
        className={`relative z-10 transition-opacity duration-300 ${
          inspectMode ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <HeroSection onOpenInspector={() => setInspectMode(true)} />

        <WorkShowcase
          activeModel={controls.activeModel}
          onInspectProjectModel={handleInspectProjectModel}
          onSelectCaseStudy={setSelectedProject}
        />

        <ShaderLabSection
          controls={controls}
          onChange={handleControlChange}
          onReset={handleResetControls}
          onOpenInspector={() => setInspectMode(true)}
        />

        <AboutSection />

        <ContactSection />
      </main>

      {/* Collapsible Bottom-Center 3D Inspector Dock */}
      {inspectMode && (
        <InspectorDock
          controls={controls}
          hoveredPart={hoveredPart}
          onChange={handleControlChange}
          onResetCamera={handleResetCamera}
          onExit={() => setInspectMode(false)}
        />
      )}

      {/* Case Study Detail Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onLaunchModel={handleInspectProjectModel}
      />
    </div>
  );
}
