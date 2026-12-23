// The hill itself: road path, slopes, biomes, terrain chunks, junctions and scenery.
import * as THREE from 'three';

export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const hash = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = a => a[Math.random() * a.length | 0];

export const ROAD = 7.9, RAIL = 8.45, LANE = 3.5;

/* ---------- junctions sit at fixed distances down the hill ---------- */
export const junctionS = k => 520 + k * 640 + Math.floor(hash(k + 3) * 150);
export function nearestJunction(s) {
  const k = Math.max(0, Math.round((s - 595) / 640));
  let best = null, bd = 1e9;
  for (let i = Math.max(0, k - 1); i <= k + 1; i++) { const j = junctionS(i), d = Math.abs(j - s); if (d < bd) { bd = d; best = j; } }
  return best;
}

/* ---------- road path: distance s -> world position ---------- */
const DS = 2, X = [0], Y = [0], Z = [0], H = [0], G = [.02], K = [0];
const headingAt = s => smooth(20, 260, s) * (.5 * Math.sin(s / 190) + .2 * Math.sin(s / 90 + 1.3));
function slopeAt(s) {
  let g = .16 + .055 * Math.sin(s / 75) + .045 * Math.sin(s / 33 + 2);
  g = lerp(.02, g, smooth(26, 62, s));
  const j = nearestJunction(s), q = Math.abs(s - j);
  g += .12 * smooth(14, 24, s - j) * (1 - smooth(42, 70, s - j));      // the drop after a flat crossing: this is where you fly
  return lerp(.012, g, smooth(13, 21, q));
}
function grow(n) {
  while (X.length <= n) {
    const i = X.length, s = i * DS, h = headingAt(s - DS / 2), g = slopeAt(s - DS / 2);
    X.push(X[i - 1] + Math.sin(h) * DS); Z.push(Z[i - 1] - Math.cos(h) * DS); Y.push(Y[i - 1] - g * DS);
    H.push(headingAt(s)); G.push(slopeAt(s)); K.push((headingAt(s + 1) - headingAt(s - 1)) / 2);
  }
}
const at = (A, s) => { const f = Math.max(0, s) / DS, i = f | 0; grow(i + 2); return A[i] + (A[i + 1] - A[i]) * (f - i); };
export const roadY = s => s < 0 ? -s * .02 : at(Y, s);
export const heading = s => at(H, s);
export const slope = s => at(G, s);
export const curve = s => at(K, s);
export function place(s, d, up = 0, out = new THREE.Vector3()) {
  const h = heading(s), back = s < 0 ? s : 0;
  return out.set(at(X, s) + Math.cos(h) * d + Math.sin(h) * back, roadY(s) + up, at(Z, s) + Math.sin(h) * d - Math.cos(h) * back);
}

