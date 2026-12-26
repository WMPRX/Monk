// Toon look: one hard key light, lavender-multiplied shade, thin white rim, hairline ink hull.
// Everything is computed in DISPLAY space (no tone mapping) so painted textures keep their exact colour.
import * as THREE from 'three';

THREE.ColorManagement.enabled = false;   // colours are used exactly as typed
export const LAYER = { MAIN: 0, INK: 1, NOSHADOW: 2 };

/** Shared by every material: change once per shot. */
export const G = {
  uL: { value: new THREE.Vector3(-0.55, 0.72, 0.42).normalize() }, // direction TO the key light
  uLit: { value: new THREE.Color(1.04, 1.0, 0.93) },
  uShade: { value: new THREE.Color(0.60, 0.50, 0.70) },             // multiplied into albedo in shadow
  uBounce: { value: new THREE.Color(0.10, 0.07, 0.05) },
  uRimC: { value: new THREE.Color(1.0, 0.98, 0.94) },
  uRimK: { value: 1 },
  uFogC: { value: new THREE.Color(0.8, 0.85, 0.95) }, uFogN: { value: 60 }, uFogF: { value: 200 }, uFogK: { value: 0 },
  uMono: { value: 0 },            // 0..1 frozen-time black & white; materials with keep=1 stay in colour
  uMonoGain: { value: 1.0 },
  uP0: { value: new THREE.Vector4(0, 0, 0, 0) }, uP0c: { value: new THREE.Color(1, .8, .4) }, // point light xyz + radius
  uP1: { value: new THREE.Vector4(0, 0, 0, 0) }, uP1c: { value: new THREE.Color(1, .8, .4) },
  uSM: { value: null }, uSMm: { value: new THREE.Matrix4() }, uSMon: { value: 1 }, uSMs: { value: 1 / 2048 },
  uRes: { value: new THREE.Vector2(1920, 1080) }, uInk: { value: 1 }, uTime: { value: 0 },
  uBin: { value: 0 },             // 1 = impact frame: pure black/white, only materials with bin=1 catch light
};

const VERT = /* glsl */`
attribute vec3 color; varying vec3 vC;
varying vec3 vN, vW, vO, vON; varying vec2 vU;
void main(){
  vC = color; vU = uv; vO = position; vON = normal;
  vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */`
