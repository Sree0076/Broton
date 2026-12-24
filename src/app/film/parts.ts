/** Procedural textures and models for the film. Nothing here is downloaded. */
import * as THREE from 'three';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** smooth 0→1 while s moves from a to b */
export const ramp = (s: number, a: number, b: number) => { const t = clamp((s - a) / (b - a)); return t * t * (3 - 2 * t); };

/** seeded random, so every visit renders the same picture */
export function rng(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, color = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ------------------------------------------------ textures */
export function podTexture(base: string, dark: string, light: string) {
  const r = rng(7);
  return canvasTex(1024, 512, g => {
    g.fillStyle = base; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 900; i++) { // long fibres that run tip to tip
      g.strokeStyle = r() > .5 ? dark : light; g.globalAlpha = .05 + r() * .2; g.lineWidth = .6 + r() * 2.4;
      const x = r() * 1024, y = r() * 512, l = 80 + r() * 420;
      g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + r() * 10 - 5, y + l * .3, x + r() * 10 - 5, y + l * .7, x + r() * 8 - 4, y + l); g.stroke();
    }
    for (let i = 0; i < 260; i++) { g.globalAlpha = .06 + r() * .14; g.fillStyle = r() > .4 ? '#6b4a1e' : light; g.beginPath(); g.arc(r() * 1024, r() * 512, .8 + r() * 3.5, 0, 7); g.fill(); }
  });
}

export function juteTexture() {
  const r = rng(3);
  return canvasTex(256, 256, g => {
    g.fillStyle = '#8c6b3f'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 8) for (let x = 0; x < 256; x += 8) {
      const over = ((x + y) / 8) % 2 === 0; const l = 46 + r() * 16 + (over ? 8 : -6);
      g.fillStyle = `hsl(35 40% ${l}%)`; over ? g.fillRect(x, y + 1, 8, 6) : g.fillRect(x + 1, y, 6, 8);
    }
  });
}

export function plankTexture() {
  const r = rng(11);
  return canvasTex(1024, 512, g => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = `hsl(${26 + r() * 6} ${34 + r() * 10}% ${27 + r() * 9}%)`; g.fillRect(0, i * 64, 1024, 63);
      for (let k = 0; k < 40; k++) { g.globalAlpha = .12; g.strokeStyle = r() > .5 ? '#1c0f05' : '#d6a56a'; g.beginPath(); const y = i * 64 + r() * 60; g.moveTo(0, y); g.bezierCurveTo(300, y + r() * 8 - 4, 700, y + r() * 8 - 4, 1024, y); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = '#120a04'; g.fillRect(0, i * 64 + 62, 1024, 2);
    }
  });
}

