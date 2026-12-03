import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ModelId, ShaderControlsState } from '../types/portfolio';
import {
  BuiltModelBundle,
  buildAeroVaneDroneGroup,
  buildAetherSculptureGroup,
  buildChronosSynthGroup,
  buildLuminaTerrainGroup,
  buildMonolithArchiveGroup,
} from './models';
import { createContactShadowTexture } from './proceduralTextures';
import { ACCENT_PALETTES } from './shaders';

// Pre-allocated math helpers (zero GC in render loop)
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _explodeTarget = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export interface StageCallbacks {
  onHoverPart?: (label: string | null) => void;
  onContextLost?: (lost: boolean) => void;
}

export class PortfolioStage {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private clock: THREE.Clock;
  private isSoftwareGl: boolean;
  private frameId = 0;
  private disposed = false;

  private modelRoot: THREE.Group;
  private modelBundles = new Map<ModelId, BuiltModelBundle>();
  private activeModelId: ModelId = 'aether';
  private modelScaleProgress = 1;

  private ambientField: THREE.InstancedMesh;
  private contactShadow: THREE.Mesh;
  private contactShadowTex: THREE.CanvasTexture;
  private envRT: THREE.WebGLRenderTarget;

  private raycaster = new THREE.Raycaster();
  private lastRaycastMs = 0;
  private lastHoveredLabel: string | null = null;

  private pointerNorm = new THREE.Vector2(0, 0);
  private scrollProgress = 0;
  private inspectMode = false;
  private reducedMotion = false;
  private userControlsActive = false;

  private shaderState: ShaderControlsState = {
    activeModel: 'aether',
    frequency: 1.8,
    amplitude: 0.22,
    accentHue: 'lime',
    explode: 0,
    wireframe: false,
    autoRotate: true,
  };

  private callbacks: StageCallbacks;

  constructor(
    container: HTMLElement,
    initialState: ShaderControlsState,
    callbacks: StageCallbacks = {},
  ) {
    this.container = container;
    this.shaderState = { ...initialState };
    this.activeModelId = initialState.activeModel;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050608);
    this.scene.fog = new THREE.FogExp2(0x050608, 0.042);

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    this.camera.position.set(0.4, 1.15, 6.2);

