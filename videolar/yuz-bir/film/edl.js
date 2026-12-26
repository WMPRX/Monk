// "Yuz Bir": Juno ile Pip. Sira ve sureler: [plan, saniye]. Toplam 30.0 sn (0.3 sn kapanis dahil).
const timeline = E => { let t = 0; return E.map(([id, d]) => { const s = { id, t0: Math.round(t * 30) / 30, d }; t += d; s.t1 = Math.round(t * 30) / 30; return s; }); };
export const EDL = [['genis', 1.4], ['donut', 1.1], ['gurur', 1.9], ['takil', .5], ['ucus', .8], ['yuvar', .7], ['hayir', 1.35], ['juno_bak', 1.0], ['iskele', .75], ['deniz', 1.1], ['bende', 1.0], ['ayak', .5], ['goz', 1.05], ['kenar', .95], ['pip_goz', .6], ['kos', .4], ['el', .75], ['carpma', .13], ['patlama', .85], ['kahraman', 1.7], ['kurtar', 1.15], ['ver', 1.0], ['isirik', .85], ['bos', 1.02], ['guzel', 1.5], ['begen', 1.15], ['yay', .7], ['cup', .85], ['bak', 1.3], ['yuzbir', 1.65]];
export const SHOTS = timeline(EDL), DUR = SHOTS.at(-1).t1 + .3, T = Object.fromEntries(SHOTS.map(s => [s.id, s.t0]));
/** replik baslangiclari: hem miks hem dudak buradan okur */
export const VO = { p1: T.donut + .02, p2: T.hayir - .06, p3: T.deniz + .04, j1: T.bende + .16, p4: T.kurtar - .02, j2: T.guzel + .22, p5: T.begen - .02, j3: T.yuzbir + .28 };
