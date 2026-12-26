// SABLON FILM: gunduz dis mekan, iki karakter, stilin butun temel araclari (~9.4 sn). Kopyala, planlari degistir.
import * as THREE from 'three';
import { makeFilm } from 'kit/director.js'; import { loadAssets, shotCam } from 'kit/stage.js';
import { toon, mesh, binary, G } from 'kit/toon.js'; import { V, dir, smooth, lerp } from 'kit/geo.js';
import { EXPR, track, blink, talk } from 'kit/character.js'; import { Dust, Rings, Sparks, sprite, face } from 'kit/fx.js';
import * as SET from 'kit/sets.js'; import { cast } from './cast.js'; import { SHOTS } from './edl.js';

export default ({ W, H, canvas }) => makeFilm({ W, H, canvas, SHOTS, async build({ S, scene, cam, T }) {
  const A = await loadAssets(['tex_wood', 'tex_wood_dark', 'tex_stone', 'tex_plaster', 'tex_roof', 'tex_grass', 'tex_dirt', 'tex_cobble', 'tex_fabric', 'bg_harbour']);
  const env = await fetch('film/env.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));   // mix.py --env uretir (dudak senkronu)
  /* ---- set ---- */
  const M = SET.mats(A), sky = SET.panorama(A.bg_harbour, 40, 34, -7); scene.add(sky);
  const g = new THREE.PlaneGeometry(60, 40); scene.add(mesh(g, toon({ color: '#ecdcd6', map: A.cobble, tri: 1, scale: .42, rim: 0 }), { ink: false, rot: [-Math.PI / 2, 0, 0], pos: [0, 0, -8] }));
  const ev = SET.cottage(M); ev.position.set(-3.6, 0, -3.4); ev.rotation.y = .45; const ev2 = SET.cottage(M, { w: 4.2, h: 2.6 }); ev2.position.set(4.4, 0, -4.6); ev2.rotation.y = -.5; const cit = SET.fence(12, M); cit.position.set(-1.1, 0, -4.6);
  const fici = SET.barrel(M); fici.position.set(2.1, 0, -.9); const agac = SET.tree(A, 1.7, 5); agac.position.set(1.0, 0, -6.2); scene.add(ev, ev2, cit, fici, agac, SET.bunting([-2.6, 3.1, -1.6], [3.0, 3.4, -2.6], 16, .6));
  /* ---- oyuncular, efektler ---- */
  const { juno: K, gale: U } = cast(A); scene.add(K.root, U.root); K.headM.uniforms.uEyeKeep.value = 1; for (const c of [K, U]) binary(c.root);   // uEyeKeep: S/B'de goz renkli kalir
  const toz = new Dust(16), halka = new Rings('#ffffff', 3), kiv = new Sparks(40, '#ffe39a'), isik = sprite('glow', '#ffe9ad', { add: true, order: 8 }); scene.add(toz.g, halka.g, kiv.g, isik);
  const Kp = { x: -.62, z: .2, ry: .75 }, Up = { x: .78, z: .1, ry: -.75 };                      // sahne isaretleri: juno solda, gale sagda (180 derece cizgisi)
  const yuz = (p, t) => ({ ...p, headR: (p.headR ?? 0) + .012 * Math.sin(t * 2.1), headP: (p.headP ?? 0) + .012 * Math.sin(t * 1.7 + 1) });   // tutuslarda kafa hafif yuzer
  const gun = (o = {}, L) => { S.look('day', o); if (L) G.uL.value.set(...L).normalize(); S.shadowBox([0, 1, 0], 2.8); };
  const SES = (id, E, t) => env[id] ? talk(E, t + T[id], env[id], T[id] + .08) : E;               // ses id'si = plan adi ise otomatik dudak
  return {
    blur: { ayak: 6, carpma: 1, patlama: 6, gale_tepki: 4 },
    reset() { K.root.visible = U.root.visible = true; toz.at(-1); halka.at(-1); kiv.at(-1, cam); isik.visible = false; K.update(Kp, EXPR.neutral); U.update(Up, EXPR.neutral); },
    shots: {
      genis(t) { gun(); S.shadowBox([0, 1.5, -1.5], 6); K.update(yuz(Kp, t), EXPR.calm); U.update(yuz({ ...Up, hRx: .2, hRy: .8, hRz: .2 }, t), EXPR.neutral); shotCam(cam, { at: [-.6, 1.0, 6.6], to: [.1, 1.50, 0], fov: 36, push: .035 }, t); },
      juno_yakin(t) { gun({}, [-.62, .52, .58]); K.update(yuz(track([[0, Kp], [.08, { ...Kp, ry: .5, headR: .07 }]], t), t), SES('juno_yakin', { ...EXPR.determined, gx: .35, blink: blink(t, [.9]) }, t)); shotCam(cam, { at: [-.35, 1.0, 1.75], to: [-.62, .95, .2], fov: 28, push: .04 }, t); },
      gale_omuz(t) { gun(); U.update(yuz(track([[0, Up], [.1, { ...Up, headP: .05, hRx: .36, hRy: 1.2, hRz: .3, cR: .1, hLx: -.36, hLy: 1.2, hLz: .3, cL: .1 }]], t), t), SES('gale_omuz', { ...EXPR.shock, mouth: 'line', gx: -.4, gy: -.2, sweat: smooth(.4, .9, t) }, t)); shotCam(cam, { at: [-1.2, 1.16, 1.75], to: [.45, 1.46, .1], fov: 34, push: .025 }, t); },
      ayak(t) { gun({}, [-.6, .4, .7]); const h = t < .16 ? .4 * (1 - (t / .16) ** 2) : 0; U.root.visible = false; K.update({ ...Kp, y: h, crouch: t > .16 ? .3 * Math.exp(-(t - .16) * 7) : 0, fRx: .14, fLx: -.14 }, EXPR.determined); toz.g.position.set(Kp.x, 0, Kp.z); toz.at(t - .16, cam, .7); shotCam(cam, { at: [-.2, .12, 1.5], to: [-.62, .16, .2], fov: 26, shake: .5, shakeT: .16 }, t); },
      goz(t) { gun({ vig: .34 }, [-.80, .58, .16]); G.uMono.value = smooth(.18, .24, t); U.root.visible = false; K.update({ ...Kp, ry: 0 }, { ...EXPR.determined, top: .25 }); shotCam(cam, { at: [-.62, .96, 1.02], to: [-.62, .94, .2], fov: 24, push: .06 }, t); },
      carpma(t) { gun(); sky.visible = true; G.uBin.value = 1; S.fx.impact = t < .066 ? 1 : 2; S.fx.seed = Math.floor(t * 30); poz(1); shotCam(cam, { at: [-.4, .8, 3.0], to: [.05, 1.05, 0], fov: 34, roll: -.07 }, t); },
      patlama(t) { gun({ bloom: .5 }); poz(1, t); S.fx.flash = .9 * Math.exp(-t * 14); S.fx.radial = .5 * Math.exp(-t * 7); halka.g.position.set(.05, .03, .2); halka.at(t, 2.6); kiv.g.position.set(.05, 1.0, .25); kiv.at(t, cam, 1.3); toz.g.position.set(.05, 0, .2); toz.at(t, cam, 1.5); isik.visible = true; isik.position.set(.05, 1.0, .25); face(isik, cam); isik.scale.setScalar(2.6 * Math.exp(-t * 3)); shotCam(cam, { at: [-.7, .7, 5.0], to: [.05, 1.15, 0], fov: 34, push: -.05, shake: 1 }, t); },
      gale_tepki(t) { gun(); U.update(yuz(track([[0, { ...Up, headP: -.1 }], [.06, { ...Up, lean: -.12, headP: .1, headR: -.08, hLx: -.3, hLy: 1.3, hLz: .25, hRx: .3, hRy: 1.3, hRz: .25, cL: 0, cR: 0 }]], t), t), SES('gale_tepki', { ...EXPR.shock, gx: -.3 }, t)); shotCam(cam, { at: [.1, 1.55, 2.1], to: [.78, 1.66, .1], fov: 31, push: .05 }, t); },
      juno_son(t) { gun({}, [-.62, .52, .58]); K.update(yuz(track([[0, { ...Kp, ry: .5 }], [.12, { ...Kp, ry: .4, headR: .12, hRx: .165, hRy: .70, hRz: .07, hLx: -.165, hLy: .70, hLz: .07, eR: 1.6, eL: 1.6, cR: .7, cL: .7 }]], t), t), SES('juno_son', { ...EXPR.smug, gx: lerp(.4, 0, smooth(.8, .95, t)), blink: blink(t, [1.15]) }, t)); shotCam(cam, { at: [-.3, 1.0, 2.0], to: [-.62, .92, .2], fov: 28, push: .03 }, t); },
    },
  };
  function poz(k, t = 0) { K.update({ ...Kp, x: -.55, lean: .25, twist: -.3, hRx: .12, hRy: .98, hRz: .52 * k, cR: 1, fRz: .22, fLz: -.18 }, EXPR.angry); U.update({ ...Up, x: .85 + .5 * (1 - Math.exp(-t * 6)), lean: -.25, headP: -.1, hRx: .4, hRy: 1.3, hLx: -.4, hLy: 1.3, cR: 0, cL: 0 }, EXPR.shock); }
} });
