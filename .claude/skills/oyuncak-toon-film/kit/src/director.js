// Shot runner: turns an edit list + one function per shot into a film the renderer can step through.
// Resets every per-shot effect before each sub-frame, so a shot can never leak its mono/flash/key light into the next one.
import * as THREE from 'three'; import { Stage } from './stage.js'; import { G } from './toon.js';

/** EDL [[id, seconds], ...] -> shots snapped to whole frames */
export function timeline(EDL, fps = 30) { let t = 0; const S = EDL.map(([id, d]) => { const s = { id, t0: Math.round(t * fps) / fps, d }; t += d; s.t1 = Math.round(t * fps) / fps; return s; }); return S; }

/**
 * makeFilm({ W, H, canvas, SHOTS, tail, build })
 * build({ S, scene, cam, G, T }) must return { shots: {id(t, T0){...}}, reset(){...}, after(T0, id){...}, blur: {id: n} }
 *   shots[id](t)  pose everything for local time t (seconds). Must be a pure function of t.
 *   reset()       hide props, park characters: runs before every sub-frame
 *   after()       things that always run (motes, practical lights)
 *   blur          ghosts per shot: 3 = talk, 4 = gesture, 6 = hit/run, 1 = impact frame
 */
export async function makeFilm({ W, H, canvas, SHOTS, tail = .3, fps = 30, shutter = .5, build }) {
  const S = new Stage(W, H, canvas), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, W / H, .02, 400), T = Object.fromEntries(SHOTS.map(s => [s.id, s.t0]));
  const F = await build({ S, scene, cam, G, T });
  for (const s of SHOTS) if (!F.shots[s.id]) throw Error('EDL shot without a function: ' + s.id);
  return { dur: SHOTS.at(-1).t1 + tail, fps, render(f, force) {
    const T0 = f / fps, sh = SHOTS.find(s => T0 < s.t1 - 1e-6) ?? null, N = force || (F.blur?.[sh?.id] ?? 3);
    for (let i = 0; i < N; i++) {
      Object.assign(S.fx, { flash: 0, fade: sh ? 0 : 1, impact: 0, radial: 0, lines: 0, glow: 0 }); G.uMono.value = 0; G.uBin.value = 0;
      F.reset?.(); if (sh) F.shots[sh.id](Math.max(0, T0 - sh.t0 + i / N * shutter / fps), T0); F.after?.(T0, sh?.id);
      S.sub(scene, cam, i, N);
    }
    S.finish();
  } };
}
