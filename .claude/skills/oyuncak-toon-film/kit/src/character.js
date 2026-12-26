// Ball-head character: ~3.2 heads tall adult, ~2.4 heads child. Drawn face on the sphere, clumped hair, stitched painted clothes.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, mesh } from './toon.js';
import { Face, FACE_R, EXPR, mixExpr, shade, rgba } from './face.js';
import { Tube, Skirt, Clumps, ik, dir, V, DEG, lerp, smooth, clamp, rng, lathe } from './geo.js';

/** Draw a wrap-around garment texture: u 0..1 around the body (0.5 = front), v 0 = waist, 1 = collar */
export function garment(color, fabric, draw, w = 1024, h = 512) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, w, h);
  if (fabric?.image) { g.globalCompositeOperation = 'multiply'; for (let x = 0; x < w; x += h) g.drawImage(fabric.image, x, 0, h, h); g.globalCompositeOperation = 'source-over'; }
  g.lineCap = 'round'; draw?.(g, w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
/** The signature detail: chunky dashed thread */
export function stitch(g, pts, c = '#f3dcae', w = 5, dash = [13, 10]) { g.save(); g.setLineDash(dash); g.lineWidth = w; g.lineCap = 'butt'; g.strokeStyle = 'rgba(40,20,20,.35)'; g.translate(1.5, 2.5); p(); g.translate(-1.5, -2.5); g.strokeStyle = c; p(); g.restore(); function p() { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); } }
export function button(g, x, y, r = 9, c = '#e9c77a') { g.fillStyle = 'rgba(30,15,20,.4)'; g.beginPath(); g.arc(x + 1.5, y + 3, r, 0, 7); g.fill(); g.fillStyle = c; g.strokeStyle = '#2a1620'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2a1620'; for (const [a, b] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) { g.beginPath(); g.arc(x + a * r, y + b * r, r * .14, 0, 7); g.fill(); } }

export const POSE = { x: 0, y: 0, z: 0, ry: 0, crouch: 0, lean: 0, side: 0, twist: 0, headP: 0, headY: 0, headR: 0,
  rx: .30, ry_: 0, // unused
  hRx: .27, hRy: .74, hRz: .05, hLx: -.27, hLy: .74, hLz: .05, eR: .5, eL: .5, cR: .35, cL: .35, wR: 0, wL: 0, wRy: 0, wLy: 0,
  fRx: .10, fRy: 0, fRz: 0, fLx: -.10, fLy: 0, fLz: 0, rot: 0, roll: 0, hem: 0, squash: 0 };   // squash: side-on punch deformation of the head, 0...3
export const mixPose = (a, b, t) => { const o = {}; for (const k in POSE) o[k] = lerp(a[k] ?? POSE[k], b[k] ?? POSE[k], t); return o; };

export class Character {
  /** o: {H, headR, skin, face:{}, hair(c:Clumps,R), hairColor, top:{map,color,sleeve,sleeveT,cuff}, legs:{color,map}, boots:{color}, coat:{map,len,flare}, extra(ch)} */
  constructor(o, A = {}) {
    this.o = o = { H: 1.7, headR: .27, skin: '#ffd9c2', build: 1, ...o }; const R = o.headR; this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    this.s = (o.H - 2 * R) / 1.16;                       // everything below the head scales with leg+torso length
    const skin = this.skinM = toon({ color: o.skin, rim: .8 });
    // head
    this.head = new THREE.Group(); this.body.add(this.head); this.face = new Face({ skin: o.skin, ...(o.face ?? {}) }, o.faceSize ?? 1024);
    this.ball = new THREE.Group(); this.ball.position.y = R * .93; this.head.add(this.ball);
    this.headM = toon({ color: o.skin, face: this.face.tex, faceR: FACE_R, rim: .95 });
    { const L = this.face.look; this.headM.uniforms.uEyeE.value.set(L.eyeX * DEG, L.eyeY * DEG, L.eyeW * .60 * DEG, L.eyeH * .57 * DEG); }   // only the eye itself keeps its colour in B/W
    this.ball.add(this.skull = mesh(new THREE.SphereGeometry(R, 64, 48), this.headM, { inkW: 1.3, inkC: shade(o.skin, .42) }));
    if (o.ears !== false) for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(R * .2, 20, 16), skin, { inkW: 1.2, inkC: shade(o.skin, .42), scl: [.42, 1, .78] }); e.position.copy(dir(s * 92, -7).multiplyScalar(R * 1.02)); e.rotation.y = s * .35; this.ball.add(e);
      const i = mesh(new THREE.TorusGeometry(R * .09, R * .018, 6, 16, 4.4), toon({ color: shade(o.skin, .72), rim: 0 }), { ink: false }); i.position.copy(e.position).addScaledVector(dir(s * 80, -7), R * .085); i.rotation.set(0, s * 1.35, s > 0 ? -1 : -2.2); this.ball.add(i); }
    this.hairM = toon({ color: o.hairColor ?? '#6b3a22', rim: .8, spec: .35, gloss: 26, specColor: shade(o.hairColor ?? '#6b3a22', 2.1) });
    if (o.hair) { const c = new Clumps(R, o.seed ?? 3); o.hair(c); if (c.idx.length) this.ball.add(this.hair = mesh(c.geometry(), this.hairM, { inkW: 1.3, inkC: shade(o.hairColor ?? '#6b3a22', .3) })); }
    // torso + limbs
    const t = o.top ?? {}, topM = this.topM = toon({ color: t.map ? '#fff' : (t.color ?? '#c33'), map: t.map, rim: .5 }), slM = toon({ color: t.sleeve ?? t.color ?? '#c33', map: A.fabric, scale: [1.5, 1.2], rim: .5 });
    this.torso = new Tube(20, 28); this.body.add(mesh(this.torso.geo, topM));
    this.neck = new Tube(4, 14); this.body.add(mesh(this.neck.geo, skin, { ink: false }));
    const lg = o.legs ?? {}, legM = toon({ color: lg.map ? '#fff' : (lg.color ?? '#4a3a30'), map: lg.map ?? A.fabric, scale: [1.5, 1.4], rim: .4 }), btM = toon({ color: o.boots?.color ?? '#5b2f22', spec: .55, gloss: 30, rim: .5 }), soM = toon({ color: o.boots?.sole ?? '#2b1a1c', rim: .2 });
    this.arm = {}; this.leg = {};
    for (const k of ['R', 'L']) { const s = k === 'R' ? 1 : -1, a = this.arm[k] = { sl: new Tube(22, 16), sk: new Tube(14, 12), s }; this.body.add(a.slm = mesh(a.sl.geo, slM), mesh(a.sk.geo, skin, { inkW: 1.2, inkC: shade(o.skin, .42) }));
      a.cuff = mesh(new THREE.TorusGeometry(.043 * this.s, .017 * this.s, 10, 22), slM, {}); if (t.cuff === false) a.cuff.visible = false; this.body.add(a.cuff); a.hand = this.makeHand(s, o.glove ? toon({ color: o.glove }) : skin, o.glove); this.body.add(a.hand.g);
      const l = this.leg[k] = { t: new Tube(20, 16), s }; this.body.add(mesh(l.t.geo, legM)); l.foot = this.makeBoot(btM, soM, s, o.boots ?? {}); this.body.add(l.foot); }
    if (!o.coat) {                                          // trousers seat + belt (a coat hides both)
      const s = this.s, bw = o.build, be = o.belt ?? {}; this.seat = new THREE.Group(); this.body.add(this.seat); this.seat.add(mesh(new THREE.SphereGeometry(1, 28, 20), legM, { scl: [.136 * s * bw, .10 * s, .108 * s * bw] }));
      if (o.belt !== false) { const bg = new THREE.CylinderGeometry(.139 * s * bw, .141 * s * bw, .034 * s, 40, 1, true); this.seat.add(mesh(bg, toon({ color: be.color ?? '#5a3420', side: THREE.DoubleSide, spec: .3, gloss: 24 }), { scl: [1, 1, .8], pos: [0, .05 * s, 0] }), mesh(new RoundedBoxGeometry(.05 * s, .042 * s, .014 * s, 2, .005 * s), toon({ color: be.buckle ?? '#d9a441', metal: 1 }), { pos: [0, .05 * s, .113 * s * bw] })); }
    }
    if (o.coat) { this.coat = new Skirt(10, 64); this.coatM = toon({ color: o.coat.map ? '#fff' : o.coat.color, map: o.coat.map, side: THREE.DoubleSide, rim: .5 }); this.body.add(mesh(this.coat.geo, this.coatM)); }
    if (o.cape) { this.cape = new Skirt(12, 40, Math.PI * .52, Math.PI * 1.48); this.body.add(mesh(this.cape.geo, toon({ color: o.cape.color, side: THREE.DoubleSide, rim: .5 }))); }
    o.extra?.(this, A); this.expr = { ...EXPR.neutral }; this.update({}, this.expr);
  }
  makeHand(s, m, glove) { const g = new THREE.Group(), k = this.s * (this.o.handScale ?? 1.12), fs = [], ic = { inkW: 1.1, inkC: glove ? '#2a1620' : shade(this.o.skin, .42) };
    g.add(mesh(new RoundedBoxGeometry(.07 * k, .078 * k, .034 * k, 3, .015 * k), m, { ...ic, pos: [0, -.045 * k, 0] }));
    for (let i = 0; i < 4; i++) { const b = new THREE.Group(); b.position.set((i - 1.5) * .0178 * k, -.082 * k, 0); const L = [.036, .042, .04, .031][i] * k, r = .0098 * k; const p = mesh(new THREE.CapsuleGeometry(r, L * .6, 4, 8), m, { ...ic, pos: [0, -L * .4, 0] }); b.add(p); const c = new THREE.Group(); c.position.y = -L * .82; c.add(mesh(new THREE.CapsuleGeometry(r * .93, L * .5, 4, 8), m, { ...ic, pos: [0, -L * .32, 0] })); b.add(c); g.add(b); fs.push([b, c]); }
    const th = new THREE.Group(); th.position.set(-s * .034 * k, -.03 * k, .006 * k); th.add(mesh(new THREE.CapsuleGeometry(.0115 * k, .034 * k, 4, 8), m, { ...ic, pos: [0, -.026 * k, 0] })); g.add(th); const grip = new THREE.Group(); grip.position.set(0, -.085 * k, .03 * k); g.add(grip); return { g, fs, th, s, grip }; }
  curl(h, c) { h.fs.forEach(([a, b], i) => { a.rotation.x = -c * 1.45; b.rotation.x = -c * 1.6; a.rotation.z = (i - 1.5) * .13 * (1 - c); }); h.th.rotation.set(-c * .7, 0, -h.s * lerp(.85, .15, c)); }
  makeBoot(m, so, s, o) { const g = new THREE.Group(), k = this.s; g.add(mesh(lathe([[.0, -.02], [.05, -.02], [.056, .02], [.054, .09], [.062, .135], [.066, .15], [.056, .155]].map(p => [p[0] * k, p[1] * k]), 20), m));
    const f = new THREE.SphereGeometry(.07 * k, 24, 18); f.scale(.82, .72, 1.42); f.translate(0, -.012 * k, .045 * k); const p = f.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.max(p.getY(i), -.043 * k)); f.computeVertexNormals(); g.add(mesh(f, m)); const sl = new RoundedBoxGeometry(.112 * k, .022 * k, .2 * k, 3, .01 * k); g.add(mesh(sl, so, { pos: [0, -.05 * k, .045 * k] })); return g; }

  update(P, E) {
    const p = { ...POSE, ...P }, k = this.s, o = this.o, R = o.headR; this.pose = p; this.root.position.set(p.x, p.y, p.z); this.root.rotation.y = p.ry; this.body.rotation.set(p.rot, 0, p.roll);
    const hipY = (.60 - p.crouch * .34) * k, hip = V(p.side * .05 * k, hipY, -p.crouch * .06 * k), L = .50 * k, sp = V(Math.sin(p.side) * L, Math.cos(p.side) * Math.cos(p.lean) * L, Math.sin(p.lean) * L), nk = hip.clone().add(sp), mid = hip.clone().addScaledVector(sp, .5).add(V(0, 0, -.012 * k));
    const b = o.build, chest = nk.clone().addScaledVector(sp, -.16), tw = V(Math.sin(p.twist), 0, Math.cos(p.twist));
    // torso profile: narrow, slightly pear, soft shoulders
    const prof = t => t < .12 ? lerp(.082, .118, smooth(-.05, .12, t)) : t < .55 ? lerp(.118, .112, smooth(.12, .45, t)) : t < .84 ? lerp(.112, .126, smooth(.5, .8, t)) : lerp(.126, .042, smooth(.82, 1.02, t));
    if (this.seat) { this.seat.position.copy(hip); this.seat.quaternion.setFromUnitVectors(V(0, 1, 0), sp.clone().normalize()); this.seat.rotateY(p.twist * .35); }
    this.torso.update([hip.clone().addScaledVector(sp, this.seat ? .05 : -.08), mid, chest, nk], (t, a) => { const r = prof(t) * k * b * (1 + .022 * Math.sin(t * 24 + Math.cos(a) * 2) * (1 - t)); return [r * 1.12, r * .86]; }, tw.clone().negate());
    const up = sp.clone().normalize(), hb = nk.clone().addScaledVector(up, .035 * k); this.neck.update([nk.clone().addScaledVector(up, -.03 * k), nk, hb.clone().addScaledVector(up, .03 * k)], () => .038 * k * Math.max(1, b * .95), V(0, 0, 1));
    this.head.position.copy(hb); this.head.rotation.set(-p.headP + p.lean * .25, p.headY + p.twist * .4, -p.headR, 'YXZ');
    this.ball.scale.set(1 - p.squash, 1 + p.squash * .3, 1 + p.squash * .4);
    const side = V(tw.z, 0, -tw.x);
    for (const K of ['R', 'L']) { const a = this.arm[K], s = a.s, sh = nk.clone().addScaledVector(up, -.055 * k).addScaledVector(side, s * .118 * k * b), w = V(p['h' + K + 'x'], p['h' + K + 'y'], p['h' + K + 'z']).multiplyScalar(k / 1).applyAxisAngle(V(0, 1, 0), p.twist * .6);
      w.y += hipY - .60 * k; w.x += sp.x * .7; w.z += sp.z * .7; const e = ik(sh, w, .215 * k, .215 * k, V(s * (.4 + p['e' + K]), -.75, -.55)), sT = o.top?.sleeveT ?? .82, pts = [sh.clone().addScaledVector(side, -s * .05 * k).addScaledVector(up, .012 * k), sh.clone().addScaledVector(side, s * .012 * k), sh.clone().lerp(e, .6), e, e.clone().lerp(w, .45), w];
      const cu = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), sub = []; for (let i = 0; i <= 8; i++) sub.push(cu.getPoint(sT * i / 8)); const puff = o.top?.puff ?? 1, bend = 1 - clamp(e.clone().sub(sh).normalize().dot(w.clone().sub(e).normalize()));
      a.sl.update(sub, (t, an) => (lerp(.058, .043, t) + .012 * puff * smooth(.6, .95, t)) * k * b ** .5 * (1 + .05 * Math.sin(t * 31 + 2 * Math.sin(an)) * (smooth(.25, .6, t) * (.4 + bend) + .25)), V(0, 0, 1));
      const f = []; for (let i = 0; i <= 6; i++) f.push(cu.getPoint(lerp(sT - .12, .985, i / 6))); a.sk.update(f, t => lerp(.034, .0255, t) * k, V(0, 0, 1));
      const cf = cu.getPoint(sT * .985), ct = cu.getTangent(sT * .985); a.cuff.position.copy(cf); a.cuff.quaternion.setFromUnitVectors(V(0, 0, 1), ct);
      const d = cu.getTangent(.99), H = a.hand; H.g.position.copy(cu.getPoint(.985)); const z = V(0, 0, 1).addScaledVector(d, -d.z).normalize(); if (z.lengthSq() < .1) z.set(0, 1, 0); const y = d.clone().negate(), x = V().crossVectors(y, z).normalize(); H.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, V().crossVectors(x, y))); H.g.rotateY(p['w' + K + 'y'] - s * .9); H.g.rotateX(p['w' + K]); this.curl(H, clamp(p['c' + K])); }
    for (const K of ['R', 'L']) { const l = this.leg[K], s = l.s, h = hip.clone().add(V(s * .058 * k * b ** .4, -.01 * k, 0)), an = V(p['f' + K + 'x'] * k / 1, (p['f' + K + 'y'] + .16) * k, p['f' + K + 'z'] * k), kn = ik(h, an, .235 * k, .235 * k, V(s * .12, 0, 1));
      l.t.update([h.clone().add(V(0, .03 * k, 0)), h.clone().lerp(kn, .5), kn, kn.clone().lerp(an, .5), an.clone().add(V(0, -.035 * k, 0))], (t, a) => { const g = o.legs?.wide ?? 1; return (lerp(.077, .056, smooth(0, .7, t)) * g + (o.legs?.balloon ?? 0) * Math.pow(Math.sin(Math.PI * clamp(t * .96)), .7)) * k * b ** .3 * (1 + .05 * Math.sin(t * 34 + Math.sin(a) * 2) * (smooth(.45, .6, t) * .6 + smooth(.8, .95, t))); }, V(0, 0, 1));
      l.foot.position.set(an.x, an.y - .1 * k, an.z); l.foot.rotation.set(clamp(p['f' + K + 'y'] * 2, 0, .6) * (p['f' + K + 'z'] < 0 ? 1 : -.4), s * .16, 0); }
    if (this.coat) { const c = o.coat, sw = p.hem; this.coat.update(hip.clone().addScaledVector(sp, .12), hip.clone().add(V(-p.side * .05 * k + sw * .06 * k, -(c.len ?? .26) * k, -.01 * k - p.lean * .06 * k)), (c.r0 ?? .124) * k * b, (c.flare ?? .2) * k * b, c.folds ?? 7, c.amp ?? .07, p.hem * 4 + p.x * 3, c.sq ?? .82); }
    if (this.cape) { const c = o.cape; this.cape.update(nk.clone().add(V(0, -.02 * k, -.02 * k)), hip.clone().add(V(p.hem * .1 * k, -(c.len ?? .45) * k, -(.1 + Math.abs(p.hem) * .1) * k)), .1 * k, (c.flare ?? .26) * k, 9, .08, p.hem * 5, .9); }
    if (E) { this.expr = E; } this.face.draw(this.expr); this.onUpdate?.(p, this.expr);
  }
}

