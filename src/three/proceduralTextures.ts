import * as THREE from 'three';

export function createOledScreenTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#050608';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle frost-white calibration grid
  ctx.strokeStyle = 'rgba(238, 244, 250, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 24; x < canvas.width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 18);
    ctx.lineTo(x, canvas.height - 18);
    ctx.stroke();
  }
  for (let y = 24; y < canvas.height; y += 28) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(canvas.width - 20, y);
    ctx.stroke();
  }

  // Neon lime harmonic waveform curve
  ctx.strokeStyle = '#A3FF12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 24; x <= canvas.width - 24; x += 2) {
    const t = (x - 24) / (canvas.width - 48);
    const env = Math.sin(t * Math.PI);
    const y =
      canvas.height / 2 +
      Math.sin(t * Math.PI * 8) * 42 * env +
      Math.cos(t * Math.PI * 19) * 14 * env;
    if (x === 24) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Secondary frost-white phase trace
  ctx.strokeStyle = 'rgba(238, 244, 250, 0.65)';
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  for (let x = 24; x <= canvas.width - 24; x += 3) {
    const t = (x - 24) / (canvas.width - 48);
    const env = Math.sin(t * Math.PI);
    const y = canvas.height / 2 + Math.cos(t * Math.PI * 6) * 28 * env;
    if (x === 24) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Crisp OLED labels
  ctx.fillStyle = '#EEF4FA';
  ctx.font = '600 15px monospace';
  ctx.fillText('CHRONOS · POLY SYNTH', 28, 34);
  ctx.fillStyle = '#A3FF12';
  ctx.font = '500 13px monospace';
  ctx.fillText('440.0 Hz   CUTOFF 72%   RES 0.48', 28, canvas.height - 22);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAniso;
  texture.needsUpdate = true;
  return texture;
}

export function createTravertineTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#20242C';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural horizontal veining
  for (let i = 0; i < 160; i++) {
    const y = (i * 19) % 512;
    const h = 1 + (i % 4);
    const alpha = 0.04 + (i % 7) * 0.012;
    ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 1.4})`;
    ctx.fillRect(0, y, 512, h);
  }

  // Fine architectural joint lines
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.lineWidth = 2;
  for (let y = 128; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = maxAniso;
  texture.needsUpdate = true;
  return texture;
}

export function createBrushedMetalRoughnessTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#707070';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 2) {
    const shade = 95 + ((y * 37) % 55);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = maxAniso;
  texture.needsUpdate = true;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
