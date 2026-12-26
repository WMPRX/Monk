// The drawn face: a 2D anime face painted on a canvas and wrapped on the ball head. Units are DEGREES on the sphere.
import * as THREE from 'three';
export const FACE_R = 1.15;               // radians covered from centre to canvas edge
const DEG = Math.PI / 180;

/** Expression presets. Mix them, override any field. */
export const EXPR = {
  neutral:  { open: 1, top: 0, brow: 0, browY: 0, mouth: 'line', mo: 0 },
  calm:     { open: .92, top: 0, brow: .05, browY: 0, mouth: 'smile', mo: 0 },
  determined:{ open: .88, top: .35, brow: .75, browY: -2, mouth: 'line', mo: 0 },
  angry:    { open: .84, top: .6, brow: 1.1, browY: -3.5, mouth: 'grit', mo: .5, pupil: .85 },
  happy:    { open: 1.03, top: -.1, brow: -.15, browY: 2.5, mouth: 'smile', mo: 0, blush: 1 },
  laugh:    { closed: 'up', brow: -.2, browY: 3, mouth: 'D', mo: 1, blush: 1 },
  smug:     { open: .66, top: .1, brow: .3, browY: 1.5, browL: 3, mouth: 'smirk', mo: 0 },
  sad:      { open: .9, top: -.45, brow: -.85, browY: 0, mouth: 'frown', mo: 0, wet: 1 },
  cry:      { open: .88, top: -.5, brow: -1, browY: .5, mouth: 'wavy', mo: .4, wet: 1, tear: 1 },
  shock:    { open: 1.22, top: -.1, brow: -.25, browY: 5, mouth: 'o', mo: .8, pupil: .62, iris: .72 },
  blank:    { open: .74, top: 0, brow: 0, browY: 1, mouth: 'line', mo: 0, dead: 1 },
  sleep:    { closed: 'down', brow: -.1, browY: 0, mouth: 'line', mo: 0 },
  wince:    { closed: 'wince', brow: .9, browY: -3, mouth: 'grit', mo: .6 },
};
export const LOOK = {
  eye: '#8a4b1e', eyeLow: '#e0a45a', skin: '#ffd9c2', inkC: '#1c0f1a', brow: '#3a2220', browW: 1, eyeW: 15, eyeH: 24, eyeX: 21, eyeY: -5,
  lash: 1, freckles: 0, mark: null, wrinkles: 0, blushC: '#f0705f', baseBlush: .35, nose: 1, mouthY: -31, scar: null,
};

