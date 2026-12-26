// Low Gear's scene layer, drawn by the Tachyon engine: numbers, objects, lights, materials and the classic picture.
import { SH } from './shaders.js';

/* ================= numbers ================= */
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), EPS = Number.EPSILON;
export class Vector2 {
  constructor(x = 0, y = 0) { this.x = x; this.y = y; }
  get width() { return this.x; } set width(v) { this.x = v; } get height() { return this.y; } set height(v) { this.y = v; }
  set(x, y) { this.x = x; this.y = y; return this; } clone() { return new Vector2(this.x, this.y); } copy(v) { this.x = v.x; this.y = v.y; return this; }
  add(v) { this.x += v.x; this.y += v.y; return this; } sub(v) { this.x -= v.x; this.y -= v.y; return this; } multiplyScalar(s) { this.x *= s; this.y *= s; return this; } length() { return Math.sqrt(this.x * this.x + this.y * this.y); }
}
Vector2.prototype.isVector2 = true;
export class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { if (z === undefined) z = this.z; this.x = x; this.y = y; this.z = z; return this; }
  setScalar(s) { this.x = this.y = this.z = s; return this; } setX(v) { this.x = v; return this; } setY(v) { this.y = v; return this; } setZ(v) { this.z = v; return this; }
  getComponent(i) { return i === 0 ? this.x : i === 1 ? this.y : this.z; } setComponent(i, v) { if (i === 0) this.x = v; else if (i === 1) this.y = v; else this.z = v; return this; }
  clone() { return new Vector3(this.x, this.y, this.z); } copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; } addScalar(s) { this.x += s; this.y += s; this.z += s; return this; }
  addVectors(a, b) { this.x = a.x + b.x; this.y = a.y + b.y; this.z = a.z + b.z; return this; } addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; } subVectors(a, b) { this.x = a.x - b.x; this.y = a.y - b.y; this.z = a.z - b.z; return this; }
  multiply(v) { this.x *= v.x; this.y *= v.y; this.z *= v.z; return this; } multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; } divideScalar(s) { return this.multiplyScalar(1 / s); } negate() { this.x = -this.x; this.y = -this.y; this.z = -this.z; return this; }
  min(v) { this.x = Math.min(this.x, v.x); this.y = Math.min(this.y, v.y); this.z = Math.min(this.z, v.z); return this; } max(v) { this.x = Math.max(this.x, v.x); this.y = Math.max(this.y, v.y); this.z = Math.max(this.z, v.z); return this; }
  dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; } lengthSq() { return this.x * this.x + this.y * this.y + this.z * this.z; } length() { return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z); }
  normalize() { return this.divideScalar(this.length() || 1); } setLength(l) { return this.normalize().multiplyScalar(l); }
  lerp(v, a) { this.x += (v.x - this.x) * a; this.y += (v.y - this.y) * a; this.z += (v.z - this.z) * a; return this; } lerpVectors(a, b, t) { this.x = a.x + (b.x - a.x) * t; this.y = a.y + (b.y - a.y) * t; this.z = a.z + (b.z - a.z) * t; return this; }
  cross(v) { return this.crossVectors(this, v); } crossVectors(a, b) { const ax = a.x, ay = a.y, az = a.z, bx = b.x, by = b.y, bz = b.z; this.x = ay * bz - az * by; this.y = az * bx - ax * bz; this.z = ax * by - ay * bx; return this; }
  distanceToSquared(v) { const a = this.x - v.x, b = this.y - v.y, c = this.z - v.z; return a * a + b * b + c * c; } distanceTo(v) { return Math.sqrt(this.distanceToSquared(v)); }
  applyMatrix3(m) { const x = this.x, y = this.y, z = this.z, e = m.elements; this.x = e[0] * x + e[3] * y + e[6] * z; this.y = e[1] * x + e[4] * y + e[7] * z; this.z = e[2] * x + e[5] * y + e[8] * z; return this; }
  applyMatrix4(m) { const x = this.x, y = this.y, z = this.z, e = m.elements, w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]); this.x = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w; this.y = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w; this.z = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w; return this; }
  applyQuaternion(q) { const vx = this.x, vy = this.y, vz = this.z, qx = q.x, qy = q.y, qz = q.z, qw = q.w, tx = 2 * (qy * vz - qz * vy), ty = 2 * (qz * vx - qx * vz), tz = 2 * (qx * vy - qy * vx); this.x = vx + qw * tx + qy * tz - qz * ty; this.y = vy + qw * ty + qz * tx - qx * tz; this.z = vz + qw * tz + qx * ty - qy * tx; return this; }
  applyEuler(e) { return this.applyQuaternion(_q.setFromEuler(e)); } applyAxisAngle(a, t) { return this.applyQuaternion(_q.setFromAxisAngle(a, t)); }
  project(c) { return this.applyMatrix4(c.matrixWorldInverse).applyMatrix4(c.projectionMatrix); }
  transformDirection(m) { const x = this.x, y = this.y, z = this.z, e = m.elements; this.x = e[0] * x + e[4] * y + e[8] * z; this.y = e[1] * x + e[5] * y + e[9] * z; this.z = e[2] * x + e[6] * y + e[10] * z; return this.normalize(); }
  setFromMatrixPosition(m) { const e = m.elements; this.x = e[12]; this.y = e[13]; this.z = e[14]; return this; }
  fromArray(a, o = 0) { this.x = a[o]; this.y = a[o + 1]; this.z = a[o + 2]; return this; } toArray(a = [], o = 0) { a[o] = this.x; a[o + 1] = this.y; a[o + 2] = this.z; return a; }
  fromBufferAttribute(a, i) { this.x = a.getX(i); this.y = a.getY(i); this.z = a.getZ(i); return this; }
}
Vector3.prototype.isVector3 = true;
export class Vector4 {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; } copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; this.w = v.w ?? 1; return this; } clone() { return new Vector4(this.x, this.y, this.z, this.w); }
  applyMatrix4(m) { const x = this.x, y = this.y, z = this.z, w = this.w, e = m.elements; this.x = e[0] * x + e[4] * y + e[8] * z + e[12] * w; this.y = e[1] * x + e[5] * y + e[9] * z + e[13] * w; this.z = e[2] * x + e[6] * y + e[10] * z + e[14] * w; this.w = e[3] * x + e[7] * y + e[11] * z + e[15] * w; return this; }
}
Vector4.prototype.isVector4 = true;
export class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) { this._x = x; this._y = y; this._z = z; this._w = w; }
  get x() { return this._x; } set x(v) { this._x = v; this._on(); } get y() { return this._y; } set y(v) { this._y = v; this._on(); } get z() { return this._z; } set z(v) { this._z = v; this._on(); } get w() { return this._w; } set w(v) { this._w = v; this._on(); }
  _on() { }
  set(x, y, z, w) { this._x = x; this._y = y; this._z = z; this._w = w; this._on(); return this; } clone() { return new Quaternion(this._x, this._y, this._z, this._w); } copy(q) { this._x = q.x; this._y = q.y; this._z = q.z; this._w = q.w; this._on(); return this; } identity() { return this.set(0, 0, 0, 1); }
  setFromEuler(e, up = true) {
    const { _x: x, _y: y, _z: z, _order: o } = e, c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2), s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2), a = s1 * c2 * c3, b = c1 * s2 * s3, c = c1 * s2 * c3, d = s1 * c2 * s3, f = c1 * c2 * s3, g = s1 * s2 * c3, h = c1 * c2 * c3, k = s1 * s2 * s3;
    const S = { XYZ: [1, -1, 1, -1], YXZ: [1, -1, -1, 1], ZXY: [-1, 1, 1, -1], ZYX: [-1, 1, -1, 1], YZX: [1, 1, -1, -1], XZY: [-1, -1, 1, 1] }[o]; this._x = a + S[0] * b; this._y = c + S[1] * d; this._z = f + S[2] * g; this._w = h + S[3] * k; if (up) this._on(); return this;
  }
  setFromAxisAngle(a, t) { const h = t / 2, s = Math.sin(h); this._x = a.x * s; this._y = a.y * s; this._z = a.z * s; this._w = Math.cos(h); this._on(); return this; }
  setFromRotationMatrix(m) {
    const t = m.elements, a = t[0], b = t[4], c = t[8], d = t[1], e = t[5], f = t[9], g = t[2], h = t[6], i = t[10], tr = a + e + i; if (tr > 0) { const s = .5 / Math.sqrt(tr + 1); this._w = .25 / s; this._x = (h - f) * s; this._y = (c - g) * s; this._z = (d - b) * s; }
    else if (a > e && a > i) { const s = 2 * Math.sqrt(1 + a - e - i); this._w = (h - f) / s; this._x = .25 * s; this._y = (b + d) / s; this._z = (c + g) / s; } else if (e > i) { const s = 2 * Math.sqrt(1 + e - a - i); this._w = (c - g) / s; this._x = (b + d) / s; this._y = .25 * s; this._z = (f + h) / s; } else { const s = 2 * Math.sqrt(1 + i - a - e); this._w = (d - b) / s; this._x = (c + g) / s; this._y = (f + h) / s; this._z = .25 * s; } this._on(); return this;
  }
  invert() { this._x *= -1; this._y *= -1; this._z *= -1; this._on(); return this; } dot(v) { return this._x * v._x + this._y * v._y + this._z * v._z + this._w * v._w; } length() { return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w); }
  normalize() { let l = this.length(); if (l === 0) { this._x = this._y = this._z = 0; this._w = 1; } else { l = 1 / l; this._x *= l; this._y *= l; this._z *= l; this._w *= l; } this._on(); return this; }
  multiply(q) { return this.multiplyQuaternions(this, q); } premultiply(q) { return this.multiplyQuaternions(q, this); }
  multiplyQuaternions(a, b) { const ax = a._x, ay = a._y, az = a._z, aw = a._w, bx = b._x, by = b._y, bz = b._z, bw = b._w; this._x = ax * bw + aw * bx + ay * bz - az * by; this._y = ay * bw + aw * by + az * bx - ax * bz; this._z = az * bw + aw * bz + ax * by - ay * bx; this._w = aw * bw - ax * bx - ay * by - az * bz; this._on(); return this; }
  slerp(qb, t) {
    if (t === 0) return this; if (t === 1) return this.copy(qb); const x = this._x, y = this._y, z = this._z, w = this._w; let c = w * qb._w + x * qb._x + y * qb._y + z * qb._z; if (c < 0) { this._w = -qb._w; this._x = -qb._x; this._y = -qb._y; this._z = -qb._z; c = -c; } else this.copy(qb);
    if (c >= 1) { this._w = w; this._x = x; this._y = y; this._z = z; return this; } const q = 1 - c * c; if (q <= EPS) { const s = 1 - t; this._w = s * w + t * this._w; this._x = s * x + t * this._x; this._y = s * y + t * this._y; this._z = s * z + t * this._z; this.normalize(); return this; }
    const sh = Math.sqrt(q), h = Math.atan2(sh, c), ra = Math.sin((1 - t) * h) / sh, rb = Math.sin(t * h) / sh; this._w = w * ra + this._w * rb; this._x = x * ra + this._x * rb; this._y = y * ra + this._y * rb; this._z = z * ra + this._z * rb; this._on(); return this;
  }
}
Quaternion.prototype.isQuaternion = true;
export class Euler {
  constructor(x = 0, y = 0, z = 0, order = 'XYZ') { this._x = x; this._y = y; this._z = z; this._order = order; }
  get x() { return this._x; } set x(v) { this._x = v; this._on(); } get y() { return this._y; } set y(v) { this._y = v; this._on(); } get z() { return this._z; } set z(v) { this._z = v; this._on(); } get order() { return this._order; } set order(v) { this._order = v; this._on(); }
  _on() { } set(x, y, z, o = this._order) { this._x = x; this._y = y; this._z = z; this._order = o; this._on(); return this; } copy(e) { this._x = e._x; this._y = e._y; this._z = e._z; this._order = e._order; this._on(); return this; } clone() { return new Euler(this._x, this._y, this._z, this._order); }
  setFromRotationMatrix(m, order = this._order, up = true) {
    const t = m.elements, a = t[0], b = t[4], c = t[8], d = t[1], e = t[5], f = t[9], g = t[2], h = t[6], i = t[10], L = .9999999;
    switch (order) {
      case 'XYZ': this._y = Math.asin(cl(c, -1, 1)); if (Math.abs(c) < L) { this._x = Math.atan2(-f, i); this._z = Math.atan2(-b, a); } else { this._x = Math.atan2(h, e); this._z = 0; } break;
      case 'YXZ': this._x = Math.asin(-cl(f, -1, 1)); if (Math.abs(f) < L) { this._y = Math.atan2(c, i); this._z = Math.atan2(d, e); } else { this._y = Math.atan2(-g, a); this._z = 0; } break;
      case 'ZXY': this._x = Math.asin(cl(h, -1, 1)); if (Math.abs(h) < L) { this._y = Math.atan2(-g, i); this._z = Math.atan2(-b, e); } else { this._y = 0; this._z = Math.atan2(d, a); } break;
      case 'ZYX': this._y = Math.asin(-cl(g, -1, 1)); if (Math.abs(g) < L) { this._x = Math.atan2(h, i); this._z = Math.atan2(d, a); } else { this._x = 0; this._z = Math.atan2(-b, e); } break;
      case 'YZX': this._z = Math.asin(cl(d, -1, 1)); if (Math.abs(d) < L) { this._x = Math.atan2(-f, e); this._y = Math.atan2(-g, a); } else { this._x = 0; this._y = Math.atan2(c, i); } break;
      case 'XZY': this._z = Math.asin(-cl(b, -1, 1)); if (Math.abs(b) < L) { this._x = Math.atan2(h, e); this._y = Math.atan2(c, a); } else { this._x = Math.atan2(-f, i); this._y = 0; } break;
    } this._order = order; if (up) this._on(); return this;
  }
  setFromQuaternion(q, o, up) { _m.compose(_zero, q, _one); return this.setFromRotationMatrix(_m, o, up); }
}
Euler.prototype.isEuler = true;
export class Matrix3 {
  constructor() { this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1]; }
  getNormalMatrix(m) {   // inverse transpose of the upper 3x3
    const e = m.elements, a = e[0], b = e[1], c = e[2], d = e[4], f = e[5], g = e[6], h = e[8], i = e[9], j = e[10], t1 = j * f - g * i, t2 = g * h - j * d, t3 = i * d - f * h, det = a * t1 + b * t2 + c * t3, t = this.elements; if (det === 0) { t.fill(0); return this; } const k = 1 / det;
    t[0] = t1 * k; t[3] = (c * i - j * b) * k; t[6] = (g * b - c * f) * k; t[1] = t2 * k; t[4] = (j * a - c * h) * k; t[7] = (c * d - g * a) * k; t[2] = t3 * k; t[5] = (h * b - i * a) * k; t[8] = (f * a - b * d) * k; const q = [t[0], t[3], t[6], t[1], t[4], t[7], t[2], t[5], t[8]]; t[0] = q[0]; t[1] = q[3]; t[2] = q[6]; t[3] = q[1]; t[4] = q[4]; t[5] = q[7]; t[6] = q[2]; t[7] = q[5]; t[8] = q[8]; return this;
  }
}
export class Matrix4 {
  constructor() { this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
  set(a, b, c, d, e, f, g, h, i, j, k, l, m, n, o, p) { const t = this.elements; t[0] = a; t[4] = b; t[8] = c; t[12] = d; t[1] = e; t[5] = f; t[9] = g; t[13] = h; t[2] = i; t[6] = j; t[10] = k; t[14] = l; t[3] = m; t[7] = n; t[11] = o; t[15] = p; return this; }
  identity() { return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); } clone() { return new Matrix4().copy(this); } copy(m) { const t = this.elements, e = m.elements; for (let i = 0; i < 16; i++) t[i] = e[i]; return this; }
  multiply(m) { return this.multiplyMatrices(this, m); } premultiply(m) { return this.multiplyMatrices(m, this); }
  multiplyMatrices(A, B) {
    const a = A.elements, b = B.elements, t = this.elements, a11 = a[0], a12 = a[4], a13 = a[8], a14 = a[12], a21 = a[1], a22 = a[5], a23 = a[9], a24 = a[13], a31 = a[2], a32 = a[6], a33 = a[10], a34 = a[14], a41 = a[3], a42 = a[7], a43 = a[11], a44 = a[15], b11 = b[0], b12 = b[4], b13 = b[8], b14 = b[12], b21 = b[1], b22 = b[5], b23 = b[9], b24 = b[13], b31 = b[2], b32 = b[6], b33 = b[10], b34 = b[14], b41 = b[3], b42 = b[7], b43 = b[11], b44 = b[15];
    t[0] = a11 * b11 + a12 * b21 + a13 * b31 + a14 * b41; t[4] = a11 * b12 + a12 * b22 + a13 * b32 + a14 * b42; t[8] = a11 * b13 + a12 * b23 + a13 * b33 + a14 * b43; t[12] = a11 * b14 + a12 * b24 + a13 * b34 + a14 * b44; t[1] = a21 * b11 + a22 * b21 + a23 * b31 + a24 * b41; t[5] = a21 * b12 + a22 * b22 + a23 * b32 + a24 * b42; t[9] = a21 * b13 + a22 * b23 + a23 * b33 + a24 * b43; t[13] = a21 * b14 + a22 * b24 + a23 * b34 + a24 * b44;
    t[2] = a31 * b11 + a32 * b21 + a33 * b31 + a34 * b41; t[6] = a31 * b12 + a32 * b22 + a33 * b32 + a34 * b42; t[10] = a31 * b13 + a32 * b23 + a33 * b33 + a34 * b43; t[14] = a31 * b14 + a32 * b24 + a33 * b34 + a34 * b44; t[3] = a41 * b11 + a42 * b21 + a43 * b31 + a44 * b41; t[7] = a41 * b12 + a42 * b22 + a43 * b32 + a44 * b42; t[11] = a41 * b13 + a42 * b23 + a43 * b33 + a44 * b43; t[15] = a41 * b14 + a42 * b24 + a43 * b34 + a44 * b44; return this;
  }
  determinant() { const t = this.elements, a = t[0], b = t[4], c = t[8], d = t[12], e = t[1], f = t[5], g = t[9], h = t[13], i = t[2], j = t[6], k = t[10], l = t[14], m = t[3], n = t[7], o = t[11], p = t[15]; return m * (d * g * j - c * h * j - d * f * k + b * h * k + c * f * l - b * g * l) + n * (a * g * l - a * h * k + d * e * k - c * e * l + c * h * i - d * g * i) + o * (a * h * j - a * f * l - d * e * j + b * e * l + d * f * i - b * h * i) + p * (-c * f * i - a * g * j + a * f * k + c * e * j - b * e * k + b * g * i); }
  invert() {
    const t = this.elements, a = t[0], b = t[1], c = t[2], d = t[3], e = t[4], f = t[5], g = t[6], h = t[7], i = t[8], j = t[9], k = t[10], l = t[11], m = t[12], n = t[13], o = t[14], p = t[15], t11 = j * o * h - n * k * h + n * g * l - f * o * l - j * g * p + f * k * p, t12 = m * k * h - i * o * h - m * g * l + e * o * l + i * g * p - e * k * p, t13 = i * n * h - m * j * h + m * f * l - e * n * l - i * f * p + e * j * p, t14 = m * j * g - i * n * g - m * f * k + e * n * k + i * f * o - e * j * o, det = a * t11 + b * t12 + c * t13 + d * t14; if (det === 0) { t.fill(0); return this; } const q = 1 / det;
    t[0] = t11 * q; t[1] = (n * k * d - j * o * d - n * c * l + b * o * l + j * c * p - b * k * p) * q; t[2] = (f * o * d - n * g * d + n * c * h - b * o * h - f * c * p + b * g * p) * q; t[3] = (j * g * d - f * k * d - j * c * h + b * k * h + f * c * l - b * g * l) * q; t[4] = t12 * q; t[5] = (i * o * d - m * k * d + m * c * l - a * o * l - i * c * p + a * k * p) * q; t[6] = (m * g * d - e * o * d - m * c * h + a * o * h + e * c * p - a * g * p) * q; t[7] = (e * k * d - i * g * d + i * c * h - a * k * h - e * c * l + a * g * l) * q;
    t[8] = t13 * q; t[9] = (m * j * d - i * n * d - m * b * l + a * n * l + i * b * p - a * j * p) * q; t[10] = (e * n * d - m * f * d + m * b * h - a * n * h - e * b * p + a * f * p) * q; t[11] = (i * f * d - e * j * d - i * b * h + a * j * h + e * b * l - a * f * l) * q; t[12] = t14 * q; t[13] = (i * n * c - m * j * c + m * b * k - a * n * k - i * b * o + a * j * o) * q; t[14] = (m * f * c - e * n * c - m * b * g + a * n * g + e * b * o - a * f * o) * q; t[15] = (e * j * c - i * f * c + i * b * g - a * j * g - e * b * k + a * f * k) * q; return this;
  }
  compose(p, q, s) { const t = this.elements, x = q._x, y = q._y, z = q._z, w = q._w, x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2, sx = s.x, sy = s.y, sz = s.z; t[0] = (1 - (yy + zz)) * sx; t[1] = (xy + wz) * sx; t[2] = (xz - wy) * sx; t[3] = 0; t[4] = (xy - wz) * sy; t[5] = (1 - (xx + zz)) * sy; t[6] = (yz + wx) * sy; t[7] = 0; t[8] = (xz + wy) * sz; t[9] = (yz - wx) * sz; t[10] = (1 - (xx + yy)) * sz; t[11] = 0; t[12] = p.x; t[13] = p.y; t[14] = p.z; t[15] = 1; return this; }
  decompose(p, q, s) { const t = this.elements; let sx = Math.hypot(t[0], t[1], t[2]); const sy = Math.hypot(t[4], t[5], t[6]), sz = Math.hypot(t[8], t[9], t[10]); if (this.determinant() < 0) sx = -sx; p.x = t[12]; p.y = t[13]; p.z = t[14]; _m.copy(this); const e = _m.elements, a = 1 / sx, b = 1 / sy, c = 1 / sz; e[0] *= a; e[1] *= a; e[2] *= a; e[4] *= b; e[5] *= b; e[6] *= b; e[8] *= c; e[9] *= c; e[10] *= c; q.setFromRotationMatrix(_m); s.x = sx; s.y = sy; s.z = sz; return this; }
  makeRotationFromQuaternion(q) { return this.compose(_zero, q, _one); } makeRotationFromEuler(e) { return this.compose(_zero, _q.setFromEuler(e), _one); } makeRotationX(a) { const c = Math.cos(a), s = Math.sin(a); return this.set(1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0, 0, 0, 0, 1); } makeRotationY(a) { const c = Math.cos(a), s = Math.sin(a); return this.set(c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1); } makeRotationZ(a) { const c = Math.cos(a), s = Math.sin(a); return this.set(c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); }
  makeTranslation(x, y, z) { return x.isVector3 ? this.set(1, 0, 0, x.x, 0, 1, 0, x.y, 0, 0, 1, x.z, 0, 0, 0, 1) : this.set(1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z, 0, 0, 0, 1); } makeScale(x, y, z) { return this.set(x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1); } setPosition(x, y, z) { const t = this.elements; if (x.isVector3) { t[12] = x.x; t[13] = x.y; t[14] = x.z; } else { t[12] = x; t[13] = y; t[14] = z; } return this; }
  scale(v) { const t = this.elements, { x, y, z } = v; for (let i = 0; i < 4; i++) { t[i] *= x; t[4 + i] *= y; t[8 + i] *= z; } return this; }
  lookAt(eye, target, up) { const t = this.elements; _z.subVectors(eye, target); if (_z.lengthSq() === 0) _z.z = 1; _z.normalize(); _x.crossVectors(up, _z); if (_x.lengthSq() === 0) { if (Math.abs(up.z) === 1) _z.x += .0001; else _z.z += .0001; _z.normalize(); _x.crossVectors(up, _z); } _x.normalize(); _y.crossVectors(_z, _x); t[0] = _x.x; t[4] = _y.x; t[8] = _z.x; t[1] = _x.y; t[5] = _y.y; t[9] = _z.y; t[2] = _x.z; t[6] = _y.z; t[10] = _z.z; return this; }
  makePerspective(l, r, t, b, n, f) { const e = this.elements; e[0] = 2 * n / (r - l); e[4] = 0; e[8] = (r + l) / (r - l); e[12] = 0; e[1] = 0; e[5] = 2 * n / (t - b); e[9] = (t + b) / (t - b); e[13] = 0; e[2] = 0; e[6] = 0; e[10] = -(f + n) / (f - n); e[14] = -2 * f * n / (f - n); e[3] = 0; e[7] = 0; e[11] = -1; e[15] = 0; return this; }
  makeOrthographic(l, r, t, b, n, f) { const e = this.elements, w = 1 / (r - l), h = 1 / (t - b), p = 1 / (f - n); e[0] = 2 * w; e[4] = 0; e[8] = 0; e[12] = -(r + l) * w; e[1] = 0; e[5] = 2 * h; e[9] = 0; e[13] = -(t + b) * h; e[2] = 0; e[6] = 0; e[10] = -2 * p; e[14] = -(f + n) * p; e[3] = 0; e[7] = 0; e[11] = 0; e[15] = 1; return this; }
  getMaxScaleOnAxis() { const t = this.elements; return Math.sqrt(Math.max(t[0] * t[0] + t[1] * t[1] + t[2] * t[2], t[4] * t[4] + t[5] * t[5] + t[6] * t[6], t[8] * t[8] + t[9] * t[9] + t[10] * t[10])); }
  fromArray(a, o = 0) { for (let i = 0; i < 16; i++) this.elements[i] = a[i + o]; return this; } toArray(a = [], o = 0) { const t = this.elements; for (let i = 0; i < 16; i++) a[o + i] = t[i]; return a; }
}
Matrix4.prototype.isMatrix4 = true;
const _q = new Quaternion(), _m = new Matrix4(), _zero = new Vector3(), _one = new Vector3(1, 1, 1), _x = new Vector3(), _y = new Vector3(), _z = new Vector3(), _v = new Vector3(), _v4 = new Vector4(), _s = { x: 0, y: 0, z: 0, r: 0 };