/* ---------- biomes: summit to sea, then round again ---------- */
export const BIOME_LEN = 1300;
const c = h => new THREE.Color(h);
const T_ = ['#f0d9b0', '#e9a98a', '#f4efe4', '#b9d3cf', '#e8c25e', '#c9b0d0'], N_ = ['#ff9fb0', '#8fe0dc', '#f4efe4', '#ffd98a', '#b7a6f0'];
export const BIOMES = [
  { name: 'The Summit', fogF: 400, wet: .12, snow: 1, cloud: .35, ray: .5, bloom: .7, exp: 1.0, sh: '#dfe8ff', hi: '#fffdf6', sat: 1.1, con: 1.08, wx: ['#ffffff', .8, .035, 0, .5, -1.7, 1.2], ground: ['#f3f7ff', '#dbe6f7'], bank: '#a9b4c8', road: '#8b93a1', top: '#2f7fd6', hor: '#d9ecfa', sun: '#ffe9c4', sunI: 3.1, sky: '#a8ccf5', gnd: '#b9c6dc', hemi: 1.35, el: 27, az: 62, amp: 34, night: 0,
    props: [['PINESNOW', 9, 70, 5.2], ['ROCK', 10, 60, 1.4], ['CHALET', 17, 34, .35], ['SNOWMAN', 10.5, 14, .16], ['SNOWBANK', 9.9, 16, 2.6], ['LOGS', 11.5, 16, .22], ['TUFT', 9.4, 20, 5, ['#b9b48f', '#8f9a7c']], ['FENCE', 12, 13, .5], ['BALLOON', 70, 120, .1]] },
  { name: 'Pine Pass', fogF: 420, wet: .1, snow: 0, cloud: .95, ray: .7, bloom: .7, exp: 1.04, sh: '#e2f0ee', hi: '#fffbea', sat: 1.12, con: 1.08, wx: ['#fff6c8', .16, .022, 0, .7, -.12, .3], ground: ['#6fa653', '#4f8a4a'], bank: '#7d7466', road: '#7c828b', top: '#3a95dc', hor: '#dff1ea', sun: '#fff0cf', sunI: 3.2, sky: '#bfdcef', gnd: '#83906c', hemi: 1.35, el: 42, az: 40, amp: 32, night: 0,
    props: [['PINE', 9.5, 85, 8], ['ROCK', 10, 50, 1], ['TREE', 14, 50, .7, ['#7fb84e', '#5fa04a']], ['TURBINE', 60, 110, .12], ['TUFT', 9.3, 26, 26, ['#7fbf4d', '#5fa445', '#9ccb58']], ['FLOWERS', 9.8, 22, 5], ['BUSH', 10.5, 40, 3, ['#5fa04a', '#7fb84e', '#4a8a45']], ['BIRCH', 11, 45, 1.4, ['#a8c952', '#8fbc4a']], ['LOGS', 11.5, 17, .3], ['BALLOON', 60, 110, .16]] },
  { name: 'Harvest Valley', fogF: 400, wet: .1, snow: 0, cloud: .7, ray: 1.1, bloom: .8, exp: 1.02, sh: '#f0e2ea', hi: '#fff6e2', sat: 1.1, con: 1.06, wx: ['#f08a2a', .3, .075, 1, 1, -1.5, 1.6], ground: ['#dcb050', '#c48f3c'], bank: '#9a6f45', road: '#8b8480', top: '#4d8fc9', hor: '#ffdca6', sun: '#ffc06a', sunI: 3.5, sky: '#e6dccb', gnd: '#a88f6e', hemi: 1.35, el: 21, az: 70, amp: 15, night: .08,
    props: [['TREE', 11, 70, 3.6, ['#e8742c', '#f0a02c', '#d94f2a', '#c9b03a']], ['HAY', 11, 60, 1.6], ['BARN', 22, 42, .28], ['TURBINE', 60, 110, .14], ['ROCK', 10, 40, .3], ['TUFT', 9.3, 26, 26, ['#e0b44c', '#c9953a', '#efcd6a']], ['FLOWERS', 9.8, 20, 2], ['BUSH', 10.5, 40, 2, ['#c9702c', '#a8842e']], ['BIRCH', 11, 45, 1.6, ['#f2b632', '#ee9428']], ['FENCE', 11.6, 12.4, 2.6], ['BALLOON', 55, 110, .22]] },
  { name: 'Sunset Town', fogF: 380, wet: .3, snow: 0, cloud: .4, ray: 1.2, bloom: .95, exp: 1.06, sh: '#e0daf6', hi: '#fff2e4', sat: 1.1, con: 1.06, wx: ['#ffd9a0', .1, .02, 0, .5, .1, .2], ground: ['#8fa06a', '#7b8d62'], bank: '#8d6c5c', road: '#8a8390', top: '#4a4594', hor: '#ff9d72', sun: '#ff9150', sunI: 3.3, sky: '#d3b3c9', gnd: '#8d7d85', hemi: 1.55, el: 12, az: 58, amp: 9, night: .5,
    props: [['HOUSEA', 14.2, 17, 1.7, T_], ['HOUSEB', 14.2, 18, 1.5, T_], ['TREE', 11, 13, .7, ['#c98a3c', '#8d9c4a']], ['BIN', 10, 10.8, .7], ['LETTERBOX', 10, 10.6, .3], ['BUSSTOP', 10.9, 11, .3], ['BUSH', 12.2, 13.4, 1.6, ['#6f9a4c', '#8a9c44']], ['FLOWERS', 12, 13.2, 1.2], ['HOUSEA', 34, 80, 2, T_], ['HOUSEB', 34, 80, 1.6, T_]], lamps: 1 },
  { name: 'Neon Coast', fogF: 360, wet: 1, snow: 0, cloud: .3, ray: .15, bloom: 1.15, exp: 1.12, sh: '#dbe2ff', hi: '#fff6ff', sat: 1.16, con: 1.08, wx: ['#c4d4ff', .62, .008, 2, 0, -15, 1.5], ground: ['#c8b18a', '#a59272'], bank: '#6b6170', road: '#7e8298', top: '#0d1540', hor: '#4a4585', sun: '#a9bcff', sunI: 1.25, sky: '#8790cf', gnd: '#5a567c', hemi: 1.35, el: 40, az: -45, amp: 14, night: 1,
    props: [['PALM', 9.8, 45, 4], ['HOUSEB', 15, 26, .8, N_], ['ROCK', 11, 50, .6], ['LIGHTHOUSE', 34, 48, .16], ['BILLBOARD', 11.5, 12.5, .22], ['BUSSTOP', 10.9, 11, .16], ['BUSH', 12.2, 30, 1.6, ['#3f8f6a', '#4fa07a']], ['TUFT', 11.8, 30, 8, ['#8fa86a', '#b7b27a']], ['FERRISBASE', 40, 46, .3]], lamps: 1 }
];
for (const b of BIOMES) { b.gA = c(b.ground[0]); b.gB = c(b.ground[1]); for (const k of ['bank', 'road', 'top', 'hor', 'sun', 'sky', 'gnd', 'sh', 'hi']) b[k] = c(b[k]); b.wc = c(b.wx[0]); }
export function biomeAt(s) {
  const f = Math.max(0, s) / BIOME_LEN, i = Math.floor(f), t = smooth(.86, 1, f - i);
  return { a: BIOMES[i % 5], b: BIOMES[(i + 1) % 5], t, i };
}
export const mixNum = (m, k) => lerp(m.a[k], m.b[k], m.t);
export const mixCol = (m, k, out) => out.copy(m.a[k]).lerp(m.b[k], m.t);

