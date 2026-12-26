// Geometry helpers: dynamic limb tubes, hair clumps, ripple skirts, lathe props.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const DEG = Math.PI / 180;
export function rng(s = 1) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** A tube whose centreline and radii are re-evaluated every frame: smooth elbows/knees with no skinning. */
export class Tube {
  constructor(seg = 22, rad = 16) {
    this.seg = seg; this.rad = rad; const n = (seg + 1) * rad + 2, g = this.geo = new THREE.BufferGeometry();
    this.p = new Float32Array(n * 3); const uv = new Float32Array(n * 2), c = new Float32Array(n * 3).fill(1), id = [];
    for (let i = 0; i <= seg; i++) for (let j = 0; j < rad; j++) { const k = i * rad + j; uv[k * 2] = j / rad; uv[k * 2 + 1] = i / seg;
      if (i < seg) { const a = k, b = i * rad + (j + 1) % rad, d = a + rad, e = b + rad; id.push(a, b, d, b, e, d); } }
    const A = (seg + 1) * rad, B = A + 1; for (let j = 0; j < rad; j++) { id.push(A, (j + 1) % rad, j); id.push(B, seg * rad + j, seg * rad + (j + 1) % rad); }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(id);
  }
  /** pts: Vector3[] control points, rf(t,ang)->radius|[rx,rz], ref: direction of ang=0 */
  update(pts, rf, ref = V(0, 0, 1)) {
    const cu = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), { seg, rad, p } = this, T = V(), N = V(), B = V(), C = V(), q = V(); let k = 0; N.copy(ref);
    for (let i = 0; i <= seg; i++) { const t = i / seg; cu.getPoint(t, C); cu.getTangent(clamp(t, .001, .999), T); N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N);
      for (let j = 0; j < rad; j++) { const a = j / rad * Math.PI * 2, r = rf(t, a), rx = r[0] ?? r, rz = r[1] ?? r;
        q.copy(C).addScaledVector(N, Math.cos(a) * rz).addScaledVector(B, Math.sin(a) * rx); p[k++] = q.x; p[k++] = q.y; p[k++] = q.z; } }
    cu.getPoint(0, C); p[k++] = C.x; p[k++] = C.y; p[k++] = C.z; cu.getPoint(1, C); p[k++] = C.x; p[k++] = C.y; p[k++] = C.z;
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals(); this.geo.attributes.normal.needsUpdate = true;
  }
}
/** Two-bone IK. Returns the elbow; w is clamped to reach. */
export function ik(s, w, a, b, pole) {
  const d = w.clone().sub(s); let L = d.length(); const mx = (a + b) * .999; if (L > mx) { w.copy(s).addScaledVector(d, mx / L); L = mx; } d.normalize();
  const x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x)), p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return s.clone().addScaledVector(d, x).addScaledVector(p, h);
}

/** Direction on the head: az 0=front, + = character's +x side; el 90=crown. */
export function dir(az, el) { az *= DEG; el *= DEG; return V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); }

