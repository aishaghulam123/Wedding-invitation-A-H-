import * as THREE from 'three';

export interface ProceduralTextureSet {
  runwayMap: THREE.CanvasTexture;
  runwayRoughness: THREE.CanvasTexture;
  marbleMap: THREE.CanvasTexture;
  flutedWallMap: THREE.CanvasTexture;
  flutedNormalMap: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
  petalMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, maxAnisotropy);

  // 1. Warm Ivory-Limestone & Antique Gold Courtyard Walkway (calm, no neon glare)
  const runwayCanvas = document.createElement('canvas');
  runwayCanvas.width = 512;
  runwayCanvas.height = 1024;
  const rCtx = runwayCanvas.getContext('2d')!;

  const rGrad = rCtx.createLinearGradient(0, 0, 512, 0);
  rGrad.addColorStop(0.0, '#300a12');
  rGrad.addColorStop(0.06, '#a98952');
  rGrad.addColorStop(0.09, '#c7baa6');
  rGrad.addColorStop(0.3, '#e5dccb');
  rGrad.addColorStop(0.5, '#efe7d8');
  rGrad.addColorStop(0.7, '#e5dccb');
  rGrad.addColorStop(0.91, '#c7baa6');
  rGrad.addColorStop(0.94, '#a98952');
  rGrad.addColorStop(1.0, '#300a12');
  rCtx.fillStyle = rGrad;
  rCtx.fillRect(0, 0, 512, 1024);

  // Subtle natural limestone & travertine grain
  for (let i = 0; i < 420; i++) {
    const x = 48 + Math.random() * 416;
    const y = Math.random() * 1024;
    const rad = 0.6 + Math.random() * 1.8;
    rCtx.fillStyle =
      i % 2 === 0
        ? `rgba(255, 250, 240, ${0.08 + Math.random() * 0.16})`
        : `rgba(140, 120, 95, ${0.05 + Math.random() * 0.1})`;
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Delicate antique gold border inlay lines
  rCtx.strokeStyle = 'rgba(202, 166, 102, 0.68)';
  rCtx.lineWidth = 3;
  rCtx.beginPath();
  rCtx.moveTo(42, 0);
  rCtx.lineTo(42, 1024);
  rCtx.moveTo(470, 0);
  rCtx.lineTo(470, 1024);
  rCtx.stroke();

  const runwayMap = new THREE.CanvasTexture(runwayCanvas);
  runwayMap.colorSpace = THREE.SRGBColorSpace;
  runwayMap.wrapS = THREE.ClampToEdgeWrapping;
  runwayMap.wrapT = THREE.RepeatWrapping;
  runwayMap.repeat.set(1, 5);
  runwayMap.anisotropy = aniso;

  // 2. Satin Stone Roughness Map (linear)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 256;
  roughCanvas.height = 256;
  const rgCtx = roughCanvas.getContext('2d')!;
  rgCtx.fillStyle = '#585858';
  rgCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 360; i++) {
    const v = 64 + Math.floor(Math.random() * 48);
    rgCtx.fillStyle = `rgb(${v},${v},${v})`;
    rgCtx.fillRect(Math.random() * 256, Math.random() * 256, 8, 20);
  }
  const runwayRoughness = new THREE.CanvasTexture(roughCanvas);
  runwayRoughness.wrapS = THREE.RepeatWrapping;
  runwayRoughness.wrapT = THREE.RepeatWrapping;
  runwayRoughness.repeat.set(2, 8);
  runwayRoughness.anisotropy = aniso;

  // 3. Deep Emerald-Obsidian Marble Dais Texture with Antique Gold Veins
  const marbleCanvas = document.createElement('canvas');
  marbleCanvas.width = 512;
  marbleCanvas.height = 512;
  const mCtx = marbleCanvas.getContext('2d')!;
  mCtx.fillStyle = '#2a0810';
  mCtx.fillRect(0, 0, 512, 512);
  for (let v = 0; v < 24; v++) {
    mCtx.strokeStyle = v % 3 === 0 ? 'rgba(212, 176, 106, 0.22)' : 'rgba(130, 165, 145, 0.12)';
    mCtx.lineWidth = 0.8 + Math.random() * 1.6;
    mCtx.beginPath();
    let cx = Math.random() * 512;
    let cy = Math.random() * 512;
    mCtx.moveTo(cx, cy);
    for (let s = 0; s < 8; s++) {
      cx += (Math.random() - 0.35) * 90;
      cy += (Math.random() - 0.35) * 90;
      mCtx.lineTo(cx, cy);
    }
    mCtx.stroke();
  }
  const marbleMap = new THREE.CanvasTexture(marbleCanvas);
  marbleMap.colorSpace = THREE.SRGBColorSpace;
  marbleMap.wrapS = THREE.RepeatWrapping;
  marbleMap.wrapT = THREE.RepeatWrapping;
  marbleMap.repeat.set(3, 3);
  marbleMap.anisotropy = aniso;

  // 4. Calm Forest-Emerald & Warm Sandstone Fluted Architectural Wall Texture
  const fluteCanvas = document.createElement('canvas');
  fluteCanvas.width = 512;
  fluteCanvas.height = 512;
  const fCtx = fluteCanvas.getContext('2d')!;
  const fGrad = fCtx.createLinearGradient(0, 0, 0, 512);
  fGrad.addColorStop(0.0, '#1c0509');
  fGrad.addColorStop(0.45, '#4a0e1a');
  fGrad.addColorStop(0.82, '#3a463a');
  fGrad.addColorStop(1.0, '#6e5c45');
  fCtx.fillStyle = fGrad;
  fCtx.fillRect(0, 0, 512, 512);

  const ribCount = 32;
  const ribWidth = 512 / ribCount;
  for (let i = 0; i < ribCount; i++) {
    const x = i * ribWidth;
    const ribGrad = fCtx.createLinearGradient(x, 0, x + ribWidth, 0);
    ribGrad.addColorStop(0.0, 'rgba(6, 12, 9, 0.55)');
    ribGrad.addColorStop(0.45, 'rgba(225, 200, 155, 0.14)');
    ribGrad.addColorStop(0.8, 'rgba(40, 62, 52, 0.18)');
    ribGrad.addColorStop(1.0, 'rgba(6, 12, 9, 0.55)');
    fCtx.fillStyle = ribGrad;
    fCtx.fillRect(x, 0, ribWidth, 512);
  }
  const flutedWallMap = new THREE.CanvasTexture(fluteCanvas);
  flutedWallMap.colorSpace = THREE.SRGBColorSpace;
  flutedWallMap.wrapS = THREE.RepeatWrapping;
  flutedWallMap.wrapT = THREE.ClampToEdgeWrapping;
  flutedWallMap.repeat.set(2, 1);
  flutedWallMap.anisotropy = aniso;

  // 5. Fluted Normal Map (linear)
  const normCanvas = document.createElement('canvas');
  normCanvas.width = 256;
  normCanvas.height = 64;
  const nCtx = normCanvas.getContext('2d')!;
  const imgData = nCtx.createImageData(256, 64);
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 256; x++) {
      const phase = ((x % 16) / 16) * Math.PI * 2;
      const nx = Math.sin(phase) * 0.65;
      const nz = Math.sqrt(Math.max(0.01, 1 - nx * nx));
      const idx = (y * 256 + x) * 4;
      imgData.data[idx] = Math.floor((nx * 0.5 + 0.5) * 255);
      imgData.data[idx + 1] = 128;
      imgData.data[idx + 2] = Math.floor((nz * 0.5 + 0.5) * 255);
      imgData.data[idx + 3] = 255;
    }
  }
  nCtx.putImageData(imgData, 0, 0);
  const flutedNormalMap = new THREE.CanvasTexture(normCanvas);
  flutedNormalMap.wrapS = THREE.RepeatWrapping;
  flutedNormalMap.wrapT = THREE.RepeatWrapping;
  flutedNormalMap.repeat.set(3, 1);

  // 6. Soft Candlelight Glow Sprite Texture
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const gCtx = glowCanvas.getContext('2d')!;
  const gGrad = gCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gGrad.addColorStop(0.0, 'rgba(255, 246, 224, 0.95)');
  gGrad.addColorStop(0.3, 'rgba(235, 198, 134, 0.55)');
  gGrad.addColorStop(0.65, 'rgba(180, 145, 95, 0.14)');
  gGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  gCtx.fillStyle = gGrad;
  gCtx.fillRect(0, 0, 128, 128);
  const glowSprite = new THREE.CanvasTexture(glowCanvas);
  glowSprite.colorSpace = THREE.SRGBColorSpace;

  // 7. Soft Ivory & Tea-Rose Petal Texture
  const petalCanvas = document.createElement('canvas');
  petalCanvas.width = 64;
  petalCanvas.height = 64;
  const pCtx = petalCanvas.getContext('2d')!;
  pCtx.clearRect(0, 0, 64, 64);
  const pGrad = pCtx.createRadialGradient(32, 28, 4, 32, 32, 28);
  pGrad.addColorStop(0.0, '#fffcf6');
  pGrad.addColorStop(0.65, '#f2e4da');
  pGrad.addColorStop(1.0, '#ddc2b8');
  pCtx.fillStyle = pGrad;
  pCtx.beginPath();
  pCtx.moveTo(32, 8);
  pCtx.bezierCurveTo(54, 14, 56, 44, 32, 56);
  pCtx.bezierCurveTo(8, 44, 10, 14, 32, 8);
  pCtx.fill();
  const petalMap = new THREE.CanvasTexture(petalCanvas);
  petalMap.colorSpace = THREE.SRGBColorSpace;

  // 8. Soft Contact Shadow Texture
  const shadCanvas = document.createElement('canvas');
  shadCanvas.width = 128;
  shadCanvas.height = 128;
  const sCtx = shadCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  sGrad.addColorStop(0.0, 'rgba(3, 8, 6, 0.72)');
  sGrad.addColorStop(0.6, 'rgba(3, 8, 6, 0.28)');
  sGrad.addColorStop(1.0, 'rgba(3, 8, 6, 0.0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 128);
  const contactShadowMap = new THREE.CanvasTexture(shadCanvas);

  return {
    runwayMap,
    runwayRoughness,
    marbleMap,
    flutedWallMap,
    flutedNormalMap,
    glowSprite,
    petalMap,
    contactShadowMap,
    dispose: () => {
      runwayMap.dispose();
      runwayRoughness.dispose();
      marbleMap.dispose();
      flutedWallMap.dispose();
      flutedNormalMap.dispose();
      glowSprite.dispose();
      petalMap.dispose();
      contactShadowMap.dispose();
    },
  };
}
