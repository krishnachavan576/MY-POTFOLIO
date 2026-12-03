import * as THREE from 'three';
import {
  createAetherCoreShaderMaterial,
  createTopographicTerrainShaderMaterial,
} from './shaders';
import {
  createBrushedMetalRoughnessTexture,
  createOledScreenTexture,
  createTravertineTexture,
} from './proceduralTextures';

export interface BuiltModelBundle {
  group: THREE.Group;
  shaderMaterials: THREE.ShaderMaterial[];
  animatedParts: {
    object: THREE.Object3D;
    axis: 'x' | 'y' | 'z';
    speed: number;
  }[];
  explodableParts: THREE.Object3D[];
  raycastTargets: THREE.Object3D[];
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

function registerPart(
  bundle: BuiltModelBundle,
  mesh: THREE.Object3D,
  label: string,
  explodeVector: THREE.Vector3,
) {
  mesh.userData.partLabel = label;
  mesh.userData.basePosition = mesh.position.clone();
  mesh.userData.explodeVector = explodeVector;
  mesh.layers.enable(1);
  bundle.explodableParts.push(mesh);
  bundle.raycastTargets.push(mesh);
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

export function buildAetherSculptureGroup(
  maxAniso: number,
  isSoftwareGl: boolean,
): BuiltModelBundle {
  const group = new THREE.Group();
  const bundle: BuiltModelBundle = {
    group,
    shaderMaterials: [],
    animatedParts: [],
    explodableParts: [],
    raycastTargets: [],
    disposables: { geometries: [], materials: [], textures: [] },
  };

  const brushedRoughness = createBrushedMetalRoughnessTexture(maxAniso);
  bundle.disposables.textures.push(brushedRoughness);

  // 1. Primary Silhouette: Custom GLSL Deformed Organic Core
  const coreGeo = new THREE.IcosahedronGeometry(0.95, 5);
  const coreMat = createAetherCoreShaderMaterial();
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.castShadow = true;
  group.add(coreMesh);
  bundle.shaderMaterials.push(coreMat);
  bundle.disposables.geometries.push(coreGeo);
  bundle.disposables.materials.push(coreMat);
  registerPart(bundle, coreMesh, 'Harmonic GLSL Shader Core', new THREE.Vector3(0, 0.35, 0));

  // 2. Optical Crystal Lens Collar (Frost physical glass)
  const collarGeo = new THREE.TorusGeometry(1.22, 0.065, 24, 96);
  const collarMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef4fa,
    metalness: 0.05,
    roughness: 0.08,
    transmission: isSoftwareGl ? 0 : 0.88,
    transparent: true,
    opacity: isSoftwareGl ? 0.35 : 1,
    ior: 1.55,
    thickness: 0.6,
    clearcoat: 1.0,
    depthWrite: false,
  });
  const collarMesh = new THREE.Mesh(collarGeo, collarMat);
  collarMesh.renderOrder = 2;
  collarMesh.rotation.x = Math.PI * 0.32;
  group.add(collarMesh);
  bundle.disposables.geometries.push(collarGeo);
  bundle.disposables.materials.push(collarMat);
  bundle.animatedParts.push({ object: collarMesh, axis: 'z', speed: 0.25 });
  registerPart(bundle, collarMesh, 'Optical Frost Crystal Collar', new THREE.Vector3(0, 0.8, 0.4));

