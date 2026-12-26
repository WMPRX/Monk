// Renderer: own shadow map -> N sub-frame accumulation (stepped "ghost" motion blur) -> grade/bloom/vignette/impact pass.
import * as THREE from 'three';
import { G, LAYER } from './toon.js';

export const LOOKS = {   // key direction, lit, shade, grade. L points TO the light.
  day:     { L: [-.62, .62, .48], lit: [1.03, .99, .93], shade: [.62, .53, .74], bounce: [.10, .07, .05], sat: 1.08, gain: [1.02, 1.0, .97], lift: [.012, .006, .02], bloom: .30, vig: .17 },
  interior:{ L: [-.80, .48, .36], lit: [.93, .865, .80], shade: [.50, .39, .54], bounce: [.12, .07, .05], sat: 1.0, gain: [1.0, .975, .98], lift: [.03, .018, .035], bloom: .34, vig: .20 },
  sunset:  { L: [-.75, .36, .55], lit: [1.08, .93, .83], shade: [.58, .44, .62], bounce: [.12, .06, .06], sat: .98, gain: [1.01, .98, .97], lift: [.02, .005, .02], bloom: .36, vig: .20 },
  night:   { L: [.55, .70, .46], lit: [.86, .90, 1.10], shade: [.36, .36, .62], bounce: [.03, .04, .09], sat: .98, gain: [.97, .97, 1.04], lift: [.015, .018, .05], bloom: .40, vig: .20 },
  storm:   { L: [-.6, .66, .44], lit: [.84, .88, .98], shade: [.40, .38, .56], bounce: [.04, .04, .07], sat: .92, gain: [.98, 1, 1.03], lift: [.01, .012, .03], bloom: .28, vig: .28 },
};
const FSV = `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const fs = (frag, u) => new THREE.ShaderMaterial({ vertexShader: FSV, fragmentShader: 'precision highp float; varying vec2 v;\n' + frag, uniforms: u, depthTest: false, depthWrite: false });

export class Stage {
  constructor(W = 1920, H = 1080, canvas) {
    this.W = W; this.H = H; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.setSize(W, H, false); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; THREE.ColorManagement.enabled = false; G.uRes.value.set(W, H);
    const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    this.main = rt(W, H, { depthBuffer: true, samples: 4 }); this.acc = rt(W, H); this.b1 = rt(W >> 2, H >> 2); this.b2 = rt(W >> 2, H >> 2); this.b3 = rt(W >> 4, H >> 4); this.b4 = rt(W >> 4, H >> 4);
    this.sm = new THREE.WebGLRenderTarget(2048, 2048, { depthTexture: new THREE.DepthTexture(2048, 2048, THREE.UnsignedIntType) }); this.sm.depthTexture.minFilter = this.sm.depthTexture.magFilter = THREE.NearestFilter;
    G.uSM.value = this.sm.depthTexture; this.sc = new THREE.OrthographicCamera(-4, 4, 4, -4, .1, 60); this.sc.layers.set(LAYER.MAIN); this.dm = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false });
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.q); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const T = () => ({ value: null });
    this.mAdd = fs(`uniform sampler2D t; uniform float k; void main(){ gl_FragColor=vec4(texture2D(t,v).rgb*k,1.); }`, { t: T(), k: { value: 1 } }); this.mAdd.blending = THREE.CustomBlending; this.mAdd.blendSrc = this.mAdd.blendDst = THREE.OneFactor; this.mAdd.transparent = true;
    this.mBright = fs(`uniform sampler2D t; uniform float th; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++) for(int j=0;j<4;j++) c+=min(texture2D(t,v+(vec2(i,j)-1.5)*uP).rgb,vec3(3.)); c/=16.; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(th,th+.35,l),1.); }`.replace('uniform float th;', 'uniform float th; uniform vec2 uP;'), { t: T(), th: { value: .86 }, uP: { value: new THREE.Vector2(1 / W, 1 / H) } });
    this.mBlur = fs(`uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,v).rgb*.1964; float w[4]; w[0]=.1745; w[1]=.1217; w[2]=.0666; w[3]=.0389; for(int i=0;i<4;i++){ vec2 o=d*(float(i)+1.)*1.35; c+=(texture2D(t,v+o).rgb+texture2D(t,v-o).rgb)*w[i]; } gl_FragColor=vec4(c,1.); }`, { t: T(), d: { value: new THREE.Vector2() } });
    this.fx = { flash: 0, flashC: [1, .98, .93], fade: 0, impact: 0, radial: 0, radC: [.5, .5], lines: 0, seed: 0, bars: 0, glow: 0, glowC: [1, .8, .4], glowP: [.5, .5] };
    const u = this.U = { t: T(), b: T(), bb: T(), sat: { value: 1 }, gain: { value: new THREE.Vector3(1, 1, 1) }, lift: { value: new THREE.Vector3() }, bloom: { value: .3 }, vig: { value: .35 }, flash: { value: 0 }, fc: { value: new THREE.Vector3(1, 1, 1) }, fade: { value: 0 }, imp: { value: 0 }, rad: { value: 0 }, rc: { value: new THREE.Vector2(.5, .5) }, lines: { value: 0 }, seed: { value: 0 }, asp: { value: W / H }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, glow: { value: 0 }, gc: { value: new THREE.Vector3() }, gp: { value: new THREE.Vector2() } };
    this.mPost = fs(`uniform sampler2D t,b,bb; uniform float sat,bloom,vig,flash,fade,imp,rad,lines,seed,asp,glow; uniform vec3 gain,lift,fc,gc; uniform vec2 rc,px,gp;
      float h(float n){ return fract(sin(n*91.17+seed*7.31)*43758.5); } float h2(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23))+seed)*43758.5); }
      void main(){ vec2 u=v; vec3 c; if(rad>0.){ c=vec3(0.); for(int i=0;i<14;i++){ c+=texture2D(t,mix(u,rc,rad*float(i)/14.)).rgb; } c/=14.; } else c=texture2D(t,u).rgb;
        vec3 g=texture2D(b,u).rgb*.6+texture2D(bb,u).rgb*.8; c=c+g*bloom*(1.-.35*c);
        c=mix(c,texture2D(b,u).rgb*0.+c,1.); float y=dot(c,vec3(.3,.55,.15)); c=mix(vec3(y),c,sat); c=c*gain+lift*(1.-min(c,1.)); c=mix(c,.8+(1.-exp(-(c-.8)*3.2))*.2,step(.8,c)); c=clamp(c,0.,1.); c=mix(c,c*c*(3.-2.*c),.22);
        if(glow>0.){ float d=length((u-gp)*vec2(asp,1.)); c+=gc*glow*exp(-d*2.6); }
        if(imp>0.){ float bw=step(.5,dot(texture2D(t,u).rgb,vec3(.33))); float a=atan(u.y-rc.y,(u.x-rc.x)*asp), r=length((u-rc)*vec2(asp,1.)); float f=a*30.,k=floor(f); float wd=.12+.38*h(k+5.); float ln=step(.45,h(k))*step(abs(fract(f)-.5),wd*smoothstep(.18,.9,r))*step(.24+.30*h(k+3.),r);
          bw=max(bw,ln); if(imp>1.5) bw=1.-bw; c=mix(c,vec3(bw)*vec3(1.,.985,.96)+vec3(.015,.0,.02),min(imp,1.)); }
        if(lines>0.){ float a=atan(u.y-rc.y,(u.x-rc.x)*asp), r=length((u-rc)*vec2(asp,1.)); float k=floor(a*52.),f=fract(a*52.); float w=step(.60,h(k))*smoothstep(.5,.1,abs(f-.5))*smoothstep(.42+.4*h(k+9.),.95+.3*h(k+2.),r); c=mix(c,vec3(1.,.99,.95),w*lines); }
        vec2 q=(v-.5)*vec2(1.,.92); float vg=smoothstep(.28,.80,length(q)); c*=1.-vig*vg*1.35;
        c+=(h2(v*913.)-.5)*.012; c=mix(c,fc,clamp(flash,0.,1.)); c*=1.-fade; gl_FragColor=vec4(c,1.); }`, u);
    this.look('day');
  }
  look(n, over = {}) { const l = this.L = { ...(typeof n === 'string' ? LOOKS[n] : n), ...over }; G.uL.value.set(...l.L).normalize(); G.uLit.value.setRGB(...l.lit); G.uShade.value.setRGB(...l.shade); G.uBounce.value.setRGB(...l.bounce); G.uRimK.value = l.rim ?? 1; G.uFogK.value = 0; G.uP0.value.w = 0; G.uP1.value.w = 0; const u = this.U; u.sat.value = l.sat; u.gain.value.set(...l.gain); u.lift.value.set(...l.lift); u.bloom.value = l.bloom; u.vig.value = l.vig; return this; }
  /** Aim the shadow camera: centre + half-size (m). Tight boxes give crisp edges. */
  shadowBox(c, s = 3) { this.sbox = [new THREE.Vector3(...c), s]; }
  pass(m, target, clear = true) { this.q.material = m; this.r.setRenderTarget(target); if (clear) { this.r.setClearColor(0, 1); this.r.clear(); } this.r.render(this.qs, this.qc); }
  /** scene+camera already posed for sub-frame i */
  sub(scene, cam, i, n) {
    const { r } = this; scene.updateMatrixWorld(); const [c, s] = this.sbox ?? [new THREE.Vector3(0, 1, 0), 3], sc = this.sc; sc.left = sc.bottom = -s; sc.right = sc.top = s; sc.position.copy(c).addScaledVector(G.uL.value, 28); sc.lookAt(c); sc.updateMatrixWorld(); sc.updateProjectionMatrix(); G.uSMs.value = 1 / 2048; G.uSMm.value.multiplyMatrices(sc.projectionMatrix, sc.matrixWorldInverse);
    if (i === 0 || this.shadowEvery !== false) { G.uSMon.value = 0; scene.overrideMaterial = this.dm; r.setRenderTarget(this.sm); r.clear(); r.render(scene, sc); scene.overrideMaterial = null; G.uSMon.value = 1; }
    cam.layers.enable(LAYER.INK); cam.layers.enable(LAYER.NOSHADOW); const jx = [0, .25, -.25, .12, -.12, .37][i % 6], jy = [0, -.25, .12, .37, -.37, -.12][i % 6]; cam.setViewOffset(this.W, this.H, n > 1 ? jx : 0, n > 1 ? jy : 0, this.W, this.H); cam.updateProjectionMatrix();
    r.setRenderTarget(this.main); r.setClearColor(this.bg ?? 0x9fc4e8, 1); r.clear(); r.render(scene, cam); this.mAdd.uniforms.t.value = this.main.texture; this.mAdd.uniforms.k.value = 1 / n; this.pass(this.mAdd, this.acc, i === 0);
  }
  finish(toScreen = true) { const { U: u, fx: f } = this, B = this.mBlur.uniforms; this.mBright.uniforms.t.value = this.acc.texture; this.pass(this.mBright, this.b1); const bl = (a, b, w, h) => { B.t.value = a.texture; B.d.value.set(1 / w, 0); this.pass(this.mBlur, b); B.t.value = b.texture; B.d.value.set(0, 1 / h); this.pass(this.mBlur, a); };
    bl(this.b1, this.b2, this.W >> 2, this.H >> 2); bl(this.b1, this.b2, this.W >> 2, this.H >> 2); B.t.value = this.b1.texture; B.d.value.set(0, 0); this.pass(this.mBlur, this.b3); bl(this.b3, this.b4, this.W >> 4, this.H >> 4); bl(this.b3, this.b4, this.W >> 4, this.H >> 4);
    u.t.value = this.acc.texture; u.b.value = this.b1.texture; u.bb.value = this.b3.texture; u.flash.value = f.flash; u.fc.value.set(...f.flashC); u.fade.value = f.fade; u.imp.value = f.impact; u.rad.value = f.radial; u.rc.value.set(...f.radC); u.lines.value = f.lines; u.seed.value = f.seed; u.glow.value = f.glow; u.gc.value.set(...f.glowC); u.gp.value.set(...f.glowP); this.pass(this.mPost, toScreen ? null : this.b2); }
}
export async function loadAssets(names, base = 'assets/') { const A = {}, L = new THREE.TextureLoader(); await Promise.all(names.map(async n => { const t = await L.loadAsync(base + n + '.jpg'); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; A[n.replace('tex_', '')] = t; })); return A; }
/** Slow push + decaying impact shake. at: camera pos, to: look target, push: %/s (0.03 = reference median) */
export function shotCam(cam, { at, to, fov = 32, push = .025, roll = 0, move = [0, 0, 0], shake = 0, shakeT = 0 }, t) {
  const a = new THREE.Vector3(...at), b = new THREE.Vector3(...to), d = b.clone().sub(a); a.addScaledVector(d, 1 - 1 / (1 + push * t)); a.addScaledVector(new THREE.Vector3(...move), t); b.addScaledVector(new THREE.Vector3(...move), t * .7);
  const s = t - shakeT; if (shake && s >= 0) { const k = shake * Math.exp(-s * 6.5); a.x += k * Math.sin(s * 71) * .06; a.y += k * Math.cos(s * 83 + 1) * .06; b.x += k * Math.sin(s * 97 + 2) * .05; b.y += k * Math.sin(s * 61) * .06; roll += k * Math.sin(s * 77) * .02; }
  cam.fov = fov; cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.position.copy(a); cam.lookAt(b); cam.near = .02; cam.far = 400; cam.updateProjectionMatrix(); }
