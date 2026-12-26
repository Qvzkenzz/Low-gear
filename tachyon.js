// src/math.js
var clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
var lerp = (a, b, t) => a + (b - a) * t;
var smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
var norm = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
var sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
var mul4 = (o, a, b) => {
  for (let c = 0; c < 16; c += 4) {
    const x = b[c], y = b[c + 1], z = b[c + 2], w = b[c + 3];
    for (let r = 0; r < 4; r++) o[c + r] = a[r] * x + a[4 + r] * y + a[8 + r] * z + a[12 + r] * w;
  }
  return o;
};
function invert4(m) {
  const o = new Float64Array(16), [a, b, c, d, e, f, g, h, i, j, k, l, n, p, q, r] = m, A = a * f - b * e, B = a * g - c * e, C = a * h - d * e, D = b * g - c * f, E = b * h - d * f, F = c * h - d * g, G = i * p - j * n, H = i * q - k * n, I = i * r - l * n, J = j * q - k * p, K = j * r - l * p, L = k * r - l * q;
  const t = 1 / (A * L - B * K + C * J + D * I - E * H + F * G);
  o[0] = (f * L - g * K + h * J) * t;
  o[1] = (c * K - b * L - d * J) * t;
  o[2] = (p * F - q * E + r * D) * t;
  o[3] = (k * E - j * F - l * D) * t;
  o[4] = (g * I - e * L - h * H) * t;
  o[5] = (a * L - c * I + d * H) * t;
  o[6] = (q * C - n * F - r * B) * t;
  o[7] = (i * F - k * C + l * B) * t;
  o[8] = (e * K - f * I + h * G) * t;
  o[9] = (b * I - a * K - d * G) * t;
  o[10] = (n * E - p * C + r * A) * t;
  o[11] = (j * C - i * E - l * A) * t;
  o[12] = (f * H - e * J - g * G) * t;
  o[13] = (a * J - b * H + c * G) * t;
  o[14] = (p * B - n * D - q * A) * t;
  o[15] = (i * D - j * B + k * A) * t;
  return o;
}
var quat = {
  euler(x = 0, y = 0, z = 0) {
    const a = Math.sin(x / 2), b = Math.cos(x / 2), c = Math.sin(y / 2), d = Math.cos(y / 2), e = Math.sin(z / 2), f = Math.cos(z / 2);
    return [a * d * f + b * c * e, b * c * f - a * d * e, b * d * e - a * c * f, b * d * f + a * c * e];
  },
  toEuler([x, y, z, w]) {
    const s = clamp(2 * (w * x - y * z), -1, 1);
    return Math.abs(s) > 0.9999 ? [Math.asin(s), 2 * Math.atan2(y, w), 0] : [Math.asin(s), Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)), Math.atan2(2 * (x * y + w * z), 1 - 2 * (x * x + z * z))];
  },
  axis(a, t) {
    const n = norm(a), s = Math.sin(t / 2);
    return [n[0] * s, n[1] * s, n[2] * s, Math.cos(t / 2)];
  },
  mul: (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]],
  rotate(q, v) {
    const [x, y, z, w] = q, a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]);
    return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a];
  },
  inverse: (q) => [-q[0], -q[1], -q[2], q[3]],
  normalize(q) {
    const l = Math.hypot(...q) || 1;
    return q.map((v) => v / l);
  },
  slerp(a, b, t) {
    let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1;
    if (d < 0) {
      d = -d;
      s = -1;
    }
    let x = 1 - t, y = t;
    if (d < 0.9995) {
      const o = Math.acos(d), q = Math.sin(o);
      x = Math.sin((1 - t) * o) / q;
      y = Math.sin(t * o) / q;
    }
    return quat.normalize([0, 1, 2, 3].map((i) => a[i] * x + b[i] * y * s));
  },
  look(dir, up = [0, 1, 0]) {
    const f = norm(dir), r = norm(cross(up, f)), ok = Math.hypot(...cross(up, f)) > 1e-5, R = ok ? r : [1, 0, 0], u = cross(f, R);
    return quat.fromAxes(R, u, f);
  },
  // +z faces along dir
  fromAxes(x, y, z) {
    const t = x[0] + y[1] + z[2];
    let s;
    if (t > 0) {
      s = Math.sqrt(t + 1) * 2;
      return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4];
    }
    if (x[0] > y[1] && x[0] > z[2]) {
      s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2;
      return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s];
    }
    if (y[1] > z[2]) {
      s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2;
      return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s];
    }
    s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2;
    return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
  }
};
function basis(eye, target, roll = 0) {
  const f = norm(sub(target, eye));
  let r = norm(cross(f, Math.abs(f[1]) > 0.9999 ? [0, 0, f[1] > 0 ? 1 : -1] : [0, 1, 0])), u = cross(r, f);
  if (roll) {
    const c = Math.cos(roll), s = Math.sin(roll), a = r;
    r = [0, 1, 2].map((i) => a[i] * c + u[i] * s);
    u = [0, 1, 2].map((i) => u[i] * c - a[i] * s);
  }
  return [r, u, f];
}
var viewM = (eye, [r, u, f]) => [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1];
var ctx;
var named = /* @__PURE__ */ new Map();
function color(c) {
  if (c == null) return [1, 1, 1, 1];
  if (Array.isArray(c) || c instanceof Float32Array) return [c[0], c[1], c[2], c[3] ?? 1];
  if (typeof c === "number") return [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255, 1];
  let v = named.get(c);
  if (v) return v;
  const m = /^#([\da-f]{3,8})$/i.exec(c);
  if (m) {
    const h = m[1], s = h.length < 5;
    const q = (i) => parseInt(s ? h[i] + h[i] : h.substr(i * 2, 2), 16) / 255;
    v = [q(0), q(1), q(2), h.length === 4 || h.length === 8 ? q(3) : 1];
  } else {
    ctx ||= (typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(1, 1) : document.createElement("canvas")).getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#010203";
    ctx.fillStyle = c;
    if (ctx.fillStyle === "#010203" && c !== "#010203") console.warn(`Tachyon: "${c}" is not a colour, so white is used.`), ctx.fillStyle = "#fff";
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillRect(0, 0, 1, 1);
    v = [...ctx.getImageData(0, 0, 1, 1).data].map((x) => x / 255);
  }
  if (named.size > 4e3) named.clear();
  named.set(c, v);
  return v;
}
var toLinear = (v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
var linear = (c) => {
  const v = color(c);
  return [toLinear(v[0]), toLinear(v[1]), toLinear(v[2]), v[3]];
};
var pack8 = (v) => (clamp(v[0]) * 255 + 0.5 | 0 | (clamp(v[1]) * 255 + 0.5 | 0) << 8 | (clamp(v[2]) * 255 + 0.5 | 0) << 16 | (clamp(v[3] ?? 1) * 255 + 0.5 | 0) << 24) >>> 0;
var random = (seed = 1) => {
  let a = seed >>> 0 || 1;
  const f = () => {
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  f.range = (a2, b) => a2 + (b - a2) * f();
  f.pick = (l) => l[f() * l.length | 0];
  return f;
};
var fr = (x) => x - Math.floor(x);
var hash = (x, y, z) => {
  let a = fr(x * 0.1031), b = fr(y * 0.1031), c = fr(z * 0.1031);
  const d = a * (c + 31.32) + b * (b + 31.32) + c * (a + 31.32);
  a += d;
  b += d;
  c += d;
  return fr((a + b) * c);
};
function noise(x, y = 0, z = 0) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h), L = lerp;
  return L(L(L(hash(i, j, k), hash(i + 1, j, k), u), L(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), L(L(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), L(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w);
}

// src/shaders.js
function pre(src, defs = {}) {
  const out = [], stack = [];
  let on = true;
  for (const line of src.split("\n")) {
    const m = /^\s*#(if|else|endif)\s*(!?)\s*(\w*)/.exec(line);
    if (!m) {
      if (on) out.push(line);
      continue;
    }
    if (m[1] === "if") {
      const c = !!defs[m[3]] !== !!m[2];
      stack.push([on, c]);
      on = on && c;
    } else if (m[1] === "else") {
      const t = stack[stack.length - 1];
      on = t[0] && !t[1];
    } else on = stack.pop()[0];
  }
  return out.join("\n");
}
var T = { vec2f: "vec2", vec3f: "vec3", vec4f: "vec4", vec2u: "uvec2", vec3u: "uvec3", vec4u: "uvec4", vec2i: "ivec2", vec3i: "ivec3", f32: "float", u32: "uint", i32: "int", mat4x4f: "mat4", mat3x3f: "mat3", dpdx: "dFdx", dpdy: "dFdy", inverseSqrt: "inversesqrt", atan2: "atan" };
function toGLSL(src) {
  return src.replace(/struct (\w+) \{([^}]*)\};/g, (_, n, b) => `struct ${n} {${b.split(",").map((f) => f.trim()).filter(Boolean).map((f) => {
    const [k, t] = f.split(":");
    return ` ${t.trim()} ${k.trim()};`;
  }).join("")} };`).replace(/\bfn (\w+)\(([^)]*)\)\s*(?:->\s*(\w+))?\s*\{/g, (_, n, a, r) => `${r || "void"} ${n}(${a.split(",").map((p) => p.trim()).filter(Boolean).map((p) => {
    const [k, t] = p.split(":");
    return `${t.trim()} ${k.trim()}`;
  }).join(", ")}) {`).replace(/\bconst (\w+): (\w+)/g, "const $2 $1").replace(/\b(?:let|var) (\w+): (\w+)/g, "$2 $1").replace(/\b(vec[234][fui]|[fui]32|mat[34]x[34]f|dpdx|dpdy|inverseSqrt|atan2)\b/g, (m) => T[m]);
}
var FIELDS = ["cam", "right", "up", "fwd", "sunDir", "sunCol", "fogCol", "fog", "misc", "env", "light", "splits", "shadow", "texels", "look", "grade"];
var FRAME_FLOATS = 16 + FIELDS.length * 4 + 128;
var AT = Object.fromEntries(FIELDS.map((f, i) => [f, 16 + i * 4]));
AT.shadowVP = 16 + FIELDS.length * 4;
var FRAME_WGSL = `struct Frame { vp: mat4x4f, ${FIELDS.map((f) => f + ": vec4f").join(", ")}, shadowVP: array<mat4x4f, 8> };`;
var FRAME_GLSL = `layout(std140) uniform Frame { mat4 vp; ${FIELDS.map((f) => `vec4 ${f};`).join(" ")} mat4 shadowVP[8]; } F;`;
var SKY_FIELDS = ["sun", "par", "zenith", "horizon", "ground", "cloud", "a", "b"];
var SKY_WGSL = `struct Sky { ${SKY_FIELDS.map((f) => f + ": vec4f").join(", ")} };`;
var SKY_GLSL = `layout(std140) uniform Sky { ${SKY_FIELDS.map((f) => `vec4 ${f};`).join(" ")} } S;`;
var BASE = (
  /* wgsl */
  `
const PI: f32 = 3.14159265;
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
fn pow5(x: f32) -> f32 { let y: f32 = x * x; return y * y * x; }
fn qrot(q: vec4f, v: vec3f) -> vec3f { let t: vec3f = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
fn rot(q: vec4f) -> vec4f { if (q.w < 1.5) { return q; } return vec4f(0.0, sin(q.y * 0.5), 0.0, cos(q.y * 0.5)); }
fn hash(p: vec3f) -> f32 { var q: vec3f = fract(p * 0.1031); q += dot(q, q.zyx + 31.32); return fract((q.x + q.y) * q.z); }
fn noise(p: vec3f) -> f32 {
  let i: vec3f = floor(p); let f: vec3f = fract(p); let u: vec3f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3f(1.0, 0.0, 0.0)), u.x), mix(hash(i + vec3f(0.0, 1.0, 0.0)), hash(i + vec3f(1.0, 1.0, 0.0)), u.x), u.y),
    mix(mix(hash(i + vec3f(0.0, 0.0, 1.0)), hash(i + vec3f(1.0, 0.0, 1.0)), u.x), mix(hash(i + vec3f(0.0, 1.0, 1.0)), hash(i + vec3f(1.0, 1.0, 1.0)), u.x), u.y), u.z);
}
fn ign(p: vec2f) -> f32 { return fract(52.9829189 * fract(dot(p, vec2f(0.06711056, 0.00583715)))); }
`
);
var TONE = (
  /* wgsl */
  `
fn toneMap(x: vec3f, kind: f32) -> vec3f {
  if (kind < 0.5) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), vec3f(0.0), vec3f(1.0)); }
  if (kind < 1.5) { // AgX
    var v: vec3f = vec3f(dot(x, vec3f(0.842479, 0.0784336, 0.0792237)), dot(x, vec3f(0.0423282, 0.878468, 0.0791661)), dot(x, vec3f(0.0423756, 0.0784336, 0.879142)));
    v = clamp((log2(max(v, vec3f(1e-10))) + 12.47393) / 16.5, vec3f(0.0), vec3f(1.0)); let v2: vec3f = v * v; let v4: vec3f = v2 * v2;
    v = 15.5 * v4 * v2 - 40.14 * v4 * v + 31.96 * v4 - 6.868 * v2 * v + 0.4298 * v2 + 0.1191 * v - 0.00232;
    let l: f32 = dot(v, vec3f(0.2126, 0.7152, 0.0722)); v = l + (v - l) * 1.25;
    v = vec3f(dot(v, vec3f(1.196879, -0.0980208, -0.0990297)), dot(v, vec3f(-0.0528968, 1.151903, -0.0989611)), dot(v, vec3f(-0.0529716, -0.0980434, 1.151073)));
    return pow(clamp(v, vec3f(0.0), vec3f(1.0)), vec3f(2.2));
  }
  if (kind < 2.5) { // Khronos neutral: keeps product colours true
    let m: f32 = min(x.r, min(x.g, x.b)); var o: f32 = 0.04; if (m < 0.08) { o = m - 6.25 * m * m; }
    var c: vec3f = x - o; let p: f32 = max(c.r, max(c.g, c.b)); if (p < 0.76) { return max(c, vec3f(0.0)); }
    let np: f32 = 1.0 - 0.0576 / (p + 0.24 - 0.76); c *= np / p; let g: f32 = 1.0 - 1.0 / (0.15 * (p - np) + 1.0); return mix(c, vec3f(np), g);
  }
  return clamp(x, vec3f(0.0), vec3f(1.0));
}
fn encode1(c: f32) -> f32 { if (c < 0.0031308) { return c * 12.92; } return 1.055 * pow(c, 1.0 / 2.4) - 0.055; }
fn encode(c: vec3f) -> vec3f { return vec3f(encode1(c.r), encode1(c.g), encode1(c.b)); }
fn decode(c: vec3f) -> vec3f { return pow(max((c + 0.055) / 1.055, vec3f(0.0)), vec3f(2.4)) * step(vec3f(0.04045), c) + c / 12.92 * (1.0 - step(vec3f(0.04045), c)); }
// look = tone map, contrast, saturation, warmth
fn display(c0: vec3f) -> vec3f {
  var c: vec3f = c0 * F.misc.z; c *= vec3f(1.0 + F.look.w * 0.16, 1.0, 1.0 - F.look.w * 0.2);
  c = toneMap(c, F.look.x); let l: f32 = dot(c, vec3f(0.2126, 0.7152, 0.0722)); c = max(mix(vec3f(l), c, F.look.z), vec3f(0.0));
  c = encode(c); return clamp((c - 0.5) * F.look.y + 0.5, vec3f(0.0), vec3f(1.0));
}
`
);
var VERTEX = (
  /* wgsl */
  `
struct VO { clip: vec4f, world: vec3f, n: vec3f, uv: vec2f, col: vec4f, mat: u32, id: u32 };
fn oct(e: vec2f) -> vec3f {
  var v: vec3f = vec3f(e.x, e.y, 1.0 - abs(e.x) - abs(e.y)); let t: f32 = max(-v.z, 0.0);
  if (v.x >= 0.0) { v.x -= t; } else { v.x += t; } if (v.y >= 0.0) { v.y -= t; } else { v.y += t; } return v;
}
/*SHAPE*/
#if SKIN
fn vertex(p0: vec3f, no: vec2f, uv: vec2f, col: vec4f, id: u32, j: vec4u, w: vec4f) -> VO {
#else
fn vertex(p0: vec3f, no: vec2f, uv: vec2f, col: vec4f, id: u32) -> VO {
#endif
  var p: vec3f = p0; var n: vec3f = oct(no); let i0: vec4u = itAt(id * 2u); let i1: vec4u = itAt(id * 2u + 1u);
#if SKIN
  if (i1.w > 0u) {
    let b: u32 = i1.w - 1u; let a: u32 = (b + j.x) * 3u; let c: u32 = (b + j.y) * 3u; let d: u32 = (b + j.z) * 3u; let e: u32 = (b + j.w) * 3u;
    let r0: vec4f = palAt(a) * w.x + palAt(c) * w.y + palAt(d) * w.z + palAt(e) * w.w;
    let r1: vec4f = palAt(a + 1u) * w.x + palAt(c + 1u) * w.y + palAt(d + 1u) * w.z + palAt(e + 1u) * w.w;
    let r2: vec4f = palAt(a + 2u) * w.x + palAt(c + 2u) * w.y + palAt(d + 2u) * w.z + palAt(e + 2u) * w.w;
    let q: vec4f = vec4f(p, 1.0); p = vec3f(dot(r0, q), dot(r1, q), dot(r2, q)); n = vec3f(dot(r0.xyz, n), dot(r1.xyz, n), dot(r2.xyz, n));
  }
#endif
  let t: vec4f = xfAt(i0.w * 2u); 
#if YAW
  let q4: vec4f = rot(xfAt(i0.w * 2u + 1u));
#else
  let q4: vec4f = xfAt(i0.w * 2u + 1u);
#endif
  let sc: vec3f = vec3f(asf(i0.x), asf(i0.y), asf(i0.z));
  var world: vec3f = t.xyz + qrot(q4, p * sc * t.w); n = normalize(qrot(q4, n / sc));
#if SHAPE
  { // displace, then rebuild the normal from two neighbours
    let up: vec3f = vec3f(0.0, 1.0, 0.0); var tx: vec3f = cross(n, vec3f(0.0, 0.0, 1.0)); if (dot(tx, tx) < 0.01) { tx = cross(n, up); } tx = normalize(tx); let ty: vec3f = cross(n, tx); let h: f32 = 0.05;
    let a: vec3f = userShape(world, n, uv, id); let b: vec3f = userShape(world + tx * h, n, uv, id); let c: vec3f = userShape(world + ty * h, n, uv, id);
    let m: vec3f = cross(b - a, c - a); if (dot(m, m) > 1e-12) { n = normalize(m) * sign(dot(m, cross(tx, ty))); if (dot(n, cross(tx, ty)) < 0.0) { n = -n; } } world = a;
  }
#endif
  let tint: vec4f = unpack8(i1.z);
  return VO(V * vec4f(world, 1.0), world, n, uv, vec4f(decode8(tint.rgb), tint.a) * col, i1.y, id);
}
`
);
var LIGHTING = (
  /* wgsl */
  `
struct Surf { c: vec3f, a: f32, rough: f32, metal: f32, glow: vec3f, ao: f32, n: vec3f };
struct Lo { d: vec3f, s: vec3f };
/*SURFACE*/
fn pcf(layer: i32, uv0: vec2f, z: f32) -> f32 { // 5x5 filter in 9 taps
  let px: f32 = F.shadow.x; let uv: vec2f = uv0 / px + 0.5; let b0: vec2f = floor(uv); let s: f32 = uv.x - b0.x; let t: f32 = uv.y - b0.y; let b: vec2f = (b0 - 0.5) * px;
  let a0: f32 = 4.0 - 3.0 * s; let a1: f32 = 7.0; let a2: f32 = 1.0 + 3.0 * s; let c0: f32 = 4.0 - 3.0 * t; let c1: f32 = 7.0; let c2: f32 = 1.0 + 3.0 * t;
  let u0: f32 = ((3.0 - 2.0 * s) / a0 - 2.0) * px; let u1: f32 = (3.0 + s) / a1 * px; let u2: f32 = (s / a2 + 2.0) * px;
  let v0: f32 = ((3.0 - 2.0 * t) / c0 - 2.0) * px; let v1: f32 = (3.0 + t) / c1 * px; let v2: f32 = (t / c2 + 2.0) * px;
  return (a0 * c0 * tap(b + vec2f(u0, v0), layer, z) + a1 * c0 * tap(b + vec2f(u1, v0), layer, z) + a2 * c0 * tap(b + vec2f(u2, v0), layer, z)
    + a0 * c1 * tap(b + vec2f(u0, v1), layer, z) + a1 * c1 * tap(b + vec2f(u1, v1), layer, z) + a2 * c1 * tap(b + vec2f(u2, v1), layer, z)
    + a0 * c2 * tap(b + vec2f(u0, v2), layer, z) + a1 * c2 * tap(b + vec2f(u1, v2), layer, z) + a2 * c2 * tap(b + vec2f(u2, v2), layer, z)) / 144.0;
}
fn sunShadow(world: vec3f, n: vec3f, depth: f32, nl: f32) -> f32 {
  let count: i32 = i32(F.sunCol.w); if (count == 0 || depth > F.shadow.w) { return 1.0; }
  var k: i32 = 0; if (depth > F.splits.x) { k = 1; } if (depth > F.splits.y) { k = 2; } if (depth > F.splits.z) { k = 3; } if (k >= count) { return 1.0; }
  var size: f32 = F.texels.x; if (k == 1) { size = F.texels.y; } if (k == 2) { size = F.texels.z; } if (k == 3) { size = F.texels.w; }
  let p: vec4f = F.shadowVP[k] * vec4f(world + n * size * (1.2 + 2.2 * (1.0 - nl)) * F.shadow.y, 1.0);
  let s: f32 = pcf(k, ndcUV(p.xy), p.z - 0.0004);
  return mix(s, 1.0, smoothstep(0.85, 1.0, depth / F.shadow.w));
}
fn fogged(c: vec3f, world: vec3f) -> vec3f {
  if (F.fogCol.w <= 0.0) { return c; }
  let ray: vec3f = world - F.cam.xyz; let dist: f32 = length(ray); var od: f32 = F.fogCol.w * max(dist - F.fog.z, 0.0); let k: f32 = F.fog.x;
  if (k > 0.0) { let dy: f32 = k * ray.y; var m: f32 = 1.0 - dy * 0.5; if (abs(dy) > 0.01) { m = (1.0 - exp(-dy)) / dy; } od *= exp(-k * (F.cam.y - F.fog.y)) * m; }
  let sun: f32 = pow(max(dot(ray / max(dist, 1e-4), F.sunDir.xyz), 0.0), 8.0) * F.fog.w;
  return mix(c, F.fogCol.rgb + F.sunCol.rgb * sun * 0.25, 1.0 - exp(-od));
}
fn spec(n: vec3f, v: vec3f, l: vec3f, a2: f32, f0: vec3f, nv: f32, nl: f32) -> vec3f {
  let h: vec3f = normalize(v + l); let nh: f32 = max(dot(n, h), 0.0); let vh: f32 = max(dot(v, h), 0.0); let q: f32 = nh * nh * (a2 - 1.0) + 1.0;
  let vis: f32 = 0.5 / (nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2) + 1e-5);
  return (f0 + (1.0 - f0) * pow5(1.0 - vh)) * (a2 / (PI * q * q + 1e-7) * vis);
}
fn envBRDF(rough: f32, nv: f32) -> vec2f {
  let r: vec4f = rough * vec4f(-1.0, -0.0275, -0.572, 0.022) + vec4f(1.0, 0.0425, 1.04, -0.04);
  let a: f32 = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; return vec2f(-1.04, 1.04) * a + r.zw;
}
fn band(x: f32, steps: f32) -> f32 { if (steps < 0.5) { return x; } let q: f32 = x * steps; let f: f32 = floor(q); return sat((f + smoothstep(0.44, 0.56, q - f)) / steps); }
fn direct(s: Surf, v: vec3f, l: vec3f, a2: f32, f0: vec3f, nv: f32, toon: f32, coat: vec2f) -> Lo {
  let raw: f32 = dot(s.n, l); if (raw <= 0.0) { return Lo(vec3f(0.0), vec3f(0.0)); } let nl: f32 = band(raw, toon);
  var sp: vec3f = spec(s.n, v, l, a2, f0, nv, raw) * PI; if (toon > 0.5) { sp = f0 * 4.0 * smoothstep(0.985, 0.99, dot(s.n, normalize(v + l))); }
  if (coat.x > 0.0) { let cc: f32 = spec(s.n, v, l, coat.y, vec3f(0.04), nv, raw).g * PI * coat.x; sp = sp * (1.0 - coat.x * 0.2) + cc; }
  return Lo(s.c * (1.0 - s.metal) * nl, sp * nl);
}
fn light(s: Surf, world: vec3f, v: vec3f, depth: f32, frag: vec2f, toon: f32, coat: vec2f, a: f32) -> vec4f {
  let f0: vec3f = mix(vec3f(0.04), s.c, s.metal); let nv: f32 = max(dot(s.n, v), 1e-3);
  let dx: vec3f = dpdx(s.n); let dy: vec3f = dpdy(s.n); let alpha: f32 = s.rough * s.rough; // soften highlights that are smaller than a pixel
  let a2: f32 = sat(alpha * alpha + min(0.5 * (dot(dx, dx) + dot(dy, dy)), 0.18)); let c2: vec2f = vec2f(coat.x, coat.y * coat.y * coat.y * coat.y + 1e-4);
  var dif: vec3f = vec3f(0.0); var sp: vec3f = vec3f(0.0);
  let nl: f32 = dot(s.n, F.sunDir.xyz);
  if (nl > 0.0 && F.sunCol.r + F.sunCol.g + F.sunCol.b > 0.0) {
    let sh: f32 = sunShadow(world, s.n, depth, nl); let o: Lo = direct(s, v, F.sunDir.xyz, a2, f0, nv, toon, c2); dif += o.d * F.sunCol.rgb * sh; sp += o.s * F.sunCol.rgb * sh;
  }
  var count: u32 = u32(F.light.x); var cell: vec4u = vec4u(0u);
  if (F.light.y > 0.5) {
    let cx: u32 = min(u32(frag.x / F.misc.x * 16.0), 15u); let cy: u32 = min(u32(frag.y / F.misc.y * 9.0), 8u); let cz: u32 = u32(clamp(log2(max(depth, 0.01)) * F.light.z + F.light.w, 0.0, 23.0));
    cell = cellAt((cz * 9u + cy) * 16u + cx); count = cell.x & 255u;
  }
  for (var k: u32 = 0u; k < count; k += 1u) {
    var i: u32 = k; if (F.light.y > 0.5) { let q: u32 = k + 1u; i = (cell[q >> 2u] >> ((q & 3u) * 8u)) & 255u; }
    let l0: vec4f = lightAt(i * 4u); let to: vec3f = l0.xyz - world; let d2: f32 = dot(to, to); let r: f32 = d2 * l0.w; if (r >= 1.0) { continue; }
    let l1: vec4f = lightAt(i * 4u + 1u); let l2: vec4f = lightAt(i * 4u + 2u); let l3: vec4f = lightAt(i * 4u + 3u); let l: vec3f = to / sqrt(max(d2, 1e-6));
    var f: f32 = (1.0 - r * r); f = f * f / (d2 + 0.05); if (l1.w > 0.5) { let cone: f32 = sat((dot(-l, l2.xyz) - l2.w) * l3.x); f *= cone * cone; }
    if (f <= 0.0) { continue; }
    if (l3.y > 0.5) { let p: vec4f = F.shadowVP[i32(l3.y)] * vec4f(world + s.n * sqrt(d2) * 0.006, 1.0); f *= pcf(i32(l3.y), ndcUV(p.xy / p.w), p.z / p.w - 0.0006); }
    let o: Lo = direct(s, v, l, a2, f0, nv, toon, c2); dif += o.d * l1.rgb * f; sp += o.s * l1.rgb * f;
  }
  let ab: vec2f = envBRDF(s.rough, nv); let r1: vec3f = reflect(-v, s.n); let lod: f32 = s.rough * (1.7 - 0.7 * s.rough) * F.env.y;
  let so: f32 = sat(pow(nv + s.ao, exp2(-16.0 * s.rough - 1.0)) - 1.0 + s.ao);
  dif += s.c * (1.0 - s.metal) * envDiff(s.n) * F.env.x * s.ao;
  var es: vec3f = envSpec(r1, lod) * F.env.x * (f0 * ab.x + ab.y) * so;
  if (coat.x > 0.0) { let fc: f32 = (0.04 + 0.96 * pow5(1.0 - nv)) * coat.x; es = es * (1.0 - fc) + envSpec(r1, coat.y * F.env.y) * F.env.x * fc; dif *= 1.0 - fc; }
  if (toon > 0.5) { es *= 0.35; }
  let c: vec3f = dif * a + sp + es + s.glow * a; return vec4f(c, a);
}
fn bump(n: vec3f, p: vec3f, uv: vec2f, m: vec3f) -> vec3f { // tangent frame from screen derivatives, so meshes need no tangents
  let p1: vec3f = dpdx(p); let p2: vec3f = dpdy(p); let u1: vec2f = dpdx(uv); let u2: vec2f = dpdy(uv); let a: vec3f = cross(p2, n); let b: vec3f = cross(n, p1);
  let s: f32 = sign(dot(p1, a)); let t: vec3f = (a * u1.x + b * u2.x) * s; let bt: vec3f = (a * u1.y + b * u2.y) * s; let k: f32 = inverseSqrt(max(max(dot(t, t), dot(bt, bt)), 1e-20));
  return normalize(t * k * m.x + bt * k * m.y + n * m.z);
}
fn surface(world: vec3f, n0: vec3f, uv0: vec2f, col: vec4f, mat: u32, id: u32, frag: vec2f, front: bool) -> vec4f {
  let m0: vec4f = matAt(mat * 5u); let m1: vec4f = matAt(mat * 5u + 1u); let m2: vec4f = matAt(mat * 5u + 2u); let m3: vec4f = matAt(mat * 5u + 3u); let m4: vec4f = matAt(mat * 5u + 4u);
  var n: vec3f = normalize(n0); if (!front) { n = -n; } let uv: vec2f = uv0 * m3.xy + m3.zw; let toCam: vec3f = F.cam.xyz - world; var v: vec3f = normalize(toCam); let depth: f32 = -dot(toCam, F.fwd.xyz);
  if (F.right.w < 0.0) { v = -F.fwd.xyz; }
  var s: Surf = Surf(m0.rgb * col.rgb, m0.a * col.a, m1.x, m1.y, m2.rgb, 1.0, n);
#if TEX
  let t0: vec4f = texBase(uv); let t2: vec4f = texMR(uv); let t3: vec4f = texGlow(uv); let t4: vec4f = texAO(uv); let nm: vec3f = texNorm(uv).xyz * 2.0 - 1.0;
  s.c *= t0.rgb; s.a *= t0.a; s.rough *= t2.g; s.metal *= t2.b; s.glow *= t3.rgb; s.ao = 1.0 + m2.w * (t4.r - 1.0);
  let bn: vec3f = bump(n, world, uv, vec3f(nm.x * m1.z, -nm.y * m1.z, nm.z)); if (m1.z != 0.0) { s.n = bn; }
#endif
#if SURFACE
  s = userSurface(s, world, uv, id);
#endif
#if MASK
  let w: f32 = max(fwidth(s.a), 1e-4); s.a = sat((s.a - m1.w) / w + 0.5); if (s.a < 0.02) { discard; }
#endif
  s.rough = clamp(s.rough, 0.045, 1.0); var a: f32 = 1.0;
#if BLEND
  a = s.a;
#endif
  var c: vec4f = vec4f(0.0);
#if UNLIT
  c = vec4f((s.c + s.glow) * a, a);
#else
  c = light(s, world, v, depth, frag, m4.w, m4.yz, a);
#endif
#if FOG
  c = vec4f(fogged(c.rgb / max(a, 1e-3), world) * a, a);
#endif
#if DIRECT
  c = vec4f(display(c.rgb), a);
#else
  c = vec4f(min(c.rgb, vec3f(120.0)), a);
#endif
#if MASK
  c.a = s.a;
#endif
  return c;
}
`
);
var SKY = (
  /* wgsl */
  `
fn fbm(p0: vec3f) -> f32 { var p: vec3f = p0; var a: f32 = 0.5; var s: f32 = 0.0; for (var i: i32 = 0; i < 5; i += 1) { s += a * noise(p); p = p * 2.03 + vec3f(1.7, 9.2, 3.1); a *= 0.5; } return s; }
fn atmosphere(d: vec3f, sun: vec3f) -> vec3f {
  let R: f32 = 6360e3; let A: f32 = 6440e3; let o: vec3f = vec3f(0.0, R + 200.0, 0.0); let bR: vec3f = vec3f(5.8e-6, 13.5e-6, 33.1e-6); let bM: f32 = 8e-6 * S.par.x; let bO: vec3f = vec3f(0.65e-6, 1.88e-6, 0.085e-6);
  let b: f32 = dot(o, d); let len: f32 = -b + sqrt(max(b * b - dot(o, o) + A * A, 0.0)); let st: f32 = len / 16.0;
  let mu: f32 = dot(d, sun); let pR: f32 = 0.0596831 * (1.0 + mu * mu); let g: f32 = 0.76; let pM: f32 = 0.1193662 * ((1.0 - g * g) * (1.0 + mu * mu)) / (pow(1.0 + g * g - 2.0 * g * mu, 1.5) * (2.0 + g * g));
  var oR: f32 = 0.0; var oM: f32 = 0.0; var sR: vec3f = vec3f(0.0); var sM: vec3f = vec3f(0.0); var ms: vec3f = vec3f(0.0);
  for (var i: i32 = 0; i < 16; i += 1) {
    let p: vec3f = o + d * (st * (f32(i) + 0.5)); let h: f32 = max(length(p) - R, 0.0); let hr: f32 = exp(-h / 8000.0) * st; let hm: f32 = exp(-h / 1200.0) * st; oR += hr; oM += hm;
    let pb: f32 = dot(p, sun); let pl: f32 = -pb + sqrt(max(pb * pb - dot(p, p) + A * A, 0.0)); let sl: f32 = pl / 6.0; var lR: f32 = 0.0; var lM: f32 = 0.0; var hit: f32 = 1.0;
    for (var j: i32 = 0; j < 6; j += 1) { let q: vec3f = p + sun * (sl * (f32(j) + 0.5)); let qh: f32 = length(q) - R; if (qh < -2000.0) { hit = 0.0; } lR += exp(-max(qh, 0.0) / 8000.0) * sl; lM += exp(-max(qh, 0.0) / 1200.0) * sl; }
    let t: vec3f = exp(-(bR * (oR + lR) + bM * 1.1 * (oM + lM) + bO * (oR + lR))) * hit; sR += t * hr; sM += t * hm; ms += exp(-(bR * (oR + lR * 0.35) + bM * (oM + lM * 0.35))) * hr * hit;
  }
  return (sR * bR * pR + sM * bM * pM + ms * bR * 0.018) * S.sun.w;
}
fn skyBase(d0: vec3f) -> vec3f {
  if (S.par.y > 0.5) { // studio: soft gradient with two light panels
    let w: f32 = 0.35; var c: vec3f = mix(S.ground.rgb, S.horizon.rgb, smoothstep(-w, w * 0.4, d0.y)); c = mix(c, S.zenith.rgb, smoothstep(-0.05, 0.9, d0.y));
    let k: f32 = dot(d0, normalize(S.sun.xyz + vec3f(0.1, 0.25, 0.0))); let j: f32 = dot(d0, normalize(vec3f(-0.8, 0.6, -0.5)));
    return c + S.a.rgb * smoothstep(0.82, 0.92, k) + S.b.rgb * smoothstep(0.8, 0.9, j);
  }
  let d: vec3f = normalize(vec3f(d0.x, max(d0.y, 0.0) + 0.004, d0.z)); var c: vec3f = atmosphere(d, S.sun.xyz) * S.zenith.rgb;
  let hz: f32 = exp(-max(d0.y, 0.0) * 6.0); let l: f32 = dot(c, vec3f(0.2126, 0.7152, 0.0722)); let day: f32 = smoothstep(0.06, 0.42, S.sun.y); let near: f32 = 0.5 + 0.5 * dot(normalize(vec3f(d.x, 0.0, d.z)), normalize(vec3f(S.sun.x, 0.0, S.sun.z) + vec3f(1e-4, 0.0, 0.0)));
  c = mix(c, l * mix(mix(vec3f(0.98, 0.86, 1.08), vec3f(1.5, 0.86, 0.5), near), vec3f(0.84, 0.97, 1.18), day), hz * mix(0.62, 0.86, day)) + S.horizon.rgb;
  return mix(c, S.ground.rgb * (S.a.rgb + 0.25 * c), smoothstep(0.0, -0.12, d0.y));
}
fn clouds(d: vec3f, c: vec3f, t: f32) -> vec3f {
  if (S.cloud.x <= 0.0 || d.y < 0.01) { return c; }
  let p: vec3f = vec3f(d.xz / (d.y + 0.12) * S.cloud.y, 0.0) + vec3f(t * S.cloud.z, t * S.cloud.z * 0.4, t * S.cloud.z * 0.15);
  let n: f32 = fbm(p + 0.6 * fbm(p * 2.1)); let m: f32 = smoothstep(1.0 - S.cloud.x, 1.35 - S.cloud.x * 0.6, n * 1.55); let lit: f32 = fbm(p + vec3f(S.sun.xz * 0.35, 0.0));
  let shade: f32 = clamp(1.15 - (n * 1.3 - lit * 0.7), 0.25, 1.25); let mu: f32 = max(dot(d, S.sun.xyz), 0.0);
  let col: vec3f = S.b.rgb * shade * (1.0 + 1.6 * pow(mu, 14.0)) + S.a.rgb * 0.45; return mix(c, col, m * smoothstep(0.01, 0.22, d.y) * 0.92);
}
fn stars(d: vec3f) -> vec3f {
  if (S.par.z <= 0.0) { return vec3f(0.0); } let p: vec3f = d * 190.0; let i: vec3f = floor(p); let h: f32 = hash(i); if (h < 0.9965) { return vec3f(0.0); }
  let q: vec3f = fract(p) - 0.5; let b: f32 = smoothstep(0.42, 0.0, length(q)); let k: f32 = hash(i + 7.0); return mix(vec3f(1.0, 0.8, 0.62), vec3f(0.68, 0.82, 1.0), k) * b * b * S.par.z * (0.25 + 2.2 * k * k) * smoothstep(-0.02, 0.15, d.y + S.par.w);
}
`
);
var GROUP0 = (
  /* wgsl */
  `
${FRAME_WGSL}
@group(0) @binding(0) var<uniform> F: Frame;
@group(0) @binding(1) var<uniform> V: mat4x4f;
@group(0) @binding(2) var<storage, read> xfB: array<vec4f>;
@group(0) @binding(3) var<storage, read> itB: array<vec4u>;
@group(0) @binding(4) var<storage, read> matB: array<vec4f>;
@group(0) @binding(5) var<storage, read> palB: array<vec4f>;
fn xfAt(i: u32) -> vec4f { return xfB[i]; }
fn itAt(i: u32) -> vec4u { return itB[i]; }
fn matAt(i: u32) -> vec4f { return matB[i]; }
fn palAt(i: u32) -> vec4f { return palB[i]; }
fn asf(u: u32) -> f32 { return bitcast<f32>(u); }
fn unpack8(u: u32) -> vec4f { return unpack4x8unorm(u); }
fn decode8(c: vec3f) -> vec3f { return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878); }
fn ndcUV(p: vec2f) -> vec2f { return vec2f(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); }
`
);
var GROUP1 = (
  /* wgsl */
  `
@group(1) @binding(0) var smp: sampler;
@group(1) @binding(1) var tBase: texture_2d<f32>;
@group(1) @binding(2) var tNorm: texture_2d<f32>;
@group(1) @binding(3) var tMR: texture_2d<f32>;
@group(1) @binding(4) var tGlow: texture_2d<f32>;
@group(1) @binding(5) var tAO: texture_2d<f32>;
fn texBase(uv: vec2f) -> vec4f { return textureSample(tBase, smp, uv); }
fn texNorm(uv: vec2f) -> vec4f { return textureSample(tNorm, smp, uv); }
fn texMR(uv: vec2f) -> vec4f { return textureSample(tMR, smp, uv); }
fn texGlow(uv: vec2f) -> vec4f { return textureSample(tGlow, smp, uv); }
fn texAO(uv: vec2f) -> vec4f { return textureSample(tAO, smp, uv); }
`
);
var GROUP2 = (
  /* wgsl */
  `
@group(2) @binding(0) var shadowMap: texture_depth_2d_array;
@group(2) @binding(1) var shadowCmp: sampler_comparison;
@group(2) @binding(2) var envCube: texture_cube<f32>;
@group(2) @binding(3) var irrCube: texture_cube<f32>;
@group(2) @binding(4) var linSmp: sampler;
@group(2) @binding(5) var<storage, read> lightB: array<vec4f>;
@group(2) @binding(6) var<storage, read> cellB: array<vec4u>;
fn tap(uv: vec2f, layer: i32, z: f32) -> f32 { return textureSampleCompareLevel(shadowMap, shadowCmp, uv, layer, z); }
fn envSpec(d: vec3f, lod: f32) -> vec3f { return textureSampleLevel(envCube, linSmp, d, lod).rgb; }
fn envDiff(d: vec3f) -> vec3f { return textureSampleLevel(irrCube, linSmp, d, 0.0).rgb; }
fn lightAt(i: u32) -> vec4f { return lightB[i]; }
fn cellAt(i: u32) -> vec4u { return cellB[i]; }
`
);
var VS_IN = (d) => `@location(0) p: vec3f, @location(1) no: vec2f, @location(2) uv: vec2f, @location(3) col: vec4f, ${d.SKIN ? "@location(4) j: vec4u, @location(5) w: vec4f, " : ""}@location(6) id: u32`;
var VS_ARGS = (d) => `p, no, uv, col, id${d.SKIN ? ", j, w" : ""}`;
function sceneWGSL(d, hooks = {}) {
  let s = GROUP0 + (d.TEX ? GROUP1 : "") + GROUP2 + pre(BASE + TONE + VERTEX.replace("/*SHAPE*/", hooks.shape || "") + LIGHTING.replace("/*SURFACE*/", hooks.surface || ""), d);
  s += `
struct Vary { @builtin(position) clip: vec4f, @location(0) world: vec3f, @location(1) n: vec3f, @location(2) uv: vec2f, @location(3) col: vec4f, @location(4) @interpolate(flat) mat: u32, @location(5) @interpolate(flat) id: u32 };
@vertex fn vs(${VS_IN(d)}) -> Vary { let o = vertex(${VS_ARGS(d)}); return Vary(o.clip, o.world, o.n, o.uv, o.col, o.mat, o.id); }
@fragment fn fs(i: Vary, @builtin(front_facing) front: bool) -> @location(0) vec4f { return surface(i.world, i.n, i.uv, i.col, i.mat, i.id, i.clip.xy, front); }`;
  return s;
}
function depthWGSL(d, hooks = {}) {
  return GROUP0 + (d.MASK ? GROUP1 : "") + pre(BASE + VERTEX.replace("/*SHAPE*/", hooks.shape || ""), d) + (d.MASK ? `
struct Vary { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) a: f32, @location(2) @interpolate(flat) mat: u32 };
@vertex fn vs(${VS_IN(d)}) -> Vary { let o = vertex(${VS_ARGS(d)}); return Vary(o.clip, o.uv, o.col.a, o.mat); }
@fragment fn fs(i: Vary) { let m = matAt(i.mat * 5u + 3u); if (texBase(i.uv * m.xy + m.zw).a * i.a * matAt(i.mat * 5u).a < matAt(i.mat * 5u + 1u).w) { discard; } }` : `
@vertex fn vs(${VS_IN(d)}) -> @builtin(position) vec4f { return vertex(${VS_ARGS(d)}).clip; }`);
}
var FULL_WGSL = `
struct Q { @builtin(position) clip: vec4f, @location(0) uv: vec2f };
@vertex fn vs(@builtin(vertex_index) i: u32) -> Q { let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u)); return Q(vec4f(p * 2.0 - 1.0, Z, 1.0), vec2f(p.x, 1.0 - p.y)); }`;
var skyWGSL = (d) => FRAME_WGSL + SKY_WGSL + `
@group(0) @binding(0) var<uniform> F: Frame;
@group(0) @binding(1) var<uniform> S: Sky;
@group(0) @binding(2) var cube: texture_cube<f32>;
@group(0) @binding(3) var smp: sampler;
const Z: f32 = 0.0;` + FULL_WGSL + pre(BASE + TONE + SKY + BACKDROP, d) + `
@fragment fn fs(q: Q) -> @location(0) vec4f { let p = vec2f(q.uv.x, 1.0 - q.uv.y) * 2.0 - 1.0; return backdrop(p); }
fn cubeAt(d: vec3f, l: f32) -> vec3f { return textureSampleLevel(cube, smp, d, l).rgb; }`;
var BACKDROP = (
  /* wgsl */
  `
fn backdrop(p: vec2f) -> vec4f {
  let d: vec3f = normalize(F.fwd.xyz + F.right.xyz * p.x * abs(F.right.w) + F.up.xyz * p.y * F.up.w); var e: vec3f = d; if (S.par.y < 0.5) { e = normalize(vec3f(d.x, max(d.y, 0.0) + 0.012, d.z)); } var c: vec3f = cubeAt(e, F.env.w);
  if (S.par.y < 0.5) {
    c += stars(d); let k: f32 = dot(d, S.sun.xyz); let up: f32 = smoothstep(-0.02, 0.02, d.y);
    c += F.sunCol.rgb * up * (smoothstep(F.sunDir.w, F.sunDir.w + 0.00006 + (1.0 - F.sunDir.w) * 0.25, k) * 14.0 + pow(max(k, 0.0), 900.0) * 0.5 + pow(max(k, 0.0), 60.0) * 0.05); c = clouds(d, c, F.cam.w);
  }
  c *= F.env.z;
  if (F.fogCol.w > 0.0) { // the same fog that covers the ground also covers the bottom of the sky, so the two meet without an edge
    let h: f32 = max(d.y, 0.0); var od: f32 = F.fogCol.w * 900.0 * exp(-h * 14.0); if (F.fog.x > 0.0) { od = F.fogCol.w * exp(-F.fog.x * (F.cam.y - F.fog.y)) / (F.fog.x * max(h, 0.0005)); }
    c = mix(c, F.fogCol.rgb + F.sunCol.rgb * pow(max(dot(d, F.sunDir.xyz), 0.0), 8.0) * F.fog.w * 0.25, 1.0 - exp(-od));
  }
#if DIRECT
  return vec4f(display(c), 1.0);
#else
  return vec4f(min(c, vec3f(120.0)), 1.0);
#endif
}`
);
var FACE = (
  /* wgsl */
  `
fn faceDir(f: f32, p: vec2f) -> vec3f { // p in -1..1, y down, matches cube map faces in both APIs
  if (f < 0.5) { return vec3f(1.0, -p.y, -p.x); } if (f < 1.5) { return vec3f(-1.0, -p.y, p.x); } if (f < 2.5) { return vec3f(p.x, 1.0, p.y); }
  if (f < 3.5) { return vec3f(p.x, -1.0, -p.y); } if (f < 4.5) { return vec3f(p.x, -p.y, 1.0); } return vec3f(-p.x, -p.y, -1.0);
}
fn radical(i: u32) -> f32 { var b: u32 = (i << 16u) | (i >> 16u); b = ((b & 1431655765u) << 1u) | ((b & 2863311530u) >> 1u); b = ((b & 858993459u) << 2u) | ((b & 3435973836u) >> 2u); b = ((b & 252645135u) << 4u) | ((b & 4042322160u) >> 4u); b = ((b & 16711935u) << 8u) | ((b & 4278255360u) >> 8u); return f32(b) * 2.3283064365386963e-10; }
`
);
var BAKE = (
  /* wgsl */
  `
fn bake(uv: vec2f) -> vec4f {
  let d: vec3f = normalize(faceDir(B.x, uv * 2.0 - 1.0)); let mode: f32 = B.w;
  if (mode < 0.5) { return vec4f(clouds(d, skyBase(d), 0.0) + stars(d) * 0.02, 1.0); }
  if (mode < 1.5) { return vec4f(min(flatAt(vec2f(atan2(d.z, d.x) / (2.0 * PI) + 0.5, acos(clamp(d.y, -1.0, 1.0)) / PI)), vec3f(200.0)), 1.0); }
  if (mode > 3.5) { let e: f32 = B.z; var s: vec3f = vec3f(0.0); for (var i: i32 = 0; i < 4; i += 1) { let o: vec2f = vec2f(f32(i & 1) - 0.5, f32(i >> 1u) - 0.5) * e; s += cubeAt(normalize(faceDir(B.x, uv * 2.0 - 1.0 + o)), B.y); } return vec4f(s * 0.25, 1.0); }
  var up: vec3f = vec3f(0.0, 0.0, 1.0); if (abs(d.z) > 0.99) { up = vec3f(1.0, 0.0, 0.0); } let tx: vec3f = normalize(cross(up, d)); let ty: vec3f = cross(d, tx);
  var sum: vec3f = vec3f(0.0); var w: f32 = 0.0; let N: u32 = 48u; let a: f32 = B.y * B.y; let a2: f32 = a * a;
  for (var i: u32 = 0u; i < N; i += 1u) {
    let e: vec2f = vec2f((f32(i) + 0.5) / f32(N), radical(i)); let phi: f32 = 2.0 * PI * e.x;
    if (mode < 2.5) {
      let ct: f32 = sqrt((1.0 - e.y) / (1.0 + (a2 - 1.0) * e.y)); let st: f32 = sqrt(max(1.0 - ct * ct, 0.0)); let h: vec3f = tx * cos(phi) * st + ty * sin(phi) * st + d * ct; let l: vec3f = 2.0 * dot(d, h) * h - d; let nl: f32 = dot(d, l);
      if (nl > 0.0) { let q: f32 = ct * ct * (a2 - 1.0) + 1.0; let pdf: f32 = a2 / (PI * q * q) * 0.25 + 1e-4; let lod: f32 = max(0.5 * log2(1.0 / (f32(N) * pdf) * B.z) + 1.0, 0.0); sum += cubeAt(l, lod) * nl; w += nl; }
    } else { let r: f32 = sqrt(e.y); sum += cubeAt(tx * cos(phi) * r + ty * sin(phi) * r + d * sqrt(1.0 - e.y), 0.5 * log2(B.z / f32(N)) + 1.5); w += 1.0; }
  }
  return vec4f(sum / max(w, 1e-4), 1.0);
}`
);
var bakeWGSL = () => FRAME_WGSL + SKY_WGSL + `
@group(0) @binding(0) var<uniform> B: vec4f;
@group(0) @binding(1) var<uniform> S: Sky;
@group(0) @binding(2) var cube: texture_cube<f32>;
@group(0) @binding(3) var smp: sampler;
@group(0) @binding(4) var flat_: texture_2d<f32>;
const Z: f32 = 0.0;` + FULL_WGSL + BASE + SKY + FACE + BAKE + `
fn cubeAt(d: vec3f, l: f32) -> vec3f { return textureSampleLevel(cube, smp, d, l).rgb; }
fn flatAt(uv: vec2f) -> vec3f { return textureSampleLevel(flat_, smp, uv, 0.0).rgb; }
@fragment fn fs(q: Q) -> @location(0) vec4f { return bake(q.uv); }`;
var POST = (
  /* wgsl */
  `
fn box4(uv: vec2f, k: f32) -> vec3f { let t: vec2f = k / srcSize(); return 0.25 * (src(uv + t * vec2f(-1.0, -1.0)) + src(uv + t * vec2f(1.0, -1.0)) + src(uv + t * vec2f(-1.0, 1.0)) + src(uv + t)); }
#if BRIGHT
fn post(uv: vec2f, frag: vec2f) -> vec4f { let c: vec3f = box4(uv, 1.0); let l: f32 = max(c.r, max(c.g, c.b)); let k: f32 = max(l - P.x, 0.0); return vec4f(c * k / (l + 1e-4) / (1.0 + l * 0.06), 1.0); }
#endif
#if DOWN
fn post(uv: vec2f, frag: vec2f) -> vec4f { return vec4f(0.5 * box4(uv, 0.6) + 0.5 * box4(uv, 1.6), 1.0); }
#endif
#if UP
fn post(uv: vec2f, frag: vec2f) -> vec4f { return vec4f((0.5 * box4(uv, 0.5) + 0.5 * box4(uv, 1.2)) * P.x, 1.0); }
#endif
#if AO
// P = radius, strength, near, projection z scale. Q0 = tanX, tanY, target width, height
fn viewPos(uv: vec2f) -> vec3f { let s: vec2f = depthSize(); let t: vec2f = clamp(floor(uv * s - 0.25), vec2f(0.0), s - 1.0); let z: f32 = depthAt(t); let c: vec2f = (t + 0.5) / s; return vec3f((c.x * 2.0 - 1.0) * P2.x * z, (1.0 - c.y * 2.0) * P2.y * z, z); }
fn post(uv: vec2f, frag: vec2f) -> vec4f {
  let p: vec3f = viewPos(uv); if (p.z > P.w) { return vec4f(1.0); } let e: vec2f = 1.0 / P2.zw;
  let r: vec3f = viewPos(uv + vec2f(e.x, 0.0)) - p; let l: vec3f = p - viewPos(uv - vec2f(e.x, 0.0)); let b: vec3f = viewPos(uv + vec2f(0.0, e.y)) - p; let t: vec3f = p - viewPos(uv - vec2f(0.0, e.y));
  var dx: vec3f = r; if (abs(l.z) < abs(r.z)) { dx = l; } var dy: vec3f = b; if (abs(t.z) < abs(b.z)) { dy = t; } var n: vec3f = normalize(cross(dy, dx)); if (n.z > 0.0) { n = -n; }
  let rad: f32 = clamp(P.x / (p.z * P2.y) * 0.5, e.y * 3.0, 0.22); let j: f32 = ign(frag); let j2: f32 = fract(j * 7.13 + 0.37); var occ: f32 = 0.0; let asp: f32 = P2.w / P2.z;
  for (var i: i32 = 0; i < 12; i += 1) {
    let a: f32 = (f32(i) + j) * 2.3999632; let k: f32 = (f32(i) + j2 + 0.35) / 12.0; let q: vec3f = viewPos(uv + vec2f(cos(a) * asp, sin(a)) * rad * k * k) - p; let d2: f32 = dot(q, q);
    occ += max(dot(q, n) - 0.004 * p.z - 0.01, 0.0) / (d2 + 0.03 * P.x * P.x) * sat(1.0 - d2 / (P.x * P.x)) * P.x;
  }
  return vec4f(sat(1.0 - occ * P.y * 0.115));
}
#endif
#if AOBLUR
fn viewZ(uv: vec2f) -> f32 { let s: vec2f = depthSize(); return depthAt(clamp(floor(uv * s - 0.25), vec2f(0.0), s - 1.0)); }
fn post(uv: vec2f, frag: vec2f) -> vec4f { let e: vec2f = 1.0 / srcSize(); let z: f32 = viewZ(uv); var s: f32 = 0.0; var w: f32 = 0.0;
  for (var y: i32 = -2; y < 2; y += 1) { for (var x: i32 = -2; x < 2; x += 1) { let o: vec2f = uv + (vec2f(f32(x), f32(y)) + 0.5) * e; let k: f32 = exp(-abs(viewZ(o) - z) / (z * 0.03 + 0.02)); s += src(o).r * k; w += k; } } return vec4f(s / max(w, 1e-4)); }
#endif
#if FINAL
// P = bloom, vignette, grain, ambient shadow. P2 = colour fringe, sharpen, -, -
fn post(uv: vec2f, frag: vec2f) -> vec4f {
  var c: vec3f = src(uv); let d: vec2f = uv - 0.5;
  if (P2.x > 0.0) { c = vec3f(src(uv + d * P2.x).r, c.g, src(uv - d * P2.x).b); }
  if (P2.y > 0.0) { let e: vec2f = 1.0 / srcSize(); let m: vec3f = (src(uv + vec2f(e.x, 0.0)) + src(uv - vec2f(e.x, 0.0)) + src(uv + vec2f(0.0, e.y)) + src(uv - vec2f(0.0, e.y))) * 0.25; c = max(c + (c - m) * P2.y / (1.0 + max(c.r, max(c.g, c.b))), vec3f(0.0)); }
  if (P.w > 0.0) { let a: f32 = mix(1.0, aoAt(uv), P.w); let l: f32 = dot(c, vec3f(0.2126, 0.7152, 0.0722)); c *= mix(a, 1.0, sat(l * 0.45)); }
  c += bloomAt(uv) * P.x; c *= max(1.0 - P.y * dot(d, d), 0.0);
  c = display(c); let g: f32 = ign(frag + F.cam.w * 60.0); return vec4f(c + (g - 0.5) * (1.0 / 255.0 + P.z * 0.06 * (1.0 - c)), 1.0);
}
#endif
`
);
var postWGSL = (d, ms) => FRAME_WGSL + `
@group(0) @binding(0) var<uniform> P: vec4f;
@group(0) @binding(1) var<uniform> P2: vec4f;
@group(0) @binding(2) var smp: sampler;
@group(0) @binding(3) var tSrc: texture_2d<f32>;
@group(0) @binding(4) var<uniform> F: Frame;
${d.FINAL ? "@group(0) @binding(5) var tBloom: texture_2d<f32>; @group(0) @binding(6) var tAO: texture_2d<f32>;" : ""}
${d.AO || d.AOBLUR ? `@group(0) @binding(7) var tDepth: ${ms ? "texture_depth_multisampled_2d" : "texture_depth_2d"};
fn depthSize() -> vec2f { return vec2f(textureDimensions(tDepth)); }
fn depthAt(t: vec2f) -> f32 { return F.fwd.w / max(textureLoad(tDepth, vec2i(t), 0), 1e-7); }` : ""}
const Z: f32 = 0.0;` + FULL_WGSL + `
fn src(uv: vec2f) -> vec3f { return textureSampleLevel(tSrc, smp, uv, 0.0).rgb; }
fn srcSize() -> vec2f { return vec2f(textureDimensions(tSrc)); }
${d.FINAL ? "fn bloomAt(uv: vec2f) -> vec3f { return textureSampleLevel(tBloom, smp, uv, 0.0).rgb; } fn aoAt(uv: vec2f) -> f32 { return textureSampleLevel(tAO, smp, uv, 0.0).r; }" : ""}
` + pre(BASE + TONE + POST, d) + `
@fragment fn fs(q: Q) -> @location(0) vec4f { return post(q.uv, q.clip.xy); }`;
var QUAD = (
  /* wgsl */
  `
struct QO { clip: vec4f, uv: vec2f, loc: vec2f, half: vec2f, par: vec4f, c0: vec4f, c1: vec4f, kind: u32, scr: vec2f, cl: vec4f };
fn view2(p: vec2f) -> vec2f { let q: vec2f = p - U.a.xy; return vec2f(q.x * U.b.x - q.y * U.b.y, q.x * U.b.y + q.y * U.b.x) + U.a.zw; }
fn quad(v: u32) -> QO {
  let i: u32 = v >> 2u; let q0: vec4f = quadAt(i * 4u); let q1: vec4f = quadAt(i * 4u + 1u); let q2: vec4f = quadAt(i * 4u + 2u); let q3: vec4u = quadU(i * 4u + 3u);
  let k: vec2f = vec2f(f32(v & 1u), f32((v >> 1u) & 1u)); let kind: u32 = q3.z & 255u; var pad: f32 = 0.0; if (kind == 0u) { pad = q1.w + 1.0 / length(U.b.xy); }
  let half: vec2f = q0.zw * 0.5; let loc: vec2f = (k * 2.0 - 1.0) * (half + pad); let s: f32 = sin(q1.x); let c: f32 = cos(q1.x);
  let w: vec2f = view2(vec2f(loc.x * c - loc.y * s, loc.x * s + loc.y * c) + q0.xy); var cl: vec4f = vec4f(-1e9, -1e9, 1e9, 1e9); if (q3.w > 0u) { cl = clipAt(q3.w); }
  return QO(vec4f(w.x / U.c.x * 2.0 - 1.0, 1.0 - w.y / U.c.y * 2.0, 0.0, 1.0), mix(q2.xy, q2.zw, k), loc, half, q1, unpack8(q3.x), unpack8(q3.y), q3.z, w, cl);
}
fn quadColor(uv: vec2f, loc: vec2f, half: vec2f, par: vec4f, c0: vec4f, c1: vec4f, kl: u32, scr: vec2f, cl: vec4f) -> vec4f {
  let kind: u32 = kl & 255u; let t: vec4f = atlas(uv, i32(kl >> 8u)); let px: f32 = 1.0 / length(U.b.xy); let fw: f32 = max(fwidth(t.a), 0.004); var c: vec4f = vec4f(0.0);
  if (kind == 1u) { c = vec4f(c0.rgb * c0.a, c0.a) * t; }
  else if (kind == 2u) { let w: f32 = 0.5 - par.z; let a: f32 = smoothstep(w - fw, w + fw, t.a); let b: f32 = smoothstep(0.5 - fw, 0.5 + fw, t.a); let m: vec4f = mix(c1, c0, b); c = vec4f(m.rgb * m.a, m.a) * a; }
  else if (kind == 3u) { c = vec4f(c0.rgb * c0.a, c0.a) * t.a; }
  else {
    let r: f32 = min(par.y, min(half.x, half.y)); let q: vec2f = abs(loc) - half + r; let d: f32 = length(max(q, vec2f(0.0))) + min(max(q.x, q.y), 0.0) - r; let soft: f32 = max(par.w, px * 0.5);
    var f: vec4f = c0; if (par.z < 0.0) { f = mix(c0, c1, sat(loc.y / max(half.y, 1e-4) * 0.5 + 0.5)); }
    if (par.z > 0.0) { f = mix(c0, c1, smoothstep(-px * 0.5, px * 0.5, d + par.z)); }
    let a: f32 = f.a * (1.0 - smoothstep(-soft, soft, d)); c = vec4f(f.rgb * a, a);
  }
  if (scr.x < cl.x || scr.y < cl.y || scr.x > cl.z || scr.y > cl.w) { c = vec4f(0.0); }
  return c;
}
// Big groups of sprites use a leaner record: moving [x, y, angle, scale], fixed [w, h, uv, uv, colour, layer]
struct SO { clip: vec4f, uv: vec2f, col: vec4f, layer: u32 };
fn spriteV(v: u32) -> SO {
  let i: u32 = v >> 2u; let t: vec4f = quadAt(i); let a: vec4u = spA(i * 2u); let b: vec4u = spA(i * 2u + 1u); let k: vec2f = vec2f(f32(v & 1u), f32((v >> 1u) & 1u));
  let p: vec2f = (k - 0.5) * vec2f(asf(a.x), asf(a.y)) * t.w; let s: f32 = sin(t.z); let c: f32 = cos(t.z); let w: vec2f = view2(vec2f(p.x * c - p.y * s, p.x * s + p.y * c) + t.xy); let col: vec4f = unpack8(b.x);
  return SO(vec4f(w.x / U.c.x * 2.0 - 1.0, 1.0 - w.y / U.c.y * 2.0, 0.0, 1.0), mix(unpackUV(a.z), unpackUV(a.w), k), vec4f(col.rgb * col.a, col.a), b.y);
}
`
);
var VIEW2_WGSL = `struct View2 { a: vec4f, b: vec4f, c: vec4f, d: vec4f };`;
var quadWGSL = () => VIEW2_WGSL + `
@group(0) @binding(0) var<uniform> U: View2;
@group(0) @binding(1) var smp: sampler;
@group(0) @binding(2) var tex: texture_2d_array<f32>;
@group(0) @binding(3) var<storage, read> qB: array<vec4u>;
@group(0) @binding(4) var<storage, read> qU: array<vec4u>;
fn quadAt(i: u32) -> vec4f { return bitcast<vec4f>(qB[i]); }
fn quadU(i: u32) -> vec4u { return qB[i]; }
fn clipAt(i: u32) -> vec4f { return bitcast<vec4f>(qU[i]); }
fn spA(i: u32) -> vec4u { return qU[i]; }
fn asf(u: u32) -> f32 { return bitcast<f32>(u); }
fn unpack8(u: u32) -> vec4f { return unpack4x8unorm(u); }
fn unpackUV(u: u32) -> vec2f { return unpack2x16unorm(u); }
fn atlas(uv: vec2f, l: i32) -> vec4f { let s = vec2f(textureDimensions(tex)); let a = dpdx(uv) * s; let b = dpdy(uv) * s; let m = 0.5 * log2(max(max(dot(a, a), dot(b, b)), 1e-8)); return textureSampleLevel(tex, smp, uv, l & 255, select(clamp(m - 0.25, 0.0, 3.0), 0.0, l > 255)); }` + BASE + QUAD + `
struct QV { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) loc: vec2f, @location(2) @interpolate(flat) half: vec2f, @location(3) @interpolate(flat) par: vec4f, @location(4) @interpolate(flat) c0: vec4f, @location(5) @interpolate(flat) c1: vec4f, @location(6) @interpolate(flat) kind: u32, @location(7) scr: vec2f, @location(8) @interpolate(flat) cl: vec4f };
@vertex fn vs(@builtin(vertex_index) v: u32) -> QV { let o = quad(v); return QV(o.clip, o.uv, o.loc, o.half, o.par, o.c0, o.c1, o.kind, o.scr, o.cl); }
@fragment fn fs(i: QV) -> @location(0) vec4f { return quadColor(i.uv, i.loc, i.half, i.par, i.c0, i.c1, i.kind, i.scr, i.cl); }`;
var spriteWGSL = () => VIEW2_WGSL + `
@group(0) @binding(0) var<uniform> U: View2;
@group(0) @binding(1) var smp: sampler;
@group(0) @binding(2) var tex: texture_2d<f32>;
@group(0) @binding(3) var<storage, read> qB: array<vec4f>;
@group(0) @binding(4) var<storage, read> qU: array<vec4u>;
struct SV { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) col: vec4f };
@vertex fn vs(@builtin(vertex_index) v: u32) -> SV {
  let i = v >> 2u; let t = qB[i]; let a = qU[i * 2u]; let k = vec2f(f32(v & 1u), f32((v >> 1u) & 1u)); let p = (k - 0.5) * bitcast<vec2f>(a.xy) * t.w; let s = sin(t.z); let c = cos(t.z);
  let q = vec2f(p.x * c - p.y * s, p.x * s + p.y * c) + t.xy - U.a.xy; let w = vec2f(q.x * U.b.x - q.y * U.b.y, q.x * U.b.y + q.y * U.b.x) + U.a.zw; let col = unpack4x8unorm(qU[i * 2u + 1u].x);
  return SV(vec4f(w.x / U.c.x * 2.0 - 1.0, 1.0 - w.y / U.c.y * 2.0, 0.0, 1.0), mix(unpack2x16unorm(a.z), unpack2x16unorm(a.w), k), vec4f(col.rgb * col.a, col.a));
}
@fragment fn fs(i: SV) -> @location(0) vec4f { return textureSample(tex, smp, i.uv) * i.col; }`;
var PARTICLE = (
  /* wgsl */
  `
struct PO { clip: vec4f, uv: vec2f, col: vec4f, kind: u32, world: vec3f };
fn particle(v: u32) -> PO {
  let i: u32 = v >> 2u; let a: vec4f = partAt(i * 4u); let b: vec4f = partAt(i * 4u + 1u); let c: vec4f = partAt(i * 4u + 2u); let d: vec4u = partU(i * 4u + 3u);
  let t: f32 = F.cam.w - a.w; let k: f32 = t / max(b.w, 1e-3); if (k < 0.0 || k >= 1.0 || b.w <= 0.0) { return PO(vec4f(0.0, 0.0, -9.0, 1.0), vec2f(0.0), vec4f(0.0), 0u, vec3f(0.0)); }
  var e: f32 = t; var vk: f32 = 1.0; if (c.w > 0.001) { vk = exp(-c.w * t); e = (1.0 - vk) / c.w; } let p: vec3f = a.xyz + b.xyz * e + vec3f(0.0, -0.5 * c.z * t * t, 0.0); let vel: vec3f = b.xyz * vk - vec3f(0.0, c.z * t, 0.0);
  let q: vec2f = vec2f(f32(v & 1u), f32((v >> 1u) & 1u)); let o: vec2f = q * 2.0 - 1.0; let size: f32 = mix(c.x, c.y, k) * 0.5; let sp: vec4f = unpack8(d.z); let ang: f32 = (sp.x - 0.5) * 20.0 * t + sp.y * 6.2832; let st: f32 = sp.z * 2.0;
  var rx: vec3f = F.right.xyz; var ry: vec3f = F.up.xyz; var w: vec3f = p;
  if (st > 0.01) { let dir: vec3f = vel - F.fwd.xyz * dot(vel, F.fwd.xyz); let l: f32 = length(dir); if (l > 1e-4) { ry = dir / l; rx = normalize(cross(ry, F.fwd.xyz)); } w = p + rx * o.x * size + ry * o.y * (size + l * st * 0.05); }
  else { let s: f32 = sin(ang); let cs: f32 = cos(ang); w = p + (rx * (o.x * cs - o.y * s) + ry * (o.x * s + o.y * cs)) * size; }
  var col: vec4f = mix(unpack8(d.x), unpack8(d.y), k); let fade: f32 = min(k * 12.0, 1.0); let boost: f32 = 1.0 + sp.w * 15.0; let rgb: vec3f = decode8(col.rgb) * boost * col.a * fade; let add: f32 = f32((d.w >> 8u) & 255u) / 255.0;
  return PO(F.vp * vec4f(w, 1.0), q, vec4f(rgb, col.a * fade * (1.0 - add)), d.w & 255u, w);
}
fn particleColor(uv: vec2f, col: vec4f, kind: u32, seed: f32) -> vec4f {
  let p: vec2f = uv * 2.0 - 1.0; let r: f32 = length(p); var a: f32 = 0.0;
  if (kind == 0u) { a = smoothstep(1.0, 0.0, r); a = a * a; }                                                                                       // soft glow
  else if (kind == 1u) { a = smoothstep(1.0, 0.86, r); }                                                                                            // dot
  else if (kind == 2u) { let n: f32 = noise(vec3f(p * 2.2, seed)) * 0.6 + noise(vec3f(p * 5.0, seed + 3.0)) * 0.4; a = smoothstep(1.0, 0.15, r + (n - 0.5) * 0.9) * (0.45 + 0.55 * n); } // smoke
  else if (kind == 3u) { let q: vec2f = abs(p); a = max(1.0 - (q.x + q.y), 0.0) + max(1.0 - q.x * 9.0 - q.y, 0.0) + max(1.0 - q.y * 9.0 - q.x, 0.0); a = min(a, 1.0); }                    // sparkle
  else if (kind == 4u) { a = smoothstep(0.12, 0.0, abs(r - 0.82)); }                                                                                // ring
  else if (kind == 5u) { a = step(max(abs(p.x), abs(p.y)), 0.8); }                                                                                  // square
  else { let an: f32 = atan2(p.x, -p.y); let s: f32 = cos(floor(0.5 + an / 1.2566) * 1.2566 - an) * r; a = smoothstep(0.5, 0.44, s * (0.75 + 0.25 * cos(an * 5.0)) ); }                  // star
  return col * a;
}
`
);
var particleWGSL = (d) => FRAME_WGSL + `
@group(0) @binding(0) var<uniform> F: Frame;
@group(0) @binding(1) var<storage, read> pB: array<vec4u>;
fn partAt(i: u32) -> vec4f { return bitcast<vec4f>(pB[i]); }
fn partU(i: u32) -> vec4u { return pB[i]; }
fn unpack8(u: u32) -> vec4f { return unpack4x8unorm(u); }
fn decode8(c: vec3f) -> vec3f { return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878); }` + pre(BASE + TONE + PARTICLE, d) + `
struct PV { @builtin(position) clip: vec4f, @location(0) uv: vec2f, @location(1) col: vec4f, @location(2) @interpolate(flat) kind: u32, @location(3) @interpolate(flat) seed: f32 };
@vertex fn vs(@builtin(vertex_index) v: u32) -> PV { let o = particle(v); return PV(o.clip, o.uv, o.col, o.kind, f32((v >> 2u) & 1023u)); }
@fragment fn fs(i: PV) -> @location(0) vec4f { let c = particleColor(i.uv, i.col, i.kind, i.seed); ${d.DIRECT ? "return vec4f(encode(clamp(c.rgb, vec3f(0), vec3f(1))), c.a);" : "return c;"} }`;
var LINE = (
  /* wgsl */
  `
struct LO { clip: vec4f, col: vec4f };
fn lineV(v: u32) -> LO {
  let i: u32 = v >> 2u; let a: vec4f = partAt(i * 2u); let b: vec4f = partAt(i * 2u + 1u); let bu: vec4u = partU(i * 2u + 1u); var c0: vec4f = F.vp * vec4f(a.xyz, 1.0); var c1: vec4f = F.vp * vec4f(b.xyz, 1.0);
  let nz: f32 = 0.02; if (c0.w < nz) { c0 = mix(c0, c1, (nz - c0.w) / max(c1.w - c0.w, 1e-5)); } if (c1.w < nz) { c1 = mix(c1, c0, (nz - c1.w) / max(c0.w - c1.w, 1e-5)); }
  let s: vec2f = F.misc.xy * 0.5; let d: vec2f = (c1.xy / c1.w - c0.xy / c0.w) * s; let n: vec2f = normalize(vec2f(-d.y, d.x) + vec2f(1e-6, 0.0)) * a.w * 0.5 / s; var c: vec4f = c0; if ((v & 1u) == 1u) { c = c1; } var side: f32 = 1.0; if ((v & 2u) == 2u) { side = -1.0; }
  return LO(vec4f(c.xy + n * side * c.w, c.z, c.w), unpack8(bu.w));
}`
);
var lineWGSL = (d) => FRAME_WGSL + `
@group(0) @binding(0) var<uniform> F: Frame;
@group(0) @binding(1) var<storage, read> pB: array<vec4u>;
fn partAt(i: u32) -> vec4f { return bitcast<vec4f>(pB[i]); }
fn partU(i: u32) -> vec4u { return pB[i]; }
fn unpack8(u: u32) -> vec4f { return unpack4x8unorm(u); }
fn decode8(c: vec3f) -> vec3f { return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878); }` + LINE + `
struct LV { @builtin(position) clip: vec4f, @location(0) @interpolate(flat) col: vec4f };
@vertex fn vs(@builtin(vertex_index) v: u32) -> LV { let o = lineV(v); return LV(o.clip, o.col); }
@fragment fn fs(i: LV) -> @location(0) vec4f { return vec4f(${d.DIRECT ? "i.col.rgb" : "decode8(i.col.rgb)"} * i.col.a, i.col.a); }`;
var cullWGSL = (kind) => pre(
  /* wgsl */
  `
struct C { planes: array<vec4f, 6>, cam: vec4f, info: vec4u, gap: array<vec4f, 8>, vp: mat4x4f, hz: vec4f };
struct B { center: vec4f, lod: vec4f, info: vec4u };
@group(0) @binding(0) var<uniform> c: C;
@group(0) @binding(1) var<storage, read> xf: array<vec4f>;
@group(0) @binding(2) var<storage, read> it: array<vec4u>;
@group(0) @binding(3) var<storage, read> bt: array<B>;
@group(0) @binding(4) var<storage, read_write> args: array<atomic<u32>>;
@group(0) @binding(5) var<storage, read_write> vis: array<u32>;
#if SEEN
@group(0) @binding(6) var<storage, read_write> seen: array<u32>;
#endif
#if SEEN
@group(0) @binding(8) var<storage, read_write> stat: array<atomic<u32>, 4>;
#endif
#if TEST
@group(0) @binding(7) var hzb: texture_2d<f32>;
fn hz(p: vec2i, l: i32) -> f32 { return textureLoad(hzb, p, l).x; }
fn hidden(o: vec3f, r: f32) -> bool { // the farthest thing drawn over this spot is still nearer than the object
  let q = c.vp * vec4f(o, 1); let z = q.w; if (z - r <= c.hz.x * 1.05) { return false; }
  let s = vec2f(length(vec3f(c.vp[0].x, c.vp[1].x, c.vp[2].x)), length(vec3f(c.vp[0].y, c.vp[1].y, c.vp[2].y))); let m = q.xy / s; let v = sqrt(m * m + z * z - r * r);
  let lo = (v * m - z * r) / (v * z + r * m) * s; let hi = (v * m + z * r) / max(v * z - r * m, vec2f(1e-4)) * s;
  let a = clamp(vec2f(lo.x, -hi.y) * 0.5 + 0.5, vec2f(0), vec2f(1)) * c.hz.yz; let b = clamp(vec2f(hi.x, -lo.y) * 0.5 + 0.5, vec2f(0), vec2f(1)) * c.hz.yz; let e = max(b.x - a.x, b.y - a.y);
  let l = clamp(i32(ceil(log2(max(e, 1.0)))), 0, i32(c.hz.w) - 1); let d = vec2i(textureDimensions(hzb, l)) - 1; let u = vec2u(u32(l)); let p = min(vec2i(a) >> u, d); let t = min(vec2i(b) >> u, d);
  return c.hz.x / (z - r) < min(min(hz(p, l), hz(t, l)), min(hz(vec2i(p.x, t.y), l), hz(vec2i(t.x, p.y), l)));
}
#endif
@compute @workgroup_size(64) fn cs(@builtin(global_invocation_id) g: vec3u) {
  let i = g.x; if (i >= c.info.x) { return; } let i1 = it[i * 2u + 1u]; if ((i1.x & c.info.y) != c.info.y) { return; }
#if FIRST
  if (seen[i] == 0u) { return; }
#endif
  let i0 = it[i * 2u]; let t = xf[i0.w * 2u]; let q = xf[i0.w * 2u + 1u]; let b = bt[i1.x & 0xffffu]; let sc = bitcast<vec3f>(i0.xyz);
  var o = b.center.xyz * sc * t.w; let k = 2.0 * cross(q.xyz, o); o = t.xyz + o + q.w * k + cross(q.xyz, k);
  let r = b.center.w * max(abs(sc.x), max(abs(sc.y), abs(sc.z))) * t.w; if (r <= 0.0) { return; }
  for (var p = 0; p < 6; p++) { if (dot(c.planes[p], vec4f(o, 1)) < -r) { return; } }
  let size = r / max(distance(o, c.cam.xyz), 1e-3) * c.cam.w; if (size < bitcast<f32>(c.info.z)) { return; }
#if FIRST
  if (size < 0.006) { return; } if ((i & 15u) == 0u) { atomicAdd(&stat[2], 1u); }
#endif
#if TEST
  let gone = hidden(o, r); if ((i & 15u) == 0u) { atomicAdd(&stat[0], 1u); if (gone) { atomicAdd(&stat[1], 1u); } } seen[i] = select(1u, 0u, gone); if (gone) { return; }
#endif
  var l = 0u; if (size < b.lod.x) { l = 1u; } if (size < b.lod.y) { l = 2u; } if (size < b.lod.z) { l = 3u; } l = min(l + c.info.w, b.info.w - 1u);
  vis[b.info.x + l * b.info.y + atomicAdd(&args[(b.info.z + l) * 5u + 1u], 1u)] = i;
}`,
  { SEEN: kind, FIRST: kind === "A", TEST: kind === "B" }
);
var hzbWGSL = (first, n) => (
  /* wgsl */
  `
@group(0) @binding(0) var src: ${first ? "texture_depth_2d" : "texture_2d<f32>"};
${Array.from({ length: n }, (_, k) => `@group(0) @binding(${k + 1}) var d${k}: texture_storage_2d<r32float, write>;`).join("\n")}
var<workgroup> g: array<f32, 64>;
@compute @workgroup_size(8, 8) fn cs(@builtin(workgroup_id) w: vec3u, @builtin(local_invocation_id) l: vec3u, @builtin(local_invocation_index) i: u32) {
  let m = vec2i(textureDimensions(src)) - 1; let p = vec2i(w.xy * 8u + l.xy); var v = 1.0; for (var k = 0; k < 4; k++) { v = min(v, textureLoad(src, min(p * 2 + vec2i(k & 1, k >> 1), m), 0)${first ? "" : ".x"}); } textureStore(d0, p, vec4f(v, 0, 0, 1)); g[i] = v;
${Array.from({ length: n - 1 }, (_, k) => `  workgroupBarrier(); if (((l.x | l.y) & ${(2 << k) - 1}u) == 0u) { v = min(min(g[i], g[i + ${1 << k}u]), min(g[i + ${8 << k}u], g[i + ${9 << k}u])); textureStore(d${k + 1}, p >> vec2u(${k + 1}u), vec4f(v, 0, 0, 1)); g[i] = v; }`).join("\n")}
}`
);
var FIX = (
  /* wgsl */
  `
@group(0) @binding(0) var<uniform> r: vec4u;
@group(0) @binding(1) var<storage, read_write> xf: array<vec4f>;
@compute @workgroup_size(64) fn cs(@builtin(global_invocation_id) g: vec3u) { if (g.x >= r.y) { return; } let k = (r.x + g.x) * 2u + 1u; let q = xf[k]; if (q.w > 1.5) { let h = q.y * 0.5; xf[k] = vec4f(0, sin(h), 0, cos(h)); } }`
);
var POSE = (
  /* wgsl */
  `
struct A { a: vec4u, at: vec4f, b: vec4u, bt: vec4f }; // clip start, frames, palette start, joints | start time, frames a second, loop, fade start | ... | fade length
@group(0) @binding(0) var<uniform> time: vec4f;
@group(0) @binding(1) var<storage, read> anim: array<A>;
@group(0) @binding(2) var<storage, read> clip: array<vec4f>;
@group(0) @binding(3) var<storage, read> jobs: array<vec2u>;
@group(0) @binding(4) var<storage, read_write> pal: array<vec4f>;
struct R { x: vec4f, y: vec4f, z: vec4f };
fn at(c: vec4u, t: vec4f, joints: u32, j: u32) -> R {
  let n = f32(c.y); var f = (time.x - t.x) * t.y; let last = max(n - 1.0, 1.0); if (t.z > 0.5) { f = f - floor(f / last) * last; } else { f = clamp(f, 0.0, n - 1.0); }
  let k = floor(f); let w = f - k; let i = c.x + (u32(k) * joints + j) * 3u; let e = c.x + (min(u32(k) + 1u, c.y - 1u) * joints + j) * 3u;
  return R(mix(clip[i], clip[e], w), mix(clip[i + 1u], clip[e + 1u], w), mix(clip[i + 2u], clip[e + 2u], w));
}
@compute @workgroup_size(64) fn cs(@builtin(global_invocation_id) g: vec3u) {
  if (g.x >= u32(time.y)) { return; } let job = jobs[g.x]; let a = anim[job.x]; var r = at(a.a, a.at, a.a.w, job.y); let len = a.bt.w;
  if (len > 0.0) { let w = clamp((time.x - a.at.w) / len, 0.0, 1.0); if (w < 1.0 && a.b.y > 0u) { let o = at(a.b, a.bt, a.a.w, job.y); r = R(mix(o.x, r.x, w), mix(o.y, r.y, w), mix(o.z, r.z, w)); } }
  let p = (a.a.z + job.y) * 3u; pal[p] = r.x; pal[p + 1u] = r.y; pal[p + 2u] = r.z;
}`
);
var MIPS = (
  /* wgsl */
  `
@group(0) @binding(0) var t: texture_2d<f32>;
@group(0) @binding(1) var s: sampler;
const Z: f32 = 0.0;${FULL_WGSL}
@fragment fn fs(q: Q) -> @location(0) vec4f { return textureSampleLevel(t, s, q.uv, 0.0); }`
);
var HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D; precision highp samplerCube; precision highp sampler2DArray; precision highp sampler2DArrayShadow;
#define select(a,b,c) ((c)?(b):(a))
`;
var DATA_GLSL = `${FRAME_GLSL}
uniform sampler2D xfB, matB, palB; uniform usampler2D itB; uniform mat4 V;
ivec2 at(uint i) { return ivec2(int(i & 1023u), int(i >> 10u)); }
vec4 xfAt(uint i) { return texelFetch(xfB, at(i), 0); }
uvec4 itAt(uint i) { return texelFetch(itB, at(i), 0); }
vec4 matAt(uint i) { return texelFetch(matB, at(i), 0); }
vec4 palAt(uint i) { return texelFetch(palB, at(i), 0); }
float asf(uint u) { return uintBitsToFloat(u); }
vec4 unpack8(uint u) { return vec4(float(u & 255u), float((u >> 8u) & 255u), float((u >> 16u) & 255u), float(u >> 24u)) / 255.0; }
vec3 decode8(vec3 c) { return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878); }
vec2 ndcUV(vec2 p) { return p * 0.5 + 0.5; }
`;
var TEX_GLSL = `uniform sampler2D tBase, tNorm, tMR, tGlow, tAO;
vec4 texBase(vec2 uv) { return texture(tBase, uv); } vec4 texNorm(vec2 uv) { return texture(tNorm, uv); } vec4 texMR(vec2 uv) { return texture(tMR, uv); } vec4 texGlow(vec2 uv) { return texture(tGlow, uv); } vec4 texAO(vec2 uv) { return texture(tAO, uv); }
`;
var LIT_GLSL = `uniform sampler2DArrayShadow shadowMap; uniform samplerCube envCube, irrCube; uniform sampler2D lightB; uniform usampler2D cellB;
float tap(vec2 uv, int layer, float z) { return texture(shadowMap, vec4(uv, float(layer), z)); }
vec3 envSpec(vec3 d, float lod) { return textureLod(envCube, d, lod).rgb; } vec3 envDiff(vec3 d) { return textureLod(irrCube, d, 0.0).rgb; }
vec4 lightAt(uint i) { return texelFetch(lightB, at(i), 0); } uvec4 cellAt(uint i) { return texelFetch(cellB, at(i), 0); }
`;
var IN_GLSL = (d) => `layout(location=0) in vec3 p; layout(location=1) in vec2 no; layout(location=2) in vec2 uv; layout(location=3) in vec4 col; ${d.SKIN ? "layout(location=4) in uvec4 j; layout(location=5) in vec4 w; " : ""}layout(location=6) in uint id;
`;
function sceneGLSL(d, hooks = {}) {
  d = { ...d, YAW: true };
  const v = HEAD + DATA_GLSL + toGLSL(pre(BASE + VERTEX.replace("/*SHAPE*/", hooks.shape || ""), d)) + IN_GLSL(d) + `
out vec3 vW; out vec3 vN; out vec2 vU; out vec4 vC; flat out uint vM; flat out uint vI;
void main() { VO o = vertex(${VS_ARGS(d)}); gl_Position = vec4(o.clip.xy, o.clip.z * 2.0 - o.clip.w, o.clip.w); vW = o.world; vN = o.n; vU = o.uv; vC = o.col; vM = o.mat; vI = o.id; }`;
  const f = HEAD + DATA_GLSL + (d.TEX ? TEX_GLSL : "") + LIT_GLSL + toGLSL(pre(BASE + TONE + LIGHTING.replace("/*SURFACE*/", hooks.surface || ""), d)) + `
in vec3 vW; in vec3 vN; in vec2 vU; in vec4 vC; flat in uint vM; flat in uint vI; out vec4 o;
void main() { o = surface(vW, vN, vU, vC, vM, vI, vec2(gl_FragCoord.x, F.misc.y - gl_FragCoord.y), gl_FrontFacing); }`;
  return [v, f];
}
function depthGLSL(d, hooks = {}) {
  d = { ...d, YAW: true };
  const v = HEAD + DATA_GLSL + toGLSL(pre(BASE + VERTEX.replace("/*SHAPE*/", hooks.shape || ""), d)) + IN_GLSL(d) + `
out vec2 vU; out float vA; flat out uint vM;
void main() { VO o = vertex(${VS_ARGS(d)}); gl_Position = vec4(o.clip.xy, o.clip.z * 2.0 - o.clip.w, o.clip.w); vU = o.uv; vA = o.col.a; vM = o.mat; }`;
  return [v, HEAD + (d.MASK ? DATA_GLSL + TEX_GLSL + `in vec2 vU; in float vA; flat in uint vM; void main() { vec4 m = matAt(vM * 5u + 3u); if (texBase(vU * m.xy + m.zw).a * vA * matAt(vM * 5u).a < matAt(vM * 5u + 1u).w) discard; }` : "void main() {}")];
}
var FULL_GLSL = HEAD + `out vec2 vUv; uniform float Z; void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, Z, 1.0); vUv = p; }`;
var skyGLSL = (d) => [FULL_GLSL, HEAD + FRAME_GLSL + SKY_GLSL + `uniform samplerCube cube; vec3 cubeAt(vec3 d, float l) { return textureLod(cube, d, l).rgb; }` + toGLSL(pre(BASE + TONE + SKY + BACKDROP, d)) + `in vec2 vUv; out vec4 o; void main() { o = backdrop(vUv * 2.0 - 1.0); }`];
var bakeGLSL = () => [FULL_GLSL, HEAD + SKY_GLSL + `uniform vec4 B; uniform samplerCube cube; uniform sampler2D flat_; vec3 cubeAt(vec3 d, float l) { return textureLod(cube, d, l).rgb; } vec3 flatAt(vec2 uv) { return textureLod(flat_, uv, 0.0).rgb; }` + toGLSL(BASE + SKY + FACE + BAKE).replace("i >> 1u", "i >> 1") + `in vec2 vUv; out vec4 o; void main() { o = bake(vUv); }`];
var postGLSL = (d) => [FULL_GLSL, HEAD + FRAME_GLSL + `uniform vec4 P, P2; uniform sampler2D tSrc, tBloom, tAO, tDepth; in vec2 vUv; out vec4 o;
vec3 src(vec2 uv) { return textureLod(tSrc, vec2(uv.x, 1.0 - uv.y), 0.0).rgb; } vec2 srcSize() { return vec2(textureSize(tSrc, 0)); } vec3 bloomAt(vec2 uv) { return textureLod(tBloom, vec2(uv.x, 1.0 - uv.y), 0.0).rgb; } float aoAt(vec2 uv) { return textureLod(tAO, vec2(uv.x, 1.0 - uv.y), 0.0).r; }
vec2 depthSize() { return vec2(textureSize(tDepth, 0)); } float depthAt(vec2 t) { float z = texelFetch(tDepth, ivec2(int(t.x), textureSize(tDepth, 0).y - 1 - int(t.y)), 0).r; float n = F.fwd.w, f = F.grade.w; return n * f / (f - z * (f - n)); }` + toGLSL(pre(BASE + TONE + POST, d)) + `
void main() { o = post(vec2(vUv.x, 1.0 - vUv.y), vec2(gl_FragCoord.x, F.misc.y - gl_FragCoord.y)); }`];
var QUAD_HEAD = HEAD + `uniform View2 { vec4 a, b, c, d; } U; uniform usampler2D qB; uniform usampler2D qU;
ivec2 at(uint i) { return ivec2(int(i & 1023u), int(i >> 10u)); }
vec4 quadAt(uint i) { return uintBitsToFloat(texelFetch(qB, at(i), 0)); } uvec4 quadU(uint i) { return texelFetch(qB, at(i), 0); } vec4 clipAt(uint i) { return uintBitsToFloat(texelFetch(qU, at(i), 0)); } uvec4 spA(uint i) { return texelFetch(qU, at(i), 0); }
float asf(uint u) { return uintBitsToFloat(u); } vec4 unpack8(uint u) { return vec4(float(u & 255u), float((u >> 8u) & 255u), float((u >> 16u) & 255u), float(u >> 24u)) / 255.0; } vec2 unpackUV(uint u) { return vec2(float(u & 65535u), float(u >> 16u)) / 65535.0; }
`.replace("uniform View2", "layout(std140) uniform View2");
var halfFix = (s) => s.replace(/\bhalf\b/g, "half_");
var quadGLSL = () => {
  const q = halfFix(toGLSL(BASE + QUAD)), cut = q.indexOf("vec4 quadColor"), end = q.indexOf("struct SO");
  return [
    QUAD_HEAD + q.slice(0, cut) + q.slice(end) + `
out vec2 vU; out vec2 vL; flat out vec2 vH; flat out vec4 vP; flat out vec4 vA; flat out vec4 vB; flat out uint vK; out vec2 vS; flat out vec4 vCl;
void main() { QO o = quad(uint(gl_VertexID)); gl_Position = o.clip; vU = o.uv; vL = o.loc; vH = o.half_; vP = o.par; vA = o.c0; vB = o.c1; vK = o.kind; vS = o.scr; vCl = o.cl; }`,
    QUAD_HEAD + "uniform sampler2DArray tex; vec4 atlas(vec2 uv, int l) { vec2 s = vec2(textureSize(tex, 0).xy); vec2 a = dFdx(uv) * s; vec2 b = dFdy(uv) * s; float m = 0.5 * log2(max(max(dot(a, a), dot(b, b)), 1e-8)); return textureLod(tex, vec3(uv, float(l & 255)), l > 255 ? 0.0 : clamp(m - 0.25, 0.0, 3.0)); }" + halfFix(toGLSL(BASE)) + q.slice(cut, end) + `
in vec2 vU; in vec2 vL; flat in vec2 vH; flat in vec4 vP; flat in vec4 vA; flat in vec4 vB; flat in uint vK; in vec2 vS; flat in vec4 vCl; out vec4 o; void main() { o = quadColor(vU, vL, vH, vP, vA, vB, vK, vS, vCl); }`
  ];
};
var spriteGLSL = () => {
  const q = halfFix(toGLSL(BASE + QUAD)), cut = q.indexOf("vec4 quadColor"), end = q.indexOf("struct SO");
  return [
    QUAD_HEAD + q.slice(0, cut) + q.slice(end) + `
out vec2 vU; flat out vec4 vC; flat out uint vL; void main() { SO o = spriteV(uint(gl_VertexID)); gl_Position = o.clip; vU = o.uv; vC = o.col; vL = o.layer; }`,
    HEAD + "uniform sampler2DArray tex; in vec2 vU; flat in vec4 vC; flat in uint vL; out vec4 o; void main() { o = texture(tex, vec3(vU, float(vL))) * vC; }"
  ];
};
var PART_HEAD = `${FRAME_GLSL} uniform usampler2D pB; ivec2 at(uint i) { return ivec2(int(i & 1023u), int(i >> 10u)); } vec4 partAt(uint i) { return uintBitsToFloat(texelFetch(pB, at(i), 0)); } uvec4 partU(uint i) { return texelFetch(pB, at(i), 0); }
vec4 unpack8(uint u) { return vec4(float(u & 255u), float((u >> 8u) & 255u), float((u >> 16u) & 255u), float(u >> 24u)) / 255.0; } vec3 decode8(vec3 c) { return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878); }
`;
var particleGLSL = (d) => {
  const q = toGLSL(BASE + TONE + PARTICLE), cut = q.indexOf("vec4 particleColor");
  return [
    HEAD + PART_HEAD + q.slice(0, cut) + `out vec2 vU; out vec4 vC; flat out uint vK; flat out float vS; void main() { PO o = particle(uint(gl_VertexID)); gl_Position = vec4(o.clip.xy, o.clip.z * 2.0 - o.clip.w, o.clip.w); vU = o.uv; vC = o.col; vK = o.kind; vS = float((gl_VertexID >> 2) & 1023); }`,
    HEAD + FRAME_GLSL + toGLSL(BASE + TONE) + q.slice(cut) + `in vec2 vU; in vec4 vC; flat in uint vK; flat in float vS; out vec4 o; void main() { vec4 c = particleColor(vU, vC, vK, vS); o = ${d.DIRECT ? "vec4(encode(clamp(c.rgb, 0.0, 1.0)), c.a)" : "c"}; }`
  ];
};
var lineGLSL = (d) => [HEAD + PART_HEAD + toGLSL(LINE) + `flat out vec4 vC; void main() { LO o = lineV(uint(gl_VertexID)); gl_Position = vec4(o.clip.xy, o.clip.z * 2.0 - o.clip.w, o.clip.w); vC = vec4(${d.DIRECT ? "o.col.rgb" : "decode8(o.col.rgb)"} * o.col.a, o.col.a); }`, HEAD + `flat in vec4 vC; out vec4 o; void main() { o = vC; }`];

// src/fn.js
var TOKEN = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(0x[\da-f]+|(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)|([A-Za-z_$][\w$]*)|(=>|===|!==|==|!=|<=|>=|\*\*=|\*\*|&&|\|\||\+\+|--|[-+*\/%]=|<<|>>>|>>|[-+*\/%=<>!?:;,.(){}\[\]&|^~])/giy;
function tokens(src) {
  const out = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < src.length) {
    const at = TOKEN.lastIndex, m = TOKEN.exec(src);
    if (!m) throw new Error(`can't read "${src.slice(at, at + 12)}"`);
    if (m[1]) out.push(["n", Number(m[1])]);
    else if (m[2]) out.push(["w", m[2]]);
    else if (m[3]) out.push(["p", m[3]]);
  }
  return out;
}
var PREC = { "||": 1, "&&": 2, "|": 3, "^": 4, "&": 5, "==": 6, "!=": 6, "===": 6, "!==": 6, "<": 7, ">": 7, "<=": 7, ">=": 7, "<<": 8, ">>": 8, ">>>": 8, "+": 9, "-": 9, "*": 10, "/": 10, "%": 10, "**": 11 };
function parse(fn) {
  const T2 = tokens(fn.toString());
  let i = 0;
  const peek = (v, k = 0) => T2[i + k] && T2[i + k][1] === v && T2[i + k][0] !== "n", eat = (v) => peek(v) && ++i, need = (v) => {
    if (!eat(v)) throw new Error(`expected "${v}" near "${T2.slice(i, i + 4).map((t) => t[1]).join(" ")}"`);
  }, word = () => {
    const t = T2[i++];
    if (!t || t[0] !== "w") throw new Error("expected a name");
    return t[1];
  };
  if (peek("async")) throw new Error("async functions are not supported");
  eat("function");
  const params = [];
  if (T2[i][0] === "w" && peek("=>", 1)) params.push(word());
  else {
    if (T2[i][0] === "w") i++;
    need("(");
    while (!eat(")")) {
      params.push(word());
      if (!peek(")")) need(",");
    }
  }
  const arrow = eat("=>");
  const primary = () => {
    const t = T2[i++];
    if (!t) throw new Error("it ends too early");
    if (t[0] === "n") return ["num", t[1]];
    if (t[0] === "w") {
      if (t[1] === "true" || t[1] === "false") return ["bool", t[1]];
      if (/^(new|function|await|this|typeof|null|undefined)$/.test(t[1])) throw new Error(`"${t[1]}" only works in normal JavaScript`);
      return ["id", t[1]];
    }
    if (t[1] === "(") {
      const e = expr();
      need(")");
      return e;
    }
    throw new Error(`"${t[1]}" only works in normal JavaScript`);
  };
  const postfix = () => {
    let e = primary();
    for (; ; ) {
      if (eat(".")) e = ["mem", e, word()];
      else if (eat("(")) {
        const a = [];
        while (!eat(")")) {
          a.push(assign());
          if (!peek(")")) need(",");
        }
        e = ["call", e, a];
      } else if (peek("[")) throw new Error("lists like a[i] live outside the function");
      else if (peek("++") || peek("--")) return ["set", T2[i++][1] === "++" ? "+=" : "-=", e, ["num", 1]];
      else return e;
    }
  };
  const unary = () => {
    for (const op of ["-", "+", "!", "~"]) if (eat(op)) return ["un", op, unary()];
    if (peek("++") || peek("--")) {
      const op = T2[i++][1];
      return ["set", op === "++" ? "+=" : "-=", unary(), ["num", 1]];
    }
    return postfix();
  };
  const binary = (min) => {
    let a = unary();
    for (; ; ) {
      const t = T2[i], p = t && t[0] === "p" ? PREC[t[1]] : 0;
      if (!p || p < min) return a;
      i++;
      a = ["bin", t[1], a, binary(t[1] === "**" ? p : p + 1)];
    }
  };
  const assign = () => {
    const a = binary(1);
    if (eat("?")) {
      const b = assign();
      need(":");
      return ["if", a, b, assign()];
    }
    const t = T2[i];
    if (t && t[0] === "p" && /^(=|\+=|-=|\*=|\/=|%=|\*\*=)$/.test(t[1])) {
      i++;
      return ["set", t[1], a, assign()];
    }
    return a;
  }, expr = () => {
    let e = assign();
    while (eat(",")) e = ["seq", e, assign()];
    return e;
  };
  const decl = () => {
    const l = [];
    do {
      const n = word();
      l.push([n, eat("=") ? assign() : ["num", 0]]);
    } while (eat(","));
    return ["let", l];
  }, isDecl = () => (peek("const") || peek("let") || peek("var")) && ++i;
  const stmt = () => {
    if (eat("{")) {
      const l = [];
      while (!eat("}")) l.push(stmt());
      return ["block", l];
    }
    if (eat(";")) return ["block", []];
    if (isDecl()) {
      const d = decl();
      eat(";");
      return d;
    }
    if (eat("if")) {
      need("(");
      const c = expr();
      need(")");
      const a = stmt();
      return ["when", c, a, eat("else") ? stmt() : null];
    }
    if (eat("for")) {
      need("(");
      const a = eat(";") ? null : isDecl() ? decl() : ["do", expr()];
      if (a) need(";");
      const c = peek(";") ? null : expr();
      need(";");
      const u = peek(")") ? null : expr();
      need(")");
      return ["for", a, c, u, stmt()];
    }
    if (eat("while")) {
      need("(");
      const c = expr();
      need(")");
      return ["for", null, c, null, stmt()];
    }
    if (eat("return")) {
      if (!peek(";") && !peek("}") && i < T2.length) expr();
      eat(";");
      return ["return"];
    }
    if (eat("break")) {
      eat(";");
      return ["break"];
    }
    if (eat("continue")) {
      eat(";");
      return ["continue"];
    }
    const e = expr();
    eat(";");
    return ["do", e];
  };
  const body = arrow && !peek("{") ? ["do", expr()] : stmt();
  return { params, body };
}
var HELP = `
fn jmod(a: f32, b: f32) -> f32 { return a - b * trunc(a / b); }
fn jpow(a: f32, b: f32) -> f32 { if (a >= 0.0) { return pow(a, b); } let r: f32 = pow(-a, b); if (abs(b - 2.0 * floor(b * 0.5)) > 0.5) { return -r; } return r; }
fn jsq(a: f32) -> f32 { return a * a; }
fn jhash(n: f32) -> f32 { return fract(sin(n * 12.9898) * 43758.5453); }
fn jbool(b: bool) -> f32 { if (b) { return 1.0; } return 0.0; }
`;
var ONE = { sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, sinh: 1, cosh: 1, tanh: 1, abs: 1, floor: 1, ceil: 1, sqrt: 1, exp: 1, log: 1, log2: 1, sign: 1, trunc: 1 };
var CONST = { PI: Math.PI, E: Math.E, SQRT2: Math.SQRT2, SQRT1_2: Math.SQRT1_2, LN2: Math.LN2, LN10: Math.LN10 };
var lit = (v) => Number.isInteger(v) && Math.abs(v) < 1e15 ? v + ".0" : String(v);
function emitter(ast, env, objs) {
  const scope = [/* @__PURE__ */ new Map()], names = ast.params, find = (n) => {
    for (let k = scope.length - 1; k >= 0; k--) if (scope[k].has(n)) return scope[k].get(n);
  };
  let uid = 0;
  const num = (e) => {
    const [c, t] = ex(e);
    return t === "b" ? `jbool(${c})` : c;
  }, bool = (e) => {
    const [c, t] = ex(e);
    return t === "b" ? c : `(${c} != 0.0)`;
  };
  const path = (e) => {
    if (e[0] === "mem" && e[1][0] === "id") {
      const k = names.indexOf(e[1][1]);
      if (k >= 0 && objs[k] && !find(e[1][1])) return [objs[k], e[2]];
    }
    if (e[0] === "mem" && e[1][0] === "mem" && e[1][1][0] === "id") {
      const k = names.indexOf(e[1][1][1]);
      if (k >= 0 && objs[k]) return [objs[k], e[1][2] + "." + e[2]];
    }
    return null;
  };
  const call = (n, a) => {
    const A = a.map(num), miss = () => {
      throw new Error(`Math.${n} is not supported`);
    };
    if (n === "random") return env.random || miss();
    if (ONE[n]) return `${n}(${A[0]})`;
    if (n === "round") return `floor(${A[0]} + 0.5)`;
    if (n === "pow") return a[1][0] === "num" && a[1][1] === 2 ? `jsq(${A[0]})` : `jpow(${A})`;
    if (n === "atan2") return `atan2(${A})`;
    if (n === "min" || n === "max") return A.reduce((x, y) => `${n}(${x}, ${y})`);
    if (n === "hypot") return A.length > 3 ? miss() : `length(vec${Math.max(A.length, 2)}f(${A.length < 2 ? A[0] + ", 0.0" : A}))`;
    if (n === "cbrt") return `(sign(${A[0]}) * pow(abs(${A[0]}), 0.33333333))`;
    if (n === "log10") return `(log(${A[0]}) * 0.43429448)`;
    if (n === "fround") return A[0];
    if (n === "lerp" || n === "mix") return `mix(${A})`;
    if (n === "clamp") return `clamp(${A[0]}, ${A[1] || "0.0"}, ${A[2] || "1.0"})`;
    if (n === "smoothstep") return `smoothstep(${A})`;
    if (n === "noise") return `noise(vec3f(${A[0]}, ${A[1] || "0.0"}, ${A[2] || "0.0"}))`;
    if (n === "fract") return `fract(${A[0]})`;
    if (n === "mod") return `(${A[0]} - ${A[1]} * floor(${A[0]} / ${A[1]}))`;
    if (n === "hash") return `jhash(${A[0]})`;
    return miss();
  };
  const ex = (e) => {
    switch (e[0]) {
      case "num":
        return [lit(e[1]), "f"];
      case "bool":
        return [e[1], "b"];
      case "id": {
        const v = find(e[1]);
        if (v) return [v, "f"];
        const k = names.indexOf(e[1]);
        if (k >= 0 && typeof objs[k] === "string") return [objs[k], "f"];
        if (k >= 0) throw new Error(`use a property of "${e[1]}", like ${e[1]}.x`);
        throw new Error(`"${e[1]}" lives outside the function`);
      }
      case "mem": {
        if (e[1][0] === "id" && e[1][1] === "Math" && e[2] in CONST) return [lit(CONST[e[2]]), "f"];
        const p = path(e);
        if (!p) throw new Error(`"${e[1][1]}.${e[2]}" lives outside the function`);
        return [p[0].get(p[1]), "f"];
      }
      case "call": {
        const f = e[1];
        if (f[0] === "mem" && f[1][0] === "id" && !names.includes(f[1][1])) return [call(f[2], e[2]), "f"];
        if (f[0] === "id" && /^(lerp|mix|clamp|smoothstep|noise|fract|mod|hash)$/.test(f[1])) return [call(f[1], e[2]), "f"];
        throw new Error(`the function "${f[1]?.[1] || f[1]}" lives outside`);
      }
      case "un":
        return e[1] === "!" ? [`!${bool(e[2])}`, "b"] : e[1] === "-" ? [`(-${num(e[2])})`, "f"] : e[1] === "~" ? [`(-${num(e[2])} - 1.0)`, "f"] : [num(e[2]), "f"];
      case "bin": {
        const op = e[1];
        if (op === "&&" || op === "||") {
          const [a2, x] = ex(e[2]), [b2, y] = ex(e[3]);
          if (x === "f" && y === "f") return [op === "||" ? `select(${a2}, ${b2}, ${a2} == 0.0)` : `select(${b2}, ${a2}, ${a2} == 0.0)`, "f"];
          return [`(${bool(e[2])} ${op} ${bool(e[3])})`, "b"];
        }
        const a = num(e[2]), b = num(e[3]);
        if (op === "%") return [`jmod(${a}, ${b})`, "f"];
        if (op === "**") return [e[3][0] === "num" && e[3][1] === 2 ? `jsq(${a})` : `jpow(${a}, ${b})`, "f"];
        if (op === "|" && e[3][0] === "num" && e[3][1] === 0) return [`trunc(${a})`, "f"];
        if (/^[&|^]$|^<<$|^>>/.test(op)) return /</.test(op) || />/.test(op) ? [`f32(i32(${a}) ${op === ">>>" ? ">>" : op} u32(${b}))`, "f"] : [`f32(i32(${a}) ${op} i32(${b}))`, "f"];
        if (/^[<>=!]/.test(op)) return [`(${a} ${op.length === 3 ? op.slice(0, 2) : op} ${b})`, "b"];
        return [`(${a} ${op} ${b})`, "f"];
      }
      case "if":
        return [`select(${num(e[3])}, ${num(e[2])}, ${bool(e[1])})`, "f"];
      case "set":
        throw new Error("put each assignment on its own line");
      default:
        throw new Error("that kind of code only works in normal JavaScript");
    }
  };
  const act = (e) => {
    if (e[0] === "seq") return act(e[1]) + " " + act(e[2]);
    if (e[0] === "if") return `if (${bool(e[1])}) { ${act(e[2])} } else { ${act(e[3])} }`;
    if (e[0] === "bin" && e[1] === "&&") return `if (${bool(e[2])}) { ${act(e[3])} }`;
    if (e[0] !== "set") {
      if (e[0] === "call") throw new Error("it calls something outside the function");
      return "";
    }
    const [, op, target, value] = e;
    let pre2 = "", v = value;
    if (v[0] === "set") {
      pre2 = act(v) + " ";
      v = v[2];
    }
    let slot, cur;
    if (target[0] === "id") {
      slot = cur = find(target[1]);
      if (!slot) throw new Error(`"${target[1]}" lives outside the function`);
    } else {
      const p = path(target);
      if (!p) throw new Error("it changes something outside the function");
      if (op !== "=") cur = p[0].get(p[1]);
      slot = p[0].set(p[1]);
    }
    const x = num(v), o = op.slice(0, -1);
    return `${pre2}${slot} = ${op === "=" ? x : o === "%" ? `jmod(${cur}, ${x})` : o === "**" ? `jpow(${cur}, ${x})` : `${cur} ${o} ${x}`};`;
  };
  const st = (s) => {
    switch (s[0]) {
      case "block": {
        scope.push(/* @__PURE__ */ new Map());
        const c = s[1].map(st).join("\n");
        scope.pop();
        return `{
${c}
}`;
      }
      case "let":
        return s[1].map(([n, v]) => {
          const c = num(v), id = `v${uid++}_${n.replace(/\W/g, "")}`;
          scope[scope.length - 1].set(n, id);
          return `var ${id}: f32 = ${c};`;
        }).join(" ");
      case "when":
        return `if (${bool(s[1])}) { ${st(s[2])} }${s[3] ? ` else { ${st(s[3])} }` : ""}`;
      case "for": {
        scope.push(/* @__PURE__ */ new Map());
        const a = s[1] ? st(s[1]) : "", g = `g${uid++}`, c = s[2] ? bool(s[2]) : "true", u = s[3] ? act(s[3]) : "", b = st(s[4]);
        scope.pop();
        if (/\bcontinue\b/.test(b) && u) throw new Error('"continue" is not supported');
        return `{ ${a} for (var ${g}: i32 = 0; ${g} < 4096; ${g} += 1) { if (!(${c})) { break; } ${b} ${u} } }`;
      }
      case "return":
        return env.ret;
      case "break":
        return "break;";
      case "continue":
        return "continue;";
      default:
        return act(s[1]);
    }
  };
  return st(ast.body);
}
var WORLD3 = { x: "x", y: "y", z: "z", scale: "scale" };
var FLAT2 = { x: "x", y: "y", angle: "angle", scale: "scale" };
var TURN = ["turnX", "turnY", "turnZ"];
var TINT = { r: 0, g: 1, b: 2, alpha: 3 };
function compileUpdate(fn, names, flat) {
  const ast = parse(fn), F = flat ? FLAT2 : WORLD3, used = /* @__PURE__ */ new Set(), wrote = /* @__PURE__ */ new Set(), state = [...names], extra = /* @__PURE__ */ new Set();
  let tint2 = false;
  const values = [];
  const o = {
    get(p) {
      if (p in F) return "o_" + p;
      if (p.startsWith("home.")) {
        const k = p.slice(5);
        if (!(k in F)) throw new Error(`"home" has ${Object.keys(F).join(", ")}`);
        return "h_" + k;
      }
      if (p === "i") return "o_i";
      if (p === "n") return "f32(P.b.x)";
      if (p in TINT) {
        tint2 = true;
        return `o_c[${TINT[p]}]`;
      }
      if (!flat && TURN.includes(p)) {
        used.add(p);
        if (!wrote.has(p) && !state.includes(p)) {
          state.push(p);
          extra.add(p);
        }
        return "o_" + p;
      }
      if (!state.includes(p)) {
        state.push(p);
        extra.add(p);
      }
      return "s_" + p;
    },
    set(p) {
      if (p === "i" || p === "n" || p.startsWith("home")) throw new Error(`"${p}" can't be changed`);
      if (p in F) {
        wrote.add(p);
        return "o_" + p;
      }
      if (p in TINT) {
        tint2 = true;
        return `o_c[${TINT[p]}]`;
      }
      if (!flat && TURN.includes(p)) {
        used.add(p);
        wrote.add(p);
        return "o_" + p;
      }
      if (!state.includes(p)) {
        state.push(p);
        extra.add(p);
      }
      return "s_" + p;
    }
  };
  const v = { get(p) {
    let i = values.indexOf(p);
    if (i < 0) i = values.push(p) - 1;
    if (i > 23) throw new Error("at most 24 values");
    return `P.v[${i >> 2}][${i & 3}]`;
  }, set() {
    throw new Error("values can only be changed from outside");
  } };
  const body = emitter(ast, { random: "rnd()", ret: "return;" }, [o, "P.a.x", "P.a.y", v]), n = state.length, turns = TURN.filter((k) => used.has(k)), sv = (k) => TURN.includes(k) ? "o_" + k : "s_" + k;
  const priv = [...Object.keys(F).flatMap((k) => ["o_" + k, "h_" + k]), "o_i", ...TURN.map((k) => "o_" + k), ...state.filter((k) => !TURN.includes(k)).map((k) => "s_" + k)].map((k) => `var<private> ${k}: f32;`).join(" ");
  const S = flat ? 1 : 2, wgsl = `struct Par { a: vec4f, b: vec4u, v: array<vec4f, 6> };
@group(0) @binding(0) var<uniform> P: Par;
@group(0) @binding(1) var<storage, read_write> xf: array<vec4f>;
@group(0) @binding(2) var<storage, read> home: array<vec4f>;
@group(0) @binding(3) var<storage, read_write> st: array<f32>;
${tint2 ? "@group(0) @binding(4) var<storage, read_write> it: array<u32>;" : ""}
${priv} var<private> o_c: vec4f; var<private> seed: u32;
fn rnd() -> f32 { seed = seed * 747796405u + 2891336453u; let w = ((seed >> ((seed >> 28u) + 4u)) ^ seed) * 277803737u; return f32((w >> 22u) ^ w) / 4294967296.0; }
${BASE}${HELP}
fn body() { ${body} }
@compute @workgroup_size(64) fn cs(@builtin(global_invocation_id) g: vec3u) {
  let i = g.x; if (i >= P.b.x) { return; } let e = (P.b.y + i) * ${S}u; o_i = f32(i); seed = (i * 1664525u + u32(P.a.z) * 1013904223u) ^ 2654435769u; let a = xf[e]; let h = home[i * ${S}u];
  ${Object.keys(F).map((k, j) => `o_${k} = a[${j}]; h_${k} = h[${j}];`).join(" ")} ${state.map((k, j) => `${sv(k)} = st[i * ${n}u + ${j}u];`).join(" ")}
  ${tint2 ? `let ti = ${flat ? "i * 8u + 4u" : "(u32(P.a.w) + i) * 8u + 6u"}; o_c = unpack4x8unorm(it[ti]);` : ""}
  body();
  xf[e] = vec4f(${Object.keys(F).map((k) => "o_" + k).join(", ")});
  ${turns.length ? turns.length === 1 && turns[0] === "turnY" ? "let hy = o_turnY * 0.5; xf[e + 1u] = vec4f(0.0, sin(hy), 0.0, cos(hy));" : "let sx = sin(o_turnX * 0.5); let cx = cos(o_turnX * 0.5); let sy = sin(o_turnY * 0.5); let cy = cos(o_turnY * 0.5); let sz = sin(o_turnZ * 0.5); let cz = cos(o_turnZ * 0.5); xf[e + 1u] = vec4f(sx * cy * cz + cx * sy * sz, cx * sy * cz - sx * cy * sz, cx * cy * sz - sx * sy * cz, cx * cy * cz + sx * sy * sz);" : ""}
  ${state.map((k, j) => `st[i * ${n}u + ${j}u] = ${sv(k)};`).join(" ")} ${tint2 ? "it[ti] = pack4x8unorm(o_c);" : ""}
}`;
  return { wgsl, state, tint: tint2, values };
}
var Motion = class _Motion {
  // a running update function
  constructor(W, fn, { base: base2, n, list, itemBase, names, init, values, on }) {
    Object.assign(this, { W, fn, base: base2, n, list, itemBase, on: true, fresh: true, rev: _Motion.id = (_Motion.id || 0) + 1, frame: 0, given: values || {} });
    this.values = new Float32Array(24);
    this.vals = [];
    let c = null, why = "";
    try {
      c = compileUpdate(fn, names, !!list);
    } catch (e) {
      why = e.message;
    }
    const st = c ? c.state : names;
    this.names = st;
    this.stride = st.length;
    this.state = new Float32Array(Math.max(1, st.length * n));
    st.forEach((k, j) => {
      const a = init[k];
      if (a) for (let i = 0; i < n; i++) this.state[i * st.length + j] = a[i];
    });
    if (c && on !== "cpu") {
      this.wgsl = c.wgsl;
      this.tint = c.tint;
      this.vals = c.values;
    } else if (why && on !== "cpu") {
      this.why = why;
      console.info(`Tachyon: this update function runs as normal JavaScript because ${why}. It works, but the graphics chip would be faster.`);
    }
    this.sync();
    this.home = (list ? list.xf : W.xf).slice(base2 * (list ? 4 : 8), (base2 + n) * (list ? 4 : 8));
  }
  sync() {
    this.vals.forEach((k, i) => {
      this.values[i] = +this.given[k] || 0;
    });
  }
  run(W) {
    const { list, n, stride, state, home } = this, F = list ? list.xf : W.xf, S = list ? 4 : 8, b = this.base * S;
    let k = 0, i = 0, turned = 0;
    const T2 = this.turn ||= new Float32Array(n * 3), me = this;
    if (!this.ptr || this.ptrF !== F) {
      this.ptrF = F;
      const o = this.ptr = {}, def = (name, get, set) => Object.defineProperty(o, name, { get, set, enumerable: true });
      (list ? ["x", "y", "angle", "scale"] : ["x", "y", "z", "scale"]).forEach((p, j) => def(p, () => F[b + me._i * S + j], (v) => {
        F[b + me._i * S + j] = v;
      }));
      const h = {};
      (list ? ["x", "y", "angle", "scale"] : ["x", "y", "z", "scale"]).forEach((p, j) => Object.defineProperty(h, p, { get: () => home[me._i * S + j] }));
      o.home = h;
      def("i", () => me._i);
      def("n", () => n);
      if (!list) TURN.forEach((p, j) => def(p, () => T2[me._i * 3 + j], (v) => {
        T2[me._i * 3 + j] = v;
        me._t |= 1 << j;
      }));
      this.names.forEach((p, j) => {
        if (!(p in o)) def(p, () => state[me._i * stride + j], (v) => {
          state[me._i * stride + j] = v;
        });
      });
      const col = list ? list.fixed : W.it, at = list ? (q) => q * 8 + 4 : (q) => (me.itemBase + q) * 8 + 6;
      Object.entries(TINT).forEach(([p, j]) => def(p, () => (col[at(me._i)] >>> j * 8 & 255) / 255, (v) => {
        const a = at(me._i);
        col[a] = (col[a] & ~(255 << j * 8) | Math.max(0, Math.min(255, v * 255 + 0.5 | 0)) << j * 8) >>> 0;
        me._c = true;
      }));
    }
    this._c = false;
    for (i = 0; i < n; i++) {
      this._i = i;
      this._t = 0;
      this.fn(this.ptr, W.time, W.dt, this.given);
      if (this._t) {
        k = b + i * 8 + 4;
        if (this._t === 2 && !T2[i * 3] && !T2[i * 3 + 2]) {
          F[k] = F[k + 2] = 0;
          F[k + 1] = T2[i * 3 + 1];
          F[k + 3] = 2;
        } else {
          const q = quat.euler(T2[i * 3], T2[i * 3 + 1], T2[i * 3 + 2]);
          F[k] = q[0];
          F[k + 1] = q[1];
          F[k + 2] = q[2];
          F[k + 3] = q[3];
        }
      }
    }
    if (list) {
      list.dirty = true;
      if (this._c) list.fixedDirty = true;
    } else {
      W.touchRange(this.base, this.base + n - 1);
      if (this._c) {
        W.touchItem(this.itemBase);
        W.touchItem(this.itemBase + n - 1);
      }
    }
  }
};
var SURF = { r: "s.c.r", g: "s.c.g", b: "s.c.b", a: "s.a", rough: "s.rough", metal: "s.metal", glowR: "s.glow.r", glowG: "s.glow.g", glowB: "s.glow.b", ao: "s.ao", nx: "s.n.x", ny: "s.n.y", nz: "s.n.z" };
var READ = { x: "p.x", y: "p.y", z: "p.z", u: "uv.x", v: "uv.y", i: "f32(id)" };
function compileSurface(fn) {
  const ast = parse(fn);
  let glow = false;
  const s = { get(k) {
    if (k in SURF) return SURF[k];
    if (k in READ) return READ[k];
    throw new Error(`a surface has ${Object.keys({ ...SURF, ...READ, glow: 1 }).join(", ")}, not "${k}"`);
  }, set(k) {
    if (k === "glow") {
      glow = true;
      return "gl_";
    }
    if (k in SURF) return SURF[k];
    throw new Error(`"${k}" can't be changed in a surface`);
  } };
  const body = emitter(ast, { ret: "return s;" }, [s, "F.cam.w"]);
  return `fn userSurface(s0: Surf, p: vec3f, uv: vec2f, id: u32) -> Surf { var s: Surf = s0; var gl_: f32 = -1.0;
${body}
 if (gl_ >= 0.0) { s.glow = s.c * gl_; } s.n = normalize(s.n); return s; }`.replace(/gl_/g, "gw").replace(/ if \(gw >= 0\.0\) \{ s\.glow = s\.c \* gw; \}/, glow ? " if (gw >= 0.0) { s.glow = s.c * gw; }" : "");
}
function compileShape(fn) {
  const ast = parse(fn), P = { x: "p.x", y: "p.y", z: "p.z" }, R = { nx: "n.x", ny: "n.y", nz: "n.z", u: "uv.x", v: "uv.y", i: "f32(id)" }, o = { get(k) {
    if (k in P) return P[k];
    if (k in R) return R[k];
    throw new Error(`a shape has ${Object.keys({ ...P, ...R }).join(", ")}, not "${k}"`);
  }, set(k) {
    if (k in P) return P[k];
    throw new Error(`"${k}" can't be changed in a shape`);
  } };
  return `fn userShape(p0: vec3f, n: vec3f, uv: vec2f, id: u32) -> vec3f { var p: vec3f = p0;
${emitter(ast, { ret: "return p;" }, [o, "F.cam.w"])}
 return p; }`;
}

// src/world.js
var SKIN = 1;
var TEX = 2;
var MASK = 4;
var BLEND = 8;
var DOUBLE = 16;
var UNLIT = 32;
var grow = (a, n) => {
  const b = new a.constructor(n);
  b.set(a);
  return b;
};
var CELLS = 16 * 9 * 24;
var World = class {
  constructor(set = {}) {
    this.set = { shadows: true, shadowSize: 2048, cascades: 3, shadowDistance: 80, shadowDepth: 120, msaa: 4, post: true, ao: true, sky: true, lodBias: 1, ...set };
    const n = this.cap = Math.max(64, set.capacity || 1024);
    this.xf = new Float32Array(n * 8);
    this.blocks = new Uint8Array((n >> 6) + 1);
    this.moved = true;
    this.ents = 0;
    this.freeEnts = [];
    this.icap = n;
    this.it = new Uint32Array(n * 8);
    this.itF = new Float32Array(this.it.buffer);
    this.items = 0;
    this.freeItems = [];
    this.itLo = Infinity;
    this.itHi = -1;
    this.itemMesh = [];
    this.itemMat = [];
    this.meshes = [];
    this.newMeshes = [];
    this.pools = [{ v: 0, i: 0 }, { v: 0, i: 0 }];
    this.textures = [];
    this.newTextures = [];
    this.texsets = [];
    this.texsetMap = /* @__PURE__ */ new Map();
    this.mats = [];
    this.matData = new Float32Array(20 * 64);
    this.matLo = Infinity;
    this.matHi = -1;
    this.hooks = [null];
    this.batches = [];
    this.batchMap = /* @__PURE__ */ new Map();
    this.order = [];
    this.layoutDirty = true;
    this.layoutId = 0;
    this.visSize = 0;
    this.draws = 0;
    this.blendItems = /* @__PURE__ */ new Set();
    this.blendIds = new Uint32Array(256);
    this.blendRuns = [];
    this.clips = new Float32Array(0);
    this.clipLen = 0;
    this.clipSent = 0;
    this.anims = [];
    this.animDirty = false;
    this.joints = 0;
    this.freeJoints = [];
    this.poses = /* @__PURE__ */ new Map();
    this.lights = [];
    this.lightData = new Float32Array(16 * 16);
    this.cells = new Uint32Array(CELLS * 4);
    this.lightCount = 0;
    this.clustered = false;
    this.parts = new Uint32Array(16 * 1024);
    this.partsF = new Float32Array(this.parts.buffer);
    this.partHead = 0;
    this.partMax = 0;
    this.partLo = Infinity;
    this.partHi = -1;
    this.partEnd = -1;
    this.lines = new Uint32Array(8 * 256);
    this.linesF = new Float32Array(this.lines.buffer);
    this.lineCount = 0;
    this.linesOnTop = false;
    this.lists = [];
    this.fns = [];
    this.atlas = { size: 2048, layers: 0, uploads: [], version: 0, sheets: [] };
    this.camera = { eye: [0, 4, 9], target: [0, 0, 0], fov: 55, near: 0.1, far: 1e3, ortho: 0, roll: 0 };
    this.sunDir = norm([0.45, 0.8, 0.35]);
    this.sunCol = [3, 2.85, 2.6];
    this.sunShadow = true;
    this.sunSize = 0.9996;
    this.fog = { color: [0.7, 0.75, 0.8], density: 0, height: 0, base: 0, start: 0, sun: 0.6 };
    this.env = { light: 1, background: 1, blur: 0 };
    this.look = { exposure: 1, tone: 0, contrast: 1.04, saturation: 1.1, warmth: 0, bloom: 0.06, threshold: 1, vignette: 0.25, grain: 0, ao: 0.9, aoRadius: 0.7, fringe: 0, sharpen: 0 };
    this.skyData = new Float32Array(32);
    this.skyDirty = true;
    this.skyImage = null;
    this.background = null;
    this.time = 0;
    this.frame = new Float32Array(FRAME_FLOATS);
    this.vp = this.frame.subarray(0, 16);
    this.views = [];
    this.viewCount = 1;
    this.white = this.addTexture({ data: new Uint8Array([255, 255, 255, 255]), width: 1, height: 1 });
    this.flat = this.addTexture({ data: new Uint8Array([128, 128, 255, 255]), width: 1, height: 1 }, { data: true });
  }
  // ---------- entities ----------
  entity(x = 0, y = 0, z = 0, scale = 1) {
    let e = this.freeEnts.pop();
    if (e === void 0) {
      e = this.ents++;
      if (e >= this.cap) this.reserve(this.cap * 2);
    }
    const k = e * 8, f = this.xf;
    f[k] = x;
    f[k + 1] = y;
    f[k + 2] = z;
    f[k + 3] = scale;
    f[k + 4] = f[k + 5] = f[k + 6] = 0;
    f[k + 7] = 1;
    this.touch(e);
    return e;
  }
  entities(n) {
    const a = this.ents;
    this.ents += n;
    if (this.ents > this.cap) this.reserve(Math.max(this.ents, this.cap * 2));
    const f = this.xf;
    for (let k = a * 8, z = this.ents * 8; k < z; k += 8) {
      f[k + 3] = 1;
      f[k + 7] = 1;
    }
    this.touchRange(a, this.ents - 1);
    return a;
  }
  reserve(n) {
    if (n <= this.cap) return;
    this.cap = n;
    this.xf = grow(this.xf, n * 8);
    this.blocks = new Uint8Array((n >> 6) + 1).fill(1);
    this.moved = true;
  }
  freeEntity(e) {
    this.freeEnts.push(e);
  }
  touch(e) {
    this.blocks[e >> 6] = 1;
    this.moved = true;
  }
  touchRange(a, b) {
    if (b >= a) {
      this.blocks.fill(1, a >> 6, (b >> 6) + 1);
      this.moved = true;
    }
  }
  // calls send(first, count) for each run of changed entities
  flushEntities(send) {
    if (!this.moved) return;
    const b = this.blocks, end = this.ents + 63 >> 6;
    let i = 0;
    while (i < end) {
      if (!b[i]) {
        i++;
        continue;
      }
      let j = i + 1, gap = 0, last = i;
      while (j < end && gap < 8) {
        if (b[j]) {
          last = j;
          gap = 0;
        } else gap++;
        j++;
      }
      send(i << 6, Math.min(last + 1 << 6, this.ents) - (i << 6));
      i = last + 1;
    }
    b.fill(0);
    this.moved = false;
  }
  // ---------- shapes ----------
  // geo: { p, n, uv, c, j, w, i, lods }. lods is a list of simpler versions, each { i } (same corners) or a full geo.
  addMesh(geo) {
    const all = [geo, ...(geo.lods || []).filter((l) => l.p)], P = [], N = [], U = [], C = [], base2 = [];
    let nv = 0;
    const skinned = !!geo.j;
    for (const g of all) {
      base2.push(nv);
      if (!g.n) g.n = normals(g.p, g.i);
      if (!g.i) g.i = Uint32Array.from({ length: g.p.length / 3 }, (_, k) => k);
      nv += g.p.length / 3;
    }
    const pos = new Float32Array(nv * 3), attr = new ArrayBuffer(nv * 16), aI = new Int16Array(attr), aF = new Float32Array(attr), aU = new Uint8Array(attr), skin = skinned ? new Uint8Array(nv * 8) : null;
    all.forEach((g, k) => {
      const b = base2[k], n = g.p.length / 3;
      pos.set(g.p, b * 3);
      for (let v = 0; v < n; v++) {
        let x = g.n[v * 3], y = g.n[v * 3 + 1], z = g.n[v * 3 + 2];
        const s = 1 / (Math.abs(x) + Math.abs(y) + Math.abs(z) || 1);
        x *= s;
        y *= s;
        z *= s;
        if (z < 0) {
          const a = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1), c = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1);
          x = a;
          y = c;
        }
        const o = (b + v) * 8, q = (b + v) * 4, r2 = (b + v) * 16;
        aI[o] = Math.round(clamp(x, -1, 1) * 32767);
        aI[o + 1] = Math.round(clamp(y, -1, 1) * 32767);
        aF[q + 1] = g.uv ? g.uv[v * 2] : 0;
        aF[q + 2] = g.uv ? g.uv[v * 2 + 1] : 0;
        if (g.c) {
          const m2 = g.c.length / n;
          for (let e = 0; e < 4; e++) aU[r2 + 12 + e] = e < m2 ? clamp(g.c[v * m2 + e]) * 255 + 0.5 : 255;
        } else aU[r2 + 12] = aU[r2 + 13] = aU[r2 + 14] = aU[r2 + 15] = 255;
      }
      if (skinned) for (let v = 0; v < n; v++) {
        let sum = 0;
        for (let e = 0; e < 4; e++) {
          skin[(b + v) * 8 + e] = g.j[v * 4 + e];
          const w = e < 3 ? Math.round(g.w[v * 4 + e] * 255) : 255 - sum;
          skin[(b + v) * 8 + 4 + e] = clamp(w, 0, 255);
          sum += w;
        }
      }
    });
    const lists = [Uint32Array.from(geo.i)];
    let m = 1;
    for (const l of geo.lods || []) lists.push(l.p ? Uint32Array.from(l.i, (x) => x + base2[m]) : Uint32Array.from(l.i)), l.p && m++;
    const ni = lists.reduce((a, l) => a + l.length, 0), idx = new Uint32Array(ni), lods2 = [];
    let at = 0;
    for (const l of lists.slice(0, 4)) {
      idx.set(l, at);
      lods2.push({ first: at, count: l.length });
      at += l.length;
    }
    let lo = [1e30, 1e30, 1e30], hi = [-1e30, -1e30, -1e30];
    for (let k = 0; k < geo.p.length; k++) {
      const a = k % 3, v = geo.p[k];
      if (v < lo[a]) lo[a] = v;
      if (v > hi[a]) hi[a] = v;
    }
    if (!geo.p.length) lo = hi = [0, 0, 0];
    const center = geo.center || [0, 1, 2].map((a) => (lo[a] + hi[a]) / 2);
    let r = 0;
    for (let k = 0; k < geo.p.length; k += 3) r = Math.max(r, (geo.p[k] - center[0]) ** 2 + (geo.p[k + 1] - center[1]) ** 2 + (geo.p[k + 2] - center[2]) ** 2);
    const pool = skinned ? 1 : 0, P0 = this.pools[pool], mesh = { id: this.meshes.length, pool, base: P0.v, first: P0.i, nv, ni, lods: lods2, lodAt: geo.lodAt || [0.28, 0.1, 0.035], center, radius: geo.radius || Math.sqrt(r), lo, hi, p: pos, i: idx, attr, skin, name: geo.name };
    P0.v += nv;
    P0.i += ni;
    this.meshes.push(mesh);
    this.newMeshes.push(mesh);
    return mesh;
  }
  // Replace the corners of a mesh in place (same count), for terrain and other shapes that change.
  updateMesh(mesh, p, n) {
    mesh.p.set(p.subarray ? p.subarray(0, mesh.p.length) : p);
    const nn = n || normals(mesh.p, mesh.i.subarray(mesh.lods[0].first, mesh.lods[0].first + mesh.lods[0].count)), a = new Int16Array(mesh.attr);
    for (let v = 0; v < mesh.nv; v++) {
      let x = nn[v * 3], y = nn[v * 3 + 1], z = nn[v * 3 + 2];
      const s = 1 / (Math.abs(x) + Math.abs(y) + Math.abs(z) || 1);
      x *= s;
      y *= s;
      z *= s;
      if (z < 0) {
        const q = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1);
        y = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1);
        x = q;
      }
      a[v * 8] = x * 32767;
      a[v * 8 + 1] = y * 32767;
    }
    if (!this.newMeshes.includes(mesh)) this.newMeshes.push(mesh);
  }
  // ---------- pictures and materials ----------
  addTexture(source, o = {}) {
    const t = { id: this.textures.length, source, srgb: !o.data, wrap: o.wrap || "repeat", pixel: !!o.pixel, mips: o.mips !== false && !o.pixel, w: source.width || 1, h: source.height || 1, version: 0 };
    this.textures.push(t);
    this.newTextures.push(t);
    return t;
  }
  setTexture(t, source) {
    t.source = source;
    t.w = source.width;
    t.h = source.height;
    t.version++;
    if (!this.newTextures.includes(t)) this.newTextures.push(t);
    this.layoutDirty = true;
  }
  texset(list) {
    const key = list.map((t) => t.id).join();
    let s = this.texsetMap.get(key);
    if (!s) {
      s = { id: this.texsets.length, list };
      this.texsets.push(s);
      this.texsetMap.set(key, s);
    }
    return s;
  }
  addMaterial(props2 = {}) {
    const m = new Material(this, this.mats.length);
    this.mats.push(m);
    if (this.matData.length < this.mats.length * 20) this.matData = grow(this.matData, this.matData.length * 2), this.matLo = 0, this.matHi = this.mats.length - 1;
    m.set(props2);
    return m;
  }
  writeMaterial(m) {
    const k = m.id * 20, d = this.matData, c = linear(m.color), g = linear(m.glow || [0, 0, 0]), p = m.glow ? m.glowPower : 0;
    d.set([c[0], c[1], c[2], c[3] * m.alpha, m.rough, m.metal, m.normalMap ? m.bump : 0, m.cut, g[0] * p, g[1] * p, g[2] * p, m.ao, m.tile[0], m.tile[1], m.offset[0], m.offset[1], 0, m.coat, m.coatRough, m.toon], k);
    if (m.id < this.matLo) this.matLo = m.id;
    if (m.id > this.matHi) this.matHi = m.id;
  }
  // Custom surface(s, t) and shape(p, t) functions, written in JavaScript. Returns a number that becomes part of the pipeline key.
  hook(surface, shape) {
    const old = this.hooks.findIndex((h) => h && h.s === surface && h.h === shape);
    if (old > 0) return old;
    const make = (f, c, what) => {
      if (!f) return null;
      try {
        return c(f);
      } catch (e) {
        console.error(`Tachyon: this ${what} function can't run on the graphics chip because ${e.message}.`);
        return null;
      }
    };
    const a = make(surface, compileSurface, "surface"), b = make(shape, compileShape, "shape");
    if (!a && !b) return 0;
    this.hooks.push({ s: surface, h: shape, surface: a && { wgsl: (b ? "" : HELP) + a, glsl: HELP + a }, shape: b && { wgsl: HELP + b, glsl: HELP + b } });
    return this.hooks.length - 1;
  }
  // ---------- things to draw ----------
  batch(mesh, mat) {
    const flags = (mesh.pool ? SKIN : 0) | mat.flags, key = mesh.id + ":" + mat.texset.id + ":" + flags;
    let b = this.batchMap.get(key);
    if (!b) {
      b = { id: this.batches.length, mesh, texset: mat.texset, flags, n: 0, cap: 0, first: 0, draw: 0, blend: !!(flags & BLEND) };
      this.batches.push(b);
      this.batchMap.set(key, b);
      this.layoutDirty = true;
    }
    return b;
  }
  need(b, n) {
    b.n += n;
    if (b.n > b.cap) {
      b.cap = Math.max(16, b.n, Math.ceil(b.cap * 1.6));
      this.layoutDirty = true;
    }
  }
  item(ent, mesh, mat, size, tint2 = 4294967295, joints = 0, flags = 3) {
    let i = this.freeItems.pop();
    if (i === void 0) {
      i = this.items++;
      if (i >= this.icap) this.reserveItems(this.icap * 2);
    }
    const b = this.batch(mesh, mat), k = i * 8;
    this.need(b, 1);
    this.itF[k] = size[0];
    this.itF[k + 1] = size[1];
    this.itF[k + 2] = size[2];
    const t = this.it;
    t[k + 3] = ent;
    t[k + 4] = b.id | flags << 16;
    t[k + 5] = mat.id;
    t[k + 6] = tint2;
    t[k + 7] = joints;
    this.itemMesh[i] = mesh;
    this.itemMat[i] = mat;
    if (b.blend) this.blendItems.add(i);
    this.touchItem(i);
    return i;
  }
  itemsFor(first, n, mesh, mat, tint2 = 4294967295, flags = 3) {
    const a = this.items;
    this.items += n;
    if (this.items > this.icap) this.reserveItems(Math.max(this.items, this.icap * 2));
    const list = Array.isArray(mesh) || Array.isArray(mat), M = [].concat(mesh), T2 = [].concat(mat), B = M.flatMap((m) => T2.map((t) => this.batch(m, t))), cnt = new Uint32Array(B.length);
    for (let i = 0; i < n; i++) {
      const mi = i % M.length, ti = i % T2.length, b = B[mi * T2.length + ti], k = (a + i) * 8, t = this.it;
      cnt[mi * T2.length + ti]++;
      this.itF[k] = this.itF[k + 1] = this.itF[k + 2] = 1;
      t[k + 3] = first + i;
      t[k + 4] = b.id | flags << 16;
      t[k + 5] = T2[ti].id;
      t[k + 6] = tint2;
      t[k + 7] = 0;
      this.itemMesh[a + i] = M[mi];
      this.itemMat[a + i] = T2[ti];
      if (b.blend) this.blendItems.add(a + i);
    }
    B.forEach((b, i) => cnt[i] && this.need(b, cnt[i]));
    this.itLo = Math.min(this.itLo, a);
    this.itHi = Math.max(this.itHi, a + n - 1);
    return a;
  }
  reserveItems(n) {
    if (n <= this.icap) return;
    this.icap = n;
    this.it = grow(this.it, n * 8);
    this.itF = new Float32Array(this.it.buffer);
    this.itLo = 0;
    this.itHi = this.items - 1;
  }
  touchItem(i) {
    if (i < this.itLo) this.itLo = i;
    if (i > this.itHi) this.itHi = i;
  }
  itemFlags(i, set, clear) {
    const k = i * 8 + 4;
    this.it[k] = (this.it[k] & ~(clear << 16) | set << 16) >>> 0;
    this.touchItem(i);
  }
  itemMaterial(i, mat) {
    const k = i * 8, old = this.batches[this.it[k + 4] & 65535], f = this.it[k + 4] >>> 16, b = this.batch(this.itemMesh[i], mat);
    if (b !== old) {
      old.n--;
      this.need(b, 1);
      this.it[k + 4] = (b.id | f << 16) >>> 0;
      if (b.blend) this.blendItems.add(i);
      else this.blendItems.delete(i);
    }
    this.it[k + 5] = mat.id;
    this.itemMat[i] = mat;
    this.touchItem(i);
  }
  removeItem(i) {
    const k = i * 8 + 4;
    this.batches[this.it[k] & 65535].n--;
    this.it[k] = 0;
    this.blendItems.delete(i);
    this.itemMesh[i] = this.itemMat[i] = null;
    this.freeItems.push(i);
    this.touchItem(i);
  }
  rebatch(mat) {
    for (let i = 0; i < this.items; i++) if (this.itemMat[i] === mat) this.itemMaterial(i, mat);
  }
  layout() {
    for (const b of this.batches) if (!b.n) b.cap = 0;
    this.order = this.batches.filter((b) => b.cap).sort((a, b) => (a.flags & MASK) - (b.flags & MASK) || a.flags - b.flags || a.texset.id - b.texset.id || a.mesh.id - b.mesh.id);
    let first = 0, draw = 0;
    for (const b of this.order) {
      b.first = first;
      b.draw = draw;
      first += b.cap * b.mesh.lods.length;
      draw += b.mesh.lods.length;
    }
    this.visSize = first;
    this.draws = draw;
    this.layoutId++;
    this.layoutDirty = false;
  }
  // See-through things are drawn far to near. Returns runs of neighbours that share a batch.
  sortBlend() {
    const S = this.blendItems, runs = this.blendRuns;
    runs.length = 0;
    if (!S.size) return runs;
    const list = this._bl ||= [], f = this.xf, t = this.it, F = this.frame, a = AT.fwd, c = AT.cam;
    let n = 0;
    for (const i of S) {
      const k = i * 8;
      if (!(t[k + 4] & 65536)) continue;
      const e = t[k + 3] * 8, m = this.itemMesh[i], d = (f[e] + m.center[0] * f[e + 3] - F[c]) * F[a] + (f[e + 1] + m.center[1] * f[e + 3] - F[c + 1]) * F[a + 1] + (f[e + 2] + m.center[2] * f[e + 3] - F[c + 2]) * F[a + 2];
      const o = list[n] ||= { i: 0, d: 0 };
      o.i = i;
      o.d = d + (this.itemMat[i].order || 0) * -1e4;
      n++;
    }
    list.length = n;
    list.sort((x, y) => y.d - x.d);
    if (this.blendIds.length < n) this.blendIds = new Uint32Array(n * 2);
    let run = null;
    for (let q = 0; q < n; q++) {
      const i = list[q].i, b = this.batches[t[i * 8 + 4] & 65535];
      this.blendIds[q] = i;
      if (run && run.b === b) run.n++;
      else runs.push(run = { b, first: q, n: 1 });
    }
    return runs;
  }
  // ---------- animation ----------
  addClip(data) {
    const a = this.clipLen;
    if (a + data.length > this.clips.length) this.clips = grow(this.clips, Math.max(a + data.length, this.clips.length * 2)), this.clipSent = 0;
    this.clips.set(data, a);
    this.clipLen += data.length;
    return a / 4;
  }
  addJoints(n) {
    const i = this.freeJoints.findIndex((f) => f.n === n);
    if (i >= 0) return this.freeJoints.splice(i, 1)[0].at;
    const a = this.joints;
    this.joints += n;
    return a;
  }
  // ---------- particles and lines ----------
  particle(px, py, pz, vx, vy, vz, life, s0, s1, gravity, drag, c0, c1, extra, kind) {
    const cap = this.parts.length / 16;
    if (this.partHead >= cap) {
      if (cap < 65536 && this.partsF[3] + this.partsF[7] > this.time) {
        this.parts = grow(this.parts, this.parts.length * 2);
        this.partsF = new Float32Array(this.parts.buffer);
        this.partLo = 0;
        this.partHi = cap;
      } else this.partHead = 0;
    }
    const i = this.partHead++, k = i * 16, f = this.partsF, u = this.parts;
    f[k] = px;
    f[k + 1] = py;
    f[k + 2] = pz;
    f[k + 3] = this.time;
    f[k + 4] = vx;
    f[k + 5] = vy;
    f[k + 6] = vz;
    f[k + 7] = life;
    f[k + 8] = s0;
    f[k + 9] = s1;
    f[k + 10] = gravity;
    f[k + 11] = drag;
    u[k + 12] = c0;
    u[k + 13] = c1;
    u[k + 14] = extra;
    u[k + 15] = kind;
    if (i < this.partLo) this.partLo = i;
    if (i > this.partHi) this.partHi = i;
    if (i >= this.partMax) this.partMax = i + 1;
    const end = this.time + life;
    if (end > this.partEnd) this.partEnd = end;
  }
  line(a, b, c = 4294967295, width = 2) {
    if ((this.lineCount + 1) * 8 > this.lines.length) {
      this.lines = grow(this.lines, this.lines.length * 2);
      this.linesF = new Float32Array(this.lines.buffer);
    }
    const k = this.lineCount++ * 8, f = this.linesF;
    f[k] = a[0];
    f[k + 1] = a[1];
    f[k + 2] = a[2];
    f[k + 3] = width;
    f[k + 4] = b[0];
    f[k + 5] = b[1];
    f[k + 6] = b[2];
    this.lines[k + 7] = c;
  }
  // ---------- one frame's numbers: camera, shadows, lights ----------
  setup(w, h, gl) {
    const F = this.frame, c = this.camera, asp = w / h, B = basis(c.eye, c.target, c.roll), [r, u, f] = B, t = Math.tan(c.fov * Math.PI / 360), near = c.near, far = c.far, O = c.ortho;
    const P = this._P ||= new Float32Array(16);
    if (O) {
      const y = 2 / O;
      P.set([y / asp, 0, 0, 0, 0, y, 0, 0, 0, 0, gl ? -1 / (far - near) : 1 / (far - near), 0, 0, 0, gl ? -near / (far - near) : far / (far - near), 1]);
    } else P.set([1 / (t * asp), 0, 0, 0, 0, 1 / t, 0, 0, 0, 0, gl ? far / (near - far) : 0, -1, 0, 0, gl ? near * far / (near - far) : near, 0]);
    mul4(this.vp, P, viewM(c.eye, B));
    const put = (k, x, y, z, q) => {
      F[k] = x;
      F[k + 1] = y;
      F[k + 2] = z;
      F[k + 3] = q;
    }, L = this.look, S = this.set, s = this.sunDir, G = this.fog, on = S.shadows && this.sunShadow && this.sunCol[0] + this.sunCol[1] + this.sunCol[2] > 0, n = on ? S.cascades : 0;
    put(AT.cam, ...c.eye, this.time);
    put(AT.right, ...r, O ? -O * asp / 2 : t * asp);
    put(AT.up, ...u, O ? O / 2 : t);
    put(AT.fwd, ...f, near);
    put(AT.sunDir, ...s, this.sunSize);
    put(AT.sunCol, ...this.sunCol, n);
    put(AT.fogCol, ...G.color, G.density);
    put(AT.fog, G.height, G.base, G.start, G.sun);
    put(AT.misc, w, h, L.exposure, 0);
    put(AT.env, this.env.light, 5, this.env.background, this.env.blur);
    put(AT.look, L.tone, L.contrast, L.saturation, L.warmth);
    put(AT.grade, 0, 0, 0, far);
    put(AT.shadow, 1 / S.shadowSize, 1, 1, S.shadowDistance);
    const V3 = this.views, cam = V3[0] ||= { data: new Float32Array(32), vp: this.vp, bias: 0, layer: -1 };
    cam.vp = this.vp;
    this.viewCount = 1;
    const pl = cam.data, m = this.vp;
    for (let i = 0; i < 4; i++) {
      const k = i & 1 ? -1 : 1, a = i >> 1, o = i * 4;
      for (let q = 0; q < 4; q++) pl[o + q] = m[q * 4 + 3] + k * m[q * 4 + a];
      const l = 1 / Math.hypot(pl[o], pl[o + 1], pl[o + 2]);
      for (let q = 0; q < 4; q++) pl[o + q] *= l;
    }
    const de = dot(f, c.eye);
    pl[16] = f[0];
    pl[17] = f[1];
    pl[18] = f[2];
    pl[19] = -de - near;
    pl[20] = -f[0];
    pl[21] = -f[1];
    pl[22] = -f[2];
    pl[23] = de + far;
    const lodCam = O ? [c.eye[0] - f[0] * 1e5, c.eye[1] - f[1] * 1e5, c.eye[2] - f[2] * 1e5, 2e5 / O] : [...c.eye, 1 / t];
    lodCam[3] *= S.lodBias;
    pl.set(lodCam, 24);
    this.info(cam, 65536, S.minSize ?? 12e-4, 0);
    if (n) {
      const D = Math.min(S.shadowDistance, far), z0 = Math.max(near, 0.3), fL = [-s[0], -s[1], -s[2]], lr = norm(cross(fL, Math.abs(s[1]) > 0.99 ? [0, 0, 1] : [0, 1, 0])), lu = cross(lr, fL), k2 = (1 + asp * asp) * t * t, sp = [D, D, D, D], tx = [0, 0, 0, 0];
      let a = z0;
      for (let i = 0; i < n; i++) {
        const q = (i + 1) / n, b = i === n - 1 ? D : 0.8 * z0 * (D / z0) ** q + 0.2 * (z0 + (D - z0) * q);
        let R, d;
        if (O) {
          d = (a + b) / 2;
          R = Math.hypot((b - a) / 2, O / 2, O * asp / 2);
        } else if (k2 * (b + a) >= b - a) {
          d = b;
          R = b * Math.sqrt(k2);
        } else {
          d = 0.5 * (a + b) * (1 + k2);
          R = 0.5 * Math.sqrt((b - a) ** 2 + 2 * (b * b + a * a) * k2 + (b + a) ** 2 * k2 * k2);
        }
        R = Math.ceil(R * 16) / 16;
        const px = 2 * R / S.shadowSize, C = [0, 1, 2].map((j) => c.eye[j] + f[j] * d), x = Math.round(dot(lr, C) / px) * px, y = Math.round(dot(lu, C) / px) * px, zc = dot(fL, C) - R - S.shadowDepth, Z = 2 * R + S.shadowDepth;
        const M = this.shadowMatrix(i);
        M.set([lr[0] / R, lu[0] / R, fL[0] / Z, 0, lr[1] / R, lu[1] / R, fL[1] / Z, 0, lr[2] / R, lu[2] / R, fL[2] / Z, 0, -x / R, -y / R, -zc / Z, 1]);
        this.boxView(M, i, lodCam);
        sp[i] = b;
        tx[i] = px;
        a = b;
      }
      put(AT.splits, ...sp);
      put(AT.texels, ...tx);
    }
    this.packLights(f, r, u, t, asp, n, lodCam, O);
  }
  info(v, mask, min, bias) {
    const u = v.u ||= new Uint32Array(v.data.buffer);
    u[28] = this.items;
    u[29] = mask;
    v.data[30] = min;
    u[31] = bias;
  }
  shadowMatrix(i) {
    return this.frame.subarray(AT.shadowVP + i * 16, AT.shadowVP + i * 16 + 16);
  }
  boxView(M, layer, lodCam) {
    const v = this.views[this.viewCount++] ||= { data: new Float32Array(32) }, p = v.data;
    v.vp = M;
    v.layer = layer;
    for (let i = 0; i < 6; i++) {
      const k = i & 1 ? -1 : 1, a = i >> 1, o = i * 4;
      for (let q = 0; q < 4; q++) p[o + q] = i === 4 ? M[q * 4 + 2] : M[q * 4 + 3] + k * M[q * 4 + a];
      const l = 1 / (Math.hypot(p[o], p[o + 1], p[o + 2]) || 1);
      for (let q = 0; q < 4; q++) p[o + q] *= l;
    }
    p.set(lodCam, 24);
    this.info(v, 3 << 16, 3e-3, 1);
  }
  packLights(f, r, u, t, asp, layers, lodCam, ortho) {
    const F = this.frame, eye = this.camera.eye, A = this.lights;
    if (!A.length) {
      this.lightCount = 0;
      this.layers = layers;
      this.clustered = false;
      F[AT.light] = F[AT.light + 1] = 0;
      return;
    }
    let n = 0, sh = layers;
    if (this.lightData.length < A.length * 16) this.lightData = new Float32Array(A.length * 32);
    const D = this.lightData, vis = this._lv ||= [];
    for (const l of A) {
      if (!l.on || l.power <= 0 || n >= 255) continue;
      const d = [l.x - eye[0], l.y - eye[1], l.z - eye[2]], z = dot(d, f), R = l.radius;
      if (z + R < 0 || z - R > this.camera.far) continue;
      if (!ortho) {
        const x = Math.abs(dot(d, r)), y = Math.abs(dot(d, u));
        if (x - R * Math.hypot(1, t * asp) > Math.max(z, 0) * t * asp + R * 0.2 || y - R * Math.hypot(1, t) > Math.max(z, 0) * t + R * 0.2) continue;
      }
      const k = n * 16, c = l._c || (l._c = linear(l.color)), spot = l.type === "spot";
      D[k] = l.x;
      D[k + 1] = l.y;
      D[k + 2] = l.z;
      D[k + 3] = 1 / (R * R);
      D[k + 4] = c[0] * l.power;
      D[k + 5] = c[1] * l.power;
      D[k + 6] = c[2] * l.power;
      D[k + 7] = spot ? 1 : 0;
      D[k + 13] = 0;
      if (spot) {
        const o2 = Math.cos(l.angle), q = Math.cos(l.angle * (1 - l.soft)), v = norm(l.dir);
        D[k + 8] = v[0];
        D[k + 9] = v[1];
        D[k + 10] = v[2];
        D[k + 11] = o2;
        D[k + 12] = 1 / Math.max(q - o2, 1e-3);
        if (l.shadow && this.set.shadows && sh < 8 && sh < layers + 4) {
          const p = [l.x, l.y, l.z], B = basis(p, [p[0] + v[0], p[1] + v[1], p[2] + v[2]]), e = 1 / Math.tan(Math.min(l.angle * 1.05, 1.5)), nr = Math.max(0.05, R * 0.01), M = this.shadowMatrix(sh);
          mul4(M, [e, 0, 0, 0, 0, e, 0, 0, 0, 0, R / (nr - R), -1, 0, 0, nr * R / (nr - R), 0], viewM(p, B));
          this.boxView(M, sh, lodCam);
          D[k + 13] = sh++;
        }
      }
      const o = vis[n] ||= {};
      o.z = z;
      o.x = dot(d, r);
      o.y = dot(d, u);
      o.R = R;
      n++;
    }
    this.lightCount = n;
    this.layers = sh;
    const near = 0.5, zf = Math.min(this.camera.far, 250), sc = 24 / Math.log2(zf / near), bi = -Math.log2(near) * sc, use = this.clustered = n > 6 && !ortho;
    const a = AT.light;
    F[a] = n;
    F[a + 1] = use ? 1 : 0;
    F[a + 2] = sc;
    F[a + 3] = bi;
    if (!use) return;
    const cells = new Uint8Array(this.cells.buffer);
    cells.fill(0);
    for (let i = 0; i < n; i++) {
      const { x, y, z, R } = vis[i], z0 = Math.max(z - R, near), z1 = Math.max(z + R, near), s0 = clamp(Math.floor(Math.log2(z0) * sc + bi), 0, 23), s1 = clamp(Math.floor(Math.log2(z1) * sc + bi), 0, 23);
      for (let s = s0; s <= s1; s++) {
        const a2 = s ? 2 ** ((s - bi) / sc) : 1e-3, b = 2 ** ((s + 1 - bi) / sc), q = clamp(z, a2, b) - z, e = R * R - q * q;
        if (e <= 0) continue;
        const g = Math.sqrt(e), lo = (v) => Math.min(v / a2, v / b), hi = (v) => Math.max(v / a2, v / b), tx = t * asp;
        const x0 = clamp(Math.floor((lo(x - g) / tx * 0.5 + 0.5) * 16), 0, 15), x1 = clamp(Math.floor((hi(x + g) / tx * 0.5 + 0.5) * 16), 0, 15), y0 = clamp(Math.floor((0.5 - hi(y + g) / t * 0.5) * 9), 0, 8), y1 = clamp(Math.floor((0.5 - lo(y - g) / t * 0.5) * 9), 0, 8);
        for (let v = y0; v <= y1; v++) for (let w = x0; w <= x1; w++) {
          const k = ((s * 9 + v) * 16 + w) * 16, m = cells[k];
          if (m < 15) {
            cells[k + 1 + m] = i;
            cells[k] = m + 1;
          }
        }
      }
    }
  }
  // ---------- finding things with a ray ----------
  raycast(o, d, max = 1e9, filter) {
    let best = null, dist = max;
    const f = this.xf, t = this.it;
    for (let i = 0; i < this.items; i++) {
      const k = i * 8;
      if (!(t[k + 4] & 65536)) continue;
      const e = t[k + 3], m = this.itemMesh[i];
      if (!m || filter && !filter(e, i)) continue;
      const q = e * 8, s = f[q + 3], sx = this.itF[k] * s, sy = this.itF[k + 1] * s, sz = this.itF[k + 2] * s;
      let Q = [f[q + 4], f[q + 5], f[q + 6], f[q + 7]];
      if (Q[3] > 1.5) Q = [0, Math.sin(Q[1] / 2), 0, Math.cos(Q[1] / 2)];
      const c = quat.rotate(Q, [m.center[0] * sx, m.center[1] * sy, m.center[2] * sz]), R = m.radius * Math.max(Math.abs(sx), Math.abs(sy), Math.abs(sz)), px = o[0] - f[q] - c[0], py = o[1] - f[q + 1] - c[1], pz = o[2] - f[q + 2] - c[2], b = px * d[0] + py * d[1] + pz * d[2], h = b * b - (px * px + py * py + pz * pz - R * R);
      if (h < 0 || -b - Math.sqrt(h) > dist || -b + Math.sqrt(h) < 0) continue;
      const I = [-Q[0], -Q[1], -Q[2], Q[3]], lo = quat.rotate(I, [o[0] - f[q], o[1] - f[q + 1], o[2] - f[q + 2]]), ld = quat.rotate(I, d), O = [lo[0] / sx, lo[1] / sy, lo[2] / sz], Dv = [ld[0] / sx, ld[1] / sy, ld[2] / sz], hit = m.skin ? rayBox(O, Dv, m.lo, m.hi, dist) : rayMesh(m, O, Dv, dist);
      if (hit) {
        dist = hit.t;
        const n = hit.n && quat.rotate(Q, [hit.n[0] / sx, hit.n[1] / sy, hit.n[2] / sz]);
        best = { entity: e, item: i, distance: hit.t, point: [o[0] + d[0] * hit.t, o[1] + d[1] * hit.t, o[2] + d[2] * hit.t], normal: n ? norm(n) : [0, 1, 0] };
        if (dot(best.normal, d) > 0) best.normal = best.normal.map((v) => -v);
      }
    }
    return best;
  }
  // Ask both renderers to send everything again (used after the graphics device was lost).
  resend() {
    this.newMeshes = [...this.meshes];
    this.newTextures = [...this.textures];
    this.matLo = 0;
    this.matHi = this.mats.length - 1;
    this.itLo = 0;
    this.itHi = this.items - 1;
    this.touchRange(0, this.ents - 1);
    this.clipSent = 0;
    this.animDirty = true;
    this.partLo = 0;
    this.partHi = this.partMax - 1;
    this.skyDirty = true;
    this.layoutDirty = true;
    this.atlas.uploads = [...this.atlas.sheets];
    this.atlas.version++;
    for (const f of this.fns) f.fresh = true;
    for (const l of this.lists) l.dirty = l.fixedDirty = true;
  }
};
var DEF = { color: "#fff", alpha: 1, rough: 0.55, metal: 0, glow: null, glowPower: 1, map: null, normalMap: null, roughMap: null, glowMap: null, aoMap: null, bump: 1, ao: 1, cut: 0, see: false, sides: 1, unlit: false, toon: 0, coat: 0, coatRough: 0.08, tile: [1, 1], offset: [0, 0], surface: null, shape: null };
var Material = class {
  constructor(world, id) {
    Object.defineProperties(this, { world: { value: world }, id: { value: id }, v: { value: { ...DEF } }, flags: { value: -1, writable: true }, texset: { value: null, writable: true }, hook: { value: 0, writable: true } });
  }
  set(p) {
    for (const k in p) if (k in DEF) this.v[k] = k === "tile" || k === "offset" ? Array.isArray(p[k]) ? p[k] : [p[k], p[k]] : p[k];
    else if (k !== "name") console.warn(`Tachyon: materials have no "${k}". Try ${Object.keys(DEF).join(", ")}.`);
    this.sync();
    return this;
  }
  sync() {
    const v = this.v, w = this.world, t = [v.map || w.white, v.normalMap || w.flat, v.roughMap || w.white, v.glowMap || w.white, v.aoMap || w.white], tex = t.some((x, i) => x !== (i === 1 ? w.flat : w.white));
    if (v.surface !== this._s || v.shape !== this._h) {
      this._s = v.surface;
      this._h = v.shape;
      this.hook = v.surface || v.shape ? w.hook(v.surface, v.shape) : 0;
    }
    const see = v.see || v.alpha < 1 || (typeof v.color === "string" || Array.isArray(v.color)) && linear(v.color)[3] < 1, flags = (tex || v.cut > 0 ? TEX : 0) | (v.cut > 0 ? MASK : see ? BLEND : 0) | (v.sides > 1 ? DOUBLE : 0) | (v.unlit ? UNLIT : 0) | this.hook << 8, set = w.texset(t), moved = this.flags !== -1 && (flags !== this.flags || set !== this.texset);
    this.flags = flags;
    this.texset = set;
    w.writeMaterial(this);
    if (moved) w.rebatch(this);
  }
};
for (const k in DEF) Object.defineProperty(Material.prototype, k, { get() {
  return this.v[k];
}, set(x) {
  this.set({ [k]: x });
}, enumerable: true });
function normals(p, i) {
  const n = new Float32Array(p.length), m = i ? i.length : p.length / 3;
  for (let k = 0; k < m; k += 3) {
    const a = (i ? i[k] : k) * 3, b = (i ? i[k + 1] : k + 1) * 3, c = (i ? i[k + 2] : k + 2) * 3, x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], u = p[c] - p[a], v = p[c + 1] - p[a + 1], w = p[c + 2] - p[a + 2], q = y * w - z * v, r = z * u - x * w, s = x * v - y * u;
    for (const o of [a, b, c]) {
      n[o] += q;
      n[o + 1] += r;
      n[o + 2] += s;
    }
  }
  for (let k = 0; k < n.length; k += 3) {
    const l = Math.hypot(n[k], n[k + 1], n[k + 2]);
    if (l > 1e-12) {
      n[k] /= l;
      n[k + 1] /= l;
      n[k + 2] /= l;
    } else n[k + 1] = 1;
  }
  return n;
}
function rayBox(o, d, lo, hi, max) {
  let a = 0, b = max, ax = 1, sg = -1;
  for (let k = 0; k < 3; k++) {
    const i = 1 / d[k];
    let t0 = (lo[k] - o[k]) * i, t1 = (hi[k] - o[k]) * i, s = -1;
    if (t0 > t1) {
      [t0, t1] = [t1, t0];
      s = 1;
    }
    if (t0 > a) {
      a = t0;
      ax = k;
      sg = s;
    }
    b = Math.min(b, t1);
    if (a > b) return null;
  }
  const n = [0, 0, 0];
  n[ax] = sg;
  return { t: a, n };
}
function rayMesh(m, o, d, max) {
  const p = m.p, I = m.i, L = m.lods[0];
  let best = max, hit = null;
  if (L.count > 3e3 && !rayBox(o, d, m.lo, m.hi, max)) return null;
  for (let k = L.first, z = L.first + L.count; k < z; k += 3) {
    const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, ex = p[b] - p[a], ey = p[b + 1] - p[a + 1], ez = p[b + 2] - p[a + 2], fx = p[c] - p[a], fy = p[c + 1] - p[a + 1], fz = p[c + 2] - p[a + 2], hx = d[1] * fz - d[2] * fy, hy = d[2] * fx - d[0] * fz, hz = d[0] * fy - d[1] * fx, det = ex * hx + ey * hy + ez * hz;
    if (det > -1e-12 && det < 1e-12) continue;
    const i = 1 / det, sx = o[0] - p[a], sy = o[1] - p[a + 1], sz = o[2] - p[a + 2], u = (sx * hx + sy * hy + sz * hz) * i;
    if (u < 0 || u > 1) continue;
    const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, v = (d[0] * qx + d[1] * qy + d[2] * qz) * i;
    if (v < 0 || u + v > 1) continue;
    const t = (fx * qx + fy * qy + fz * qz) * i;
    if (t > 1e-5 && t < best) {
      best = t;
      hit = { t, n: [ey * fz - ez * fy, ez * fx - ex * fz, ex * fy - ey * fx] };
    }
  }
  return hit;
}

// src/gpu.js
var VERT = 32;
var INDEX = 16;
var UNI = 64;
var STORE = 128;
var DST = 8;
var SRC = 4;
var IND = 256;
var HDR = "rgba16float";
var PRE = { color: { srcFactor: "one", dstFactor: "one-minus-src-alpha" }, alpha: { srcFactor: "one", dstFactor: "one-minus-src-alpha" } };
var ADD = { color: { srcFactor: "one", dstFactor: "one" }, alpha: { srcFactor: "one", dstFactor: "one" } };
var roughForMip = (k) => (1.7 - Math.sqrt(Math.max(2.89 - 2.8 * k / 5, 0))) / 1.4;
var GPU = class _GPU {
  static async make(canvas2, set) {
    if (!navigator.gpu) return null;
    const ad = await navigator.gpu.requestAdapter({ powerPreference: set.lowPower ? "low-power" : "high-performance" }).catch(() => null);
    if (!ad) return null;
    const requiredLimits = {};
    for (const k of ["maxStorageBufferBindingSize", "maxBufferSize"]) if (ad.limits[k]) requiredLimits[k] = ad.limits[k];
    const dev = await ad.requestDevice({ requiredLimits }).catch(() => ad.requestDevice()).catch(() => null);
    if (!dev) return null;
    const ctx2 = canvas2.getContext("webgpu");
    return ctx2 ? new _GPU(canvas2, dev, ctx2, set) : null;
  }
  constructor(canvas2, dev, ctx2, set) {
    this.kind = "WebGPU";
    this.canvas = canvas2;
    this.dev = dev;
    this.ctx = ctx2;
    this.fmt = navigator.gpu.getPreferredCanvasFormat();
    ctx2.configure({ device: dev, format: this.fmt, alphaMode: set.transparent ? "premultiplied" : "opaque" });
    this.B = {};
    this.bindId = 0;
    this.pipes = /* @__PURE__ */ new Map();
    this.view = [];
    this.tex = [];
    this.sets = /* @__PURE__ */ new Map();
    this.stats = { draws: 0 };
    this.lost = false;
    this.lostCall = null;
    dev.lost.then((i) => {
      this.lost = true;
      if (i.reason !== "destroyed") this.lostCall?.(i.message);
    });
    dev.addEventListener?.("uncapturederror", (e) => {
      if ((this.errs = (this.errs || 0) + 1) < 6) console.error("Tachyon graphics error:", e.error.message);
    });
    const L = (...e) => dev.createBindGroupLayout({ entries: e.map(([binding, visibility, kind, extra]) => ({ binding, visibility, ...kind === "u" ? { buffer: {} } : kind === "r" ? { buffer: { type: "read-only-storage" } } : kind === "w" ? { buffer: { type: "storage" } } : kind === "s" ? { sampler: { type: extra || "filtering" } } : { texture: { sampleType: "float", ...extra } } })) });
    this.L = L;
    this.g0 = L([0, 3, "u"], [1, 1, "u"], [2, 1, "r"], [3, 1, "r"], [4, 3, "r"], [5, 1, "r"]);
    this.g1 = L([0, 2, "s"], ...[1, 2, 3, 4, 5].map((b) => [b, 2, "t"]));
    this.g2 = L([0, 2, "t", { sampleType: "depth", viewDimension: "2d-array" }], [1, 2, "s", "comparison"], [2, 2, "t", { viewDimension: "cube" }], [3, 2, "t", { viewDimension: "cube" }], [4, 2, "s"], [5, 2, "r"], [6, 2, "r"]);
    const PL = (...g) => dev.createPipelineLayout({ bindGroupLayouts: g });
    this.PL = PL;
    this.mainPL = PL(this.g0, this.g1, this.g2);
    this.depthPL = PL(this.g0, this.g1);
    this.cullL = L([0, 4, "u"], [1, 4, "r"], [2, 4, "r"], [3, 4, "r"], [4, 4, "w"], [5, 4, "w"]);
    this.seenL = L([0, 4, "u"], [1, 4, "r"], [2, 4, "r"], [3, 4, "r"], [4, 4, "w"], [5, 4, "w"], [6, 4, "w"], [8, 4, "w"]);
    this.testL = L([0, 4, "u"], [1, 4, "r"], [2, 4, "r"], [3, 4, "r"], [4, 4, "w"], [5, 4, "w"], [6, 4, "w"], [7, 4, "t", { sampleType: "unfilterable-float" }], [8, 4, "w"]);
    this.fixL = L([0, 4, "u"], [1, 4, "w"]);
    this.fixLo = Infinity;
    this.fixHi = 0;
    this.poseL = L([0, 4, "u"], [1, 4, "r"], [2, 4, "r"], [3, 4, "r"], [4, 4, "w"]);
    this.linear = dev.createSampler({ magFilter: "linear", minFilter: "linear", mipmapFilter: "linear" });
    this.cmp = dev.createSampler({ compare: "less", magFilter: "linear", minFilter: "linear" });
    this.smps = {};
    this.uni = new Float32Array(1024 / 4 + 9 * 128);
    this.B.frame = this.make("frame", this.uni.byteLength, UNI | DST);
    this.B.sky = this.make("sky", 128, UNI | DST);
    this.cu = { time: this.make("time", 16, UNI | DST) };
    this.fnBuf = /* @__PURE__ */ new Map();
    this.listBuf = /* @__PURE__ */ new Map();
    this.quadN = 0;
    this.atlas = null;
    this.spec = dev.createTexture({ size: [128, 128, 6], format: HDR, usage: 20, mipLevelCount: 6 });
    this.irr = dev.createTexture({ size: [16, 16, 6], format: HDR, usage: 20 });
    this.source = dev.createTexture({ size: [256, 256, 6], format: HDR, usage: 20, mipLevelCount: 8 });
    this.shadowTex = null;
    this.layers = 0;
  }
  make(label, size, usage) {
    return this.dev.createBuffer({ label, size: Math.max(16, Math.ceil(size / 4) * 4), usage });
  }
  // Grow-only buffers. A new buffer means the recorded draws are out of date.
  need(name, size, usage, keep) {
    const b = this.B[name];
    if (b && b.size >= size) return false;
    const n = this.make(name, b ? Math.max(size, b.size * 1.5) : size, usage | DST | (keep ? SRC : 0));
    if (b) {
      if (keep) {
        const e = this.dev.createCommandEncoder();
        e.copyBufferToBuffer(b, 0, n, 0, b.size);
        this.dev.queue.submit([e.finish()]);
      }
      b.destroy();
    }
    this.B[name] = n;
    this.bindId++;
    this.lit = null;
    return true;
  }
  bg(layout, ...r) {
    return this.dev.createBindGroup({ layout, entries: r.map(([binding, x]) => ({ binding, resource: x instanceof GPUBuffer ? { buffer: x } : x })) });
  }
  module(code, label) {
    return this.dev.createShaderModule({ code, label });
  }
  // ---------- uploads ----------
  sync(W) {
    const q = this.dev.queue, B = this.B;
    if (W.newMeshes.length) {
      W.pools.forEach((p, k) => {
        if (!p.v) return;
        this.need("p" + k, p.v * 12, VERT, true);
        this.need("a" + k, p.v * 16, VERT, true);
        this.need("i" + k, p.i * 4, INDEX, true);
        if (k) this.need("s1", p.v * 8, VERT, true);
      });
      for (const m of W.newMeshes) {
        const k = m.pool;
        q.writeBuffer(B["p" + k], m.base * 12, m.p);
        q.writeBuffer(B["a" + k], m.base * 16, m.attr);
        q.writeBuffer(B["i" + k], m.first * 4, m.i);
        if (k) q.writeBuffer(B.s1, m.base * 8, m.skin);
      }
      W.newMeshes.length = 0;
    }
    if (W.newTextures.length) {
      for (const t of W.newTextures) this.texture(t);
      W.newTextures.length = 0;
    }
    if (this.need("mat", W.matData.byteLength, STORE)) {
      W.matLo = 0;
      W.matHi = W.mats.length - 1;
    }
    if (W.matHi >= W.matLo) {
      q.writeBuffer(B.mat, W.matLo * 80, W.matData, W.matLo * 20, (W.matHi - W.matLo + 1) * 20);
      W.matLo = Infinity;
      W.matHi = -1;
    }
    if (this.need("xf", W.cap * 32, STORE)) W.touchRange(0, W.ents - 1);
    W.flushEntities((a, n) => {
      q.writeBuffer(B.xf, a * 32, W.xf, a * 8, n * 8);
      if (a < this.fixLo) this.fixLo = a;
      if (a + n > this.fixHi) this.fixHi = a + n;
    });
    if (this.need("it", W.icap * 32, STORE)) {
      W.itLo = 0;
      W.itHi = W.items - 1;
    }
    if (W.itHi >= W.itLo) {
      q.writeBuffer(B.it, W.itLo * 32, W.it, W.itLo * 8, (W.itHi - W.itLo + 1) * 8);
      W.itLo = Infinity;
      W.itHi = -1;
    }
    if (this.need("clip", Math.max(64, W.clips.byteLength), STORE)) W.clipSent = 0;
    if (W.clipLen > W.clipSent) {
      q.writeBuffer(B.clip, W.clipSent * 4, W.clips, W.clipSent, W.clipLen - W.clipSent);
      W.clipSent = W.clipLen;
    }
    if (this.need("pal", Math.max(1, W.joints) * 48, STORE)) W.animDirty = true;
    if (W.animDirty) this.syncAnims(W);
    for (const [at, data] of W.poses) q.writeBuffer(B.pal, at * 48, data);
    this.need("light", W.lightData.byteLength, STORE);
    this.need("cell", W.cells.byteLength, STORE);
    if (W.lightCount) {
      q.writeBuffer(B.light, 0, W.lightData, 0, W.lightCount * 16);
      if (W.clustered) q.writeBuffer(B.cell, 0, W.cells);
    }
    if (W.layoutDirty) W.layout();
  }
  syncAnims(W) {
    const list = W.anims.filter((a) => a && !a.cpu);
    let jobs = 0;
    for (const a of list) jobs += a.joints;
    const A = new ArrayBuffer(Math.max(1, list.length) * 64), u = new Uint32Array(A), f = new Float32Array(A), J = new Uint32Array(Math.max(1, jobs) * 2);
    let n = 0;
    list.forEach((a, i) => {
      const k = i * 16, c = a.clip, o = a.from;
      u[k] = c.at;
      u[k + 1] = c.frames;
      u[k + 2] = a.at;
      u[k + 3] = a.joints;
      f[k + 4] = a.start;
      f[k + 5] = c.fps * a.speed;
      f[k + 6] = a.loop ? 1 : 0;
      f[k + 7] = a.fadeStart;
      if (o) {
        u[k + 8] = o.clip.at;
        u[k + 9] = o.clip.frames;
        f[k + 12] = o.start;
        f[k + 13] = o.clip.fps * o.speed;
        f[k + 14] = o.loop ? 1 : 0;
      }
      f[k + 15] = o ? a.fade : 0;
      for (let j = 0; j < a.joints; j++) {
        J[n++] = i;
        J[n++] = j;
      }
    });
    this.need("anim", A.byteLength, STORE);
    this.need("jobs", J.byteLength, STORE);
    this.dev.queue.writeBuffer(this.B.anim, 0, A);
    this.dev.queue.writeBuffer(this.B.jobs, 0, J);
    this.jobs = jobs;
    W.animDirty = false;
  }
  texture(t) {
    const d = this.dev, s = t.source, w = t.w, h = t.h, old = this.tex[t.id];
    if (!s || !w) return;
    const mipLevelCount = t.mips ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, format = t.srgb ? "rgba8unorm-srgb" : "rgba8unorm", x = d.createTexture({ size: [w, h], format, usage: 22, mipLevelCount });
    if (s.data) d.queue.writeTexture({ texture: x }, s.data, { bytesPerRow: w * 4 }, [w, h]);
    else d.queue.copyExternalImageToTexture({ source: s }, { texture: x }, [w, h]);
    if (mipLevelCount > 1) this.mips(x, format, mipLevelCount);
    old?.destroy();
    this.tex[t.id] = x;
    this.sets.clear();
    this.bindId++;
  }
  mips(tex, format, n, layer = 0, enc) {
    const p = this.cached("mip" + format, () => {
      const m = this.module(MIPS);
      return this.dev.createRenderPipeline({ layout: "auto", vertex: { module: m }, fragment: { module: m, targets: [{ format }] } });
    }), e = enc || this.dev.createCommandEncoder(), v = (k) => tex.createView({ dimension: "2d", baseMipLevel: k, mipLevelCount: 1, baseArrayLayer: layer, arrayLayerCount: 1 });
    for (let k = 1; k < n; k++) {
      const r = e.beginRenderPass({ colorAttachments: [{ view: v(k), loadOp: "clear", storeOp: "store" }] });
      r.setPipeline(p);
      r.setBindGroup(0, this.bg(p.getBindGroupLayout(0), [0, v(k - 1)], [1, this.linear]));
      r.draw(3);
      r.end();
    }
    if (!enc) this.dev.queue.submit([e.finish()]);
  }
  cached(k, f) {
    let p = this.pipes.get(k);
    if (!p) this.pipes.set(k, p = f());
    return p;
  }
  set(s, W) {
    let b = this.sets.get(s.id);
    if (b) return b;
    const t = s.list[0], k = t.wrap + t.pixel, sm = this.smps[k] ||= this.dev.createSampler({ addressModeU: t.wrap === "clamp" ? "clamp-to-edge" : t.wrap === "mirror" ? "mirror-repeat" : "repeat", addressModeV: t.wrap === "clamp" ? "clamp-to-edge" : t.wrap === "mirror" ? "mirror-repeat" : "repeat", magFilter: t.pixel ? "nearest" : "linear", minFilter: t.pixel ? "nearest" : "linear", mipmapFilter: t.pixel ? "nearest" : "linear", maxAnisotropy: t.pixel ? 1 : 8 });
    b = this.bg(this.g1, [0, sm], ...s.list.map((x, i) => [i + 1, (this.tex[x.id] || this.tex[i === 1 ? W.flat.id : W.white.id]).createView()]));
    this.sets.set(s.id, b);
    return b;
  }
  // ---------- pipelines ----------
  pipe(W, flags, depth) {
    const key = (depth === 2 ? "o" : depth ? "d" : "m") + flags, had = this.pipes.get(key);
    if (had) return had;
    const h = W.hooks[flags >> 8], hooks = h ? { surface: h.surface?.wgsl, shape: h.shape?.wgsl } : {}, D = { SKIN: flags & SKIN, TEX: flags & TEX, MASK: flags & MASK, BLEND: flags & BLEND, UNLIT: flags & UNLIT, SURFACE: h?.surface, SHAPE: h?.shape, FOG: true, DIRECT: !this.post };
    if (h && depth && !h.shape) {
      const p = this.pipe(W, flags & 255, depth);
      this.pipes.set(key, p);
      return p;
    }
    const module = this.module(depth ? depthWGSL(D, hooks) : sceneWGSL(D, hooks), depth ? "depth" : "scene"), A = (shaderLocation, format, offset = 0) => ({ shaderLocation, format, offset });
    const buffers = [{ arrayStride: 12, attributes: [A(0, "float32x3")] }, { arrayStride: 16, attributes: [A(1, "snorm16x2"), A(2, "float32x2", 4), A(3, "unorm8x4", 12)] }, flags & SKIN ? { arrayStride: 8, attributes: [A(4, "uint8x4"), A(5, "unorm8x4", 4)] } : null, { arrayStride: 4, stepMode: "instance", attributes: [A(6, "uint32")] }], primitive = { cullMode: flags & DOUBLE ? "none" : "back" };
    const desc = depth ? { layout: this.depthPL, vertex: { module, buffers }, fragment: flags & MASK ? { module, targets: [] } : void 0, primitive, depthStencil: depth === 2 ? { format: "depth32float", depthWriteEnabled: true, depthCompare: "greater" } : { format: "depth32float", depthWriteEnabled: true, depthCompare: "less", depthBias: 1, depthBiasSlopeScale: 1.6 } } : { layout: this.mainPL, vertex: { module, buffers }, fragment: { module, targets: [{ format: this.target, blend: flags & BLEND ? PRE : void 0 }] }, primitive, depthStencil: { format: "depth32float", depthWriteEnabled: !(flags & BLEND), depthCompare: "greater" }, multisample: { count: this.msaa, alphaToCoverageEnabled: !!(flags & MASK) && this.msaa > 1 } };
    if (!h) {
      const p = this.dev.createRenderPipeline(desc);
      this.pipes.set(key, p);
      return p;
    }
    const plain = this.pipe(W, flags & 255, depth), cfg = this.cfg;
    this.pipes.set(key, plain);
    this.busy = (this.busy || 0) + 1;
    this.dev.createRenderPipelineAsync(desc).then((p) => {
      if (cfg === this.cfg) {
        this.pipes.set(key, p);
        this.bindId++;
        this.wake?.();
      }
    }).catch((e) => console.error("Tachyon: a custom material could not be built.", e.message)).finally(() => {
      this.busy--;
    });
    return plain;
  }
  simple(key, code, o) {
    return this.cached(key, () => {
      const module = this.module(code(), key);
      return this.dev.createRenderPipeline({ layout: "auto", vertex: { module, entryPoint: o.vs || "vs" }, fragment: { module, entryPoint: o.fs || "fs", targets: [{ format: o.format, blend: o.blend }] }, depthStencil: o.depth && { format: "depth32float", depthWriteEnabled: false, depthCompare: o.depth }, multisample: { count: o.count || 1 } });
    });
  }
  // ---------- recorded draws ----------
  prepare(W) {
    const d = this.dev, q = d.queue, B = this.B;
    if (this.layoutId !== W.layoutId || this.argViews < W.viewCount) {
      const info = new ArrayBuffer(Math.max(1, W.batches.length) * 48), f = new Float32Array(info), u = new Uint32Array(info), args = this.args = new Uint32Array(Math.max(1, W.draws) * 5);
      for (const b of W.order) {
        const k = b.id * 12, m = b.mesh;
        f.set(m.center, k);
        f[k + 3] = m.radius;
        f.set(m.lodAt, k + 4);
        u[k + 8] = b.first;
        u[k + 9] = b.cap;
        u[k + 10] = b.draw;
        u[k + 11] = m.lods.length;
        m.lods.forEach((l, i) => args.set([l.count, 0, m.first + l.first, m.base, 0], (b.draw + i) * 5));
      }
      this.need("batch", info.byteLength, STORE);
      q.writeBuffer(B.batch, 0, info);
      const vn = this.argViews = Math.max(W.viewCount, this.argViews || 1), slot = this.argSlot = Math.ceil(args.byteLength / 256) * 256, all = new Uint32Array(slot * (vn + 1) / 4);
      for (let i = 0; i <= vn; i++) all.set(args, i * slot / 4);
      this.need("args0", all.byteLength, SRC);
      this.need("args", all.byteLength, IND | STORE);
      q.writeBuffer(B.args0, 0, all);
      this.layoutId = W.layoutId;
      for (const V3 of this.view) if (V3) V3.lay = -1;
      if (this.occ) this.occ.id = -1;
    }
    for (let i = 0; i < W.viewCount; i++) {
      const V3 = this.view[i] ||= {};
      if (V3.id === this.bindId && V3.lay === W.layoutId) continue;
      const at = 1024 + i * 512, slot = this.argSlot, FU = { buffer: B.frame, size: FRAME_FLOATS * 4 };
      V3.argAt = i * slot;
      if (!V3.vis || V3.vis.size < W.visSize * 4) {
        V3.vis?.destroy();
        V3.vis = this.make("vis", Math.max(1, W.visSize) * 4, VERT | STORE);
      }
      V3.cull = this.bg(this.cullL, [0, { buffer: B.frame, offset: at, size: 336 }], [1, B.xf], [2, B.it], [3, B.batch], [4, { buffer: B.args, offset: V3.argAt, size: this.args.byteLength }], [5, V3.vis]);
      V3.data = this.bg(this.g0, [0, FU], [1, { buffer: B.frame, offset: at + 256, size: 64 }], [2, B.xf], [3, B.it], [4, B.mat], [5, B.pal]);
      const e = d.createRenderBundleEncoder(i ? { colorFormats: [], depthStencilFormat: "depth32float" } : { colorFormats: [this.target], depthStencilFormat: "depth32float", sampleCount: this.msaa });
      this.scene(e, V3, i);
      let p, t, pool;
      for (const b of W.order) {
        if (b.blend) continue;
        const m = b.mesh, P = this.pipe(W, b.flags, !!i);
        if (P !== p) e.setPipeline(p = P);
        if (b.texset !== t) e.setBindGroup(1, this.set(t = b.texset, W));
        if (m.pool !== pool) this.geometry(e, pool = m.pool);
        m.lods.forEach((l, k) => {
          e.setVertexBuffer(3, V3.vis, (b.first + k * b.cap) * 4, b.cap * 4);
          e.drawIndexedIndirect(B.args, V3.argAt + (b.draw + k) * 20);
        });
      }
      V3.bundle = e.finish();
      V3.id = this.bindId;
      V3.lay = W.layoutId;
    }
  }
  // ---------- skipping what is hidden ----------
  // Big scenes only: draw what was visible last time into a small depth picture, then ask it which things are covered. If little is covered, it switches itself off for a while.
  hiding(W, w, h) {
    const S = W.set, B = this.B, d = this.dev, O = this.occ ||= { id: -1, off: 0, n: 0 };
    if (S.occlusion === false || W.items < (S.occlusionMin ?? 1500) || W.camera.ortho || --O.off > 0) return null;
    if (O.fw !== w || O.fh !== h) {
      const pot = (v) => 2 ** Math.max(3, Math.min(10, Math.floor(Math.log2(v / 2))));
      O.fw = w;
      O.fh = h;
      O.pw = pot(w);
      O.ph = pot(h);
    }
    const pw = O.pw, ph = O.ph;
    if (O.w !== pw || O.h !== ph) {
      O.depth?.destroy();
      O.hzb?.destroy();
      O.w = pw;
      O.h = ph;
      O.id = -1;
      O.depth = d.createTexture({ size: [pw, ph], format: "depth32float", usage: 20 });
      O.dv = O.depth.createView();
      const n = O.levels = Math.log2(Math.max(pw, ph));
      O.hzb = d.createTexture({ size: [pw / 2, ph / 2], format: "r32float", mipLevelCount: n, usage: 12 });
      O.all = O.hzb.createView();
      const mip = (k) => O.hzb.createView({ baseMipLevel: k, mipLevelCount: 1 });
      O.steps = [];
      for (let k = 0; k < n; k += 4) {
        const c = Math.min(4, n - k), p = this.cached("hzb" + !k + c, () => d.createComputePipeline({ layout: "auto", compute: { module: this.module(hzbWGSL(!k, c), "hzb") } }));
        O.steps.push([p, this.bg(p.getBindGroupLayout(0), [0, k ? mip(k - 1) : O.dv], ...Array.from({ length: c }, (_, j) => [j + 1, mip(k + j)])), Math.ceil(Math.max(1, pw >> k + 1) / 8), Math.ceil(Math.max(1, ph >> k + 1) / 8)]);
      }
    }
    this.need("seen", W.icap * 4, STORE);
    if (!B.stat) {
      this.need("stat", 16, STORE | SRC);
      O.back = d.createBuffer({ size: 16, usage: 9 });
    }
    if (O.id !== this.bindId) {
      O.id = this.bindId;
      const slot = this.argSlot, at = O.at = this.argViews * slot, u = [0, { buffer: B.frame, offset: 1024, size: 336 }], base2 = [[1, B.xf], [2, B.it], [3, B.batch]];
      if (!O.vis || O.vis.size < W.visSize * 4) {
        O.vis?.destroy();
        O.vis = this.make("vis", Math.max(1, W.visSize) * 4, VERT | STORE);
      }
      O.a = this.bg(this.seenL, u, ...base2, [4, { buffer: B.args, offset: at, size: this.args.byteLength }], [5, O.vis], [6, B.seen], [8, B.stat]);
      O.b = this.bg(this.testL, u, ...base2, [4, { buffer: B.args, offset: 0, size: this.args.byteLength }], [5, this.view[0].vis], [6, B.seen], [7, O.all], [8, B.stat]);
      const e = d.createRenderBundleEncoder({ colorFormats: [], depthStencilFormat: "depth32float" });
      e.setBindGroup(0, this.view[0].data);
      let p, t, pool;
      for (const b of W.order) {
        if (b.blend || b.flags & MASK || W.hooks[b.flags >> 8]?.shape) continue;
        const m = b.mesh, P = this.pipe(W, b.flags & 255, 2);
        if (P !== p) e.setPipeline(p = P);
        if (b.texset !== t) e.setBindGroup(1, this.set(t = b.texset, W));
        if (m.pool !== pool) this.geometry(e, pool = m.pool);
        m.lods.forEach((l, k) => {
          e.setVertexBuffer(3, O.vis, (b.first + k * b.cap) * 4, b.cap * 4);
          e.drawIndexedIndirect(B.args, at + (b.draw + k) * 20);
        });
      }
      O.bundle = e.finish();
    }
    const U = this.uni;
    U[336] = W.camera.near;
    U[337] = pw / 2;
    U[338] = ph / 2;
    U[339] = O.levels;
    return O;
  }
  // Is it worth it? Compare what was skipped with the extra drawing it took. If it doesn't pay, stop and try again later, waiting longer each time.
  // The first two frames don't count, because nothing has been seen yet.
  gain(O, enc) {
    if (++O.n === 3) this.dev.queue.writeBuffer(this.B.stat, 0, new Uint32Array(4));
    if (O.busy || O.n !== 6 && O.n % 40) return null;
    O.busy = true;
    enc.copyBufferToBuffer(this.B.stat, 0, O.back, 0, 16);
    return () => O.back.mapAsync(1).then(() => {
      const [all, gone, first] = new Uint32Array(O.back.getMappedRange());
      O.back.unmap();
      this.dev.queue.writeBuffer(this.B.stat, 0, new Uint32Array(4));
      O.busy = false;
      if (!all) return;
      O.saved = (gone - first * 0.55) / all;
      if (O.saved < 0.1) {
        O.wait = Math.min((O.wait || 60) * 2, 1200);
        O.off = O.wait;
        O.n = 0;
      } else O.wait = 60;
    }).catch(() => {
      O.busy = false;
    });
  }
  scene(e, V3, depth) {
    e.setBindGroup(0, V3.data);
    if (!depth) e.setBindGroup(2, this.lit ||= this.bg(this.g2, [0, this.shadowTex.createView({ dimension: "2d-array" })], [1, this.cmp], [2, this.spec.createView({ dimension: "cube" })], [3, this.irr.createView({ dimension: "cube" })], [4, this.linear], [5, this.B.light], [6, this.B.cell]));
  }
  geometry(e, k) {
    const B = this.B;
    e.setVertexBuffer(0, B["p" + k]);
    e.setVertexBuffer(1, B["a" + k]);
    if (k) e.setVertexBuffer(2, B.s1);
    e.setIndexBuffer(B["i" + k], "uint32");
  }
  shadowMaps(W) {
    const S = W.set, on = Math.max(W.layers, 1), size = S.shadows ? S.shadowSize : 1;
    if (this.shadowTex && this.shadowSize === size && this.layers >= on) return;
    this.shadowTex?.destroy();
    this.layers = Math.max(on, S.shadows ? S.cascades : 1);
    this.shadowSize = size;
    this.shadowTex = this.dev.createTexture({ size: [size, size, this.layers], format: "depth32float", usage: 20 });
    this.shadowV = Array.from({ length: this.layers }, (_, i) => this.shadowTex.createView({ dimension: "2d", baseArrayLayer: i, arrayLayerCount: 1 }));
    this.lit = null;
    this.bindId++;
  }
  size(w, h, W) {
    const key = w + "x" + h + this.ao;
    if (this.sized === key) return;
    this.sized = key;
    const d = this.dev;
    this.tx?.forEach((t) => t.destroy());
    this.tx = [];
    const T2 = (size, format, usage = 20, sampleCount = 1, mipLevelCount = 1) => {
      const t = d.createTexture({ size, format, usage, sampleCount, mipLevelCount });
      this.tx.push(t);
      return t;
    };
    this.depthT = T2([w, h], "depth32float", this.ao ? 20 : 16, this.msaa);
    this.depthV = this.depthT.createView();
    this.msV = this.msaa > 1 ? T2([w, h], this.target, 16, this.msaa).createView() : null;
    this.postBG = {};
    if (!this.post) return;
    this.hdrV = T2([w, h], HDR).createView();
    const bw = Math.max(1, w >> 1), bh = Math.max(1, h >> 1), n = this.levels = Math.max(1, Math.min(6, Math.floor(Math.log2(Math.min(bw, bh))) - 1)), b = T2([bw, bh], HDR, 20, 1, n);
    this.bloomV = Array.from({ length: n }, (_, k) => b.createView({ baseMipLevel: k, mipLevelCount: 1 }));
    if (this.ao) {
      this.aoV = [0, 1].map(() => T2([bw, bh], "r8unorm").createView());
      this.aoSize = [bw, bh];
    }
  }
  // ---------- light from the sky ----------
  bake(W) {
    const d = this.dev, p = this.cached("bake", () => {
      const m = this.module(bakeWGSL()), L = this.L([0, 2, "u"], [1, 2, "u"], [2, 2, "t", { viewDimension: "cube" }], [3, 2, "s"], [4, 2, "t"]);
      this.bakeL = L;
      return d.createRenderPipeline({ layout: this.PL(L), vertex: { module: m }, fragment: { module: m, targets: [{ format: HDR }] } });
    }), e = d.createCommandEncoder(), K = 6 * 256 * 256 / (4 * Math.PI);
    if (!this.dot) {
      this.dot = d.createTexture({ size: [1, 1, 6], format: HDR, usage: 20 });
      this.dotV = this.dot.createView({ dimension: "cube" });
    }
    const img = W.skyImage;
    let flat = this.tex[W.white.id];
    if (img) {
      if (this.skyFor !== img) {
        this.skyTex?.destroy();
        this.skyTex = d.createTexture({ size: [img.width, img.height], format: HDR, usage: 22 });
        if (img.half) d.queue.writeTexture({ texture: this.skyTex }, img.half, { bytesPerRow: img.width * 8 }, [img.width, img.height]);
        else d.queue.copyExternalImageToTexture({ source: img }, { texture: this.skyTex }, [img.width, img.height]);
        this.skyFor = img;
      }
      flat = this.skyTex;
    }
    const jobs = [];
    for (let f = 0; f < 6; f++) jobs.push([this.source, 0, [f, 0, 0, img ? 1 : 0], this.dotV]);
    for (let k = 1; k < 8; k++) for (let f = 0; f < 6; f++) jobs.push([this.source, k, [f, 0, 2 / (256 >> k - 1), 4], k - 1]);
    for (let k = 0; k < 6; k++) for (let f = 0; f < 6; f++) jobs.push([this.spec, k, [f, Math.max(roughForMip(k), 0.03), K, 2], "all"]);
    for (let f = 0; f < 6; f++) jobs.push([this.irr, 0, [f, 0, K, 3], "all"]);
    const U = new Float32Array(jobs.length * 64);
    jobs.forEach((j, i) => U.set(j[2], i * 64));
    this.bakeU ||= this.make("bake", U.byteLength, UNI | DST);
    d.queue.writeBuffer(this.bakeU, 0, U);
    d.queue.writeBuffer(this.B.sky, 0, W.skyData);
    const all = this.source.createView({ dimension: "cube" });
    jobs.forEach(([t, mip, b, s], i) => {
      const src = s === "all" ? all : typeof s === "number" ? this.source.createView({ dimension: "cube", baseMipLevel: s, mipLevelCount: 1 }) : s, r = e.beginRenderPass({ colorAttachments: [{ view: t.createView({ dimension: "2d", baseMipLevel: mip, mipLevelCount: 1, baseArrayLayer: b[0], arrayLayerCount: 1 }), loadOp: "clear", storeOp: "store" }] });
      r.setPipeline(p);
      r.setBindGroup(0, d.createBindGroup({ layout: this.bakeL, entries: [{ binding: 0, resource: { buffer: this.bakeU, offset: i * 256, size: 16 } }, { binding: 1, resource: { buffer: this.B.sky } }, { binding: 2, resource: src }, { binding: 3, resource: this.linear }, { binding: 4, resource: flat.createView() }] }));
      r.draw(3);
      r.end();
    });
    d.queue.submit([e.finish()]);
    W.skyDirty = false;
    this.skyBG = null;
  }
  // ---------- a frame ----------
  frame(W, w, h) {
    if (this.lost) return;
    const d = this.dev, q = d.queue, S = W.set, L = W.look, three = W.items > 0 || W.force3D, cfg = (S.msaa > 1 ? 1 : 0) + (S.post ? 2 : 0) + (S.ao && L.ao > 0 && !W.camera.ortho ? 4 : 0);
    if (cfg !== this.cfg) {
      this.cfg = cfg;
      this.post = S.post;
      this.msaa = S.msaa > 1 ? 4 : 1;
      this.ao = S.post && S.ao && L.ao > 0 && !W.camera.ortho;
      this.target = S.post ? HDR : this.fmt;
      this.pipes.clear();
      this.sized = "";
      this.bindId++;
      this.skyBG = this.partBG = this.lineBG = null;
    }
    const k = S.post ? S.scale || 1 : 1, rw = Math.max(2, Math.round(w * k)), rh = Math.max(2, Math.round(h * k));
    let enc, occ = null, peek = null;
    const screen2 = this.ctx.getCurrentTexture().createView();
    for (const f of W.fns) if (f.on && !f.wgsl) f.run(W);
    if (three) {
      W.setup(rw, rh, false);
      if (W.sortBlend().length) {
        let n = 0;
        for (const r of W.blendRuns) n += r.n;
        this.need("blend", n * 4, VERT);
        q.writeBuffer(this.B.blend, 0, W.blendIds, 0, n);
      }
      this.shadowMaps(W);
      this.sync(W);
      if (W.skyDirty) this.bake(W);
      this.prepare(W);
      this.size(rw, rh, W);
      occ = this.hiding(W, rw, rh);
      const U = this.uni;
      U.set(W.frame, 0);
      for (let i = 0; i < W.viewCount; i++) {
        const v = W.views[i];
        U.set(v.data, 256 + i * 128);
        U.set(v.vp, 320 + i * 128);
      }
      q.writeBuffer(this.B.frame, 0, U, 0, 256 + W.viewCount * 128);
    } else {
      if (W.newTextures.length) {
        for (const t of W.newTextures) this.texture(t);
        W.newTextures.length = 0;
      }
    }
    this.lists(W, w, h);
    {
      let n = Math.max(W.partMax, W.lineCount);
      for (const l of W.lists) if (l.n > n) n = l.n;
      this.quads(n);
    }
    enc = d.createCommandEncoder();
    this.compute(enc, W, three, occ);
    if (occ) peek = this.gain(occ, enc);
    if (three) {
      for (let i = 1; i < W.viewCount; i++) {
        const r = enc.beginRenderPass({ colorAttachments: [], depthStencilAttachment: { view: this.shadowV[W.views[i].layer], depthClearValue: 1, depthLoadOp: "clear", depthStoreOp: "store" } });
        r.executeBundles([this.view[i].bundle]);
        r.end();
      }
      const out = S.post ? this.hdrV : screen2, c = W.background || W.fog.color, p = enc.beginRenderPass({ colorAttachments: [{ view: this.msV || out, resolveTarget: this.msV ? out : void 0, clearValue: [c[0], c[1], c[2], c[3] ?? 1], loadOp: "clear", storeOp: this.msV ? "discard" : "store" }], depthStencilAttachment: { view: this.depthV, depthClearValue: 0, depthLoadOp: "clear", depthStoreOp: this.ao ? "store" : "discard" } });
      p.executeBundles([this.view[0].bundle]);
      this.extras(p, W);
      p.end();
      if (S.post) this.finish(enc, W, screen2, rw, rh);
    }
    if (W.lists.length || !three) this.overlay(enc, W, screen2, !three);
    q.submit([enc.finish()]);
    peek?.();
  }
  compute(enc, W, three, occ) {
    const d = this.dev, B = this.B, fns = this._fns ||= [];
    fns.length = 0;
    for (const f of W.fns) if (f.on && f.wgsl) fns.push(f);
    if (!three && !fns.length) return;
    if (three) enc.copyBufferToBuffer(B.args0, 0, B.args, 0, this.argSlot * (occ ? this.argViews + 1 : W.viewCount));
    for (const f of fns) this.fnData(enc, W, f);
    let c = enc.beginComputePass();
    if (three && this.fixHi > this.fixLo) {
      B.fix ||= this.make("fix", 16, UNI | DST);
      d.queue.writeBuffer(B.fix, 0, new Uint32Array([this.fixLo, this.fixHi - this.fixLo, 0, 0]));
      if (this.fixFor !== this.bindId) {
        this.fixBG = this.bg(this.fixL, [0, B.fix], [1, B.xf]);
        this.fixFor = this.bindId;
      }
      c.setPipeline(this.cached("fix", () => d.createComputePipeline({ layout: this.PL(this.fixL), compute: { module: this.module(FIX, "fix") } })));
      c.setBindGroup(0, this.fixBG);
      c.dispatchWorkgroups(Math.ceil((this.fixHi - this.fixLo) / 64));
      this.fixLo = Infinity;
      this.fixHi = 0;
    }
    for (const f of fns) {
      const b = this.fnBuf.get(f);
      c.setPipeline(b.pipe);
      c.setBindGroup(0, b.bg);
      c.dispatchWorkgroups(Math.ceil(f.n / 64));
    }
    if (three) {
      if (this.jobs) {
        const p = this.cached("pose", () => d.createComputePipeline({ layout: this.PL(this.poseL), compute: { module: this.module(POSE, "pose") } }));
        d.queue.writeBuffer(this.cu.time, 0, new Float32Array([W.time, this.jobs, 0, 0]));
        if (this.poseFor !== this.bindId) {
          this.poseBG = this.bg(this.poseL, [0, this.cu.time], [1, B.anim], [2, B.clip], [3, B.jobs], [4, B.pal]);
          this.poseFor = this.bindId;
        }
        c.setPipeline(p);
        c.setBindGroup(0, this.poseBG);
        c.dispatchWorkgroups(Math.ceil(this.jobs / 64));
      }
      const cull = (kind, layout) => this.cached("cull" + kind, () => d.createComputePipeline({ layout: this.PL(layout), compute: { module: this.module(cullWGSL(kind), "cull" + kind) } })), n = Math.ceil(W.items / 64);
      if (n) {
        if (W.viewCount > 1 || !occ) c.setPipeline(cull("", this.cullL));
        for (let i = occ ? 1 : 0; i < W.viewCount; i++) {
          c.setBindGroup(0, this.view[i].cull);
          c.dispatchWorkgroups(n);
        }
        if (occ) {
          c.setPipeline(cull("A", this.seenL));
          c.setBindGroup(0, occ.a);
          c.dispatchWorkgroups(n);
          c.end();
          const r = enc.beginRenderPass({ colorAttachments: [], depthStencilAttachment: { view: occ.dv, depthClearValue: 0, depthLoadOp: "clear", depthStoreOp: "store" } });
          r.executeBundles([occ.bundle]);
          r.end();
          c = enc.beginComputePass();
          for (const [p, bg, x, y] of occ.steps) {
            c.setPipeline(p);
            c.setBindGroup(0, bg);
            c.dispatchWorkgroups(x, y);
          }
          c.setPipeline(cull("B", this.testL));
          c.setBindGroup(0, occ.b);
          c.dispatchWorkgroups(n);
        }
      }
    }
    c.end();
  }
  // Movement functions that run on the chip (see fn.js)
  fnData(enc, W, f) {
    const d = this.dev, list = f.list, xf = list ? this.listBuf.get(list).a : this.B.xf, size = list ? 16 : 32;
    let b = this.fnBuf.get(f);
    if (!b) {
      this.fnBuf.set(f, b = { u: this.make("fn", 128, UNI | DST), data: new Float32Array(32) });
      b.ints = new Uint32Array(b.data.buffer);
    }
    if (f.fresh) {
      b.home?.destroy();
      b.state?.destroy();
      b.home = this.make("home", f.n * size, STORE | DST);
      d.queue.writeBuffer(b.home, 0, list ? list.xf : W.xf, f.base * size / 4, f.n * size / 4);
      b.state = this.make("state", Math.max(1, f.stride * f.n) * 4, STORE | DST);
      if (f.stride) d.queue.writeBuffer(b.state, 0, f.state);
      b.key = null;
      f.fresh = false;
    }
    const key = this.bindId + ":" + f.wgsl.length + f.rev;
    if (b.key !== key || b.xf !== xf) {
      const e = [[0, "u"], [1, "w"], [2, "r"], [3, "w"]];
      if (f.tint) e.push([4, "w"]);
      const Lk = "fnL" + (f.tint ? 1 : 0), lay = this[Lk] ||= this.L(...e.map(([a, k]) => [a, 4, k]));
      b.pipe = this.cached("fn" + f.wgsl, () => d.createComputePipeline({ layout: this.PL(lay), compute: { module: this.module(f.wgsl, "your update function") } }));
      b.bg = this.bg(lay, [0, b.u], [1, xf], [2, b.home], [3, b.state], ...f.tint ? [[4, list ? this.listBuf.get(list).b : this.B.it]] : []);
      b.key = key;
      b.xf = xf;
    }
    b.data[0] = W.time;
    b.data[1] = W.dt || 0;
    b.data[2] = f.frame = (f.frame || 0) + 1;
    b.data[3] = f.itemBase || 0;
    b.ints[4] = f.n;
    b.ints[5] = f.base;
    b.data.set(f.values, 8);
    d.queue.writeBuffer(b.u, 0, b.data);
  }
  extras(p, W) {
    const d = this.dev, B = this.B, S = W.set, o = { format: this.target, count: this.msaa };
    if (S.sky) {
      const P = this.simple("sky", () => skyWGSL({ DIRECT: !this.post }), { ...o, depth: "greater-equal" });
      this.skyBG ||= this.bg(P.getBindGroupLayout(0), [0, { buffer: B.frame, size: FRAME_FLOATS * 4 }], [1, B.sky], [2, this.source.createView({ dimension: "cube" })], [3, this.linear]);
      p.setPipeline(P);
      p.setBindGroup(0, this.skyBG);
      p.draw(3);
    }
    if (W.blendRuns.length) {
      this.scene(p, this.view[0], 0);
      let P, t, pool;
      p.setVertexBuffer(3, B.blend);
      for (const r of W.blendRuns) {
        const b = r.b, m = b.mesh, q = this.pipe(W, b.flags);
        if (q !== P) p.setPipeline(P = q);
        if (b.texset !== t) p.setBindGroup(1, this.set(t = b.texset, W));
        if (m.pool !== pool) this.geometry(p, pool = m.pool);
        p.drawIndexed(m.lods[0].count, r.n, m.first + m.lods[0].first, m.base, r.first);
      }
    }
    if (W.partEnd > W.time) {
      if (this.need("parts", W.parts.byteLength, STORE)) {
        W.partLo = 0;
        W.partHi = W.partMax - 1;
        this.partBG = null;
      }
      if (W.partHi >= W.partLo) {
        d.queue.writeBuffer(B.parts, W.partLo * 64, W.parts, W.partLo * 16, (W.partHi - W.partLo + 1) * 16);
        W.partLo = Infinity;
        W.partHi = -1;
      }
      const P = this.simple("part", () => particleWGSL({ DIRECT: !this.post }), { ...o, blend: PRE, depth: "greater-equal" });
      this.partBG ||= this.bg(P.getBindGroupLayout(0), [0, { buffer: B.frame, size: FRAME_FLOATS * 4 }], [1, B.parts]);
      p.setPipeline(P);
      p.setBindGroup(0, this.partBG);
      p.setIndexBuffer(this.quads(W.partMax), "uint32");
      p.drawIndexed(W.partMax * 6);
    }
    if (W.lineCount) {
      if (this.need("lines", W.lines.byteLength, STORE)) this.lineBG = null;
      d.queue.writeBuffer(B.lines, 0, W.lines, 0, W.lineCount * 8);
      const P = this.simple("line" + W.linesOnTop, () => lineWGSL({ DIRECT: !this.post }), { ...o, blend: PRE, depth: W.linesOnTop ? "always" : "greater-equal" });
      this.lineBG = this.bg(P.getBindGroupLayout(0), [0, { buffer: B.frame, size: FRAME_FLOATS * 4 }], [1, B.lines]);
      p.setPipeline(P);
      p.setBindGroup(0, this.lineBG);
      p.setIndexBuffer(this.quads(W.lineCount), "uint32");
      p.drawIndexed(W.lineCount * 6);
    }
  }
  quads(n) {
    if (n > this.quadN) {
      this.quadN = Math.max(n, this.quadN * 2, 1024);
      this.B.quad?.destroy();
      const I = new Uint32Array(this.quadN * 6);
      for (let i = 0, k = 0, v = 0; i < this.quadN; i++, v += 4) {
        I[k++] = v;
        I[k++] = v + 1;
        I[k++] = v + 2;
        I[k++] = v + 2;
        I[k++] = v + 1;
        I[k++] = v + 3;
      }
      this.B.quad = this.make("quad", I.byteLength, INDEX | DST);
      this.dev.queue.writeBuffer(this.B.quad, 0, I);
      for (const b of this.listBuf.values()) b.bundle = null;
    }
    return this.B.quad;
  }
  finish(enc, W, screen2, w, h) {
    const d = this.dev, L = W.look, n = this.levels, G = this.postBG, U = (name, a, b) => {
      const u = this.B["u" + name] ||= this.make(name, 272, UNI | DST), D = this.pd ||= new Float32Array(68);
      D.set(a, 0);
      D.set(b || [0, 0, 0, 0], 64);
      d.queue.writeBuffer(u, 0, D);
      return u;
    };
    const run = (name, kind, view, format, binds, load) => {
      const P = this.simple("post" + kind, () => postWGSL({ [kind]: true }, this.msaa > 1), { format, blend: load && ADD }), u = this.B["u" + name], g = G[name] ||= d.createBindGroup({ layout: P.getBindGroupLayout(0), entries: binds(u).map(([binding, resource]) => ({ binding, resource })) }), r = enc.beginRenderPass({ colorAttachments: [{ view, loadOp: load ? "load" : "clear", storeOp: "store" }] });
      r.setPipeline(P);
      r.setBindGroup(0, g);
      r.draw(3);
      r.end();
    };
    const P1 = (u) => [0, { buffer: u, size: 16 }], P2 = (u) => [1, { buffer: u, offset: 256, size: 16 }], F = [4, { buffer: this.B.frame, size: FRAME_FLOATS * 4 }], sm = [2, this.linear], dep = () => [7, this.depthT.createView({ aspect: "depth-only" })];
    if (this.ao) {
      U("ao", [L.aoRadius, L.ao, 0, 180], [W.frame[23], W.frame[27], ...this.aoSize]);
      run("ao", "AO", this.aoV[0], "r8unorm", (u) => [P1(u), P2(u), F, dep()]);
      run("aob", "AOBLUR", this.aoV[1], "r8unorm", () => [sm, [3, this.aoV[0]], F, dep()]);
    }
    if (L.bloom > 0) {
      U("br", [L.threshold, 0, 0, 0]);
      run("br", "BRIGHT", this.bloomV[0], HDR, (u) => [P1(u), sm, [3, this.hdrV]]);
      for (let k = 1; k < n; k++) run("dn" + k, "DOWN", this.bloomV[k], HDR, () => [sm, [3, this.bloomV[k - 1]]]);
      U("up", [1, 0, 0, 0]);
      for (let k = n - 1; k > 0; k--) run("up" + k, "UP", this.bloomV[k - 1], HDR, () => [P1(this.B.uup), sm, [3, this.bloomV[k]]], true);
    }
    U("fin", [L.bloom, L.vignette, L.grain, this.ao ? 1 : 0], [L.fringe * 0.01, L.sharpen, 0, 0]);
    run("fin", "FINAL", screen2, this.fmt, (u) => [P1(u), P2(u), sm, [3, this.hdrV], F, [5, this.bloomV[0]], [6, this.ao ? this.aoV[1] : this.tex[W.white.id].createView()]]);
  }
  // ---------- 2D ----------
  sheet(W) {
    const A = W.atlas, d = this.dev;
    if (!A.layers) A.layers = 1;
    if (!this.atlas || this.atlas.depthOrArrayLayers < A.layers) {
      const old = this.atlas, n = Math.max(A.layers, old ? old.depthOrArrayLayers * 2 : 1), t = d.createTexture({ size: [A.size, A.size, n], format: "rgba8unorm", usage: 23, mipLevelCount: 4 });
      if (old) {
        const e = d.createCommandEncoder();
        for (let m = 0; m < 4; m++) e.copyTextureToTexture({ texture: old, mipLevel: m }, { texture: t, mipLevel: m }, [A.size >> m, A.size >> m, old.depthOrArrayLayers]);
        d.queue.submit([e.finish()]);
        old.destroy();
      }
      this.atlas = t;
      this.atlasV = t.createView({ dimension: "2d-array" });
      for (const b of this.listBuf.values()) b.bundle = null;
    }
    if (!A.uploads.length) return;
    const redo = /* @__PURE__ */ new Set();
    for (const u of A.uploads) {
      d.queue.copyExternalImageToTexture({ source: u.source }, { texture: this.atlas, origin: [u.x, u.y, u.layer], premultipliedAlpha: true }, [u.w, u.h]);
      if (!u.glyph) redo.add(u.layer);
    }
    A.uploads.length = 0;
    for (const l of redo) this.mips(this.atlas, "rgba8unorm", 4, l);
  }
  lists(W, w, h) {
    if (!W.lists.length) return;
    this.sheet(W);
    const d = this.dev, q = d.queue;
    for (const l of W.lists) {
      let b = this.listBuf.get(l);
      if (!b) this.listBuf.set(l, b = { u: this.make("view2", 64, UNI | DST) });
      const sp = l.kind === "sprites", data = sp ? l.xf : l.data, fixed = sp ? l.fixed : l.clips, cap = data.byteLength;
      if (!l.n) continue;
      if (!b.a || b.a.size < cap) {
        b.a?.destroy();
        b.a = this.make("quads", cap, STORE | DST);
        b.bundle = null;
        l.dirty = true;
      }
      if (!b.b || b.b.size < fixed.byteLength) {
        b.b?.destroy();
        b.b = this.make("fixed", fixed.byteLength, STORE | DST);
        b.bundle = null;
        l.fixedDirty = true;
      }
      if (l.dirty) {
        q.writeBuffer(b.a, 0, data, 0, l.n * (sp ? 4 : 16));
        l.dirty = false;
      }
      if (l.fixedDirty) {
        q.writeBuffer(b.b, 0, fixed);
        l.fixedDirty = false;
      }
      q.writeBuffer(b.u, 0, l.view(w, h));
    }
  }
  overlay(enc, W, screen2, clear) {
    const c = W.background || [0, 0, 0, W.set.transparent ? 0 : 1], r = enc.beginRenderPass({ colorAttachments: [{ view: screen2, loadOp: clear ? "clear" : "load", clearValue: [c[0], c[1], c[2], c[3] ?? 1], storeOp: "store" }] }), run = [];
    for (const l of W.lists) {
      if (!l.n || l.hidden) continue;
      const b = this.listBuf.get(l), sp = l.kind === "sprites", px = !!l.pixel;
      const mip = sp ? l.mip() : 0;
      if (!b.bundle || b.n !== l.n || b.mip !== mip) {
        b.mip = mip;
        const P = this.simple("quad" + sp, sp ? spriteWGSL : quadWGSL, { format: this.fmt, blend: PRE }), s = px ? this.near ||= this.dev.createSampler() : sp && mip >= 0 ? this.one ||= this.dev.createSampler({ magFilter: "linear", minFilter: "linear", lodMaxClamp: 0 }) : this.linear, e = this.dev.createRenderBundleEncoder({ colorFormats: [this.fmt] });
        e.setPipeline(P);
        e.setBindGroup(0, this.bg(P.getBindGroupLayout(0), [0, b.u], [1, s], [2, sp ? this.atlas.createView({ dimension: "2d", baseArrayLayer: l.fixed[5] & 255, arrayLayerCount: 1, ...mip >= 0 ? { baseMipLevel: mip, mipLevelCount: 1 } : {} }) : this.atlasV], [3, b.a], [4, b.b]));
        e.setIndexBuffer(this.B.quad, "uint32");
        e.drawIndexed(l.n * 6);
        b.bundle = e.finish();
        b.n = l.n;
      }
      run.push(b.bundle);
    }
    if (run.length) r.executeBundles(run);
    r.end();
  }
  forget(l) {
    const b = this.listBuf.get(l);
    if (b) {
      b.a?.destroy();
      b.b?.destroy();
      b.u.destroy();
      this.listBuf.delete(l);
    }
  }
  // the loop calls this after each picture, and waits when the chip falls behind
  track() {
    this.fly = (this.fly || 0) + 1;
    this.dev.queue.onSubmittedWorkDone().then(() => {
      this.fly--;
    }, () => {
    });
  }
  async done() {
    while (this.busy) await new Promise((r) => setTimeout(r, 4));
    return this.dev.queue.onSubmittedWorkDone();
  }
  destroy() {
    this.ctx.unconfigure();
    this.dev.destroy();
  }
};

// src/gl.js
var UNITS = { xfB: 0, itB: 1, matB: 2, palB: 3, tBase: 4, tNorm: 5, tMR: 6, tGlow: 7, tAO: 8, shadowMap: 9, envCube: 10, irrCube: 11, lightB: 12, cellB: 13, cube: 10, flat_: 4, tSrc: 4, tBloom: 5, tDepth: 7, tex: 4, qB: 0, qU: 1, pB: 0 };
var GL = class _GL {
  static make(canvas2, set) {
    const gl = canvas2.getContext("webgl2", { antialias: !set.post && set.msaa > 1, alpha: !!set.transparent, premultipliedAlpha: true, depth: !set.post, powerPreference: set.lowPower ? "low-power" : "high-performance", preserveDrawingBuffer: false });
    return gl ? new _GL(canvas2, gl, set) : null;
  }
  constructor(canvas2, gl, set) {
    this.kind = "WebGL";
    this.canvas = canvas2;
    this.gl = gl;
    this.lost = false;
    this.stats = { draws: 0 };
    this.half = !!gl.getExtension("EXT_color_buffer_float") || !!gl.getExtension("EXT_color_buffer_half_float");
    gl.getExtension("OES_texture_float_linear");
    this.aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    this.HDR = this.half ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE];
    this.progs = /* @__PURE__ */ new Map();
    this.T = {};
    this.B = {};
    this.tex = [];
    this.listBuf = /* @__PURE__ */ new Map();
    this.quadN = 0;
    this.vis = new Uint32Array(0);
    this.vao = [];
    canvas2.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.lost = true;
    });
    canvas2.addEventListener("webglcontextrestored", () => this.lostCall?.("restored"));
    const ubo = (name, size, i) => {
      const b = this.B[name] = gl.createBuffer();
      gl.bindBuffer(gl.UNIFORM_BUFFER, b);
      gl.bufferData(gl.UNIFORM_BUFFER, size, gl.DYNAMIC_DRAW);
      gl.bindBufferBase(gl.UNIFORM_BUFFER, i, b);
    };
    ubo("Frame", FRAME_FLOATS * 4, 0);
    ubo("Sky", 128, 1);
    ubo("View2", 64, 2);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    this.empty = gl.createVertexArray();
    gl.enable(gl.CULL_FACE);
    const cube = (size, mips) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, t);
      gl.texStorage2D(gl.TEXTURE_CUBE_MAP, mips, this.HDR[0], size, size);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, mips > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_CUBE_MAP, k, v);
      return t;
    };
    this.source = cube(256, 8);
    this.spec = cube(128, 6);
    this.irr = cube(16, 1);
    this.fbo = gl.createFramebuffer();
  }
  // Build one program from finished GLSL, with fixed places for its inputs. Compiles beside the page where the browser can.
  program(vs, fs, slots = {}) {
    const gl = this.gl, id = this.begin(vs, fs, slots);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS) && !gl.isContextLost()) this.explain(id);
    return id;
  }
  begin(vs, fs, slots = {}) {
    const gl = this.gl, id = gl.createProgram();
    this.par ??= gl.getExtension("KHR_parallel_shader_compile");
    id.parts = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, s]) => {
      const h = gl.createShader(t);
      gl.shaderSource(h, s);
      gl.compileShader(h);
      gl.attachShader(id, h);
      return h;
    });
    for (const k in slots) gl.bindAttribLocation(id, slots[k], k);
    gl.linkProgram(id);
    return id;
  }
  ready(id) {
    return !this.par || this.gl.getProgramParameter(id, this.par.COMPLETION_STATUS_KHR);
  }
  explain(id) {
    const gl = this.gl;
    for (const h of id.parts) if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(h) || "", n = +(/0:(\d+)/.exec(log) || [])[1], src = gl.getShaderSource(h).split("\n");
      console.error("Tachyon shader error:", log.slice(0, 600), "\n", src.slice(Math.max(0, n - 2), n + 1).join("\n").slice(0, 900));
    }
    console.error("Tachyon could not link a program:", gl.getProgramInfoLog(id));
  }
  prog(key, make) {
    let p = this.progs.get(key);
    if (p) return p;
    const gl = this.gl, [v, f] = make(), id = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const h = gl.createShader(t);
      gl.shaderSource(h, s);
      gl.compileShader(h);
      gl.attachShader(id, h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        const log = gl.getShaderInfoLog(h), n = +(/0:(\d+)/.exec(log) || [])[1];
        console.error("Tachyon shader error in " + key + ":", log, "\n", s.split("\n").slice(Math.max(0, n - 2), n + 1).join("\n"));
      }
    }
    gl.linkProgram(id);
    p = { id, u: {} };
    if (!gl.getProgramParameter(id, gl.LINK_STATUS) && !gl.isContextLost()) console.error("Tachyon could not link " + key + ":", gl.getProgramInfoLog(id));
    gl.useProgram(id);
    ["Frame", "Sky", "View2"].forEach((n, i) => {
      const b = gl.getUniformBlockIndex(id, n);
      if (b !== gl.INVALID_INDEX) gl.uniformBlockBinding(id, b, i);
    });
    for (let i = 0, n = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const { name } = gl.getActiveUniform(id, i), l = gl.getUniformLocation(id, name);
      if (!l) continue;
      p.u[name] = l;
      if (name in UNITS) gl.uniform1i(l, UNITS[name]);
    }
    this.progs.set(key, p);
    return p;
  }
  bind(unit, target, t) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target, t);
  }
  // Data lives in 1024-wide textures. Only the rows that changed are sent.
  data(name, arr, texels, a, b, ints) {
    const gl = this.gl, rows = Math.max(1, Math.ceil(texels / 1024));
    let t = this.T[name];
    const F = ints ? [gl.RGBA32UI, gl.RGBA_INTEGER, gl.UNSIGNED_INT] : [gl.RGBA32F, gl.RGBA, gl.FLOAT];
    if (!t || t.rows < rows) {
      if (t) gl.deleteTexture(t.id);
      t = this.T[name] = { id: gl.createTexture(), rows: t ? Math.max(rows, Math.ceil(t.rows * 1.5)) : rows };
      this.bind(15, gl.TEXTURE_2D, t.id);
      gl.texStorage2D(gl.TEXTURE_2D, 1, F[0], 1024, t.rows);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      a = 0;
      b = texels - 1;
    } else this.bind(15, gl.TEXTURE_2D, t.id);
    if (b < a) return t.id;
    const r0 = a >> 10, r1 = b >> 10, full = (r1 + 1) * 4096, end = Math.min(full, arr.length);
    const whole = Math.floor(end / 4096);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    if (whole > r0) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, r0, 1024, whole - r0, F[1], F[2], arr, r0 * 4096);
    const rest = end - whole * 4096 >> 2;
    if (rest > 0 && r1 >= whole) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, whole, rest, 1, F[1], F[2], arr, whole * 4096);
    return t.id;
  }
  buffer(name, target, size, keep) {
    const gl = this.gl, b = this.B[name];
    if (b && b.size >= size) {
      gl.bindBuffer(target, b.id);
      return false;
    }
    const n = { id: gl.createBuffer(), size: b ? Math.max(size, b.size * 1.5 | 0) : size };
    n.size = Math.ceil(n.size / 4) * 4;
    gl.bindBuffer(target, n.id);
    gl.bufferData(target, n.size, gl.DYNAMIC_DRAW);
    if (b) {
      if (keep) {
        gl.bindBuffer(gl.COPY_READ_BUFFER, b.id);
        gl.copyBufferSubData(gl.COPY_READ_BUFFER, target, 0, 0, b.size);
      }
      gl.deleteBuffer(b.id);
    }
    this.B[name] = n;
    return true;
  }
  sync(W) {
    const gl = this.gl;
    gl.bindVertexArray(null);
    if (W.newMeshes.length) {
      W.pools.forEach((p, k) => {
        if (!p.v) return;
        let f2 = this.buffer("p" + k, gl.ARRAY_BUFFER, p.v * 12, true);
        f2 = this.buffer("a" + k, gl.ARRAY_BUFFER, p.v * 16, true) || f2;
        if (k) f2 = this.buffer("s1", gl.ARRAY_BUFFER, p.v * 8, true) || f2;
        f2 = this.buffer("i" + k, gl.ELEMENT_ARRAY_BUFFER, p.i * 4, true) || f2;
        if (f2) this.vao = [];
      });
      for (const m of W.newMeshes) {
        const k = m.pool, put = (n, t, at, d) => {
          gl.bindBuffer(t, this.B[n].id);
          gl.bufferSubData(t, at, d);
        };
        put("p" + k, gl.ARRAY_BUFFER, m.base * 12, m.p);
        put("a" + k, gl.ARRAY_BUFFER, m.base * 16, new Uint8Array(m.attr));
        put("i" + k, gl.ELEMENT_ARRAY_BUFFER, m.first * 4, m.i.map((x) => x + m.base));
        if (k) put("s1", gl.ARRAY_BUFFER, m.base * 8, m.skin);
      }
      W.newMeshes.length = 0;
    }
    if (W.newTextures.length) {
      for (const t of W.newTextures) this.texture(t);
      W.newTextures.length = 0;
    }
    if (W.layoutDirty) W.layout();
    this.data("mat", W.matData, W.matData.length / 4, W.matLo * 5, W.matHi * 5 + 4);
    W.matLo = Infinity;
    W.matHi = -1;
    const f = W.xf;
    let lo = 1e9, hi = -1;
    W.flushEntities((a, n) => {
      lo = Math.min(lo, a * 2);
      hi = Math.max(hi, (a + n) * 2 - 1);
    });
    this.data("xf", f, W.cap * 2, lo, hi);
    this.data("it", W.it, W.icap * 2, W.itHi >= W.itLo ? W.itLo * 2 : 1, W.itHi >= W.itLo ? W.itHi * 2 + 1 : 0, true);
    W.itLo = Infinity;
    W.itHi = -1;
    if (W.lightCount) {
      this.data("light", W.lightData, W.lightData.length / 4, 0, W.lightCount * 4 - 1);
      this.data("cell", W.cells, W.cells.length / 4, 0, W.clustered ? W.cells.length / 4 - 1 : -1, true);
    }
    this.pose(W);
  }
  pose(W) {
    const n = Math.max(1, W.joints) * 12;
    if (!this.pal || this.pal.length < n) this.pal = new Float32Array(n * 2);
    const P = this.pal, C = W.clips, t = W.time;
    const frame = (c, start, speed, loop) => {
      const n2 = c.frames, last = Math.max(n2 - 1, 1);
      let f = (t - start) * c.fps * speed;
      f = loop ? f - Math.floor(f / last) * last : Math.max(0, Math.min(f, n2 - 1));
      const k = Math.floor(f);
      return [k, Math.min(k + 1, n2 - 1), f - k];
    };
    for (const a of W.anims) {
      if (!a || a.cpu) continue;
      const J = a.joints * 12, [k, e, w] = frame(a.clip, a.start, a.speed, a.loop), i0 = a.clip.at * 4 + k * J, i1 = a.clip.at * 4 + e * J, o = a.at * 12, b = a.from, x = b && a.fade > 0 ? Math.max(0, Math.min((t - a.fadeStart) / a.fade, 1)) : 1;
      if (x < 1) {
        const [k2, e2, w2] = frame(b.clip, b.start, b.speed, b.loop), j0 = b.clip.at * 4 + k2 * J, j1 = b.clip.at * 4 + e2 * J;
        for (let q = 0; q < J; q++) {
          const p = C[i0 + q] + (C[i1 + q] - C[i0 + q]) * w, r = C[j0 + q] + (C[j1 + q] - C[j0 + q]) * w2;
          P[o + q] = r + (p - r) * x;
        }
      } else for (let q = 0; q < J; q++) P[o + q] = C[i0 + q] + (C[i1 + q] - C[i0 + q]) * w;
    }
    for (const [at, d] of W.poses) P.set(d, at * 12);
    this.data("pal", P, P.length / 4, 0, W.joints ? W.joints * 3 - 1 : -1);
  }
  texture(t) {
    const gl = this.gl, s = t.source;
    if (!s || !t.w) return;
    if (this.tex[t.id]) gl.deleteTexture(this.tex[t.id]);
    const x = this.tex[t.id] = gl.createTexture(), W = { repeat: gl.REPEAT, clamp: gl.CLAMP_TO_EDGE, mirror: gl.MIRRORED_REPEAT }[t.wrap] || gl.REPEAT, f = t.srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8;
    this.bind(15, gl.TEXTURE_2D, x);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    if (s.data) gl.texImage2D(gl.TEXTURE_2D, 0, f, t.w, t.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, s.data instanceof Uint8Array ? s.data : new Uint8Array(s.data.buffer));
    else gl.texImage2D(gl.TEXTURE_2D, 0, f, gl.RGBA, gl.UNSIGNED_BYTE, s);
    if (t.mips) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, W);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, W);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, t.pixel ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, t.pixel ? gl.NEAREST : t.mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (this.aniso && t.mips) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  array(pool) {
    if (this.vao[pool]) {
      this.gl.bindVertexArray(this.vao[pool]);
      return;
    }
    const gl = this.gl, v = this.vao[pool] = gl.createVertexArray(), on = (b, i, n, t, nrm, stride, at) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.B[b].id);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, t, nrm, stride, at);
    };
    gl.bindVertexArray(v);
    on("p" + pool, 0, 3, gl.FLOAT, false, 12, 0);
    on("a" + pool, 1, 2, gl.SHORT, true, 16, 0);
    on("a" + pool, 2, 2, gl.FLOAT, false, 16, 4);
    on("a" + pool, 3, 4, gl.UNSIGNED_BYTE, true, 16, 12);
    if (pool) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.B.s1.id);
      gl.enableVertexAttribArray(4);
      gl.vertexAttribIPointer(4, 4, gl.UNSIGNED_BYTE, 8, 0);
      gl.enableVertexAttribArray(5);
      gl.vertexAttribPointer(5, 4, gl.UNSIGNED_BYTE, true, 8, 4);
    }
    gl.enableVertexAttribArray(6);
    gl.vertexAttribDivisor(6, 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.B["i" + pool].id);
  }
  cull(W, v) {
    if (this.vis.length < W.visSize) this.vis = new Uint32Array(W.visSize + 64);
    if (!this.cnt || this.cnt.length < W.draws) this.cnt = new Uint32Array(W.draws + 16);
    const vis = this.vis, cnt = this.cnt.fill(0), d = v.data, u = v.u, mask = u[29], min = d[30], bias = u[31], t = W.it, g = W.itF, f = W.xf, cx = d[24], cy = d[25], cz = d[26], cw = d[27];
    for (let i = 0, n = W.items; i < n; i++) {
      const k = i * 8, fl = t[k + 4];
      if ((fl & mask) !== mask) continue;
      const b = W.batches[fl & 65535], m = b.mesh, e = t[k + 3] * 8, s = f[e + 3], sx = g[k], sy = g[k + 1], sz = g[k + 2], c = m.center, big = Math.max(sx, sy, sz);
      let x = f[e], y = f[e + 1], z = f[e + 2], r = m.radius * big * s;
      if (!(r > 0)) continue;
      const off = Math.abs(c[0]) + Math.abs(c[1]) + Math.abs(c[2]);
      if (off > 1e-4) {
        let qx = f[e + 4], qy = f[e + 5], qz = f[e + 6], qw = f[e + 7];
        if (qw > 1.5) {
          qw = Math.cos(qy / 2);
          qy = Math.sin(qy / 2);
        }
        const a = c[0] * sx * s, h = c[1] * sy * s, o = c[2] * sz * s, p = 2 * (qy * o - qz * h), q2 = 2 * (qz * a - qx * o), w = 2 * (qx * h - qy * a);
        x += a + qw * p + qy * w - qz * q2;
        y += h + qw * q2 + qz * p - qx * w;
        z += o + qw * w + qx * q2 - qy * p;
      }
      let ok = true;
      for (let p = 0; p < 24; p += 4) if (d[p] * x + d[p + 1] * y + d[p + 2] * z + d[p + 3] < -r) {
        ok = false;
        break;
      }
      if (!ok) continue;
      const size = r / Math.max(Math.hypot(x - cx, y - cy, z - cz), 1e-3) * cw;
      if (size < min) continue;
      const L = m.lodAt, l = Math.min((size < L[2] ? 3 : size < L[1] ? 2 : size < L[0] ? 1 : 0) + bias, m.lods.length - 1), q = b.draw + l;
      vis[b.first + l * b.cap + cnt[q]++] = i;
    }
    const gl = this.gl;
    gl.bindVertexArray(null);
    this.buffer("vis", gl.ARRAY_BUFFER, Math.max(4, W.visSize * 4));
    gl.bufferData(gl.ARRAY_BUFFER, this.B.vis.size, gl.DYNAMIC_DRAW);
    if (W.visSize) gl.bufferSubData(gl.ARRAY_BUFFER, 0, vis, 0, W.visSize);
  }
  use(W, flags, depth, vp) {
    const gl = this.gl, h = W.hooks[flags >> 8], hooks = h ? { surface: h.surface?.glsl, shape: h.shape?.glsl } : {}, D = { SKIN: flags & SKIN, TEX: flags & TEX, MASK: flags & MASK, BLEND: flags & BLEND, UNLIT: flags & UNLIT, SURFACE: h?.surface, SHAPE: h?.shape, FOG: true, DIRECT: !this.post }, p = this.prog((depth ? "depth " : "scene ") + flags + this.post, () => depth ? depthGLSL(D, hooks) : sceneGLSL(D, hooks));
    gl.useProgram(p.id);
    gl.uniformMatrix4fv(p.u.V, false, vp);
    if (flags & DOUBLE) gl.disable(gl.CULL_FACE);
    else gl.enable(gl.CULL_FACE);
    if (flags & MASK && !depth) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    else gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    return p;
  }
  set(s, W) {
    const gl = this.gl;
    s.list.forEach((t, i) => this.bind(4 + i, gl.TEXTURE_2D, this.tex[t.id] || this.tex[i === 1 ? W.flat.id : W.white.id]));
  }
  draw(W, v, depth) {
    const gl = this.gl;
    let prev, ts, pool;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.B.vis.id);
    for (const b of W.order) {
      if (b.blend) continue;
      const m = b.mesh;
      for (let k = 0; k < m.lods.length; k++) {
        const n = this.cnt[b.draw + k];
        if (!n) continue;
        if (b.flags !== prev) this.use(W, prev = b.flags, depth, v.vp);
        if (b.texset !== ts) this.set(ts = b.texset, W);
        if (m.pool !== pool) {
          this.array(pool = m.pool);
          gl.bindBuffer(gl.ARRAY_BUFFER, this.B.vis.id);
        }
        gl.vertexAttribIPointer(6, 1, gl.UNSIGNED_INT, 4, (b.first + k * b.cap) * 4);
        gl.drawElementsInstanced(gl.TRIANGLES, m.lods[k].count, gl.UNSIGNED_INT, (m.first + m.lods[k].first) * 4, n);
        this.stats.draws++;
      }
    }
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  }
  shadowMaps(W) {
    const gl = this.gl, S = W.set, n = Math.max(W.layers, S.shadows ? S.cascades : 1, 1), size = S.shadows ? S.shadowSize : 1;
    if (this.shadow && this.shadowSize === size && this.layers >= n) return;
    if (this.shadow) gl.deleteTexture(this.shadow);
    this.layers = n;
    this.shadowSize = size;
    this.shadow = gl.createTexture();
    const A = gl.TEXTURE_2D_ARRAY;
    this.bind(9, A, this.shadow);
    gl.texStorage3D(A, 1, gl.DEPTH_COMPONENT24, size, size, n);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(A, k, v);
  }
  target(w, h, fmt, filter) {
    const gl = this.gl, t = gl.createTexture(), f = gl.createFramebuffer();
    this.bind(15, gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter || gl.LINEAR], [gl.TEXTURE_MAG_FILTER, filter || gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    this.gone.push(() => {
      gl.deleteTexture(t);
      gl.deleteFramebuffer(f);
    });
    return { t, f, w, h };
  }
  size(w, h) {
    const key = [w, h, this.ao, this.post, this.msaa].join();
    if (key === this.sized) return;
    this.sized = key;
    const gl = this.gl;
    this.gone?.forEach((f) => f());
    this.gone = [];
    if (!this.post) return;
    const H = this.HDR[0], att = (f, a, t) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, a, gl.TEXTURE_2D, t, 0);
    };
    this.hdr = this.target(w, h, H);
    att(this.hdr.f, gl.COLOR_ATTACHMENT0, this.hdr.t);
    this.depth = this.target(w, h, gl.DEPTH_COMPONENT24, gl.NEAREST);
    att(this.hdr.f, gl.DEPTH_ATTACHMENT, this.depth.t);
    if (this.msaa > 1) {
      const f = this.ms = gl.createFramebuffer(), c = gl.createRenderbuffer(), z = gl.createRenderbuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      for (const [r, F, a] of [[c, H, gl.COLOR_ATTACHMENT0], [z, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, r);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(this.msaa, gl.getParameter(gl.MAX_SAMPLES)), F, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, r);
      }
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        gl.deleteFramebuffer(f);
        this.ms = null;
      }
      this.gone.push(() => {
        gl.deleteFramebuffer(f);
        gl.deleteRenderbuffer(c);
        gl.deleteRenderbuffer(z);
      });
    } else this.ms = null;
    const bw = Math.max(1, w >> 1), bh = Math.max(1, h >> 1), n = Math.max(1, Math.min(6, Math.floor(Math.log2(Math.min(bw, bh))) - 1));
    this.bloom = Array.from({ length: n }, (_, k) => {
      const t = this.target(Math.max(1, bw >> k), Math.max(1, bh >> k), H);
      att(t.f, gl.COLOR_ATTACHMENT0, t.t);
      return t;
    });
    if (this.ao) this.aoT = [0, 1].map(() => {
      const t = this.target(bw, bh, gl.R8);
      att(t.f, gl.COLOR_ATTACHMENT0, t.t);
      return t;
    });
  }
  full(p, z = 0) {
    const gl = this.gl;
    gl.uniform1f(p.u.Z, z);
    gl.bindVertexArray(this.empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  bake(W) {
    const gl = this.gl, p = this.prog("bake", bakeGLSL), C = gl.TEXTURE_CUBE_MAP, K = 6 * 256 * 256 / (4 * Math.PI);
    gl.bindBuffer(gl.UNIFORM_BUFFER, this.B.Sky);
    gl.bufferSubData(gl.UNIFORM_BUFFER, 0, W.skyData);
    gl.useProgram(p.id);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    const img = W.skyImage;
    if (img) {
      const t = gl.createTexture();
      this.bind(4, gl.TEXTURE_2D, t);
      if (img.half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, img.width, img.height, 0, gl.RGBA, gl.HALF_FLOAT, img.half);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    } else this.bind(4, gl.TEXTURE_2D, this.tex[W.white.id]);
    const go = (t, mip, size, b, src, lo, hi) => {
      this.bind(10, C, src);
      if (src) {
        gl.texParameteri(C, gl.TEXTURE_BASE_LEVEL, lo);
        gl.texParameteri(C, gl.TEXTURE_MAX_LEVEL, hi);
      }
      gl.viewport(0, 0, size, size);
      for (let f = 0; f < 6; f++) {
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, t, mip);
        gl.uniform4f(p.u.B, f, b[0], b[1], b[2]);
        this.full(p);
      }
    };
    go(this.source, 0, 256, [0, 0, img ? 1 : 0], this.irr, 0, 0);
    for (let k = 1; k < 8; k++) go(this.source, k, 256 >> k, [0, 2 / (256 >> k - 1), 4], this.source, k - 1, k - 1);
    for (let k = 0; k < 6; k++) go(this.spec, k, 128 >> k, [Math.max(roughForMip(k), 0.03), K, 2], this.source, 0, 7);
    go(this.irr, 0, 16, [0, K, 3], this.source, 0, 7);
    W.skyDirty = false;
  }
  // A scene layer of your own: give world.stage a paint(renderer, width, height) and the engine hands it the frame.
  frame(W, w, h) {
    const gl = this.gl;
    if (this.lost || gl.isContextLost()) return;
    if (W.stage) return W.stage.paint(this, w, h);
    const S = W.set, L = W.look, three = W.items > 0 || W.force3D;
    this.post = S.post && this.half;
    this.msaa = S.msaa;
    this.ao = this.post && S.ao && L.ao > 0 && !W.camera.ortho;
    const k = this.post ? S.scale || 1 : 1, rw = Math.max(2, Math.round(w * k)), rh = Math.max(2, Math.round(h * k));
    this.stats.draws = 0;
    for (const f of W.fns) if (f.on) f.run(W);
    if (three) {
      W.setup(rw, rh, true);
      W.sortBlend();
      this.sync(W);
      if (W.skyDirty) this.bake(W);
      this.shadowMaps(W);
      this.size(rw, rh);
      gl.bindBuffer(gl.UNIFORM_BUFFER, this.B.Frame);
      gl.bufferSubData(gl.UNIFORM_BUFFER, 0, W.frame);
      const t2 = gl.TEXTURE_2D, T2 = this.T, data = () => {
        this.bind(0, t2, T2.xf.id);
        this.bind(1, t2, T2.it.id);
        this.bind(2, t2, T2.mat.id);
        this.bind(3, t2, T2.pal.id);
      };
      data();
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.depthFunc(gl.LESS);
      this.bind(9, gl.TEXTURE_2D_ARRAY, null);
      if (W.viewCount > 1) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t2, null, 0);
        gl.drawBuffers([gl.NONE]);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1.6, 2);
        gl.viewport(0, 0, this.shadowSize, this.shadowSize);
        for (let i = 1; i < W.viewCount; i++) {
          const v = W.views[i];
          gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, this.shadow, 0, v.layer);
          gl.clear(gl.DEPTH_BUFFER_BIT);
          this.cull(W, v);
          data();
          this.draw(W, v, true);
        }
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, null, 0, 0);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
      }
      const out = this.post ? this.ms || this.hdr.f : null, c = W.background || W.fog.color;
      gl.bindFramebuffer(gl.FRAMEBUFFER, out);
      gl.viewport(0, 0, rw, rh);
      gl.clearColor(c[0], c[1], c[2], c[3] ?? 1);
      gl.clearDepth(1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      this.cull(W, W.views[0]);
      data();
      this.bind(9, gl.TEXTURE_2D_ARRAY, this.shadow);
      this.bind(10, gl.TEXTURE_CUBE_MAP, this.spec);
      this.bind(11, gl.TEXTURE_CUBE_MAP, this.irr);
      this.bind(12, t2, (T2.light || T2.mat).id);
      this.bind(13, t2, (T2.cell || T2.it).id);
      this.draw(W, W.views[0], false);
      this.extras(W);
      if (this.post) this.finish(W, w, h, rw, rh);
    } else {
      gl.bindVertexArray(null);
      for (const t of W.newTextures) this.texture(t);
      W.newTextures.length = 0;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      const c = W.background || [0, 0, 0, S.transparent ? 0 : 1];
      gl.clearColor(c[0], c[1], c[2], c[3] ?? 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    if (W.lists.length) this.overlay(W, w, h);
    gl.depthMask(true);
  }
  extras(W) {
    const gl = this.gl, S = W.set;
    gl.depthMask(false);
    gl.depthFunc(gl.LEQUAL);
    if (S.sky) {
      const p = this.prog("sky" + this.post, () => skyGLSL({ DIRECT: !this.post }));
      gl.useProgram(p.id);
      gl.disable(gl.CULL_FACE);
      this.bind(10, gl.TEXTURE_CUBE_MAP, this.source);
      this.full(p, 1);
      this.bind(10, gl.TEXTURE_CUBE_MAP, this.spec);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (W.blendRuns.length) {
      gl.bindVertexArray(null);
      let n = 0;
      for (const r of W.blendRuns) n += r.n;
      this.buffer("blend", gl.ARRAY_BUFFER, n * 4);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, W.blendIds, 0, n);
      for (const r of W.blendRuns) {
        const b = r.b, m = b.mesh, l = m.lods[0];
        this.use(W, b.flags, false, W.vp);
        this.set(b.texset, W);
        this.array(m.pool);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.B.blend.id);
        gl.vertexAttribIPointer(6, 1, gl.UNSIGNED_INT, 4, r.first * 4);
        gl.drawElementsInstanced(gl.TRIANGLES, l.count, gl.UNSIGNED_INT, (m.first + l.first) * 4, r.n);
      }
    }
    gl.disable(gl.CULL_FACE);
    if (W.partEnd > W.time) {
      const p = this.prog("part" + this.post, () => particleGLSL({ DIRECT: !this.post }));
      this.data("parts", W.parts, W.parts.length / 4, W.partLo * 4, W.partHi * 4 + 3, true);
      W.partLo = Infinity;
      W.partHi = -1;
      gl.useProgram(p.id);
      this.bind(0, gl.TEXTURE_2D, this.T.parts.id);
      this.quads(W.partMax);
      gl.drawElements(gl.TRIANGLES, W.partMax * 6, gl.UNSIGNED_INT, 0);
    }
    if (W.lineCount) {
      const p = this.prog("line" + this.post, () => lineGLSL({ DIRECT: !this.post }));
      this.data("lines", W.lines, W.lines.length / 4, 0, W.lineCount * 2 - 1, true);
      gl.useProgram(p.id);
      this.bind(0, gl.TEXTURE_2D, this.T.lines.id);
      if (W.linesOnTop) gl.disable(gl.DEPTH_TEST);
      this.quads(W.lineCount);
      gl.drawElements(gl.TRIANGLES, W.lineCount * 6, gl.UNSIGNED_INT, 0);
      gl.enable(gl.DEPTH_TEST);
    }
  }
  quads(n) {
    const gl = this.gl;
    gl.bindVertexArray(this.quadVao ||= gl.createVertexArray());
    if (n > this.quadN) {
      this.quadN = Math.max(n, this.quadN * 2, 1024);
      const I = new Uint32Array(this.quadN * 6);
      for (let i = 0, k = 0, v = 0; i < this.quadN; i++, v += 4) {
        I[k++] = v;
        I[k++] = v + 1;
        I[k++] = v + 2;
        I[k++] = v + 2;
        I[k++] = v + 1;
        I[k++] = v + 3;
      }
      this.quadBuf ||= gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.quadBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
    }
  }
  finish(W, w, h, rw, rh) {
    const gl = this.gl, L = W.look, t2 = gl.TEXTURE_2D;
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    if (this.ms) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.hdr.f);
      gl.blitFramebuffer(0, 0, rw, rh, 0, 0, rw, rh, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      if (this.ao) gl.blitFramebuffer(0, 0, rw, rh, 0, 0, rw, rh, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    }
    const run = (kind, out, src, P, P2, add) => {
      const p = this.prog("post" + kind, () => postGLSL({ [kind]: true }));
      gl.useProgram(p.id);
      gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.f : null);
      gl.viewport(0, 0, out ? out.w : w, out ? out.h : h);
      if (src) this.bind(4, t2, src.t);
      if (p.u.P) gl.uniform4fv(p.u.P, P);
      if (p.u.P2) gl.uniform4fv(p.u.P2, P2);
      if (add) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
      }
      this.full(p);
      gl.disable(gl.BLEND);
    }, B = this.bloom, n = B.length;
    if (this.ao) {
      this.bind(7, t2, this.depth.t);
      run("AO", this.aoT[0], null, [L.aoRadius, L.ao, 0, 180], [W.frame[23], W.frame[27], this.aoT[0].w, this.aoT[0].h]);
      run("AOBLUR", this.aoT[1], this.aoT[0]);
    }
    if (L.bloom > 0) {
      run("BRIGHT", B[0], this.hdr, [L.threshold, 0, 0, 0]);
      for (let k = 1; k < n; k++) run("DOWN", B[k], B[k - 1]);
      for (let k = n - 1; k > 0; k--) run("UP", B[k - 1], B[k], [1, 0, 0, 0], null, true);
    }
    this.bind(5, t2, B[0].t);
    this.bind(8, t2, this.ao ? this.aoT[1].t : this.tex[W.white.id]);
    run("FINAL", null, this.hdr, [L.bloom, L.vignette, L.grain, this.ao ? 1 : 0], [L.fringe * 0.01, L.sharpen, 0, 0]);
  }
  sheet(W) {
    const gl = this.gl, A = W.atlas, X = gl.TEXTURE_2D_ARRAY;
    if (!A.layers) A.layers = 1;
    if (!this.atlas || this.sheets < A.layers) {
      if (this.atlas) gl.deleteTexture(this.atlas);
      this.atlas = gl.createTexture();
      this.sheets = Math.max(A.layers, (this.sheets || 0) * 2);
      this.bind(4, X, this.atlas);
      gl.texStorage3D(X, 4, gl.RGBA8, A.size, A.size, this.sheets);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(X, k, v);
      A.uploads = [...A.sheets];
    } else this.bind(4, X, this.atlas);
    if (!A.uploads.length) return;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    let mip = false;
    for (const u of A.uploads) {
      gl.texSubImage3D(X, 0, u.x, u.y, u.layer, u.w, u.h, 1, gl.RGBA, gl.UNSIGNED_BYTE, u.source);
      mip ||= !u.glyph;
    }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    A.uploads.length = 0;
    if (mip) gl.generateMipmap(X);
  }
  overlay(W, w, h) {
    const gl = this.gl;
    gl.bindVertexArray(null);
    this.sheet(W);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const l of W.lists) {
      if (!l.n || l.hidden) continue;
      const sp = l.kind === "sprites", A = "l" + l.id, d = sp ? l.xfU ||= new Uint32Array(l.xf.buffer) : l.data, f = sp ? l.fixed : l.clips;
      gl.bindVertexArray(null);
      const a = this.data(A, d, d.length / 4, 0, l.dirty ? l.n * (sp ? 1 : 4) - 1 : -1, true), b = this.data(A + "f", f, f.length / 4, 0, l.fixedDirty ? f.length / 4 - 1 : -1, true);
      l.dirty = l.fixedDirty = false;
      const p = this.prog(sp ? "sprites" : "quads", sp ? spriteGLSL : quadGLSL);
      gl.useProgram(p.id);
      this.bind(0, gl.TEXTURE_2D, a);
      this.bind(1, gl.TEXTURE_2D, b);
      this.bind(4, gl.TEXTURE_2D_ARRAY, this.atlas);
      gl.bindBuffer(gl.UNIFORM_BUFFER, this.B.View2);
      gl.bufferSubData(gl.UNIFORM_BUFFER, 0, l.view(w, h));
      this.quads(l.n);
      gl.drawElements(gl.TRIANGLES, l.n * 6, gl.UNSIGNED_INT, 0);
    }
    gl.disable(gl.BLEND);
  }
  forget(l) {
    for (const k of ["l" + l.id, "l" + l.id + "f"]) if (this.T[k]) {
      this.gl.deleteTexture(this.T[k].id);
      delete this.T[k];
    }
  }
  done() {
    const gl = this.gl;
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, this.px ||= new Uint8Array(4));
    return Promise.resolve();
  }
  destroy() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
};

// src/thing.js
var Thing = class {
  constructor(app, e) {
    this.app = app;
    this.W = app.world;
    this.e = e;
    this.k = e * 8;
    this.items = [];
    this.l = null;
    this.up = null;
    this.kids = null;
    this._r = [0, 0, 0];
    this.b = null;
    this.events = null;
    this.gone = false;
    this.name = "";
  }
  // position (relative to the parent, if it has one)
  get x() {
    return this.l ? this.l[0] : this.W.xf[this.k];
  }
  set x(v) {
    this.l ? this.l[0] = v : (this.W.xf[this.k] = v, this.W.touch(this.e));
    if (this.b) this.b.moved = true;
  }
  get y() {
    return this.l ? this.l[1] : this.W.xf[this.k + 1];
  }
  set y(v) {
    this.l ? this.l[1] = v : (this.W.xf[this.k + 1] = v, this.W.touch(this.e));
    if (this.b) this.b.moved = true;
  }
  get z() {
    return this.l ? this.l[2] : this.W.xf[this.k + 2];
  }
  set z(v) {
    this.l ? this.l[2] = v : (this.W.xf[this.k + 2] = v, this.W.touch(this.e));
    if (this.b) this.b.moved = true;
  }
  get scale() {
    return this.l ? this.l[3] : this.W.xf[this.k + 3];
  }
  set scale(v) {
    this.l ? this.l[3] = v : (this.W.xf[this.k + 3] = v, this.W.touch(this.e));
  }
  at(x, y, z) {
    this.x = x;
    this.y = y;
    this.z = z;
    return this;
  }
  get pos() {
    return [this.x, this.y, this.z];
  }
  set pos(p) {
    Array.isArray(p) ? this.at(p[0], p[1], p[2]) : this.at(p.x, p.y, p.z);
  }
  get world() {
    const f = this.W.xf, k = this.k;
    return [f[k], f[k + 1], f[k + 2]];
  }
  // position in the world, whatever the parent
  // turning, in radians
  get turnX() {
    return this.r[0];
  }
  set turnX(v) {
    this.r[0] = v;
    this.wr();
  }
  get turnY() {
    return this.r[1];
  }
  set turnY(v) {
    const r = this._r ||= quat.toEuler(this.q);
    r[1] = v;
    if (this.l !== null || r[0] !== 0 || r[2] !== 0) return this.wr();
    const a = this.W.xf, k = this.k;
    a[k + 4] = 0;
    a[k + 5] = v - Math.floor(v * 0.15915494309189535) * 6.283185307179586;
    a[k + 6] = 0;
    a[k + 7] = 2;
    this.W.touch(this.e);
    if (this.b !== null) this.b.moved = true;
  }
  get turnZ() {
    return this.r[2];
  }
  set turnZ(v) {
    this.r[2] = v;
    this.wr();
  }
  get r() {
    return this._r ||= quat.toEuler(this.q);
  }
  wr() {
    const r = this._r, a = this.l || this.W.xf, k = this.l ? 4 : this.k + 4;
    if (r[0] || r[2]) {
      const q = quat.euler(r[0], r[1], r[2]);
      a[k] = q[0];
      a[k + 1] = q[1];
      a[k + 2] = q[2];
      a[k + 3] = q[3];
    } else {
      a[k] = 0;
      a[k + 2] = 0;
      a[k + 1] = r[1] - Math.floor(r[1] * 0.15915494309189535) * 6.283185307179586;
      a[k + 3] = 2;
    }
    if (!this.l) this.W.touch(this.e);
    if (this.b) this.b.moved = true;
  }
  get q() {
    const a = this.l || this.W.xf, k = this.l ? 4 : this.k + 4;
    return a[k + 3] > 1.5 ? [0, Math.sin(a[k + 1] / 2), 0, Math.cos(a[k + 1] / 2)] : [a[k], a[k + 1], a[k + 2], a[k + 3]];
  }
  set q(q) {
    const a = this.l || this.W.xf, k = this.l ? 4 : this.k + 4;
    a[k] = q[0];
    a[k + 1] = q[1];
    a[k + 2] = q[2];
    a[k + 3] = q[3];
    this._r = null;
    if (!this.l) this.W.touch(this.e);
    if (this.b) this.b.moved = true;
  }
  turn(x = 0, y = 0, z = 0) {
    this.q = quat.normalize(quat.mul(this.q, quat.euler(x, y, z)));
    return this;
  }
  spin(axis, a) {
    this.q = quat.normalize(quat.mul(quat.axis(axis, a), this.q));
    return this;
  }
  face(t, flat = false) {
    const p = Array.isArray(t) ? t : t.world || [t.x, t.y ?? this.y, t.z], w = this.world, d = [p[0] - w[0], flat ? 0 : p[1] - w[1], p[2] - w[2]];
    if (Math.hypot(...d) > 1e-6) {
      if (flat) {
        this._r = [0, 0, 0];
        this.turnY = Math.atan2(d[0], d[2]);
      } else this.q = quat.look(d);
    }
    return this;
  }
  // +z ends up pointing at the target
  get forward() {
    return quat.rotate(this.q, [0, 0, 1]);
  }
  get right() {
    return quat.rotate(this.q, [-1, 0, 0]);
  }
  move(forward = 0, right = 0, up = 0) {
    const f = this.forward, r = this.right;
    return this.at(this.x + f[0] * forward + r[0] * right, this.y + f[1] * forward + r[1] * right + up, this.z + f[2] * forward + r[2] * right);
  }
  distanceTo(o) {
    const a = this.world, b = Array.isArray(o) ? o : o.world || [o.x, o.y, o.z];
    return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  }
  // look
  get size() {
    const i = this.items[0] * 8, f = this.W.itF;
    return this.items.length ? [f[i], f[i + 1], f[i + 2]] : [1, 1, 1];
  }
  set size(s) {
    s = Array.isArray(s) ? s : [s, s, s];
    for (const i of this.items) {
      this.W.itF.set(s, i * 8);
      this.W.touchItem(i);
    }
  }
  get color() {
    return this._c || "#fff";
  }
  set color(c) {
    this._c = c;
    const v = color(c);
    this.tint([v[0], v[1], v[2], v[3] * (this._a ?? 1)]);
  }
  get alpha() {
    return this._a ?? 1;
  }
  set alpha(a) {
    this._a = a;
    const v = color(this._c);
    this.tint([v[0], v[1], v[2], v[3] * a]);
  }
  tint(v) {
    const c = pack8(v), W = this.W;
    for (const i of this.items) {
      W.it[i * 8 + 6] = c;
      W.touchItem(i);
      if (v[3] < 0.999 && !W.batches[W.it[i * 8 + 4] & 65535].blend) W.itemMaterial(i, this.app.seeThrough(W.itemMat[i]));
    }
  }
  get material() {
    return this.W.itemMat[this.items[0]];
  }
  set material(m) {
    for (const i of this.items) this.W.itemMaterial(i, m);
  }
  paint(props2) {
    const { color: c, alpha: a, ...rest } = props2;
    if (Object.keys(rest).length) {
      for (const i of this.items) {
        const m = this.W.itemMat[i];
        this.W.itemMaterial(i, this.app.materialFor({ ...diff(m), ...rest }));
      }
    }
    if (c != null) this.color = c;
    if (a != null) this.alpha = a;
    return this;
  }
  get visible() {
    return this._v !== false;
  }
  set visible(v) {
    this._v = v;
    for (const i of this.items) this.W.itemFlags(i, v ? 1 : 0, v ? 0 : 1);
    if (this.kids) for (const k of this.kids) k.visible = v;
  }
  get shadow() {
    return this._sh !== false;
  }
  set shadow(v) {
    this._sh = v;
    for (const i of this.items) this.W.itemFlags(i, v ? 2 : 0, v ? 0 : 2);
  }
  // family: children move with their parent
  add(child, x, y, z) {
    child.up?.kids?.delete(child);
    if (!child.l) {
      const f = this.W.xf, k = child.k;
      child.l = new Float64Array(8);
      for (let i = 0; i < 8; i++) child.l[i] = f[k + i];
    }
    child.up = this;
    (this.kids ||= /* @__PURE__ */ new Set()).add(child);
    if (x !== void 0) child.at(x, y ?? 0, z ?? 0);
    this.app.family.add(child);
    this.app.familyOrder = null;
    return child;
  }
  detach() {
    if (!this.up) return this;
    this.settle();
    this.up.kids.delete(this);
    this.up = null;
    this.l = null;
    this._r = null;
    this.app.family.delete(this);
    this.app.familyOrder = null;
    return this;
  }
  hold(boneName, child, x = 0, y = 0, z = 0) {
    this.add(child, x, y, z);
    child.boneOf = boneName;
    return child;
  }
  // put something in a character's hand
  settle() {
    const f = this.W.xf, l = this.l, c = this.k;
    let p, s, Q;
    if (this.boneOf) {
      const b = this.up.bone(this.boneOf);
      p = [b.x, b.y, b.z];
      s = b.scale;
      Q = b.q;
    } else {
      const k = this.up.k;
      p = [f[k], f[k + 1], f[k + 2]];
      s = f[k + 3];
      Q = f[k + 7] > 1.5 ? [0, Math.sin(f[k + 5] / 2), 0, Math.cos(f[k + 5] / 2)] : [f[k + 4], f[k + 5], f[k + 6], f[k + 7]];
    }
    const v = quat.rotate(Q, [l[0] * s, l[1] * s, l[2] * s]), q = quat.mul(Q, l[7] > 1.5 ? [0, Math.sin(l[5] / 2), 0, Math.cos(l[5] / 2)] : [l[4], l[5], l[6], l[7]]);
    f[c] = p[0] + v[0];
    f[c + 1] = p[1] + v[1];
    f[c + 2] = p[2] + v[2];
    f[c + 3] = s * l[3];
    f[c + 4] = q[0];
    f[c + 5] = q[1];
    f[c + 6] = q[2];
    f[c + 7] = q[3];
    this.W.touch(this.e);
  }
  // events: tap, press, release, over, out, hit, leave, end
  on(name, fn) {
    (this.events ||= {})[name] = fn;
    if (/tap|press|release|over|out/.test(name)) this.app.input.tappable = true;
    return this;
  }
  fire(name, ...a) {
    this.events?.[name]?.(...a);
  }
  tween(to, o) {
    return this.app.tween(this, to, o);
  }
  // animation (models with clips)
  get clips() {
    return this.model?.clips ? [...this.model.clips.keys()] : [];
  }
  play(name, o = {}) {
    const M = this.model;
    if (!M?.clips?.size) return this;
    let c = M.clips.get(name);
    if (!c) {
      const want = String(name).toLowerCase();
      c = [...M.clips.values()].find((k) => k.name.toLowerCase() === want) || [...M.clips.values()].find((k) => k.name.toLowerCase().includes(want));
      if (!c) {
        console.warn(`Tachyon: no animation "${name}". This model has ${this.clips.join(", ")}.`);
        return this;
      }
    }
    const a = this.anim, t = this.W.time;
    if (a.clip === c && a.loop && !o.restart) {
      if (o.speed && o.speed !== a.speed) this.speed = o.speed;
      return this;
    }
    const fade = o.fade ?? 0.2;
    a.from = a.clip && fade > 0 ? { clip: a.clip, start: a.start, speed: a.speed, loop: a.loop } : null;
    a.clip = c;
    a.start = t - (o.from || 0) / (o.speed || 1);
    a.speed = o.speed ?? 1;
    a.loop = o.loop !== false;
    a.fade = fade;
    a.fadeStart = t;
    this.playing = c.name;
    this.W.animDirty = true;
    clearTimeout(this._end);
    this.ends = a.loop ? 0 : t + c.duration / a.speed;
    if (this.ends) this.app.ending.add(this);
    return this;
  }
  set speed(s) {
    const a = this.anim, t = this.W.time;
    if (!a) return;
    a.start = t - (t - a.start) * a.speed / Math.max(s, 1e-4);
    a.speed = s;
    this.W.animDirty = true;
  }
  get speed() {
    return this.anim?.speed ?? 1;
  }
  bone(name) {
    const M = this.model, S = M?.skin, w = this.world, f = this.W.xf, sc = f[this.k + 3], Q = this.up || f[this.k + 7] <= 1.5 ? [f[this.k + 4], f[this.k + 5], f[this.k + 6], f[this.k + 7]] : [0, Math.sin(f[this.k + 5] / 2), 0, Math.cos(f[this.k + 5] / 2)];
    if (!S) return { x: w[0], y: w[1], z: w[2], q: Q, scale: sc };
    let j = S.names.indexOf(name);
    if (j < 0) j = S.names.findIndex((n) => n.toLowerCase().includes(String(name).toLowerCase()));
    if (j < 0) {
      if (!(S.told ||= /* @__PURE__ */ new Set()).has(name)) {
        S.told.add(name);
        console.warn(`Tachyon: no bone "${name}". Bones: ${S.names.slice(0, 60).join(", ")}`);
      }
      j = 0;
    }
    const a = this.anim, c = a.clip, C = this.W.clips, J = a.joints * 12, last = Math.max(c.frames - 1, 1);
    let fr2 = (this.W.time - a.start) * c.fps * a.speed;
    fr2 = a.loop ? fr2 - Math.floor(fr2 / last) * last : Math.max(0, Math.min(fr2, c.frames - 1));
    const k = Math.floor(fr2), i = c.at * 4 + k * J + j * 12, e = c.at * 4 + Math.min(k + 1, c.frames - 1) * J + j * 12, t = fr2 - k, m = new Float64Array(12);
    for (let n = 0; n < 12; n++) m[n] = C[i + n] + (C[e + n] - C[i + n]) * t;
    const B = S.bind[j], r = [0, 1, 2].map((y) => [0, 1, 2, 3].map((x) => m[y * 4] * B[x] + m[y * 4 + 1] * B[4 + x] + m[y * 4 + 2] * B[8 + x] + (x === 3 ? m[y * 4 + 3] : 0))), ax = [0, 1, 2].map((x) => [r[0][x], r[1][x], r[2][x]]), l = ax.map((v) => Math.hypot(...v) || 1), q = quat.fromAxes(...ax.map((v, n) => v.map((z) => z / l[n]))), p = quat.rotate(Q, [r[0][3] * sc, r[1][3] * sc, r[2][3] * sc]);
    return { x: w[0] + p[0], y: w[1] + p[1], z: w[2] + p[2], q: quat.mul(Q, q), scale: sc };
  }
  // physics shortcuts (need body: ... and app.physics)
  get body() {
    return this.b;
  }
  push(x, y, z) {
    this.b?.push(x, y, z);
    return this;
  }
  hop(v) {
    this.b?.hop(v);
    return this;
  }
  get velocity() {
    return this.b?.velocity || { x: 0, y: 0, z: 0 };
  }
  set velocity(v) {
    if (this.b) this.b.velocity = v;
  }
  remove() {
    if (this.gone) return;
    this.gone = true;
    if (this.kids) for (const k of [...this.kids]) k.remove();
    this.up?.kids?.delete(this);
    const A = this.app, W = this.W;
    A.family.delete(this);
    A.familyOrder = null;
    A.ending.delete(this);
    this.b?.remove();
    for (const i of this.items) W.removeItem(i);
    if (this.anim) {
      const a = this.anim;
      W.anims.splice(W.anims.indexOf(a), 1);
      W.freeJoints.push({ at: a.at, n: a.joints });
      W.animDirty = true;
    }
    W.freeEntity(this.e);
    A.byEntity.delete(this.e);
    A.unlink?.(this);
    this.items = [];
  }
};
var diff = (m) => {
  const o = {};
  for (const k in m.v) o[k] = m.v[k];
  return o;
};
var Group = class {
  constructor(app, n, parts, init, o = {}) {
    const W = this.W = app.world;
    this.app = app;
    this.n = n;
    W.ents = Math.ceil(W.ents / 64) * 64;
    this.first = W.entities(Math.ceil(n / 64) * 64);
    this.itemSets = parts.map((p) => W.itemsFor(this.first, n, p.mesh, p.mat, 4294967295, o.shadow === false ? 1 : 3));
    this.extra = {};
    const s = {}, base2 = {}, f = W.xf;
    this.first8 = this.first * 8;
    for (let i = 0; i < n; i++) {
      for (const k2 in s) if (!(k2 in this.extra)) delete s[k2];
      s.x = s.y = s.z = s.turnX = s.turnY = s.turnZ = 0;
      s.scale = 1;
      s.size = null;
      s.color = null;
      s.alpha = 1;
      s.i = i;
      s.n = n;
      init?.(s, i);
      const k = this.first8 + i * 8;
      f[k] = s.x;
      f[k + 1] = s.y;
      f[k + 2] = s.z;
      f[k + 3] = s.scale;
      if (s.turnX || s.turnZ) f.set(quat.euler(s.turnX, s.turnY, s.turnZ), k + 4);
      else if (s.turnY) {
        f[k + 4] = f[k + 6] = 0;
        f[k + 5] = s.turnY;
        f[k + 7] = 2;
      }
      if (s.color != null || s.alpha < 1) {
        const c = color(s.color), v = pack8([c[0], c[1], c[2], c[3] * s.alpha]);
        for (const a of this.itemSets) W.it[(a + i) * 8 + 6] = v;
      }
      if (s.size) {
        const z = Array.isArray(s.size) ? s.size : [s.size, s.size, s.size];
        for (const a of this.itemSets) W.itF.set(z, (a + i) * 8);
      }
      for (const p in s) if (!/^(x|y|z|scale|size|color|alpha|i|n)$/.test(p) && typeof s[p] === "number" && (!/^turn/.test(p) || s[p])) (this.extra[p] ||= new Float32Array(n))[i] = s[p];
    }
    W.touchRange(this.first, this.first + n - 1);
  }
  update(fn, o = {}) {
    this.stop();
    this.motion = new Motion(this.W, fn, { base: this.first, n: this.n, itemBase: this.itemSets[0], names: Object.keys(this.extra), init: this.extra, values: o.values, on: o.on });
    if (this.extra.turnY || this.extra.turnX || this.extra.turnZ) {
      const t = this.motion.turn = new Float32Array(this.n * 3);
      for (let i = 0; i < this.n; i++) {
        t[i * 3] = this.extra.turnX?.[i] || 0;
        t[i * 3 + 1] = this.extra.turnY?.[i] || 0;
        t[i * 3 + 2] = this.extra.turnZ?.[i] || 0;
      }
    }
    this.W.fns.push(this.motion);
    return this;
  }
  set(values) {
    Object.assign(this.motion.given, values);
    this.motion.sync();
    return this;
  }
  // numbers your update function reads as its 4th argument
  stop() {
    if (this.motion) {
      this.W.fns.splice(this.W.fns.indexOf(this.motion), 1);
      this.motion = null;
    }
    return this;
  }
  each(fn) {
    const W = this.W, me = this, o = { get x() {
      return W.xf[o.k];
    }, set x(v) {
      W.xf[o.k] = v;
    }, get y() {
      return W.xf[o.k + 1];
    }, set y(v) {
      W.xf[o.k + 1] = v;
    }, get z() {
      return W.xf[o.k + 2];
    }, set z(v) {
      W.xf[o.k + 2] = v;
    }, get scale() {
      return W.xf[o.k + 3];
    }, set scale(v) {
      W.xf[o.k + 3] = v;
    }, set turnY(v) {
      const f = W.xf, k = o.k;
      f[k + 4] = f[k + 6] = 0;
      f[k + 5] = v;
      f[k + 7] = 2;
    }, set color(c) {
      const v = pack8(color(c));
      for (const a of me.itemSets) {
        W.it[(a + o.i) * 8 + 6] = v;
        W.touchItem(a + o.i);
      }
    }, set visible(v) {
      for (const a of me.itemSets) W.itemFlags(a + o.i, v ? 1 : 0, v ? 0 : 1);
    }, i: 0, k: 0 };
    for (let i = 0; i < this.n; i++) {
      o.i = i;
      o.k = this.first8 + i * 8;
      fn(o, i);
    }
    W.touchRange(this.first, this.first + this.n - 1);
    return this;
  }
  set visible(v) {
    for (const a of this.itemSets) for (let i = 0; i < this.n; i++) this.W.itemFlags(a + i, v ? 1 : 0, v ? 0 : 1);
  }
  remove() {
    this.stop();
    for (const a of this.itemSets) for (let i = 0; i < this.n; i++) this.W.removeItem(a + i);
    if (this.pals) {
      for (const a of this.pals) {
        this.W.anims.splice(this.W.anims.indexOf(a), 1);
        this.W.freeJoints.push({ at: a.at, n: a.joints });
      }
      this.W.animDirty = true;
    }
  }
};
var Light = class {
  constructor(app, o) {
    this.app = app;
    Object.assign(this, { type: o.dir || o.angle || o.at ? "spot" : "point", x: 0, y: 3, z: 0, _col: "#fff", power: 10, radius: 12, angle: 0.6, soft: 0.4, dir: [0, -1, 0], shadow: false, on: true, up: null, off: [0, 0, 0] });
    for (const k in o) this[k] = o[k];
  }
  get color() {
    return this._col;
  }
  set color(c) {
    this._col = c;
    this._c = null;
  }
  set at(t) {
    const p = Array.isArray(t) ? t : [t.x, t.y, t.z];
    this.type = "spot";
    this.dir = norm([p[0] - this.x, p[1] - this.y, p[2] - this.z]);
  }
  follow(thing, x = 0, y = 0, z = 0) {
    this.up = thing;
    this.off = [x, y, z];
    this.dir0 = this.dir;
    return this;
  }
  settle() {
    const t = this.up;
    if (t.gone) {
      this.remove();
      return;
    }
    const f = t.W.xf, k = t.k, Q = f[k + 7] > 1.5 ? [0, Math.sin(f[k + 5] / 2), 0, Math.cos(f[k + 5] / 2)] : [f[k + 4], f[k + 5], f[k + 6], f[k + 7]], p = quat.rotate(Q, this.off);
    this.x = f[k] + p[0];
    this.y = f[k + 1] + p[1];
    this.z = f[k + 2] + p[2];
    if (this.type === "spot") this.dir = quat.rotate(Q, this.dir0);
  }
  remove() {
    const l = this.app.world.lights, i = l.indexOf(this);
    if (i >= 0) l.splice(i, 1);
  }
};

// src/shapes.js
var grid = (w, h, at, flip) => {
  const p = [], n = [], uv = [], i = [];
  for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) {
    const [a, b] = at(x / w, y / h);
    p.push(...a);
    n.push(...b);
    uv.push(x / w, y / h);
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = y * (w + 1) + x, b = a + w + 1;
    flip ? i.push(a, b, a + 1, a + 1, b, b + 1) : i.push(a, a + 1, b, a + 1, b + 1, b);
  }
  return { p, n, uv, i };
};
var join = (...g) => {
  const o = { p: [], n: [], uv: [], i: [] };
  for (const q of g) {
    const b = o.p.length / 3;
    for (const v of q.p) o.p.push(v);
    for (const v of q.n) o.n.push(v);
    for (const v of q.uv) o.uv.push(v);
    for (const v of q.i) o.i.push(v + b);
  }
  return o;
};
var lods = (make, list, at) => {
  const g = make(...list[0]);
  g.lods = list.slice(1).map((l) => make(...l));
  g.lodAt = at || [0.3, 0.1, 0.03];
  return g;
};
var TAU = Math.PI * 2;
var shapes = {
  box(round = 0, seg = 4) {
    if (round > 0) return lods((s) => shapes._box(Math.min(round, 0.5), s), [[seg], [2], [1]], [0.22, 0.06, 0.02]);
    return shapes._box(0, 0);
  },
  _box(r, seg) {
    const o = { p: [], n: [], uv: [], i: [] }, n = r ? seg * 2 + 1 : 1, h = 0.5 - r;
    for (let f = 0; f < 6; f++) {
      const ax = f >> 1, s = f & 1 ? 1 : -1, b = o.p.length / 3;
      for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) {
        const at = (k) => {
          if (!r) return k / n - 0.5;
          const lo = k <= seg;
          return (lo ? -h : h) + (lo ? -1 + k / seg : (k - seg - 1) / seg) * r;
        }, p = [0, 0, 0];
        p[ax] = s * 0.5;
        p[(ax + 1) % 3] = at(x);
        p[(ax + 2) % 3] = at(y);
        const u = ax === 0 ? [0.5 - s * p[2], 0.5 - p[1]] : ax === 1 ? [p[0] + 0.5, 0.5 + s * p[2]] : [0.5 + s * p[0], 0.5 - p[1]];
        let m = [0, 0, 0];
        m[ax] = s;
        if (r) {
          const c = p.map((q) => Math.max(-h, Math.min(h, q)));
          m = norm([p[0] - c[0], p[1] - c[1], p[2] - c[2]]);
          for (let k = 0; k < 3; k++) p[k] = c[k] + m[k] * r;
        }
        o.p.push(...p);
        o.n.push(...m);
        o.uv.push(...u);
      }
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const a = b + y * (n + 1) + x, d = a + n + 1;
        s > 0 ? o.i.push(a, a + 1, d, a + 1, d + 1, d) : o.i.push(a, d, a + 1, a + 1, d, d + 1);
      }
    }
    return o;
  },
  // a box of real size [w, h, d] whose rounded edges keep the same width all round. It comes back one unit big, ready to be given that size.
  bevel([w, h, d], r = 0.1) {
    const S = [w, h, d], q = Math.min(r, w / 2, h / 2, d / 2), m = (k) => {
      const g = shapes._box(0.25, k);
      for (let i = 0; i < g.p.length; i += 3) {
        const n = [0, 1, 2].map((j) => g.n[i + j]), z = norm(n.map((v, j) => v * S[j]));
        for (let j = 0; j < 3; j++) {
          const c = Math.sign(g.p[i + j] - n[j] * 0.25);
          g.p[i + j] = (c * (S[j] / 2 - q) + n[j] * q) / S[j];
          g.n[i + j] = z[j];
        }
      }
      return g;
    };
    return lods(m, [[3], [1]], [0.05]);
  },
  facet(g) {
    const p = [], n = [], uv = [], c = [], i = [];
    for (let t = 0; t < g.i.length; t += 3) {
      const [a, b, d] = [0, 1, 2].map((k) => [0, 1, 2].map((j) => g.p[g.i[t + k] * 3 + j])), u = b.map((v2, j) => v2 - a[j]), v = d.map((x, j) => x - a[j]), m = norm([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]);
      for (let k = 0; k < 3; k++) {
        const e = g.i[t + k];
        p.push(g.p[e * 3], g.p[e * 3 + 1], g.p[e * 3 + 2]);
        n.push(...m);
        uv.push(g.uv ? g.uv[e * 2] : 0, g.uv ? g.uv[e * 2 + 1] : 0);
        if (g.c) c.push(...[0, 1, 2, 3].map((j) => g.c[e * 4 + j]));
        i.push(i.length);
      }
    }
    return { p, n, uv, i, ...g.c ? { c } : {} };
  },
  // flat faces, for a low-poly look
  sphere(w = 40, h = 26) {
    const m = (w2, h2) => grid(w2, h2, (u, v) => {
      const t = v * Math.PI, a = u * TAU, n = [Math.sin(t) * Math.cos(a), Math.cos(t), -Math.sin(t) * Math.sin(a)];
      return [n.map((q) => q * 0.5), n];
    }, true);
    return lods(m, [[w, h], [w >> 1, h >> 1], [Math.max(8, w >> 2), Math.max(5, h >> 2)], [6, 4]]);
  },
  capsule(height = 2, seg = 28) {
    const c = Math.max(0, height / 2 - 0.5), m = (s) => {
      const r = Math.max(3, s >> 2);
      return grid(s, r * 2 + 1, (u, v) => {
        const k = Math.round(v * (r * 2 + 1)), top = k <= r, t = (top ? k / r : 1 + (k - r - 1) / r) * Math.PI / 2, a = u * TAU, n = [Math.sin(t) * Math.cos(a), Math.cos(t), -Math.sin(t) * Math.sin(a)];
        return [[n[0] * 0.5, n[1] * 0.5 + (top ? c : -c), n[2] * 0.5], n];
      }, true);
    };
    return lods(m, [[seg], [16], [8]]);
  },
  cylinder(seg = 36, top = 1) {
    const m = (s) => {
      const k = 1 - top, side = grid(s, 1, (u, v) => {
        const a = u * TAU, c = Math.cos(a), d = -Math.sin(a), r = (v ? 1 : top) * 0.5;
        return [[c * r, 0.5 - v, d * r], norm([c, k * 0.5, d])];
      }, true), cap = (y, r) => {
        const o = { p: [0, y * 0.5, 0], n: [0, y, 0], uv: [0.5, 0.5], i: [] };
        for (let i = 0; i <= s; i++) {
          const a = i / s * TAU;
          o.p.push(Math.cos(a) * r * 0.5, y * 0.5, -Math.sin(a) * r * 0.5);
          o.n.push(0, y, 0);
          o.uv.push(0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5 * y);
          if (i) y > 0 ? o.i.push(0, i, i + 1) : o.i.push(0, i + 1, i);
        }
        return o;
      };
      return join(side, ...top > 0 ? [cap(1, top)] : [], cap(-1, 1));
    };
    return lods(m, [[seg], [18], [8]]);
  },
  cone(seg = 36) {
    return shapes.cylinder(seg, 0);
  },
  torus(tube = 0.16, a = 56, b = 22) {
    const R = 0.5 - tube, m = (a2, b2) => grid(a2, b2, (u, v) => {
      const s = u * TAU, w = v * TAU, n = [Math.cos(w) * Math.cos(s), Math.sin(w), -Math.cos(w) * Math.sin(s)];
      return [[R * Math.cos(s) + tube * n[0], tube * n[1], -R * Math.sin(s) + tube * n[2]], n];
    }, false);
    return lods(m, [[a, b], [28, 12], [14, 7]]);
  },
  plane(seg = 1) {
    return grid(seg, seg, (u, v) => [[u - 0.5, 0, v - 0.5], [0, 1, 0]], true);
  },
  card() {
    return { p: [-0.5, 0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, 0.5, -0.5, 0], n: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], uv: [0, 0, 1, 0, 0, 1, 1, 1], i: [0, 2, 1, 1, 2, 3] };
  },
  ground(size = 100, seg = 100, height = () => 0) {
    const n = seg + 1, p = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), N = new Float32Array(n * n * 3), i = new Uint32Array(seg * seg * 6), s = size / seg;
    let k = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, k++) {
      const a = x * s - size / 2, b = y * s - size / 2, h = height(a, b), e = s * 0.5;
      p[k * 3] = a;
      p[k * 3 + 1] = h;
      p[k * 3 + 2] = b;
      uv[k * 2] = x / seg;
      uv[k * 2 + 1] = y / seg;
      const q = norm([height(a - e, b) - height(a + e, b), 2 * e, height(a, b - e) - height(a, b + e)]);
      N.set(q, k * 3);
    }
    k = 0;
    for (let y = 0; y < seg; y++) for (let x = 0; x < seg; x++) {
      const a = y * n + x, b = a + n;
      i[k++] = a;
      i[k++] = b;
      i[k++] = a + 1;
      i[k++] = a + 1;
      i[k++] = b;
      i[k++] = b + 1;
    }
    return { p, n: N, uv, i };
  },
  tube(path, radius = 0.1, seg = 10, closed = false) {
    const m = path.length, T2 = path.map((p, i) => {
      const a = path[closed ? (i + m - 1) % m : Math.max(0, i - 1)], b = path[closed ? (i + 1) % m : Math.min(m - 1, i + 1)];
      return norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    });
    let u = Math.abs(T2[0][1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const U = T2.map((t) => {
      const d = u[0] * t[0] + u[1] * t[1] + u[2] * t[2];
      return u = norm([u[0] - t[0] * d, u[1] - t[1] * d, u[2] - t[2] * d]);
    }), rows = closed ? m : m - 1;
    return grid(seg, rows, (s, v) => {
      const i = Math.round(v * rows) % m, t = T2[i], a = U[i], b = [t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]], w = s * TAU, c = Math.cos(w), d = Math.sin(w), n = [a[0] * c + b[0] * d, a[1] * c + b[1] * d, a[2] * c + b[2] * d], r = typeof radius === "function" ? radius(v) : radius, p = path[i];
      return [[p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r], n];
    }, false);
  },
  lathe(outline, seg = 32) {
    if (outline[0][1] < outline[outline.length - 1][1]) outline = [...outline].reverse();
    return grid(seg, outline.length - 1, (u, v) => {
      const k = Math.round(v * (outline.length - 1)), a = u * TAU, [r, y] = outline[k], p = outline[Math.max(0, k - 1)], q = outline[Math.min(outline.length - 1, k + 1)], n = norm([p[1] - q[1], q[0] - p[0], 0]);
      return [[r * Math.cos(a), y, -r * Math.sin(a)], [n[0] * Math.cos(a), n[1], -n[0] * Math.sin(a)]];
    }, true);
  },
  // [[radius, height], ...] from top to bottom
  extrude(points, depth = 1) {
    const n = points.length, o = { p: [], n: [], uv: [], i: [] }, tri = ears(points);
    for (const s of [1, -1]) {
      const b = o.p.length / 3;
      for (const [x, y] of points) {
        o.p.push(x, y, s * depth / 2);
        o.n.push(0, 0, s);
        o.uv.push(x, -y);
      }
      for (let k = 0; k < tri.length; k += 3) s > 0 ? o.i.push(b + tri[k], b + tri[k + 1], b + tri[k + 2]) : o.i.push(b + tri[k], b + tri[k + 2], b + tri[k + 1]);
    }
    for (let k = 0; k < n; k++) {
      const a = points[k], c = points[(k + 1) % n], m = norm([c[1] - a[1], a[0] - c[0], 0]), b = o.p.length / 3;
      for (const [q, z] of [[a, 1], [c, 1], [a, -1], [c, -1]]) {
        o.p.push(q[0], q[1], z * depth / 2);
        o.n.push(...m);
        o.uv.push(q === a ? 0 : 1, z > 0 ? 0 : 1);
      }
      o.i.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
    return o;
  },
  join
};
function ears(p) {
  const n = p.length, V3 = p.map((_, i) => i), out = [];
  const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (p.reduce((s, a, i) => s + a[0] * p[(i + 1) % n][1] - a[1] * p[(i + 1) % n][0], 0) < 0) V3.reverse();
  let guard = n * n;
  while (V3.length > 3 && guard--) {
    for (let i = 0; i < V3.length; i++) {
      const a = V3[(i + V3.length - 1) % V3.length], b = V3[i], c = V3[(i + 1) % V3.length];
      if (area(p[a], p[b], p[c]) <= 1e-9) continue;
      if (V3.some((k) => k !== a && k !== b && k !== c && area(p[a], p[b], p[k]) >= 0 && area(p[b], p[c], p[k]) >= 0 && area(p[c], p[a], p[k]) >= 0)) continue;
      out.push(a, b, c);
      V3.splice(i, 1);
      break;
    }
  }
  out.push(...V3.slice(0, 3));
  return out;
}

// src/camera.js
var Camera = class {
  constructor(app) {
    this.app = app;
    this.x = 0;
    this.y = 4;
    this.z = 9;
    this.target = [0, 0, 0];
    this.fov = 55;
    this.near = 0.1;
    this.far = 1e3;
    this.ortho = 0;
    this.roll = 0;
    this.mode = null;
    this.yaw = 0;
    this.tilt = 0.3;
    this.dist = 9;
    this.kick = 0;
    this.kickT = 0;
    this.push = [0, 0, 0];
  }
  at(x, y, z) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.mode = null;
    return this;
  }
  look(x, y, z) {
    this.target = Array.isArray(x) ? [...x] : typeof x === "object" ? [...x.world] : [x, y, z];
    this.mode = this.mode === "free" ? this.mode : null;
    return this;
  }
  // drag to turn, pinch or scroll to zoom
  orbit(target = [0, 0, 0], o = {}) {
    this.mode = "orbit";
    this.of = target;
    const p = this.point(target), d = [this.x - p[0], this.y - p[1], this.z - p[2]], l = Math.hypot(...d) || 9;
    this.dist = this.want = o.distance ?? l;
    this.yaw = o.yaw ?? Math.atan2(d[0], d[2]);
    this.tilt = o.tilt ?? Math.asin(clamp(d[1] / l, -1, 1));
    this.o = { min: this.dist * 0.3, max: this.dist * 4, low: -0.1, high: 1.5, auto: 0, zoom: true, ...o };
    this.zooms = this.o.zoom;
    this.fresh = true;
    return this;
  }
  // stay behind something. drag: true lets the player look around it
  follow(thing, o = {}) {
    this.mode = "follow";
    this.of = thing;
    this.o = { distance: 7, height: 3, smooth: 6, up: 1, drag: false, behind: !o.drag, avoid: true, min: 2, max: 14, zoom: !!o.drag, ...o };
    this.dist = this.want = this.o.distance;
    this.tilt = o.tilt ?? Math.atan2(this.o.height, this.o.distance);
    this.yaw = o.yaw ?? (this.o.behind && thing.turnY !== void 0 ? thing.turnY + Math.PI : 0);
    this.zooms = this.o.zoom;
    this.fresh = true;
    return this;
  }
  first(thing, o = {}) {
    this.mode = "first";
    this.of = thing;
    this.o = { height: 1.6, speed: 1, ...o };
    this.yaw = o.yaw ?? (thing.turnY || 0) + Math.PI;
    this.tilt = 0;
    this.zooms = false;
    return this;
  }
  free() {
    this.mode = null;
    this.zooms = false;
    return this;
  }
  shake(power = 0.3, time = 0.35) {
    this.kick = Math.max(this.kick * (this.kickT > 0 ? 1 : 0), power);
    this.kickT = this.kickL = time;
    return this;
  }
  point(t) {
    return Array.isArray(t) ? t : t.world || [t.x, t.y, t.z];
  }
  // turn stick or key movement into world directions as seen from here: [x, z]
  relative(m = this.app.input.move) {
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    return [m.x * c - m.y * s, -m.x * s - m.y * c];
  }
  update(dt) {
    const I = this.app.input, o = this.o, L = I.look, S = 52e-4;
    if (this.zooms) {
      this.want = clamp(this.want * (1 + I.wheel * 0.12) / (1 + I.pinch), o.min, o.max);
      this.dist += (this.want - this.dist) * Math.min(1, dt * 12);
    }
    if (this.mode === "orbit") {
      const free = !I.hot?.thing.events?.drag;
      if (free) {
        this.yaw -= L.x * S;
        this.tilt = clamp(this.tilt + L.y * S, o.low, o.high);
      }
      if (o.auto && !I.pointer.down) this.yaw += o.auto * dt;
      const p = this.point(this.of), c = Math.cos(this.tilt);
      this.target = [...p];
      this.x = p[0] + Math.sin(this.yaw) * c * this.dist;
      this.y = p[1] + Math.sin(this.tilt) * this.dist;
      this.z = p[2] + Math.cos(this.yaw) * c * this.dist;
    } else if (this.mode === "follow") {
      const t = this.of, p = [...this.point(t)], k = this.fresh ? 1 : 1 - Math.exp(-o.smooth * dt);
      p[1] += o.up;
      if (o.drag) {
        this.yaw -= L.x * S;
        this.tilt = clamp(this.tilt + L.y * S, -0.25, 1.35);
      } else if (o.behind) {
        let d2 = Math.atan2(t.forward[0], t.forward[2]) + Math.PI - this.yaw;
        d2 -= Math.round(d2 / (Math.PI * 2)) * Math.PI * 2;
        this.yaw += d2 * k;
      }
      for (let i = 0; i < 3; i++) this.target[i] += (p[i] - this.target[i]) * (this.fresh ? 1 : Math.min(1, k * 2.2));
      let D = Math.hypot(this.dist, o.drag ? 0 : 0), T2 = this.tilt;
      const c = Math.cos(T2), d = [Math.sin(this.yaw) * c, Math.sin(T2), Math.cos(this.yaw) * c];
      if (o.avoid && this.app.physics && !this.app.physics.flat) {
        const h = this.app.physics.ray(this.target, d, D + 0.4, t);
        if (h && h.distance < D + 0.4 && !h.thing?.b?.o.sensor && h.thing?.b?.type === "fixed") D = Math.max(0.8, h.distance - 0.35);
      }
      this.gap = this.fresh ? D : D < this.gap ? D : this.gap + (D - this.gap) * Math.min(1, dt * 5);
      this.x = this.target[0] + d[0] * this.gap;
      this.y = this.target[1] + d[1] * this.gap;
      this.z = this.target[2] + d[2] * this.gap;
      this.fresh = false;
    } else if (this.mode === "first") {
      this.yaw -= L.x * S * 0.5 * o.speed;
      this.tilt = clamp(this.tilt - L.y * S * 0.5 * o.speed, -1.5, 1.5);
      const p = this.point(this.of), c = Math.cos(this.tilt);
      this.x = p[0];
      this.y = p[1] + o.height;
      this.z = p[2];
      this.target = [this.x - Math.sin(this.yaw) * c, this.y + Math.sin(this.tilt), this.z - Math.cos(this.yaw) * c];
    }
    this.apply(dt);
  }
  apply(dt = 0) {
    const C = this.app.world.camera;
    let a = 0, b = 0;
    if (this.kickT > 0) {
      this.kickT -= dt;
      const k = this.kick * Math.max(this.kickT / this.kickL, 0) ** 2, t = this.app.time * 37;
      a = (Math.sin(t * 1.7) + Math.sin(t * 2.9)) * 0.5 * k;
      b = (Math.sin(t * 2.3 + 1) + Math.sin(t * 3.7)) * 0.5 * k;
    }
    C.eye[0] = this.x + a;
    C.eye[1] = this.y + b;
    C.eye[2] = this.z;
    C.target[0] = this.target[0] + a * 0.4;
    C.target[1] = this.target[1] + b * 0.4;
    C.target[2] = this.target[2];
    C.fov = this.app.width < this.app.height && !this.ortho ? 2 * Math.atan(Math.tan(this.fov * Math.PI / 360) * Math.min(1.35, Math.sqrt(this.app.height / this.app.width))) * 180 / Math.PI : this.fov;
    C.near = this.near;
    C.far = this.far;
    C.ortho = this.ortho;
    C.roll = this.roll + a * 0.02;
  }
  get axes() {
    const C = this.app.world.camera;
    return basis([this.x, this.y, this.z], this.target, C.roll);
  }
  get forward() {
    return this.axes[2];
  }
  ray(px, py) {
    const [r, u, f] = this.axes, a = this.app, asp = a.width / a.height, x = px / a.width * 2 - 1, y = 1 - py / a.height * 2;
    if (this.ortho) {
      const h = this.ortho / 2;
      return { from: [0, 1, 2].map((i) => this.app.world.camera.eye[i] + r[i] * x * h * asp + u[i] * y * h), dir: f };
    }
    const t = Math.tan(a.world.camera.fov * Math.PI / 360);
    return { from: [this.x, this.y, this.z], dir: norm([0, 1, 2].map((i) => f[i] + r[i] * x * t * asp + u[i] * y * t)) };
  }
  ground(px, py, h = 0) {
    const { from, dir } = this.ray(px, py), t = (h - from[1]) / dir[1];
    return t > 0 && t < 1e5 ? [from[0] + dir[0] * t, h, from[2] + dir[2] * t] : null;
  }
  // the spot on the floor under a finger
  screen(p) {
    const w = this.point(p), [r, u, f] = this.axes, d = sub(w, [this.x, this.y, this.z]), z = dot(d, f), a = this.app, t = this.ortho ? this.ortho / 2 / Math.max(z, 1e-3) : Math.tan(a.world.camera.fov * Math.PI / 360), k = 1 / (Math.max(z, 1e-3) * t);
    return { x: (dot(d, r) * k / (a.width / a.height) * 0.5 + 0.5) * a.width, y: (0.5 - dot(d, u) * k * 0.5) * a.height, depth: z, visible: z > this.near };
  }
};

// src/input.js
var NAMES = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", Space: "space", Enter: "enter", NumpadEnter: "enter", Escape: "escape", Tab: "tab", Backspace: "backspace", ShiftLeft: "shift", ShiftRight: "shift", ControlLeft: "ctrl", ControlRight: "ctrl", AltLeft: "alt", AltRight: "alt" };
var PAD = ["a", "b", "x", "y", "lb", "rb", "lt", "rt", "back", "start", "ls", "rs", "padup", "paddown", "padleft", "padright"];
var keyName = (e) => NAMES[e.code] || (/^(Key|Digit)/.test(e.code) ? e.code.slice(-1).toLowerCase() : e.key?.toLowerCase());
var Input = class {
  constructor(app) {
    this.app = app;
    this.held = /* @__PURE__ */ new Set();
    this.now = /* @__PURE__ */ new Set();
    this.up_ = /* @__PURE__ */ new Set();
    this.pointer = { x: 0, y: 0, down: false, dx: 0, dy: 0, type: "mouse" };
    this.touches = /* @__PURE__ */ new Map();
    this.wheel = 0;
    this.pinch = 0;
    this.calls = {};
    this.tappable = false;
    this.sticks = {};
    this.pad = null;
    this.padHeld = /* @__PURE__ */ new Set();
    this.lookX = 0;
    this.lookY = 0;
    this.actions = { jump: ["space", "pad a"], fire: ["click", "pad rt", "pad x"], use: ["e", "enter", "pad b"], run: ["shift", "pad lb"], pause: ["escape", "pad start"] };
    const c = app.canvas, on = (t, n, f, o) => {
      t.addEventListener(n, f, o);
      this.off.push(() => t.removeEventListener(n, f, o));
    };
    this.off = [];
    if (app.opt.input === false) return;
    c.style.touchAction = app.opt.scroll ? "pan-y" : "none";
    c.style.userSelect = c.style.webkitUserSelect = "none";
    if (!c.hasAttribute("tabindex")) c.tabIndex = 0;
    c.style.outline = "none";
    on(window, "gamepadconnected", () => {
      this.hasPad = true;
    });
    on(window, "keydown", (e) => {
      if (/^(input|textarea|select)$/i.test(e.target?.tagName) || e.target?.isContentEditable) return;
      const k = keyName(e);
      if (!this.held.has(k)) {
        this.held.add(k);
        this.now.add(k);
        this.app.wake();
        this.calls.key?.forEach((f) => f(k, e));
      }
      if (/^(space|up|down|left|right|tab)$/.test(k) && !app.opt.scroll) e.preventDefault();
    });
    on(window, "keyup", (e) => {
      const k = keyName(e);
      this.held.delete(k);
      this.up_.add(k);
      this.app.wake();
    });
    on(window, "blur", () => {
      this.held.clear();
      this.pointer.down = false;
      this.touches.clear();
    });
    const P = this.pointer, spot = (e) => {
      const r = c.getBoundingClientRect();
      return [(e.clientX - r.left) * (app.width / (r.width || 1)), (e.clientY - r.top) * (app.height / (r.height || 1))];
    };
    on(c, "pointerdown", (e) => {
      const [x, y] = spot(e);
      this.touches.set(e.pointerId, { x, y, sx: x, sy: y, t: performance.now() });
      try {
        c.setPointerCapture(e.pointerId);
      } catch {
      }
      if (this.touches.size > 1) {
        this.gap = this.span();
        return;
      }
      P.x = x;
      P.y = y;
      P.down = true;
      P.type = e.pointerType;
      P.button = e.button;
      const b = ["click", "middleclick", "rightclick"][e.button] || "click";
      this.held.add(b);
      this.now.add(b);
      app.wake();
      app.sound.unlock();
      this.hot = this.tappable ? app.pick(x, y) : null;
      this.hot?.thing.fire("press", this.hot);
      this.emit("down", { x, y, hit: this.hot });
      if (document.activeElement !== c) c.focus({ preventScroll: true });
    });
    on(c, "pointermove", (e) => {
      const [x, y] = spot(e), t = this.touches.get(e.pointerId);
      app.wake();
      if (document.pointerLockElement === c) {
        this.lookX += e.movementX;
        this.lookY += e.movementY;
        return;
      }
      if (t) {
        const dx = x - t.x, dy = y - t.y;
        t.x = x;
        t.y = y;
        if (this.touches.size > 1) {
          const s = this.span();
          this.pinch += (s - this.gap) / Math.max(this.gap, 1);
          this.gap = s;
          return;
        }
        P.dx += dx;
        P.dy += dy;
        if (!this.hot?.thing.events?.drag) {
          this.lookX += dx;
          this.lookY += dy;
        } else this.hot.thing.fire("drag", dx, dy, { x, y });
      }
      P.x = x;
      P.y = y;
      this.moved = true;
      this.emit("move", { x, y, down: P.down });
    });
    const end = (e) => {
      const t = this.touches.get(e.pointerId);
      if (!t) return;
      this.touches.delete(e.pointerId);
      if (this.touches.size) return;
      P.down = false;
      for (const b of ["click", "middleclick", "rightclick"]) if (this.held.delete(b)) this.up_.add(b);
      const h = this.hot;
      this.hot = null;
      h?.thing.fire("release", h);
      app.wake();
      if (e.type === "pointerup" && Math.hypot(t.x - t.sx, t.y - t.sy) < 12 && performance.now() - t.t < 600) {
        h?.thing.fire("tap", h);
        this.emit("tap", { x: t.x, y: t.y, hit: h });
      }
      this.emit("up", { x: t.x, y: t.y });
    };
    on(c, "pointerup", end);
    on(c, "pointercancel", end);
    on(c, "contextmenu", (e) => e.preventDefault());
    on(c, "wheel", (e) => {
      this.wheel += Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY) / 100, 1);
      app.wake();
      if (this.calls.wheel || app.camera.zooms || this.grabWheel) e.preventDefault();
      this.emit("wheel", e.deltaY);
    }, { passive: false });
  }
  span() {
    const [a, b] = [...this.touches.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  on(name, f) {
    (this.calls[name] ||= []).push(f);
    return () => {
      this.calls[name] = this.calls[name].filter((x) => x !== f);
    };
  }
  // tap, down, move, up, key, wheel
  emit(name, v) {
    this.calls[name]?.forEach((f) => f(v));
  }
  map(actions) {
    for (const k in actions) this.actions[k] = [].concat(actions[k]);
    return this;
  }
  has(set, name) {
    const n = String(name).toLowerCase();
    if (set.has(n)) return true;
    const l = this.actions[n];
    return !!l && l.some((k) => set.has(k.toLowerCase()));
  }
  down(name) {
    return this.has(this.held, name) || this.has(this.padHeld, name);
  }
  // is it held right now?
  pressed(name) {
    return this.has(this.now, name);
  }
  released(name) {
    return this.has(this.up_, name);
  }
  // did it happen this frame?
  // left stick, WASD, arrows or the on-screen stick: x right, y forward, never longer than 1
  get move() {
    let x = (this.down("d") || this.down("right") || this.down("pad padright") ? 1 : 0) - (this.down("a") || this.down("left") || this.down("pad padleft") ? 1 : 0), y = (this.down("w") || this.down("up") || this.down("pad padup") ? 1 : 0) - (this.down("s") || this.down("down") || this.down("pad paddown") ? 1 : 0);
    const s = this.sticks.left, g = this.pad;
    if (s) {
      x += s.x;
      y += s.y;
    }
    if (g) {
      const d = (v) => Math.abs(v) < 0.15 ? 0 : v;
      x += d(g.axes[0] || 0);
      y -= d(g.axes[1] || 0);
    }
    const l = Math.hypot(x, y);
    return l > 1 ? { x: x / l, y: y / l } : { x, y };
  }
  get look() {
    const s = this.sticks.right, g = this.pad, d = (v) => Math.abs(v) < 0.15 ? 0 : v * 14;
    return { x: this.lookX + (s ? s.x * 14 : 0) + (g ? d(g.axes[2] || 0) : 0), y: this.lookY - (s ? s.y * 14 : 0) + (g ? d(g.axes[3] || 0) : 0) };
  }
  // how far the view was dragged this frame
  lock() {
    this.app.canvas.requestPointerLock?.()?.catch?.(() => {
    });
  }
  get touch() {
    return matchMedia("(pointer: coarse)").matches;
  }
  begin() {
    const pads = this.hasPad ? navigator.getGamepads() : [];
    this.pad = [...pads].find((p) => p && p.connected) || null;
    if (this.pad) {
      this.pad.buttons.forEach((b, i) => {
        const n = "pad " + (PAD[i] || i), on = b.pressed || b.value > 0.5;
        if (on && !this.padHeld.has(n)) {
          this.padHeld.add(n);
          this.now.add(n);
        } else if (!on && this.padHeld.delete(n)) this.up_.add(n);
      });
    } else if (this.padHeld.size) this.padHeld.clear();
    if (this.moved && this.tappable && this.pointer.type === "mouse" && !this.pointer.down) {
      const h = this.app.pick(this.pointer.x, this.pointer.y), t = h?.thing || null;
      if (t !== this.over) {
        this.over?.fire("out");
        this.over = t;
        t?.fire("over", h);
      }
      this.app.canvas.style.cursor = t?.events?.tap || t?.events?.press || t?.events?.drag ? "pointer" : "";
    }
    this.moved = false;
  }
  end() {
    this.now.clear();
    this.up_.clear();
    this.pointer.dx = this.pointer.dy = 0;
    this.wheel = this.pinch = this.lookX = this.lookY = 0;
  }
  rumble(power = 0.5, ms = 120) {
    this.pad?.vibrationActuator?.playEffect?.("dual-rumble", { duration: ms, strongMagnitude: power, weakMagnitude: power * 0.6 }).catch(() => {
    });
    if (this.touch) try {
      navigator.vibrate?.(ms * power);
    } catch {
    }
  }
  destroy() {
    this.off.forEach((f) => f());
  }
};

// src/sound.js
var EFFECTS = {
  // wave, start pitch, end pitch, seconds, extras
  jump: ["square", 260, 620, 0.16, { v: 0.35 }],
  coin: ["square", 988, 988, 0.28, { v: 0.3, step: [0.07, 1.335] }],
  hit: ["noise", 900, 120, 0.18, { v: 0.6, mix: 0.5, low: 220 }],
  explosion: ["noise", 420, 30, 0.9, { v: 0.9, mix: 0.35, low: 70 }],
  laser: ["sawtooth", 1400, 180, 0.2, { v: 0.3 }],
  power: ["square", 330, 990, 0.5, { v: 0.3, step: [0.1, 1.26] }],
  click: ["sine", 720, 480, 0.05, { v: 0.4 }],
  step: ["noise", 380, 160, 0.07, { v: 0.25 }],
  land: ["noise", 300, 60, 0.14, { v: 0.5, mix: 0.5, low: 90 }],
  lose: ["triangle", 420, 90, 0.8, { v: 0.5, vib: 6 }],
  win: ["square", 523, 523, 0.8, { v: 0.3, step: [0.13, 1.26] }],
  whoosh: ["noise", 300, 1500, 0.35, { v: 0.3, bell: true }],
  splash: ["noise", 1800, 300, 0.5, { v: 0.4 }],
  pop: ["sine", 300, 900, 0.08, { v: 0.5 }],
  ring: ["sine", 1320, 1318, 0.9, { v: 0.35, over: 2.76 }],
  boing: ["sine", 160, 420, 0.35, { v: 0.5, vib: 14 }]
};
var NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
var pitch = (n) => {
  const m = /^([a-g])([#b]?)(\d)$/i.exec(n);
  return m ? 440 * 2 ** ((NOTE[m[1].toLowerCase()] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] + 1) * 12 - 69) / 12) : 0;
};
var Sound = class {
  constructor(app) {
    this.app = app;
    this.vol = { all: 1, sfx: 1, music: 0.6 };
    this.made = /* @__PURE__ */ new Map();
    this.playing = /* @__PURE__ */ new Set();
    this.muted_ = false;
    this.waiting = [];
  }
  get ctx() {
    if (!this._c) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      const c = this._c = new C({ latencyHint: "interactive" });
      this.out = c.createGain();
      const l = c.createDynamicsCompressor();
      l.threshold.value = -10;
      l.ratio.value = 8;
      this.out.connect(l);
      l.connect(c.destination);
      this.bus = { sfx: c.createGain(), music: c.createGain() };
      this.bus.sfx.connect(this.out);
      this.bus.music.connect(this.out);
      this.levels();
    }
    return this._c;
  }
  levels() {
    if (!this._c) return;
    const t = this._c.currentTime;
    this.out.gain.setTargetAtTime(this.muted_ ? 0 : this.vol.all, t, 0.02);
    this.bus.sfx.gain.setTargetAtTime(this.vol.sfx, t, 0.02);
    this.bus.music.gain.setTargetAtTime(this.vol.music, t, 0.02);
  }
  set volume(v) {
    this.vol.all = v;
    this.levels();
  }
  get volume() {
    return this.vol.all;
  }
  set effects(v) {
    this.vol.sfx = v;
    this.levels();
  }
  set musicVolume(v) {
    this.vol.music = v;
    this.levels();
  }
  set muted(v) {
    this.muted_ = v;
    this.levels();
    if (this.song_) this.song_.el && (this.song_.el.muted = v);
  }
  get muted() {
    return this.muted_;
  }
  unlock() {
    if (this._c?.state === "suspended") this._c.resume().catch(() => {
    });
    if (!this.open) {
      this.open = true;
      const w = this.waiting;
      this.waiting = [];
      for (const f of w) f();
    }
  }
  // browsers only allow sound after the first tap or key
  async load(src) {
    const c = this.ctx;
    if (!c) return new Clip(this, null);
    const b = typeof src === "string" ? await fetch(src).then((r) => {
      if (!r.ok) throw new Error(`Tachyon: could not load ${src}.`);
      return r.arrayBuffer();
    }) : src;
    return new Clip(this, await c.decodeAudioData(b));
  }
  // app.sfx('coin'), or your own: { wave, from, to, time, volume, vibrato }
  make(name) {
    const key = typeof name === "string" ? name : JSON.stringify(name);
    let clip = this.made.get(key);
    if (clip) return clip;
    const c = this.ctx;
    if (!c) return new Clip(this, null);
    const s = typeof name === "string" ? EFFECTS[name] : [name.wave || "square", name.from || 440, name.to || name.from || 440, name.time || 0.2, { v: name.volume ?? 0.4, vib: name.vibrato, low: name.low, mix: name.mix, over: name.over, step: name.step }];
    if (!s) {
      console.warn(`Tachyon: no sound called "${name}". Try ${Object.keys(EFFECTS).join(", ")}.`);
      return new Clip(this, null);
    }
    const [wave, f0, f1, time, o] = s, R = c.sampleRate, n = Math.ceil(R * time), b = c.createBuffer(1, n, R), d = b.getChannelData(0);
    let ph = 0, lp = 0, bp = 0, p2 = 0, p3 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / R, k = t / time;
      let f = f0 * (f1 / f0) ** k;
      if (o.step) f = f0 * o.step[1] ** Math.min(Math.floor(t / o.step[0]), 3);
      if (o.vib) f *= 1 + Math.sin(t * o.vib * 6.28) * 0.06;
      ph += f / R;
      const x = ph % 1;
      let v = wave === "square" ? (x < 0.5 ? 1 : -1) * 0.7 : wave === "sawtooth" ? x * 2 - 1 : wave === "triangle" ? Math.abs(x * 4 - 2) - 1 : wave === "sine" ? Math.sin(x * 6.2832) : 0;
      if (wave === "noise") {
        const w = Math.random() * 2 - 1, g = Math.min(f / R * 6.28, 0.9);
        lp += g * (w - lp);
        bp += g * (lp - bp);
        v = (lp * 1.6 + bp) * Math.min(3, 1 / Math.sqrt(g));
        if (o.low) {
          p2 += o.low * (1 - k * 0.6) / R;
          v = v * (1 - (o.mix || 0.4)) + Math.sin(p2 * 6.2832) * (o.mix || 0.4) * 1.3;
        }
      }
      if (o.over) {
        p3 += f * o.over / R;
        v = v * 0.7 + Math.sin(p3 * 6.2832) * 0.3 * Math.exp(-k * 9);
      }
      const env = o.bell ? Math.sin(k * Math.PI) ** 1.5 : Math.min(1, t * 400) * (1 - k) ** (o.step ? 0.8 : 1.8);
      d[i] = Math.tanh(v * env * (o.v ?? 0.4) * 1.2);
    }
    clip = new Clip(this, b);
    this.made.set(key, clip);
    return clip;
  }
  // a looping tune from note names: song({ bpm: 120, tracks: [{ wave: 'triangle', notes: 'c3 . g3 . a3 . e3 .' }] })
  song(o) {
    this.stopMusic();
    const go = () => {
      const c = this.ctx;
      if (!c) return;
      const beat = 60 / (o.bpm || 110) / 2, T2 = o.tracks.map((t) => ({ ...t, n: t.notes.trim().split(/\s+/) })), S = this.song_ = { stop() {
        clearInterval(this.id);
        this.dead = true;
      } };
      let next = c.currentTime + 0.08, i = 0;
      const tick = () => {
        while (next < c.currentTime + 0.35) {
          for (const t of T2) {
            const v = t.n[i % t.n.length];
            if (v === "." || v === "-") continue;
            if (/^[xosh]$/.test(v)) {
              this.drum(v, next, t.volume ?? 0.5);
              continue;
            }
            let len = 1;
            while (t.n[(i + len) % t.n.length] === "-" && len < 32) len++;
            for (const nt of v.split("+")) {
              const f = pitch(nt);
              if (!f) continue;
              const a = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter();
              a.type = t.wave || "triangle";
              a.frequency.value = f;
              l.type = "lowpass";
              l.frequency.value = t.bright || 2400;
              const V3 = (t.volume ?? 0.5) * 0.28, e = next + beat * len * (t.hold ?? 0.9);
              g.gain.setValueAtTime(0, next);
              g.gain.linearRampToValueAtTime(V3, next + 0.012);
              g.gain.setTargetAtTime(V3 * 0.5, next + 0.03, 0.12);
              g.gain.setTargetAtTime(0, e, 0.05);
              a.connect(l);
              l.connect(g);
              g.connect(this.bus.music);
              a.start(next);
              a.stop(e + 0.4);
            }
          }
          next += beat;
          i++;
        }
      };
      tick();
      S.id = setInterval(tick, 100);
    };
    this.open ? go() : this.waiting.push(go);
    return this;
  }
  drum(k, t, v) {
    const c = this.ctx, g = c.createGain();
    g.connect(this.bus.music);
    if (k === "x") {
      const o = c.createOscillator();
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(1e-3, t + 0.2);
      o.connect(g);
      o.start(t);
      o.stop(t + 0.22);
    } else {
      const b = c.createBufferSource();
      b.buffer = this.noise ||= (() => {
        const n = c.createBuffer(1, c.sampleRate / 2, c.sampleRate), d = n.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        return n;
      })();
      const f = c.createBiquadFilter(), len = k === "s" ? 0.14 : k === "o" ? 0.22 : 0.04;
      f.type = "highpass";
      f.frequency.value = k === "s" ? 1400 : 7e3;
      g.gain.setValueAtTime(v * (k === "s" ? 0.5 : 0.22), t);
      g.gain.exponentialRampToValueAtTime(1e-3, t + len);
      b.connect(f);
      f.connect(g);
      b.start(t);
      b.stop(t + len + 0.02);
    }
  }
  music(url, o = {}) {
    this.stopMusic();
    const go = () => {
      const el2 = new Audio(url);
      el2.loop = o.loop !== false;
      el2.crossOrigin = "anonymous";
      el2.volume = 0;
      el2.muted = this.muted_;
      const S = this.song_ = { el: el2, stop() {
        el2.pause();
        el2.src = "";
      } };
      el2.play().catch(() => {
      });
      let v = 0;
      const top = (o.volume ?? 1) * this.vol.music * this.vol.all, id = setInterval(() => {
        v = Math.min(v + 0.05, 1);
        el2.volume = Math.min(1, top * v);
        if (v >= 1 || S !== this.song_) clearInterval(id);
      }, (o.fade ?? 0.8) * 50);
    };
    this.open ? go() : this.waiting.push(go);
  }
  stopMusic() {
    this.song_?.stop();
    this.song_ = null;
  }
  ears() {
    const c = this._c, k = this.app.world.camera;
    if (!c || !this.spatial) return;
    const l = c.listener, F = this.app.world.frame, set = (a, v) => {
      if (a) a.value = v;
    };
    if (l.positionX) {
      set(l.positionX, k.eye[0]);
      set(l.positionY, k.eye[1]);
      set(l.positionZ, k.eye[2]);
      set(l.forwardX, F[28]);
      set(l.forwardY, F[29]);
      set(l.forwardZ, F[30]);
      set(l.upX, F[24]);
      set(l.upY, F[25]);
      set(l.upZ, F[26]);
    } else {
      l.setPosition(...k.eye);
      l.setOrientation(F[28], F[29], F[30], F[24], F[25], F[26]);
    }
    for (const p of this.playing) if (p.thing) {
      const w = p.thing.world;
      set(p.pan.positionX, w[0]);
      set(p.pan.positionY, w[1]);
      set(p.pan.positionZ, w[2]);
      if (p.thing.gone && !p.src.loop) p.thing = null;
      else if (p.thing.gone) p.stop();
    }
  }
};
var Clip = class {
  constructor(S, buffer) {
    this.S = S;
    this.buffer = buffer;
  }
  // { volume, rate, loop, at: thing or [x, y, z], vary: random pitch amount, delay }
  play(o = {}) {
    const S = this.S, c = S.ctx, none = { stop() {
    }, set volume(v) {
    }, set rate(v) {
    } };
    if (!c || !this.buffer) return none;
    if (!S.open && !o.loop) return none;
    const s = c.createBufferSource(), g = c.createGain();
    s.buffer = this.buffer;
    s.loop = !!o.loop;
    s.playbackRate.value = (o.rate ?? 1) * (o.vary ? 1 + (Math.random() - 0.5) * 2 * o.vary : 1);
    g.gain.value = o.volume ?? 1;
    s.connect(g);
    const h = { src: s, stop(fade = 0.03) {
      g.gain.setTargetAtTime(0, c.currentTime, fade);
      try {
        s.stop(c.currentTime + fade * 5);
      } catch {
      }
    }, set volume(v) {
      g.gain.setTargetAtTime(v, c.currentTime, 0.03);
    }, set rate(v) {
      s.playbackRate.setTargetAtTime(v, c.currentTime, 0.03);
    } };
    if (o.at) {
      S.spatial = true;
      const p = h.pan = c.createPanner();
      p.panningModel = "HRTF";
      p.distanceModel = "inverse";
      p.refDistance = o.near ?? 4;
      p.maxDistance = o.far ?? 200;
      const w = Array.isArray(o.at) ? o.at : o.at.world;
      if (p.positionX) {
        p.positionX.value = w[0];
        p.positionY.value = w[1];
        p.positionZ.value = w[2];
      } else p.setPosition(...w);
      if (!Array.isArray(o.at) && p.positionX) h.thing = o.at;
      g.connect(p);
      p.connect(S.bus.sfx);
    } else g.connect(S.bus.sfx);
    s.start(c.currentTime + (o.delay || 0));
    S.playing.add(h);
    s.onended = () => {
      S.playing.delete(h);
      g.disconnect();
      h.pan?.disconnect();
    };
    return h;
  }
};

// src/ui.js
var CSS = `.ty-ui{position:absolute;inset:0;pointer-events:none;overflow:hidden;font:600 17px/1.3 var(--ty-font,system-ui,sans-serif);color:var(--ty-ink,#fff);-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.ty-ui *{box-sizing:border-box}.ty-s{position:absolute;display:flex;flex-direction:column;gap:10px;max-width:calc(100% - 24px);padding:max(12px,env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) max(12px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px))}
.ty-t{white-space:pre-wrap;text-shadow:0 1px 2px rgba(0,0,0,.45),0 0 10px rgba(0,0,0,.25)}
.ty-ui button.ty-b{pointer-events:auto;font:inherit;color:var(--ty-on,#fff);background:var(--ty-main,#2f6df6);border:0;border-radius:var(--ty-round,14px);min-height:48px;padding:10px 22px;cursor:pointer;box-shadow:0 2px 0 rgba(0,0,0,.25),0 6px 18px rgba(0,0,0,.22);transition:transform .08s,filter .15s;touch-action:manipulation}
.ty-b:hover{filter:brightness(1.08)}.ty-b:active{transform:translateY(2px) scale(.98)}.ty-b:disabled{opacity:.45}.ty-ui :focus-visible{outline:3px solid #fff;outline-offset:2px}.ty-ui button.ty-b.ghost{background:rgba(12,16,24,.55);backdrop-filter:blur(8px)}
.ty-p{pointer-events:auto;display:flex;flex-direction:column;gap:12px;background:var(--ty-panel,rgba(16,20,30,.82));backdrop-filter:blur(14px);border-radius:calc(var(--ty-round,14px) + 6px);padding:20px;box-shadow:0 12px 40px rgba(0,0,0,.35);max-height:calc(100vh - 40px);overflow:auto}.ty-p h2{margin:0;font-size:26px;line-height:1.1;text-align:center}
.ty-bar{height:16px;width:180px;border-radius:9px;background:rgba(0,0,0,.45);overflow:hidden;box-shadow:0 0 0 2px rgba(255,255,255,.18)}.ty-bar i{display:block;height:100%;border-radius:9px;background:var(--ty-main,#2f6df6);transition:width .2s}
.ty-r{display:flex;align-items:center;gap:12px;justify-content:space-between;min-height:44px}.ty-r input[type=range]{flex:1;min-width:110px;accent-color:var(--ty-main,#2f6df6);height:32px}.ty-r input[type=checkbox]{width:26px;height:26px;accent-color:var(--ty-main,#2f6df6)}.ty-ui input[type=text]{pointer-events:auto;font:inherit;font-size:16px;min-height:46px;border-radius:12px;border:0;padding:0 14px;background:#fff;color:#111}
.ty-toast{align-self:center;background:rgba(12,16,24,.85);padding:10px 18px;border-radius:99px;animation:ty-in .25s}.ty-fade{position:absolute;inset:0;transition:opacity .3s;opacity:0}.ty-stick{pointer-events:auto;touch-action:none;width:124px;height:124px;border-radius:50%;background:rgba(255,255,255,.13);box-shadow:inset 0 0 0 2px rgba(255,255,255,.35);position:relative}.ty-stick i{position:absolute;left:35px;top:35px;width:54px;height:54px;border-radius:50%;background:rgba(255,255,255,.75);box-shadow:0 2px 8px rgba(0,0,0,.3)}
.ty-key{pointer-events:auto;touch-action:none;width:74px;height:74px;border-radius:50%;background:rgba(255,255,255,.2);box-shadow:inset 0 0 0 2px rgba(255,255,255,.4);display:grid;place-items:center;font-size:15px}.ty-key.on{background:rgba(255,255,255,.5)}@keyframes ty-in{from{opacity:0;transform:translateY(8px)}}@media(prefers-reduced-motion:reduce){.ty-ui *{animation:none!important;transition:none!important}}`;
var PLACE = { "top left": "top:0;left:0;align-items:flex-start", top: "top:0;left:50%;transform:translateX(-50%);align-items:center;text-align:center", "top right": "top:0;right:0;align-items:flex-end;text-align:right", left: "top:50%;left:0;transform:translateY(-50%);align-items:flex-start", center: "top:50%;left:50%;transform:translate(-50%,-50%);align-items:center;text-align:center;width:max-content", right: "top:50%;right:0;transform:translateY(-50%);align-items:flex-end;text-align:right", "bottom left": "bottom:0;left:0;align-items:flex-start", bottom: "bottom:0;left:50%;transform:translateX(-50%);align-items:center;text-align:center;width:max-content", "bottom right": "bottom:0;right:0;align-items:flex-end;text-align:right" };
var el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
var UI = class {
  constructor(app) {
    this.app = app;
    this.spots = {};
  }
  get root() {
    if (this._r) return this._r;
    if (!document.getElementById("ty-css")) {
      const s = el("style");
      s.id = "ty-css";
      s.textContent = CSS;
      document.head.append(s);
    }
    const r = this._r = el("div", "ty-ui"), c = this.app.canvas, box = c.parentElement || document.body;
    if (getComputedStyle(c).position === "fixed") {
      r.style.position = "fixed";
    } else if (getComputedStyle(box).position === "static") box.style.position = "relative";
    box.append(r);
    return r;
  }
  spot(at = "top left") {
    if (at instanceof Box) return at.el;
    if (Array.isArray(at)) {
      const s = el("div", "ty-s");
      s.style.cssText = `left:${at[0]}px;top:${at[1]}px;padding:0`;
      this.root.append(s);
      return s;
    }
    if (!PLACE[at]) at = at.split(" ").reverse().join(" ") in PLACE ? at.split(" ").reverse().join(" ") : "top left";
    if (!this.spots[at]) {
      const s = this.spots[at] = el("div", "ty-s");
      s.style.cssText = PLACE[at];
      this.root.append(s);
    }
    return this.spots[at];
  }
  put(e, o) {
    if (o.color) e.style.color = o.color;
    if (o.size) e.style.fontSize = o.size + "px";
    if (o.weight) e.style.fontWeight = o.weight;
    if (o.width) e.style.width = typeof o.width === "number" ? o.width + "px" : o.width;
    if (o.style) e.style.cssText += o.style;
    this.spot(o.at).append(e);
    return new Box(this, e);
  }
  theme(o) {
    for (const [k, v] of Object.entries({ main: o.color, ink: o.text, on: o.on, font: o.font, round: o.round != null ? o.round + "px" : null, panel: o.panel })) if (v) this.root.style.setProperty("--ty-" + k, v);
    return this;
  }
  text(t, o = {}) {
    return this.put(el("div", "ty-t", t), o);
  }
  button(label, fn, o = {}) {
    const b = el("button", "ty-b" + (o.quiet ? " ghost" : ""), label);
    b.type = "button";
    b.onclick = (e) => {
      this.app.sound.unlock();
      if (o.sound !== false) this.app.sfx(o.sound || "click");
      fn?.(e);
    };
    if (o.back) b.style.background = o.back;
    return this.put(b, o);
  }
  bar(o = {}) {
    const b = el("div", "ty-bar"), i = el("i");
    b.setAttribute("role", "progressbar");
    if (o.fill) i.style.background = o.fill;
    b.append(i);
    const h = this.put(b, { ...o, color: null });
    Object.defineProperty(h, "value", { get: () => h._v, set: (v) => {
      h._v = v;
      i.style.width = Math.max(0, Math.min(1, v)) * 100 + "%";
      b.setAttribute("aria-valuenow", Math.round(v * 100));
    } });
    h.value = o.value ?? 1;
    return h;
  }
  slider(label, o = {}) {
    const r = el("label", "ty-r", label), i = el("input");
    i.type = "range";
    i.min = o.min ?? 0;
    i.max = o.max ?? 1;
    i.step = o.step ?? 0.01;
    i.value = o.value ?? 0.5;
    i.oninput = () => o.change?.(+i.value);
    r.style.pointerEvents = "auto";
    r.append(i);
    const h = this.put(r, o);
    Object.defineProperty(h, "value", { get: () => +i.value, set: (v) => {
      i.value = v;
    } });
    return h;
  }
  toggle(label, o = {}) {
    const r = el("label", "ty-r", label), i = el("input");
    i.type = "checkbox";
    i.checked = !!o.value;
    i.onchange = () => o.change?.(i.checked);
    r.style.pointerEvents = "auto";
    r.append(i);
    const h = this.put(r, o);
    Object.defineProperty(h, "value", { get: () => i.checked, set: (v) => {
      i.checked = v;
    } });
    return h;
  }
  field(o = {}) {
    const i = el("input");
    i.type = "text";
    i.placeholder = o.hint || "";
    i.setAttribute("aria-label", o.label || o.hint || "Text");
    i.value = o.value || "";
    i.oninput = () => o.change?.(i.value);
    i.onkeydown = (e) => {
      if (e.key === "Enter") {
        o.done?.(i.value);
        i.blur();
      }
    };
    const h = this.put(i, o);
    Object.defineProperty(h, "value", { get: () => i.value, set: (v) => {
      i.value = v;
    } });
    return h;
  }
  image(src, o = {}) {
    const i = el("img");
    i.src = src;
    i.alt = o.alt || "";
    i.style.maxWidth = "100%";
    return this.put(i, o);
  }
  panel(o = {}) {
    const p = el("div", "ty-p");
    if (o.title) p.append(el("h2", "", o.title));
    return this.put(p, { at: "center", ...o });
  }
  menu(title, items, o = {}) {
    const p = this.panel({ title, ...o });
    if (o.text) p.text(o.text, { style: "text-align:center;text-shadow:none;font-weight:500;max-width:34ch" });
    let first = true;
    for (const [k, f] of Object.entries(items)) {
      p.button(k, () => {
        if (f?.(p) !== true) p.remove();
      }, { quiet: !first, width: "100%" });
      first = false;
    }
    p.el.querySelector("button")?.focus({ preventScroll: true });
    return p;
  }
  toast(t, s = 2) {
    const h = this.put(el("div", "ty-toast", t), { at: "bottom" });
    h.el.setAttribute("role", "status");
    setTimeout(() => h.remove(), s * 1e3);
    return h;
  }
  async fade(color2 = "#000", time = 0.35) {
    const f = el("div", "ty-fade");
    f.style.background = color2;
    f.style.transitionDuration = time + "s";
    this.root.append(f);
    f.offsetWidth;
    f.style.opacity = 1;
    await new Promise((r) => setTimeout(r, time * 1e3));
    return () => {
      f.style.opacity = 0;
      setTimeout(() => f.remove(), time * 1e3);
    };
  }
  // returns a function that fades back in
  // touch controls: shown on touch screens, or always with { always: true }
  stick(o = {}) {
    const I = this.app.input, side = o.side || "left";
    if (!o.always && !I.touch) return null;
    const s = el("div", "ty-stick"), k = el("i"), st = I.sticks[side] = { x: 0, y: 0 };
    s.append(k);
    s.setAttribute("aria-label", side + " stick");
    let id = null;
    const set = (e) => {
      const r = s.getBoundingClientRect();
      let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1;
      const l = Math.hypot(x, y);
      if (l > 1) {
        x /= l;
        y /= l;
      }
      st.x = Math.abs(x) < 0.08 ? 0 : x;
      st.y = Math.abs(y) < 0.08 ? 0 : -y;
      k.style.transform = `translate(${x * 36}px,${y * 36}px)`;
      this.app.wake();
    }, end = () => {
      id = null;
      st.x = st.y = 0;
      k.style.transform = "";
    };
    s.onpointerdown = (e) => {
      id = e.pointerId;
      s.setPointerCapture(id);
      this.app.sound.unlock();
      set(e);
    };
    s.onpointermove = (e) => {
      if (e.pointerId === id) set(e);
    };
    s.onpointerup = s.onpointercancel = end;
    return this.put(s, { at: "bottom " + side, ...o });
  }
  key(action, o = {}) {
    const I = this.app.input;
    if (!o.always && !I.touch) return null;
    const b = el("div", "ty-key", o.label || action), n = "touch " + action;
    (I.actions[action] ||= [action]).push(n);
    b.setAttribute("role", "button");
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      I.held.add(n);
      I.now.add(n);
      b.classList.add("on");
      this.app.sound.unlock();
      this.app.wake();
    };
    b.onpointerup = b.onpointercancel = () => {
      I.held.delete(n);
      I.up_.add(n);
      b.classList.remove("on");
    };
    return this.put(b, { at: "bottom right", ...o });
  }
  clear() {
    this.root.replaceChildren();
    this.spots = {};
  }
  destroy() {
    this._r?.remove();
  }
};
var Box = class {
  // a piece of UI; panels can hold more
  constructor(ui, e) {
    this.ui = ui;
    this.el = e;
  }
  get text_() {
    return this.el.textContent;
  }
  set text_(t) {
    this.el.textContent = t;
  }
  set(t) {
    if (this.last !== t) this.el.textContent = this.last = t;
    return this;
  }
  get visible() {
    return this.el.style.display !== "none";
  }
  set visible(v) {
    this.el.style.display = v ? "" : "none";
  }
  remove() {
    this.el.remove();
  }
};
for (const k of ["text", "button", "bar", "slider", "toggle", "field", "image"]) Box.prototype[k] = function(...a) {
  const i = k === "button" ? 2 : k === "bar" || k === "field" ? 0 : 1;
  a[i] = { ...a[i] || {}, at: this };
  return this.ui[k](...a);
};

// src/two.js
var canvas = (w, h) => typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h });
var u16 = (v) => clamp(v) * 65535 + 0.5 | 0;
var Sheet = class {
  constructor(W) {
    this.W = W;
    this.pages = [];
    this.glyphs = /* @__PURE__ */ new Map();
    this.adv = /* @__PURE__ */ new Map();
    this.size = W.atlas.size;
    this.known = /* @__PURE__ */ new WeakMap();
  }
  room(w, h, glyph) {
    const S = this.size, pad = glyph ? 1 : 6;
    w += pad * 2;
    h += pad * 2;
    for (const p2 of this.pages) {
      if (p2.glyph !== glyph) continue;
      for (const s of p2.shelves) if (h <= s.h && h > s.h * 0.6 && s.x + w <= S) {
        const x = s.x;
        s.x += w;
        return { layer: p2.layer, x: x + pad, y: s.y + pad };
      }
      if (p2.y + h <= S) {
        const s = { y: p2.y, h, x: w };
        p2.shelves.push(s);
        p2.y += h;
        return { layer: p2.layer, x: pad, y: s.y + pad };
      }
    }
    const p = { layer: this.W.atlas.layers++, shelves: [], y: 0, glyph };
    this.pages.push(p);
    return this.room(w - pad * 2, h - pad * 2, glyph);
  }
  put(source, w, h, glyph) {
    const r = this.room(w, h, glyph), S = this.size, u = { source, w, h, x: r.x, y: r.y, layer: r.layer, glyph };
    this.W.atlas.uploads.push(u);
    this.W.atlas.sheets.push(u);
    const e = glyph ? 0 : 0.5;
    return { w, h, layer: r.layer + (glyph ? 256 : 0), uv: [(r.x + e) / S, (r.y + e) / S, (r.x + w - e) / S, (r.y + h - e) / S] };
  }
  picture(src) {
    let r = this.known.get(src);
    if (r) return r;
    let w = src.width, h = src.height, s = src;
    const m = this.size - 16, k = Math.min(1, m / Math.max(w, h));
    if (k < 1) {
      const c = canvas(Math.round(w * k), Math.round(h * k));
      c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
      s = c;
    }
    r = this.put(s, s.width, s.height, false);
    r.fullW = w;
    r.fullH = h;
    this.known.set(src, r);
    return r;
  }
  // Small text uses letters drawn at the exact size (sharp). Big, turned or outlined text uses distance fields (sharp at any size).
  glyph(font, weight, ch, px, field) {
    const key = `${font}|${weight}|${field ? "f" : px}|${ch}`;
    let g = this.glyphs.get(key);
    if (g) return g;
    const size = field ? 56 : px, pad = field ? 9 : 2, ctx2 = this.ctx ||= canvas(8, 8).getContext("2d"), f = `${weight} ${size}px ${font}`;
    ctx2.font = f;
    ctx2.textBaseline = "alphabetic";
    const m = ctx2.measureText(ch), l = Math.ceil(m.actualBoundingBoxLeft ?? 0) + pad, r = Math.ceil(m.actualBoundingBoxRight ?? m.width) + pad, up = Math.ceil(m.actualBoundingBoxAscent ?? size) + pad, dn = Math.ceil(m.actualBoundingBoxDescent ?? size * 0.3) + pad, w = Math.max(1, l + r), h = Math.max(1, up + dn);
    g = { x: -l, y: -up, w, h, size, k: 1 };
    if (/^\s*$/.test(ch) || w <= pad * 2 || h <= pad * 2) g.empty = true;
    else {
      const c = canvas(w, h), x = c.getContext("2d", { willReadFrequently: field }), emoji = /\p{Extended_Pictographic}/u.test(ch);
      x.font = f;
      x.textBaseline = "alphabetic";
      x.fillStyle = "#fff";
      x.fillText(ch, l, up);
      if (field && !emoji) distance(x, w, h, pad - 1);
      g.region = this.put(c, w, h, true);
      g.color = emoji;
    }
    this.glyphs.set(key, g);
    return g;
  }
  advance(font, weight, a, b) {
    const key = `${font}|${weight}|${a}${b ? "|" + b : ""}`;
    let v = this.adv.get(key);
    if (v !== void 0) return v;
    const c = this.ctx ||= canvas(8, 8).getContext("2d");
    c.font = `${weight} 100px ${font}`;
    v = c.measureText(a + (b || "")).width / 100 - (b ? this.advance(font, weight, b) : 0);
    this.adv.set(key, v);
    return v;
  }
  forgetFont() {
    this.glyphs.clear();
    this.adv.clear();
  }
};
function distance(ctx2, w, h, r) {
  const im = ctx2.getImageData(0, 0, w, h), d = im.data, n = w * h, out = new Float64Array(n), inn = new Float64Array(n), F = 1e20;
  for (let i = 0; i < n; i++) {
    const a = d[i * 4 + 3] / 255;
    out[i] = a === 1 ? 0 : a === 0 ? F : Math.max(0, 0.5 - a) ** 2;
    inn[i] = a === 1 ? F : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2;
  }
  const L = Math.max(w, h), f = new Float64Array(L), v = new Uint16Array(L), z = new Float64Array(L + 1), row = (g, o, s, m) => {
    v[0] = 0;
    z[0] = -F;
    z[1] = F;
    f[0] = g[o];
    for (let q = 1, k = 0, t = 0; q < m; q++) {
      f[q] = g[o + q * s];
      const q2 = q * q;
      do {
        const p = v[k];
        t = (f[q] - f[p] + q2 - p * p) / (q - p) / 2;
      } while (t <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = t;
      z[k + 1] = F;
    }
    for (let q = 0, k = 0; q < m; q++) {
      while (z[k + 1] < q) k++;
      const p = v[k], e = q - p;
      g[o + q * s] = f[p] + e * e;
    }
  };
  for (const g of [out, inn]) {
    for (let x = 0; x < w; x++) row(g, x, w, h);
    for (let y = 0; y < h; y++) row(g, y * w, 1, w);
  }
  for (let i = 0; i < n; i++) {
    const t = Math.sqrt(out[i]) - Math.sqrt(inn[i]);
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255;
    d[i * 4 + 3] = clamp(0.5 - t / (2 * r)) * 255 + 0.5;
  }
  ctx2.putImageData(im, 0, 0);
}
var ids = 0;
var V = new Float32Array(16);
var Layer = class {
  constructor(app, screen2) {
    this.app = app;
    this.W = app.world;
    this.screen = screen2;
    this.id = ids++;
    this.kind = "quads";
    this.data = new Uint32Array(16 * 64);
    this.F = new Float32Array(this.data.buffer);
    this.n = 0;
    this.clips = new Uint32Array(4 * 16);
    this.nodes = [];
    this.redo = false;
    this.changed = /* @__PURE__ */ new Set();
    this.dirty = true;
    this.fixedDirty = true;
    this.order = 0;
  }
  view(w, h) {
    const d = this.app.dpr, c = this.app.view, s = this.screen;
    V[0] = s ? 0 : c.x + w / d / 2;
    V[1] = s ? 0 : c.y + h / d / 2;
    V[2] = s ? 0 : w / 2;
    V[3] = s ? 0 : h / 2;
    const k = s ? d : d * c.zoom, a = s ? 0 : c.angle;
    V[4] = Math.cos(a) * k;
    V[5] = Math.sin(a) * k;
    V[8] = w;
    V[9] = h;
    return V;
  }
  add(n) {
    n.layer = this;
    n.seq = ids++;
    this.nodes.push(n);
    this.redo = true;
    return n;
  }
  remove(n) {
    const i = this.nodes.indexOf(n);
    if (i >= 0) this.nodes.splice(i, 1);
    n.layer = null;
    this.redo = true;
    for (const k of n.kids || []) k.remove();
  }
  flush() {
    if (this.redo) {
      this.nodes.sort((a, b) => a.v.z - b.v.z || a.seq - b.seq);
      let n = 0;
      for (const q of this.nodes) {
        q.at = n;
        n += q.count();
      }
      while (n * 16 > this.data.length) {
        const d = new Uint32Array(this.data.length * 2);
        this.data = d;
        this.F = new Float32Array(d.buffer);
      }
      this.n = n;
      for (const q of this.nodes) q.write();
      this.dirty = true;
      this.redo = false;
      this.changed.clear();
    } else if (this.changed.size) {
      for (const q of this.changed) if (q.layer) q.write();
      this.changed.clear();
      this.dirty = true;
    }
  }
  quad(i, x, y, w, h, angle, corner, border, soft, uv, c0, c1, kind) {
    const k = i * 16, f = this.F, d = this.data;
    f[k] = x;
    f[k + 1] = y;
    f[k + 2] = w;
    f[k + 3] = h;
    f[k + 4] = angle;
    f[k + 5] = corner;
    f[k + 6] = border;
    f[k + 7] = soft;
    f[k + 8] = uv[0];
    f[k + 9] = uv[1];
    f[k + 10] = uv[2];
    f[k + 11] = uv[3];
    d[k + 12] = c0;
    d[k + 13] = c1;
    d[k + 14] = kind;
    d[k + 15] = 0;
  }
};
var tint = (c, a) => {
  const v = color(c);
  return pack8([v[0], v[1], v[2], v[3] * a]);
};
var UV0 = [0, 0, 1, 1];
var Node = class _Node {
  constructor(o, base2) {
    this.v = { x: 0, y: 0, angle: 0, scale: 1, alpha: 1, color: "#fff", z: 0, visible: true, ...base2 };
    this.kids = null;
    this.up = null;
    this.events = null;
    for (const k in o) this[k] = o[k];
  }
  touch() {
    if (this.layer) this.layer.changed.add(this);
    if (this.kids) for (const k of this.kids) k.touch();
  }
  at2() {
    let { x, y, angle, scale, alpha, visible } = this.v;
    for (let p = this.up; p; p = p.up) {
      const c = Math.cos(p.v.angle), s = Math.sin(p.v.angle), q = p.v.scale;
      [x, y] = [p.v.x + (x * c - y * s) * q, p.v.y + (x * s + y * c) * q];
      angle += p.v.angle;
      scale *= q;
      alpha *= p.v.alpha;
      visible &&= p.v.visible;
    }
    return { x, y, angle, scale, alpha: visible ? alpha : 0 };
  }
  attach(child) {
    child.up?.kids?.delete(child);
    child.up = this;
    (this.kids ||= /* @__PURE__ */ new Set()).add(child);
    child.touch();
    return child;
  }
  on(name, f) {
    (this.events ||= {})[name] = f;
    if (this.layer) this.layer.app.input.tappable = true;
    else _Node.tap = true;
    return this;
  }
  count() {
    return 1;
  }
  get bounds() {
    return [this.v.w || 0, this.v.h || 0];
  }
  hit(px, py) {
    const t = this.at2();
    if (t.alpha <= 0) return false;
    const dx = px - t.x, dy = py - t.y, c = Math.cos(-t.angle), s = Math.sin(-t.angle), [w, h] = this.bounds;
    return Math.abs(dx * c - dy * s) <= w * t.scale / 2 + (this.v.reach || 0) && Math.abs(dx * s + dy * c) <= h * t.scale / 2 + (this.v.reach || 0);
  }
  remove() {
    this.up?.kids?.delete(this);
    this.layer?.remove(this);
  }
  distanceTo(o) {
    return Math.hypot(this.x - o.x, this.y - o.y);
  }
};
var props = (C, list, re) => {
  for (const k of list) Object.defineProperty(C.prototype, k, { get() {
    return this.v[k];
  }, set(x) {
    if (this.v[k] === x) return;
    this.v[k] = x;
    if (re?.includes(k)) this.changed?.(k);
    else if (k === "z" && this.layer) this.layer.redo = true;
    else this.touch();
  }, enumerable: true, configurable: true });
};
props(Node, ["x", "y", "angle", "scale", "alpha", "color", "z", "visible", "reach"]);
var Pic = class extends Node {
  // a picture
  constructor(sheet, img, o) {
    super({}, { w: 0, h: 0, frame: 0, cols: 1, rows: 1, flip: false, flipY: false });
    this.sheet = sheet;
    this.image = img;
    for (const k in o) this[k] = o[k];
    const r = this.region;
    if (r) {
      const w = r.fullW / this.v.cols, h = r.fullH / this.v.rows;
      if (!o.w && !o.h) {
        this.v.w = w;
        this.v.h = h;
      } else if (!o.h) this.v.h = o.w * h / w;
      else if (!o.w) this.v.w = o.h * w / h;
    }
  }
  set image(img) {
    this.img = img;
    this.region = img ? this.sheet.picture(img) : null;
    this.touch();
  }
  get image() {
    return this.img;
  }
  play(frames, fps = 12, loop = true) {
    this.anim = { frames, fps, loop, t: 0 };
    return this;
  }
  tick(dt) {
    const a = this.anim;
    if (!a) return;
    a.t += dt;
    const n = a.t * a.fps | 0;
    if (!a.loop && n >= a.frames.length) {
      this.frame = a.frames[a.frames.length - 1];
      this.anim = null;
      this.events?.end?.();
      return;
    }
    this.frame = a.frames[n % a.frames.length];
  }
  write() {
    const v = this.v, t = this.at2(), r = this.region;
    if (!r) return this.layer.quad(this.at, 0, 0, 0, 0, 0, 0, 0, 0, UV0, 0, 0, 1);
    let [a, b, c, d] = r.uv;
    if (v.cols > 1 || v.rows > 1) {
      const cw = (c - a) / v.cols, ch = (d - b) / v.rows, i = v.frame % v.cols, j = Math.floor(v.frame / v.cols) % v.rows, e = 0.5 / this.sheet.size;
      [a, b, c, d] = [a + i * cw + e, b + j * ch + e, a + (i + 1) * cw - e, b + (j + 1) * ch - e];
    }
    if (v.flip) [a, c] = [c, a];
    if (v.flipY) [b, d] = [d, b];
    this.layer.quad(this.at, t.x, t.y, v.w * t.scale, v.h * t.scale, t.angle, 0, 0, 0, [a, b, c, d], tint(v.color, t.alpha), 0, 1 | r.layer << 8);
  }
};
props(Pic, ["w", "h", "frame", "cols", "rows", "flip", "flipY"]);
var Box2 = class extends Node {
  // rectangles, circles, pills, with border, gradient and shadow
  constructor(o) {
    super(o, { w: 100, h: 100, radius: 0, border: 0, borderColor: "#000", color2: null, shadow: 0, shadowColor: "rgba(0,0,0,.35)", shadowY: 0 });
  }
  count() {
    return this.v.shadow > 0 ? 2 : 1;
  }
  write() {
    const v = this.v, t = this.at2(), k = t.scale;
    let i = this.at;
    if (v.shadow > 0) {
      this.layer.quad(i++, t.x, t.y + v.shadowY * k, v.w * k, v.h * k, t.angle, (v.radius + v.shadow * 0.5) * k, 0, v.shadow * k, UV0, tint(v.shadowColor, t.alpha), 0, 0);
    }
    this.layer.quad(i, t.x, t.y, v.w * k, v.h * k, t.angle, v.radius * k, v.border ? v.border * k : v.color2 ? -1 : 0, 0, UV0, tint(v.color, t.alpha), v.border ? tint(v.borderColor, t.alpha) : tint(v.color2 || v.color, t.alpha), 0);
  }
  changed() {
    if (this.layer) this.layer.redo = true;
  }
};
props(Box2, ["w", "h", "radius", "border", "borderColor", "color2", "shadowColor", "shadowY"]);
props(Box2, ["shadow"], ["shadow"]);
var Line2 = class extends Node {
  // points: [x, y, x, y, ...]
  constructor(o) {
    super(o, { points: [0, 0, 1, 1], width: 3, closed: false });
  }
  count() {
    const p = this.v.points;
    return Math.max(0, p.length / 2 - (this.v.closed ? 0 : 1));
  }
  write() {
    const v = this.v, t = this.at2(), p = v.points, n = p.length / 2, c = tint(v.color, t.alpha), cs = Math.cos(t.angle) * t.scale, sn = Math.sin(t.angle) * t.scale, q = (i) => [t.x + p[i * 2] * cs - p[i * 2 + 1] * sn, t.y + p[i * 2] * sn + p[i * 2 + 1] * cs];
    for (let i = 0, m = this.count(); i < m; i++) {
      const [a, b] = q(i), [d, e] = q((i + 1) % n), w = v.width * t.scale;
      this.layer.quad(this.at + i, (a + d) / 2, (b + e) / 2, Math.hypot(d - a, e - b) + w, w, Math.atan2(e - b, d - a), w / 2, 0, 0, UV0, c, 0, 0);
    }
  }
  changed() {
    if (this.layer) this.layer.redo = true;
  }
};
props(Line2, ["width"]);
props(Line2, ["points", "closed"], ["points", "closed"]);
var split = typeof Intl !== "undefined" && Intl.Segmenter ? /* @__PURE__ */ ((s) => (t) => /^[\x20-\x7e\n]*$/.test(t) ? [...t] : [...s.segment(t)].map((x) => x.segment))(new Intl.Segmenter()) : (t) => Array.from(t);
var Label = class extends Node {
  // text
  constructor(sheet, text, o) {
    super({}, { text: String(text), size: 24, font: "system-ui, sans-serif", weight: 600, align: "center", width: 0, line: 1.25, space: 0, outline: 0, outlineColor: "#000" });
    this.sheet = sheet;
    for (const k in o) this[k] = o[k];
    this.layout();
  }
  layout() {
    const v = this.v, S = this.sheet, dpr = S.app.dpr, sharp = v.size * dpr <= 44 && !v.outline && !v.angle && !this.up, px = sharp ? Math.max(6, Math.round(v.size * dpr)) : 56, k = sharp ? 1 / dpr : v.size / 56, lines = [];
    this.sharp = sharp;
    for (const para of v.text.split("\n")) {
      let line = [], x = 0, brk = -1, bx = 0;
      for (const ch of split(para)) {
        const p = line[line.length - 1];
        if (p) {
          const kern = S.advance(v.font, v.weight, p.ch, ch) - S.advance(v.font, v.weight, p.ch);
          x += kern * v.size;
        }
        const w = S.advance(v.font, v.weight, ch) * v.size + v.space;
        if (v.width && x + w > v.width && line.length && ch !== " ") {
          if (brk >= 0) {
            const rest = line.splice(brk + 1);
            lines.push({ g: line.slice(0, brk), w: bx });
            const o = rest.length ? rest[0].x : x;
            line = rest.map((g) => ({ ch: g.ch, x: g.x - o }));
            x -= o;
          } else {
            lines.push({ g: line, w: x });
            line = [];
            x = 0;
          }
          brk = -1;
        }
        if (ch === " ") {
          brk = line.length;
          bx = x;
        }
        line.push({ ch, x });
        x += w;
      }
      lines.push({ g: line, w: x });
    }
    const W = v.width || Math.max(...lines.map((l) => l.w), 0), lh = v.size * v.line, H = lh * lines.length;
    this.tw = W;
    this.th = H;
    this.g = [];
    lines.forEach((l, i) => {
      const ox = v.align === "left" ? -W / 2 : v.align === "right" ? W / 2 - l.w : -l.w / 2, y = -H / 2 + lh * i + lh / 2 + v.size * 0.35;
      for (const c of l.g) {
        const g = S.glyph(v.font, v.weight, c.ch, px, !sharp);
        if (!g.empty) this.g.push({ g, x: ox + c.x + g.x * k, y: y + g.y * k, w: g.w * k, h: g.h * k });
      }
    });
  }
  get bounds() {
    return [this.tw, this.th];
  }
  get w() {
    return this.tw;
  }
  get h() {
    return this.th;
  }
  count() {
    return this.g.length;
  }
  // For left- and right-aligned text without a width, x is that edge.
  write() {
    const v = this.v, t = this.at2(), c0 = tint(v.color, t.alpha), c1 = tint(v.outline ? v.outlineColor : v.color, t.alpha), cs = Math.cos(t.angle) * t.scale, sn = Math.sin(t.angle) * t.scale, D = this.sheet.app.dpr, ax = v.width ? 0 : v.align === "left" ? this.tw / 2 : v.align === "right" ? -this.tw / 2 : 0, snap = this.sharp && t.scale === 1 && (this.layer.screen || this.layer.app.view.zoom === 1), q = (x) => snap ? Math.round(x * D) / D : x;
    let i = this.at;
    for (const e of this.g) {
      const x = e.x + ax + e.w / 2, y = e.y + e.h / 2, px = t.x + x * cs - y * sn, py = t.y + x * sn + y * cs;
      this.layer.quad(i++, q(px - e.w / 2) + e.w / 2, q(py - e.h / 2) + e.h / 2, e.w * t.scale, e.h * t.scale, t.angle, 0, Math.min(v.outline / v.size * 56 / 16, 0.45), 0, e.g.region.uv, e.g.color ? pack8([1, 1, 1, t.alpha]) : c0, c1, (e.g.color ? 1 : this.sharp ? 3 : 2) | e.g.region.layer << 8);
    }
  }
  changed() {
    this.layout();
    if (this.layer) this.layer.redo = true;
  }
};
props(Label, ["outlineColor"]);
props(Label, ["text", "size", "font", "weight", "align", "width", "line", "space", "outline"], ["text", "size", "font", "weight", "align", "width", "line", "space", "outline"]);
var Sprites = class {
  constructor(app, n, img, init) {
    this.app = app;
    this.W = app.world;
    this.id = ids++;
    this.kind = "sprites";
    this.n = n;
    this.xf = new Float32Array(n * 4);
    this.fixed = new Uint32Array(n * 8);
    this.dirty = this.fixedDirty = true;
    this.order = 0;
    const f = new Float32Array(this.fixed.buffer), r = img ? app.sheet.picture(img) : app.sheet.picture(app.dot), init_ = {}, o = {};
    let lo = 1e9, hi = 0;
    for (let i = 0; i < n; i++) {
      for (const k2 in o) if (!(k2 in init_)) delete o[k2];
      o.x = o.y = o.angle = 0;
      o.scale = 1;
      o.w = r.fullW;
      o.h = r.fullH;
      o.color = null;
      o.alpha = 1;
      o.r = o.g = o.b = 1;
      o.uv = null;
      o.i = i;
      o.n = n;
      init?.(o, i);
      this.xf.set([o.x, o.y, o.angle, o.scale], i * 4);
      const q = o.uv || [0, 0, 1, 1], [a, b, c, d] = r.uv, k = i * 8, u = (x, y) => u16(a + (c - a) * x) | u16(b + (d - b) * y) << 16;
      f[k] = o.w;
      f[k + 1] = o.h;
      this.fixed[k + 2] = u(q[0], q[1]);
      this.fixed[k + 3] = u(q[2], q[3]);
      const e = o.color != null ? color(o.color) : [o.r, o.g, o.b, 1];
      this.fixed[k + 4] = pack8([e[0], e[1], e[2], e[3] * o.alpha]);
      this.fixed[k + 5] = r.layer;
      const e2 = Math.max((q[2] - q[0]) * r.w / Math.abs(o.w * o.scale || 1), (q[3] - q[1]) * r.h / Math.abs(o.h * o.scale || 1));
      if (Math.abs(e2) < lo) lo = Math.abs(e2);
      if (Math.abs(e2) > hi) hi = Math.abs(e2);
      for (const p in o) if (!/^(x|y|angle|scale|w|h|color|alpha|r|g|b|uv|i|n)$/.test(p) && typeof o[p] === "number") (init_[p] ||= new Float32Array(n))[i] = o[p];
    }
    this.init = init_;
    this.lo = lo;
    this.hi = hi;
  }
  // The one picture size that suits every sprite in the group, or -1 if they differ too much (or change size as they move).
  mip() {
    if (this.motion && /\.scale\s*[-+*/]?=[^=]/.test(this.motion.fn)) return -1;
    const k = this.app.dpr * this.app.view.zoom, m = (v) => Math.max(0, Math.min(3, Math.round(Math.log2(Math.max(v / k, 1e-3)) - 0.1))), a = m(this.lo);
    return a === m(this.hi) ? a : -1;
  }
  view(w, h) {
    return Layer.prototype.view.call(this, w, h);
  }
  update(fn, o = {}) {
    this.stop();
    this.motion = new Motion(this.W, fn, { base: 0, n: this.n, list: this, names: Object.keys(this.init), init: this.init, values: o.values, on: o.on });
    this.W.fns.push(this.motion);
    return this;
  }
  set(v) {
    Object.assign(this.motion.given, v);
    this.motion.sync();
    return this;
  }
  stop() {
    if (this.motion) {
      this.W.fns.splice(this.W.fns.indexOf(this.motion), 1);
      this.motion = null;
    }
  }
  remove() {
    this.stop();
    const l = this.W.lists, i = l.indexOf(this);
    if (i >= 0) l.splice(i, 1);
    this.app.renderer.forget(this);
  }
};

// src/gltf.js
var SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16, MAT3: 9, MAT2: 4 };
var TYPE = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
var DIV = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535, 5125: 4294967295 };
var srgb = (v) => v <= 31308e-7 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
var trs = (t, r, s) => {
  const [x, y, z, w] = r, a = x * x, b = y * y, c = z * z;
  return [(1 - 2 * (b + c)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0, 2 * (x * y - z * w) * s[1], (1 - 2 * (a + c)) * s[1], 2 * (y * z + x * w) * s[1], 0, 2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (a + b)) * s[2], 0, t[0], t[1], t[2], 1];
};
var I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
var Model = class {
  constructor(o) {
    Object.assign(this, { parts: [], clips: /* @__PURE__ */ new Map(), skin: null, lo: [0, 0, 0], hi: [0, 0, 0], name: "" }, o);
  }
  get width() {
    return this.hi[0] - this.lo[0];
  }
  get height() {
    return this.hi[1] - this.lo[1];
  }
  get depth() {
    return this.hi[2] - this.lo[2];
  }
};
var tools;
var meshTools = () => tools ||= import(meshTools.url || "./tachyon-mesh.js").then(async (m) => {
  await Promise.all([m.simplifier.ready, m.decoder.ready]);
  return m;
}).catch(() => null);
async function simplify(geo, min = 1200) {
  if (geo.lods || geo.i.length / 3 < min) return geo;
  const m = await meshTools();
  if (!m) return geo;
  const n = geo.p.length / 3, P = Float32Array.from(geo.p), I = Uint32Array.from(geo.i), A = new Float32Array(n * 5), N = geo.n || normals(P, I);
  for (let k = 0; k < n; k++) {
    A.set([N[k * 3], N[k * 3 + 1], N[k * 3 + 2], geo.uv ? geo.uv[k * 2] : 0, geo.uv ? geo.uv[k * 2 + 1] : 0], k * 5);
  }
  geo.lods = [];
  geo.lodAt = [0, 0, 0];
  let cur = I;
  [0.45, 0.16, 0.05].forEach((f, k) => {
    try {
      const [i, e] = m.simplifier.simplifyWithAttributes(cur, P, 3, A, 5, [0.5, 0.5, 0.5, 0.2, 0.2], null, Math.max(36, Math.floor(I.length * f / 3) * 3), 0.12);
      if (i.length < cur.length * 0.85) {
        cur = i;
        geo.lods.push({ i });
        geo.lodAt[geo.lods.length - 1] = clamp(26e-4 / Math.max(e, 1e-4), 0.012, 0.55);
      }
    } catch {
    }
  });
  for (let k = 1; k < 3; k++) geo.lodAt[k] = Math.min(geo.lodAt[k], geo.lodAt[k - 1] * 0.6);
  if (!geo.lods.length) delete geo.lods;
  return geo;
}
async function loadGLTF(app, src, o = {}) {
  const W = app.world;
  let bin = src, base2 = "";
  if (typeof src === "string") {
    base2 = new URL(src, location.href).href;
    const r = await fetch(src);
    if (!r.ok) throw new Error(`Tachyon: could not load ${src} (${r.status}).`);
    bin = await r.arrayBuffer();
  }
  let J, chunk = null;
  const dv = new DataView(bin);
  if (dv.getUint32(0, true) === 1179937895) {
    let at = 12;
    while (at < bin.byteLength) {
      const n = dv.getUint32(at, true), t = dv.getUint32(at + 4, true);
      if (t === 1313821514) J = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, at + 8, n)));
      else if (t === 5130562) chunk = new Uint8Array(bin, at + 8, n);
      at += 8 + n;
    }
  } else J = JSON.parse(new TextDecoder().decode(bin));
  for (const x of J.extensionsRequired || []) if (/draco|basisu/i.test(x)) throw new Error(`Tachyon: this model uses ${x}, which isn't supported. Export it without Draco or KTX2 compression (meshopt compression is fine).`);
  const get = async (u) => {
    const r = await fetch(u.startsWith("data:") ? u : new URL(u, base2).href);
    if (!r.ok) throw new Error(`Tachyon: could not load ${u}.`);
    return new Uint8Array(await r.arrayBuffer());
  }, buffers = await Promise.all((J.buffers || []).map((b) => b.uri ? get(b.uri) : b.extensions?.EXT_meshopt_compression?.fallback ? null : chunk));
  const packed = (J.bufferViews || []).some((v) => v.extensions?.EXT_meshopt_compression || v.extensions?.KHR_meshopt_compression), dec = packed ? (await meshTools())?.decoder : null;
  if (packed && !dec) throw new Error("Tachyon: this model is compressed and needs tachyon-mesh.js next to the engine.");
  const views = (J.bufferViews || []).map((v) => {
    const c = v.extensions?.EXT_meshopt_compression || v.extensions?.KHR_meshopt_compression;
    if (c) {
      const out = new Uint8Array(c.count * c.byteStride), s = buffers[c.buffer];
      dec.decodeGltfBuffer(out, c.count, c.byteStride, s.subarray(c.byteOffset || 0, (c.byteOffset || 0) + c.byteLength), c.mode, c.filter);
      return out;
    }
    const b = buffers[v.buffer];
    return b.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
  });
  const read = (i, int) => {
    const a = J.accessors[i], n = SIZE[a.type], T2 = TYPE[a.componentType], out = new (int ? Uint32Array : Float32Array)(a.count * n), d = a.normalized ? 1 / DIV[a.componentType] : 1, pull = (view, off, count, stride, put) => {
      const v = views[view], w = T2.BYTES_PER_ELEMENT, D = new DataView(v.buffer, v.byteOffset, v.byteLength), g = { 5120: "getInt8", 5121: "getUint8", 5122: "getInt16", 5123: "getUint16", 5125: "getUint32", 5126: "getFloat32" }[a.componentType], s = stride || w * n;
      for (let k = 0; k < count; k++) for (let c = 0; c < n; c++) put(k, c, Math.max(D[g](off + k * s + c * w, true) * d, a.normalized ? -1 : -Infinity));
    };
    if (a.bufferView != null) pull(a.bufferView, a.byteOffset || 0, a.count, J.bufferViews[a.bufferView].byteStride, (k, c, v) => {
      out[k * n + c] = v;
    });
    if (a.sparse) {
      const s = a.sparse, iv = views[s.indices.bufferView], S = TYPE[s.indices.componentType], idx = new S(iv.slice(s.indices.byteOffset || 0, (s.indices.byteOffset || 0) + s.count * S.BYTES_PER_ELEMENT).buffer);
      pull(s.values.bufferView, s.values.byteOffset || 0, s.count, 0, (k, c, v) => {
        out[idx[k] * n + c] = v;
      });
    }
    return out;
  };
  const texs = /* @__PURE__ */ new Map(), tex = (t, data) => {
    if (!t) return null;
    const key = t.index + (data ? "d" : "c");
    if (!texs.has(key)) {
      const d = J.textures[t.index], im = J.images[d.source ?? d.extensions?.EXT_texture_webp?.source], s = J.samplers?.[d.sampler] || {}, T2 = W.addTexture({ data: new Uint8Array(data ? [128, 128, 255, 255] : [200, 200, 200, 255]), width: 1, height: 1 }, { data, wrap: { 33071: "clamp", 33648: "mirror" }[s.wrapS] || "repeat", pixel: s.magFilter === 9728 });
      texs.set(key, T2);
      jobs.push((async () => {
        const bytes = im.uri ? await get(im.uri) : views[im.bufferView], bmp = await createImageBitmap(new Blob([bytes], { type: im.mimeType || "image/png" }), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
        W.setTexture(T2, await fit(bmp, app.maxTexture));
      })().catch((e) => console.warn("Tachyon: a picture in the model failed to load.", e)));
    }
    return texs.get(key);
  }, jobs = [];
  const mats = (J.materials || []).map((m) => {
    const p = m.pbrMetallicRoughness || {}, x = m.extensions || {}, f = p.baseColorFactor || [1, 1, 1, 1], tr = (p.baseColorTexture || m.normalTexture || {}).extensions?.KHR_texture_transform, g = m.emissiveFactor || [0, 0, 0], glass = x.KHR_materials_transmission?.transmissionFactor || 0, gs = Math.max(...g);
    return W.addMaterial({ color: [srgb(f[0]), srgb(f[1]), srgb(f[2]), 1], alpha: glass ? Math.min(f[3], 1 - glass * 0.8) : m.alphaMode === "BLEND" ? f[3] : 1, see: m.alphaMode === "BLEND" || glass > 0, cut: m.alphaMode === "MASK" ? m.alphaCutoff ?? 0.5 : 0, rough: p.roughnessFactor ?? 1, metal: p.metallicFactor ?? 1, map: tex(p.baseColorTexture), roughMap: tex(p.metallicRoughnessTexture, true), normalMap: tex(m.normalTexture, true), bump: m.normalTexture?.scale ?? 1, aoMap: tex(m.occlusionTexture, true), ao: m.occlusionTexture?.strength ?? 1, glow: gs > 0 ? g.map(srgb) : null, glowMap: tex(m.emissiveTexture), glowPower: x.KHR_materials_emissive_strength?.emissiveStrength ?? 1, sides: m.doubleSided ? 2 : 1, unlit: !!x.KHR_materials_unlit, coat: x.KHR_materials_clearcoat?.clearcoatFactor || 0, coatRough: x.KHR_materials_clearcoat?.clearcoatRoughnessFactor || 0, tile: tr?.scale || [1, 1], offset: tr?.offset || [0, 0] });
  });
  let plain;
  const matOf = (i) => mats[i] || (plain ||= W.addMaterial({ rough: 0.8 }));
  const N = (J.nodes || []).map((n) => {
    let t = n.translation || [0, 0, 0], r = n.rotation || [0, 0, 0, 1], s = n.scale || [1, 1, 1];
    if (n.matrix) {
      const m = n.matrix, l = [0, 4, 8].map((k) => Math.hypot(m[k], m[k + 1], m[k + 2]));
      if (m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]) < 0) l[0] = -l[0];
      t = [m[12], m[13], m[14]];
      s = l;
      r = quat.fromAxes(...[0, 4, 8].map((k, i) => [m[k] / l[i], m[k + 1] / l[i], m[k + 2] / l[i]]));
    }
    return { t, r, s, up: -1, n };
  });
  N.forEach((n, i) => (n.n.children || []).forEach((c) => {
    N[c].up = i;
  }));
  const order = [], seen = /* @__PURE__ */ new Set(), visit = (i) => {
    order.push(i);
    seen.add(i);
    (N[i].n.children || []).forEach(visit);
  };
  ((J.scenes || [])[J.scene || 0]?.nodes || N.map((_, i) => i).filter((i) => N[i].up < 0)).forEach(visit);
  const pose = (T2, R, S) => {
    const G = [];
    for (const i of order) {
      const L = trs(T2[i] || N[i].t, R[i] || N[i].r, S[i] || N[i].s);
      G[i] = N[i].up >= 0 && G[N[i].up] ? mul4(new Float64Array(16), G[N[i].up], L) : L;
    }
    return G;
  }, rest = pose([], [], []);
  const animated = !!(J.animations?.length || J.skins?.length) && o.still !== true, joints = [], jointOf = /* @__PURE__ */ new Map(), joint = (node, ibm, key) => {
    if (!jointOf.has(key)) {
      jointOf.set(key, joints.length);
      joints.push({ node, ibm });
    }
    return jointOf.get(key);
  };
  const moving = /* @__PURE__ */ new Set();
  if (animated) {
    for (const a of J.animations || []) for (const c of a.channels) moving.add(c.target.node);
  }
  const lead = (i) => {
    let r = -1;
    for (let k = i; k >= 0; k = N[k].up) if (moving.has(k)) {
      r = i;
      break;
    }
    return r;
  };
  const buckets = /* @__PURE__ */ new Map(), lo = [1e30, 1e30, 1e30], hi = [-1e30, -1e30, -1e30];
  for (const i of order) {
    const nd = N[i].n;
    if (nd.mesh == null) continue;
    const sk = animated && nd.skin != null ? J.skins[nd.skin] : null, G = rest[i];
    let map = null, still = 0;
    if (sk) {
      const ib = sk.inverseBindMatrices != null ? read(sk.inverseBindMatrices) : null;
      map = sk.joints.map((j, k) => joint(j, ib ? Array.from(ib.subarray(k * 16, k * 16 + 16)) : I4, nd.skin + ":" + k));
    } else if (animated) {
      const q = lead(i);
      still = q >= 0 ? joint(i, I4, "n" + i) : joint(-1, I4, "root");
      if (q < 0) map = null;
    }
    for (const pr of J.meshes[nd.mesh].primitives) {
      if ((pr.mode ?? 4) !== 4) continue;
      const A = pr.attributes, p = read(A.POSITION), idx = pr.indices != null ? read(pr.indices, true) : Uint32Array.from({ length: p.length / 3 }, (_, k) => k), nr = A.NORMAL != null ? read(A.NORMAL) : normals(p, idx), uv = A.TEXCOORD_0 != null ? read(A.TEXCOORD_0) : null, col = A.COLOR_0 != null ? read(A.COLOR_0) : null, cn = col ? SIZE[J.accessors[A.COLOR_0].type] : 0, jj = map && A.JOINTS_0 != null ? read(A.JOINTS_0, true) : null, ww = map && A.WEIGHTS_0 != null ? read(A.WEIGHTS_0) : null, n = p.length / 3, bake = !animated || !sk && lead(i) < 0;
      if (bake) {
        const M = G, Q = invert4(M);
        for (let k = 0; k < n; k++) {
          const [x, y, z] = [p[k * 3], p[k * 3 + 1], p[k * 3 + 2]], [a, b, c] = [nr[k * 3], nr[k * 3 + 1], nr[k * 3 + 2]];
          p[k * 3] = M[0] * x + M[4] * y + M[8] * z + M[12];
          p[k * 3 + 1] = M[1] * x + M[5] * y + M[9] * z + M[13];
          p[k * 3 + 2] = M[2] * x + M[6] * y + M[10] * z + M[14];
          const u = Q[0] * a + Q[1] * b + Q[2] * c, v = Q[4] * a + Q[5] * b + Q[6] * c, w = Q[8] * a + Q[9] * b + Q[10] * c, l = Math.hypot(u, v, w) || 1;
          nr[k * 3] = u / l;
          nr[k * 3 + 1] = v / l;
          nr[k * 3 + 2] = w / l;
        }
        if (M[0] * (M[5] * M[10] - M[6] * M[9]) - M[4] * (M[1] * M[10] - M[2] * M[9]) + M[8] * (M[1] * M[6] - M[2] * M[5]) < 0) for (let k = 0; k < idx.length; k += 3) {
          const t = idx[k];
          idx[k] = idx[k + 1];
          idx[k + 1] = t;
        }
      }
      let B = buckets.get(pr.material ?? -1);
      if (!B) buckets.set(pr.material ?? -1, B = { p: [], n: [], uv: [], c: [], j: [], w: [], i: [], v: 0, col: false });
      B.p.push(p);
      B.n.push(nr);
      B.uv.push(uv || new Float32Array(n * 2));
      if (col) B.col = true;
      const C = new Float32Array(n * 4).fill(1);
      if (col) for (let k = 0; k < n; k++) for (let c = 0; c < cn; c++) C[k * 4 + c] = col[k * cn + c];
      B.c.push(C);
      if (animated) {
        const jo = new Uint16Array(n * 4), we = new Float32Array(n * 4);
        for (let k = 0; k < n; k++) {
          if (jj) {
            let s = 0;
            for (let c = 0; c < 4; c++) {
              jo[k * 4 + c] = map[jj[k * 4 + c]] ?? 0;
              we[k * 4 + c] = ww[k * 4 + c];
              s += we[k * 4 + c];
            }
            if (s > 0) for (let c = 0; c < 4; c++) we[k * 4 + c] /= s;
            else we[k * 4] = 1;
          } else {
            jo[k * 4] = still;
            we[k * 4] = 1;
          }
        }
        B.j.push(jo);
        B.w.push(we);
      }
      B.i.push(idx.map((x) => x + B.v));
      B.v += n;
    }
  }
  const flat = (l, T2) => {
    const o2 = new T2(l.reduce((a, x) => a + x.length, 0));
    let k = 0;
    for (const x of l) {
      o2.set(x, k);
      k += x.length;
    }
    return o2;
  };
  const JN = joints.length;
  if (JN > 256) console.warn(`Tachyon: this model has ${JN} moving parts; only 256 are supported, so some may look wrong.`);
  const skinM = (G) => {
    const d = new Float32Array(JN * 12), M = new Float64Array(16);
    joints.forEach((j, k) => {
      const m = j.node < 0 ? I4 : mul4(M, G[j.node], j.ibm);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) d[k * 12 + r * 4 + c] = m[c * 4 + r];
    });
    return d;
  };
  const clips = /* @__PURE__ */ new Map();
  let skin = null, restM = null, radius = 0, center = null;
  if (animated && JN) {
    restM = skinM(rest);
    clips.set("rest", { name: "rest", at: W.addClip(restM), frames: 1, fps: 1, joints: JN, duration: 0 });
    const far = [];
    for (const [ai, a] of (J.animations || []).entries()) {
      const ch = a.channels.filter((c) => c.target.node != null && c.target.path !== "weights").map((c) => {
        const s = a.samplers[c.sampler];
        return { node: c.target.node, path: c.target.path, t: read(s.input), v: read(s.output), mode: s.interpolation || "LINEAR", n: c.target.path === "rotation" ? 4 : 3, k: 0 };
      }), end = Math.max(...ch.map((c) => c.t[c.t.length - 1]), 1e-3), fps = Math.min(30, Math.max(12, o.fps || 30)), frames = Math.max(2, Math.round(end * fps) + 1), data = new Float32Array(frames * JN * 12);
      for (let f = 0; f < frames; f++) {
        const time = f / (frames - 1) * end, T2 = [], R = [], S = [];
        for (const c of ch) {
          const t = c.t, L = t.length;
          while (c.k < L - 2 && t[c.k + 1] <= time) c.k++;
          const k0 = c.k, k1 = Math.min(k0 + 1, L - 1), dt = t[k1] - t[k0], u = dt > 0 ? clamp((time - t[k0]) / dt) : 0, n = c.n;
          let v;
          if (c.mode === "CUBICSPLINE") {
            const at = (k, w) => Array.from(c.v.subarray((k * 3 + w) * n, (k * 3 + w) * n + n)), p0 = at(k0, 1), m0 = at(k0, 2), p1 = at(k1, 1), m1 = at(k1, 0), u2 = u * u, u3 = u2 * u;
            v = p0.map((_, i) => (2 * u3 - 3 * u2 + 1) * p0[i] + (u3 - 2 * u2 + u) * dt * m0[i] + (3 * u2 - 2 * u3) * p1[i] + (u3 - u2) * dt * m1[i]);
            if (n === 4) v = quat.normalize(v);
          } else {
            const A = Array.from(c.v.subarray(k0 * n, k0 * n + n)), B = Array.from(c.v.subarray(k1 * n, k1 * n + n));
            v = c.mode === "STEP" ? A : n === 4 ? quat.slerp(A, B, u) : A.map((x, i) => x + (B[i] - x) * u);
          }
          (c.path === "translation" ? T2 : c.path === "rotation" ? R : S)[c.node] = v;
        }
        const G = pose(T2, R, S);
        data.set(skinM(G), f * JN * 12);
        if (f % 3 === 0) {
          for (const j of joints) if (j.node >= 0) far.push([G[j.node][12], G[j.node][13], G[j.node][14]]);
        }
      }
      let nm = a.name || "clip " + ai;
      while (clips.has(nm)) nm += "+";
      clips.set(nm, { name: nm, at: W.addClip(data), frames, fps: (frames - 1) / end, joints: JN, duration: end });
    }
    skin = { joints: JN, names: joints.map((j) => j.node < 0 ? "root" : J.nodes[j.node].name || "bone " + j.node), bind: joints.map((j) => {
      const m = invert4(j.ibm);
      return [m[0], m[4], m[8], m[12], m[1], m[5], m[9], m[13], m[2], m[6], m[10], m[14]];
    }) };
    skin.far = far;
  }
  const parts = [], geos = [];
  for (const [mi, B] of buckets) {
    const g = { p: flat(B.p, Float32Array), n: flat(B.n, Float32Array), uv: flat(B.uv, Float32Array), i: flat(B.i, Uint32Array) };
    if (B.col) g.c = flat(B.c, Float32Array);
    if (animated && JN) {
      g.j = flat(B.j, Uint16Array);
      g.w = flat(B.w, Float32Array);
    }
    const n = g.p.length / 3;
    let reach = 0;
    for (let k = 0; k < n; k++) {
      let [x, y, z] = [g.p[k * 3], g.p[k * 3 + 1], g.p[k * 3 + 2]];
      if (g.j) {
        const r = [0, 0, 0];
        for (let c = 0; c < 4; c++) {
          const w = g.w[k * 4 + c], q = g.j[k * 4 + c] * 12;
          if (w) for (let e = 0; e < 3; e++) r[e] += w * (restM[q + e * 4] * x + restM[q + e * 4 + 1] * y + restM[q + e * 4 + 2] * z + restM[q + e * 4 + 3]);
        }
        [x, y, z] = r;
        const jn = joints[g.j[k * 4]].node;
        if (jn >= 0) reach = Math.max(reach, Math.hypot(x - rest[jn][12], y - rest[jn][13], z - rest[jn][14]));
      }
      if (x < lo[0]) lo[0] = x;
      if (y < lo[1]) lo[1] = y;
      if (z < lo[2]) lo[2] = z;
      if (x > hi[0]) hi[0] = x;
      if (y > hi[1]) hi[1] = y;
      if (z > hi[2]) hi[2] = z;
    }
    g.reach = reach;
    g.name = (typeof src === "string" ? src.split("/").pop() : "model") + ":" + mi;
    geos.push([g, matOf(mi)]);
  }
  center = [0, 1, 2].map((k) => (lo[k] + hi[k]) / 2);
  radius = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2;
  for (const [g] of geos) if (g.j) {
    let r = radius;
    for (const f of skin.far) r = Math.max(r, Math.hypot(f[0] - center[0], f[1] - center[1], f[2] - center[2]) + g.reach);
    g.center = center;
    g.radius = r;
  }
  for (const [g, m] of geos) {
    if (o.lod !== false) await simplify(g);
    const mesh = W.addMesh(g);
    if (g.j) {
      mesh.lo = [...lo];
      mesh.hi = [...hi];
    }
    parts.push({ mesh, mat: m });
  }
  await Promise.all(jobs);
  return new Model({ parts, clips, skin, lo, hi, name: typeof src === "string" ? src.split("/").pop().replace(/\.\w+$/, "") : "model", world: W });
}
async function fit(bmp, max = 4096) {
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  return k < 1 ? createImageBitmap(bmp, { resizeWidth: Math.round(bmp.width * k), resizeHeight: Math.round(bmp.height * k), resizeQuality: "high", premultiplyAlpha: "none" }) : bmp;
}
function parseHDR(buf, maxW = 2048) {
  const d = new Uint8Array(buf);
  let p = 0, line = "";
  const next = () => {
    line = "";
    while (d[p] !== 10) line += String.fromCharCode(d[p++]);
    p++;
    return line;
  };
  while (next() !== "") if (p > 4e3) throw new Error("Tachyon: that is not a Radiance .hdr picture.");
  const m = /-Y (\d+) \+X (\d+)/.exec(next());
  if (!m) throw new Error("Tachyon: unusual .hdr layout.");
  const h = +m[1], w = +m[2], step = Math.max(1, Math.ceil(w / maxW)), W = Math.floor(w / step), H = Math.floor(h / step), out = new Uint16Array(W * H * 4), row = new Uint8Array(w * 4), f = new Float32Array(1), u = new Uint32Array(f.buffer), half = (v) => {
    if (v <= 0) return 0;
    f[0] = Math.min(v, 65e3);
    const x = u[0], e = (x >> 23 & 255) - 112;
    return e <= 0 ? 0 : e << 10 | x >> 13 & 1023;
  };
  for (let y = 0; y < h; y++) {
    if (d[p] === 2 && d[p + 1] === 2 && (d[p + 2] << 8 | d[p + 3]) === w) {
      p += 4;
      for (let c = 0; c < 4; c++) for (let x = 0; x < w; ) {
        let n = d[p++];
        if (n > 128) {
          const v = d[p++];
          n -= 128;
          while (n--) row[x++ * 4 + c] = v;
        } else while (n--) row[x++ * 4 + c] = d[p++];
      }
    } else {
      for (let x = 0; x < w * 4; x++) row[x] = d[p++];
    }
    if (y % step || y / step >= H) continue;
    const Y = y / step;
    for (let X = 0; X < W; X++) {
      const k = X * step * 4, s = row[k + 3] ? 2 ** (row[k + 3] - 136) : 0, q = (Y * W + X) * 4;
      out[q] = half(row[k] * s);
      out[q + 1] = half(row[k + 1] * s);
      out[q + 2] = half(row[k + 2] * s);
      out[q + 3] = 15360;
    }
  }
  return { width: W, height: H, half: out };
}

// src/physics.js
var STEP = 1 / 60;
var V2 = (x, y, z) => ({ x, y, z });
async function loadPhysics(app, o = {}) {
  const flat = !!o.flat, name = flat ? "rapier2d" : "rapier3d", tries = [].concat(o.url || [new URL(`./${name}.js`, app.base).href, `https://cdn.jsdelivr.net/npm/@dimforge/${name}-compat@0.21.0/dist/rapier.mjs`]);
  let R, err;
  for (const u of tries) try {
    R = await import(u);
    break;
  } catch (e) {
    err = e;
  }
  if (!R) throw new Error(`Tachyon: physics could not load. Put ${name}.js next to the engine. (${err?.message})`);
  R = R.World ? R : R.default;
  await R.init({}).catch(() => R.init());
  return new Physics(app, R, flat, o);
}
var Physics = class {
  constructor(app, R, flat, o) {
    this.app = app;
    this.R = R;
    this.flat = flat;
    this.unit = flat ? o.unit || 50 : 1;
    const g = o.gravity ?? (flat ? 20 : -14), G = Array.isArray(g) ? g : [0, g, 0];
    this.world = new R.World(flat ? { x: G[0], y: G[1] } : V2(...G));
    this.world.timestep = STEP;
    this.events = new R.EventQueue(true);
    this.of = /* @__PURE__ */ new Map();
    this.bodies = /* @__PURE__ */ new Set();
    this.acc = 0;
    this.walkers = /* @__PURE__ */ new Set();
    this.cars = /* @__PURE__ */ new Set();
    this.steps = [];
    this.speed = 1;
    this.time = 0;
  }
  get gravity() {
    const g = this.world.gravity;
    return [g.x, g.y, g.z || 0];
  }
  set gravity(g) {
    const a = Array.isArray(g) ? g : [0, g, 0];
    this.world.gravity = this.flat ? { x: a[0], y: a[1] } : V2(...a);
    for (const b of this.bodies) b.rb.wakeUp();
  }
  // o: 'fixed' | 'moving' | true | { type, shape, mass, bounce, friction, drag, spinDrag, gravity, sensor, fast, upright, lock, group, hits }
  add(t, o = true) {
    if (typeof o === "string") o = { type: o };
    else if (o === true) o = {};
    const R = this.R, type = o.type || "dynamic", D = R.RigidBodyDesc, d = type === "fixed" ? D.fixed() : type === "moving" ? D.kinematicPositionBased() : D.dynamic(), U = this.unit;
    t.b?.remove();
    if (t.up) t.detach();
    if (this.flat) d.setTranslation(t.x / U, t.y / U).setRotation(t.angle || 0);
    else {
      const q = t.q;
      d.setTranslation(t.x, t.y, t.z).setRotation({ x: q[0], y: q[1], z: q[2], w: q[3] });
    }
    d.setLinearDamping(o.drag || 0).setAngularDamping(o.spinDrag ?? (this.flat ? 0 : 0.05)).setGravityScale(o.gravity ?? 1).setCcdEnabled(!!o.fast);
    if (o.upright) this.flat ? d.lockRotations() : d.enabledRotations(false, o.upright !== "fully", false);
    if (o.lock && !this.flat) d.enabledTranslations(!o.lock.includes("x"), !o.lock.includes("y"), !o.lock.includes("z"));
    const rb = this.world.createRigidBody(d), b = new Body(this, t, rb, type, o);
    for (const c of [].concat(this.shape(t, o, type))) {
      if (!c) continue;
      c.setFriction(o.friction ?? 0.7).setRestitution(o.bounce ?? 0).setSensor(!!o.sensor).setActiveEvents(R.ActiveEvents.COLLISION_EVENTS);
      if (o.bounce > 0.3) c.setRestitutionCombineRule(R.CoefficientCombineRule.Max);
      if (o.group !== void 0 || o.hits !== void 0) c.setCollisionGroups((1 << (o.group ?? 0) << 16 | (o.hits === void 0 ? 65535 : [].concat(o.hits).reduce((a, g) => a | 1 << g, 0))) >>> 0);
      if (o.mass && type === "dynamic") c.setMass(o.mass);
      if (type !== "dynamic" || o.sensor) c.setActiveCollisionTypes(R.ActiveCollisionTypes.ALL);
      const col = this.world.createCollider(c, rb);
      this.of.set(col.handle, b);
      b.cols.push(col);
    }
    t.b = b;
    this.bodies.add(b);
    b.save();
    b.save();
    return b;
  }
  shape(t, o, type) {
    const R = this.R, C = R.ColliderDesc, U = this.unit;
    if (this.flat) {
      const v = t.v, s2 = (v.scale || 1) / U, w = (o.w || v.w || t.bounds[0]) * s2 / 2, h = (o.h || v.h || t.bounds[1]) * s2 / 2, k2 = o.shape || (v.radius && v.radius >= Math.min(v.w, v.h) / 2 - 0.5 && Math.abs(v.w - v.h) < 1 ? "circle" : "box");
      return k2 === "circle" || k2 === "sphere" ? C.ball(o.radius ? o.radius / U : Math.min(w, h)) : k2 === "capsule" ? C.capsule(Math.max(0.01, h - w), w) : Array.isArray(k2) ? C.convexHull(Float32Array.from(k2, (x) => x * s2)) : v.radius ? C.roundCuboid(Math.max(0.01, w - v.radius * s2), Math.max(0.01, h - v.radius * s2), v.radius * s2) : C.cuboid(w, h);
    }
    const s = t.scale, z = t.size.map((v) => Math.abs(v) * s), k = o.shape || t.kind || "model", big = Math.max(z[0], z[2]);
    if (o.size && k !== "model") {
      const q = Array.isArray(o.size) ? o.size : [o.size, o.size, o.size];
      z[0] = q[0];
      z[1] = q[1];
      z[2] = q[2];
    }
    switch (k) {
      case "box":
        return t.round ? C.roundCuboid(...z.map((v) => Math.max(5e-3, v / 2 - t.round * Math.min(...z))), t.round * Math.min(...z)) : C.cuboid(z[0] / 2, z[1] / 2, z[2] / 2);
      case "sphere":
        return C.ball(o.radius || Math.max(...z) / 2);
      case "cylinder":
        return C.cylinder(z[1] / 2, big / 2);
      case "cone":
        return C.cone(z[1] / 2, big / 2);
      case "capsule": {
        const r = o.radius || big / 2, h = o.height || z[1] * (t.tall || 1);
        return C.capsule(Math.max(0.01, h / 2 - r), r).setTranslation(0, o.up || 0, 0);
      }
      case "plane":
        return C.cuboid(z[0] / 2, 0.05, z[2] / 2).setTranslation(0, -0.05, 0);
      default: {
        const W = this.app.world, out = [];
        if (k === "fit" || t.anim) {
          const m = t.model, L = m ? m.lo : W.itemMesh[t.items[0]].lo, H = m ? m.hi : W.itemMesh[t.items[0]].hi;
          return C.cuboid(...[0, 1, 2].map((i) => Math.max(0.01, (H[i] - L[i]) / 2 * z[i]))).setTranslation(...[0, 1, 2].map((i) => (H[i] + L[i]) / 2 * z[i]));
        }
        const P = [], I = [];
        for (const i of t.items) {
          const m = W.itemMesh[i], l = m.lods[0], b = P.length / 3;
          for (let v = 0; v < m.p.length; v += 3) P.push(m.p[v] * z[0], m.p[v + 1] * z[1], m.p[v + 2] * z[2]);
          for (let v = 0; v < l.count; v++) I.push(m.i[l.first + v] + b);
        }
        const F = Float32Array.from(P), Q = Uint32Array.from(I);
        if (type === "fixed" || type === "moving" && k !== "hull") return C.trimesh(F, Q, R.TriMeshFlags?.FIX_INTERNAL_EDGES);
        if (k === "pieces" && C.convexDecomposition) return C.convexDecomposition(F, Q);
        return C.convexHull(F) || C.ball(0.5);
      }
    }
  }
  update(dt) {
    this.acc += Math.min(dt, 0.1) * this.speed;
    let n = 0;
    while (this.acc >= STEP && n++ < 6) {
      this.acc -= STEP;
      this.step();
    }
    if (n > 5) this.acc = 0;
    const a = this.acc / STEP;
    for (const b of this.bodies) if (b.type === "dynamic" || b.type === "moving") b.show(a);
  }
  step() {
    for (const b of this.bodies) if (b.moved) b.follow();
    for (const f of this.app.fixedCalls) f(STEP);
    for (const c of this.cars) c.step();
    for (const w of this.walkers) w.step(STEP);
    this.world.step(this.events);
    this.time += STEP;
    for (const b of this.bodies) if (b.type !== "fixed") b.save();
    this.events.drainCollisionEvents((h1, h2, on) => {
      const a = this.of.get(h1), b = this.of.get(h2);
      if (!a || !b) return;
      const x = a.pre, y = b.pre, speed = Math.hypot((x.x || 0) - (y.x || 0), (x.y || 0) - (y.y || 0), (x.z || 0) - (y.z || 0)) * this.unit, name = on ? "hit" : "leave";
      if (!a.t.gone) a.t.fire?.(name, b.t, speed), a.t.events?.[name];
      if (!b.t.gone) b.t.fire?.(name, a.t, speed);
    });
  }
  ray(from, dir, max = 100, ignore) {
    const R = this.R, U = this.unit, l = Math.hypot(dir[0], dir[1], dir[2] || 0) || 1, D = dir.map((v) => v / l), r = this.flat ? new R.Ray({ x: from[0] / U, y: from[1] / U }, { x: D[0], y: D[1] }) : new R.Ray(V2(...from), V2(...D)), h = this.world.castRayAndGetNormal(r, max / U, true, void 0, void 0, void 0, ignore?.b?.rb);
    if (!h) return null;
    const d = (h.timeOfImpact ?? h.toi) * U;
    return { thing: this.of.get(h.collider.handle)?.t, distance: d, point: from.map((v, i) => v + D[i] * d), normal: [h.normal.x, h.normal.y, h.normal.z || 0] };
  }
  near(p, radius) {
    const out = /* @__PURE__ */ new Set(), R = this.R, U = this.unit;
    this.world.intersectionsWithShape(this.flat ? { x: p[0] / U, y: p[1] / U } : V2(...p), this.flat ? 0 : { x: 0, y: 0, z: 0, w: 1 }, new R.Ball(radius / U), (c) => {
      const b = this.of.get(c.handle);
      if (b) out.add(b.t);
      return true;
    });
    return [...out];
  }
  blast(p, radius, power) {
    for (const t of this.near(p, radius)) {
      if (t.b.type !== "dynamic") continue;
      const d = [t.x - p[0], t.y - p[1], (t.z || 0) - (p[2] || 0)], l = Math.hypot(...d) || 1, k = power * (1 - Math.min(l / radius, 1));
      t.b.push(d[0] / l * k, d[1] / l * k + k * (this.flat ? -0.3 : 0.3), d[2] / l * k);
    }
  }
  join(a, b, o = {}) {
    const J = this.R.JointData, U = this.unit, f = this.flat, p = o.at || (f ? [a.x, a.y] : a.world), loc = (t) => {
      if (f) {
        const c = Math.cos(-t.angle), s = Math.sin(-t.angle), x = (p[0] - t.x) / U, y = (p[1] - t.y) / U;
        return { x: x * c - y * s, y: x * s + y * c };
      }
      return V2(...quat.rotate(quat.inverse(t.q), [p[0] - t.x, p[1] - t.y, p[2] - t.z]));
    }, A = loc(a), B = loc(b), w = o.axis || [0, 1, 0], ax = f ? null : V2(...quat.rotate(quat.inverse(a.q), w)), rel = f ? null : quat.mul(quat.inverse(b.q), a.q), k = o.type || "ball", id = V2(0, 0, 0);
    let d;
    if (k === "fixed") d = f ? J.fixed(A, 0, B, a.angle - b.angle) : J.fixed(A, { ...id, w: 1 }, B, { x: rel[0], y: rel[1], z: rel[2], w: rel[3] });
    else if (k === "hinge") d = f ? J.revolute(A, B) : J.revolute(A, B, ax);
    else if (k === "slide") d = f ? J.prismatic(A, B, { x: w[0], y: w[1] }) : J.prismatic(A, B, ax);
    else if (k === "rope") d = J.rope((o.length ?? 1) / U, A, B);
    else if (k === "spring") d = J.spring((o.length ?? 1) / U, o.stiff ?? 40, o.damp ?? 2, f ? { x: 0, y: 0 } : id, f ? { x: 0, y: 0 } : id);
    else d = f ? J.revolute(A, B) : J.spherical(A, B);
    const j = this.world.createImpulseJoint(d, a.b.rb, b.b.rb, true);
    if (o.limits) j.setLimits(...o.limits);
    if (o.touch === false) j.setContactsEnabled(false);
    return { joint: j, motor(speed, strength = 10) {
      j.configureMotorVelocity(speed, strength);
    }, goTo(x, stiff = 100, damp = 10) {
      j.configureMotorPosition(x, stiff, damp);
    }, remove: () => this.world.removeImpulseJoint(j, true) };
  }
  walker(t, o = {}) {
    return new Walker(this, t, o);
  }
  car(t, o = {}) {
    return new Car(this, t, o);
  }
  forget(b) {
    for (const c of b.cols) this.of.delete(c.handle);
    this.world.removeRigidBody(b.rb);
    this.bodies.delete(b);
  }
};
var Body = class {
  constructor(P, t, rb, type, o) {
    this.P = P;
    this.t = t;
    this.rb = rb;
    this.type = type;
    this.cols = [];
    this.moved = false;
    this.o = o;
    this.a = new Float64Array(7);
    this.c = new Float64Array(7);
    this.pre = { x: 0, y: 0, z: 0 };
    this.still = 0;
  }
  save() {
    const { a, c, rb } = this, p = rb.translation(), r = rb.rotation();
    a.set(c);
    c[0] = p.x;
    c[1] = p.y;
    if (this.P.flat) c[2] = r;
    else {
      c[2] = p.z;
      c[3] = r.x;
      c[4] = r.y;
      c[5] = r.z;
      c[6] = r.w;
    }
    if (this.type === "dynamic") {
      this.pre = this.now || this.pre;
      this.now = rb.linvel();
    }
  }
  show(k) {
    const { a, c, t, P } = this;
    if (this.rb.isSleeping() && this.still > 2) return;
    this.still = this.rb.isSleeping() ? this.still + 1 : 0;
    if (this.moved || t.gone) return;
    if (P.flat) {
      const U = P.unit, v = t.v;
      v.x = (a[0] + (c[0] - a[0]) * k) * U;
      v.y = (a[1] + (c[1] - a[1]) * k) * U;
      let d = c[2] - a[2];
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      v.angle = a[2] + d * k;
      t.touch();
      return;
    }
    const f = t.W.xf, i = t.k, s = a[3] * c[3] + a[4] * c[4] + a[5] * c[5] + a[6] * c[6] < 0 ? -1 : 1;
    for (let e = 0; e < 3; e++) f[i + e] = a[e] + (c[e] - a[e]) * k;
    let l = 0;
    for (let e = 3; e < 7; e++) {
      const v = a[e] + (c[e] * s - a[e]) * k;
      f[i + e + 1] = v;
      l += v * v;
    }
    l = 1 / Math.sqrt(l);
    for (let e = 4; e < 8; e++) f[i + e] *= l;
    t._r = null;
    t.W.touch(t.e);
  }
  follow() {
    const { t, rb, P } = this, U = P.unit;
    this.moved = false;
    const p = P.flat ? { x: t.v.x / U, y: t.v.y / U } : V2(t.x, t.y, t.z), q = P.flat ? t.v.angle : ((q2) => ({ x: q2[0], y: q2[1], z: q2[2], w: q2[3] }))(t.q);
    if (this.type === "moving") {
      rb.setNextKinematicTranslation(p);
      rb.setNextKinematicRotation(q);
    } else {
      rb.setTranslation(p, true);
      rb.setRotation(q, true);
      this.save();
      this.save();
    }
  }
  v3(x, y, z) {
    const U = this.P.unit;
    return this.P.flat ? { x: x / U, y: y / U } : V2(x, y, z);
  }
  push(x = 0, y = 0, z = 0) {
    this.rb.applyImpulse(this.v3(x, y, z), true);
  }
  force(x = 0, y = 0, z = 0) {
    this.rb.applyImpulse(this.v3(x * STEP, y * STEP, z * STEP), true);
  }
  pushAt(v, p) {
    this.rb.applyImpulseAtPoint(this.v3(...v), this.v3(...p), true);
  }
  hop(v) {
    const l = this.rb.linvel();
    this.rb.setLinvel(this.P.flat ? { x: l.x, y: -v / this.P.unit } : V2(l.x, v, l.z), true);
  }
  spin(x = 0, y = 0, z = 0) {
    this.rb.applyTorqueImpulse(this.P.flat ? x : V2(x, y, z), true);
  }
  get velocity() {
    const l = this.rb.linvel(), U = this.P.unit;
    return { x: l.x * U, y: l.y * U, z: (l.z || 0) * U };
  }
  set velocity(v) {
    this.rb.setLinvel(this.v3(v.x, v.y, v.z || 0), true);
  }
  get spinning() {
    const a = this.rb.angvel();
    return typeof a === "number" ? a : [a.x, a.y, a.z];
  }
  set spinning(a) {
    this.rb.setAngvel(this.P.flat ? a : V2(...a), true);
  }
  get mass() {
    return this.rb.mass();
  }
  get asleep() {
    return this.rb.isSleeping();
  }
  set enabled(v) {
    this.rb.setEnabled(v);
  }
  get speed() {
    const v = this.velocity;
    return Math.hypot(v.x, v.y, v.z);
  }
  touching(other) {
    let y = false;
    for (const a of this.cols) for (const b of other.b.cols) this.P.world.contactPair(a, b, () => {
      y = true;
    });
    return y;
  }
  remove() {
    if (this.dead) return;
    this.dead = true;
    this.P.forget(this);
    this.t.b = null;
  }
};
var Walker = class {
  constructor(P, t, o) {
    this.P = P;
    this.t = t;
    const R = P.R, U = P.unit;
    Object.assign(this, { move: [0, 0], vy: 0, grounded: false, gravity: o.gravity ?? (P.flat ? 1500 : 24), jumpSpeed: o.jump ?? (P.flat ? 620 : 8.5), coyote: 0, wants: 0, push: o.push ?? true });
    if (!t.b) P.add(t, { type: "moving", shape: "capsule", upright: true, ...o.body });
    this.c = P.world.createCharacterController((o.skin ?? (P.flat ? 1 : 0.03)) / U);
    this.c.setUp(P.flat ? { x: 0, y: -1 } : V2(0, 1, 0));
    this.c.enableAutostep((o.step ?? (P.flat ? 10 : 0.35)) / U, (P.flat ? 5 : 0.15) / U, true);
    this.c.enableSnapToGround((P.flat ? 8 : 0.3) / U);
    this.c.setMaxSlopeClimbAngle(o.slope ?? 0.9);
    this.c.setMinSlopeSlideAngle((o.slope ?? 0.9) + 0.05);
    this.c.setApplyImpulsesToDynamicBodies(this.push);
    if (this.push) this.c.setCharacterMass(o.mass ?? 60);
    P.walkers.add(this);
  }
  jump(v) {
    this.wants = 0.12;
    this.jv = v ?? this.jumpSpeed;
  }
  step(dt) {
    const { P, t, c } = this, U = P.unit;
    if (t.gone) {
      P.walkers.delete(this);
      return;
    }
    this.coyote = this.grounded ? 0.1 : this.coyote - dt;
    this.wants -= dt;
    if (this.wants > 0 && this.coyote > 0) {
      this.vy = this.jv;
      this.wants = this.coyote = 0;
      this.t.fire?.("jump");
    }
    this.vy -= this.gravity * dt;
    if (this.grounded && this.vy < 0) this.vy = P.flat ? -30 : -1;
    const m = this.move, d = P.flat ? { x: m[0] * dt / U, y: -this.vy * dt / U } : V2(m[0] * dt, this.vy * dt, m[1] * dt), rb = t.b.rb;
    c.computeColliderMovement(t.b.cols[0], d, P.R.QueryFilterFlags.EXCLUDE_SENSORS, void 0, (q) => q.parent()?.handle !== rb.handle);
    const r = c.computedMovement(), was = this.grounded;
    this.grounded = c.computedGrounded();
    if (this.grounded && !was && this.vy < (P.flat ? -120 : -3)) t.fire?.("land", -this.vy);
    if (this.vy > 0 && Math.abs(r.y) < Math.abs(d.y) * 0.3) this.vy = 0;
    if (this.grounded && this.vy < 0) this.vy = 0;
    const p = rb.translation();
    rb.setNextKinematicTranslation(P.flat ? { x: p.x + r.x, y: p.y + r.y } : V2(p.x + r.x, p.y + r.y, p.z + r.z));
    this.going = [r.x / dt * U, r.z / dt || 0];
  }
  remove() {
    this.P.walkers.delete(this);
    this.P.world.removeCharacterController(this.c);
  }
};
var Car = class {
  constructor(P, t, o) {
    this.P = P;
    this.t = t;
    Object.assign(this, { power: 28, grip: 1.6, side: 1, turn: 0.55, brakes: 0.9, top: 45, throttle: 0, steer: 0, brake: 0, hand: 0, st: 0, ...o });
    if (!t.b) P.add(t, { mass: o.mass ?? 1e3, friction: 0.3, spinDrag: 0.6, ...o.body });
    const c = this.c = P.world.createVehicleController(t.b.rb), s = t.size.map((v) => v * t.scale), r = o.radius ?? 0.35, w = o.wheels || [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => [x * s[0] * 0.46, -s[1] * 0.35, z * s[2] * 0.33]);
    this.r = r;
    this.w = w;
    w.forEach((p, i) => {
      c.addWheel(V2(...p), V2(0, -1, 0), V2(-1, 0, 0), o.spring ?? 0.3, r);
      c.setWheelSuspensionStiffness(i, o.stiff ?? 34);
      c.setWheelSuspensionCompression(i, o.damp ?? 3.2);
      c.setWheelSuspensionRelaxation(i, (o.damp ?? 3.2) * 1.3);
      c.setWheelMaxSuspensionTravel(i, 0.3);
      c.setWheelMaxSuspensionForce(i, 1e6);
      c.setWheelFrictionSlip(i, this.grip);
      c.setWheelSideFrictionStiffness(i, this.side);
    });
    this.shown = [];
    P.cars.add(this);
  }
  drive(throttle, steer, brake = 0, hand = 0) {
    this.throttle = clamp(throttle, -1, 1);
    this.steer = clamp(steer, -1, 1);
    this.brake = brake;
    this.hand = hand;
  }
  show(make = () => {
    const A = this.P.app, r = this.r, w = A.empty(), t = Math.PI / 2;
    w.add(A.cylinder({ size: [r * 2, r * 0.72, r * 2], turnZ: t, color: "#17191c", rough: 0.9 }));
    w.add(A.cylinder({ size: [r * 1.15, r * 0.76, r * 1.15], turnZ: t, color: "#dfe5ea", metal: 1, rough: 0.3 }));
    return w;
  }) {
    this.shown = this.w.map((p, i) => {
      const m = make(i, p);
      this.t.add(m);
      return m;
    });
    return this;
  }
  // wheels you can see
  step() {
    const { c, w, t } = this;
    if (t.gone) {
      this.P.cars.delete(this);
      return;
    }
    const m = t.b.mass, v = this.speed, fade = Math.max(0, 1 - Math.abs(v) / this.top), F = this.throttle * this.power * m * STEP * 60 / w.length * 0.28 * (Math.sign(this.throttle) !== Math.sign(v) ? 1.4 : fade), limit = this.turn / (1 + Math.abs(v) * 0.045);
    this.st += (this.steer * limit - this.st) * 0.18;
    w.forEach((p, i) => {
      const front = p[2] > 0;
      c.setWheelEngineForce(i, F);
      c.setWheelSteering(i, front ? -this.st : 0);
      c.setWheelBrake(i, this.brake * this.brakes * m * 0.02 + (!front ? this.hand * m * 0.03 : 0) + (this.throttle || Math.abs(v) > 1.5 ? 0 : m * 4e-3));
      c.setWheelFrictionSlip(i, this.grip * (!front && this.hand ? 0.45 : 1));
    });
    c.updateVehicle(STEP, void 0, void 0, (q) => q.parent()?.handle !== t.b.rb.handle && !q.isSensor());
    this.shown.forEach((s, i) => {
      const l = c.wheelSuspensionLength(i) ?? 0.3;
      s.l[0] = w[i][0];
      s.l[1] = w[i][1] - l;
      s.l[2] = w[i][2];
      s.q = quat.mul(quat.axis([0, 1, 0], w[i][2] > 0 ? -this.st : 0), quat.axis([1, 0, 0], c.wheelRotation(i) || 0));
    });
  }
  get speed() {
    const v = this.t.b.velocity, f = this.t.forward;
    return v.x * f[0] + v.y * f[1] + v.z * f[2];
  }
  get grounded() {
    return this.w.some((_, i) => this.c.wheelIsInContact(i));
  }
  get sliding() {
    const v = this.t.b.velocity, r = this.t.right;
    return Math.abs(v.x * r[0] + v.y * r[1] + v.z * r[2]);
  }
};

// src/app.js
var MATERIAL = ["rough", "metal", "glow", "glowPower", "map", "normalMap", "roughMap", "glowMap", "aoMap", "bump", "ao", "cut", "see", "sides", "unlit", "toon", "coat", "coatRough", "tile", "offset", "surface", "shape"];
var EASE = { linear: (t) => t, in: (t) => t ** 3, out: (t) => 1 - (1 - t) ** 3, inOut: (t) => t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, elastic: (t) => t <= 0 ? 0 : t >= 1 ? 1 : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * 2.0944) + 1, bounce: (t) => {
  const n = 7.5625, d = 2.75;
  return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + 0.75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + 0.9375 : n * (t -= 2.625 / d) * t + 0.984375;
} };
var KIND = { glow: 0, dot: 1, smoke: 2, sparkle: 3, ring: 4, square: 5, star: 6 };
var FX = {
  sparks: { count: 26, life: [0.25, 0.7], speed: [3, 9], size: [0.09, 0.02], gravity: 12, drag: 1, color: ["#fff3c4", "#ff7a1a"], kind: "dot", add: 1, stretch: 1, bright: 5 },
  dust: { count: 14, life: [0.4, 0.9], speed: [0.4, 1.8], size: [0.25, 0.8], gravity: -0.4, drag: 3, color: ["#cbb9a2aa", "#cbb9a200"], kind: "smoke", spread: 0.9 },
  smoke: { count: 10, life: [1, 2.4], speed: [0.5, 1.6], size: [0.5, 2.2], gravity: -1, drag: 1.2, color: ["#5a5a60cc", "#8a8a9000"], kind: "smoke", spread: 0.5, spin: 0.2 },
  fire: { count: 16, life: [0.3, 0.8], speed: [0.8, 2.4], size: [0.55, 0.08], gravity: -3, drag: 0.6, color: ["#ffb040", "#ff2a00"], kind: "glow", add: 1, bright: 3, spread: 0.35, radius: 0.15 },
  magic: { count: 22, life: [0.5, 1.2], speed: [0.6, 3], size: [0.26, 0.02], gravity: -1, drag: 1.6, color: ["#9ff0ff", "#7a5cff"], kind: "sparkle", add: 1, bright: 4, spin: 0.5 },
  confetti: { count: 60, life: [1.4, 2.8], speed: [4, 9], size: [0.16, 0.14], gravity: 7, drag: 1.6, color: "party", kind: "square", spin: 1 },
  stars: { count: 16, life: [0.5, 1], speed: [2, 5], size: [0.3, 0.05], gravity: 5, drag: 1, color: ["#ffe066", "#ffb020"], kind: "star", spin: 0.6, bright: 1.5 },
  splash: { count: 26, life: [0.35, 0.9], speed: [2, 6], size: [0.12, 0.04], gravity: 14, drag: 0.4, color: ["#dff6ff", "#8fd3ff"], kind: "dot", spread: 0.45 },
  ring: { count: 1, life: [0.5, 0.5], speed: [0, 0], size: [0.3, 5], gravity: 0, drag: 0, color: ["#ffffffcc", "#ffffff00"], kind: "ring", add: 1, bright: 1 },
  bubbles: { count: 10, life: [1, 2.2], speed: [0.3, 1], size: [0.1, 0.22], gravity: -1.4, drag: 1, color: ["#ffffff66", "#ffffff22"], kind: "ring" },
  snow: { count: 1, life: [7, 10], speed: [0.1, 0.5], size: [0.09, 0.09], gravity: 0.1, drag: 0.2, color: ["#ffffff", "#ffffffcc"], kind: "dot", radius: 14, down: true },
  rain: { count: 3, life: [0.8, 1.1], speed: [16, 20], size: [0.03, 0.03], gravity: 4, drag: 0, color: ["#bcd6ea88", "#bcd6ea55"], kind: "dot", stretch: 1, radius: 13, down: true, spread: 0.02 }
};
var SKIES = { day: { sun: [38, 55], clouds: 0.42 }, morning: { sun: [13, 80], clouds: 0.4, haze: 1.6 }, sunset: { sun: [5.5, 250], clouds: 0.52, haze: 2.4 }, dusk: { sun: [0.4, 255], clouds: 0.4, haze: 1.8, exposure: 1.5 }, night: { night: true, sun: [42, 140], clouds: 0.3 }, overcast: { sun: [50, 60], clouds: 1.05, sunPower: 0.25, haze: 5 }, clear: { sun: [48, 40], clouds: 0 }, space: { space: true, sun: [30, 60] }, studio: { studio: true } };
var wait = (s) => new Promise((r) => setTimeout(r, s * 1e3));
var base = import.meta.url;
async function create(target, o = {}) {
  if (target && typeof target === "object" && !(target instanceof HTMLElement)) {
    o = target;
    target = o.canvas || o.in;
  }
  if (typeof target === "string") target = document.querySelector(target);
  let c = target;
  if (!(c instanceof HTMLCanvasElement)) {
    c = document.createElement("canvas");
    c.style.cssText = target ? "display:block;width:100%;height:100%" : "display:block;position:fixed;inset:0;width:100%;height:100%";
    if (!target) document.body.style.margin = 0;
    (target || document.body).append(c);
  }
  const phone = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 1100, q = o.quality && o.quality !== "auto" ? o.quality : phone ? "medium" : "high", set = { low: { shadowSize: 1024, cascades: 1, shadowDistance: 45, ao: false, msaa: 1, dpr: 1.5 }, medium: { shadowSize: 1536, cascades: 2, shadowDistance: 60, ao: false, msaa: 4, dpr: 2 }, high: { shadowSize: 2048, cascades: 3, shadowDistance: 80, ao: true, msaa: 4, dpr: 2 }, ultra: { shadowSize: 4096, cascades: 4, shadowDistance: 140, ao: true, msaa: 4, dpr: 3 } }[q] || {};
  const S = { ...set };
  for (const k of ["shadows", "shadowSize", "cascades", "shadowDistance", "msaa", "post", "ao", "capacity", "transparent", "lowPower", "dpr", "lodBias", "minSize", "occlusion"]) if (o[k] !== void 0) S[k] = o[k];
  const want = o.backend || "auto";
  let r = null, why = "";
  if (want !== "webgl") try {
    r = await GPU.make(c, S);
  } catch (e) {
    why = e.message;
  }
  if (!r && want !== "webgpu") r = GL.make(c, S);
  if (!r) throw new Error("Tachyon: this browser has neither WebGPU nor WebGL 2, so it cannot draw." + why);
  const app = new App(c, r, S, { ...o, quality: o.quality || "auto" });
  if (o.sky !== void 0) app.sky(o.sky);
  if (o.physics) await app.usePhysics(o.physics === true ? {} : o.physics);
  if (o.start !== false) app.start();
  return app;
}
var App = class {
  constructor(canvas2, renderer, set, opt) {
    this.canvas = canvas2;
    this.renderer = renderer;
    this.opt = opt;
    this.base = base;
    this.world = new World(set);
    this.maxTexture = 4096;
    this.time = 0;
    this.dt = 0;
    this.frames = 0;
    this.fps = 60;
    this.speed = 1;
    this.paused = false;
    this.calls = [];
    this.fixedCalls = [];
    this.byEntity = /* @__PURE__ */ new Map();
    this.family = /* @__PURE__ */ new Set();
    this.familyOrder = null;
    this.ending = /* @__PURE__ */ new Set();
    this.tweens = /* @__PURE__ */ new Set();
    this.timers = /* @__PURE__ */ new Set();
    this.emitters = /* @__PURE__ */ new Set();
    this.labels = /* @__PURE__ */ new Set();
    this.cache = /* @__PURE__ */ new Map();
    this.mcache = /* @__PURE__ */ new Map();
    this.meshes = {};
    this.dirty = 3;
    this.loading = { done: 0, total: 0 };
    this.assets = /* @__PURE__ */ new Map();
    this.view = { x: 0, y: 0, zoom: 1, angle: 0 };
    this.dpr = 1;
    this.width = 1;
    this.height = 1;
    this.physics = null;
    this.cost = 0;
    this.sheet = new Sheet(this.world);
    this.sheet.app = this;
    this.flat = new Layer(this, false);
    this.top = new Layer(this, true);
    this.top.order = 1e3;
    this.world.lists = [];
    const d = this.dot = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(64, 64) : Object.assign(document.createElement("canvas"), { width: 64, height: 64 }), g = d.getContext("2d"), G = g.createRadialGradient(32, 32, 0, 32, 32, 31);
    G.addColorStop(0, "#fff");
    G.addColorStop(0.4, "rgba(255,255,255,.8)");
    G.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = G;
    g.fillRect(0, 0, 64, 64);
    this.camera = new Camera(this);
    this.sound = new Sound(this);
    this.input = new Input(this);
    this.ui = new UI(this);
    this.shapes = shapes;
    this.sky("day", true);
    this.world.force3D = false;
    this.watch();
    this.resize();
    this.ro = new ResizeObserver(() => {
      this.resize();
      this.wake();
    });
    this.ro.observe(canvas2);
    this.hid = () => {
      this.last = 0;
    };
    document.addEventListener("visibilitychange", this.hid);
  }
  watch() {
    this.renderer.wake = () => this.wake();
    this.renderer.lostCall = async () => {
      console.warn("Tachyon: the graphics device was reset. Rebuilding the picture.");
      for (let i = 0; i < 5; i++) {
        await wait(0.3 * (i + 1));
        try {
          const r = this.renderer.kind === "WebGPU" ? await GPU.make(this.canvas, this.world.set) : GL.make(this.canvas, this.world.set);
          if (r) {
            this.renderer = r;
            this.watch();
            this.world.resend();
            this.dirty = 3;
            return;
          }
        } catch {
        }
      }
      console.error("Tachyon: the graphics device did not come back.");
    };
  }
  get backend() {
    return this.renderer.kind;
  }
  resize() {
    if (this.world.stage || this.opt.stage) return;
    const c = this.canvas, w = c.clientWidth || c.width, h = c.clientHeight || c.height, d = this.opt.pixels ? 1 : Math.min(devicePixelRatio || 1, this.world.set.dpr || 2);
    const W = this.opt.pixels ? c.width : Math.max(1, Math.round(w * d)), H = this.opt.pixels ? c.height : Math.max(1, Math.round(h * d));
    if (c.width !== W) c.width = W;
    if (c.height !== H) c.height = H;
    const changed = this.width !== w || this.height !== h || this.dpr !== d;
    this.width = this.opt.pixels ? c.width : w;
    this.height = this.opt.pixels ? c.height : h;
    this.dpr = d;
    this.dirty = 2;
    if (changed) this.calls_("resize");
  }
  calls_(n) {
    this.hooks?.[n]?.forEach((f) => f());
  }
  onResize(f) {
    ((this.hooks ||= {}).resize ||= []).push(f);
    f();
    return this;
  }
  // ---------- the loop ----------
  start() {
    if (this.running) return this;
    this.running = true;
    this.last = 0;
    const tick = (now) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(tick);
      if (document.hidden) {
        this.last = 0;
        return;
      }
      if (this.renderer.fly > 2) return;
      const raw = this.last ? (now - this.last) / 1e3 : 1 / 60;
      if (this.opt.maxFps && raw < 1 / this.opt.maxFps - 2e-3) return;
      this.last = now;
      this.adapt(raw);
      this.frame(Math.min(raw, 0.1));
      this.renderer.track?.();
    };
    this.raf = requestAnimationFrame(tick);
    return this;
  }
  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    return this;
  }
  pause() {
    this.paused = true;
    return this;
  }
  resume() {
    this.paused = false;
    return this;
  }
  update(f) {
    this.calls.push(f);
    return () => {
      this.calls = this.calls.filter((x) => x !== f);
    };
  }
  // f(dt, time) before every picture
  fixed(f) {
    this.fixedCalls.push(f);
    return () => {
      this.fixedCalls = this.fixedCalls.filter((x) => x !== f);
    };
  }
  // f(1/60) with every physics step
  wake() {
    this.dirty = Math.max(this.dirty, 2);
  }
  frame(raw = 1 / 60) {
    const t0 = performance.now(), W = this.world, dt = this.dt = this.paused ? 0 : raw * this.speed;
    this.time += dt;
    W.time = this.time;
    W.dt = dt;
    this.frames++;
    this.input.begin();
    if (this.timers.size && dt) {
      for (const t of [...this.timers]) if (this.time >= t.at) {
        if (t.every) {
          t.at += t.every;
          if (t.at < this.time) t.at = this.time + t.every;
        } else this.timers.delete(t);
        t.f();
      }
    }
    if (this.tweens.size) for (const t of [...this.tweens]) t.tick(t.real ? raw : dt);
    for (const f of this.calls) f(dt, this.time);
    if (this.physics) {
      if (dt) this.physics.update(dt);
    } else if (this.fixedCalls.length && dt) {
      this.fa = (this.fa || 0) + Math.min(dt, 0.1);
      while (this.fa >= 1 / 60) {
        this.fa -= 1 / 60;
        for (const f of this.fixedCalls) f(1 / 60);
      }
    }
    if (this.family.size) {
      if (!this.familyOrder) {
        const deep = (t) => {
          let n = 0;
          for (let p = t.up; p; p = p.up) n++;
          return n;
        };
        this.familyOrder = [...this.family].sort((a, b) => deep(a) - deep(b));
      }
      for (const t of this.familyOrder) t.settle();
    }
    for (const l of W.lights) if (l.up) l.settle();
    if (this.emitters.size && dt) for (const e of [...this.emitters]) e.tick(dt);
    if (this.ending.size) {
      for (const t of [...this.ending]) if (this.time >= t.ends) {
        this.ending.delete(t);
        if (t.ends) t.fire("end", t.playing);
      }
    }
    for (const n of this.flat.nodes) if (n.anim) n.tick(dt);
    this.camera.update(raw);
    if (this.labels.size) for (const l of this.labels) l.place();
    this.flat.flush();
    this.top.flush();
    const L = W.lists;
    L.length = 0;
    if (this.groups2?.length) L.push(...this.groups2);
    if (this.flat.n) L.push(this.flat);
    if (this.top.n) L.push(this.top);
    if (L.length > 1) L.sort((a, b) => a.order - b.order);
    const busy = !this.opt.lazy || this.dirty > 0 || W.moved || W.itHi >= W.itLo || W.matHi >= W.matLo || L.some((l) => l.dirty) || this.tweens.size || W.fns.some((f) => f.on) || W.anims.length || W.partEnd > this.time || this.moving();
    if (busy) {
      this.renderer.frame(W, this.canvas.width, this.canvas.height);
      if (this.dirty > 0) this.dirty--;
    }
    this.sound.ears();
    if (!W.keepLines) W.lineCount = 0;
    this.input.end();
    this.cost += (performance.now() - t0 - this.cost) * 0.1;
    return this;
  }
  moving() {
    const c = this.world.camera, k = c.eye.join() + c.target.join() + c.fov + this.view.x + "," + this.view.y + "," + this.view.zoom + this.view.angle, m = k !== this.seen;
    this.seen = k;
    return m;
  }
  adapt(raw) {
    this.fps += (1 / Math.max(raw, 1e-3) - this.fps) * 0.06;
    if (this.opt.quality !== "auto" || this.opt.lazy) return;
    const S = this.world.set;
    this.slow = raw > 1 / 48 && this.cost < 9 ? (this.slow || 0) + 1 : Math.max(0, (this.slow || 0) - 0.7);
    this.quick = raw < 1 / 56 ? (this.quick || 0) + 1 : 0;
    const s = S.scale || 1;
    if (this.slow > 24) {
      this.slow = 0;
      this.drops = (this.drops || 0) + 1;
      if (s > 0.56) S.scale = Math.max(0.55, s - 0.12);
      else if (S.ao) S.ao = false;
      else if (S.shadowSize > 1024) S.shadowSize = 1024;
    } else if (this.quick > 420 && s < 1 && (this.drops || 0) < 6) {
      this.quick = 0;
      S.scale = Math.min(1, s + 0.1);
    }
  }
  // ---------- things ----------
  mesh(geo) {
    return this.world.addMesh(geo);
  }
  material(props2) {
    return this.world.addMaterial(this.maps(props2));
  }
  maps(p) {
    const o = { ...p };
    for (const [k, data] of [["map", false], ["glowMap", false], ["normalMap", true], ["roughMap", true], ["aoMap", true]]) if (o[k]) o[k] = this.texture(o[k], { data, pixel: p.pixel, wrap: p.wrap });
    delete o.pixel;
    delete o.wrap;
    return o;
  }
  materialFor(p) {
    const key = MATERIAL.filter((k) => p[k] !== void 0 && p[k] !== null).map((k) => {
      const v = p[k];
      return k + ":" + (typeof v === "function" || v && typeof v === "object" && !Array.isArray(v) ? this.idOf(v) : v);
    }).join("|") || "plain";
    let m = this.mcache.get(key);
    if (!m) {
      const o = {};
      for (const k of [...MATERIAL, "pixel", "wrap"]) if (p[k] !== void 0 && p[k] !== null) o[k] = p[k];
      this.mcache.set(key, m = this.material(o));
    }
    return m;
  }
  idOf(o) {
    const m = this.ids ||= /* @__PURE__ */ new WeakMap();
    let i = m.get(o);
    if (!i) m.set(o, i = "#" + (this.idn = (this.idn || 0) + 1));
    return i;
  }
  seeThrough(m) {
    return m.ghost ||= this.world.addMaterial({ ...m.v, see: true });
  }
  texture(src, o = {}) {
    if (src && src.id !== void 0 && "srgb" in src) return src;
    const W = this.world, key = (typeof src === "string" ? src : this.idOf(src)) + (o.data ? "d" : "") + (o.pixel ? "p" : "") + (o.wrap || "");
    let t = this.cache.get(key);
    if (t) return t;
    if (src instanceof Picture) src = src.bitmap;
    if (typeof src !== "string") {
      t = W.addTexture(src, o);
      this.cache.set(key, t);
      return t;
    }
    t = W.addTexture({ data: new Uint8Array(o.data ? [128, 128, 255, 255] : [190, 190, 190, 255]), width: 1, height: 1 }, o);
    this.cache.set(key, t);
    this.load(src).then((p) => {
      W.setTexture(t, p.bitmap);
      this.wake();
    }).catch((e) => console.error(e.message));
    return t;
  }
  place(t, o) {
    if (o.at) [t.x, t.y, t.z] = o.at.world || o.at;
    else {
      if (o.x) t.x = o.x;
      if (o.y) t.y = o.y;
      if (o.z) t.z = o.z;
    }
    if (o.scale !== void 0) t.scale = o.scale;
    if (o.turnX || o.turnY || o.turnZ) {
      t._r = [o.turnX || 0, o.turnY || 0, o.turnZ || 0];
      t.wr();
    }
    if (o.q) t.q = o.q;
    if (o.color !== void 0) t.color = o.color;
    if (o.alpha !== void 0) t.alpha = o.alpha;
    if (o.shadow === false) t.shadow = false;
    if (o.visible === false) t.visible = false;
    if (o.name) t.name = o.name;
    if (o.up) o.up.add(t);
    for (const k of ["tap", "press", "over", "out", "hit", "drag"]) if (o["on" + k]) t.on(k, o["on" + k]);
    if (o.body) {
      if (this.physics) this.physics.add(t, o.body);
      else {
        this.waitBodies ||= [];
        this.waitBodies.push([t, o.body]);
        if (!this.warned) {
          this.warned = true;
          queueMicrotask(() => this.physics || console.warn("Tachyon: a thing has a body, but physics is off. Use create({ physics: true })."));
        }
      }
    }
    return t;
  }
  // app.add(mesh, { material... }) or app.add(model, {...}), or a list of parts
  add(what, o = {}) {
    if (what instanceof Thing) return what;
    const W = this.world, t = new Thing(this, W.entity());
    this.byEntity.set(t.e, t);
    const s = Array.isArray(o.size) ? o.size : [o.size ?? 1, o.size ?? 1, o.size ?? 1], own = MATERIAL.some((k) => o[k] !== void 0);
    if (what instanceof Model) {
      t.model = what;
      t.kind = "model";
      let j = 0;
      if (what.skin) {
        const a = t.anim = { clip: what.clips.get("rest"), start: this.time, speed: 1, loop: true, at: W.addJoints(what.skin.joints), joints: what.skin.joints, fade: 0, fadeStart: 0, from: null };
        W.anims.push(a);
        W.animDirty = true;
        j = a.at + 1;
      }
      let k = 1;
      if (o.height) k = o.height / what.height;
      else if (o.fit) k = o.fit / Math.max(what.width, what.height, what.depth);
      if (o.height || o.fit) {
        t.fitted = k;
      }
      for (const p of what.parts) t.items.push(W.item(t.e, p.mesh, o.material || (own ? this.materialFor(o) : p.mat), s.map((v) => v * k), 4294967295, j));
      if (o.play) t.play(o.play === true ? [...what.clips.keys()][1] || "rest" : o.play, { fade: 0 });
    } else {
      const parts = Array.isArray(what) ? what : [{ mesh: what, mat: o.material || this.materialFor(o) }];
      for (const p of parts) t.items.push(W.item(t.e, p.mesh, p.mat || p.material, s));
      t.kind = parts[0].mesh.kind || "model";
    }
    return this.place(t, o);
  }
  make(name, key, build, o) {
    const id = name + key, m = this.meshes[id] ||= Object.assign(this.mesh(build()), { kind: name });
    return this.add(m, o);
  }
  // round: soft corners as a share of the box. bevel: soft edges of a real width, for long or flat boxes.
  box(o = {}) {
    if (o.bevel) {
      const z = Array.isArray(o.size) ? o.size : [o.size ?? 1, o.size ?? 1, o.size ?? 1];
      return this.make("box", "b" + z + "|" + o.bevel, () => shapes.bevel(z, o.bevel), o);
    }
    const r = o.round || 0, t = this.make("box", r, () => shapes.box(r), o);
    t.round = r;
    return t;
  }
  sphere(o = {}) {
    return this.make("sphere", o.detail || "", () => shapes.sphere(o.detail, o.detail && Math.round(o.detail * 0.65)), o);
  }
  capsule(o = {}) {
    const h = o.tall ?? 2, t = this.make("capsule", h, () => shapes.capsule(h), { ...o, body: void 0 });
    t.tall = h;
    if (o.body) this.place(t, { body: o.body });
    return t;
  }
  cylinder(o = {}) {
    return this.make("cylinder", o.top ?? 1, () => shapes.cylinder(o.sides || 36, o.top ?? 1), o);
  }
  cone(o = {}) {
    return this.make("cone", o.sides || "", () => shapes.cone(o.sides || 36), o);
  }
  torus(o = {}) {
    return this.make("torus", o.tube || "", () => shapes.torus(o.tube), o);
  }
  plane(o = {}) {
    return this.make("plane", "", () => shapes.plane(), o);
  }
  card(o = {}) {
    return this.make("card", "", () => shapes.card(), { sides: 2, ...o });
  }
  ground(o = {}) {
    const { height, ...rest } = o, size = typeof o.size === "number" ? o.size : 100, t = this.add(this.mesh(shapes.ground(size, o.detail || (height ? 120 : 1), height || (() => 0))), { ...rest, size: 1 });
    t.height = height;
    return t;
  }
  // height: (x, z) => y
  shape(geo, o = {}) {
    return this.add(this.mesh(geo), o);
  }
  // your own: { p: [x, y, z...], i: [...], n, uv, c }
  empty(o = {}) {
    const t = new Thing(this, this.world.entity());
    this.byEntity.set(t.e, t);
    return this.place(t, o);
  }
  // Thousands of copies that share a shape or model. init(o, i) places each one.
  many(what, n, init, o = {}) {
    const W = this.world;
    if (typeof what === "string") {
      const k = what;
      if (!shapes[k]) throw new Error(`Tachyon: no shape called "${k}".`);
      what = this.meshes["m" + k + (o.round || "")] ||= Object.assign(this.mesh(k === "box" ? shapes.box(o.round || 0) : shapes[k]()), { kind: k });
    }
    const model = what instanceof Model, own = MATERIAL.some((k) => o[k] !== void 0), list = Array.isArray(what) && !what[0].mat, parts = model ? what.parts.map((p) => ({ mesh: p.mesh, mat: o.material || (own ? this.materialFor(o) : p.mat) })) : Array.isArray(what) && !list ? what : [{ mesh: what, mat: o.material || this.materialFor(o) }], g = new Group(this, n, parts, init, o);
    if (model && what.skin) {
      const J = what.skin.joints, v = Math.min(n, o.variety || 48), pals = g.pals = [];
      for (let i = 0; i < v; i++) {
        const c = [].concat(o.play || [...what.clips.keys()][1] || "rest"), clip = [...what.clips.values()].find((k) => k.name.toLowerCase().includes(String(c[i % c.length]).toLowerCase())) || what.clips.get("rest"), a = { clip, start: this.time - Math.random() * (clip.duration || 1) * 7, speed: (o.speed || 1) * (1 + (Math.random() - 0.5) * (o.vary ?? 0.15)), loop: true, at: W.addJoints(J), joints: J, fade: 0, fadeStart: 0, from: null };
        W.anims.push(a);
        pals.push(a);
      }
      W.animDirty = true;
      for (const a of g.itemSets) for (let i = 0; i < n; i++) W.it[(a + i) * 8 + 7] = pals[i % v].at + 1;
    }
    this.groups ||= /* @__PURE__ */ new Set();
    this.groups.add(g);
    return g;
  }
  light(o = {}) {
    const l = new Light(this, o);
    this.world.lights.push(l);
    return l;
  }
  // ---------- sky, sun, fog, finishing ----------
  // 'day', 'morning', 'sunset', 'dusk', 'night', 'overcast', 'clear', 'space', 'studio', a colour, a .hdr file, or { time: 17.5, haze, clouds, sun: [height, direction] in degrees }
  sky(s = "day", quiet) {
    const W = this.world;
    if (!quiet && s !== false) W.force3D = true;
    let p;
    if (typeof s === "string" && SKIES[s]) p = SKIES[s];
    else if (typeof s === "string" && /\.hdr($|\?)/i.test(s)) {
      this.load(s).then((h) => {
        W.skyImage = h;
        W.skyDirty = true;
        this.wake();
      });
      return this;
    } else if (typeof s === "string") {
      W.set.sky = false;
      W.background = linear(s);
      return this;
    } else if (s === false) {
      W.set.sky = false;
      W.background = null;
      return this;
    } else p = { ...SKIES[s.name] || (s.studio || s.sun || s.time !== void 0 ? {} : SKIES.day), ...s };
    W.set.sky = true;
    W.background = null;
    W.skyImage = null;
    if (p.time !== void 0) {
      const h = (p.time - 6) / 12 * Math.PI, e2 = Math.sin(h) * 62, night = e2 < -5;
      p = { clouds: 0.4, haze: 1 + 1.6 * Math.exp(-Math.max(e2, 0) / 9), ...p, night, sun: night ? [40 + 15 * Math.sin(h), 140] : [Math.max(e2, -1), 90 + (p.time - 12) * 13] };
    }
    const [el2, az] = p.sun || [40, 50], e = el2 * Math.PI / 180, a = az * Math.PI / 180, dir = norm([Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)]), haze = p.haze ?? 1, T2 = sunlight(Math.max(dir[1], 0.012), haze), up = clamp((el2 + 1) / 8), power = p.sunPower ?? 1, D = W.skyData, put = (i, x, y, z, w = 0) => {
      D[i * 4] = x;
      D[i * 4 + 1] = y;
      D[i * 4 + 2] = z;
      D[i * 4 + 3] = w;
    }, L = W.look;
    W.sunDir = dir;
    W.sunSize = 0.99985;
    const mul = (c, k) => c.map((v) => v * k), tint2 = linear(p.tint || "#fff");
    if (p.studio) {
      W.sunDir = norm([0.45, 0.8, 0.5]);
      W.sunCol = [1.75, 1.68, 1.58];
      put(0, ...W.sunDir, 1);
      put(1, 1, 1, 0, 0);
      put(2, 0.3, 0.34, 0.42);
      put(3, 0.46, 0.455, 0.45);
      put(4, 0.17, 0.16, 0.155);
      put(5, 0, 0, 0, 0);
      put(6, 2.2, 2.1, 1.95);
      put(7, 1.1, 1.35, 1.75);
      Object.assign(W.fog, { color: [0.62, 0.615, 0.605], density: quiet ? 0 : 0.05, height: 0, start: 9, sun: 0 });
      L.exposure = 0.74;
    } else if (p.space) {
      W.sunCol = [4, 3.9, 3.7];
      W.sunSize = 0.9998;
      put(0, ...dir, 0);
      put(1, 1, 0, 1.4, 2);
      put(2, 0, 0, 0);
      put(3, 0.012, 0.012, 0.02);
      put(4, 0.012, 0.012, 0.02);
      put(5, 0, 1, 0, 0);
      put(6, 0.3, 0.3, 0.4);
      put(7, 0, 0, 0);
      Object.assign(W.fog, { color: [0.01, 0.01, 0.02], density: 0 });
      L.exposure = 1;
    } else if (p.night) {
      W.sunCol = [0.36, 0.5, 0.85].map((v) => v * 0.75 * power);
      W.sunSize = 0.9997;
      put(0, ...dir, 0.55);
      put(1, 1, 0, 1, 0);
      put(2, 1, 1.05, 1.15);
      put(3, 6e-3, 0.012, 0.032);
      put(4, 0.05, 0.05, 0.06);
      put(5, p.clouds ?? 0.3, 1.1, 6e-3, 0);
      put(6, 0.02, 0.035, 0.08);
      put(7, 0.06, 0.085, 0.15);
      Object.assign(W.fog, { color: [0.018, 0.035, 0.08] });
      L.exposure = 1.75;
    } else {
      W.sunCol = mul(T2, 2.75 * up * power);
      put(0, ...dir, 12.5);
      put(1, haze, 0, dir[1] < 0.05 ? 0.25 : 0, 0);
      put(2, ...tint2.slice(0, 3));
      const am = smoothstep(-0.02, 0.5, dir[1]);
      put(3, 4e-3, 7e-3, 0.014);
      put(4, ...linear(p.ground || "#8a8578").slice(0, 3));
      put(5, p.clouds ?? 0.4, 1.15, 0.012, 0);
      put(6, 0.11 + 0.2 * am, 0.14 + 0.26 * am, 0.21 + 0.33 * am);
      put(7, ...T2.map((v, i) => v * (0.92 * up * power) + [0.07, 0.085, 0.12][i] * (0.3 + am)));
      const w = 1 - smoothstep(0.05, 0.5, dir[1]);
      W.fog.color = [lerp(0.36, 0.56, w) * (0.45 + 0.55 * up), lerp(0.47, 0.35, w) * (0.45 + 0.55 * up), lerp(0.6, 0.27, w) * (0.45 + 0.55 * up)];
      L.exposure = p.exposure ?? lerp(1.32, 0.94, smoothstep(0.05, 0.5, dir[1]));
    }
    if (!p.studio) W.fog.start = this.fogged?.start ?? 0;
    if (!quiet && !this.fogged && !p.studio && !p.space) W.fog.density = 3e-3;
    if (p.exposure !== void 0) L.exposure = p.exposure;
    if (p.fog !== void 0) W.fog.density = p.fog;
    W.skyDirty = true;
    this.wake();
    return this;
  }
  get sun() {
    const W = this.world, me = this;
    return { get direction() {
      return W.sunDir;
    }, set direction(d) {
      W.sunDir = norm(d);
      W.skyData.set(W.sunDir, 0);
      W.skyDirty = true;
      me.wake();
    }, get color() {
      return W.sunCol;
    }, set color(c) {
      W.sunCol = Array.isArray(c) ? c : linear(c).slice(0, 3).map((v) => v * 3);
      me.wake();
    }, set shadow(v) {
      W.sunShadow = v;
    } };
  }
  fog(density = 0.01, o = {}) {
    this.fogged = o;
    const F = this.world.fog;
    F.density = density;
    if (o.color) F.color = linear(o.color).slice(0, 3);
    if (o.height !== void 0) F.height = o.height;
    if (o.base !== void 0) F.base = o.base;
    if (o.start !== void 0) F.start = o.start;
    if (o.sun !== void 0) F.sun = o.sun;
    this.wake();
    return this;
  }
  // exposure, contrast, saturation, warmth, bloom, vignette, grain, ao, fringe, sharpen, tone: 'film' | 'agx' | 'neutral' | 'none'
  look(o) {
    const L = this.world.look;
    for (const k in o) if (k === "tone") L.tone = { film: 0, agx: 1, neutral: 2, none: 3 }[o.tone] ?? 0;
    else if (k in L) L[k] = o[k];
    else console.warn(`Tachyon: look has no "${k}". Try ${Object.keys(L).join(", ")}.`);
    this.wake();
    return this;
  }
  get background() {
    return this.world.background;
  }
  set background(c) {
    this.world.background = c ? this.world.items || this.world.force3D ? linear(c) : color(c) : null;
    this.wake();
  }
  // ---------- loading ----------
  // One file or a list. Gives back models, pictures, sounds, skies, or data, by file ending.
  async load(src, o) {
    if (Array.isArray(src)) return Promise.all(src.map((s) => this.load(s, o)));
    const key = typeof src === "string" ? src + (o ? JSON.stringify(o) : "") : null;
    if (key && this.assets.has(key)) return this.assets.get(key);
    const L = this.loading;
    L.total++;
    const ext = typeof src === "string" ? /^data:(\w+)\/([\w.+-]+)/.exec(src)?.slice(1).join("/") || src.split(/[?#]/)[0].split(".").pop().toLowerCase() : "glb";
    const get = async (f) => {
      const r = await fetch(src);
      if (!r.ok) throw new Error(`Tachyon: could not load ${src} (${r.status}). Is the path right?`);
      return r[f]();
    }, job = (async () => {
      if (/^(glb|gltf|model\/gltf.*)$/.test(ext)) return loadGLTF(this, src, o);
      if (/^(png|jpe?g|webp|avif|gif|bmp|svg|image\/.*)$/.test(ext)) return Picture.from(src, this.maxTexture);
      if (/^(mp3|ogg|wav|m4a|aac|flac|opus|audio\/.*)$/.test(ext)) return this.sound.load(src);
      if (ext === "hdr") return parseHDR(await get("arrayBuffer"));
      if (ext === "json") return get("json");
      if (/^(woff2?|ttf|otf)$/.test(ext)) {
        const name = o?.name || src.split("/").pop().split(".")[0], f = new FontFace(name, `url(${src})`);
        await f.load();
        document.fonts.add(f);
        this.sheet.forgetFont();
        return name;
      }
      return get("text");
    })();
    if (key) this.assets.set(key, job);
    try {
      return await job;
    } catch (e) {
      if (key) this.assets.delete(key);
      throw e;
    } finally {
      L.done++;
      this.wake();
    }
  }
  async model(src, o = {}) {
    const m = src instanceof Model ? src : await this.load(src, o.load);
    return this.add(m, o);
  }
  // load and place in one go
  async usePhysics(o) {
    this.physics = await loadPhysics(this, o);
    for (const [t, b] of this.waitBodies || []) if (!t.gone) this.physics.add(t, b);
    this.waitBodies = null;
    return this.physics;
  }
  async simplify(geo) {
    return simplify(geo, 200);
  }
  // ---------- 2D ----------
  sprite(img, o = {}) {
    if (typeof img === "string") {
      const s2 = new Pic(this.sheet, null, o);
      this.layerOf(o).add(s2);
      this.load(img).then((p) => {
        s2.image = p.bitmap;
        const r = s2.region, w = r.fullW / s2.cols, h = r.fullH / s2.rows;
        if (!o.w && !o.h) {
          s2.w = w;
          s2.h = h;
        } else if (!o.h) s2.h = o.w * h / w;
        else if (!o.w) s2.w = o.h * w / h;
        this.wake();
      }).catch((e) => console.error(e.message));
      return s2;
    }
    const s = new Pic(this.sheet, img instanceof Picture ? img.bitmap : img, o);
    return this.join2(s, o);
  }
  rect(o = {}) {
    return this.join2(new Box2(o), o);
  }
  circle(o = {}) {
    const r = o.r ?? 20, { r: _, ...q } = o;
    return this.join2(new Box2({ ...q, w: r * 2, h: r * 2, radius: r }), o);
  }
  line(points, o = {}) {
    return this.join2(new Line2({ points: points.flat(), ...o }), o);
  }
  text(t, o = {}) {
    return this.join2(new Label(this.sheet, t, o), o);
  }
  layerOf(o) {
    return o.screen ? this.top : this.flat;
  }
  join2(n, o) {
    this.layerOf(o).add(n);
    if (o.body && this.physics) this.physics.add(n, o.body);
    if (o.ontap) n.on("tap", o.ontap);
    return n;
  }
  sprites(n, img, init, o = {}) {
    const g = new Sprites(this, n, img instanceof Picture ? img.bitmap : img, init);
    g.order = o.z ?? -1;
    g.pixel = !!o.pixel;
    (this.groups2 ||= []).push(g);
    const rm = g.remove.bind(g);
    g.remove = () => {
      this.groups2.splice(this.groups2.indexOf(g), 1);
      rm();
    };
    return g;
  }
  label(thing, t, o = {}) {
    const { above = 1.2, far = 0, shrink = 0, ...rest } = o, n = new Label(this.sheet, t, { size: 18, outline: 2, ...rest });
    this.top.add(n);
    const app = this;
    n.place = () => {
      if (thing.gone) {
        app.labels.delete(n);
        n.remove();
        return;
      }
      const w = thing.world || thing, s = app.camera.screen([w[0], w[1] + above, w[2]]);
      n.x = s.x;
      n.y = s.y;
      n.visible = s.visible && (!far || s.depth < far);
      if (shrink) n.scale = clamp(shrink / s.depth, 0.2, 2);
    };
    this.labels.add(n);
    return n;
  }
  // text that floats above a thing
  // ---------- particles ----------
  burst(fx, at, o = {}) {
    const p = this.fx(fx, o), w = Array.isArray(at) ? at : at?.world || [0, 0, 0];
    for (let i = 0, n = p.count; i < n; i++) this.spark(p, w, o.dir);
    return this;
  }
  emitter(fx, at, o = {}) {
    const p = this.fx(fx, o), E = { on: true, rate: o.rate ?? p.count * 2, left: 0, at, p, tick: (dt) => {
      const w = Array.isArray(E.at) ? E.at : E.at.world;
      if (E.at.gone) {
        this.emitters.delete(E);
        return;
      }
      if (!E.on) return;
      E.left += E.rate * dt;
      const f = o.up || [0, 0, 0];
      while (E.left >= 1) {
        E.left--;
        this.spark(p, [w[0] + f[0], w[1] + f[1], w[2] + f[2]], o.dir);
      }
    }, remove: () => this.emitters.delete(E) };
    this.emitters.add(E);
    return E;
  }
  fx(fx, o) {
    const b = typeof fx === "string" ? FX[fx] : fx;
    if (!b) throw new Error(`Tachyon: no effect called "${fx}". Try ${Object.keys(FX).join(", ")}.`);
    const p = { count: 20, life: [0.5, 1], speed: [1, 3], size: [0.2, 0], gravity: 0, drag: 0, color: ["#fff", "#fff"], kind: "glow", add: 0, stretch: 0, spin: 0, bright: 0, spread: 1, radius: 0, ...FX.none, ...b, ...o };
    if (p.color !== "party") {
      const c = Array.isArray(p.color) ? p.color : [p.color, p.color];
      p.c0 = pack8(color(c[0]));
      p.c1 = pack8(color(c[1]));
    }
    if (!Array.isArray(p.life)) p.life = [p.life, p.life];
    if (!Array.isArray(p.speed)) p.speed = [p.speed, p.speed];
    if (!Array.isArray(p.size)) p.size = [p.size, p.size];
    return p;
  }
  spark(p, w, dir) {
    const R = Math.random, a = R() * 6.2832, z = dir || p.down ? 1 - R() * (p.spread ?? 1) : p.spread < 1 ? 1 - R() * p.spread * 2 : R() * 2 - 1, r = Math.sqrt(Math.max(0, 1 - z * z));
    let v = [r * Math.cos(a), z, r * Math.sin(a)];
    if (p.down) v[1] = -v[1];
    else if (dir) v = quat.rotate(quat.look(dir), [v[0], v[2], v[1]]);
    const s = lerp(p.speed[0], p.speed[1], R()), q = p.radius, k = 0.7 + R() * 0.6, c = p.color === "party" ? pack8(color(`hsl(${R() * 360 | 0} 90% 60%)`)) : p.c0, S = p.scale || 1;
    this.world.particle(w[0] + (R() - 0.5) * 2 * q, w[1] + (p.down ? 0 : (R() - 0.5) * 2 * q), w[2] + (R() - 0.5) * 2 * q, v[0] * s, v[1] * s, v[2] * s, lerp(p.life[0], p.life[1], R()), p.size[0] * k * S, p.size[1] * k * S, p.gravity, p.drag, c, p.color === "party" ? c : p.c1, pack8([0.5 + (R() - 0.5) * p.spin, R(), p.stretch * 0.5, p.bright / 15]), KIND[p.kind] | clamp(p.add) * 255 << 8);
  }
  // ---------- time ----------
  // app.tween(thing, { y: 3, color: 'red' }, .5) or { time, ease, delay, loop, yoyo, real }
  tween(target, to, o = 0.4) {
    if (typeof o === "number") o = { time: o };
    const ease = typeof o.ease === "function" ? o.ease : EASE[o.ease || "out"] || EASE.out, time = o.time ?? 0.4;
    let t = -(o.delay || 0), from = null, dir = 1, loops = o.loop === true ? Infinity : o.loop || (o.yoyo ? 2 : 1), done, app = this;
    const read = () => {
      from = {};
      for (const k in to) from[k] = /color/i.test(k) ? color(target[k]) : target[k];
    }, end = {};
    for (const k in to) end[k] = /color/i.test(k) ? color(to[k]) : to[k];
    const T2 = { real: o.real, promise: new Promise((r) => {
      done = r;
    }), tick(dt) {
      if (target.gone) return T2.stop();
      t += dt;
      if (t < 0) return;
      if (!from) read();
      let k = time ? Math.min(t / time, 1) : 1;
      const e = ease(dir > 0 ? k : 1 - k);
      for (const p in to) target[p] = Array.isArray(end[p]) ? end[p].map((v, i) => lerp(from[p][i], v, e)) : lerp(from[p], end[p], e);
      app.wake();
      if (k >= 1) {
        if (--loops > 0) {
          t -= time;
          if (o.yoyo) dir = -dir;
        } else {
          app.tweens.delete(T2);
          o.done?.();
          done(target);
        }
      }
    }, stop() {
      app.tweens.delete(T2);
      done(target);
    }, then(a, b) {
      return T2.promise.then(() => a?.()).catch(b);
    } };
    this.tweens.add(T2);
    return T2;
  }
  spring(target, to, o = {}) {
    const v = {}, st = o.stiff ?? 170, da = o.damp ?? 16, T2 = { goal: { ...to }, tick(dt) {
      let live = false;
      for (let n = 0; n < 2; n++) for (const k in T2.goal) {
        v[k] = (v[k] || 0) + ((T2.goal[k] - target[k]) * st - (v[k] || 0) * da) * dt / 2;
        target[k] += v[k] * dt / 2;
        if (Math.abs(v[k]) > 1e-3 || Math.abs(T2.goal[k] - target[k]) > 1e-3) live = true;
      }
      if (!live && !o.keep) T2.stop();
    }, to(g) {
      Object.assign(T2.goal, g);
      app.tweens.add(T2);
    }, stop() {
      app.tweens.delete(T2);
    } }, app = this;
    this.tweens.add(T2);
    return T2;
  }
  after(s, f) {
    const t = { at: this.time + s, f };
    this.timers.add(t);
    return () => this.timers.delete(t);
  }
  every(s, f) {
    const t = { at: this.time + s, every: s, f };
    this.timers.add(t);
    return () => this.timers.delete(t);
  }
  wait(s) {
    return new Promise((r) => this.after(s, r));
  }
  sfx(name, o) {
    return this.sound.make(name).play(o);
  }
  // ---------- finding, saving, tidying ----------
  pick(x, y) {
    const inv = this.view, hit2 = (L, px, py) => {
      for (let i = L.nodes.length - 1; i >= 0; i--) {
        const n2 = L.nodes[i];
        if (n2.events && n2.hit(px, py)) return n2;
      }
    };
    let n = hit2(this.top, x, y);
    if (n) return { thing: n, x, y };
    if (this.flat.nodes.length) {
      const cx = this.width / 2, cy = this.height / 2, dx = (x - cx) / inv.zoom, dy = (y - cy) / inv.zoom, c = Math.cos(-inv.angle), s = Math.sin(-inv.angle), px = dx * c - dy * s + cx + inv.x, py = dx * s + dy * c + cy + inv.y;
      n = hit2(this.flat, px, py);
      if (n) return { thing: n, x: px, y: py };
    }
    if (!this.world.items) return null;
    const { from, dir } = this.camera.ray(x, y);
    return this.raycast(from, dir, 1e5, (t) => {
      for (let p = t; p; p = p.up) if (p.events) return true;
      return false;
    });
  }
  raycast(from, dir, max = 1e5, filter) {
    const h = this.world.raycast(from, norm(dir), max, filter ? (e) => {
      const t2 = this.byEntity.get(e);
      return !!t2 && filter(t2);
    } : null);
    if (!h) return null;
    let t = this.byEntity.get(h.entity);
    if (filter) {
      for (let p = t; p; p = p.up) if (p.events) {
        t = p;
        break;
      }
    }
    return { ...h, thing: t };
  }
  at2D(x, y) {
    const v = this.view, cx = this.width / 2, cy = this.height / 2, dx = (x - cx) / v.zoom, dy = (y - cy) / v.zoom, c = Math.cos(-v.angle), s = Math.sin(-v.angle);
    return [dx * c - dy * s + cx + v.x, dx * s + dy * c + cy + v.y];
  }
  draw3D(a, b, c = "#fff", width = 2) {
    this.world.line(a, b, pack8(color(c)), width);
  }
  // a line for this picture only
  save(key, value) {
    try {
      localStorage.setItem("tachyon:" + key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }
  saved(key, fallback = null) {
    try {
      const v = localStorage.getItem("tachyon:" + key);
      return v === null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  }
  clear() {
    this.world.layoutDirty = true;
    for (const t of [...this.byEntity.values()]) t.remove();
    for (const g of this.groups || []) g.remove();
    this.groups?.clear();
    for (const l of [this.flat, this.top]) for (const n of [...l.nodes]) n.remove();
    for (const g of [...this.groups2 || []]) g.remove();
    this.world.lights.length = 0;
    this.tweens.clear();
    this.timers.clear();
    this.emitters.clear();
    this.labels.clear();
    this.world.partEnd = -1;
    this.calls = [];
    this.fixedCalls = [];
    this.input.calls = {};
    this.input.tappable = false;
    this.camera.free();
    this.ui._r && this.ui.clear();
    this.view = { x: 0, y: 0, zoom: 1, angle: 0 };
    return this;
  }
  async screenshot() {
    this.dirty = 1;
    this.renderer.frame(this.world, this.canvas.width, this.canvas.height);
    return new Promise((r) => this.canvas.toBlob(r));
  }
  destroy() {
    this.stop();
    this.ro.disconnect();
    document.removeEventListener("visibilitychange", this.hid);
    this.input.destroy();
    this.ui.destroy();
    this.sound.stopMusic();
    this.sound._c?.close();
    this.renderer.destroy();
  }
};
function sunlight(y, haze) {
  const R = 636e4, A = 644e4, d = [Math.sqrt(1 - y * y), y], o = R + 200, b = o * d[1], len = -b + Math.sqrt(b * b - o * o + A * A), st = len / 24;
  let r = 0, m = 0;
  for (let i = 0; i < 24; i++) {
    const t = st * (i + 0.5), h = Math.hypot(d[0] * t, o + d[1] * t) - R;
    r += Math.exp(-h / 8e3) * st;
    m += Math.exp(-h / 1200) * st;
  }
  return [[58e-7, 65e-8], [135e-7, 188e-8], [331e-7, 85e-9]].map(([a, z]) => Math.exp(-(a * r + 8e-6 * haze * 1.1 * m + z * r)));
}
var Picture = class _Picture {
  constructor(b) {
    this.bitmap = b;
    this.width = b.width;
    this.height = b.height;
  }
  static async from(src, max) {
    let b;
    if (/\.svg($|\?)|^data:image\/svg/.test(src)) {
      const i = new Image();
      i.crossOrigin = "anonymous";
      i.src = src;
      await i.decode();
      const c = Object.assign(document.createElement("canvas"), { width: i.naturalWidth || 256, height: i.naturalHeight || 256 });
      c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
      b = c;
    } else {
      const r = await fetch(src);
      if (!r.ok) throw new Error(`Tachyon: could not load ${src} (${r.status}). Is the path right?`);
      b = await fit(await createImageBitmap(await r.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" }), max);
    }
    return new _Picture(b);
  }
};

// src/index.js
/*! Tachyon 1.1 - a 2D and 3D engine for the web. MIT licence. 1.1 adds world.stage (your own scene layer) and program(). */
var version = "1.1.0";
export {
  App,
  Group,
  Light,
  Model,
  Picture,
  Thing,
  clamp,
  color,
  create,
  lerp,
  meshTools,
  noise,
  norm,
  quat,
  random,
  shapes,
  smoothstep,
  version
};
