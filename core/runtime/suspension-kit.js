/**
 * explainer-video · core/runtime/suspension-kit.js
 * Scene kit for the "Suspension Film" style: dark steel objects, one red accent, and six camera rigs.
 * Every frame is a pure function of film time. Used by styles/suspension-film/demo and by the
 * HyperFrames starter that styles/suspension-film/template/new.mjs creates.
 *
 *   const film = createSuspension({ canvas, plan, width, height });
 *   film.renderAt(seconds);            // draws the 3D shot under that time, returns false between 3D shots
 *   film.labelsAt(seconds);            // [{ text, x, y, alpha }] captions pinned to objects
 *
 * Shots are written in beats: { at, rig, object, ... }. A shot lasts until the next one starts.
 * Times inside a shot (openAt, watchAt, ...) are beats counted from the start of that shot.
 */
import * as THREE from "/node_modules/three/build/three.module.js";
import { RoomEnvironment } from "/node_modules/three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const PALETTE = { ground: "#0b0c0e", ink: "#efebe2", dim: "#8d9296", red: "#ff3527", gold: "#d2a15a" };

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x) => Math.min(1, Math.max(0, x));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const ease = (t, a, b) => { const x = lin(t, a, b); return x * x * x * (x * (6 * x - 15) + 10); };
const out = (t, a, b) => 1 - Math.pow(1 - lin(t, a, b), 4);
const mix = (a, b, k) => a + (b - a) * k;
function rng(seed) { let a = seed; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function createSuspension({ canvas, plan, width = 1920, height = 1080, objects: custom }) {
  const portrait = height > width, beat = 60 / plan.bpm;
  const RED = new THREE.Color(plan.accent || PALETTE.red);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;

  // ---------- materials: two steels, one black, white lamps, one accent. Gold is for a single "machine" shot.
  const std = (color, metalness, roughness) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const steel = std(0xa4a9ae, 0.85, 0.36), dark = std(0x33373b, 0.7, 0.5), black = std(0x050506, 0.2, 0.7), gold = std(0xd2a15a, 1, 0.27), paper = std(0xd9d6ce, 0, 0.85);
  const lamp = new THREE.MeshBasicMaterial({ color: 0xf2eee4 }), redLamp = new THREE.MeshBasicMaterial({ color: RED });
  const glowTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d"), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.2, "rgba(255,255,255,.42)"); r.addColorStop(0.5, "rgba(255,255,255,.1)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
  })();
  const glow = (color, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(size); return s; };
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
  const box = (w, h, d, m, x = 0, y = 0, z = 0, r = 0.04) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m, x, y, z);
  const cyl = (r, h, m, x = 0, y = 0, z = 0, s = 40, r2 = r) => mesh(new THREE.CylinderGeometry(r, r2, h, s), m, x, y, z);
  const group = (...kids) => { const g = new THREE.Group(); kids.forEach((k) => g.add(k)); return g; };

  // ---------- objects. Each is about 2 units tall and centred. userData.open(k) 0..1 and userData.eye are optional.
  const objects = {
    lock() {
      const g = group(box(1.7, 1.4, 0.62, steel, 0, -0.35, 0, 0.16), box(1.36, 1.06, 0.06, dark, 0, -0.35, 0.31, 0.08));
      for (const [x, y] of [[-0.58, 0.08], [0.58, 0.08], [-0.58, -0.78], [0.58, -0.78]]) { const b = cyl(0.05, 0.05, steel, x, y, 0.345, 18); b.rotation.x = Math.PI / 2; g.add(b); }
      g.add(mesh(new THREE.TorusGeometry(0.27, 0.035, 14, 48), steel, 0, -0.35, 0.345));
      const hole = cyl(0.1, 0.03, black, 0, -0.29, 0.345, 28); hole.rotation.x = Math.PI / 2; g.add(hole);
      g.add(box(0.08, 0.24, 0.03, black, 0, -0.42, 0.345, 0.01));
      const eye = glow(RED, 1.2); eye.position.set(0, -0.35, 0.5); eye.material.opacity = 0; g.add(eye);
      const hinge = new THREE.Group(); hinge.position.set(-0.5, 0.3, 0);
      class U extends THREE.Curve {
        getPoint(t, o = V(0, 0, 0)) { // the left leg runs down inside the body so the open shackle never floats
          const leg = 0.55, r = 0.5, low = 0.6, s = t * (low + leg * 2 + Math.PI * r) - low;
          if (s < leg) return o.set(0, s, 0);
          if (s < leg + Math.PI * r) { const a = (s - leg) / r; return o.set(r - r * Math.cos(a), leg + r * Math.sin(a), 0); }
          return o.set(2 * r, leg - (s - leg - Math.PI * r), 0);
        }
      }
      hinge.add(mesh(new THREE.TubeGeometry(new U(), 80, 0.125, 20), steel)); g.add(hinge);
      g.userData = { eye, open(k) { hinge.position.y = 0.3 + 0.3 * clamp(k * 2.5); hinge.rotation.y = -0.62 * clamp((k - 0.3) / 0.7); } };
      return g;
    },
    key() {
      const g = group(mesh(new THREE.TorusGeometry(0.42, 0.11, 20, 64), steel, 0, 0.72, 0), box(0.17, 1.45, 0.14, steel, 0, -0.42, 0, 0.05), box(0.28, 0.12, 0.2, steel, 0, 0.24, 0, 0.03));
      [[-0.62, 0.3], [-0.82, 0.22], [-1.03, 0.34]].forEach(([y, w]) => g.add(box(w, 0.13, 0.12, steel, 0.06 + w / 2, y, 0, 0.02)));
      return g;
    },
    phone() {
      const g = group(box(1.02, 2.0, 0.13, dark, 0, 0, 0, 0.1), box(0.92, 1.88, 0.02, black, 0, 0, 0.065, 0.06));
      [[0.55, 0.5, 0.5], [0.3, 0.36, 0.09], [-0.1, 0.62, 0.05], [-0.25, 0.62, 0.05], [-0.62, 0.62, 0.2]].forEach(([y, w, h]) => g.add(box(w, h, 0.015, lamp, 0, y, 0.082, 0.02)));
      return g;
    },
    router() {
      const g = group(box(1.9, 0.34, 1.1, steel, 0, -0.75, 0, 0.1));
      [-0.75, -0.25, 0.25, 0.75].forEach((x, i) => { const a = box(0.12, 1.45, 0.07, dark, x, 0.05, -0.42, 0.03); a.rotation.z = (i - 1.5) * -0.13; g.add(a, box(0.07, 0.04, 0.02, lamp, x * 0.6, -0.74, 0.56, 0.01)); });
      return g;
    },
    server(seed = 3) {
      const g = group(box(1.3, 2.3, 1.1, dark, 0, 0.1, 0, 0.05)), r = rng(seed), rows = 8;
      for (let i = 0; i < rows; i++) { const y = -0.88 + (i * 1.96) / (rows - 1); g.add(box(1.14, 1.5 / rows, 0.05, steel, 0, y, 0.555, 0.02)); for (let j = 0; j < 5; j++) if (r() > 0.35) g.add(box(0.045, 0.045, 0.02, lamp, -0.45 + j * 0.1, y, 0.59, 0.01)); }
      return g;
    },
    building() {
      const g = new THREE.Group(); [0, 1, 2].forEach((i) => g.add(box(2.3 - i * 0.18, 0.12, 1.5 - i * 0.14, steel, 0, -0.98 + i * 0.12, 0, 0.02)));
      for (let i = 0; i < 5; i++) g.add(cyl(0.11, 1.15, steel, -0.78 + i * 0.39, -0.1, 0.45, 24, 0.13));
      g.add(box(1.7, 1.15, 0.7, dark, 0, -0.1, -0.15, 0.02), box(2.1, 0.16, 1.35, steel, 0, 0.55, 0, 0.02));
      const sh = new THREE.Shape(); sh.moveTo(-1.08, 0); sh.lineTo(1.08, 0); sh.lineTo(0, 0.55); sh.closePath();
      g.add(mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.3, bevelEnabled: false }), steel, 0, 0.63, -0.65)); return g;
    },
    shop() {
      const g = group(box(2.1, 1.5, 1.1, dark, 0, -0.35, -0.1, 0.03), box(1.15, 0.8, 0.04, lamp, -0.32, -0.42, 0.46, 0.01), box(0.45, 1.02, 0.04, black, 0.68, -0.58, 0.46, 0.01), box(2.2, 0.3, 0.1, steel, 0, 0.62, 0.5, 0.02));
      for (let i = 0; i < 8; i++) { const a = box(0.26, 0.06, 0.6, i % 2 ? steel : dark, -0.92 + i * 0.263, 0.3, 0.68, 0.01); a.rotation.x = 0.5; g.add(a); }
      return g;
    },
    document() {
      const g = group(box(1.5, 2.05, 0.04, paper, 0, 0, 0, 0.01));
      [0.72, 0.42, 0.24, 0.06, -0.12, -0.42, -0.6].forEach((y, i) => g.add(box(i ? 1.12 - ((i * 37) % 30) / 100 : 0.7, i ? 0.05 : 0.12, 0.012, black, i ? -0.05 : -0.22, y, 0.024, 0.005)));
      return g;
    },
    crate() { const k = mesh(new THREE.TorusGeometry(0.4, 0.09, 14, 40, Math.PI), steel, 0, 0.62, 0); return group(box(1.7, 1.35, 1.3, steel, 0, -0.1, 0, 0.1), box(1.4, 1.05, 0.05, dark, 0, -0.1, 0.65, 0.05), k); },
    machine() { // a tall gold cryostat-like tower; use rig "rise"
      const g = new THREE.Group(), R = [2.0, 1.75, 1.5, 1.22, 0.95], Y = [3.0, 1.75, 0.6, -0.45, -1.4];
      R.forEach((r, i) => {
        g.add(cyl(r, 0.12, gold, 0, Y[i], 0, 96), cyl(r * 0.98, 0.05, steel, 0, Y[i] - 0.09, 0, 96));
        if (i < 4) {
          const h = Y[i] - Y[i + 1], my = (Y[i] + Y[i + 1]) / 2, rr = R[i + 1] * 0.86;
          for (let j = 0; j < 6; j++) { const a = (j / 6) * Math.PI * 2; g.add(cyl(0.05, h, steel, Math.cos(a) * rr, my, Math.sin(a) * rr, 16)); }
          for (let j = 0; j < 14; j++) { const a = (j / 14) * Math.PI * 2 + 0.2, q = rr * 0.66, pts = []; for (let k = 0; k <= 28; k++) { const f = k / 28, bend = Math.sin(f * Math.PI * 4) * 0.07 * Math.sin(f * Math.PI); pts.push(V(Math.cos(a) * (q + bend), Y[i] - f * h, Math.sin(a) * (q + bend))); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.022, 8), gold)); }
          g.add(cyl(0.2, h * 0.5, gold, 0, my, 0, 32));
        }
      });
      const e = glow(RED, 2.2); e.position.set(0, -2.65, 0); g.add(cyl(0.42, 1.0, gold, 0, -2.0, 0, 64), cyl(0.44, 0.06, steel, 0, -2.52, 0, 64), e); return g;
    },
  };
  // your own objects: createSuspension({ objects: ({ group, box, cyl, mesh, steel, dark, ... }) => ({ camera() { return group(...) } }) })
  if (custom) Object.assign(objects, custom({ THREE, group, box, cyl, mesh, glow, rng, steel, dark, black, gold, paper, lamp, redLamp }));
  const make = (name, ...a) => {
    const f = objects[name || "lock"]; if (!f) throw new Error(`suspension-kit: unknown object "${name}". Known: ${Object.keys(objects).join(", ")}`);
    const g = f(...a); g.userData.open ||= () => {}; return g;
  };
  // a red lens that watches: the threat always has the same face
  const watcher = () => { const l = new THREE.PointLight(RED, 14, 9, 1.6); l.position.z = 1.2; const gl = glow(RED, 3.2); gl.position.z = 0.5; return group(mesh(new THREE.SphereGeometry(0.62, 48, 32), black), mesh(new THREE.TorusGeometry(0.66, 0.05, 16, 80), dark, 0, 0, 0.12), mesh(new THREE.TorusGeometry(0.34, 0.022, 12, 64), redLamp, 0, 0, 0.53), mesh(new THREE.SphereGeometry(0.11, 24, 16), redLamp, 0, 0, 0.56), gl, l); };

  function set(fov, fog) {
    const s = new THREE.Scene(); s.background = new THREE.Color(0x0b0c0e); s.environment = env; s.environmentIntensity = 0.26;
    if (fog) s.fog = new THREE.Fog(0x0b0c0e, fog[0], fog[1]);
    return { s, c: new THREE.PerspectiveCamera(fov, width / height, 0.05, 200) };
  }
  const sun = (s, x, y, z, i, color = 0xfff3e2) => { const l = new THREE.DirectionalLight(color, i); l.position.set(x, y, z); s.add(l); return l; };
  const setEye = (o, k) => { if (o.userData.eye) o.userData.eye.material.opacity = k; };
  const opening = (o, u, d) => o.openAt != null ? ease(u, o.openAt * beat, o.openAt * beat + 0.55) : 0;

  // ---------- rigs. build(shot, seconds) returns { s, c, at(u) } where u = seconds since the shot began
  const rigs = {
    // hero: slow rack-in on one object, light sweeps across it, red rim grows behind. Titles, statements, rules.
    hero(o, d) {
      const { s, c } = set(30), g = make(o.object); s.add(g); sun(s, 3, 4, 4, 1.6);
      const rim = new THREE.PointLight(RED, 0, 20, 1.6), sweep = new THREE.PointLight(0xfff1dd, 0, 14, 1.5); s.add(rim, sweep);
      const x = portrait ? 0 : o.x ?? 2.15, y = portrait ? 0.75 : 0.02, a = o.turn || [-0.95, -0.28], red = o.redAt ?? 0.2;
      return { s, c, at(u) {
        g.position.set(x, y, 0); g.rotation.set(0.06, mix(a[0], a[1], out(u, 0, d * 1.05)) + 0.03 * u, 0); g.scale.setScalar(o.size || 1); g.userData.open(opening(o, u));
        const r = o.redAt === null ? 0 : ease(u, red * beat, red * beat + 1.1); rim.position.set(x + 2.15, -0.8, -1.4); rim.intensity = 46 * r; setEye(g, 0.85 * r);
        sweep.position.set(mix(x - 5, x + 4, ease(u, 0.1, Math.max(2.4, d * 0.85))), 1.2, 3); sweep.intensity = 22;
        c.position.set(0, 0.15, mix(9.6, 8.2, out(u, 0, d * 1.05)) * (portrait ? 1.12 : 1)); c.lookAt(0, 0.1, 0);
      } };
    },
    // follow: the camera rides with a glowing parcel from place to place, one hop per beat, then pulls wide as the watcher copies it
    follow(o, d) {
      const { s, c } = set(32, [16, 44]); sun(s, -4, 8, 6, 2.1); sun(s, 6, 3, -6, 0.9, 0x9fb4c8);
      const nodes = o.nodes, n = nodes.length, mid = 6 * Math.min(n - 1, o.watchNode ?? Math.floor(n / 2)), first = (o.hopFrom ?? 1) * beat, hop = (o.hopBeats ?? 1) * beat;
      const watch = o.watchAt != null ? o.watchAt * beat : Infinity, shut = o.lockAt != null ? o.lockAt * beat : Infinity;
      const floor = mesh(new THREE.PlaneGeometry(160, 60), std(0x101214, 0.35, 0.55), 3 * n, -1.25, 0); floor.rotation.x = -Math.PI / 2; s.add(floor);
      nodes.forEach((q, i) => {
        s.add(cyl(1.35, 0.16, dark, 6 * i, -1.15, 0, 64)); const r = mesh(new THREE.TorusGeometry(1.35, 0.018, 10, 90), lamp, 6 * i, -1.06, 0); r.rotation.x = Math.PI / 2; s.add(r);
        const g = make(q.object, i + 3); g.position.x = 6 * i; g.rotation.y = i === n - 1 ? -0.3 : 0.34; s.add(g);
        if (i < n - 1) { const w = cyl(0.022, 3, new THREE.MeshBasicMaterial({ color: 0x6f757a }), 6 * i + 3, -1.02, 0, 10); w.rotation.z = Math.PI / 2; s.add(w); }
      });
      const pg = glow(0xfff2dc, 2.4), parcel = group(box(0.46, 0.46, 0.46, lamp, 0, 0, 0, 0.05), pg), eye = watcher(), beam = cyl(0.014, 1, redLamp, 0, 0, 0, 8), lock = make("lock");
      const copies = Array.from({ length: 6 }, () => { const g = group(box(0.3, 0.3, 0.3, redLamp, 0, 0, 0, 0.03), glow(RED, 1.1)); s.add(g); return g; }); s.add(parcel, eye, beam, lock);
      const path = (u) => { let x = 0; for (let i = 0; i < n - 1; i++) x += 6 * ease(u, first + i * hop - 0.05, first + i * hop + Math.min(0.62, hop * 0.85)); return V(x, 1.55 + 0.55 * Math.sin((Math.PI * (x % 6)) / 6), 0.7); };
      return { s, c, nodes: nodes.map((q, i) => ({ text: q.label, p: portrait ? V(6 * i, 2.75, 0.7) : V(6 * i, -1.55, 1.3), from: Math.max(0.1, first + (i - 1) * hop + 0.15), to: 6 * i === mid && !portrait ? Infinity : watch })), at(u) {
        const w = watch < Infinity ? ease(u, watch - 0.2, watch + 1) : 0, p = path(u).lerp(V(mid, 1.75, 0.9), w); parcel.position.copy(p); parcel.scale.setScalar(ease(u, 0, 0.45) * mix(1, 1.25, w)); parcel.rotation.y = u * 1.1;
        const lx = portrait ? 0 : 1, drift = 0.12 * u;
        c.position.set(mix(p.x - 1.5 * lx, mid - lx + drift, w), mix(1.5, 1.2, w), mix(portrait ? 11.5 : 9.6, portrait ? 17 : 13.6, w)); c.lookAt(mix(p.x - 1.9 * lx, mid - 1.2 * lx + drift, w), mix(portrait ? -0.5 : 0.35, portrait ? 0.4 : 0.75, w), 0);
        const a = watch < Infinity ? out(u, watch, watch + 0.8) : 0; eye.visible = a > 0; eye.position.set(mid + (portrait ? 1.7 : 4.1), mix(6.5, portrait ? 4.3 : 3.1, a), 1.2); eye.lookAt(p);
        const from = eye.position, v = from.clone().sub(p), k = a > 0 ? ease(u, watch + 0.6, watch + 1) : 0; beam.visible = k > 0; beam.position.copy(p).addScaledVector(v, 1 - k / 2); beam.scale.y = Math.max(0.001, v.length() * k); beam.quaternion.setFromUnitVectors(V(0, 1, 0), v.clone().normalize());
        copies.forEach((g, i) => { const q = a > 0 ? lin(u, watch + 1 + i * 0.42, watch + 1.9 + i * 0.42) : 0; g.visible = q > 0 && q < 1; g.position.lerpVectors(p, from, q); g.rotation.set(u * 2, u * 3, 0); g.scale.setScalar(1 - 0.6 * q); });
        const l = shut < Infinity ? out(u, shut - 0.25, shut) : 0; lock.visible = l > 0; lock.position.set(p.x, p.y + 0.12, p.z + 0.35); lock.scale.setScalar(l > 0 ? mix(1.5, 0.62, l) : 0); lock.userData.open(1 - ease(u, shut, shut + 0.15)); lock.rotation.y = -0.25 + 0.1 * Math.sin(u); pg.material.opacity = mix(1, 0.35, l);
      } };
    },
    // collect: one item, then hundreds fly in and fill a wall while the camera backs away. Scale as a feeling.
    collect(o, d) { return wall(o, d, false); },
    // reveal: push in on the one item in that wall that opens. Built for the last shot.
    reveal(o, d) { return wall(o, d, true); },
    // rise: start low under a tall machine, rise and back off as it turns
    rise(o, d) {
      const { s, c } = set(30, [14, 30]); sun(s, 4, 5, 6, 2.6); sun(s, -6, 1, 2, 0.9, 0xa8bccf); const r = new THREE.PointLight(RED, 16, 18, 1.5); r.position.set(3.4, -3.4, 3); s.add(r);
      const g = make(o.object || "machine"); s.add(g);
      return { s, c, at(u) { const k = out(u, 0, 4); g.position.set(portrait ? 0 : 3.1, portrait ? 1.6 : 0.1, 0); g.rotation.y = 0.12 * u; c.position.set(0, mix(-2.4, 0.2, k), mix(8.6, portrait ? 17 : 13.4, k) - 0.05 * u); c.lookAt(portrait ? 0 : mix(1, 0, k), mix(-0.9, 0.1, k), 0); } };
    },
    // field: an ordered lattice grows around the object and the camera dollies past it. Protection, rules, hope.
    field(o, d) {
      const { s, c } = set(38, [7, 25]); sun(s, 3, 5, 6, 2.2); const g = make(o.object); s.add(g); const x = portrait ? 0 : 1.9, y = portrait ? 0.9 : 0.2, lp = [], v = [], r = rng(5);
      for (let i = -9; i <= 9; i++) for (let j = -5; j <= 5; j++) for (let k = -9; k <= 0; k++) lp.push(V(i * 1.7 + (j % 2) * 0.85, j * 1.45, k * 1.7));
      const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 12, 8), lamp, lp.length); dots.frustumCulled = false; s.add(dots);
      lp.forEach((p) => { if (r() < 0.32) v.push(p.x, p.y, p.z, p.x + 1.7, p.y, p.z); if (r() < 0.32) v.push(p.x, p.y, p.z, p.x, p.y, p.z + 1.7); });
      const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); s.add(new THREE.LineSegments(bg, new THREE.LineBasicMaterial({ color: 0x4d5459 })));
      const M = new THREE.Matrix4(), hub = V(x, y, 1);
      return { s, c, at(u) {
        const k = out(u, 0.1, 1.5); lp.forEach((p, i) => { const q = p.distanceTo(hub) < 2.3 ? 0 : k; dots.setMatrixAt(i, M.makeScale(q, q, q).setPosition(p)); }); dots.instanceMatrix.needsUpdate = true;
        g.position.copy(hub); g.scale.setScalar(Math.max(0.001, 1.15 * out(u, 0.25, 1.1))); g.rotation.set(0.05, -0.9 + 0.13 * u, 0); g.userData.open(1 - ease(u, beat, beat + 0.35));
        c.position.set(portrait ? mix(-1, 0.6, lin(u, 0, d)) : mix(-1.6, 0.6, lin(u, 0, d)), 0.9, mix(12.4, 10.2, out(u, 0, d))); c.lookAt(portrait ? 0 : 0.2, 0.1, 0);
      } };
    },
  };

  function wall(o, d, done) {
    const { s, c } = set(34, [14, 46]), key = sun(s, 5, 9, 12, 1.5), red = new THREE.PointLight(RED, 60, 40, 1.5); s.add(red);
    const COLS = 34, ROWS = portrait ? 31 : 17, CW = 1.25, CH = 1.12, N = COLS * ROWS, HERO = Math.floor(ROWS / 2) * COLS + COLS / 2;
    const slot = (i) => V(((i % COLS) - (COLS - 1) / 2) * CW, (Math.floor(i / COLS) - (ROWS - 1) / 2) * CH, 0), T = new THREE.Matrix4();
    const hz = new THREE.InstancedMesh(new THREE.BoxGeometry(COLS * CW, 0.07, 1.2), dark, ROWS + 1), vt = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, ROWS * CH, 1.2), dark, COLS + 1);
    for (let i = 0; i <= ROWS; i++) hz.setMatrixAt(i, T.makeTranslation(0, (i - ROWS / 2) * CH, 0)); for (let i = 0; i <= COLS; i++) vt.setMatrixAt(i, T.makeTranslation((i - COLS / 2) * CW, 0, 0));
    s.add(mesh(new THREE.BoxGeometry(COLS * CW, ROWS * CH, 0.1), black, 0, 0, -0.65), hz, vt);
    const crates = new THREE.InstancedMesh(new RoundedBoxGeometry(0.74, 0.6, 0.6, 2, 0.05), std(0xffffff, 0.75, 0.42), N), hoops = new THREE.InstancedMesh(new THREE.TorusGeometry(0.19, 0.045, 10, 24, Math.PI), steel, N), pins = new THREE.InstancedMesh(new THREE.CircleGeometry(0.06, 16), redLamp, N);
    [hz, vt, crates, hoops, pins].forEach((x) => { x.frustumCulled = false; s.add(x); });
    const r = rng(11), fill = d * (o.fill ?? 0.62), plan = Array.from({ length: N }, (_, i) => { const p = slot(i), q = Math.hypot(p.x, p.y * 1.4); return { p, at: -0.25 + fill * Math.pow(clamp((q + r() * 5) / 28), 0.62), from: V(p.x * 0.4 + 9 + r() * 6, p.y * 0.4 + (r() - 0.5) * 6, 20 + r() * 6), spin: r() * 6 }; });
    const hero = make(o.object); hero.visible = done; s.add(hero);
    const cS = new THREE.Color(0x9ba0a5), cc = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V(1, 1, 1), P = V(0, 0, 0), up = new THREE.Matrix4().makeTranslation(0, 0.29, 0), front = new THREE.Matrix4().makeTranslation(0, 0, 0.31), tmp = new THREE.Matrix4();
    let still = false;
    const place = (u) => {
      if (done && still) return; still = done;
      plan.forEach((b, i) => {
        const k = done ? 1 : ease(u, b.at - 0.9, b.at); P.lerpVectors(b.from, b.p, k); Q.setFromEuler(E.set((1 - k) * b.spin, (1 - k) * b.spin * 1.4, 0)); S.setScalar(k <= 0 || (done && i === HERO) ? 0 : 1);
        crates.setMatrixAt(i, M.compose(P, Q, S)); hoops.setMatrixAt(i, tmp.multiplyMatrices(M, up)); pins.setMatrixAt(i, tmp.multiplyMatrices(M, front)); crates.setColorAt(i, cc.copy(RED).lerp(cS, done ? 1 : ease(u, b.at - 0.1, b.at + 0.7)));
      });
      crates.instanceMatrix.needsUpdate = hoops.instanceMatrix.needsUpdate = pins.instanceMatrix.needsUpdate = crates.instanceColor.needsUpdate = true;
    };
    return { s, c, at(u) {
      place(u);
      if (!done) {
        const e = d * 0.85, z = ease(u, -0.4, e), q = 0.42 * Math.max(0, u - e * 0.75) * ease(u, e * 0.75, e + 0.4); c.position.set(mix(1.2, portrait ? -3 : -7.5, z) + q, mix(0.2, 2.6, z), mix(6.2, portrait ? 29 : 25, z)); c.lookAt(mix(0.6, portrait ? 0 : -1.2, z), mix(-0.2, -0.4, z), 0); red.position.set(mix(4, 14, z), 2, 7); red.intensity = 70; return;
      }
      const h = slot(HERO), z = out(u, 0, d * 1.05), k = opening(o, u); hero.position.set(h.x, h.y - 0.06, 0.84); hero.scale.setScalar(0.36 * (o.size || 1)); hero.rotation.y = -0.2; hero.userData.open(k); setEye(hero, 0.35 + 0.65 * k);
      const side = portrait ? 0.1 : 1; c.position.set(h.x + mix(1.5, 0.75, z) * side, h.y + mix(0.55, 0.22, z), mix(6.4, 4.2, z) * (portrait ? 1.15 : 1)); c.lookAt(h.x - mix(1, 0.62, z) * side, h.y - (portrait ? 0.32 : 0.02), 0);
      red.position.set(h.x + 0.35, h.y + 0.1, 1.15); red.intensity = mix(0.6, 5, k); key.intensity = 0.55;
    } };
  }

  // ---------- timeline
  const end = plan.beats, shots = plan.shots.map((o, i) => ({ ...o, a: o.at * beat, b: (plan.shots[i + 1]?.at ?? end) * beat }));
  shots.forEach((q) => { if (q.rig) { if (!rigs[q.rig]) throw new Error(`suspension-kit: unknown rig "${q.rig}". Known: ${Object.keys(rigs).join(", ")}`); q.view = rigs[q.rig](q, q.b - q.a); q.view.at(0); renderer.compile(q.view.s, q.view.c); } });
  const shotAt = (t) => shots.find((q) => t >= q.a - 1e-6 && t < q.b - 1e-6) || (t >= shots.at(-1).b - 1e-6 ? shots.at(-1) : null);
  return {
    THREE, renderer, shots, shotAt, beat, portrait,
    renderAt(t) { const q = shotAt(t); if (!q?.view) return false; q.view.at(t - q.a); renderer.render(q.view.s, q.view.c); return true; },
    labelsAt(t) {
      const q = shotAt(t); if (!q?.view?.nodes) return []; const u = t - q.a; q.view.c.updateMatrixWorld();
      return q.view.nodes.map((n) => { const v = n.p.clone().project(q.view.c); return { text: n.text, x: (v.x * 0.5 + 0.5) * width, y: Math.max(portrait ? 150 : 60, (-v.y * 0.5 + 0.5) * height), alpha: n.text && v.x > (portrait ? -0.45 : -0.2) && v.x < (portrait ? 0.45 : 0.78) ? ease(u, n.from, n.from + 0.35) * (n.to < Infinity ? 1 - ease(u, n.to - 0.4, n.to) : 1) : 0 }; });
    },
  };
}
