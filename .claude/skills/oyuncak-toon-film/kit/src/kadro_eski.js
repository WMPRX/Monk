// ESKI KADRO (arsiv): skill'in ilk surumundeki dort oyuncu, oldugu gibi saklanir. Varsayilan kadro kadro.js'tir.
// Not: sac kesimi / biyik / sakal yonunden referans filmin yan karakterlerine yakindirlar; yeni filmde yalniz kullanici isterse kullan.
//   import { kadroEski } from 'kit/kadro_eski.js';  export const cast = A => kadroEski(A, ['defne', 'dede']);
import * as THREE from 'three'; import { Character, garment, stitch, button, HAIR, pigtail, beard, moustache } from './character.js'; import { toon, mesh } from './toon.js'; import { dir, V } from './geo.js';

/* ---------- ilk "Fener" filminin oyunculari ---------- */
export function defne(A) {
  const coatTop = garment('#f2b51f', A.fabric, (g, w, h) => { g.fillStyle = '#d99710'; g.fillRect(w * .47, 0, w * .06, h); stitch(g, [[w * .465, 0], [w * .465, h]]); stitch(g, [[w * .535, 0], [w * .535, h]]); for (const y of [.18, .42, .66]) button(g, w * .5, h * (1 - y) , 13, '#f7ead0'); stitch(g, [[0, h * .22], [w, h * .22]], '#f7e2b0', 4); });
  const coatHem = garment('#f2b51f', A.fabric, (g, w, h) => { stitch(g, [[0, h * .9], [w, h * .9]], '#f7e2b0', 7, [16, 12]); g.fillStyle = '#d99710'; g.fillRect(w * .48, 0, w * .045, h); for (const s of [-1, 1]) { const x = w * (.5 + s * .16); g.fillStyle = '#e2a216'; g.strokeStyle = '#7a4a10'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - 62, h * .22, 124, 190, 16); g.fill(); g.stroke(); stitch(g, [[x - 50, h * .3], [x + 50, h * .3]], '#f7e2b0', 5); } });
  return new Character({ H: 1.22, headR: .255, skin: '#fccdb0', seed: 5, hairColor: '#2f9fa4', face: { eye: '#b5561c', eyeLow: '#ffc861', brow: '#155a60', freckles: 1, eyeW: 17, eyeH: 27, eyeX: 22, browGap: 6, blushC: '#ef6a55' },
    hair: c => { HAIR.bob({ len: -40, ends: 27, sweep: 7 })(c); pigtail(c, 118, -14, .55, .17, .22); pigtail(c, -118, -14, .55, .17, .22); },
    top: { map: coatTop, sleeve: '#f2b51f', puff: 1.4, sleeveT: .93 }, legs: { color: '#3c5a86' }, boots: { color: '#e4573d', sole: '#6b1f1c' }, coat: { map: coatHem, len: .25, flare: .30, r0: .15, folds: 6 },
    extra: ch => { const R = ch.o.headR; for (const s of [-1, 1]) { const b = mesh(new THREE.TorusGeometry(R * .13, R * .06, 10, 20), toon({ color: '#e4573d' })); b.position.copy(dir(s * 118, -14).multiplyScalar(R * 1.12)); b.lookAt(0, 0, 0); b.rotateX(1.1); ch.ball.add(b); }
      const hood = mesh(new THREE.TorusGeometry(.105 * ch.s, .045 * ch.s, 12, 28, 4.6), toon({ color: '#e2a216', map: A.fabric, scale: [4, 1] })); hood.rotation.set(Math.PI / 2 - .25, 0, Math.PI / 2 + 1.7); ch.body.add(hood); ch.onUpdate = () => { hood.position.copy(ch.head.position).add(V(0, -.02 * ch.s, -.03 * ch.s)); }; } });
}
export function dede(A) {
  const sweater = garment('#e9dcc0', A.fabric, (g, w, h) => { g.strokeStyle = 'rgba(120,90,70,.35)'; g.lineWidth = 3; for (let x = 0; x < w; x += 34) { g.beginPath(); for (let y = 0; y <= h; y += 14) g.lineTo(x + (Math.floor(y / 14) % 2 ? 9 : -9), y); g.stroke(); } g.strokeStyle = '#7b4a2a'; g.lineWidth = 34; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * (.5 + s * .11), h); g.lineTo(w * (.5 + s * .085), 0); g.stroke(); stitch(g, [[w * (.5 + s * .11) - 11, h], [w * (.5 + s * .085) - 11, 0]], '#e9c77a', 3, [9, 7]); stitch(g, [[w * (.5 + s * .11) + 11, h], [w * (.5 + s * .085) + 11, 0]], '#e9c77a', 3, [9, 7]); } });
  return new Character({ H: 1.72, headR: .285, skin: '#e0a585', build: 1.16, seed: 9, hairColor: '#e9e6e2', face: { eye: '#3b6f8f', eyeLow: '#9fd6e8', brow: '#f4f1ec', browW: 2.6, eyeW: 12, eyeH: 16, eyeX: 20, lash: 0, wrinkles: 1, baseBlush: .55, mouthY: -34 },
    hair: c => { c.scalp(44, 20, -20); for (let a = 74; a <= 286; a += 12) c.lay(a, 30, a, -24 + 8 * c.rand(), .16, [.06, .09, .1], { tip: 3 }); beard(c, { len: .6 }); moustache(c, { w: 34, droop: 10 }); },
    top: { map: sweater, sleeve: '#e9dcc0', puff: 1.2, sleeveT: .93 }, legs: { color: '#5a4334', wide: 1.12 }, belt: { color: '#3b241c' }, boots: { color: '#4b2a24' },
    extra: ch => { const R = ch.o.headR, k = toon({ color: '#28527a', map: A.fabric, scale: [6, 2], rim: .7 }); const cap = new THREE.SphereGeometry(R * 1.1, 72, 24, 0, Math.PI * 2, 0, Math.PI * .40), p = cap.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), y = p.getY(i) / R, m = 1 + .018 * Math.cos(a * 36); p.setXYZ(i, p.getX(i) * m, p.getY(i) * (1.08 + .05 * y), p.getZ(i) * m); } cap.computeVertexNormals(); const g = new THREE.Group(); g.add(mesh(cap, k)); const br = new THREE.TorusGeometry(R * 1.055, R * .115, 14, 96), q = br.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getY(i), q.getX(i)), m = 1 + .016 * Math.cos(a * 40); q.setXYZ(i, q.getX(i) * m, q.getY(i) * m, q.getZ(i) * 1.35); } br.computeVertexNormals(); g.add(mesh(br, toon({ color: '#1f4266', map: A.fabric, scale: [8, 1] }), { rot: [Math.PI / 2, 0, 0], pos: [0, R * .36, 0] })); g.add(mesh(new THREE.IcosahedronGeometry(R * .2, 3), toon({ color: '#e4573d', map: A.fabric, scale: 2 }), { pos: [0, R * 1.36, 0] })); g.rotation.x = -.16; ch.ball.add(g); ch.cap = g;
      const col = mesh(new THREE.TorusGeometry(.066 * ch.s, .03 * ch.s, 12, 28), toon({ color: '#e9dcc0', map: A.fabric, scale: [4, 1] }), { rot: [Math.PI / 2, 0, 0] }); ch.body.add(col); ch.onUpdate = () => col.position.copy(ch.head.position).add(V(0, -.012, 0)); } });
}