/* colours are kept in linear light; hex codes and names are display colours */
const toLin = c => c < .04045 ? c * .0773993808 : Math.pow(c * .9478672986 + .0521327014, 2.4), toDisp = c => c < .0031308 ? c * 12.92 : 1.055 * Math.pow(c, .41666) - .055;
export class Color {
  constructor(r, g, b) { this.r = this.g = this.b = 1; return this.set(r, g, b); }
  set(r, g, b) { if (g === undefined && b === undefined) { if (r === undefined) return this; if (r && r.isColor) this.copy(r); else if (typeof r === 'number') this.setHex(r); else if (typeof r === 'string') this.setStyle(r); } else this.setRGB(r, g, b); return this; }
  setHex(h) { h = Math.floor(h); this.r = toLin((h >> 16 & 255) / 255); this.g = toLin((h >> 8 & 255) / 255); this.b = toLin((h & 255) / 255); return this; }
  setStyle(s) { const m = /^#([a-f\d]+)$/i.exec(s); if (m && m[1].length === 3) { const h = m[1]; this.r = toLin(parseInt(h[0], 16) / 15); this.g = toLin(parseInt(h[1], 16) / 15); this.b = toLin(parseInt(h[2], 16) / 15); } else if (m) this.setHex(parseInt(m[1], 16)); return this; }
  setRGB(r, g, b) { this.r = r; this.g = g; this.b = b; return this; } setScalar(s) { this.r = this.g = this.b = s; return this; } clone() { return new Color(this.r, this.g, this.b); } copy(c) { this.r = c.r; this.g = c.g; this.b = c.b; return this; }
  add(c) { this.r += c.r; this.g += c.g; this.b += c.b; return this; } multiply(c) { this.r *= c.r; this.g *= c.g; this.b *= c.b; return this; } multiplyScalar(s) { this.r *= s; this.g *= s; this.b *= s; return this; } lerp(c, a) { this.r += (c.r - this.r) * a; this.g += (c.g - this.g) * a; this.b += (c.b - this.b) * a; return this; } lerpColors(a, b, t) { this.r = a.r + (b.r - a.r) * t; this.g = a.g + (b.g - a.g) * t; this.b = a.b + (b.b - a.b) * t; return this; }
  getHex() { return Math.round(cl(toDisp(this.r) * 255, 0, 255)) * 65536 + Math.round(cl(toDisp(this.g) * 255, 0, 255)) * 256 + Math.round(cl(toDisp(this.b) * 255, 0, 255)); } getHexString() { return ('000000' + this.getHex().toString(16)).slice(-6); } toArray(a = [], o = 0) { a[o] = this.r; a[o + 1] = this.g; a[o + 2] = this.b; return a; } fromArray(a, o = 0) { this.r = a[o]; this.g = a[o + 1]; this.b = a[o + 2]; return this; }
}
Color.prototype.isColor = true;
export class Box3 {
  constructor() { this.min = new Vector3(Infinity, Infinity, Infinity); this.max = new Vector3(-Infinity, -Infinity, -Infinity); } copy(b) { this.min.copy(b.min); this.max.copy(b.max); return this; } clone() { return new Box3().copy(this); } isEmpty() { return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z; }
  makeEmpty() { this.min.setScalar(Infinity); this.max.setScalar(-Infinity); return this; } expandByPoint(p) { this.min.min(p); this.max.max(p); return this; } setFromBufferAttribute(a) { this.makeEmpty(); for (let i = 0; i < a.count; i++) this.expandByPoint(_v.fromBufferAttribute(a, i)); return this; }
  getCenter(t) { return this.isEmpty() ? t.set(0, 0, 0) : t.addVectors(this.min, this.max).multiplyScalar(.5); } getSize(t) { return this.isEmpty() ? t.set(0, 0, 0) : t.subVectors(this.max, this.min); }
}

/* ================= shapes ================= */
export class BufferAttribute {
  constructor(array, itemSize) { this.array = array; this.itemSize = itemSize; this.count = array.length / itemSize; this.version = 0; }
  set needsUpdate(v) { if (v === true) this.version++; } getX(i) { return this.array[i * this.itemSize]; } getY(i) { return this.array[i * this.itemSize + 1]; } getZ(i) { return this.array[i * this.itemSize + 2]; } setX(i, v) { this.array[i * this.itemSize] = v; return this; } setY(i, v) { this.array[i * this.itemSize + 1] = v; return this; } setZ(i, v) { this.array[i * this.itemSize + 2] = v; return this; }
  setXYZ(i, x, y, z) { i *= this.itemSize; this.array[i] = x; this.array[i + 1] = y; this.array[i + 2] = z; return this; } clone() { const a = new this.constructor(this.array.slice(), this.itemSize); a.perInstance = this.perInstance; return a; }
}
export class Float32BufferAttribute extends BufferAttribute { constructor(a, n) { super(new Float32Array(a), n); } }
export class InstancedBufferAttribute extends BufferAttribute { constructor(a, n) { super(a, n); this.perInstance = true; } }
let gid = 0;
export class BufferGeometry {
  constructor() { this.id = ++gid; this.index = null; this.attributes = {}; this.boundingSphere = null; this.boundingBox = null; this.drawRange = { start: 0, count: Infinity }; this.userData = {}; }
  setAttribute(k, a) { this.attributes[k] = a; this.vao = null; return this; } getAttribute(k) { return this.attributes[k]; } deleteAttribute(k) { delete this.attributes[k]; return this; } setDrawRange(s, c) { this.drawRange.start = s; this.drawRange.count = c; }
  setIndex(i) { if (Array.isArray(i)) { let big = false; for (let k = i.length - 1; k >= 0; k--) if (i[k] >= 65535) { big = true; break; } this.index = new BufferAttribute(big ? new Uint32Array(i) : new Uint16Array(i), 1); } else this.index = i; this.vao = null; return this; }
  applyMatrix4(m) { const p = this.attributes.position; if (p) { for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i).applyMatrix4(m); p.setXYZ(i, _v.x, _v.y, _v.z); } p.needsUpdate = true; } const n = this.attributes.normal; if (n) { const k = new Matrix3().getNormalMatrix(m); for (let i = 0; i < n.count; i++) { _v.fromBufferAttribute(n, i).applyMatrix3(k).normalize(); n.setXYZ(i, _v.x, _v.y, _v.z); } n.needsUpdate = true; } if (this.boundingBox) this.computeBoundingBox(); if (this.boundingSphere) this.computeBoundingSphere(); return this; }
  rotateX(a) { return this.applyMatrix4(new Matrix4().makeRotationX(a)); } rotateY(a) { return this.applyMatrix4(new Matrix4().makeRotationY(a)); } rotateZ(a) { return this.applyMatrix4(new Matrix4().makeRotationZ(a)); } translate(x, y, z) { return this.applyMatrix4(new Matrix4().makeTranslation(x, y, z)); } scale(x, y, z) { return this.applyMatrix4(new Matrix4().makeScale(x, y, z)); }
  computeBoundingBox() { (this.boundingBox ||= new Box3()).setFromBufferAttribute(this.attributes.position); }
  computeBoundingSphere() { const p = this.attributes.position, b = _box.setFromBufferAttribute(p), s = this.boundingSphere ||= { center: new Vector3(), radius: -1 }; b.getCenter(s.center); let r = 0; for (let i = 0; i < p.count; i++) r = Math.max(r, s.center.distanceToSquared(_v.fromBufferAttribute(p, i))); s.radius = Math.sqrt(r); }
  computeVertexNormals() {
    const ix = this.index, P = this.attributes.position; let n = this.attributes.normal; if (!n) this.setAttribute('normal', n = new BufferAttribute(new Float32Array(P.count * 3), 3)); else n.array.fill(0); const p = P.array, o = n.array;
    if (ix) { const x = ix.array, N = new Float64Array(3); for (let i = 0; i < ix.count; i += 3) { const a = x[i] * 3, b = x[i + 1] * 3, c = x[i + 2] * 3, ux = p[c] - p[b], uy = p[c + 1] - p[b + 1], uz = p[c + 2] - p[b + 2], vx = p[a] - p[b], vy = p[a + 1] - p[b + 1], vz = p[a + 2] - p[b + 2]; N[0] = uy * vz - uz * vy; N[1] = uz * vx - ux * vz; N[2] = ux * vy - uy * vx; for (const k of [a, b, c]) { o[k] += N[0]; o[k + 1] += N[1]; o[k + 2] += N[2]; } } }
    else for (let i = 0; i < p.length; i += 9) { const ux = p[i + 6] - p[i + 3], uy = p[i + 7] - p[i + 4], uz = p[i + 8] - p[i + 5], vx = p[i] - p[i + 3], vy = p[i + 1] - p[i + 4], vz = p[i + 2] - p[i + 5], a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx; for (let k = 0; k < 9; k += 3) { o[i + k] = a; o[i + k + 1] = b; o[i + k + 2] = c; } }
    for (let i = 0; i < o.length; i += 3) { const l = 1 / (Math.sqrt(o[i] * o[i] + o[i + 1] * o[i + 1] + o[i + 2] * o[i + 2]) || 1); o[i] *= l; o[i + 1] *= l; o[i + 2] *= l; } n.needsUpdate = true;
  }
  clone() { const g = new BufferGeometry(); for (const k in this.attributes) g.setAttribute(k, this.attributes[k].clone()); if (this.index) g.index = this.index.clone(); g.userData = { ...this.userData }; if (this.boundingSphere) g.boundingSphere = { center: this.boundingSphere.center.clone(), radius: this.boundingSphere.radius }; g.drawRange = { ...this.drawRange }; return g; }
  dispose() { R0 && R0.forget(this); }
}
const _box = new Box3();
export class InstancedBufferGeometry extends BufferGeometry { constructor() { super(); this.isInstanced = true; this.instanceCount = Infinity; } }
const shape = (g, p, n, u, ix) => { g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setAttribute('uv', new Float32BufferAttribute(u, 2)); if (ix) g.setIndex(ix); };
export class PlaneGeometry extends BufferGeometry { constructor(w = 1, h = 1, sx = 1, sy = 1) { super(); const p = [], n = [], u = [], x = []; for (let i = 0; i <= sy; i++) for (let j = 0; j <= sx; j++) { p.push(j * w / sx - w / 2, -(i * h / sy - h / 2), 0); n.push(0, 0, 1); u.push(j / sx, 1 - i / sy); } for (let i = 0; i < sy; i++) for (let j = 0; j < sx; j++) { const a = j + (sx + 1) * i, b = j + (sx + 1) * (i + 1), c = j + 1 + (sx + 1) * (i + 1), d = j + 1 + (sx + 1) * i; x.push(a, b, d, b, c, d); } shape(this, p, n, u, x); } }
export class CircleGeometry extends BufferGeometry { constructor(r = 1, s = 32) { super(); const p = [0, 0, 0], n = [0, 0, 1], u = [.5, .5], x = []; for (let i = 0; i <= s; i++) { const a = i / s * Math.PI * 2, X = r * Math.cos(a), Y = r * Math.sin(a); p.push(X, Y, 0); n.push(0, 0, 1); u.push((X / r + 1) / 2, (Y / r + 1) / 2); } for (let i = 1; i <= s; i++) x.push(i, i + 1, 0); shape(this, p, n, u, x); } }
export class SphereGeometry extends BufferGeometry {
  constructor(r = 1, ws = 32, hs = 16) { super(); const p = [], n = [], u = [], x = [], grid = []; let k = 0; for (let iy = 0; iy <= hs; iy++) { const row = [], v = iy / hs, uo = iy === 0 ? .5 / ws : iy === hs ? -.5 / ws : 0; for (let ix = 0; ix <= ws; ix++) { const q = ix / ws; _v.x = -r * Math.cos(q * Math.PI * 2) * Math.sin(v * Math.PI); _v.y = r * Math.cos(v * Math.PI); _v.z = r * Math.sin(q * Math.PI * 2) * Math.sin(v * Math.PI); p.push(_v.x, _v.y, _v.z); _v.normalize(); n.push(_v.x, _v.y, _v.z); u.push(q + uo, 1 - v); row.push(k++); } grid.push(row); }
    for (let iy = 0; iy < hs; iy++) for (let ix = 0; ix < ws; ix++) { const a = grid[iy][ix + 1], b = grid[iy][ix], c = grid[iy + 1][ix], d = grid[iy + 1][ix + 1]; if (iy !== 0) x.push(a, b, d); if (iy !== hs - 1) x.push(b, c, d); } shape(this, p, n, u, x); }
}
class Poly extends BufferGeometry {   // the regular solids, split into smaller faces and pushed out to a ball
  constructor(V, I, r, detail) {
    super(); const p = [], at = (i, t) => t.set(V[i * 3], V[i * 3 + 1], V[i * 3 + 2]), A = new Vector3(), B = new Vector3(), C = new Vector3();
    for (let f = 0; f < I.length; f += 3) { at(I[f], A); at(I[f + 1], B); at(I[f + 2], C); const cols = detail + 1, v = []; for (let i = 0; i <= cols; i++) { v[i] = []; const aj = A.clone().lerp(C, i / cols), bj = B.clone().lerp(C, i / cols), rows = cols - i; for (let j = 0; j <= rows; j++) v[i][j] = j === 0 && i === cols ? aj : aj.clone().lerp(bj, j / rows); } for (let i = 0; i < cols; i++) for (let j = 0; j < 2 * (cols - i) - 1; j++) { const k = Math.floor(j / 2); for (const q of j % 2 === 0 ? [v[i][k + 1], v[i + 1][k], v[i][k]] : [v[i][k + 1], v[i + 1][k + 1], v[i + 1][k]]) p.push(q.x, q.y, q.z); } }
    for (let i = 0; i < p.length; i += 3) { _v.set(p[i], p[i + 1], p[i + 2]).normalize().multiplyScalar(r); p[i] = _v.x; p[i + 1] = _v.y; p[i + 2] = _v.z; } this.setAttribute('position', new Float32BufferAttribute(p, 3)); this.setAttribute('normal', new Float32BufferAttribute(p.slice(), 3)); this.setAttribute('uv', new Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2));
    if (detail === 0) this.computeVertexNormals(); else { const n = this.attributes.normal; for (let i = 0; i < n.count; i++) { _v.fromBufferAttribute(n, i).normalize(); n.setXYZ(i, _v.x, _v.y, _v.z); } }
  }
}
const T5 = (1 + Math.sqrt(5)) / 2;
export class IcosahedronGeometry extends Poly { constructor(r = 1, d = 0) { super([-1, T5, 0, 1, T5, 0, -1, -T5, 0, 1, -T5, 0, 0, -1, T5, 0, 1, T5, 0, -1, -T5, 0, 1, -T5, T5, 0, -1, T5, 0, 1, -T5, 0, -1, -T5, 0, 1], [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1], r, d); } }
export class TetrahedronGeometry extends Poly { constructor(r = 1, d = 0) { super([1, 1, 1, -1, -1, 1, -1, 1, -1, 1, -1, -1], [2, 1, 0, 0, 3, 2, 1, 3, 0, 2, 3, 1], r, d); } }

