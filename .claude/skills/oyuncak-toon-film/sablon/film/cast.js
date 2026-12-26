// OYUNCULAR: her film icin yeni ve ozgun karakterler. Secenekler: referans/karakter.md
import { Character, garment, stitch, button, HAIR, moustache } from 'kit/character.js';
export function cast(A) {
  const kiz = new Character({
    H: 1.2, headR: .255, skin: '#ffd2bd', seed: 4, hairColor: '#c2502e',          // cocuk: ~2.4 bas boyu
    face: { eye: '#2f6d4a', eyeLow: '#a9dc8c', brow: '#6b2a18', eyeW: 17, eyeH: 27, eyeX: 22, freckles: 1 },
    hair: HAIR.spiky(),
    top: { map: garment('#3f6fb0', A.fabric, (g, w, h) => { stitch(g, [[0, h * .2], [w, h * .2]]); for (const y of [.3, .6]) button(g, w / 2, h * y, 12); }), sleeve: '#3f6fb0', puff: 1.25 },
    legs: { color: '#6b4a34' }, boots: { color: '#8a3b24' },
  });
  const usta = new Character({
    H: 1.74, headR: .28, skin: '#dba07e', build: 1.18, seed: 9, hairColor: '#4a3328', // yetiskin: ~3.1 bas boyu
    face: { eye: '#5a3a22', eyeLow: '#b98a5a', brow: '#33221b', browW: 2, eyeW: 12, eyeH: 16, eyeX: 20, lash: 0, wrinkles: 1, mouthY: -34 },
    hair: c => { HAIR.swept()(c); moustache(c, { w: 32, droop: 9 }); },
    top: { map: garment('#a8452f', A.fabric, (g, w, h) => { g.fillStyle = '#5a3a28'; for (const s of [-1, 1]) g.fillRect(w * (.5 + s * .1) - 16, 0, 32, h); stitch(g, [[0, h * .9], [w, h * .9]]); }), sleeve: '#a8452f', puff: 1.2 },
    legs: { color: '#3c3a4c', wide: 1.1 }, boots: { color: '#3b241f' },
  });
  return { kiz, usta };
}