  // 3. Secondary Read: Brushed Frost-Titanium Outer Gimbal Ring
  const outerRingGeo = new THREE.TorusGeometry(1.62, 0.052, 24, 108);
  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: 0xd1dae6,
    metalness: 0.94,
    roughness: 0.2,
    roughnessMap: brushedRoughness,
    anisotropy: 0.82,
    anisotropyRotation: 0.4,
  });
  const outerRing = new THREE.Mesh(outerRingGeo, titaniumMat);
  outerRing.castShadow = true;
  outerRing.rotation.set(Math.PI * 0.18, Math.PI * 0.22, 0);
  group.add(outerRing);
  bundle.disposables.geometries.push(outerRingGeo);
  bundle.disposables.materials.push(titaniumMat);
  bundle.animatedParts.push({ object: outerRing, axis: 'y', speed: 0.18 });
  registerPart(bundle, outerRing, 'Frost Titanium Gimbal', new THREE.Vector3(-0.7, 0.5, 0.3));

  // 4. Counter-Rotating Neon Lime Inner Gimbal Ring
  const innerRingGeo = new THREE.TorusGeometry(1.42, 0.036, 20, 96);
  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xa3ff12,
    emissive: 0x3b6600,
    emissiveIntensity: 0.35,
    metalness: 0.86,
    roughness: 0.18,
    clearcoat: 0.7,
  });
  const innerRing = new THREE.Mesh(innerRingGeo, brassMat);
  innerRing.castShadow = true;
  innerRing.rotation.set(-Math.PI * 0.28, 0.4, 0.3);
  group.add(innerRing);
  bundle.disposables.geometries.push(innerRingGeo);
  bundle.disposables.materials.push(brassMat);
  bundle.animatedParts.push({ object: innerRing, axis: 'x', speed: -0.22 });
  registerPart(bundle, innerRing, 'Neon Lime Phase Ring', new THREE.Vector3(0.75, -0.45, 0.3));

  // 5. Accent Detail: 4 Bevelled Matte Ceramic Stabilizer Fins (ExtrudeGeometry)
  const finShape = new THREE.Shape();
  finShape.moveTo(-0.08, -0.34);
  finShape.lineTo(0.08, -0.34);
  finShape.lineTo(0.04, 0.34);
  finShape.lineTo(-0.04, 0.34);
  finShape.closePath();

  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  finGeo.center();
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0x1c202b,
    metalness: 0.12,
    roughness: 0.62,
  });
  bundle.disposables.geometries.push(finGeo);
  bundle.disposables.materials.push(ceramicMat);

  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const fin = new THREE.Mesh(finGeo, ceramicMat);
    const radius = 1.62;
    fin.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    fin.rotation.y = -angle;
    fin.castShadow = true;
    group.add(fin);
    registerPart(
      bundle,
      fin,
      `Ceramic Stabilizer Fin 0${i + 1}`,
      new THREE.Vector3(Math.cos(angle) * 0.9, 0.25, Math.sin(angle) * 0.9),
    );
  }

  // 6. InstancedMesh Constellation of 140 Orbital Micro-Nodes
  const nodeCount = 140;
  const nodeGeo = new THREE.OctahedronGeometry(0.028, 0);
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0xa3ff12,
    emissive: 0xa3ff12,
    emissiveIntensity: 0.5,
    roughness: 0.25,
    metalness: 0.85,
  });
  const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < nodeCount; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 2.05 + (i % 5) * 0.12;
    dummy.position.set(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi) * 0.72,
      r * Math.sin(phi) * Math.sin(theta),
    );
    const s = 0.7 + (i % 4) * 0.22;
    dummy.scale.setScalar(s);
    dummy.rotation.set(i * 0.3, i * 0.5, 0);
    dummy.updateMatrix();
    nodes.setMatrixAt(i, dummy.matrix);
  }
  nodes.instanceMatrix.needsUpdate = true;
  nodes.computeBoundingSphere();
  group.add(nodes);
  bundle.disposables.geometries.push(nodeGeo);
  bundle.disposables.materials.push(nodeMat);
  bundle.animatedParts.push({ object: nodes, axis: 'y', speed: -0.09 });

  return bundle;
}

