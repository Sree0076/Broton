/**
 * The film: four 3D sets joined into one camera move and scrubbed by scroll.
 * `s` is the scroll position in screens (0 to 10):
 *   0.0  farm      push into a cardamom pod
 *   1.7  tunnel    down the inside of the pod
 *   3.5  container cutaway → closes → comes apart → closes
 *   8.2  sea       the ship sails, then the water rises
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BAYS, Container, D, H, L, steel } from './container';
import { box, clamp, corrugated, leafGeometry, lerp, podGeometry, podTexture, ramp, ridgeTexture, rng, scatter, wearTexture } from './parts';

export const SCREENS = 10;
const CUT1 = 1.7, CUT2 = 3.5, CUT3 = 8.15, CUT3_END = 8.4;
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n'; // includes must sit on their own line
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,v=0.;for(int i=0;i<4;i++){v+=a*vn(p);p=p*2.03+7.;a*=.5;}return v;}`;

interface Set3 { scene: THREE.Scene; cam: THREE.PerspectiveCamera; update(s: number, t: number, aspect: number): void }
export interface Pin { x: number; y: number; visible: boolean }

/** A hole that shows the next set. */
function portal(tex: THREE.Texture, r: number, glow: string) {
  return new THREE.Mesh(new THREE.CircleGeometry(r, 72), new THREE.ShaderMaterial({
    transparent: true, uniforms: { map: { value: tex }, res: { value: new THREE.Vector2() }, glow: { value: new THREE.Color(glow) }, rim: { value: 1 } },
    vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D map;uniform vec2 res;uniform vec3 glow;uniform float rim;varying vec2 v;
      void main(){float d=length(v);vec3 c=texture2D(map,gl_FragCoord.xy/res).rgb;c=mix(c,glow,smoothstep(.6,1.,d)*.65*rim);gl_FragColor=vec4(c,smoothstep(1.,.95,d));${OUT}}`,
  }));
}
const setCam = () => new THREE.PerspectiveCamera(38, 1, .01, 900);

/* ================================================= 1. farm */
function farm(next: THREE.Texture): Set3 & { hole: THREE.Mesh } {
  const scene = new THREE.Scene(), cam = setCam(), r = rng(5);
  scene.background = new THREE.Color('#e9b56a'); scene.environmentIntensity = .32;
  const sun = new THREE.DirectionalLight('#ffd08a', 2.5); sun.position.set(-6, 4, 3.5); scene.add(sun);
  const rim = new THREE.DirectionalLight('#ffdf9a', 3.2); rim.position.set(4, 3, -5); scene.add(rim);

  const sky = new THREE.Mesh(new THREE.PlaneGeometry(260, 130), new THREE.ShaderMaterial({
    depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;void main(){vec3 c=mix(vec3(.95,.42,.12),vec3(.05,.17,.2),smoothstep(.48,.74,v.y));float d=distance(v*vec2(2.,1.),vec2(1.0,.575));c+=vec3(1.2,.55,.14)*exp(-d*11.)+vec3(3.,2.1,1.)*smoothstep(.022,.017,d);gl_FragColor=vec4(c,1.);${OUT}}`,
  })); sky.position.z = -90; scene.add(sky);
  const hills = ([[1, '#8f7a5a', '#eeb468', .5, 0, -70, 150, -3], [2, '#4f6650', '#c79a58', .8, 0, -52, 118, -6], [9, '#234a36', '#8a8248', 1, .5, -36, 86, -8], [4, '#0a2a1a', '#0d3420', 1.2, 1, -22, 58, -9.2]] as [number, string, string, number, number, number, number, number][])
    .map(([seed, a, b, rough, fol, z, w, y]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({ map: ridgeTexture(seed, a, b, rough, fol), transparent: true, depthWrite: false })); m.position.set(0, y, z); scene.add(m); return m; });

  const plant = new THREE.Group(); scene.add(plant);
  const husk = podTexture('#7c9a35', '#3f5c18', '#c9d36e');
  const outer = new THREE.MeshPhysicalMaterial({ map: husk, bumpMap: husk, bumpScale: 1.5, roughness: .5, clearcoat: .25, clearcoatRoughness: .5 });
  const inside = new THREE.MeshStandardMaterial({ map: podTexture('#e6d9a2', '#b59a5a', '#fff6cf'), roughness: .8, side: THREE.BackSide });
  // the hero pod, split down the front and hinged at the back
  const hinge = (side: number) => {
    const g = podGeometry(2.7, .72, 90, 90, side > 0 ? 0 : Math.PI, side > 0 ? Math.PI : Math.PI * 2);
    const h = new THREE.Group(), q = new THREE.Group(); q.position.z = .66; q.add(new THREE.Mesh(g, outer), new THREE.Mesh(g, inside)); h.position.z = -.66; h.add(q); plant.add(h); return h;
  };
  const right = hinge(1), left = hinge(-1);
  const seedGeo = new THREE.SphereGeometry(.12, 22, 16), sp = seedGeo.attributes['position']; for (let i = 0; i < sp.count; i++) { const f = 1 + .09 * Math.sin(sp.getX(i) * 55 + sp.getZ(i) * 30) * Math.cos(sp.getY(i) * 48); sp.setXYZ(i, sp.getX(i) * f, sp.getY(i) * f, sp.getZ(i) * f); } seedGeo.computeVertexNormals();
  const seedMat = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .55 });
  const seeds = scatter(seedGeo, seedMat, 120, (i, o, c) => { const a = i * 2.4, k = .37 + (i % 4) * .05, y = Math.sin(a) * k * 1.0; o.position.set(Math.cos(a) * k * .92, y * 1.15 + (i % 7 - 3) * .02, -.1 - (i % 5) * .05); if (i > 70) o.position.set((r() - .5) * .5, (i % 2 ? 1 : -1) * (.45 + r() * .42), -.12 - r() * .1); o.rotation.set(r() * 6, r() * 6, r() * 6); o.scale.set(1, .8 + r() * .4, 1); c.setHSL(.06, .4, .06 + r() * .1); });
  plant.add(seeds);
  const hole = portal(next, .4, '#ffc04a'); hole.position.z = .02; plant.add(hole);

  const stemMat = new THREE.MeshStandardMaterial({ color: '#6c8a38', roughness: .7 }), leafMat = new THREE.MeshPhysicalMaterial({ color: '#2f7030', roughness: .42, clearcoat: .4, side: THREE.DoubleSide });
  const curve = new THREE.CatmullRomCurve3([[.05, 1.3, 0], [.12, 1.75, -.05], [.7, 2.5, -.5], [2.2, 3.1, -1.2], [5, 3.5, -2]].map(p => new THREE.Vector3(...p as [number, number, number])));
  plant.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, .055, 12), stemMat));
  const small = podGeometry(1.7, .42, 50, 50);
  for (const [x, y, z, a] of [[1.55, 1.5, -1.1, .35], [2.5, 2.05, -1.6, -.2], [-1.15, 2.3, -2.4, .5], [3.2, 1.0, -2.6, .1]]) { const m = new THREE.Mesh(small, outer); m.position.set(x, y, z); m.rotation.z = a; plant.add(m); }
  for (const [x, y, z, a, b, l] of [[2.6, 3.0, -1.3, 2.2, .3, 4.2], [1.0, 3.2, -1.4, -2.6, -.3, 3.8], [3.4, -1.2, -2.2, -.7, .4, 4.6], [3.3, 1.2, -3, -1.5, .1, 4]]) { const m = new THREE.Mesh(leafGeometry(l, l * .24), leafMat); m.position.set(x, y, z); m.rotation.set(b, b, a); plant.add(m); }
  const dropGeo = new THREE.SphereGeometry(.11, 40, 40), dp = dropGeo.attributes['position']; for (let i = 0; i < dp.count; i++) { const y = dp.getY(i) / .11; if (y > 0) { const f = 1 - y * y * .75; dp.setXYZ(i, dp.getX(i) * f, dp.getY(i) * 1.7, dp.getZ(i) * f); } } dropGeo.computeVertexNormals();
  const drop = new THREE.Mesh(dropGeo, new THREE.MeshPhysicalMaterial({ color: '#f4ffe8', roughness: 0, metalness: .1, clearcoat: 1, transparent: true, opacity: .55, envMapIntensity: 3 })); plant.add(drop);

  return { scene, cam, hole, update(s, t, aspect) {
    const wide = clamp((aspect - .7) / .8), k = ramp(s, 0, CUT1) * .35 + clamp(s / CUT1) * .65;
    const open = ramp(s, .5, 1.3);
    right.rotation.y = open * 1.15; left.rotation.y = -open * 1.15;
    (hole.material as THREE.ShaderMaterial).uniforms['rim'].value = 1 - ramp(s, 1.3, CUT1); hole.visible = open > .02; hole.scale.setScalar(.35 + .65 * open);
    const sway = (1 - ramp(s, .2, 1.1)); plant.rotation.set(0, sway * (.32 + Math.sin(t * .5) * .05), sway * (.12 + Math.sin(t * .7) * .02));
    const d = 8.6 * Math.pow(.05, k), off = (1 - ramp(s, .1, 1.05));
    cam.position.set(lerp(0, -1.75, wide) * off, lerp(-1.25, .1, wide) * off, d + .03); cam.lookAt(cam.position.x, cam.position.y, -20);
    const fall = Math.max(0, s - .12); drop.position.set(.0, -1.42 - fall * fall * 14 - Math.sin(t * 1.4) * .008, .02); drop.visible = fall < 1;
    hills.forEach((h, i) => { h.position.x = -s * (i + 1) * .5; h.scale.setScalar(1 + s * .05 * i); });
  } };
}

