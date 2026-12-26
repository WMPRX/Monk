// Edit list: [id, seconds]. Cuts are the rhythm: ~1.1 s average, holds only for the joke.
export const EDL = [['ext_out', 1.5], ['dede_shock', 1.6], ['lamp_smoke', .8], ['panic', 1.75], ['boots', .6], ['defne_a', .95], ['defne_b', 1.15], ['neyle', .95], ['star_hand', 1.25], ['eye', 1.1], ['duel', 1.2], ['dede_eye', .65], ['touch', .85], ['impact', .13], ['burst', 1.0], ['ext_beam', 1.6], ['glow', 1.0], ['nasil_a', 1.2], ['nasil_b', 1.25], ['smug', 1.6], ['button', .85], ['blank', 1.75]];
export const SHOTS = (() => { let t = 0; return EDL.map(([id, d]) => { const s = { id, t0: Math.round(t * 30) / 30, d }; t += d; s.t1 = Math.round(t * 30) / 30; return s; }); })();
export const DUR = SHOTS.at(-1).t1 + .3;
