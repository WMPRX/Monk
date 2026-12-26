// KURGU LISTESI: [plan adi, saniye]. Hedef: medyan ~1.2 sn. 3 sn'yi gecen plan nadir ve bilincli olsun.
export const EDL = [['genis', 1.5], ['juno_yakin', 1.2], ['gale_omuz', 1.3], ['ayak', .6], ['goz', 1.1], ['carpma', .13], ['patlama', 1.1], ['gale_tepki', .9], ['juno_son', 1.6]];
export const SHOTS = (() => { let t = 0; return EDL.map(([id, d]) => { const s = { id, t0: Math.round(t * 30) / 30, d }; t += d; s.t1 = Math.round(t * 30) / 30; return s; }); })();
export const DUR = SHOTS.at(-1).t1 + .3;