/* ================================================= 2. tunnel */
function tunnel(next: THREE.Texture): Set3 & { hole: THREE.Mesh } {
  const scene = new THREE.Scene(), cam = setCam(), r = rng(8), LEN = 70;
  scene.background = new THREE.Color('#120d02'); scene.fog = new THREE.Fog('#5a3a08', 14, 62); scene.environmentIntensity = .16;
  const path = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 0, -12], [2.6, -.8, -28], [-1.6, .5, -46], [0, 0, -60], [0, 0, -LEN]].map(p => new THREE.Vector3(...p as [number, number, number])));
  const wall = new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 v;varying vec3 n;varying float z;void main(){v=uv;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);z=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader: `uniform float t;varying vec2 v;varying vec3 n;varying float z;${NOISE}
      void main(){float a=v.y*6.2832;vec2 q=vec2(cos(a),sin(a));
        float f=fbm(vec2(v.x*22.,0.)+q*9.),g=fbm(vec2(v.x*7.,3.)+q*26.),ring=pow(.5+.5*sin(v.x*190.+f*3.),10.);
        vec3 c=mix(vec3(.07,.09,.012),vec3(.42,.36,.07),f);c=mix(c,vec3(.95,.62,.16),smoothstep(.42,.8,g)*.75);c+=vec3(.6,.42,.12)*ring*.28;
        float streak=pow(vn(vec2(v.x*5.-t*.25,v.y*42.)),5.);c+=vec3(1.5,.95,.3)*streak*1.2;
        c*=.16+.85*pow(.5+.5*sin(a*2.+v.x*9.),2.);c=mix(c,vec3(.95,.45,.08),smoothstep(10.,60.,z)*.7);
        gl_FragColor=vec4(c,1.);${OUT}}`,
  });
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(path, 220, 2.2, 56), wall));
  scene.add(new THREE.HemisphereLight('#ffe0a0', '#5c4a10', .8)); const lamp = new THREE.PointLight('#ffc469', 26, 26); scene.add(lamp);

  // the river of cardamom along the floor
  const N = 1500, mat = new THREE.MeshStandardMaterial({ map: podTexture('#8ba844', '#46601c', '#d3d983'), roughness: .55 });
  const river = scatter(podGeometry(.42, .105, 14, 12), mat, N, (_, __, c) => c.setHSL(.19 + r() * .06, .4, .62 + r() * .35)); scene.add(river);
  const seat = Array.from({ length: N }, () => ({ u: r(), x: (r() + r() - 1) * 1.55, h: r(), a: r() * 6, b: r() * 6, w: .6 + r() * .8 }));
  const fly = Array.from({ length: 70 }, () => ({ u: r(), a: r() * 6.28, rad: .7 + r() * 1.0, w: r() * 3 }));
  const flying = scatter(podGeometry(.42, .105, 14, 12), mat, fly.length, () => 0); scene.add(flying);
  const hole = portal(next, 1.62, '#fff0c0'); scene.add(hole); const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, .17, 28, 90), new THREE.MeshStandardMaterial({ color: '#d9a441', metalness: 1, roughness: .2, envMapIntensity: 4 })); scene.add(ring);
  const at = .93, hp = path.getPointAt(at); hole.position.copy(hp); ring.position.copy(hp);
  const o = new THREE.Object3D(), p = new THREE.Vector3(), tan = new THREE.Vector3(), look = new THREE.Vector3();

  return { scene, cam, hole, update(s, t) {
    const k = clamp((s - CUT1 + .5) / (CUT2 - CUT1 + .5)), e = lerp(k, 1 - Math.pow(1 - k, 1.7), .8);
    // ease into the ring instead of clipping through it
    const u = .02 + (at - .02) * e; path.getPointAt(Math.min(u, at - .0004), p); cam.position.copy(p);
    path.getPointAt(Math.min(u + .06, .999), look); cam.lookAt(look); cam.rotation.z += Math.sin(k * 5) * .1 * (1 - k); lamp.position.copy(look);
    wall.uniforms['t'].value = t;
    const flow = t * .006 + s * .05;
    seat.forEach((q, i) => { const uu = (q.u + flow * q.w) % 1; path.getPointAt(uu * .92, p); const bed = -Math.sqrt(4.5 - q.x * q.x) ; o.position.set(p.x + q.x, p.y + Math.max(bed, -1.62) + q.h * .22 + Math.sin(t * 2 + q.a + uu * 80) * .04, p.z); o.rotation.set(1.4 + Math.sin(q.a) * .5, q.b, q.a); o.scale.setScalar(1); o.updateMatrix(); river.setMatrixAt(i, o.matrix); });
    fly.forEach((q, i) => { const uu = (q.u + flow * 2) % 1; path.getPointAt(uu * .92, p); path.getTangentAt(uu * .92, tan); o.position.set(p.x + Math.cos(q.a + t * .1) * q.rad, p.y + Math.sin(q.a + t * .1) * q.rad * .9, p.z); o.rotation.set(q.a + t * q.w * .4, q.w + t * .5, 0); o.updateMatrix(); flying.setMatrixAt(i, o.matrix); });
    river.instanceMatrix.needsUpdate = flying.instanceMatrix.needsUpdate = true;
    (hole.material as THREE.ShaderMaterial).uniforms['rim'].value = 1 - ramp(s, 3.0, CUT2);
  } };
}