/* ================= objects ================= */
let oid = 0;
export class Object3D {
  constructor() {
    this.id = oid++; this.name = ''; this.parent = null; this.children = []; this.up = new Vector3(0, 1, 0); this.position = new Vector3(); const r = this.rotation = new Euler(), q = this.quaternion = new Quaternion(); this.scale = new Vector3(1, 1, 1); r._on = () => q.setFromEuler(r, false); q._on = () => r.setFromQuaternion(q, undefined, false);
    this.matrix = new Matrix4(); this.matrixWorld = new Matrix4(); this.matrixWorldNeedsUpdate = false; this.visible = true; this.castShadow = this.receiveShadow = false; this.frustumCulled = true; this.renderOrder = 0; this.userData = {}; this.mv = new Matrix4(); this.nm = new Matrix3();
  }
  add(...a) { for (const o of a) { if (o.parent) o.parent.remove(o); o.parent = this; this.children.push(o); } return this; } remove(...a) { for (const o of a) { const i = this.children.indexOf(o); if (i !== -1) { o.parent = null; this.children.splice(i, 1); } } return this; } removeFromParent() { this.parent && this.parent.remove(this); return this; } clear() { return this.remove(...this.children.slice()); }
  traverse(f) { f(this); const c = this.children; for (let i = 0, n = c.length; i < n; i++) c[i].traverse(f); }
  updateMatrix() { this.matrix.compose(this.position, this.quaternion, this.scale); this.matrixWorldNeedsUpdate = true; }
  updateMatrixWorld(force) { this.updateMatrix(); if (this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); this.matrixWorldNeedsUpdate = false; const c = this.children; for (let i = 0, n = c.length; i < n; i++) c[i].updateMatrixWorld(true); }
  updateWorldMatrix(up, down) { if (up && this.parent) this.parent.updateWorldMatrix(true, false); this.updateMatrix(); if (this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); if (down) for (const c of this.children) c.updateWorldMatrix(false, true); }
  getWorldPosition(t) { this.updateWorldMatrix(true, false); return t.setFromMatrixPosition(this.matrixWorld); } getWorldQuaternion(t) { this.updateWorldMatrix(true, false); this.matrixWorld.decompose(_p2, t, _s2); return t; } getWorldDirection(t) { this.updateWorldMatrix(true, false); const e = this.matrixWorld.elements; return t.set(e[8], e[9], e[10]).normalize(); } localToWorld(v) { this.updateWorldMatrix(true, false); return v.applyMatrix4(this.matrixWorld); }
  lookAt(x, y, z) { if (x.isVector3) _t2.copy(x); else _t2.set(x, y, z); const p = this.parent; this.updateWorldMatrix(true, false); _p2.setFromMatrixPosition(this.matrixWorld); if (this.isCamera || this.isLight) _m.lookAt(_p2, _t2, this.up); else _m.lookAt(_t2, _p2, this.up); this.quaternion.setFromRotationMatrix(_m); if (p) { const e = _m2.copy(p.matrixWorld).elements, a = 1 / Math.hypot(e[0], e[1], e[2]), b = 1 / Math.hypot(e[4], e[5], e[6]), c = 1 / Math.hypot(e[8], e[9], e[10]); e[0] *= a; e[1] *= a; e[2] *= a; e[4] *= b; e[5] *= b; e[6] *= b; e[8] *= c; e[9] *= c; e[10] *= c; this.quaternion.premultiply(_q.setFromRotationMatrix(_m2).invert()); } }
  clone(deep = true) { return new this.constructor().copy(this, deep); }
  copy(o, deep = true) { this.name = o.name; this.up.copy(o.up); this.position.copy(o.position); this.rotation.order = o.rotation.order; this.quaternion.copy(o.quaternion); this.scale.copy(o.scale); this.visible = o.visible; this.castShadow = o.castShadow; this.receiveShadow = o.receiveShadow; this.frustumCulled = o.frustumCulled; this.renderOrder = o.renderOrder; this.userData = { ...o.userData }; if (o.geometry) { this.geometry = o.geometry; this.material = o.material; } if (deep) for (const c of o.children) this.add(c.clone()); return this; }
  rotateX(a) { return this.rotateOnAxis(_ax, a); } rotateY(a) { return this.rotateOnAxis(_ay, a); } rotateZ(a) { return this.rotateOnAxis(_az, a); } rotateOnAxis(ax, a) { this.quaternion.multiply(_q.setFromAxisAngle(ax, a)); return this; }
}
const _p2 = new Vector3(), _t2 = new Vector3(), _s2 = new Vector3(), _m2 = new Matrix4(), _ax = new Vector3(1, 0, 0), _ay = new Vector3(0, 1, 0), _az = new Vector3(0, 0, 1);
export class Group extends Object3D { }
export class Scene extends Object3D { constructor() { super(); this.background = null; this.environment = null; this.environmentIntensity = 1; this.fog = null; } }
export class Mesh extends Object3D { constructor(g = new BufferGeometry(), m) { super(); this.isMesh = true; this.geometry = g; this.material = m; } }
export class Points extends Object3D { constructor(g, m) { super(); this.isPoints = true; this.geometry = g; this.material = m; } }
export class InstancedMesh extends Mesh {
  constructor(g, m, n) { super(g, m); this.isInstancedMesh = true; this.instanceMatrix = new InstancedBufferAttribute(new Float32Array(n * 16), 16); this.instanceColor = null; this.count = n; for (let i = 0; i < n; i++) this.setMatrixAt(i, _id); }
  setMatrixAt(i, m) { m.toArray(this.instanceMatrix.array, i * 16); } setColorAt(i, c) { if (!this.instanceColor) this.instanceColor = new InstancedBufferAttribute(new Float32Array(this.instanceMatrix.count * 3).fill(1), 3); c.toArray(this.instanceColor.array, i * 3); } dispose() { R0 && R0.forget(this); }
}
const _id = new Matrix4();
export class Fog { constructor(c, near = 1, far = 1000) { this.color = new Color(c); this.near = near; this.far = far; } }
class Camera extends Object3D { constructor() { super(); this.isCamera = true; this.matrixWorldInverse = new Matrix4(); this.projectionMatrix = new Matrix4(); } updateMatrixWorld(f) { super.updateMatrixWorld(f); this.matrixWorldInverse.copy(this.matrixWorld).invert(); } updateWorldMatrix(a, b) { super.updateWorldMatrix(a, b); this.matrixWorldInverse.copy(this.matrixWorld).invert(); } }
export class PerspectiveCamera extends Camera {
  constructor(fov = 50, aspect = 1, near = .1, far = 2000) { super(); this.fov = fov; this.aspect = aspect; this.near = near; this.far = far; this.view = null; this.updateProjectionMatrix(); }
  setViewOffset(W, H, x, y, w, h) { this.aspect = W / H; this.view ||= {}; Object.assign(this.view, { enabled: true, fullWidth: W, fullHeight: H, offsetX: x, offsetY: y, width: w, height: h }); this.updateProjectionMatrix(); } clearViewOffset() { if (this.view) this.view.enabled = false; this.updateProjectionMatrix(); }
  updateProjectionMatrix() { const n = this.near; let top = n * Math.tan(Math.PI / 180 * .5 * this.fov), h = 2 * top, w = this.aspect * h, left = -.5 * w; const v = this.view; if (v && v.enabled) { left += v.offsetX * w / v.fullWidth; top -= v.offsetY * h / v.fullHeight; w *= v.width / v.fullWidth; h *= v.height / v.fullHeight; } this.projectionMatrix.makePerspective(left, left + w, top, top - h, n, this.far); }
}
export class OrthographicCamera extends Camera { constructor(l = -1, r = 1, t = 1, b = -1, near = .1, far = 2000) { super(); this.isOrthographicCamera = true; Object.assign(this, { left: l, right: r, top: t, bottom: b, near, far }); this.updateProjectionMatrix(); } updateProjectionMatrix() { this.projectionMatrix.makeOrthographic(this.left, this.right, this.top, this.bottom, this.near, this.far); } }
class Light extends Object3D { constructor(c, k = 1) { super(); this.isLight = true; this.color = new Color(c); this.intensity = k; } }
export class HemisphereLight extends Light { constructor(s, g, k) { super(s, k); this.isHemi = true; this.position.set(0, 1, 0); this.updateMatrix(); this.groundColor = new Color(g); } }
export class DirectionalLight extends Light { constructor(c, k) { super(c, k); this.isDir = true; this.position.set(0, 1, 0); this.updateMatrix(); this.target = new Object3D(); this.shadow = { camera: new OrthographicCamera(-5, 5, 5, -5, .5, 500), mapSize: new Vector2(512, 512), bias: 0, normalBias: 0, radius: 1, intensity: 1, matrix: new Matrix4(), map: null }; } }
export class PointLight extends Light { constructor(c, k, distance = 0, decay = 2) { super(c, k); this.isPoint = true; this.distance = distance; this.decay = decay; } }
export class SpotLight extends Light { constructor(c, k, distance = 0, angle = Math.PI / 3, penumbra = 0, decay = 2) { super(c, k); this.isSpot = true; this.position.set(0, 1, 0); this.updateMatrix(); this.target = new Object3D(); this.distance = distance; this.angle = angle; this.penumbra = penumbra; this.decay = decay; } }