/* ---------- terrain height either side of the road ---------- */
export function landY(s, d) {
  const a = Math.abs(d); let y = roadY(s);
  if (a < 9.2) return y - .06;
  const m = biomeAt(s), amp = mixNum(m, 'amp'), sd = d > 0 ? 1.7 : 5.1;
  const n = Math.sin(s / 97 + sd) * .6 + Math.sin(s / 47 + sd * 2.3) * .4;
  const flat = lerp(9.5, 20, clamp((m.a.lamps ? 1 - m.t : 0) + (m.b.lamps ? m.t : 0), 0, 1));
  let h = smooth(flat, 75, a) * n * amp * 1.15 + (hash(Math.round(s / 4) * 13.1 + Math.round(d) * 7.7) - .4) * 2.1 * smooth(12, 30, a);
  h -= .1;
  const q = Math.abs(s - nearestJunction(s));
  return y + lerp(-.12, h, smooth(15, 34, q));
}

/* ---------- chunk mesh: everything flat, in one draw call ---------- */
const CH = 48, ST = 4, OFF = [8.9, 11, 15, 21, 30, 44, 66, 100, 150];
const V = new THREE.Vector3(), tmpC = new THREE.Color(), tA = new THREE.Color(), tB = new THREE.Color();
class Geo {
  constructor() { this.p = []; this.c = []; this.g = []; }
  tri(a, b, d, col, gl = 0, fl = 0, u) { let i = 0; for (const v of [a, b, d]) { this.p.push(v.x, v.y, v.z); this.c.push(col.r, col.g, col.b); this.g.push(gl, u ? u[i++] / 10 : .95, fl, 1); } }
  quad(a, b, d, e, col, gl, fl, u) { this.tri(a, b, d, col, gl, fl, u && [u[0], u[1], u[2]]); this.tri(a, d, e, col, gl, fl, u && [u[0], u[2], u[3]]); }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aM', new THREE.Float32BufferAttribute(this.g, 4));
    g.computeVertexNormals(); g.computeBoundingSphere(); return g;
  }
}
const P = (s, d, up) => place(s, d, up);
const L = (s, d) => { const v = place(s, d); v.y = landY(s, d); return v; };
const WHITE = c('#f4f3ea'), YEL = c('#ffd23a'), RAILC = c('#c4ccd4'), POST = c('#6d747d'), CAT = c('#ffffff'), KERB = c('#b9b5ac'), PAVE = c('#a5a19b');