/* ================================================= 3. container */
function yard(): Set3 & { pins: THREE.Vector3[] } {
  const scene = new THREE.Scene(), cam = setCam(), c = new Container();
  scene.background = new THREE.Color('#123528'); const fog = scene.fog = new THREE.Fog('#123528', 26, 62); scene.environmentIntensity = .26; scene.add(c.root);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(70, 48), new THREE.MeshStandardMaterial({ color: '#22503a', roughness: .95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const key = new THREE.DirectionalLight('#fff0d2', 2.1); key.position.set(-7, 12, 12); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0005; key.shadow.normalBias = .03;
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 10, bottom: -8, near: 1, far: 45 }); scene.add(key);
  const back = new THREE.DirectionalLight('#9be27a', .8); back.position.set(8, 6, -12); scene.add(back);
  const lamps = BAYS.map(x => { const l = new THREE.PointLight('#ffb861', 5, 5, 1.6); l.position.set(x, 2.5, .5); scene.add(l); return l; });
  const strips = BAYS.map(x => { const b = box(1.5, .05, .1, new THREE.MeshBasicMaterial({ color: '#ffe9bd' }), x, 2.78, .35); b.castShadow = false; scene.add(b); return b; });
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), pos = v(0, 0, 0), tgt = v(0, 0, 0);
  return { scene, cam, pins: BAYS.map((x, i) => v(x, [1.75, 1.85, 1.95, 1.75][i], .9)), update(s, t, aspect) {
    const portrait = aspect < 1, fit = clamp(1.55 / aspect, 1, 2.3), wide = 1.62 / aspect;
    const pull = ramp(s, CUT2 - .45, 4.35), close = ramp(s, 5.55, 6.05), ex = ramp(s, 6.15, 6.95) * (1 - ramp(s, 7.5, 8.0)), turn = ramp(s, 5.6, 6.5) * (1 - ramp(s, 7.55, 8.1)), home = ramp(s, 7.7, 8.12);
    // pulled back: the whole box on wide screens, a slow pan along the bays on phones
    const pan = portrait ? lerp(BAYS[0], BAYS[3], clamp((s - 4.3) / 1.2)) * pull * (1 - close) : 0;
    const dist = portrait ? 10.5 : 13.6 * Math.max(1, wide);
    pos.set(pan, lerp(1.4, 2.1, pull), lerp(2.5, dist, pull)); tgt.set(pan, lerp(1.2, 1.95, pull), 0);
    pos.lerp(v(9 * fit * .9, 5.2 * fit * .9, 15.5 * fit * .92), turn); tgt.lerp(v(-.1, 1.5 + ex * .9, 0), turn);
    pos.lerp(match(aspect), home); fog.near = 26 * fit; fog.far = 62 * fit; tgt.lerp(v(0, H / 2, 0), home);
    cam.position.copy(pos); cam.position.x += Math.sin(t * .3) * .08 * (1 - home) * pull; cam.lookAt(tgt);
    c.pose(ex, 1 - close); c.root.position.y = .17 + ex * 1.7;
    const lit = 1 - ramp(s, 5.8, 6.1) + ex * .6; lamps.forEach(l => (l.intensity = 5 * lit)); strips.forEach(b => (b.visible = close < .9)); key.intensity = 2.1 + ex * 1.3;
  } };
}
/** camera offset shared by the end of the container set and the start of the sea set, for a match cut */
const match = (aspect: number) => new THREE.Vector3(0, H / 2, 15 * clamp(1.4 / aspect, 1, 2.4));

