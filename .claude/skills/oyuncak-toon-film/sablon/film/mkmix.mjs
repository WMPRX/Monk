// SES KURGUSU: butun zamanlar edl.js'den turetilir. Calistir: (proje klasorunde) node film/mkmix.mjs
// Replik: once film/lines.json yaz, kit/audio/voices.py ile uret, sonra vo dizisine ekle. id = plan adi ise dudak senkronu kendiliginden baglanir.
import fs from 'fs'; import { SHOTS, DUR } from './edl.js'; const T = Object.fromEntries(SHOTS.map(s => [s.id, s.t0])), s = (n, t, g, o = {}) => ({ s: n, t, g, ...o });
const vo = ['juno_yakin', 'gale_omuz', 'gale_tepki', 'juno_son'].filter(id => fs.existsSync(`audio/vo/${id}.mp3`)).map(id => ({ id, f: `audio/vo/${id}.mp3`, t: T[id] + .08, g: 1, rev: .08 }));
const music = [['gerilim', 0, T.goz + .2, .34], ['patlama', T.patlama, T.juno_son, .5]].filter(([f]) => fs.existsSync(`audio/mus/${f}.mp3`)).map(([f, t, end, g]) => ({ f: `audio/mus/${f}.mp3`, t, end, g, cut: true }));
fs.writeFileSync('film/mix.json', JSON.stringify({ dur: DUR, vo, music, sfx: [
  s('wind', 0, .10, { a: { d: 1.5 }, wide: 1 }), s('whoosh', T.ayak - .12, .3, { a: { d: .3 } }), s('thud', T.ayak + .16, .75, { rev: .2 }),
  s('boom', T.goz + .2, .6, { rev: .35, len: 2.2 }), s('drone', T.goz + .25, .16, { a: { d: .85 }, wide: 1 }), s('heartbeat', T.goz + .45, .5),
  s('impact', T.carpma + .06, .95, { rev: .3, len: 2.4, wide: 1 }), s('shimmer', T.patlama + .1, .15, { wide: 1 }), s('whoosh', T.gale_tepki - .04, .12, { a: { d: .22 } }), s('blink', T.juno_son + 1.15, .1)] }, null, 1)); console.log('film/mix.json', DUR.toFixed(2), 'sn');
