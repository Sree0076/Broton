import * as THREE from 'three';
import { box, corrugated, juteTexture, letteringTexture, plankTexture, podGeometry, podTexture, rng, scatter, wearTexture } from './parts';

export const L = 12, H = 2.9, D = 2.6;
export const BAYS = [-4.45, -1.48, 1.48, 4.45];

/** A part and where it flies to when the container comes apart. */
interface Part { o: THREE.Object3D; home: THREE.Vector3; away: THREE.Vector3; delay: number }

export function steel(color: string, wear: THREE.Texture) {
  return new THREE.MeshStandardMaterial({ color, map: wear, roughness: .52, metalness: .35, side: THREE.DoubleSide });
}

export class Container {
  readonly root = new THREE.Group();
  readonly front = new THREE.Group();
  private parts: Part[] = [];

  constructor() {
    const wear = wearTexture(), jute = juteTexture(); jute.repeat.set(6, 5);
    const green = steel('#3f8a2c', wear), frame = new THREE.MeshStandardMaterial({ color: '#2f6b22', roughness: .5, metalness: .4 });
    const inner = steel('#cfc7ae', wear), chrome = new THREE.MeshStandardMaterial({ color: '#d9dcdc', roughness: .22, metalness: 1 });
    const wood = new THREE.MeshStandardMaterial({ map: plankTexture(), roughness: .8 });
    const pallet = new THREE.MeshStandardMaterial({ color: '#b98a52', roughness: .85 });
    const sackMat = new THREE.MeshStandardMaterial({ map: jute, bumpMap: jute, bumpScale: 2, roughness: 1 });

    // floor and rails
    const floor = new THREE.Group(); floor.add(box(L - .2, .1, D - .2, wood, 0, .05, 0));
    for (const z of [-D / 2, D / 2]) floor.add(box(L, .2, .12, frame, 0, -.05, z));
    for (let x = -5.5; x <= 5.5; x += 1) floor.add(box(.12, .14, D, frame, x, -.08, 0));
    this.part(floor, 0, -1.5, 0, 0);
    // roof
    const roof = new THREE.Group(); const sheet = new THREE.Mesh(corrugated(L - .1, D - .1), green); sheet.rotation.x = -Math.PI / 2; sheet.position.y = H; sheet.castShadow = true; roof.add(sheet);
    for (const z of [-D / 2, D / 2]) roof.add(box(L, .14, .12, frame, 0, H, z));
    this.part(roof, 0, 1.7, -.6, 0);
    // back wall
    const back = new THREE.Group(); const bw = new THREE.Mesh(corrugated(L - .2, H), inner); bw.position.set(0, H / 2, -D / 2); bw.receiveShadow = true; back.add(bw);
    this.part(back, 0, .4, -4.2, .1);
    // front wall with the Broton lettering
    const fw = new THREE.Mesh(corrugated(L - .2, H), green); fw.position.set(0, H / 2, D / 2); fw.castShadow = true;
    const letters = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 1.85), new THREE.MeshStandardMaterial({ map: letteringTexture(), transparent: true, roughness: .6 }));
    letters.position.set(-1.7, H / 2 + .05, D / 2 + .012);
    this.front.add(fw, letters); this.part(this.front, -6.9, -.3, 3, .05);
    // blank end
    const end = new THREE.Group(); const ew = new THREE.Mesh(corrugated(D - .1, H), green); ew.rotation.y = -Math.PI / 2; ew.position.set(-L / 2, H / 2, 0); end.add(ew);
    this.part(end, -3.2, .3, 0, .1);
    // corner posts with castings
    for (const x of [-L / 2, L / 2]) for (const z of [-D / 2, D / 2]) {
      const post = new THREE.Group(); post.add(box(.16, H, .16, frame, x, H / 2, z));
      for (const y of [0, H]) post.add(box(.24, .2, .24, chrome, x, y, z));
      this.part(post, Math.sign(x) * 1.5, .2, Math.sign(z) * 1.5, .15);
    }
    // doors, lock rods, bolt seal
    for (const s of [-1, 1]) {
      const door = new THREE.Group(); const dw = new THREE.Mesh(corrugated(D / 2 - .04, H - .1, .3, .05), green); dw.rotation.y = Math.PI / 2; dw.position.set(L / 2, H / 2, s * D / 4); door.add(dw);
      for (const z of [.35, .85]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, H, 12), chrome); rod.position.set(L / 2 + .08, H / 2, s * z); door.add(rod, box(.06, .06, .34, chrome, L / 2 + .12, 1.1, s * z)); }
      this.part(door, 2.1, .1, s * 1.5, .1 + (s > 0 ? .1 : 0));
    }
    const seal = new THREE.Group(); const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .36, 16), new THREE.MeshStandardMaterial({ color: '#f5a524', roughness: .35 })); bolt.position.set(L / 2 + .18, 1.1, .12); seal.add(bolt, box(.1, .14, .1, chrome, L / 2 + .18, .95, .12));
    this.part(seal, 3.4, .7, 1, .3);

    // cargo
    const r = rng(42);
    const podMat = new THREE.MeshStandardMaterial({ map: podTexture('#93a653', '#4e6426', '#d5d58a'), roughness: .7 });
    const podGeo = podGeometry(.17, .042, 10, 9);
    const corn = new THREE.IcosahedronGeometry(.034, 1), cornMat = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .8 });
    const powder = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 1 });
    const sackGeo = this.sackGeometry();
    const openSack = (g: THREE.Group, x: number, z: number, s: number, fill: 'pod' | 'corn' | 'turmeric' | 'chilli') => {
      const k = new THREE.Group(); k.position.set(x, .22, z); k.scale.setScalar(s); k.rotation.y = r() * 6;
      const body = new THREE.Mesh(sackGeo, sackMat); body.castShadow = body.receiveShadow = true; k.add(body);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(.4, .06, 8, 32), sackMat); lip.rotation.x = Math.PI / 2; lip.position.y = .98; k.add(lip);
      const mound = (rad: number) => .92 + .2 * (1 - Math.pow(rad / .4, 2));
      if (fill === 'pod' || fill === 'corn') {
        k.add(new THREE.Mesh(new THREE.SphereGeometry(.38, 20, 10, 0, 7, 0, Math.PI / 2).scale(1, .5, 1).translate(0, .9, 0), powder(fill === 'pod' ? '#55682c' : '#15100c')));
        const pod = fill === 'pod';
        k.add(scatter(pod ? podGeo : corn, pod ? podMat : cornMat, pod ? 260 : 620, (_, o, c) => {
          const rad = Math.sqrt(r()) * .38, a = r() * 7; o.position.set(Math.cos(a) * rad, mound(rad) + (pod ? .01 : -.01) + r() * .03, Math.sin(a) * rad);
          o.rotation.set(pod ? 1.2 + r() * .7 : r() * 6, r() * 7, r() * 7); o.scale.setScalar(.85 + r() * .4);
          pod ? c.setHSL(.2 + r() * .05, .35, .5 + r() * .3) : c.setHSL(.07, .3, .012 + r() * .03);
        }));
      } else {
        const top = Array.from({ length: 16 }, (_, i) => { const q = i / 15; return new THREE.Vector2(.4 * q, .44 * (1 - Math.pow(q, 1.25))); }).reverse();
        const cone = new THREE.LatheGeometry(top, 48); const m = new THREE.Mesh(cone, powder(fill === 'turmeric' ? '#d97f04' : '#98170a')); m.position.y = .95; m.castShadow = true; k.add(m);
      }
      g.add(k);
    };
    const stack = (g: THREE.Group, x0: number) => { // closed sacks along the back
      for (let y = 0; y < 3; y++) for (let i = 0; i < 3; i++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), sackMat), p = s.geometry.attributes['position'];
        for (let q = 0; q < p.count; q++) { const f = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e); p.setXYZ(q, f(p.getX(q), .6) * .44, f(p.getY(q), .8) * .2, f(p.getZ(q), .6) * .34); }
        s.geometry.computeVertexNormals(); s.position.set(x0 + (i - 1) * .87 + (y % 2 ? .08 : -.04), .42 + y * .35, -.78); s.rotation.set(0, (r() - .5) * .14, (r() - .5) * .07); s.castShadow = s.receiveShadow = true; g.add(s);
      }
    };
    BAYS.forEach((x, i) => {
      const g = new THREE.Group();
      for (let k = -1; k <= 1; k++) g.add(box(2.6, .05, .5, pallet, x, .19, k * .75), box(.12, .1, 2.2, pallet, x + k * 1.1, .12, 0));
      if (i < 3) stack(g, x);
      if (i === 0) { openSack(g, x - .8, .38, 1, 'pod'); openSack(g, x + .28, .5, 1.02, 'pod'); openSack(g, x + 1.02, .02, .8, 'pod'); }
      if (i === 1) { openSack(g, x - .62, .45, 1.02, 'corn'); openSack(g, x + .56, .4, 1, 'corn'); }
      if (i === 2) { openSack(g, x - .7, .42, 1, 'turmeric'); openSack(g, x + .42, .5, 1, 'chilli'); openSack(g, x + 1.08, -.05, .78, 'turmeric'); }
      if (i === 3) {
        const drum = new THREE.MeshStandardMaterial({ color: '#e8e2cf', roughness: .35, metalness: .3 }), oil = new THREE.MeshPhysicalMaterial({ color: '#e0a62c', roughness: .08, clearcoat: 1, transparent: true, opacity: .86 }), cap = new THREE.MeshStandardMaterial({ color: '#2f6b22', roughness: .5 });
        for (const [dx, dz] of [[-.95, -.65], [-.05, -.65], [.85, -.65]]) for (const y of [0, 1]) {
          const d = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .96, 40), drum); d.position.set(x + dx, .71 + y * .99, dz); d.castShadow = d.receiveShadow = true; g.add(d);
          for (const h of [-.46, -.16, .16, .46]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.402, .02, 8, 40), chrome); t.rotation.x = Math.PI / 2; t.position.set(x + dx, .71 + y * .99 + h, dz); g.add(t); }
        }
        g.add(box(2.3, .5, .62, pallet, x - .05, .47, .5));
        for (let b = 0; b < 7; b++) { const o = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.12, 0], [.13, .04], [.13, .3], [.05, .42], [.05, .5], [0, .5]].map(q => new THREE.Vector2(q[0], q[1])), 24), oil); o.position.set(x - 1.02 + b * .32, .72, .5); o.castShadow = true; const c = new THREE.Mesh(new THREE.CylinderGeometry(.056, .056, .08, 20), cap); c.position.set(o.position.x, 1.25, .5); g.add(o, c); }
      }
      this.part(g, (i - 1.5) * .75, i % 2 ? .95 : .15, i % 2 ? .1 : .7, .12 + i * .04);
      if (i < 3) this.part(box(.07, H - .15, D - .25, inner, (x + BAYS[i + 1]) / 2, H / 2, -.05), (i - 1) * .75, .5, -1.4, .2);
    });
  }

  private part(o: THREE.Object3D, x: number, y: number, z: number, delay: number) {
    this.root.add(o); this.parts.push({ o, home: o.position.clone(), away: new THREE.Vector3(x, y, z), delay });
  }
  /** k: 0 assembled, 1 fully apart. lift: raises the front wall out of shot for the cutaway. */
  pose(k: number, lift: number) {
    for (const p of this.parts) { const t = Math.min(1, Math.max(0, (k * 1.3 - p.delay))), e = t * t * (3 - 2 * t); p.o.position.copy(p.home).addScaledVector(p.away, e); }
    this.front.position.y += lift * 9; this.front.visible = lift < .98;
  }
  private sackGeometry() {
    const pts = [[0, 0], [.42, 0], [.5, .1], [.52, .35], [.47, .7], [.42, .9], [.44, .98], [.4, 1.02], [.36, .92]].map(q => new THREE.Vector2(q[0], q[1]));
    const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(28), 40), p = g.attributes['position'];
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + .03 * Math.sin(a * 5 + p.getY(i) * 6) + .015 * Math.sin(a * 13); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); }
    g.computeVertexNormals(); return g;
  }
}