/* ---------- hair library (all angles in degrees on the head) ---------- */
export const HAIR = {
  /** rounded bob with a chunky pointed fringe */
  bob: (o = {}) => c => { const r = c.rand, len = o.len ?? -34; c.scalp(42, 0, len + 6); crown(c); for (let a = 58; a <= 302; a += 10.5) c.lay(a * .4 + 108, 84, a, len + 8 * r(), .20, [.03, .11, .09], { tip: 4.5, th: .4 });
    for (let a = 52; a <= 308; a += 12) c.lay(a * .5 + 90, 76, a + 4, len + 22 + 8 * r(), .17, [.05, .15, .12], { tip: 3, th: .42 }); fringe(c, o); for (const s of [-1, 1]) { c.lay(s * 40, 66, s * 63, len + 10, .13, [.04, .13, .06], { tip: 3 }); c.lay(s * 46, 62, s * 74, len + 4, .15, [.04, .13, .08], { tip: 3 }); } },
  /** short messy spikes, volume on top */
  spiky: (o = {}) => c => { const r = c.rand; c.scalp(42, 0, -16); for (let a = 0; a < 360; a += 14) c.lay(a, 78, a + 8 * (r() - .5), (Math.abs(a - 180) < 118 ? -18 : 34) + 9 * r(), .2, [.03, .12, .16 + .06 * r()], { tip: 2.4, th: .45 }); for (let i = 0; i < 16; i++) { const a = i * 23; c.lay(a, 86, a + 20, 52 + 14 * r(), .17, [.08, .2, .3 + .1 * r()], { tip: 1.9, th: .5 }); } fringe(c, { ends: 27, ...o }); },
  /** long hair hanging behind the shoulders */
  long: (o = {}) => c => { const r = c.rand, h = o.hang ?? 1.5; c.scalp(42, 0, -24); crown(c); for (let a = 62; a <= 298; a += 10) c.lay(a * .4 + 108, 84, a, -22, .2, [.03, .11, .13], { tip: 7, th: .35, hang: h * (.85 + .3 * r()), curl: .03 }); fringe(c, o); for (const s of [-1, 1]) for (const q of [0, 1]) c.lay(s * 30, 74, s * (66 + q * 9), -20, .11, [.05, .13, .1], { tip: 5, hang: h * (.55 + .2 * r()), curl: .04 * s }); },
  /** swept back receding hair */
  swept: (o = {}) => c => { const r = c.rand; c.scalp(50, 8, -24); for (let a = -70; a <= 70; a += 11) c.lay(a, 48, 180 + a * .45 + (a < 0 ? -360 : 0) * 0, 20, .16, [.03, .14, .1], { tip: 3 }); for (let a = 78; a <= 282; a += 11) c.lay(a, 62, a, -26 + 8 * r(), .19, [.04, .1, .08], { tip: 3.4 }); },
  /** big round cloud of ringlets. lift: cloud thickness (head radii), lean: heavier on her left (+) or right (-) */
  curly: (o = {}) => c => { const r = c.rand, n = o.n ?? 230, L0 = o.lift ?? .36, lean = o.lean ?? .1, back = o.back ?? -34, X = V(0, 1, 0), F = o.front ?? 38, hl = u => u < 50 ? F : u < 96 ? lerp(F, -14, smooth(50, 96, u)) : lerp(-14, back, smooth(96, 150, u)), S = []; c.scalp(F + 8, 10, back + 10, .05);
    for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, az = ((i * 137.508) % 360) - 180, el = Math.asin(y) / DEG; if (el > hl(Math.abs(az)) + 7) S.push([az, el, 1]); }
    for (let az = -176; az < 180; az += 8.5) S.push([az, hl(Math.abs(az)) + 3 + 3 * r(), .5]);          // rolled curls right on the hairline
    for (const [az, el, k] of S) { const u = Math.abs(az), d = dir(az, el), s = V().crossVectors(d, X).normalize(), w = V().crossVectors(s, d), L = L0 * (.8 + .4 * r()) * (1 + lean * Math.sin(az * DEG)) * k, q = .125 + .045 * r(), a0 = r() * 6.28, sg = r() < .5 ? -1 : 1, P = [];
      for (let j = 0; j <= 13; j++) { const t = j / 13, a = a0 + sg * t * 6.28 * 1.25, rr = q * smooth(0, .3, t) * (1 - .3 * t); P.push(d.clone().multiplyScalar(1.03 + L * Math.pow(t, .75)).addScaledVector(s, Math.cos(a) * rr).addScaledVector(w, Math.sin(a) * rr).add(V(0, -.05 * t * t, 0))); }
      c.add(P, o.w ?? .118, .9, { tip: 9, root: .8, seg: 20 }); } },
  /** everything blown to one side by a gale. side: +1 her left */
  wind: (o = {}) => c => { const r = c.rand, s = o.side ?? 1, len = o.len ?? 1; c.scalp(44, 2, -24, .03);
    for (let i = 0; i < 74; i++) { const az = -150 + 300 * ((i * .618) % 1), el = 18 + 62 * ((i * .3819) % 1), u = Math.abs(az); if (u < 58 && el < 46) continue; const d = dir(az, el), k = len * (.75 + .5 * r()) * lerp(.7, 1.25, (el - 18) / 62), P = [d.clone().multiplyScalar(1.02), d.clone().multiplyScalar(1.13).add(V(s * .16 * k, .05, -.02))];
      P.push(P[1].clone().add(V(s * .42 * k, .15 * k, -.06))); P.push(P[2].clone().add(V(s * .46 * k, .06 * k + .1 * (el / 80), -.05))); P.push(P[3].clone().add(V(s * .34 * k, .20 * k, 0))); for (let j = 1; j < P.length; j++) { const m = 1.13 + .05 * j * r(); if (P[j].length() < m) P[j].setLength(m); } c.add(P, .16, .55, { tip: 1.7, root: .6, up: V(0, .8, .5), seg: 16 }); }
    for (let i = 0; i < 26; i++) { const a = -s * (52 + i * 5.2), u = Math.abs(a); c.lay(a, lerp(26, -20, smooth(60, 130, u)) + 5 * r(), a + s * 34, 74, .17, [.03, .12, .15], { tip: 3.2, th: .4, root: .7 }); }   // windward side combed up and over
    for (let i = 0; i < 6; i++) c.lay(-s * (44 - i * 16), 74, -s * (30 - i * 17), 34 - i * 1.5 + 4 * r(), .13, [.05, .14, .07], { tip: 2, th: .4 }); },
  /** chin-length hair whose ends flip outwards, wide side-swept fringe. part: parting angle */
  flip: (o = {}) => c => { const r = c.rand, pt = o.part ?? -30, s = -Math.sign(pt); c.scalp(46, 8, -22, .04); crown(c); for (let q = 0; q < 2; q++) for (let az = 58 + q * 6; az <= 302; az += 12) { const a = az > 180 ? az - 360 : az, j = 4 * r(), e = -24 - 6 * (Math.abs(a) > 120), P = [dir(a * .5, 82).multiplyScalar(1.06), dir(a, 48).multiplyScalar(1.13 + .03 * q), dir(a, 12).multiplyScalar(1.16 + .03 * q), dir(a, e + 8 + j).multiplyScalar(1.15), dir(a, e - 6 + j).multiplyScalar(1.27), dir(a, e - 3 + j).multiplyScalar(1.45), dir(a, e + 9 + j).multiplyScalar(1.56 + .06 * q)]; c.add(P, .20, .5, { tip: 9, root: .7, seg: 24 }); }
    for (let i = 0; i < 7; i++) c.lay(pt + s * i * 3, 74 - i * 2, s * (6 + i * 11), 28 - i * 2.2 + 2 * r(), .17, [.07, .17, .10], { tip: 3.4, th: .42, ease: .8 }); for (let i = 0; i < 4; i++) c.lay(pt - s * i * 3, 74, pt - s * (8 + i * 8), 32 - i * 5, .15, [.06, .15, .09], { tip: 3.2, th: .42, ease: .8 }); },
  /** three-millimetre buzz cut with a cowlick */
  buzz: () => c => { const r = c.rand, n = 760; c.scalp(44, 12, -18, .015); for (let i = 0; i < n; i++) { const el = Math.asin(1 - 2 * (i + .5) / n) / DEG, az = ((i * 137.508) % 360) - 180, u = Math.abs(az), line = u < 55 ? 38 + 3 * r() : u < 95 ? lerp(38, 4, (u - 55) / 40) : lerp(4, -22, smooth(95, 150, u)); if (el < line) continue; c.lay(az, el + 4, az + 5 * (r() - .5), el - 9, .062, [.03, .055, .075], { tip: 2, seg: 5, th: .5 }); } },
  tuft: () => c => { for (let i = 0; i < 5; i++) c.lay(i * 72, 88, i * 72 + 10, 62, .08, [.05, .16, .28], { tip: 1.7 }); },
};
function crown(c) { for (let a = 0; a < 360; a += 20) c.lay(a, 89, a + 14, 48 + 8 * c.rand(), .16, [.10, .15, .15], { tip: 2.4, th: .4, root: .5 }); }
export function fringe(c, o = {}) { const r = c.rand, n = o.n ?? 9, sp = o.spread ?? 56, e = o.ends ?? 25, part = o.part ?? 0; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, a = u * sp; c.lay(part + (a - part) * .35, 80, a + (o.sweep ?? 0), e + (u * u) * -14 + 7 * (r() - .5), .175, [.05, .15, .05], { tip: 2.2, th: .38, ease: .8 }); } for (let i = 0; i < n - 3; i++) { const a = (i / (n - 4) * 2 - 1) * sp * .8; c.lay(part + (a - part) * .3, 84, a + 5, e + 17 + 6 * r(), .15, [.08, .19, .12], { tip: 2, th: .4 }); } }
export function braid(c, az, el, n = 7, w = .13, drop = .2) { const p0 = dir(az, el).multiplyScalar(1.08); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const y = p0.y - i * drop * .55, k = 1 - i * .045; c.add([V(p0.x + s * w * .9 * k, y + .06, p0.z - i * .01), V(p0.x + s * w * .75 * k, y - .06, p0.z + .07), V(p0.x - s * w * .15, y - drop * .85, p0.z + .02)], w * .72 * k, .75, { up: V(0, .1, 1), root: .5, tip: 3, seg: 8 }); } }
export function pigtail(c, az, el, len = .7, w = .16, out = .25) { const p = dir(az, el).multiplyScalar(1.08), s = Math.sign(p.x); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, q = V(Math.cos(a) * w * .55, 0, Math.sin(a) * w * .55); c.add([p.clone(), p.clone().add(V(s * out * .6, -.05, 0)).add(q.clone().multiplyScalar(1.1)), p.clone().add(V(s * out, -len * .5, 0)).addScaledVector(q, 1.9), p.clone().add(V(s * out * .75, -len * (.9 + .2 * c.rand()), 0)).addScaledVector(q, .7)], w * .62, .7, { tip: 2.6, up: q.clone().add(V(s * .02, 0, .01)).normalize() }); } }
export function beard(c, o = {}) { const r = c.rand, len = o.len ?? .62; for (let q = 0; q < 3; q++) for (let a = -66 + q * 5; a <= 66; a += 13) { const u = Math.abs(a) / 66, s0 = lerp(-43 - q * 6, -8, u * u), P = [dir(a, s0).multiplyScalar(1.02), dir(a * .95, s0 - 14).multiplyScalar(1.12 + .03 * q)], e = P[1].clone(); P.push(e.clone().add(V(-e.x * .12, -len * (.5 - .22 * u), .04))); P.push(e.clone().add(V(-e.x * .35, -len * (1 - .5 * u) * (.85 + .3 * r()) + q * .09, .02))); c.add(P, .15, .42, { tip: 2.5, root: .7 }); } }
export function moustache(c, o = {}) { const w = o.w ?? 31, d = o.droop ?? 11; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) c.lay(s * 1.5, -21 - i * 2.2, s * (w - i * 6), -21 - d - i * 1.5 + (o.up ?? 0), .085, [.06, .13 - .02 * i, .06], { tip: 2.8, root: .75, th: .6 }); }