export function buildChronosSynthGroup(
  maxAniso: number,
  isSoftwareGl: boolean,
): BuiltModelBundle {
  const group = new THREE.Group();
  const bundle: BuiltModelBundle = {
    group,
    shaderMaterials: [],
    animatedParts: [],
    explodableParts: [],
    raycastTargets: [],
    disposables: { geometries: [], materials: [], textures: [] },
  };

  const oledTex = createOledScreenTexture(maxAniso);
  const brushedRoughness = createBrushedMetalRoughnessTexture(maxAniso);
  bundle.disposables.textures.push(oledTex, brushedRoughness);

  // 1. Primary Silhouette: Chamfered Anodized Aluminum Chassis
  const chassisShape = createRoundedRectShape(3.2, 1.9, 0.14);
  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  chassisGeo.center();
  const chassisMat = new THREE.MeshPhysicalMaterial({
    color: 0x222631,
    metalness: 0.88,
    roughness: 0.28,
    roughnessMap: brushedRoughness,
    anisotropy: 0.65,
  });
  const chassis = new THREE.Mesh(chassisGeo, chassisMat);
  chassis.rotation.x = -Math.PI * 0.36;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);
  bundle.disposables.geometries.push(chassisGeo);
  bundle.disposables.materials.push(chassisMat);
  registerPart(bundle, chassis, 'Anodized Aluminum Unibody', new THREE.Vector3(0, -0.5, 0));

  // Container pitched to match chassis top plane
  const deck = new THREE.Group();
  deck.rotation.x = -Math.PI * 0.36;
  group.add(deck);

  // 2. Walnut/Bronze Side Cheek Plates
  const cheekGeo = new THREE.BoxGeometry(0.14, 1.96, 0.38);
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.86,
    roughness: 0.24,
  });
  const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
  leftCheek.position.set(-1.67, 0, 0);
  const rightCheek = new THREE.Mesh(cheekGeo, cheekMat);
  rightCheek.position.set(1.67, 0, 0);
  deck.add(leftCheek, rightCheek);
  bundle.disposables.geometries.push(cheekGeo);
  bundle.disposables.materials.push(cheekMat);
  registerPart(bundle, leftCheek, 'Brushed Frost End Cheek (L)', new THREE.Vector3(-0.7, 0, 0));
  registerPart(bundle, rightCheek, 'Brushed Frost End Cheek (R)', new THREE.Vector3(0.7, 0, 0));

  // 3. Recessed OLED Waveform Display + Glass Cover
  const screenGeo = new THREE.PlaneGeometry(1.42, 0.56);
  const screenMat = new THREE.MeshStandardMaterial({
    map: oledTex,
    emissive: 0xffffff,
    emissiveMap: oledTex,
    emissiveIntensity: 0.85,
    roughness: 0.35,
    metalness: 0.05,
  });
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.set(-0.66, 0.42, 0.19);
  deck.add(screenMesh);
  bundle.disposables.geometries.push(screenGeo);
  bundle.disposables.materials.push(screenMat);
  registerPart(bundle, screenMesh, 'Procedural OLED Spectrum Panel', new THREE.Vector3(0, 0.55, 0.65));

  const glassGeo = new THREE.PlaneGeometry(1.48, 0.62);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.06,
    metalness: 0,
    transmission: isSoftwareGl ? 0 : 0.9,
    transparent: true,
    opacity: isSoftwareGl ? 0.25 : 1,
    ior: 1.5,
    clearcoat: 1,
    depthWrite: false,
  });
  const glassPane = new THREE.Mesh(glassGeo, glassMat);
  glassPane.position.set(-0.66, 0.42, 0.215);
  glassPane.renderOrder = 3;
  deck.add(glassPane);
  bundle.disposables.geometries.push(glassGeo);
  bundle.disposables.materials.push(glassMat);
  registerPart(bundle, glassPane, 'Sapphire Display Cover', new THREE.Vector3(0, 0.7, 0.95));

  // 4. LatheGeometry Precision Knurled Rotary Encoders (6 knobs)
  const knobPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.145, 0),
    new THREE.Vector2(0.145, 0.05),
    new THREE.Vector2(0.125, 0.07),
    new THREE.Vector2(0.12, 0.22),
    new THREE.Vector2(0.095, 0.24),
    new THREE.Vector2(0, 0.24),
  ];
  const knobGeo = new THREE.LatheGeometry(knobPoints, 28);
  knobGeo.rotateX(Math.PI / 2);
  const knobMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    metalness: 0.92,
    roughness: 0.2,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xa3ff12,
    emissive: 0x3b6600,
    emissiveIntensity: 0.4,
    metalness: 0.8,
    roughness: 0.22,
  });
  const capGeo = new THREE.BoxGeometry(0.024, 0.09, 0.02);
  bundle.disposables.geometries.push(knobGeo, capGeo);
  bundle.disposables.materials.push(knobMat, capMat);

  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const knobGroup = new THREE.Group();
    const knob = new THREE.Mesh(knobGeo, knobMat);
    const indicator = new THREE.Mesh(capGeo, capMat);
    indicator.position.set(0, 0.04, 0.245);
    knobGroup.add(knob, indicator);
    knobGroup.position.set(0.45 + col * 0.42, 0.56 - row * 0.42, 0.18);
    knobGroup.rotation.z = -0.5 + i * 0.42;
    deck.add(knobGroup);
    registerPart(
      bundle,
      knobGroup,
      `Machined Rotary Encoder 0${i + 1}`,
      new THREE.Vector3(0.25, 0.35, 0.7 + i * 0.08),
    );
  }

  // 5. Silicone Velocity Trigger Pads (8 matte pads)
  const padShape = createRoundedRectShape(0.29, 0.42, 0.04);
  const padGeo = new THREE.ExtrudeGeometry(padShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  const padMat = new THREE.MeshStandardMaterial({
    color: 0x151821,
    metalness: 0.04,
    roughness: 0.85,
  });
  const ledGeo = new THREE.BoxGeometry(0.18, 0.025, 0.015);
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xa3ff12,
    emissive: 0xa3ff12,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  bundle.disposables.geometries.push(padGeo, ledGeo);
  bundle.disposables.materials.push(padMat, ledMat);

  for (let i = 0; i < 8; i++) {
    const padGroup = new THREE.Group();
    const pad = new THREE.Mesh(padGeo, padMat);
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(0, 0.14, 0.075);
    padGroup.add(pad, led);
    padGroup.position.set(-1.26 + i * 0.36, -0.46, 0.19);
    deck.add(padGroup);
    registerPart(
      bundle,
      padGroup,
      `Velocity Pad 0${i + 1}`,
      new THREE.Vector3(0, -0.2, 0.55 + (i % 2) * 0.18),
    );
  }

  return bundle;
}

