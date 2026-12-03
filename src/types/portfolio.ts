export type ModelId = 'aether' | 'chronos' | 'aerovane' | 'lumina' | 'monolith';

export type ProjectCategory = 'all' | 'hardware' | 'shaders' | 'architecture';

export interface ProjectItem {
  id: Exclude<ModelId, 'aether'>;
  number: string;
  title: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  year: string;
  stack: string;
  summary: string;
  challenge: string;
  solution: string;
  metrics: { label: string; value: string }[];
  shaderNotes: string;
}

export interface ShaderControlsState {
  activeModel: ModelId;
  frequency: number;
  amplitude: number;
  accentHue: 'lime' | 'frost' | 'emerald';
  explode: number;
  wireframe: boolean;
  autoRotate: boolean;
}

export interface CapabilityItem {
  index: string;
  title: string;
  description: string;
  tools: string;
}