precision highp float; precision highp sampler2D;
varying vec3 vC, vN, vW, vO, vON; varying vec2 vU;
uniform vec3 uL,uLit,uShade,uBounce,uRimC,uFogC,uP0c,uP1c; uniform vec4 uP0,uP1;
uniform float uRimK,uFogN,uFogF,uFogK,uMono,uMonoGain,uSMon,uSMs; uniform sampler2D uSM; uniform mat4 uSMm;
uniform vec3 uColor,uEmis,uSpecC; uniform sampler2D uMap,uFace; uniform vec4 uMapT; uniform float uTexK;
uniform vec4 uEyeE; uniform float uBin,uBinK,uTh,uSoft,uRim,uSpec,uGloss,uKeep,uAlpha,uMetal,uFlat,uShK,uFaceR,uEyeKeep;
float smp(vec2 u,float z){ return step(z, texture2D(uSM,u).r); }
float shadow(vec3 w, vec3 n){
  if(uSMon<.5) return 1.;
  vec4 p = uSMm*vec4(w+n*.012,1.); vec3 q=p.xyz/p.w*.5+.5;
  if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.) return 1.;
  float z=q.z-.0012; vec2 f=fract(q.xy/uSMs-.5), b=(floor(q.xy/uSMs-.5)+.5)*uSMs;
  float a=mix(mix(smp(b,z),smp(b+vec2(uSMs,0),z),f.x),mix(smp(b+vec2(0,uSMs),z),smp(b+vec2(uSMs),z),f.x),f.y);
  return smoothstep(.35,.65,a);              // hard, but anti-aliased, painted edge
}
vec3 pl(vec4 P, vec3 C, vec3 N, vec3 alb){
  if(P.w<=0.) return vec3(0.); vec3 d=P.xyz-vW; float r=length(d); float a=max(0.,1.-r/P.w); a*=a;
  float nl=dot(N,d/r); return alb*C*a*(.35+.9*smoothstep(-.05,.12,nl));
}
void main(){
  vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N;
  vec3 V=normalize(cameraPosition-vW);
  vec3 alb=uColor*vC; vec4 t=vec4(1.);
#if MAPMODE==1
  t=texture2D(uMap,vU*uMapT.xy+uMapT.zw); alb*=mix(vec3(1.),t.rgb,uTexK);
#elif MAPMODE==2
  vec3 bw=pow(abs(vON),vec3(6.)); bw/=bw.x+bw.y+bw.z;        // object-space triplanar: painted textures need no UVs
  t=texture2D(uMap,vO.zy*uMapT.xy+uMapT.zw)*bw.x+texture2D(uMap,vO.xz*uMapT.xy+uMapT.zw)*bw.y+texture2D(uMap,vO.xy*uMapT.xy+uMapT.zw)*bw.z;
  alb*=mix(vec3(1.),t.rgb,uTexK);
#endif
  float ink=0.;
#ifdef FACE
  vec3 h=normalize(vO); vec2 fu=vec2(atan(h.x,h.z),asin(clamp(h.y,-1.,1.)))/uFaceR*.5+.5;
  if(h.z>0. && fu.x>0.&&fu.x<1.&&fu.y>0.&&fu.y<1.){ vec4 f=texture2D(uFace,fu); ink=f.a; alb=mix(alb,f.rgb/max(f.a,.001),f.a); }
#endif
  float nl=dot(N,uL), sh=shadow(vW,N);
  float lit=smoothstep(uTh-uSoft,uTh+uSoft,nl)*mix(1.,sh,uShK);
  vec3 L=alb*uLit*(mix(.93,1.05,smoothstep(0.,.9,nl)));
  vec3 S=alb*uShade; S+=alb*uBounce*(.6-.4*N.y);
  S=mix(S,S*S*1.25,.12);                                        // keep shade saturated, never grey
  S=mix(S,alb*mix(uShade,vec3(1.),.45),ink*.8);                 // drawn features stay readable in shade
  vec3 c=mix(S,L,lit);
  if(uMetal>0.){                                                // painted metal: 3 hard bands from the reflection vector
    vec3 R=reflect(-V,N); float m=R.y*.5+.5+.12*sin(R.x*5.);
    vec3 mt=alb*(.42+.35*smoothstep(.38,.42,m)+.35*smoothstep(.62,.66,m)); mt+=vec3(1.,.95,.8)*smoothstep(.86,.9,m)*.55;
    c=mix(c,mt*mix(uShade*1.15,uLit,lit*.75+.25),uMetal);
  }
  if(uSpec>0.){ float s=pow(max(dot(N,normalize(uL+V)),0.),uGloss); c+=uSpecC*smoothstep(.5,.56,s)*uSpec*(.25+.75*lit); }
  float fr=1.-max(dot(N,V),0.);
  float rim=smoothstep(.70,.80,fr)*smoothstep(-.25,.45,N.y*.7+nl*.6)*(1.-ink);
  c=mix(c,mix(c,uRimC,.85),rim*uRim*uRimK);
  c+=pl(uP0,uP0c,N,alb)+pl(uP1,uP1c,N,alb);
  c=mix(c,alb,uFlat)+uEmis;
  if(uFogK>0.){ float f=smoothstep(uFogN,uFogF,distance(cameraPosition,vW))*uFogK; c=mix(c,uFogC,f); }
  float kp=uKeep;
#ifdef FACE
  { float mx=max(alb.r,max(alb.g,alb.b)),mn=min(alb.r,min(alb.g,alb.b)); kp=max(kp,uEyeKeep*step(length((vec2(abs(atan(vO.x,vO.z)),asin(clamp(normalize(vO).y,-1.,1.)))-uEyeE.xy)/uEyeE.zw),1.)*smoothstep(.6,.95,ink)*smoothstep(.25,.5,(mx-mn)/max(mx,.01))); }
#endif
  if(uMono>0.&&kp<1.){ float y=dot(c,vec3(.33,.52,.15)); y=smoothstep(.02,1.02,y)*uMonoGain; vec3 g=y*vec3(.97,.985,1.03); c=mix(c,g,uMono*(1.-kp)); }
  if(uBin>.5){ float b=uBinK*max(step(.5,smoothstep(-.02,.02,nl-.12)),step(.5,rim)); b=mix(b,step(.45,dot(alb,vec3(.33))),step(.5,ink)*uBinK); c=vec3(b); }
  gl_FragColor=vec4(c,uAlpha*t.a);
#ifdef CUT
  if(t.a<.5) discard; gl_FragColor.a=1.;
#endif
}`;

const white = (() => { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true; return t; })();

/** toon({color, map, tri, scale, ...}) */
export function toon(o = {}) {
  const mode = o.map ? (o.tri ? 2 : 1) : 0, s = o.scale ?? 1;
  const defines = { MAPMODE: mode }; if (o.face) defines.FACE = 1; if (o.cut) defines.CUT = 1;
  const m = new THREE.ShaderMaterial({
    defines, vertexShader: VERT, fragmentShader: FRAG, side: o.side ?? THREE.FrontSide,
    transparent: !!o.transparent, depthWrite: o.depthWrite ?? !o.transparent,
    uniforms: {
      ...G,
      uColor: { value: new THREE.Color(o.color ?? '#fff') }, uEmis: { value: new THREE.Color(o.emissive ?? '#000') },
      uSpecC: { value: new THREE.Color(o.specColor ?? '#fff') },
      uMap: { value: o.map ?? white }, uFace: { value: o.face ?? white }, uMapT: { value: new THREE.Vector4(Array.isArray(s) ? s[0] : s, Array.isArray(s) ? s[1] : s, 0, 0) },
      uTexK: { value: o.texK ?? 1 }, uTh: { value: o.th ?? 0.02 }, uSoft: { value: o.soft ?? 0.018 }, uRim: { value: o.rim ?? 0.55 },
      uSpec: { value: o.spec ?? 0 }, uGloss: { value: o.gloss ?? 40 }, uKeep: { value: o.keep ?? 0 }, uAlpha: { value: o.alpha ?? 1 },
      uMetal: { value: o.metal ?? 0 }, uFlat: { value: o.flat ?? 0 }, uShK: { value: o.receive ?? 1 }, uFaceR: { value: o.faceR ?? 1.15 }, uEyeKeep: { value: o.eyeKeep ?? 0 }, uEyeE: { value: new THREE.Vector4(.38, -.09, .17, .27) }, uBinK: { value: 0 },
    },
  });
  m.userData.toon = true; return m;
}

export function ink(color = '#2a1620', w = 1.6, keep = 0) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { ...G, uC: { value: new THREE.Color(color) }, uW: { value: w } },
    vertexShader: `uniform vec2 uRes; uniform float uW,uInk; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vec4 p=projectionMatrix*mv, q=projectionMatrix*(mv-vec4(0.,0.,.005,0.));
      vec3 n=normalize(normalMatrix*normal); vec2 d=normalize((projectionMatrix*vec4(n,0.)).xy+1e-6);
      float w=uW*uInk*clamp(6./max(p.w,.5),.45,1.35)*uRes.y/1080.; p.xy+=d*w*2./uRes*p.w; p.z=q.z/q.w*p.w; gl_Position=p; }`,
    fragmentShader: `uniform vec3 uC; void main(){ gl_FragColor=vec4(uC,1.); }`,
  });
}
const inkCache = {};
/** mesh + hairline contour. opts.ink=false to skip, opts.inkW px @1080p */
export function mesh(geo, mat, o = {}) {
  if (!geo.attributes.color) geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3));
  if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false;
  if (o.shadow === false) m.layers.set(LAYER.NOSHADOW);
  if (o.ink !== false) {
    const k = (o.inkC ?? '#2a1620') + (o.inkW ?? 1.6); const h = new THREE.Mesh(geo, inkCache[k] ??= ink(o.inkC, o.inkW));
    h.layers.set(LAYER.INK); h.frustumCulled = false; m.add(h); m.userData.ink = h;
  }
  if (o.pos) m.position.set(...o.pos); if (o.rot) m.rotation.set(...o.rot); if (o.scl) typeof o.scl === 'number' ? m.scale.setScalar(o.scl) : m.scale.set(...o.scl);
  return m;
}
/** Mark an object as visible in impact frames (lit side white, shade black). */
export function binary(obj, k = 1) { obj.traverse(o => { if (o.material?.userData?.toon) o.material.uniforms.uBinK.value = k; }); }
/** Flip a whole object in/out of the frozen-time colour island. */
export function keepColour(obj, k = 1) { obj.traverse(o => { if (o.material?.userData?.toon) o.material.uniforms.uKeep.value = k; }); }