export function buildAeroVaneDroneGroup(
  maxAniso: number,
  isSoftwareGl: boolean,
): BuiltModelBundle {
  const group = new THREE.Group();
  const bundle: BuiltModelBundle = {
    group,
    shaderMaterials: [],
    animatedParts: [],
    explodableParts: [],
    raycastTargets: [],
    disposables: { geometries: [], materials: [], textures: [] },
  };

  const brushedRoughness = createBrushedMetalRoughnessTexture(maxAniso);
  bundle.disposables.textures.push(brushedRoughness);

  // 1. Primary Silhouette: Sculpted Carbon Fuselage
  const hullShape = createRoundedRectShape(0.85, 1.35, 0.24);
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 4,
  });
  hullGeo.center();
  hullGeo.rotateX(Math.PI / 2);
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e28,
    metalness: 0.22,
    roughness: 0.55,
    roughnessMap: brushedRoughness,
  });
  const fuselage = new THREE.Mesh(hullGeo, carbonMat);
  fuselage.castShadow = true;
  group.add(fuselage);
  bundle.disposables.geometries.push(hullGeo);
  bundle.disposables.materials.push(carbonMat);
  registerPart(bundle, fuselage, 'Carbon-Composite Monocoque', new THREE.Vector3(0, 0.2, 0));

  // 2. Top Neon Lime Telemetry Spine
  const spineGeo = new THREE.BoxGeometry(0.24, 0.08, 0.96);
  const copperMat = new THREE.MeshPhysicalMaterial({
    color: 0xa3ff12,
    emissive: 0x2f5200,
    emissiveIntensity: 0.35,
    metalness: 0.86,
    roughness: 0.2,
    clearcoat: 0.6,
  });
  const spine = new THREE.Mesh(spineGeo, copperMat);
  spine.position.set(0, 0.24, 0);
  group.add(spine);
  bundle.disposables.geometries.push(spineGeo);
  bundle.disposables.materials.push(copperMat);
  registerPart(bundle, spine, 'Anodized Lime Telemetry Spine', new THREE.Vector3(0, 0.85, 0));

  // 3. Under-Slung Optical Gimbal Pod + Frost Lens
  const gimbalGroup = new THREE.Group();
  const podGeo = new THREE.SphereGeometry(0.24, 24, 24);
  const podMat = new THREE.MeshStandardMaterial({
    color: 0x1e242e,
    metalness: 0.78,
    roughness: 0.24,
  });
  const lensGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.12, 24);
  lensGeo.rotateX(Math.PI / 2);
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef4fa,
    metalness: 0.1,
    roughness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.85,
    transparent: true,
    opacity: isSoftwareGl ? 0.5 : 1,
    ior: 1.7,
    clearcoat: 1,
  });
  const pod = new THREE.Mesh(podGeo, podMat);
  const lens = new THREE.Mesh(lensGeo, lensMat);
  lens.position.set(0, 0, 0.22);
  gimbalGroup.add(pod, lens);
  gimbalGroup.position.set(0, -0.34, 0.42);
  group.add(gimbalGroup);
  bundle.disposables.geometries.push(podGeo, lensGeo);
  bundle.disposables.materials.push(podMat, lensMat);
  registerPart(bundle, gimbalGroup, '3-Axis Optical Gimbal Sensor', new THREE.Vector3(0, -0.75, 0.45));

  // 4. Swept Tubular Arms + Motor Bells + Spinning Propellers
  const motorGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.16, 24);
  const bladeGeo = new THREE.BoxGeometry(1.06, 0.015, 0.09);
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.68,
    roughness: 0.26,
  });
  const shroudGeo = new THREE.TorusGeometry(0.58, 0.025, 12, 48);
  shroudGeo.rotateX(Math.PI / 2);
  bundle.disposables.geometries.push(motorGeo, bladeGeo, shroudGeo);
  bundle.disposables.materials.push(bladeMat);

  const armCoords: [number, number, string][] = [
    [-1.25, 1.05, 'Front-Left Propulsion'],
    [1.25, 1.05, 'Front-Right Propulsion'],
    [-1.25, -1.05, 'Rear-Left Propulsion'],
    [1.25, -1.05, 'Rear-Right Propulsion'],
  ];

  armCoords.forEach(([x, z, label], idx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.sign(x) * 0.34, 0.02, Math.sign(z) * 0.42),
      new THREE.Vector3(x * 0.65, 0.1, z * 0.65),
      new THREE.Vector3(x, 0.06, z),
    ]);
    const armGeo = new THREE.TubeGeometry(curve, 16, 0.055, 12, false);
    bundle.disposables.geometries.push(armGeo);

    const armAssembly = new THREE.Group();
    const armMesh = new THREE.Mesh(armGeo, carbonMat);
    const motorMesh = new THREE.Mesh(motorGeo, copperMat);
    motorMesh.position.set(x, 0.12, z);

    const shroudMesh = new THREE.Mesh(shroudGeo, podMat);
    shroudMesh.position.set(x, 0.2, z);

    const propSpinner = new THREE.Group();
    propSpinner.position.set(x, 0.22, z);
    const b1 = new THREE.Mesh(bladeGeo, bladeMat);
    const b2 = new THREE.Mesh(bladeGeo, bladeMat);
    b2.rotation.y = Math.PI / 2;
    propSpinner.add(b1, b2);

    armAssembly.add(armMesh, motorMesh, shroudMesh, propSpinner);
    group.add(armAssembly);

    bundle.animatedParts.push({
      object: propSpinner,
      axis: 'y',
      speed: idx % 2 === 0 ? 7.5 : -7.5,
    });
    registerPart(
      bundle,
      armAssembly,
      label,
      new THREE.Vector3(Math.sign(x) * 0.55, 0.28, Math.sign(z) * 0.55),
    );
  });

  return bundle;
}