export class Face {
  constructor(look = {}, size = 1024) {
    this.look = { ...LOOK, ...look }; this.cv = Object.assign(document.createElement('canvas'), { width: size, height: size });
    this.g = this.cv.getContext('2d'); this.tex = new THREE.CanvasTexture(this.cv); this.tex.premultiplyAlpha = true;
    this.tex.anisotropy = 8; this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.key = ''; this.reflect = null;
  }
  /** p: expression fields + gx,gy (-1..1 gaze), blink 0..1, sweat 0..1, tearY 0..1 */
  draw(p) {
    const key = JSON.stringify(p) + (this.reflect ? 'r' + (this.reflectK ?? 1) : ''); if (key === this.key) return; this.key = key;
    const g = this.g, S = this.cv.width, k = S / (2 * FACE_R / DEG), L = this.look;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, S); g.setTransform(k, 0, 0, -k, S / 2, S / 2); g.lineCap = g.lineJoin = 'round';
    const blush = L.baseBlush + (p.blush ?? 0) * .5;
    if (blush > 0) for (const s of [-1, 1]) { const x = s * (L.eyeX + 7), y = L.eyeY - L.eyeH * .5 - 3.5, r = g.createRadialGradient(x, y, 0, x, y, 8.5);
      r.addColorStop(0, rgba(L.blushC, .55 * blush)); r.addColorStop(1, rgba(L.blushC, 0)); g.fillStyle = r; g.beginPath(); g.ellipse(x, y, 9, 6, 0, 0, 7); g.fill();
      if ((p.blush ?? 0) > .4) { g.strokeStyle = rgba('#c8392f', .6 * p.blush); g.lineWidth = .5; for (const d of [-2, 0, 2]) line(g, x + d - .7, y - 1.4, x + d + .7, y + 1.4); } }
    if (L.freckles) { g.fillStyle = rgba('#a8623c', .6); for (const s of [-1, 1]) for (const [a, b] of [[14, -18], [18, -20.5], [22, -18.2], [16.5, -22.5], [21, -22.5]]) dot(g, s * a, b, .62); }
    if (L.mark) { const [x, y, r = 1.6, c = '#5a2a1c'] = L.mark; g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }   // star-shaped beauty mark [x, y, r, colour]
    if (L.wrinkles) { g.strokeStyle = rgba('#8a4a35', .45 * L.wrinkles); g.lineWidth = .45;
      for (const s of [-1, 1]) { for (const a of [-4, 0, 4]) line(g, s * (L.eyeX + 14.5), L.eyeY + a * .8, s * (L.eyeX + 18.5), L.eyeY + a * 1.5); arc3(g, s * 10, -17, s * 14, -22, s * 14, -28); }
      arc3(g, -13, 25, 0, 28, 13, 25); arc3(g, -9, 29.5, 0, 32, 9, 29.5); }
    for (const s of [-1, 1]) this.eye(g, s, p);
    // nose: a single tick
    if (L.nose) { g.strokeStyle = rgba('#9a4a3a', .75); g.lineWidth = .8; arc3(g, -.9, -19.2, .2, -20.6, 1.3, -19.4); }
    this.mouth(g, p);
    if (p.sweat) { const y = 22 - 9 * p.sweat; drop(g, 33, y, 3.4, '#bfe4ff'); }
    if (L.scar) { g.strokeStyle = rgba('#9c2f2a', .8); g.lineWidth = .9; line(g, ...L.scar); }
    this.tex.needsUpdate = true;
  }
  eye(g, s, p) {
    const L = this.look, w = L.eyeW, h = L.eyeH, cx = s * L.eyeX, cy = L.eyeY; g.save(); g.translate(cx, cy);
    const bl = p.blink ?? 0, open = (p.open ?? 1) * (1 - bl), side = s;           // +x is outer for s=1
    g.scale(side, 1);                                                              // draw as the +x eye, mirrored
    const outer = 1, ink = L.inkC;
    // brow
    const by = Math.max(h * .5, 7) + (L.browGap ?? 7) + (p.browY ?? 0) + (s > 0 ? (p.browL ?? 0) : 0) - bl * 1.2, a = (p.brow ?? 0) * 4.6;
    g.fillStyle = L.brow; const bw = L.browW * 1.25; g.beginPath(); g.moveTo(-w * .62, by - a * .62); g.quadraticCurveTo(0, by + 2.4 + a * .12 + bw, w * .92, by + a * .72);
    g.quadraticCurveTo(0, by + 1.2 - bw * .7, -w * .62, by - a * .62 - bw * 1.25); g.closePath(); g.fill();
    if (p.closed || open < .12) {                                                  // closed: one confident brush arc
      g.strokeStyle = ink; g.lineWidth = 1.7; const c = p.closed ?? 'down';
      if (c === 'up') arc3(g, -w * .55, -2.5, 0, 6.5, w * .55, -2.5);
      else if (c === 'wince') { line(g, -w * .45, 0, w * .5, 4.2); line(g, -w * .45, 0, w * .5, -3.4); }
      else { arc3(g, -w * .56, -1.6, 0, -7.2, w * .6, -.8); if (L.lash) { g.lineWidth = 1; line(g, w * .6, -.8, w * .78, .9); } }
      g.restore(); return; }
    const hh = h * .5, ww = w * .5, top = hh * (open > 1 ? open : 2 * open - 1), sl = (p.top ?? 0) * 3.4;    // lid height & slant (inner down = +)
    const lid = x => { const u = x / ww; return Math.min(top, 99) * Math.sqrt(Math.max(0, 1 - u * u * .86)) + (u * sl * .5) - Math.max(0, sl) * .12; };
    const lidPath = () => { for (let i = 0; i <= 16; i++) { const x = -ww + w * i / 16; i ? g.lineTo(x, lid(x)) : g.moveTo(x, lid(x)); } };
    g.save(); g.beginPath(); lidPath(); g.lineTo(ww, 0); g.bezierCurveTo(ww * 1.02, -hh * .75, ww * .5, -hh * 1.02, 0, -hh * 1.02); g.bezierCurveTo(-ww * .5, -hh * 1.02, -ww * 1.02, -hh * .75, -ww, 0); g.closePath(); g.clip();
    g.fillStyle = '#fffdf8'; g.fillRect(-ww * 1.3, -hh * 1.4, w * 1.4, h * 1.8);
    g.fillStyle = rgba('#8b7bb0', .32); g.beginPath(); lidPath(); for (let i = 16; i >= 0; i--) { const x = -ww + w * i / 16; g.lineTo(x, lid(x) - h * .16); } g.fill();     // lid shadow on sclera
    const iS = p.iris ?? 1, iw = ww * .86 * iS, ih = hh * .93 * iS, ix = (p.gx ?? 0) * ww * .42 * side, iy = (p.gy ?? 0) * hh * .22 - hh * .03;
    g.save(); g.translate(ix, iy); g.beginPath(); g.ellipse(0, 0, iw, ih, 0, 0, 7); g.fillStyle = ink; g.fill();
    g.beginPath(); g.ellipse(0, 0, iw * .88, ih * .92, 0, 0, 7); g.clip();
    const gr = g.createLinearGradient(0, ih, 0, -ih); gr.addColorStop(0, shade(L.eye, .28)); gr.addColorStop(.45, L.eye); gr.addColorStop(1, L.eyeLow); g.fillStyle = gr; g.fillRect(-iw, -ih, iw * 2, ih * 2);
    if (this.reflect && !p.dead) { g.save(); g.globalAlpha = this.reflectK ?? 1; g.scale(side, -1); const q = ih * 2.1; g.drawImage(this.reflect, -q * .5, -q * .5, q, q); g.restore(); }
    g.strokeStyle = rgba(shade(L.eyeLow, 1.35), .5); g.lineWidth = .32; for (let i = 0; i < 26; i++) { const t = Math.PI * (1.08 + .84 * i / 25), r0 = .52 + .12 * ((i * 7) % 5) / 5; line(g, Math.cos(t) * iw * r0, Math.sin(t) * ih * r0, Math.cos(t) * iw * .9, Math.sin(t) * ih * .92); }
    const pu = p.pupil ?? 1; if (!this.reflect || p.dead) { g.fillStyle = shade(L.eye, .13); g.beginPath(); g.ellipse(0, ih * .04, iw * .46 * pu, ih * .5 * pu, 0, 0, 7); g.fill(); }
    const tg = g.createLinearGradient(0, ih, 0, 0); tg.addColorStop(0, rgba(ink, .85)); tg.addColorStop(1, rgba(ink, 0)); g.fillStyle = tg; g.fillRect(-iw, 0, iw * 2, ih);
    g.restore();
    if (!p.dead) { g.save(); g.translate(ix, iy); g.fillStyle = '#fff'; const hx = -iw * .34 * side; g.beginPath(); g.ellipse(hx, ih * .4, iw * .3, ih * .22, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(-hx * 1.15, -ih * .32, iw * .15, ih * .11, 0, 0, 7); g.fill();
      if (p.wet) { g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-hx * .2, -ih * .74, iw * .5, ih * .1, 0, 0, 7); g.fill(); } g.restore(); }
    g.restore();
    // upper lash: thick tapered stroke with an outer flick
    g.fillStyle = ink; g.beginPath(); g.moveTo(-ww * 1.04, lid(-ww) - .8);
    for (let i = 0; i <= 16; i++) { const x = -ww * 1.04 + w * 1.04 * i / 16, u = i / 16; g.lineTo(x, lid(Math.max(-ww, Math.min(ww, x))) + .5 + 1.35 * Math.sin(Math.PI * (.12 + .75 * u))); }
    if (L.lash) { g.quadraticCurveTo(ww * 1.22, lid(ww) + .2, ww * 1.42, lid(ww) - 2.6); g.quadraticCurveTo(ww * 1.12, lid(ww) - .9, ww * .98, lid(ww * .98) - 1.3); }
    for (let i = 16; i >= 0; i--) { const x = -ww * 1.0 + w * .98 * i / 16; g.lineTo(x, lid(x) - .35); } g.closePath(); g.fill();
    g.strokeStyle = ink; g.lineWidth = .95; arc3(g, ww * .3, -hh * 1.1, ww * .82, -hh * .98, ww * 1.02, -hh * .52);                      // lower-outer lash tick
    g.strokeStyle = rgba('#7a4238', .5); g.lineWidth = .6; arc3(g, -ww * .5, lid(-ww * .5) + 4.2, ww * .3, lid(ww * .3) + 5.2, ww * 1.05, lid(ww) + 3.6); // crease
    if (p.tear) { drop(g, ww * .35, -hh - 3.5 - 9 * (p.tearY ?? .2), 2.6, '#e8f6ff'); }
    g.restore();
  }
  mouth(g, p) {
    const L = this.look, y = L.mouthY, o = p.mo ?? 0, ink = L.inkC; g.save(); g.translate(0, y); g.strokeStyle = ink; g.lineWidth = 1.15;
    const cav = path => { g.save(); path(); g.fillStyle = '#6d1a22'; g.fill(); g.clip(); g.fillStyle = '#e0695f'; g.beginPath(); g.ellipse(0, -3.8 - 3.4 * o, 4.4, 3.2, 0, 0, 7); g.fill(); g.restore(); path(); g.lineWidth = .95; g.stroke(); };
    switch (p.mouth) {
      case 'smile': arc3(g, -4.2, .8, 0, -2.2, 4.2, .8); break;
      case 'smirk': arc3(g, -3.6, -.6, 1.2, -2.2, 5, 1.7); break;
      case 'frown': arc3(g, -3.8, -1, 0, 1.5, 3.8, -1); break;
      case 'wavy': g.beginPath(); for (let i = 0; i <= 24; i++) { const x = -4.6 + 9.2 * i / 24; g.lineTo(x, .7 * Math.sin(i * 1.05)); } g.stroke(); break;
      case 'o': cav(() => { g.beginPath(); g.ellipse(0, -.5, 1.8 + 1.5 * o, 1.6 + 3.6 * o, 0, 0, 7); }); break;
      case 'a': cav(() => { const h = 1.6 + 5 * o; g.beginPath(); g.moveTo(-3.8, .8); g.quadraticCurveTo(0, 1.7, 3.8, .8); g.bezierCurveTo(3.4, -h, -3.4, -h, -3.8, .8); g.closePath(); }); break;
      case 'e': cav(() => { const h = 1.2 + 2.2 * o; g.beginPath(); g.moveTo(-4.4, .7); g.quadraticCurveTo(0, 1.1, 4.4, .7); g.bezierCurveTo(3.6, -h, -3.6, -h, -4.4, .7); g.closePath(); }); break;
      case 'D': cav(() => { const h = 3 + 7.5 * o; g.beginPath(); g.moveTo(-6.4, 1.4); g.quadraticCurveTo(0, .1, 6.4, 1.4); g.bezierCurveTo(5.6, -h, -5.6, -h, -6.4, 1.4); g.closePath(); });
        g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(-5.3, .8); g.quadraticCurveTo(0, -.1, 5.3, .8); g.lineTo(4.6, -1.1); g.quadraticCurveTo(0, -1.9, -4.6, -1.1); g.fill(); break;
      case 'grit': { const w = 4.6, h = 1.6 + 1.3 * o; g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(-w, -h, w * 2, h * 2, .7); g.fill(); g.lineWidth = .9; g.stroke(); g.lineWidth = .5; line(g, -w, 0, w, 0); for (const x of [-2.3, 0, 2.3]) line(g, x, -h, x, h); break; }
      default: line(g, -2.8, 0, 2.8, 0);
    } g.restore();
  }
}
/** Blend two expressions; discrete fields (mouth/closed) switch at the midpoint. */
export function mixExpr(a, b, t) { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k];
  if (typeof x === 'number' || typeof y === 'number') { const d = k === 'open' || k === 'pupil' || k === 'iris' ? 1 : 0; o[k] = (x ?? d) + ((y ?? d) - (x ?? d)) * t; } else { const v = t < .5 ? x : y; if (v !== undefined) o[k] = v; } } return o; }
function line(g, a, b, c, d) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
function arc3(g, a, b, c, d, e, f) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); }
function dot(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function drop(g, x, y, r, c) { g.save(); g.translate(x, y); g.fillStyle = c; g.strokeStyle = 'rgba(70,110,170,.75)'; g.lineWidth = .4; g.beginPath(); g.moveTo(0, r * 1.7); g.bezierCurveTo(r * .3, r * .7, r, .2 * r, r * .9, -r * .35); g.arc(0, -r * .35, r * .9, 0, -Math.PI, true); g.bezierCurveTo(-r, .2 * r, -r * .3, r * .7, 0, r * 1.7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; dot(g, -r * .3, -r * .3, r * .26); g.restore(); }
export function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
export function rgba(c, a) { const [r, g, b] = c[0] === '#' ? hex(c) : c.match(/\d+/g).map(Number); return `rgba(${r},${g},${b},${a})`; }
export function shade(c, k) { const [r, g, b] = hex(c).map(v => Math.min(255, Math.round(v * k))); return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join(''); }