/* ================================================= 4. sea */
function sea(): Set3 {
  const scene = new THREE.Scene(), cam = setCam(), r = rng(77); scene.environmentIntensity = .35;
  const SKY = `vec3 skyc(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.95,.36,.1),vec3(.04,.14,.2),pow(smoothstep(0.,.42,y),.6));float s=max(dot(normalize(d),normalize(vec3(.35,.1,-1.))),0.);return c+vec3(1.1,.5,.12)*pow(s,26.)+vec3(5.,3.4,1.8)*smoothstep(.9994,.9997,s);}`;
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(700, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;${NOISE}${SKY}void main(){vec3 n=normalize(d);vec3 c=skyc(n);float cl=smoothstep(.5,.8,fbm(vec2(n.x*5.,n.y*24.)));c=mix(c,vec3(1.,.42,.2),cl*.4*smoothstep(0.,.12,n.y));gl_FragColor=vec4(c,1.);${OUT}}` })));
  const water = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float t;varying vec3 w;${NOISE}${SKY}
      float hgt(vec2 p){return fbm(p*.16+vec2(t*.12,t*.05))*1.6+fbm(p*.55-vec2(t*.2,-t*.12))*.5;}
      void main(){vec3 e=cameraPosition-w;float far=length(e);vec2 p=w.xz;float q=.12;float h=hgt(p);
        vec3 n=normalize(vec3(h-hgt(p+vec2(q,0.)),q*mix(1.1,5.,smoothstep(20.,260.,far)),h-hgt(p+vec2(0.,q))));e/=far;
        float f=.03+.97*pow(1.-max(dot(n,e),0.),5.);vec3 rf=reflect(-e,n);rf.y=abs(rf.y);
        vec3 c=mix(vec3(.005,.07,.075)+vec3(.0,.1,.08)*smoothstep(.9,1.5,h),skyc(rf),f);
        c=mix(c,vec3(.95,.38,.12)*.9,smoothstep(180.,640.,far));gl_FragColor=vec4(c,1.);${OUT}}` });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), water); plane.rotation.x = -Math.PI / 2; scene.add(plane);
  const sun = new THREE.DirectionalLight('#ffc27a', 2.2); sun.position.set(-12, 16, 24); scene.add(sun, new THREE.HemisphereLight('#ffdcb0', '#0d3b3b', .7));

  const ship = new THREE.Group(); scene.add(ship); const DECK = 6.2;
  const hullShape = new THREE.Shape(); hullShape.moveTo(-58, -3); hullShape.lineTo(-61, DECK - 1); hullShape.lineTo(-61, DECK); hullShape.lineTo(56, DECK); hullShape.lineTo(66, DECK + 3.4); hullShape.quadraticCurveTo(59, 2, 56, -3);
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(hullShape, { depth: 13, bevelEnabled: true, bevelSize: .5, bevelThickness: .8, bevelSegments: 4 }), new THREE.MeshStandardMaterial({ color: '#123524', roughness: .55, metalness: .2 })); hull.position.z = -13; ship.add(hull);
  ship.add(box(118, .28, .12, new THREE.MeshStandardMaterial({ color: '#f1eee2', roughness: .6 }), -3, DECK - .9, 1.35));
  const white = new THREE.MeshStandardMaterial({ color: '#f1eee2', roughness: .5 }), glass = new THREE.MeshStandardMaterial({ color: '#0d2024', roughness: .1, metalness: .6 });
  for (let i = 0; i < 5; i++) ship.add(box(5.4, .7, .1, glass, -52, DECK + 2.6 + i * 2.7, -.95));
  ship.add(box(7, 19, 11, white, -52, DECK + 9.5, -6.5), box(8, 1.3, 14.5, glass, -51.8, DECK + 16.6, -6.5), box(8.6, .6, 15.5, white, -51.8, DECK + 18, -6.5), box(4, 6, 4, new THREE.MeshStandardMaterial({ color: '#3f8a2c' }), -57.5, DECK + 15, -6.5));
  // the stack. Slot (0,0,front) is the Broton container we just watched being packed.
  const wear = wearTexture(), geo = corrugated(L - .1, H, .28, .07), cols = ['#3f8a2c', '#a63a22', '#1f5c86', '#c98a1c', '#ded6c2', '#275c46', '#7c2f1f', '#38718f'];
  const slots: [number, number, number][] = []; for (let i = -3; i <= 3; i++) for (let y = 0; y < 5 - (Math.abs(i) > 2 ? 2 : i % 2 ? 1 : 0); y++) for (let z = 0; z < 4; z++) if (i || y !== 1 || z) slots.push([i * 12.5 + 3, DECK + .15 + y * (H + .14), -z * (D + .3)]);
  const col = slots.map(() => cols[Math.floor(r() * cols.length)]), face = steel('#ffffff', wear), solid = new THREE.MeshStandardMaterial({ roughness: .6, metalness: .25 });
  ship.add(scatter(geo, face, slots.length, (i, o, c) => { const [x, y, z] = slots[i]; o.position.set(x, y + H / 2, z + D / 2 - 1.3); c.set(col[i]); }));
  ship.add(scatter(new THREE.BoxGeometry(L, H, D - .16), solid, slots.length, (i, o, c) => { const [x, y, z] = slots[i]; o.position.set(x, y + H / 2, z - 1.38); c.set(col[i]).multiplyScalar(.8); }));
  const hero = new Container(); hero.pose(0, 0); const anchor = new THREE.Vector3(3, DECK + .15 + H + .14, -1.3); hero.root.position.copy(anchor); ship.add(hero.root);
  const pos = new THREE.Vector3(), tgt = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  return { scene, cam, update(s, t, aspect) {
    const fit = Math.max(1, 1.5 / aspect), out = ramp(s, CUT3 + .1, 9.15), down = ramp(s, 9.0, 9.9);
    pos.copy(anchor).add(match(aspect)); tgt.copy(anchor).add(b.set(0, H / 2, 0));
    pos.lerp(a.set(38, 11, 92 * Math.min(fit, 1.7)), out); tgt.lerp(b.set(0, 9, 0), out);
    pos.lerp(a.set(30, 1.1, 74 * Math.min(fit, 1.7)), down); tgt.lerp(b.set(2, 5, 0), down);
    cam.position.copy(pos); cam.lookAt(tgt); water.uniforms['t'].value = t;
    ship.position.y = Math.sin(t * .6) * .35 * out; ship.rotation.x = Math.sin(t * .5) * .012 * out; ship.position.x = out * 2;
  } };
}