/* ================= materials and pictures ================= */
export const FrontSide = 0, BackSide = 1, DoubleSide = 2, NoBlending = 0, NormalBlending = 1, AdditiveBlending = 2, CustomBlending = 5, ZeroFactor = 200, OneFactor = 201, SrcColorFactor = 202, SrcAlphaFactor = 204, OneMinusSrcAlphaFactor = 205, LinearFilter = 1006, NearestFilter = 1003, HalfFloatType = 1016, SRGBColorSpace = 'srgb', PCFSoftShadowMap = 2, NoToneMapping = 0;
let mid = 0;
class Material {
  constructor(o) { this.id = mid++; this.side = FrontSide; this.transparent = false; this.opacity = 1; this.blending = NormalBlending; this.blendSrc = SrcAlphaFactor; this.blendDst = OneMinusSrcAlphaFactor; this.depthTest = this.depthWrite = true; this.polygonOffset = false; this.polygonOffsetFactor = this.polygonOffsetUnits = 0; this.alphaTest = 0; this.vertexColors = false; this.fog = true; this.kind = ''; this.userData = {}; this.base(); for (const k in o) { const v = o[k], c = this[k]; if (c && c.isColor) c.set(v); else this[k] = v; } }
  base() { } dispose() { }
}
export class MeshLambertMaterial extends Material { base() { this.type = 'L'; this.color = new Color(1, 1, 1); this.emissive = new Color(0, 0, 0); this.emissiveIntensity = 1; this.map = this.emissiveMap = null; } }
export class MeshStandardMaterial extends Material { base() { this.type = 'S'; this.color = new Color(1, 1, 1); this.emissive = new Color(0, 0, 0); this.emissiveIntensity = 1; this.roughness = 1; this.metalness = 0; this.map = this.emissiveMap = null; } }
export class MeshBasicMaterial extends Material { base() { this.type = 'B'; this.color = new Color(1, 1, 1); this.map = null; } }
export class ShaderMaterial extends Material { base() { this.type = 'X'; this.uniforms = {}; this.vertexShader = this.fragmentShader = ''; } }
export class Texture { constructor(img) { this.image = img; this.userData = {}; this.version = 0; this.colorSpace = ''; this.anisotropy = 1; } set needsUpdate(v) { if (v) this.version++; } dispose() { } }
export class CanvasTexture extends Texture { constructor(c) { super(c); this.needsUpdate = true; } }
export class WebGLRenderTarget { constructor(w, h, o = {}) { this.width = w; this.height = h; this.o = { depthBuffer: true, samples: 0, ...o }; this.texture = { isRT: true, rt: this, id: null }; this.viewport = [0, 0, w, h]; this.scissor = null; } dispose() { R0 && R0.drop(this); } }

