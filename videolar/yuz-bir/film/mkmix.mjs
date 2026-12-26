// Ses kurgusu: butun zamanlar edl.js'den turetilir. (proje klasorunde) node film/mkmix.mjs
import fs from 'fs'; import { SHOTS, DUR, T, VO } from './edl.js'; const s = (n, t, g, o = {}) => ({ s: n, t, g, ...o }), son = id => SHOTS.find(x => x.id === id).t1;
const REV = { p2: .06, j1: .04 }, GV = { p1: .74, p3: .85, p5: .85 }, vo = Object.entries(VO).map(([id, t]) => ({ id, f: `audio/vo/${id}.mp3`, t, g: GV[id] ?? 1, rev: REV[id] ?? .07 }));
const music = [{ f: 'audio/mus/kovala.mp3', t: 0, end: T.goz + .24, g: .36, cut: true }, { f: 'audio/mus/zafer.mp3', t: T.patlama, end: T.isirik + .02, g: .52, cut: true }];
const adim = [.12, .41, .70, .98, 1.27].map((t, i) => s('knock', t, .10, { a: { d: .12, f: i % 2 ? 260 : 300 }, pan: -.4 }));
fs.writeFileSync('film/mix.json', JSON.stringify({ dur: DUR, vo, music, sfx: [
  s('wind', 0, .05, { a: { d: 3.6 }, wide: 1 }), ...adim, s('shimmer', T.donut + .05, .10, { wide: 1, a: { d: .7 } }),
  s('knock', T.takil + .24, .6, { a: { f: 240 } }), s('thud', T.takil + .25, .4), s('whoosh', T.ucus, .22, { a: { d: .6, f0: 500, f1: 1700 } }), s('slide', T.ucus + .06, .07, { a: { d: .72, f0: 620, f1: 1250 } }),
  s('thud', T.yuvar + .02, .55), s('boing', T.yuvar + .10, .22), s('rattle', T.yuvar + .22, .14, { a: { d: .5, n: 9 } }),
  s('boing', T.juno_bak + .50, .26, { a: { f: 240 } }), s('whoosh', T.juno_bak + .15, .10, { a: { d: .7 }, pan: .2 }), s('blink', T.juno_bak + .86, .10), s('boing', T.iskele - .02, .16, { a: { f: 280 }, pan: .3 }),
  s('rattle', T.iskele + .03, .30, { a: { d: .72, n: 15 }, rev: .15 }), s('whoosh', T.bende + .02, .08, { a: { d: .2 } }),
  s('whoosh', T.ayak - .10, .3, { a: { d: .28 } }), s('thud', T.ayak + .15, .8, { rev: .2 }), s('rattle', T.ayak + .19, .10, { a: { d: .35, n: 6 } }),
  s('boom', T.goz + .24, .6, { rev: .35, len: 2.2 }), s('drone', T.goz + .3, .17, { a: { d: T.el - T.goz + .1 }, wide: 1 }), s('heartbeat', T.goz + .55, .5), s('heartbeat', T.kenar + .28, .5), s('ting', T.kenar + .45, .06, { rev: .4 }), s('heartbeat', T.pip_goz + .12, .55),
  s('riser', T.pip_goz + .30, .44, { a: { d: T.el + .36 - T.pip_goz - .30 }, wide: 1 }), s('whoosh', T.kos, .34, { a: { d: .42, f0: 400, f1: 3200 }, wide: 1 }),
  s('impact', T.carpma + .05, 1.7, { rev: .3, len: 2.4, wide: 1 }), s('splash', T.patlama + .02, .42, { wide: 1, rev: .15 }), s('shimmer', T.patlama + .25, .14, { wide: 1, a: { d: 1.2, seed: 5 } }), s('ting', T.kahraman + .50, .16, { rev: .4 }),
  s('whoosh', T.kurtar - .05, .10, { a: { d: .22 } }), s('blink', T.isirik + .14, .16), s('blink', T.bos + .36, .13), s('blink', T.bos + .72, .13), s('knock', T.guzel + .06, .10, { a: { d: .1, f: 700 } }),
  s('whoosh', T.begen + .62, .30, { a: { d: .4, f0: 400, f1: 2600 } }), s('slide', T.yay - .05, .13, { a: { d: .95, f0: 1500, f1: 420 } }), s('plop', T.cup + .20, .55, { rev: .12 }), s('splash', T.cup + .21, .20, { a: { d: .8 }, wide: 1 }),
  s('plop', T.bak + .20, .10, { a: { d: .3 } }), s('blink', T.bak + .40, .12), s('blink', T.bak + .66, .12), s('blink', T.bak + .92, .12), s('ting', son('yuzbir') - .42, .10, { rev: .3, a: { d: 1.0, f: 1600 } })] }, null, 1)); console.log('film/mix.json', DUR.toFixed(2), 'sn');
