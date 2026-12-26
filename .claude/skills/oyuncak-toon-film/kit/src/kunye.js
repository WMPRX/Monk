// KUNYE: bir oyuncunun referans kareleri. araclar/kunye.py bunu kullanip tek sayfa yapar.
// t (sn, tam sayi): 0-3 dort yon, 4-7 pozlar, 8+ EXPR sirasiyla butun ifadeler
import * as THREE from 'three'; import { Stage, loadAssets, shotCam } from './stage.js'; import { toon, mesh, G } from './toon.js'; import { EXPR } from './character.js';
export const YON = [0, .75, 1.571, 3.1416];
export const POZ = [
  [{ ry: .25, hRx: .165, hRy: .70, hRz: .07, eR: 1.6, hLx: -.165, hLy: .70, hLz: .07, eL: 1.6, cR: .7, cL: .7, headR: .08 }, 'smug'],            // eller belde
  [{ ry: .55, hRx: .20, hRy: 1.12, hRz: .34, cR: .15, hLx: -.27, hLy: .70, headP: .03, fRx: .14, fLx: -.12 }, 'determined'],                  // uzat / isaret et
  [{ ry: -.3, lean: -.12, headR: -.10, hRx: .32, hRy: 1.34, hRz: .22, hLx: -.32, hLy: 1.34, hLz: .22, cR: 0, cL: 0, eR: 1, eL: 1, crouch: .1 }, 'shock'],   // saskinlik
  [{ ry: .85, lean: .30, twist: -.3, crouch: .22, hRx: .14, hRy: .98, hRz: .46, cR: 1, hLx: -.3, hLy: .78, hLz: -.16, cL: 1, fRx: .13, fRz: .26, fLx: -.12, fLz: -.26, fLy: .03, hem: -.8 }, 'angry']];   // atilma
export default async function kunye({ W, H, canvas }, yap) {
  const S = new Stage(W, H, canvas), A = await loadAssets(['tex_fabric', 'tex_wood', 'tex_plaster']), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(), c = yap(A), ad = Object.keys(EXPR); sc.add(c.root);
  const fon = '#d8d0ea'; sc.add(mesh(new THREE.PlaneGeometry(80, 80), toon({ color: fon, rim: 0 }), { ink: false, rot: [-Math.PI / 2, 0, 0] }), mesh(new THREE.PlaneGeometry(120, 70), toon({ color: fon, flat: 1 }), { ink: false, shadow: false, pos: [0, 10, -22] }));
  return { dur: 8 + ad.length, fps: 30, render(f) { const k = Math.round(f / 30), h = c.o.H; S.look('day', { vig: .06 }); S.shadowBox([0, h * .5, 0], 1.8); G.uL.value.set(-.5, .62, .6).normalize();
      if (k < 8) { const [p, e] = k < 4 ? [{ ry: YON[k] }, 'neutral'] : POZ[k - 4]; c.update(p, EXPR[e]); shotCam(cam, { at: [0, h * .62, h * 4.3], to: [0, h * .545, 0], fov: 18.5 }, 0); }
      else { const r = c.o.headR; c.update({ ry: .28 }, EXPR[ad[k - 8]]); const y = h - r; shotCam(cam, { at: [0, y + .02, r * 12], to: [0, y + r * .10, 0], fov: 17.5 }, 0); }
      S.sub(sc, cam, 0, 1); S.finish(); } };
}