/** worn paint: used as a colour multiplier on the steel */
export function wearTexture() {
  const r = rng(23);
  return canvasTex(1024, 256, g => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 150; i++) { // rain streaks
      const x = r() * 1024, h = 40 + r() * 200, gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, `rgba(40,45,35,${.05 + r() * .16})`); gr.addColorStop(1, 'rgba(40,45,35,0)');
      g.fillStyle = gr; g.fillRect(x, 0, 2 + r() * 12, h);
    }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,62,24,${.15 + r() * .35})`; const y = r() > .5 ? 230 + r() * 26 : r() * 256; g.beginPath(); g.ellipse(r() * 1024, y, 1 + r() * 7, 1 + r() * 3, 0, 0, 7); g.fill(); }
  });
}

export function letteringTexture() {
  return canvasTex(2048, 512, g => {
    g.clearRect(0, 0, 2048, 512); g.fillStyle = '#fff'; g.textBaseline = 'middle';
    g.font = '800 330px "Hanken Grotesk", Arial, sans-serif'; g.fillText('BROTON', 30, 235);
    g.font = '700 62px "Hanken Grotesk", Arial, sans-serif'; g.fillText('KERALA SPICES', 52, 440);
  });
}

/** One misty ridge of the Western Ghats, painted on a transparent canvas. */
export function ridgeTexture(seed: number, top: string, bottom: string, rough: number, foliage: number) {
  const r = rng(seed); const a = r() * 9, b = r() * 9, c = r() * 9;
  const t = canvasTex(2048, 1024, g => {
    const Y = (x: number) => 330 + Math.sin(x / 410 + a) * 130 + Math.sin(x / 170 + b) * 55 * rough + Math.sin(x / 61 + c) * 17 * rough + Math.sin(x / 19 + a) * 5 * rough;
    const gr = g.createLinearGradient(0, 160, 0, 1024); gr.addColorStop(0, top); gr.addColorStop(1, bottom);
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 1024);
    for (let x = 0; x <= 2048; x += 3) g.lineTo(x, Y(x) - (foliage ? r() * 9 * foliage : 0));
    g.lineTo(2048, 1024); g.fill();
    g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < foliage * 7000; i++) { // tree canopy
      const x = r() * 2048, y = Y(x) + Math.pow(r(), 1.4) * 700; g.globalAlpha = .05 + r() * .09;
      g.fillStyle = r() > .45 ? '#04140b' : '#8a8f3e'; g.beginPath(); g.ellipse(x, y, 6 + r() * 26, 4 + r() * 13, 0, 0, 7); g.fill();
    }
  });
  // shrink the painting: the upscaled result reads as an out-of-focus background
  const s = document.createElement('canvas'); s.width = 640; s.height = 320; const sg = s.getContext('2d')!; sg.imageSmoothingQuality = 'high'; sg.drawImage(t.image as HTMLCanvasElement, 0, 0, 640, 320); t.image = s;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t;
}

/* ------------------------------------------------ geometry */
/** Cardamom husk: three soft lobes, fine ribs, tapered tips. `from`/`to` cut out a slice so it can open. */
export function podGeometry(height: number, width: number, su: number, sv: number, from = 0, to = Math.PI * 2) {
  const p: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= su; i++) {
    const u = i / su, y = (u - .5) * height;
    const body = Math.pow(Math.sin(Math.PI * clamp(u * .94 + .03)), .72) * (1 - .16 * u), tip = u > .9 ? .05 : 0;
    for (let j = 0; j <= sv; j++) {
      const a = from + (to - from) * j / sv;
      const r = width * (body * (1 + .07 * Math.cos(3 * a) + (sv > 40 ? .016 * Math.sin(36 * a) : 0)) + tip);
      p.push(Math.sin(a) * r, y, Math.cos(a) * r); uv.push(a / (Math.PI * 2), u);
    }
  }
  const w = sv + 1;
  for (let i = 0; i < su; i++) for (let j = 0; j < sv; j++) { const k = i * w + j; idx.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

/** Corrugated steel sheet in the XY plane, facing +z. */
export function corrugated(w: number, h: number, pitch = .28, depth = .07) {
  const shape: [number, number][] = []; const n = Math.round(w / pitch);
  for (let i = 0; i < n; i++) { const x = -w / 2 + i * (w / n), s = w / n; shape.push([x, 0], [x + s * .36, 0], [x + s * .5, -depth], [x + s * .86, -depth]); }
  shape.push([w / 2, 0]);
  const p: number[] = [], uv: number[] = [];
  for (let i = 0; i < shape.length - 1; i++) {
    const [x0, z0] = shape[i], [x1, z1] = shape[i + 1], u0 = x0 / w + .5, u1 = x1 / w + .5, y = h / 2;
    p.push(x0, -y, z0, x1, -y, z1, x1, y, z1, x0, -y, z0, x1, y, z1, x0, y, z0); uv.push(u0, 0, u1, 0, u1, 1, u0, 0, u1, 1, u0, 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals(); return g;
}

export function leafGeometry(l: number, w: number) {
  const g = new THREE.PlaneGeometry(w, l, 8, 24), p = g.attributes['position'];
  for (let i = 0; i < p.count; i++) {
    const v = p.getY(i) / l + .5, x = p.getX(i) * Math.pow(Math.sin(Math.PI * clamp(v * .97 + .02)), .75);
    p.setXYZ(i, x, p.getY(i), Math.abs(x) * .35 - Math.pow(v, 2) * l * .28);
  }
  g.computeVertexNormals(); return g;
}

/** Scatter instances of one geometry. */
export function scatter(geo: THREE.BufferGeometry, mat: THREE.Material, n: number, place: (i: number, o: THREE.Object3D, c: THREE.Color) => void) {
  const m = new THREE.InstancedMesh(geo, mat, n), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); c.set('#fff'); place(i, o, c); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c); }
  m.frustumCulled = false; return m;
}

export const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b;
};