/* ---------- ilk sablonun oyunculari ---------- */
export function kiz(A) {
  return new Character({
    H: 1.2, headR: .255, skin: '#ffd2bd', seed: 4, hairColor: '#c2502e',          // cocuk: ~2.4 bas boyu
    face: { eye: '#2f6d4a', eyeLow: '#a9dc8c', brow: '#6b2a18', eyeW: 17, eyeH: 27, eyeX: 22, freckles: 1 },
    hair: HAIR.spiky(),
    top: { map: garment('#3f6fb0', A.fabric, (g, w, h) => { stitch(g, [[0, h * .2], [w, h * .2]]); for (const y of [.3, .6]) button(g, w / 2, h * y, 12); }), sleeve: '#3f6fb0', puff: 1.25 },
    legs: { color: '#6b4a34' }, boots: { color: '#8a3b24' },
  });
}
export function usta(A) {
  return new Character({
    H: 1.74, headR: .28, skin: '#dba07e', build: 1.18, seed: 9, hairColor: '#4a3328', // yetiskin: ~3.1 bas boyu
    face: { eye: '#5a3a22', eyeLow: '#b98a5a', brow: '#33221b', browW: 2, eyeW: 12, eyeH: 16, eyeX: 20, lash: 0, wrinkles: 1, mouthY: -34 },
    hair: c => { HAIR.swept()(c); moustache(c, { w: 32, droop: 9 }); },
    top: { map: garment('#a8452f', A.fabric, (g, w, h) => { g.fillStyle = '#5a3a28'; for (const s of [-1, 1]) g.fillRect(w * (.5 + s * .1) - 16, 0, 32, h); stitch(g, [[0, h * .9], [w, h * .9]]); }), sleeve: '#a8452f', puff: 1.2 },
    legs: { color: '#3c3a4c', wide: 1.1 }, boots: { color: '#3b241f' },
  });
}

export const KADRO_ESKI = { defne, dede, kiz, usta };
export function kadroEski(A, isim = Object.keys(KADRO_ESKI)) { return Object.fromEntries(isim.map(n => [n, KADRO_ESKI[n](A)])); }