/* ================================================= water over the lens + blend */
const FULL = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const quad = (m: THREE.ShaderMaterial) => { const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return s; };
const flood = () => new THREE.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { t: { value: 0 }, level: { value: 0 }, aspect: { value: 1 }, deep: { value: 0 } }, vertexShader: FULL,
  fragmentShader: `uniform float t,level,aspect,deep;varying vec2 v;${NOISE}
    void main(){vec2 p=vec2(v.x*aspect,v.y);float edge=level+(.02*sin(p.x*5.+t*1.7)+.012*sin(p.x*11.-t*2.3)+.03*(fbm(vec2(p.x*3.+t*.5,t*.3))-.5));
      float d=edge-v.y;if(d<0.)discard;
      vec3 c=mix(vec3(.10,.55,.52),vec3(.0,.13,.17),smoothstep(0.,1.15,d+deep*.35));
      float under=smoothstep(1.,1.3,level);vec2 q=vec2((p.x-aspect*.55)/(.25+(1.05-v.y)*1.3),1./(1.12-v.y));
      float w=abs(fbm(q*2.2+vec2(t*.12,t*.25))-fbm(q*2.6-vec2(t*.16,-t*.1)));
      c+=vec3(.55,.95,.85)*smoothstep(.09,.0,w)*smoothstep(.62,1.,v.y)*under*.55;
      float ang=(p.x-aspect*.6)/(1.7-v.y);float ray=fbm(vec2(ang*7.+t*.05,t*.12))*fbm(vec2(ang*15.-t*.08,2.));
      c+=vec3(.35,.8,.68)*ray*smoothstep(-.1,1.,v.y)*under*.95;
      for(int i=0;i<16;i++){float f=float(i);vec2 b=vec2(h21(vec2(f,1.))*aspect+.012*sin(t*2.+f),fract(h21(vec2(f,2.))+t*(.03+.05*h21(vec2(f,3.)))));float rr=.003+.007*h21(vec2(f,4.)),l=distance(p,b);c+=vec3(.6,.9,.85)*(smoothstep(rr,rr*.8,l)-smoothstep(rr*.8,rr*.5,l)*.8)*under*.55;}
      c+=vec3(.75,1.,.95)*exp(-d*170.)*.9;gl_FragColor=vec4(c,mix(.72,.97,smoothstep(.0,.9,d)*.6+under*.4));}` });