/* ---------- acting helpers ---------- */
/** Pop to pose in ~4-6 frames with a small overshoot, then HOLD. keys: [[t, pose], ...] seconds */
export function track(keys, t, mix = mixPose, dur = .17, over = .12) { let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++; if (i === 0) return mix(keys[0][1], keys[0][1], 0); const d = keys[i][2] ?? dur, u = (t - keys[i][0]) / d, prev = track(keys.slice(0, i), keys[i][0] - 1e-4, mix, dur, over); return mix(prev, keys[i][1], popEase(u, keys[i][3] ?? over)); }
export function popEase(u, over = .12) { if (u <= 0) return 0; if (u >= 2.4) return 1; const s = 1 - Math.pow(1 - clamp(u), 3); return s + over * Math.sin(Math.min(u, 2.4) / 2.4 * Math.PI * 2) * Math.exp(-u * 1.1) * (u > .35 ? 1 : u / .35); }
export { EXPR, mixExpr };
/** Natural blink: 2 frames down, 1 closed, 3 up. times: seconds[] */
export function blink(t, times) { for (const b of times) { const u = (t - b) * 30; if (u > 0 && u < 6) return u < 2 ? u / 2 : u < 3 ? 1 : 1 - (u - 3) / 3; } return 0; }
/** env: {rate, v:[0..1]} loudness envelope -> mouth. Few shapes, snapped at 12/s like the reference. */
export function talk(E, t, env, t0 = 0, shape = 'a') { const s = Math.floor((t - t0) * 12) / 12, i = Math.round(s * env.rate); if (i < 0 || i >= env.v.length) return E; const v = env.v[i]; if (v < .12) return { ...E, mouth: E.mouth === 'D' || E.mouth === 'o' ? 'line' : E.mouth === 'grit' ? 'grit' : E.mouth }; const alt = Math.floor(s * 12) % 3; return { ...E, mouth: alt === 0 ? 'e' : alt === 1 ? shape : 'o', mo: clamp(.25 + v * .85) }; }