/* ================= drawing ================= */
const SLOT = { position: 0, normal: 1, uv: 2, color: 3, aM: 4, instanceColor: 5, instanceMatrix: 6, aK: 10, aE: 10, aR: 10, faceIndex: 10, col: 11, k: 12, aP: 13, aV: 14, aC: 15 };
const HEAD = `#version 300 es\n#define varying out\n#define attribute in\nprecision highp float;precision highp int;uniform mat4 modelMatrix,modelViewMatrix,projectionMatrix,viewMatrix;uniform mat3 normalMatrix;uniform vec3 cameraPosition;in vec3 position,normal;in vec2 uv;`, HEADF = `#version 300 es\n#define varying in\n#define texture2D texture\n#define gl_FragColor pc_o\nprecision highp float;precision highp int;layout(location=0) out highp vec4 pc_o;uniform mat4 viewMatrix;uniform vec3 cameraPosition;\n`;
let R0 = null, shared = null; const fr = Math.fround; export const engine = app => { shared = app; };
const byOpaque = (a, b) => a.ro - b.ro || a.mi - b.mi || a.z - b.z || a.id - b.id, byClear = (a, b) => a.ro - b.ro || b.z - a.z || a.id - b.id;
export class WebGLRenderer {
  constructor({ canvas }) {
    R0 = this; this.app = shared; this.tach = shared.renderer; const gl = this.gl = this.tach.gl; this.canvas = this.domElement = canvas; this.pr = 1; this.rt = null; this.autoClear = true; this.shadowMap = { enabled: true, type: 2, needsUpdate: false }; this.info = { render: { calls: 0, triangles: 0 } }; this.tick = 0; this.progs = new Map(); this.objs = new Set(); this.S = {}; this.units = [];
    this.xt = gl.getExtension('EXT_texture_filter_anisotropic'); this.maxAniso = this.xt ? gl.getParameter(this.xt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 1; this.maxSamples = gl.getParameter(gl.MAX_SAMPLES); this.scratch = gl.createFramebuffer(); this.white = this.solid(255); this.camPos = new Vector3(); this.psm = new Matrix4(); this.planes = Array.from({ length: 6 }, () => [0, 0, 0, 0]); this.pool = []; this.reset();
  }
  /* put the graphics chip back to a known state, after somebody else has drawn */
  reset() { const gl = this.gl; this.S = { prog: null, vao: null, cull: null, face: null, blend: -1, bs: null, bd: null, dt: null, dw: null, po: null, pof: null, pou: null }; this.units.length = 0; gl.bindVertexArray(null); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.colorMask(true, true, true, true); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.POLYGON_OFFSET_FILL); gl.blendEquation(gl.FUNC_ADD); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); this.S.dt = true; this.S.dw = true; this.S.sc = this.S.po = false; }
  solid(v) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([v, v, v, 255])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); return t; }
  setPixelRatio(p) { this.pr = p; } getSize(t) { return t.set(this.w, this.h); }
  setSize(w, h) { this.w = w; this.h = h; const W = Math.floor(w * this.pr), H = Math.floor(h * this.pr); if (this.canvas.width !== W) this.canvas.width = W; if (this.canvas.height !== H) this.canvas.height = H; }

  /* ---------- programs ---------- */
  key(m, o, scene) { const inst = o.isInstancedMesh, show = !scene.fog; if (m.type === 'L') return m.map ? 'sign' : m.kind === 'puff' ? show ? 'puffS' : 'puff' : m.kind === 'land' ? 'land' : m.kind === 'prop' ? show ? 'propS' : inst ? 'propI' : 'prop' : inst ? 'chip' : 'dead'; if (m.type === 'S') return show ? 'carS' : 'car'; return m.map ? 'board' : m.kind === 'fire' ? 'fire' : m.side === DoubleSide ? 'pane' : 'plain'; }
  program(m, o, scene) {
    const k = m.type === 'X' ? 'X' + (o.isInstancedMesh ? 1 : 0) + (m.vertexColors ? 1 : 0) + m.vertexShader + m.fragmentShader : this.key(m, o, scene); let p = this.progs.get(k); if (p) return p; let vs, fs;
    if (m.type === 'X') { vs = HEAD + (o.isInstancedMesh ? 'in mat4 instanceMatrix;in vec3 instanceColor;' : '') + (m.vertexColors ? 'in vec3 color;' : '') + '\n' + m.vertexShader; fs = HEADF + (m.vertexColors ? '' : '') + m.fragmentShader; } else { vs = '#version 300 es\n' + SH[k][0]; fs = '#version 300 es\n' + SH[k][1]; } p = this.make(vs, fs); this.progs.set(k, p); return p;
  }
  make(vs, fs) {
    const gl = this.gl, id = this.tach.program(vs, fs, SLOT), p = { id, list: [], v: {}, tick: -1, mat: null, set: 0 }; const n = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS); let unit = 0;
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(id, i), loc = gl.getUniformLocation(id, a.name); if (!loc) continue; const name = a.name.replace(/\[0\]$/, ''), tex = a.type === gl.SAMPLER_2D; p.list.push(p.v[name] = { name, loc, type: a.type, size: a.size, unit: tex ? unit++ : -1, c: null, arr: a.size > 1 }); }
    this.use(p); for (const u of p.list) if (u.unit >= 0) gl.uniform1i(u.loc, u.unit); p.obj = p.list.filter(u => OBJ[u.name]); p.std = p.list.filter(u => !OBJ[u.name]); return p;
  }
  use(p) { if (this.S.prog !== p) { this.S.prog = p; this.gl.useProgram(p.id); } }
  put(u, v) {   // send one value, if it has changed
    const gl = this.gl, c = u.c;
    if (u.unit >= 0) return this.bind(u.unit, v);
    switch (u.type) {
      case gl.FLOAT: if (u.arr) return gl.uniform1fv(u.loc, v); if (c !== v) { u.c = v; gl.uniform1f(u.loc, v); } return;
      case gl.INT: case gl.BOOL: v = +v; if (c !== v) { u.c = v; gl.uniform1i(u.loc, v); } return;
      case gl.FLOAT_VEC2: if (!c) u.c = [v.x, v.y]; else if (c[0] === v.x && c[1] === v.y) return; else { c[0] = v.x; c[1] = v.y; } return gl.uniform2f(u.loc, v.x, v.y);
      case gl.FLOAT_VEC3: { const C = v.isColor, x = C ? v.r : v.x, y = C ? v.g : v.y, z = C ? v.b : v.z; if (!c) u.c = [x, y, z]; else if (c[0] === x && c[1] === y && c[2] === z) return; else { c[0] = x; c[1] = y; c[2] = z; } return gl.uniform3f(u.loc, x, y, z); }
      case gl.FLOAT_VEC4: if (!c) u.c = [v.x, v.y, v.z, v.w]; else if (c[0] === v.x && c[1] === v.y && c[2] === v.z && c[3] === v.w) return; else { c[0] = v.x; c[1] = v.y; c[2] = v.z; c[3] = v.w; } return gl.uniform4f(u.loc, v.x, v.y, v.z, v.w);
      case gl.FLOAT_MAT3: case gl.FLOAT_MAT4: { const e = v.elements || v, n = e.length; if (!u.arr) { if (!c) u.c = new Float32Array(e); else { let i = 0; while (i < n && c[i] === fr(e[i])) i++; if (i === n) return; c.set(e); } } return u.type === gl.FLOAT_MAT3 ? gl.uniformMatrix3fv(u.loc, false, e) : gl.uniformMatrix4fv(u.loc, false, e); }
    }
  }
  bind(unit, t) { if (t && t.isRT && !t.rt.gl) { this.target(t.rt); this.open(); } const gl = this.gl, id = !t ? this.white : t.isRT ? this.target(t.rt).tex : t.image !== undefined ? this.picture(t) : t; if (this.units[unit] === id) return; this.units[unit] = id; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, id); }
  picture(t) {
    if (t.id && t.seen === t.version) return t.id; const gl = this.gl, c = t.image, n = Math.floor(Math.log2(Math.max(c.width, c.height))) + 1; if (t.id) gl.deleteTexture(t.id); t.id = gl.createTexture(); t.seen = t.version; gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t.id); this.units[15] = null; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texStorage2D(gl.TEXTURE_2D, n, t.colorSpace === 'srgb' ? gl.SRGB8_ALPHA8 : gl.RGBA8, c.width, c.height); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (this.xt && t.anisotropy > 1) gl.texParameterf(gl.TEXTURE_2D, this.xt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(t.anisotropy, this.maxAniso)); gl.generateMipmap(gl.TEXTURE_2D); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); return t.id;
  }

  /* ---------- pictures to draw into ---------- */
  target(rt) {
    if (rt.gl) return rt.gl; const gl = this.gl, { width: w, height: h, o } = rt, g = rt.gl = {}, half = o.type === HalfFloatType; g.tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, g.tex); this.units[15] = null; const f = o.magFilter === NearestFilter ? gl.NEAREST : gl.LINEAR; gl.texStorage2D(gl.TEXTURE_2D, 1, half ? gl.RGBA16F : gl.RGBA8, w, h); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_MIN_FILTER, f]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    g.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, g.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, g.tex, 0); const depth = s => { g.depth = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, g.depth); s ? gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT24, w, h) : gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, g.depth); };
    if (o.samples) { g.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, g.ms); g.col = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, g.col); g.n = Math.min(o.samples, this.maxSamples); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, g.n, half ? gl.RGBA16F : gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, g.col); if (o.depthBuffer) depth(g.n); } else if (o.depthBuffer) depth(0); return g;
  }
  drop(rt) { const g = rt.gl, gl = this.gl; if (!g) return; gl.deleteTexture(g.tex); gl.deleteFramebuffer(g.fb); g.ms && gl.deleteFramebuffer(g.ms); g.col && gl.deleteRenderbuffer(g.col); g.depth && gl.deleteRenderbuffer(g.depth); rt.gl = null; this.units.length = 0; if (this.rt === rt) this.rt = null; }
  setRenderTarget(rt) { this.rt = rt; } getRenderTarget() { return this.rt; }
  open() { const gl = this.gl, rt = this.rt; if (rt) { const g = this.target(rt); gl.bindFramebuffer(gl.FRAMEBUFFER, g.ms || g.fb); const v = rt.viewport; gl.viewport(v[0], v[1], v[2], v[3]); if (rt.scissor) { if (!this.S.sc) { gl.enable(gl.SCISSOR_TEST); this.S.sc = true; } gl.scissor(v[0], v[1], v[2], v[3]); } else this.unclip(); } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height); this.unclip(); } }
  unclip() { if (this.S.sc) { this.gl.disable(this.gl.SCISSOR_TEST); this.S.sc = false; } }
  close() { const rt = this.rt, g = rt && rt.gl; if (!g || !g.ms) return; const gl = this.gl; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, g.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, g.fb); gl.blitFramebuffer(0, 0, rt.width, rt.height, 0, 0, rt.width, rt.height, gl.COLOR_BUFFER_BIT, gl.NEAREST); }
  wipe(c) { const gl = this.gl; if (!this.S.dw) { gl.depthMask(true); this.S.dw = true; } gl.clearColor(c ? c.r : 0, c ? c.g : 0, c ? c.b : 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); }

  /* ---------- shapes on the chip ---------- */
  buffer(a, t) { const gl = this.gl; if (!a.buf) { a.buf = gl.createBuffer(); a.sent = a.version; gl.bindBuffer(t, a.buf); gl.bufferData(t, a.array, a.dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); a.bytes = a.array.byteLength; } else if (a.sent !== a.version) { a.sent = a.version; a.dyn = true; gl.bindBuffer(t, a.buf); if (a.bytes === a.array.byteLength) gl.bufferSubData(t, 0, a.array); else { gl.bufferData(t, a.array, gl.DYNAMIC_DRAW); a.bytes = a.array.byteLength; } } }
  shape(o) {   // bring a shape's data up to date and make it current
    const gl = this.gl, g = o.geometry, h = o.isInstancedMesh ? o : g; if (h.fresh !== this.tick) { h.fresh = this.tick; for (const k in g.attributes) { const a = g.attributes[k]; if (!a.buf || a.sent !== a.version) this.buffer(a, gl.ARRAY_BUFFER); } if (g.index && (!g.index.buf || g.index.sent !== g.index.version)) { gl.bindVertexArray(null); this.S.vao = null; this.buffer(g.index, gl.ELEMENT_ARRAY_BUFFER); } if (o.isInstancedMesh) { this.buffer(o.instanceMatrix, gl.ARRAY_BUFFER); if (o.instanceColor) this.buffer(o.instanceColor, gl.ARRAY_BUFFER); } }
    if (!h.vao || h.vg !== g || h.vc !== o.instanceColor) { if (h.vao) gl.deleteVertexArray(h.vao); h.vao = gl.createVertexArray(); h.vg = g; h.vc = o.instanceColor; gl.bindVertexArray(h.vao); this.S.vao = h.vao; this.objs.add(h); const at = (k, a) => { gl.bindBuffer(gl.ARRAY_BUFFER, a.buf); gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, a.itemSize, gl.FLOAT, false, 0, 0); if (a.perInstance) gl.vertexAttribDivisor(k, 1); }; for (const k in g.attributes) if (k in SLOT) at(SLOT[k], g.attributes[k]); if (o.isInstancedMesh) { gl.bindBuffer(gl.ARRAY_BUFFER, o.instanceMatrix.buf); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(6 + i); gl.vertexAttribPointer(6 + i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(6 + i, 1); } if (o.instanceColor) at(5, o.instanceColor); } if (g.index) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.index.buf); }
    else if (this.S.vao !== h.vao) { this.S.vao = h.vao; gl.bindVertexArray(h.vao); }
  }
  forget(h) { const gl = this.gl; if (h.vao) { gl.deleteVertexArray(h.vao); h.vao = null; this.S.vao = null; } const A = h.isInstancedMesh ? [h.instanceMatrix, h.instanceColor] : [...Object.values(h.attributes), h.index]; for (const a of A) if (a && a.buf) { gl.deleteBuffer(a.buf); a.buf = null; } this.objs.delete(h); gl.bindVertexArray(null); this.S.vao = null; }
  issue(o) { const gl = this.gl, g = o.geometry, ix = g.index, n = ix ? ix.count : g.attributes.position.count, r = g.drawRange, a = Math.max(0, r.start), b = Math.min(n, r.start + r.count), c = b - a, mode = o.isPoints ? gl.POINTS : gl.TRIANGLES, k = o.isInstancedMesh ? o.count : g.isInstanced ? g.instanceCount : 1; if (!(c > 0) || !(k > 0)) return; const I = this.info.render; I.calls++; if (!o.isPoints) I.triangles += c / 3 * k; if (ix) { const t = ix.array instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, s = a * ix.array.BYTES_PER_ELEMENT; k === 1 && !o.isInstancedMesh && !g.isInstanced ? gl.drawElements(mode, c, t, s) : gl.drawElementsInstanced(mode, c, t, s, k); } else o.isInstancedMesh || g.isInstanced ? gl.drawArraysInstanced(mode, a, c, k) : gl.drawArrays(mode, a, c); }

  /* ---------- how a material is laid down ---------- */
  state(m, side, flip) {
    const gl = this.gl, S = this.S, cull = side !== DoubleSide; if (S.cull !== cull) { S.cull = cull; cull ? gl.enable(gl.CULL_FACE) : gl.disable(gl.CULL_FACE); if (cull) gl.cullFace(gl.BACK); } const f = (side === BackSide) !== flip; if (S.face !== f) { S.face = f; gl.frontFace(f ? gl.CW : gl.CCW); }
    const b = m.blending === NormalBlending && !m.transparent ? NoBlending : m.blending; if (S.blend !== b || b === CustomBlending && (S.bs !== m.blendSrc || S.bd !== m.blendDst)) { if (b === NoBlending) gl.disable(gl.BLEND); else { gl.enable(gl.BLEND); if (b === NormalBlending) gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); else if (b === AdditiveBlending) gl.blendFunc(gl.SRC_ALPHA, gl.ONE); else { const F = { 200: gl.ZERO, 201: gl.ONE, 202: gl.SRC_COLOR, 204: gl.SRC_ALPHA, 205: gl.ONE_MINUS_SRC_ALPHA }; gl.blendFunc(F[m.blendSrc], F[m.blendDst]); S.bs = m.blendSrc; S.bd = m.blendDst; } } S.blend = b; }
    if (S.dt !== m.depthTest) { S.dt = m.depthTest; m.depthTest ? gl.enable(gl.DEPTH_TEST) : gl.disable(gl.DEPTH_TEST); } if (S.dw !== m.depthWrite) { S.dw = m.depthWrite; gl.depthMask(m.depthWrite); } const p = !!m.polygonOffset; if (S.po !== p) { S.po = p; p ? gl.enable(gl.POLYGON_OFFSET_FILL) : gl.disable(gl.POLYGON_OFFSET_FILL); } if (p && (S.pof !== m.polygonOffsetFactor || S.pou !== m.polygonOffsetUnits)) { S.pof = m.polygonOffsetFactor; S.pou = m.polygonOffsetUnits; gl.polygonOffset(S.pof, S.pou); }
  }
  seen(o) { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere, c = _v.copy(s.center).applyMatrix4(o.matrixWorld), r = -s.radius * o.matrixWorld.getMaxScaleOnAxis(); for (const p of this.planes) if (p[0] * c.x + p[1] * c.y + p[2] * c.z + p[3] < r) return false; return true; }
  frustum(m) { const e = m.elements, P = this.planes, q = (i, a, b, c, d) => { const l = 1 / Math.sqrt(a * a + b * b + c * c), p = P[i]; p[0] = a * l; p[1] = b * l; p[2] = c * l; p[3] = d * l; }; q(0, e[3] - e[0], e[7] - e[4], e[11] - e[8], e[15] - e[12]); q(1, e[3] + e[0], e[7] + e[4], e[11] + e[8], e[15] + e[12]); q(2, e[3] + e[1], e[7] + e[5], e[11] + e[9], e[15] + e[13]); q(3, e[3] - e[1], e[7] - e[5], e[11] - e[9], e[15] - e[13]); q(4, e[3] - e[2], e[7] - e[6], e[11] - e[10], e[15] - e[14]); q(5, e[3] + e[2], e[7] + e[6], e[11] + e[10], e[15] + e[14]); }

  /* ---------- one picture ---------- */
  gather(o) {
    if (!o.visible) return; const L = this.L; if (o.isLight) { L.push(o); if (o.castShadow) this.caster = o; } else if ((o.isMesh || o.isPoints) && (!o.frustumCulled || this.seen(o))) { const g = o.geometry, m = o.material; if (!g.boundingSphere) g.computeBoundingSphere(); const z = _v4.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld).applyMatrix4(this.psm).z, e = this.pool[this.used] ||= {}; this.used++; e.o = o; e.m = m; e.mi = m.id; e.ro = o.renderOrder; e.z = z; e.id = o.id; (m.transparent ? this.C : this.O).push(e); } const c = o.children; for (let i = 0, n = c.length; i < n; i++) this.gather(c[i]);
  }
  render(scene, camera) {
    const gl = this.gl; this.tick++; this.info.render.calls = this.info.render.triangles = 0; scene.updateMatrixWorld(); if (camera.parent === null) camera.updateMatrixWorld(); this.psm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); this.frustum(this.psm); this.L = []; this.O = []; this.C = []; this.used = 0; this.caster = null; this.gather(scene); this.O.sort(byOpaque); this.C.sort(byClear);
    if (this.caster && this.shadowMap.enabled) this.shadows(scene); this.open(); if (this.autoClear) this.wipe(scene.background); else if (scene.background) this.wipe(scene.background);
    if (this.L.length) this.lights(camera); this.camPos.setFromMatrixPosition(camera.matrixWorld); this.scene = scene; this.cam = camera; for (const e of this.O) this.draw(e.o, e.m); for (const e of this.C) this.draw(e.o, e.m); this.close(); if (this.S.po) { gl.disable(gl.POLYGON_OFFSET_FILL); this.S.po = false; }
  }
  draw(o, m, p = this.program(m, o, this.scene)) {
    const cam = this.cam, S = this.scene; o.mv.multiplyMatrices(cam.matrixWorldInverse, o.matrixWorld); this.state(m, m.side, o.isMesh && o.matrixWorld.determinant() < 0); this.use(p); const fresh = p.tick !== this.tick; if (fresh || p.mat !== m) { p.tick = this.tick; p.mat = m; const M = m.type === 'X' ? m.uniforms : m.extra; for (const u of p.std) { const c = M && M[u.name]; if (c !== undefined) this.put(u, c.value); else { const f = STD[u.name]; if (f) { const v = f(this, m, S, cam); if (v !== undefined) this.put(u, v); } } } }
    if (p.v.normalMatrix) o.nm.getNormalMatrix(o.mv); for (const u of p.obj) this.put(u, u.name === 'modelViewMatrix' ? o.mv : u.name === 'normalMatrix' ? o.nm : u.name === 'receiveShadow' ? o.receiveShadow : o.matrixWorld); this.shape(o); this.issue(o);
  }
  lights(cam) {
    const V = cam.matrixWorldInverse, A = this.lit = {}; let np = 0; for (const l of this.L) { const k = l.intensity, c = l.color;
      if (l.isDir) { const d = new Vector3().setFromMatrixPosition(l.matrixWorld).sub(_v.setFromMatrixPosition(l.target.matrixWorld)).transformDirection(V), s = l.shadow; A['directionalLights[0].direction'] = d; A['directionalLights[0].color'] = c.clone().multiplyScalar(k); if (l.castShadow) { A['directionalLightShadows[0].shadowIntensity'] = s.intensity; A['directionalLightShadows[0].shadowBias'] = s.bias; A['directionalLightShadows[0].shadowNormalBias'] = s.normalBias; A['directionalLightShadows[0].shadowRadius'] = s.radius; A['directionalLightShadows[0].shadowMapSize'] = s.mapSize; A.directionalShadowMatrix = s.matrix; A.directionalShadowMap = s.map && s.map.texture; } else { A['directionalLightShadows[0].shadowIntensity'] = 0; A['directionalLightShadows[0].shadowMapSize'] = s.mapSize; A.directionalShadowMatrix = s.matrix; A.directionalShadowMap = null; } }
      else if (l.isHemi) { A['hemisphereLights[0].direction'] = new Vector3().setFromMatrixPosition(l.matrixWorld).transformDirection(V); A['hemisphereLights[0].skyColor'] = c.clone().multiplyScalar(k); A['hemisphereLights[0].groundColor'] = l.groundColor.clone().multiplyScalar(k); }
      else if (l.isPoint) { const q = `pointLights[${np++}].`; A[q + 'position'] = new Vector3().setFromMatrixPosition(l.matrixWorld).applyMatrix4(V); A[q + 'color'] = c.clone().multiplyScalar(k); A[q + 'distance'] = l.distance; A[q + 'decay'] = l.decay; }
      else if (l.isSpot) { const q = 'spotLights[0].', p = new Vector3().setFromMatrixPosition(l.matrixWorld); A[q + 'direction'] = p.clone().sub(_v.setFromMatrixPosition(l.target.matrixWorld)).transformDirection(V); A[q + 'position'] = p.applyMatrix4(V); A[q + 'color'] = c.clone().multiplyScalar(k); A[q + 'distance'] = l.distance; A[q + 'decay'] = l.decay; A[q + 'coneCos'] = Math.cos(l.angle); A[q + 'penumbraCos'] = Math.cos(l.angle * (1 - l.penumbra)); } }
  }
  shadows(scene) {
    const gl = this.gl, l = this.caster, s = l.shadow, c = s.camera, w = s.mapSize.x; if (!s.map) { s.map = new WebGLRenderTarget(w, s.mapSize.y, { magFilter: NearestFilter }); c.updateProjectionMatrix(); } const g = this.target(s.map); c.position.setFromMatrixPosition(l.matrixWorld); c.lookAt(_t3.setFromMatrixPosition(l.target.matrixWorld)); c.updateMatrixWorld(); const pv = this.spv ||= new Matrix4(); pv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); const keep = this.planes.map(p => p.slice()); this.frustum(pv); s.matrix.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    gl.bindFramebuffer(gl.FRAMEBUFFER, g.fb); gl.viewport(0, 0, w, s.mapSize.y); this.unclip(); if (!this.S.dw) { gl.depthMask(true); this.S.dw = true; } if (!this.S.dt) { gl.enable(gl.DEPTH_TEST); this.S.dt = true; } gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    const D = this.dm ||= new MeshBasicMaterial(), P = this.dp ||= { a: this.make('#version 300 es\n' + SH.depth[0], '#version 300 es\n' + SH.depth[1]), i: this.make('#version 300 es\n' + SH.depthI[0], '#version 300 es\n' + SH.depthI[1]), m: this.make('#version 300 es\n' + SH.depthM[0], '#version 300 es\n' + SH.depthM[1]) }; this.tick += .5;
    const go = o => { if (!o.visible) return; if (o.isMesh && o.castShadow && (!o.frustumCulled || this.seen(o))) { const m = o.material, cut = m.map && m.alphaTest > 0, p = cut ? P.m : o.isInstancedMesh ? P.i : P.a; o.mv.multiplyMatrices(c.matrixWorldInverse, o.matrixWorld); this.state(D, m.side === FrontSide ? BackSide : m.side === BackSide ? FrontSide : DoubleSide, o.matrixWorld.determinant() < 0); this.use(p); if (p.tick !== this.tick) { p.tick = this.tick; p.mat = null; this.put(p.v.projectionMatrix, c.projectionMatrix); } if (cut && p.mat !== m) { p.mat = m; this.put(p.v.map, m.map); this.put(p.v.mapTransform, EYE3); this.put(p.v.alphaTest, m.alphaTest); } this.put(p.v.modelViewMatrix, o.mv); this.shape(o); this.issue(o); } const k = o.children; for (let i = 0, n = k.length; i < n; i++) go(k[i]); }; go(scene); this.planes = keep;
  }
}
const _t3 = new Vector3(), EYE3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], OBJ = { modelMatrix: 1, modelViewMatrix: 1, normalMatrix: 1, receiveShadow: 1 }, BLACK = new Color(0, 0, 0), _c1 = new Color();
const STD = {
  projectionMatrix: (r, m, s, c) => c.projectionMatrix, viewMatrix: (r, m, s, c) => c.matrixWorldInverse, cameraPosition: r => r.camPos, isOrthographic: (r, m, s, c) => !!c.isOrthographicCamera, fogColor: (r, m, s) => s.fog && s.fog.color, fogNear: (r, m, s) => s.fog && s.fog.near, fogFar: (r, m, s) => s.fog && s.fog.far,
  diffuse: (r, m) => m.color, opacity: (r, m) => m.opacity, emissive: (r, m) => _c1.copy(m.emissive).multiplyScalar(m.emissiveIntensity), map: (r, m) => m.map, emissiveMap: (r, m) => m.emissiveMap, mapTransform: () => EYE3, emissiveMapTransform: () => EYE3, alphaTest: (r, m) => m.alphaTest, roughness: (r, m) => m.roughness, metalness: (r, m) => m.metalness, envMap: (r, m, s) => s.environment, envMapIntensity: (r, m, s) => s.environmentIntensity, envMapRotation: () => EYE3, ambientLightColor: () => BLACK
};
for (const k of ['directionalLights[0].direction', 'directionalLights[0].color', 'directionalLightShadows[0].shadowIntensity', 'directionalLightShadows[0].shadowBias', 'directionalLightShadows[0].shadowNormalBias', 'directionalLightShadows[0].shadowRadius', 'directionalLightShadows[0].shadowMapSize', 'directionalShadowMatrix', 'directionalShadowMap', 'hemisphereLights[0].direction', 'hemisphereLights[0].skyColor', 'hemisphereLights[0].groundColor', ...[0, 1, 2].flatMap(i => ['position', 'color', 'distance', 'decay'].map(q => `pointLights[${i}].${q}`)), ...['position', 'direction', 'color', 'distance', 'decay', 'coneCos', 'penumbraCos'].map(q => 'spotLights[0].' + q)]) STD[k] = r => r.lit[k];

