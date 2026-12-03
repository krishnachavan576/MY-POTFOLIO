import * as THREE from 'three';

export interface AccentPalette {
  primary: THREE.Color;
  secondary: THREE.Color;
  base: THREE.Color;
}

export const ACCENT_PALETTES: Record<'lime' | 'frost' | 'emerald', AccentPalette> = {
  lime: {
    base: new THREE.Color('#090C11'),
    primary: new THREE.Color('#A3FF12'),
    secondary: new THREE.Color('#E2ECF7'),
  },
  frost: {
    base: new THREE.Color('#090C11'),
    primary: new THREE.Color('#EEF4FA'),
    secondary: new THREE.Color('#A3FF12'),
  },
  emerald: {
    base: new THREE.Color('#060E0B'),
    primary: new THREE.Color('#22C55E'),
    secondary: new THREE.Color('#A3FF12'),
  },
};

export function createAetherCoreShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uFrequency: { value: 1.8 },
      uAmplitude: { value: 0.22 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uBaseColor: { value: ACCENT_PALETTES.lime.base.clone() },
      uPrimaryColor: { value: ACCENT_PALETTES.lime.primary.clone() },
      uSecondaryColor: { value: ACCENT_PALETTES.lime.secondary.clone() },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uFrequency;
      uniform float uAmplitude;
      uniform float uScroll;
      uniform vec2 uPointer;

      varying vec3 vNormal;
      varying vec3 vWorldPosition;
      varying float vDisplacement;
      varying vec2 vUv;

      // Compact 3D harmonic wave noise for deterministic smooth displacement
      float waveField(vec3 p, float t) {
        float n = sin(p.x * uFrequency + t * 1.15)
                * cos(p.y * uFrequency * 1.15 - t * 0.9)
                * sin(p.z * uFrequency * 0.95 + t * 0.75);
        float harmonic = sin((p.x + p.y) * uFrequency * 1.8 - t * 1.6) * 0.45;
        float ripple = sin(length(p.xy - uPointer * 1.2) * 5.0 - t * 2.4) * 0.18;
        return n + harmonic + ripple;
      }

      void main() {
        vUv = uv;
        float scrollBoost = 1.0 + sin(uScroll * 3.14159) * 0.45;
        float disp = waveField(position, uTime) * uAmplitude * scrollBoost;
        vDisplacement = disp;

        // Approximate displaced normal via finite differences along tangent directions
        float eps = 0.04;
        vec3 px = position + vec3(eps, 0.0, 0.0);
        vec3 py = position + vec3(0.0, eps, 0.0);
        vec3 pz = position + vec3(0.0, 0.0, eps);

        float dx = waveField(px, uTime) - waveField(position - vec3(eps, 0.0, 0.0), uTime);
        float dy = waveField(py, uTime) - waveField(position - vec3(0.0, eps, 0.0), uTime);
        float dz = waveField(pz, uTime) - waveField(position - vec3(0.0, 0.0, eps), uTime);
        vec3 grad = vec3(dx, dy, dz) * (uAmplitude * scrollBoost / (2.0 * eps));

        vec3 displaced = position + normal * disp;
        vec3 perturbedNormal = normalize(normal - grad * 0.55);

        vNormal = normalize(normalMatrix * perturbedNormal);
        vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
        vWorldPosition = worldPos.xyz;

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uBaseColor;
      uniform vec3 uPrimaryColor;
      uniform vec3 uSecondaryColor;
      uniform float uTime;

      varying vec3 vNormal;
      varying vec3 vWorldPosition;
      varying float vDisplacement;
      varying vec2 vUv;

      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorldPosition);
        vec3 n = normalize(vNormal);

        // Crisp Fresnel rim highlight
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 2.6);

        // Directional studio key reflection approximation
        vec3 keyDir = normalize(vec3(0.6, 0.85, 0.5));
        float diffuse = max(dot(n, keyDir), 0.0);
        vec3 halfVec = normalize(keyDir + viewDir);
        float spec = pow(max(dot(n, halfVec), 0.0), 42.0);

        float crest = smoothstep(-0.18, 0.28, vDisplacement);
        vec3 surface = mix(uBaseColor, uSecondaryColor * 0.42, crest * 0.65);
        surface += uBaseColor * diffuse * 0.6;
        surface = mix(surface, uPrimaryColor, fresnel * 0.85);
        surface += mix(uPrimaryColor, vec3(1.0), 0.45) * spec * 0.9;

        // Subtle topographic micro-bands across elevation
        float bands = smoothstep(0.92, 0.99, abs(sin(vDisplacement * 28.0 + uTime * 0.5)));
        surface += uPrimaryColor * bands * 0.25;

        gl_FragColor = vec4(surface, 1.0);
      }
    `,
  });
}

export function createTopographicTerrainShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uFrequency: { value: 2.0 },
      uAmplitude: { value: 0.42 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uBaseColor: { value: ACCENT_PALETTES.lime.base.clone() },
      uPrimaryColor: { value: ACCENT_PALETTES.lime.primary.clone() },
      uSecondaryColor: { value: ACCENT_PALETTES.lime.secondary.clone() },
    },
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uFrequency;
      uniform float uAmplitude;
      uniform vec2 uPointer;

      varying float vElevation;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vWorldPos;

      float heightAt(vec2 p) {
        float w1 = sin(p.x * uFrequency + uTime * 0.9) * cos(p.y * uFrequency * 0.9 - uTime * 0.7);
        float w2 = sin((p.x * 0.7 - p.y * 1.1) * uFrequency * 1.6 + uTime * 1.2) * 0.45;
        float dist = length(p - uPointer * 1.8);
        float pointerWave = sin(dist * 5.0 - uTime * 2.5) * exp(-dist * 0.65) * 0.5;
        return (w1 + w2 + pointerWave) * uAmplitude;
      }

      void main() {
        vUv = uv;
        vec3 pos = position;
        float h = heightAt(pos.xz);
        pos.y += h;
        vElevation = h;

        float eps = 0.04;
        float hx = heightAt(pos.xz + vec2(eps, 0.0)) - heightAt(pos.xz - vec2(eps, 0.0));
        float hz = heightAt(pos.xz + vec2(0.0, eps)) - heightAt(pos.xz - vec2(0.0, eps));
        vec3 calcNormal = normalize(vec3(-hx, 2.0 * eps, -hz));

        vNormal = normalize(normalMatrix * calcNormal);
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;

        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uBaseColor;
      uniform vec3 uPrimaryColor;
      uniform vec3 uSecondaryColor;
      uniform float uAmplitude;

      varying float vElevation;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vWorldPos;

      void main() {
        float normH = clamp((vElevation / max(uAmplitude, 0.05)) * 0.5 + 0.5, 0.0, 1.0);

        // Anti-aliased analytical contour isolines using screen-space derivatives
        float contourScale = 14.0;
        float coord = vElevation * contourScale;
        float grid = abs(fract(coord - 0.5) - 0.5) / max(fwidth(coord), 0.0001);
        float line = 1.0 - min(grid, 1.0);

        vec3 lowCol = uBaseColor * 0.85;
        vec3 midCol = mix(uBaseColor, uSecondaryColor * 0.55, 0.55);
        vec3 highCol = mix(midCol, uPrimaryColor, 0.72);
        vec3 col = mix(lowCol, highCol, smoothstep(0.15, 0.92, normH));

        // Add subtle directional shading
        vec3 lightDir = normalize(vec3(0.5, 0.8, 0.4));
        float diff = max(dot(normalize(vNormal), lightDir), 0.0);
        col *= (0.65 + diff * 0.55);

        // Crisp contour lines
        vec3 lineCol = mix(uSecondaryColor, uPrimaryColor, normH);
        col = mix(col, lineCol, line * 0.78);

        // Soft edge fade near plinth boundary
        float edgeDist = max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)) * 2.0;
        float border = smoothstep(0.92, 1.0, edgeDist);
        col = mix(col, vec3(0.06, 0.07, 0.1), border);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}
