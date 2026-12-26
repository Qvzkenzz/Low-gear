// Ultra only: how a real car drives. Tyres that slip, weight that shifts, springs that move, a torque curve and a gearbox.
// The other graphics modes never load this file, so they drive exactly as before.
import { curve, roadY } from './world.js';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, G = 9.81, L = 2.6, A = 1.22, B = 1.38, H = .5, IZ = 1.72;
const K = [0, 538, 318, 219, 163, 127, 97], TOP = 7000;   // engine revs for each metre a second, gear by gear
const n1 = x => { const i = Math.floor(x), f = x - i, h = q => { const s = Math.sin(q * 127.1) * 43758.5453; return s - Math.floor(s); }, u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u - .5; };
/* the road surface under one tyre: long waves, coarse asphalt, and the odd joint */
export const bump = (s, d) => n1(s * .41 + d * 3.1) * .016 + n1(s * 1.7 + d * 7.3) * .007 + n1(s * 5.9 + d * 1.7) * .0028 + (((s % 23) + 23) % 23 < .18 ? .006 : 0);
/* tyre curve: grip rises with slip angle, peaks near nine degrees, then lets go */
const tyre = (a, fz, mu) => -mu * fz * Math.sin(1.42 * Math.atan(17 * a));
export class Real {
  constructor() { this.reset(); }
  reset() { this.r = 0; this.dl = 0; this.gear = 1; this.rpm = 900; this.shift = 0; this.ax = this.ay = this.axS = this.ayS = 0; this.roll = this.rollV = this.pitch = this.pitchV = this.heave = this.heaveV = 0; this.hub = [0, 0, 0, 0]; this.spinR = 0; this.abs = 0; this.af = this.ar = 0; this.thr = 1; this.yaw = 0; this.thud = 0; this.t = 0; this.up = 0; this.shake = 0; }
  /* one slice of time. o: what the driver wants and what the car and the road can give */
  drive(P, dt, o) {
    const n = Math.max(2, Math.ceil(dt * 240)), h = dt / n; if (Math.abs(P.yaw - this.yaw) > 1e-6) this.r = 0; let vl = P.kd, slip = 0; const surf = (1 - .30 * o.snow) * (1 - .20 * Math.min(1, o.wet)), mu = 1.42 * Math.pow(o.grip, .8) * surf, aim = o.want * .74; this.mu = mu; this.t += dt;
    // gearbox: change up near the red line, down when the revs fall; a change takes a moment with no drive
    const v0 = P.v; if (this.shift > 0) this.shift -= dt; else { const q = v0 * K[this.gear]; if (q > TOP * .955 && this.gear < 6) { this.gear++; this.shift = .17 - .012 * o.evo; this.up = 1; } else if (this.gear > 1 && v0 * K[this.gear - 1] < TOP * (o.brake ? .84 : .60)) { this.gear--; this.shift = .13; this.up = -1; } }
    this.thr += ((o.brake ? 0 : 1) - this.thr) * (1 - Math.exp(-dt * 14)); const want = Math.max(900, v0 * K[this.gear] * (1 + this.spinR * .5)); this.rpm += (Math.min(TOP + 150, want) + (this.shift > 0 && this.up < 0 ? 700 : 0) - this.rpm) * (1 - Math.exp(-dt * 22));
    const tq = 1 - ((this.rpm - 4800) / 5400) ** 2, drive = this.shift > 0 ? 0 : o.eng * (.60 + .56 * Math.max(.25, tq)) * this.thr; let ax = 0;
    for (let i = 0; i < n; i++) {
      const v = Math.max(P.v, .1), vv = Math.max(v, 5.5), df = v * v * (.0009 + .00022 * o.evo), zf = Math.max(1.2, G * B / L - this.axS * H / L + df), zr = Math.max(1.2, G * A / L + this.axS * H / L + df), k = o.kappa;
      // along the road: drive, brakes with anti-lock, air, tyres and the slope
      let fx = 0; const lim = mu * (o.evo > 3 ? zf + zr : zr) * .97; if (o.ground) { if (o.brake) { const top = mu * (zf + zr) * .74; let b = o.stop; if (b > top) { this.abs += h * 13; b = top * (.94 + .06 * Math.sin(this.abs * 6.283)); this.lock = 1; } else this.lock = 0; fx = -Math.min(b, v / h); } else { this.lock = 0; const over = drive / lim; this.spinR += ((over > 1 ? Math.min(.5, (over - 1) * .8) : 0) - this.spinR) * (1 - Math.exp(-h * 16)); fx = Math.min(drive, lim * .96) - (this.thr < .3 ? .7 * this.rpm / TOP : 0); } }
      ax = fx + G * 1. * o.slope - v * v * o.drag - (o.ground ? .10 : 0); this.axS += (fx - this.axS) * (1 - Math.exp(-h * 12));
      if (o.ground) {
        // the driver turns the wheel to point the car where you ask, and feeds in opposite lock when the back steps out
        const rm = mu * G * .95 / vv, rw = cl((aim - P.yaw - vl / vv * .9) * 6.2, -rm, rm), dm = cl(3.4 / vv, .055, .52), d = cl((L * (rw + k * v) / vv) * (1 + v * v * .0011) + (rw - this.r) * .20 - (o.flat || 0) * .02, -dm, dm); this.dl += cl(d - this.dl, -3.2 * h, 3.2 * h);
        const ra = this.r + k * v, af = Math.atan2(vl + A * ra, vv) - this.dl, ar = Math.atan2(vl - B * ra, vv), uf = o.brake ? cl(-fx * .62 / (mu * zf), 0, .8) : 0, ur = cl(Math.abs(o.brake ? fx * .38 : fx) / (mu * zr), 0, .8), Ff = tyre(af, zf, mu * o.front) * Math.sqrt(1 - uf * uf), Fr = tyre(ar, zr, mu * o.rear) * Math.sqrt(1 - ur * ur);
        this.r += (A * Ff * Math.cos(this.dl) - B * Fr) / IZ * h; vl += (Ff * Math.cos(this.dl) + Fr - v * ra) * h; if (Math.abs(ar) > .12) this.r *= Math.exp(-h * (3 + 22 * (Math.abs(ar) - .12))); this.r = cl(this.r, -2.4, 2.4); if (v < 6) { const q = 1 - Math.exp(-h * (6 - v) * 3); vl -= vl * q; this.r += (rw - this.r) * q; } this.ay = Ff + Fr; this.af = af; this.ar = ar; slip = Math.max(slip, Math.max(Math.abs(af) - .075, Math.abs(ar) - .06, 0) * v * .62);
      } else { this.r *= Math.exp(-h * .5); this.ay = 0; }
      vl = cl(vl, -9, 9); P.yaw = cl(P.yaw + this.r * h, -.75, .75); P.v = Math.max(0, P.v + ax * h); P.d += (Math.sin(P.yaw) * v + vl * Math.cos(P.yaw)) * h;
    }
    P.kd = vl; this.yaw = P.yaw; this.ax = ax; this.skid = slip + (this.lock ? 2.2 : 0) + this.spinR * 9; return slip + (this.lock && o.snow < .5 ? 1.2 : 0) + this.spinR * 8;
  }
  /* springs and dampers: the body moves on its four wheels */
  ride(P, dt, o) {
    const n = Math.max(1, Math.ceil(dt * 200)), h = dt / Math.max(1, n); if (!(dt > 0)) return; this.ayS += (this.ay - this.ayS) * (1 - Math.exp(-dt * 18)); const fly = o.fly, X = .78, on = o.ground && !fly && !o.sim, s = P.s, amp = on ? cl(P.v / 9, 0, 1.3) : 0, w = [[-X, -A], [X, -A], [-X, B], [X, B]].map(([x, z]) => bump(s - z, P.d + x) * amp), hv = this.heaveV;
    for (let i = 0; i < 4; i++) this.hub[i] += (w[i] - this.hub[i]) * (1 - Math.exp(-dt * 60)); const crest = fly ? 0 : cl(P.v * P.v * o.crest, -9, 7), rT = (fly ? -.0095 : .0056 / (1 + .16 * (P.evo || 0))) * this.ayS + (w[1] + w[3] - w[0] - w[2]) / 2 / (2 * X), pT = (o.brake ? 1 : .8) * this.axS * .0044 / (1 + .12 * (P.evo || 0)) + (w[0] + w[1] - w[2] - w[3]) / 2 / L * 1.6, hT = (w[0] + w[1] + w[2] + w[3]) / 4 + crest * .0042;
    for (let i = 0; i < n; i++) { this.rollV += ((rT - this.roll) * 92 - this.rollV * 7.2) * h; this.roll += this.rollV * h; this.pitchV += ((pT - this.pitch) * 80 - this.pitchV * 6.4) * h; this.pitch += this.pitchV * h; this.heaveV += ((hT - this.heave) * 105 - this.heaveV * 6.6) * h; this.heave += this.heaveV * h; }
    this.roll = cl(this.roll, -.14, .14); this.pitch = cl(this.pitch, -.10, .09); this.heave = cl(this.heave, -.15, .10); const j = Math.abs(this.heaveV - hv) / dt; this.thud = Math.max(this.thud * Math.exp(-dt * 9), j > 5 ? Math.min(1, j / 40) : 0); this.shake = cl(P.v / 42, 0, 1) * (.35 + .65 * Math.min(1, Math.abs(this.heaveV) * 7));
  }
  land(hit) { this.heaveV -= cl(hit * .11, 0, 1.3); this.pitchV -= cl(hit * .02, 0, .3); }
  /* every other driver's car leans, dives and squats as well */
  traffic(cars, dt) { if (!(dt > 0)) return; for (const c of cars) { const q = c.us ||= { v: c.v, lv: 0, d: c.d, p: 0, pv: 0, r: 0, rv: 0, h: 0, hv: 0 }; if (c.wreck) { q.p = q.r = q.h = 0; continue; } const heavy = c.m > 3 ? 1.5 : 1, a = cl((c.v - q.v) / dt, -9, 6), lv = (c.d - q.d) / dt, al = cl((lv - q.lv) / dt, -9, 9); q.v = c.v; q.d = c.d; q.lv += (lv - q.lv) * .3; const b = bump(c.s * (c.dir || 1), c.d) * cl(c.v / 9, 0, 1.2), n = 2, h = dt / n; for (let i = 0; i < n; i++) { q.pv += ((a * .0062 * heavy + b * .5 - q.p) * 78 - q.pv * 6.2) * h; q.p += q.pv * h; q.rv += ((al * (c.dir || 1) * .0075 * heavy + b * .4 - q.r) * 84 - q.rv * 6.6) * h; q.r += q.rv * h; q.hv += ((b - q.h) * 96 - q.hv * 6.4) * h; q.h += q.hv * h; } q.p = cl(q.p, -.09, .08); q.r = cl(q.r, -.1, .1); } }
}