export function buildChunk(i, mat) {
  const G_ = new Geo(), s0 = i * CH, col = tmpC;
  const strip = (sa, sb, d0, d1, up, cl, gl, fl = 2) => G_.quad(P(sa, d0, up), P(sa, d1, up), P(sb, d1, up), P(sb, d0, up), cl, gl, fl, [d0, d1, d1, d0]);
  const J = nearestJunction(s0 + CH / 2), inBox = s => Math.abs(s - J) < 6.2;
  for (let s = s0; s < s0 + CH; s += ST) {
    const m = biomeAt(s), e = s + ST;
    const rc = mixCol(m, 'road', new THREE.Color()).multiplyScalar(.95 + hash(s) * .08);
    strip(s, e, -ROAD - .5, 0, 0, rc, 0, 1); strip(s, e, 0, ROAD + .5, 0, rc, 0, 1);
    // verges and hillside
    mixCol(m, 'gA', tA); mixCol(m, 'gB', tB); const bank = mixCol(m, 'bank', new THREE.Color());
    for (const sd of [-1, 1]) {
      let p0 = [L(s, sd * 8.4), L(e, sd * 8.4)], prev = 8.4;
      for (const o of OFF) {
        const p1 = [L(s, sd * o), L(e, sd * o)], n = hash(s * 3.3 + o * 1.7 + sd);
        for (let t = 0; t < 2; t++) {
          col.copy(tA).lerp(tB, hash(n * 91 + t * 17));
          const steep = Math.abs(p1[0].y - p0[0].y) / (o - prev); if (steep > .55) col.lerp(bank, smooth(.55, 1, steep) * .85);
          const q = sd > 0 ? [p0[0], p1[0], p1[1], p0[1]] : [p1[0], p0[0], p0[1], p1[1]];
          t ? G_.tri(q[0], q[2], q[3], col) : G_.tri(q[0], q[1], q[2], col);
        }
        p0 = p1; prev = o;
      }
    }
    // pavement in town
    const town = (m.a.lamps ? 1 - m.t : 0) + (m.b.lamps ? m.t : 0);
    if (town > .5 && Math.abs(s + 2 - J) > 12) for (const sd of [-1, 1]) {
      const a = sd * 9.0, b = sd * 11.4, [l, r] = sd > 0 ? [a, b] : [b, a];
      strip(s, e, l, r, .14, PAVE); const k = sd * 8.75, [kl, kr] = sd > 0 ? [k, a] : [a, k]; strip(s, e, kl, kr, .14, KERB);
      const f = sd * 8.75; sd > 0 ? G_.quad(P(s, f, 0), P(s, f, .14), P(e, f, .14), P(e, f, 0), KERB) : G_.quad(P(s, f, .14), P(s, f, 0), P(e, f, 0), P(e, f, .14), KERB);
    }
    // markings
    if (!inBox(s) && !inBox(e)) {
      strip(s, e, -7.45, -7.3, .025, WHITE); strip(s, e, 7.3, 7.45, .025, WHITE);
      strip(s, e, -.24, -.1, .025, WHITE); strip(s, e, .1, .24, .025, WHITE);
      const near = Math.abs(s - J) < 50;                       // longer dashes warn of a junction ahead, as on UK roads
      if (near ? (s / ST) % 3 !== 2 : (s / ST) % 2 === 0) for (const d of [-3.65, 3.65]) strip(s, s + (near ? 4 : 2.4), d - .07, d + .07, .025, WHITE);
      if ((s / ST) % 3 === 0) for (const d of [-3.65, 3.65, 0]) strip(s + 3.1, s + 3.35, d - .1, d + .1, .04, CAT, 6);
      // crash barriers
      if (Math.abs(s + 2 - J) > 11) for (const sd of [-1, 1]) {
        const d = sd * 8.55, two = (a, b, u0, u1, cl) => { G_.quad(P(a, d, u0), P(a, d, u1), P(b, d, u1), P(b, d, u0), cl); G_.quad(P(b, d + sd * .06, u0), P(b, d + sd * .06, u1), P(a, d + sd * .06, u1), P(a, d + sd * .06, u0), cl); G_.quad(P(a, sd > 0 ? d : d + sd * .06, u1), P(a, sd > 0 ? d + .06 : d, u1), P(b, sd > 0 ? d + .06 : d, u1), P(b, sd > 0 ? d : d + sd * .06, u1), cl); };
        if (town < .5) { two(s, e, .42, .56, RAILC); two(s, e, .62, .78, RAILC); two(s + 1.9, s + 2.05, 0, .74, POST);
          if ((s / ST) % 2 === 0) strip(s + 1.9, s + 2.05, d - .05, d + .05, .8, sd > 0 ? c('#ff3020') : WHITE, 6); }
      }
    }
  }
  // the crossroads
  if (J >= s0 && J < s0 + CH) {
    const m = biomeAt(J), rc = mixCol(m, 'road', new THREE.Color());
    for (const sd of [-1, 1]) for (let a = 8.2; a < 120; a += 8) {
      const [l, r] = sd > 0 ? [a, a + 8] : [-a - 8, -a];
      const y = d => { const v = place(J, d); return v; };
      const q = (ds0, ds1, d0, d1, up, cl) => { const h = heading(J), f = (ds, d) => { const v = y(d); v.x += Math.sin(h) * ds; v.z -= Math.cos(h) * ds; v.y += up; return v; }; G_.quad(f(ds0, d0), f(ds0, d1), f(ds1, d1), f(ds1, d0), cl, 0, cl === rc ? 1 : 2, [ds0, ds0, ds1, ds1]); };
      q(-4.2, 4.2, l, r, -.01, rc);
      if (a > 9) q(-.07, .07, l + 1, l + 5, .02, WHITE);
      if (a === 8.2) { const x = sd * 9.6; const near = sd > 0 ? [-4, -.2] : [.2, 4]; q(near[0], near[1], x - .2, x + .2, .02, WHITE); }
    }
    for (const sd of [-1, 1]) {
      const st = J + sd * 8.4, [l, r] = sd < 0 ? [-7.3, -.2] : [.2, 7.3];
      strip(st - .2, st + .2, -7.3, 7.3, .03, WHITE);
      for (let d = -6.9; d < 7; d += 1.25) strip(J + sd * 6.9 - .75, J + sd * 6.9 + .75, d, d + .62, .03, WHITE);
    }
    for (let d = -7; d < 7; d += 2) { strip(J - 4, J + 4, d, d + .12, .02, YEL); }
    for (let q = -4; q <= 4; q += 2) strip(J + q, J + q + .14, -7, 7, .021, YEL);
  }
  const mesh = new THREE.Mesh(G_.build(), mat); mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; return mesh;
}