/* ================= reflections: a scene caught on a cube, then blurred step by step for rougher and rougher surfaces ================= */
const EXTRA = [.125, .215, .35, .446, .526, .582], PHI = (1 + Math.sqrt(5)) / 2, INV = 1 / PHI, AXES = [[-PHI, INV, 0], [PHI, INV, 0], [-INV, 0, PHI], [INV, 0, PHI], [0, PHI, -INV], [0, PHI, INV], [-1, 1, -1], [1, 1, -1], [-1, 1, 1], [1, 1, 1]].map(a => new Vector3(...a));
let PL = null;
export class PMREMGenerator {
  constructor(r) { this.r = r; this.flat = new OrthographicCamera(); this.ping = null; }
  fromScene(scene, sigma = 0, near = .1, far = 100) {
    const r = this.r, old = r.rt, ac = r.autoClear, N = 256, W = 768, H = 1024, mk = () => { const t = new WebGLRenderTarget(W, H, { type: HalfFloatType, depthBuffer: false }); t.scissor = true; return t; }; this.ping ||= mk(); PL ||= planes(8); const out = mk(); out.o.depthBuffer = true; const cam = new PerspectiveCamera(90, 1, near, far), up = [1, -1, 1, 1, 1, 1], fw = [1, 1, 1, -1, -1, -1], bg = scene.background; r.autoClear = false; scene.background = null; if (!r.boxM) { r.boxM = new MeshBasicMaterial({ side: DoubleSide, depthWrite: false, depthTest: false }); r.boxS = new Scene(); r.boxS.add(new Mesh(new SphereGeometry(1, 8, 6), r.boxM)); r.boxS.children[0].frustumCulled = false; } r.boxM.color.copy(bg || BLACK);
    for (let i = 0; i < 6; i++) { const c = i % 3; if (c === 0) { cam.up.set(0, up[i], 0); cam.lookAt(fw[i], 0, 0); } else if (c === 1) { cam.up.set(0, 0, up[i]); cam.lookAt(0, fw[i], 0); } else { cam.up.set(0, up[i], 0); cam.lookAt(0, 0, fw[i]); } out.viewport = [c * N, i > 2 ? N : 0, N, N]; r.setRenderTarget(out); const n = cam.near; cam.near = .1; cam.updateProjectionMatrix(); r.render(r.boxS, cam); cam.near = n; cam.updateProjectionMatrix(); r.render(scene, cam); }
    scene.background = bg; if (sigma > 0) this.blur(out, 0, 0, sigma); for (let i = 1; i < PL.lods.length; i++) this.blur(out, i - 1, i, Math.sqrt(PL.sig[i] ** 2 - PL.sig[i - 1] ** 2), AXES[(PL.lods.length - i - 1) % 10]); r.autoClear = ac; r.rt = old; out.viewport = [0, 0, W, H]; return out;
  }
  blur(t, a, b, s, axis) { this.half(t, this.ping, a, b, s, true, axis); this.half(this.ping, t, b, b, s, false, axis); }
  half(from, to, a, b, sigma, lat, axis) {
    const r = this.r, M = this.m ||= Object.assign(new ShaderMaterial({ depthTest: false, depthWrite: false, blending: NoBlending }), { uniforms: { envMap: { value: null }, samples: { value: 1 }, weights: { value: new Float32Array(20) }, latitudinal: { value: false }, dTheta: { value: 0 }, mipInt: { value: 0 }, poleAxis: { value: new Vector3(0, 1, 0) } } }), U = M.uniforms, px = PL.size[a] - 1, rp = Math.PI / (2 * px), sp = sigma / rp, n = 1 + Math.floor(3 * sp), w = U.weights.value; let sum = 0; for (let i = 0; i < 20; i++) { const x = i / sp, q = Math.exp(-x * x / 2); w[i] = q; sum += i === 0 ? q : i < n ? 2 * q : 0; } for (let i = 0; i < 20; i++) w[i] = w[i] / sum;
    U.envMap.value = from.texture; U.samples.value = n; U.latitudinal.value = lat; if (axis) U.poleAxis.value = axis; U.dTheta.value = rp; U.mipInt.value = 8 - a; const o = PL.size[b]; to.viewport = [3 * o * (b > 4 ? b - 4 : 0), 4 * (256 - o), 3 * o, 2 * o]; r.setRenderTarget(to); const p = r.blurP ||= r.make('#version 300 es\n' + SH.blur[0], '#version 300 es\n' + SH.blur[1]); r.tick++; r.open(); r.scene = S0; r.cam = this.flat; const q = this.q ||= new Mesh(PL.lods[0], M); q.geometry = PL.lods[b]; q.frustumCulled = false; r.draw(q, M, p);
  }
  dispose() { if (this.ping) this.ping.dispose(); this.ping = null; }
}
const S0 = new Scene();
function planes(max) { const lods = [], size = [], sig = []; let lod = max; for (let i = 0; i < max - 4 + 1 + EXTRA.length; i++) { const s = 2 ** lod; size.push(s); sig.push(i > max - 4 ? EXTRA[i - max + 3] : i === 0 ? 0 : 1 / s); const t = 1 / (s - 2), a = -t, b = 1 + t, U = [a, a, b, a, b, b, a, a, b, b, a, b], p = [], u = [], f = []; for (let k = 0; k < 6; k++) { const x = k % 3 * 2 / 3 - 1, y = k > 2 ? 0 : -1; p.push(x, y, 0, x + 2 / 3, y, 0, x + 2 / 3, y + 1, 0, x, y, 0, x + 2 / 3, y + 1, 0, x, y + 1, 0); u.push(...U); f.push(k, k, k, k, k, k); } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(u, 2)); g.setAttribute('faceIndex', new Float32BufferAttribute(f, 1)); lods.push(g); if (lod > 4) lod--; } return { lods, size, sig }; }