    // Mandatory studio environment reflection map on every device
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // 3-Point Frost White & Neon Lime Studio Rig
    const hemiLight = new THREE.HemisphereLight(0xeef4fa, 0x050608, 0.8);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf1f5f9, 2.25);
    keyLight.position.set(4.5, 6.5, 4.0);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    const d = 4.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa3ff12, 1.25);
    rimLight.position.set(-5.0, 2.5, -4.5);
    this.scene.add(rimLight);

    // Soft radial contact shadow plane
    this.contactShadowTex = createContactShadowTexture();
    const shadowPlaneGeo = new THREE.PlaneGeometry(5.6, 5.6);
    shadowPlaneGeo.rotateX(-Math.PI / 2);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: this.contactShadowTex,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    this.contactShadow = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    this.contactShadow.position.y = -2.15;
    this.scene.add(this.contactShadow);

    // Ambient spatial particle dust (InstancedMesh)
    const dustCount = 160;
    const dustGeo = new THREE.OctahedronGeometry(0.024, 0);
    const dustMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.5,
      metalness: 0.6,
    });
    this.ambientField = new THREE.InstancedMesh(dustGeo, dustMat, dustCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < dustCount; i++) {
      const radius = 5.5 + (i % 7) * 1.4;
      const angle = i * 2.39996;
      const y = ((i % 23) - 11) * 0.42;
      dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius - 2.0);
      dummy.scale.setScalar(0.5 + (i % 4) * 0.25);
      dummy.updateMatrix();
      this.ambientField.setMatrixAt(i, dummy.matrix);
    }
    this.ambientField.instanceMatrix.needsUpdate = true;
    this.ambientField.computeBoundingSphere();
    this.scene.add(this.ambientField);

    // Build all 5 procedural 3D models
    this.modelRoot = new THREE.Group();
    this.scene.add(this.modelRoot);
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    const builders: Record<ModelId, () => BuiltModelBundle> = {
      aether: () => buildAetherSculptureGroup(maxAniso, this.isSoftwareGl),
      chronos: () => buildChronosSynthGroup(maxAniso, this.isSoftwareGl),
      aerovane: () => buildAeroVaneDroneGroup(maxAniso, this.isSoftwareGl),
      lumina: () => buildLuminaTerrainGroup(),
      monolith: () => buildMonolithArchiveGroup(maxAniso, this.isSoftwareGl),
    };

    (Object.keys(builders) as ModelId[]).forEach((id) => {
      const built = builders[id]();
      built.group.visible = id === this.activeModelId;
      this.modelRoot.add(built.group);
      this.modelBundles.set(id, built);
    });

    // OrbitControls (interactive when inspecting or dragging canvas)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.minDistance = 3.2;
    this.controls.maxDistance = 10.5;
    this.controls.enabled = false;

    this.controls.addEventListener('start', () => {
      this.userControlsActive = true;
    });

    // Layer 1 for interactive raycast inspection
    this.raycaster.layers.set(1);

    // Pre-compile shaders on hardware GPUs
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.clock = new THREE.Clock();
    this.bindEvents();
    this.applyShaderUniforms();
    this.tick();
  }

  private onResize = () => {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
  };

  private onPointerMove = (event: PointerEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.pointerNorm.set(nx, ny);

    if (!this.inspectMode) {
      if (this.lastHoveredLabel !== null) {
        this.lastHoveredLabel = null;
        this.callbacks.onHoverPart?.(null);
      }
      return;
    }

    const now = performance.now();
    if (now - this.lastRaycastMs < 48) return;
    this.lastRaycastMs = now;

    const bundle = this.modelBundles.get(this.activeModelId);
    if (!bundle) return;

    _pointerNdc.set(nx, ny);
    this.raycaster.setFromCamera(_pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(bundle.raycastTargets, true);

    let label: string | null = null;
    if (hits.length > 0) {
      let obj: THREE.Object3D | null = hits[0].object;
      while (obj && !obj.userData.partLabel) {
        obj = obj.parent;
      }
      if (obj?.userData.partLabel) {
        label = String(obj.userData.partLabel);
      }
    }

    if (label !== this.lastHoveredLabel) {
      this.lastHoveredLabel = label;
      this.callbacks.onHoverPart?.(label);
    }
    this.renderer.domElement.style.cursor = label ? 'pointer' : 'grab';
  };

  private onContextLost = (event: Event) => {
    event.preventDefault();
    this.callbacks.onContextLost?.(true);
  };

  private onContextRestored = () => {
    this.callbacks.onContextLost?.(false);
  };

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.addEventListener(
      'webglcontextrestored',
      this.onContextRestored,
    );
  }

  public setScrollProgress(progress: number) {
    this.scrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  public setInspectMode(enabled: boolean) {
    this.inspectMode = enabled;
    this.controls.enabled = enabled;
    this.controls.enableZoom = enabled;
    this.controls.autoRotate = enabled && this.shaderState.autoRotate && !this.isSoftwareGl;
    this.controls.autoRotateSpeed = 1.2;
    this.renderer.domElement.style.cursor = enabled ? 'grab' : 'default';

    if (!enabled) {
      this.userControlsActive = false;
      this.lastHoveredLabel = null;
      this.callbacks.onHoverPart?.(null);
    } else {
      // Smoothly frame the object at center for inspection
      this.userControlsActive = false;
    }
  }

  public resetCamera() {
    this.userControlsActive = false;
    this.controls.target.set(0, 0, 0);
    this.camera.position.set(0.4, 1.15, 5.8);
    this.controls.update();
  }

  public updateControlsState(next: ShaderControlsState) {
    const modelChanged = next.activeModel !== this.activeModelId;
    this.shaderState = { ...next };

    if (modelChanged) {
      this.activeModelId = next.activeModel;
      this.modelBundles.forEach((bundle, id) => {
        bundle.group.visible = id === this.activeModelId;
      });
      this.modelScaleProgress = 0.72;
      this.lastHoveredLabel = null;
      this.callbacks.onHoverPart?.(null);
    }

    if (this.inspectMode) {
      this.controls.autoRotate = next.autoRotate && !this.isSoftwareGl;
    }

    this.applyShaderUniforms();
  }

  private applyShaderUniforms() {
    const palette = ACCENT_PALETTES[this.shaderState.accentHue];

    this.modelBundles.forEach((bundle) => {
      bundle.shaderMaterials.forEach((mat) => {
        if (mat.uniforms.uFrequency) {
          mat.uniforms.uFrequency.value = this.shaderState.frequency;
        }
        if (mat.uniforms.uAmplitude) {
          mat.uniforms.uAmplitude.value = this.shaderState.amplitude;
        }
        if (mat.uniforms.uBaseColor) {
          mat.uniforms.uBaseColor.value.copy(palette.base);
        }
        if (mat.uniforms.uPrimaryColor) {
          mat.uniforms.uPrimaryColor.value.copy(palette.primary);
        }
        if (mat.uniforms.uSecondaryColor) {
          mat.uniforms.uSecondaryColor.value.copy(palette.secondary);
        }
        mat.wireframe = this.shaderState.wireframe;
      });

      bundle.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh && !(obj.material instanceof THREE.ShaderMaterial)) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if ('wireframe' in m) {
              (m as THREE.MeshStandardMaterial).wireframe = this.shaderState.wireframe;
            }
          });
        }
      });
    });
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.reducedMotion ? 0 : this.clock.getElapsedTime();
    const activeBundle = this.modelBundles.get(this.activeModelId);

    // 1. Update custom shader uniforms
    if (activeBundle) {
      activeBundle.shaderMaterials.forEach((mat) => {
        if (mat.uniforms.uTime) mat.uniforms.uTime.value = elapsed;
        if (mat.uniforms.uScroll) mat.uniforms.uScroll.value = this.scrollProgress;
        if (mat.uniforms.uPointer) {
          mat.uniforms.uPointer.value.lerp(this.pointerNorm, 0.08);
        }
      });

      // 2. Smoothly animate sub-assemblies (rotors, gimbals, constellations)
      if (!this.reducedMotion) {
        activeBundle.animatedParts.forEach((part) => {
          part.object.rotation[part.axis] += part.speed * delta;
        });
      }

      // 3. Frame-rate independent exploded view separation
      const explodeVal = this.shaderState.explode;
      activeBundle.explodableParts.forEach((part) => {
        const base = part.userData.basePosition as THREE.Vector3 | undefined;
        const offset = part.userData.explodeVector as THREE.Vector3 | undefined;
        if (!base || !offset) return;
        _explodeTarget.copy(base).addScaledVector(offset, explodeVal);
        part.position.x = THREE.MathUtils.damp(part.position.x, _explodeTarget.x, 7, delta);
        part.position.y = THREE.MathUtils.damp(part.position.y, _explodeTarget.y, 7, delta);
        part.position.z = THREE.MathUtils.damp(part.position.z, _explodeTarget.z, 7, delta);
      });
    }

    // Smooth entry scale on model switch
    this.modelScaleProgress = THREE.MathUtils.damp(this.modelScaleProgress, 1, 8, delta);
    this.modelRoot.scale.setScalar(this.modelScaleProgress);

    // Ambient dust drift
    if (!this.reducedMotion) {
      this.ambientField.rotation.y = elapsed * 0.025;
    }

    // 4. Camera & Model Scroll Choreography vs Interactive Inspect Mode
    if (this.inspectMode) {
      if (!this.userControlsActive) {
        _targetCamPos.set(0.35, 1.05, 5.75);
        _targetLookAt.set(0, 0, 0);
        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _targetCamPos.x, 5, delta);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _targetCamPos.y, 5, delta);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _targetCamPos.z, 5, delta);
        this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, _targetLookAt.x, 6, delta);
        this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, _targetLookAt.y, 6, delta);
        this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, _targetLookAt.z, 6, delta);
      }
      this.modelRoot.position.x = THREE.MathUtils.damp(this.modelRoot.position.x, 0, 6, delta);
      this.modelRoot.position.y = THREE.MathUtils.damp(this.modelRoot.position.y, 0, 6, delta);
      this.controls.update();
    } else {
      const s = this.scrollProgress;
      // Hero -> Work -> Shader Lab -> About -> Contact camera waypoints
      const targetX = Math.sin(s * Math.PI * 1.4) * 1.5;
      const targetY = 0.9 - s * 0.65 + this.pointerNorm.y * 0.25;
      const targetZ = 6.2 - Math.sin(s * Math.PI) * 1.15;

      // Offset sculpture toward right on hero, center on Shader Lab, subtle left on Work
      const stageOffsetX = s < 0.25 ? 1.35 * (1 - s * 2) : s < 0.6 ? -1.1 : 1.15;

      this.modelRoot.position.x = THREE.MathUtils.damp(this.modelRoot.position.x, stageOffsetX, 4.5, delta);
      this.modelRoot.position.y = THREE.MathUtils.damp(
        this.modelRoot.position.y,
        this.reducedMotion ? 0 : Math.sin(elapsed * 0.9) * 0.08,
        4.5,
        delta,
      );

      if (this.shaderState.autoRotate && !this.reducedMotion) {
        this.modelRoot.rotation.y += delta * 0.22;
      }
      this.modelRoot.rotation.x = THREE.MathUtils.damp(
        this.modelRoot.rotation.x,
        this.pointerNorm.y * 0.14 + s * 0.25,
        4,
        delta,
      );

      this.camera.position.x = THREE.MathUtils.damp(
        this.camera.position.x,
        targetX + this.pointerNorm.x * 0.35,
        4,
        delta,
      );
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, targetY, 4, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, targetZ, 4, delta);
      this.camera.lookAt(this.modelRoot.position.x * 0.25, 0, 0);
    }

    this.contactShadow.position.x = this.modelRoot.position.x;

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointerMove);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.removeEventListener(
      'webglcontextrestored',
      this.onContextRestored,
    );

    this.controls.dispose();
    this.modelBundles.forEach((bundle) => {
      bundle.disposables.geometries.forEach((g) => g.dispose());
      bundle.disposables.materials.forEach((m) => m.dispose());
      bundle.disposables.textures.forEach((t) => t.dispose());
    });

    this.ambientField.geometry.dispose();
    (this.ambientField.material as THREE.Material).dispose();
    this.contactShadow.geometry.dispose();
    (this.contactShadow.material as THREE.Material).dispose();
    this.contactShadowTex.dispose();
    this.envRT.dispose();

    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