/* ---------- scenery placement ---------- */
export function sceneryFor(i) {
  const out = [], s0 = i * CH; let k = i * 97.3;
  const r = () => hash(k += 1.37), used = [];
  const free = (s, d, w) => used.every(u => Math.abs(u[0] - s) > (u[2] + w) || Math.abs(u[1] - d) > (u[2] + w)) && used.push([s, d, w]);
  const wide = { HOUSEA: 4.2, HOUSEB: 4.6, CHALET: 5, BARN: 6, LIGHTHOUSE: 5, TURBINE: 6, BILLBOARD: 3, FERRISBASE: 14, BALLOON: 5, FENCE: 1.9, LOGS: 2, BUSSTOP: 2.4, TUFT: 0, FLOWERS: .1, SNOWBANK: .5 };
  for (const sd of [-1, 1]) {
    const m = biomeAt(s0 + CH / 2), b = r() < m.t ? m.b : m.a;
    for (const [type, near, far, dens, tints] of b.props) {
      let n = Math.floor(dens) + (r() < dens % 1 ? 1 : 0); if (i < 1 && wide[type]) n = 0;
      while (n--) {
        const s = s0 + r() * CH, d = sd * lerp(near, far, Math.pow(r(), 1.35)), w = wide[type] ?? .9;
        if (Math.abs(s - nearestJunction(s)) < 9 + w) continue;
        if (w && !free(s, Math.abs(d) * sd, w)) continue;
        const house = /HOUSE|CHALET|BARN|BILLBOARD|FENCE|BUSSTOP|FERRIS|LETTERBOX/.test(type), sc = type === 'TUFT' ? .8 + r() * .9 : house ? 1 : .75 + r() * .6;
        out.push({ type, s, d, sc, rot: house ? (sd > 0 ? -Math.PI / 2 : Math.PI / 2) - heading(s) : r() * 6.28, tint: tints ? tints[r() * tints.length | 0] : null, y: type === 'BALLOON' ? roadY(s) + 26 + r() * 40 : landY(s, d) - (house ? .1 : type === 'TUFT' ? .03 : .15) });
      }
    }
    if ((m.a.lamps && m.t < .5) || (m.b.lamps && m.t >= .5)) for (let s = s0 + (sd > 0 ? 6 : 30); s < s0 + CH; s += 48) if (Math.abs(s - nearestJunction(s)) > 14) out.push({ type: 'LAMP', s, d: sd * 9.5, sc: 1, rot: (sd > 0 ? 0 : Math.PI) - heading(s), y: landY(s, 9) + .1 });
  }
  { const m = biomeAt(s0 + 24), b = m.t < .5 ? m.a : m.b, s = s0 + 30; if (b.name === 'Neon Coast' && Math.abs(s - nearestJunction(s)) > 16 && i % 2) out.push({ type: 'FESTOON', s, d: 0, sc: 1, rot: -heading(s), y: roadY(s) }); }
  return out;
}
export const CHUNK = CH;