export function buildLuminaTerrainGroup(): BuiltModelBundle {
  const group = new THREE.Group();
  const bundle: BuiltModelBundle = {
    group,
    shaderMaterials: [],
    animatedParts: [],
    explodableParts: [],
    raycastTargets: [],
    disposables: { geometries: [], materials: [], textures: [] },
  };

  // 1. Primary Silhouette: Custom GLSL Topographic Wave Field
  const planeGeo = new THREE.PlaneGeometry(3.4, 3.4, 96, 96);
  planeGeo.rotateX(-Math.PI / 2);
  const terrainMat = createTopographicTerrainShaderMaterial();
  const terrainMesh = new THREE.Mesh(planeGeo, terrainMat);
  terrainMesh.position.y = 0.22;
  group.add(terrainMesh);
  bundle.shaderMaterials.push(terrainMat);
  bundle.disposables.geometries.push(planeGeo);
  bundle.disposables.materials.push(terrainMat);
  registerPart(bundle, terrainMesh, 'GLSL Derivative Contour Field', new THREE.Vector3(0, 0.75, 0));

  // 2. Precision Chamfered Titanium Plinth Base
  const plinthShape = createRoundedRectShape(3.7, 3.7, 0.14);
  const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  plinthGeo.center();
  plinthGeo.rotateX(Math.PI / 2);
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x161922,
    metalness: 0.85,
    roughness: 0.34,
  });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.y = -0.35;
  plinth.receiveShadow = true;
  group.add(plinth);
  bundle.disposables.geometries.push(plinthGeo);
  bundle.disposables.materials.push(plinthMat);
  registerPart(bundle, plinth, 'Machined Reference Plinth', new THREE.Vector3(0, -0.55, 0));

  // 3. Corner Datum Calibration Posts
  const postGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.88, 16);
  const postMat = new THREE.MeshStandardMaterial({
    color: 0xa3ff12,
    emissive: 0x2e5200,
    emissiveIntensity: 0.3,
    metalness: 0.85,
    roughness: 0.2,
  });
  bundle.disposables.geometries.push(postGeo);
  bundle.disposables.materials.push(postMat);

  const corners: [number, number][] = [
    [-1.72, -1.72],
    [1.72, -1.72],
    [-1.72, 1.72],
    [1.72, 1.72],
  ];
  corners.forEach(([x, z], i) => {
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(x, 0.1, z);
    group.add(post);
    registerPart(
      bundle,
      post,
      `Calibration Datum 0${i + 1}`,
      new THREE.Vector3(Math.sign(x) * 0.45, 0.3, Math.sign(z) * 0.45),
    );
  });

  return bundle;
}