export class FilmEngine {
  private r: THREE.WebGLRenderer; private rt: THREE.WebGLRenderTarget; private farm; private tunnel; private yard; private sea; private flat = new THREE.Camera();
  private water = flood(); private waterScene = quad(this.water);
  private mix = new THREE.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { map: { value: null as THREE.Texture | null }, a: { value: 0 } }, vertexShader: FULL, fragmentShader: `uniform sampler2D map;uniform float a;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(map,v).rgb,1.);${OUT}gl_FragColor.a=a;}` });
  private mixScene = quad(this.mix); private aspect = 1; private v = new THREE.Vector3();

  constructor(canvas: HTMLCanvasElement) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.autoClear = false;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.mix.uniforms['map'].value = this.rt.texture;
    this.farm = farm(this.rt.texture); this.tunnel = tunnel(this.rt.texture); this.yard = yard(); this.sea = sea();
    const pm = new THREE.PMREMGenerator(r), env = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
    for (const s of [this.farm, this.tunnel, this.yard, this.sea]) s.scene.environment = env;
  }
  /** Compile the later sets while the visitor is still on the first one, so the cuts don't stutter. */
  async warm() { for (const s of [this.farm, this.tunnel, this.yard, this.sea]) await this.r.compileAsync(s.scene, s.cam); }

  resize(w: number, h: number) {
    this.r.setPixelRatio(Math.min(devicePixelRatio, w < 800 ? 1.5 : 1.75)); this.r.setSize(w, h, false); this.aspect = w / h;
    const b = this.r.getDrawingBufferSize(new THREE.Vector2()); this.rt.setSize(b.x, b.y);
    for (const s of [this.farm, this.tunnel, this.yard, this.sea]) { s.cam.aspect = this.aspect; s.cam.updateProjectionMatrix(); }
    for (const h2 of [this.farm.hole, this.tunnel.hole]) (h2.material as THREE.ShaderMaterial).uniforms['res'].value.copy(b);
    this.water.uniforms['aspect'].value = this.aspect;
  }
  private draw(set: Set3, s: number, t: number, target: THREE.WebGLRenderTarget | null) { set.update(s, t, this.aspect); this.r.setRenderTarget(target); this.r.clear(); this.r.render(set.scene, set.cam); }

  render(s: number, t: number, deep: number) {
    const { r, rt } = this;
    if (s < CUT1) { if (s > .45) this.draw(this.tunnel, s, t, rt); this.draw(this.farm, s, t, null); }
    else if (s < CUT2) { if (s > 2.1) this.draw(this.yard, s, t, rt); this.draw(this.tunnel, s, t, null); }
    else if (s < CUT3) this.draw(this.yard, s, t, null);
    else if (s < CUT3_END) { this.draw(this.sea, s, t, rt); this.draw(this.yard, s, t, null); this.mix.uniforms['a'].value = ramp(s, CUT3, CUT3_END); r.render(this.mixScene, this.flat); }
    else this.draw(this.sea, s, t, null);
    const level = lerp(-.1, 1.45, ramp(s, 9.05, 10));
    if (level > -.05) { const u = this.water.uniforms; u['level'].value = level; u['t'].value = t; u['deep'].value = deep; r.render(this.waterScene, this.flat); }
  }
  /** Where the spice labels sit on screen, in percent. */
  pins(): Pin[] { return this.yard.pins.map(p => { this.v.copy(p).project(this.yard.cam); return { x: this.v.x * 50 + 50, y: 50 - this.v.y * 50, visible: Math.abs(this.v.x) < .86 }; }); }
  dispose() { this.rt.dispose(); this.r.dispose(); }
}