/** Collects many tapered, grooved, double-sided locks into ONE mesh. */
export class Clumps {
  constructor(R = 1, seed = 3) { this.R = R; this.pos = []; this.col = []; this.idx = []; this.rand = rng(seed); }
  /** pts: Vector3[] (head units); w half-width; th thickness; o: {ridges, root, tip, n} */
  add(pts, w, th = .35, o = {}) {
    const M = 12, S = o.seg ?? 14, base = this.pos.length / 3, cu = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), T = V(), N = V(), B = V(), C = V(), tint = o.tint ?? lerp(.88, 1.08, this.rand());
    for (let i = 0; i <= S; i++) { const t = i / S; cu.getPoint(t, C); cu.getTangent(clamp(t, .001, .999), T);
      if (o.up) N.copy(o.up); else N.copy(C).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(N, T).normalize();
      const pr = Math.max(.0, (lerp(o.root ?? .55, 1, smooth(0, .35, t))) * (1 - Math.pow(t, o.tip ?? 2.6))), ww = w * pr + .0015, hh = ww * th;
      for (let j = 0; j < M; j++) { const a = j / M * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), gv = 1 - .13 * (j % 2) * (y > -.2 ? 1 : 0), k = y > 0 ? 1 : .45;
        const q = C.clone().addScaledVector(B, x * ww * gv).addScaledVector(N, y * hh * k * gv); this.pos.push(q.x * this.R, q.y * this.R, q.z * this.R);
        const c = tint * (j % 2 ? .74 : 1) * lerp(.82, 1.08, smooth(0, .6, t)); this.col.push(c, c, c); } }
    for (let i = 0; i < S; i++) for (let j = 0; j < M; j++) { const a = base + i * M + j, b = base + i * M + (j + 1) % M, c = a + M, d = b + M; this.idx.push(a, b, c, b, d, c); }
    return this;
  }
  /** Lock lying on the skull from (az0,el0) to (az1,el1); lift in head radii (number or [root,mid,tip]) */
  lay(az0, el0, az1, el1, w, lift = .06, o = {}) { const L = Array.isArray(lift) ? lift : [lift * .6, lift, lift * 1.1], P = []; for (let i = 0; i <= 5; i++) { const t = i / 5, l = t < .5 ? lerp(L[0], L[1], t * 2) : lerp(L[1], L[2], t * 2 - 1);
      P.push(dir(lerp(az0, az1, o.ease ? Math.pow(t, o.ease) : t), lerp(el0, el1, t)).multiplyScalar(1 + l)); } if (o.hang) { const e = P[P.length - 1].clone(); for (let i = 1; i <= 4; i++) P.push(e.clone().add(V((o.hx ?? 0) * i / 4 + (o.curl ?? 0) * Math.sin(i * 1.3), -o.hang * i / 4, (o.hz ?? 0) * i / 4))); } return this.add(P, w, o.th ?? .35, o); }
  /** Scalp shell under the locks so no skin shows at the crown. hair line: el at front/side/back */
  scalp(front = 40, side = -5, back = -30, lift = .02) { const n = 40, m = 24, b = this.pos.length / 3; for (let i = 0; i <= m; i++) for (let j = 0; j < n; j++) { const az = j / n * 360 - 180, u = Math.abs(az) / 180, e = u < .42 ? lerp(front, side, smooth(.12, .42, u)) : lerp(side, back, smooth(.42, .7, u)), el = lerp(90, e, i / m), q = dir(az, el).multiplyScalar(this.R * (i === m ? .97 : 1 + lift)); this.pos.push(q.x, q.y, q.z); const c = j % 2 ? .7 : .86; this.col.push(c, c, c); if (i < m) { const a = b + i * n + j, d = b + i * n + (j + 1) % n; this.idx.push(a, a + n, d, d, a + n, d + n); } } return this; }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(this.pos.length / 3 * 2), 2)); g.setIndex(this.idx); g.computeVertexNormals(); return g; }
}
/** Skirt / coat hem / cape: a rippled open surface. f0,f1 = angular range (rad, 0 = front) */
export class Skirt {
  constructor(rows = 10, cols = 48, f0 = -Math.PI, f1 = Math.PI) { Object.assign(this, { rows, cols, f0, f1 }); const n = (rows + 1) * (cols + 1), g = this.geo = new THREE.BufferGeometry(), id = [], uv = new Float32Array(n * 2); this.p = new Float32Array(n * 3);
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) { const k = i * (cols + 1) + j; uv[k * 2] = j / cols; uv[k * 2 + 1] = 1 - i / rows; if (i < rows && j < cols) id.push(k, k + cols + 1, k + 1, k + 1, k + cols + 1, k + cols + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setIndex(id); }
  /** top,bot: Vector3 centres; r0,r1 radii; folds count; amp; phase */
  update(top, bot, r0, r1, folds = 9, amp = .06, ph = 0, sq = .82) { let k = 0; for (let i = 0; i <= this.rows; i++) { const t = i / this.rows, c = top.clone().lerp(bot, t), r = lerp(r0, r1, Math.pow(t, .8));
      for (let j = 0; j <= this.cols; j++) { const a = lerp(this.f0, this.f1, j / this.cols), w = r * (1 + amp * t * Math.sin(a * folds + ph) + amp * .4 * t * Math.sin(a * (folds + 4) - ph * 1.7)); this.p[k++] = c.x + Math.sin(a) * w; this.p[k++] = c.y; this.p[k++] = c.z + Math.cos(a) * w * sq; } }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals(); }
}
export function lathe(pts, n = 32) { return new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n); }
export { V };