export function buildMonolithArchiveGroup(
  maxAniso: number,
  isSoftwareGl: boolean,
): BuiltModelBundle {
  const group = new THREE.Group();
  const bundle: BuiltModelBundle = {
    group,
    shaderMaterials: [],
    animatedParts: [],
    explodableParts: [],
    raycastTargets: [],
    disposables: { geometries: [], materials: [], textures: [] },
  };

  const travertineTex = createTravertineTexture(maxAniso);
  bundle.disposables.textures.push(travertineTex);

  const concreteMat = new THREE.MeshStandardMaterial({
    map: travertineTex,
    roughness: 0.82,
    metalness: 0.05,
  });
  const bronzeMat = new THREE.MeshPhysicalMaterial({
    color: 0xa3ff12,
    emissive: 0x2e5200,
    emissiveIntensity: 0.32,
    metalness: 0.86,
    roughness: 0.2,
    clearcoat: 0.5,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef4fa,
    roughness: 0.08,
    metalness: 0.02,
    transmission: isSoftwareGl ? 0 : 0.9,
    transparent: true,
    opacity: isSoftwareGl ? 0.36 : 1,
    ior: 1.52,
    thickness: 0.8,
    depthWrite: false,
  });
  bundle.disposables.materials.push(concreteMat, bronzeMat, glassMat);

  // 1. Stepped Brutalist Plinth Terraces
  const baseGeo = new THREE.BoxGeometry(3.5, 0.24, 3.5);
  const base = new THREE.Mesh(baseGeo, concreteMat);
  base.position.y = -0.95;
  base.receiveShadow = true;
  group.add(base);
  bundle.disposables.geometries.push(baseGeo);
  registerPart(bundle, base, 'Travertine Foundation Terrace', new THREE.Vector3(0, -0.6, 0));

  // 2. Twin Cantilevered Brutalist Slabs
  const wallGeo = new THREE.BoxGeometry(0.45, 2.25, 1.9);
  const leftTower = new THREE.Mesh(wallGeo, concreteMat);
  leftTower.position.set(-0.78, 0.3, -0.15);
  leftTower.castShadow = true;
  const rightTower = new THREE.Mesh(wallGeo, concreteMat);
  rightTower.position.set(0.78, 0.1, 0.15);
  rightTower.castShadow = true;
  group.add(leftTower, rightTower);
  bundle.disposables.geometries.push(wallGeo);
  registerPart(bundle, leftTower, 'West Monolith Pier', new THREE.Vector3(-0.75, 0.2, 0));
  registerPart(bundle, rightTower, 'East Monolith Pier', new THREE.Vector3(0.75, 0.2, 0));

  // 3. Cantilevered Roof Canopy
  const roofGeo = new THREE.BoxGeometry(2.9, 0.22, 2.35);
  const roof = new THREE.Mesh(roofGeo, concreteMat);
  roof.position.set(0, 1.54, 0);
  roof.castShadow = true;
  group.add(roof);
  bundle.disposables.geometries.push(roofGeo);
  registerPart(bundle, roof, 'Cantilevered Roof Canopy', new THREE.Vector3(0, 0.95, 0));

  // 4. Transmissive Glass Atrium Core
  const atriumGeo = new THREE.BoxGeometry(1.05, 2.15, 1.35);
  const atrium = new THREE.Mesh(atriumGeo, glassMat);
  atrium.position.set(0, 0.28, 0);
  atrium.renderOrder = 3;
  group.add(atrium);
  bundle.disposables.geometries.push(atriumGeo);
  registerPart(bundle, atrium, 'Refractive Glass Atrium', new THREE.Vector3(0, 0.45, 0.65));

  // 5. Floating Bronze Orbital Ring inside Atrium
  const ringGeo = new THREE.TorusGeometry(0.42, 0.032, 16, 64);
  const ring = new THREE.Mesh(ringGeo, bronzeMat);
  ring.position.set(0, 0.32, 0);
  ring.rotation.x = Math.PI * 0.25;
  group.add(ring);
  bundle.disposables.geometries.push(ringGeo);
  bundle.animatedParts.push({ object: ring, axis: 'y', speed: 0.45 });
  registerPart(bundle, ring, 'Suspended Bronze Sculpture', new THREE.Vector3(0, 0.6, -0.5));

  return bundle;
}
