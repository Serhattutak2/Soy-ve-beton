// Dünya: fotoğraftan üretilmiş bitkiler, uzak dağlar, zemin dokuları. Kaynak: Poly Haven (CC0)
import * as T from './three.module.min.js';
import { BEND, HAVA, UFUK, EGIM, TIME, YER, OFF, LAM, LAX, LAMF } from './truck.js';
import { resim, gok } from './gok.js';
/* Bitki yaprağı: ad -> [u0, v0, u1, v1, en, boy] (metre) */
export const BIT = { kok1: [0.02881, 0.00304, 0.15869, 0.33333, 6.58495, 18.856], kok2: [0.18994, 0.01085, 0.37256, 0.33333, 7.26281, 14.4303], kok3: [0.37744, 0.0651, 0.56006, 0.33333, 5.2822, 8.74181], cam2: [0.56494, 0.01302, 0.74756, 0.33333, 8.83693, 17.4333], selvi: [0.7793, 0.0026, 0.84521, 0.33333, 1.25883, 7.06296], kavak: [0.89746, 0.00304, 0.97754, 0.33333, 2.12678, 9.85677], ada1: [0.00537, 0.33594, 0.24414, 0.55556, 4.84187, 5.00559], ada2: [0.25244, 0.38759, 0.49756, 0.55556, 4.38636, 3.38927], jaka: [0.50244, 0.39323, 0.74756, 0.55556, 25.9074, 19.3393], mese: [0.75244, 0.39366, 0.99756, 0.55556, 7.01014, 5.21802], cam3: [0.03516, 0.55816, 0.15186, 0.77778, 5.3352, 11.2921], kucuk: [0.2251, 0.55816, 0.3999, 0.77778, 3.21641, 4.53711], ada3: [0.43994, 0.6454, 0.68506, 0.77778, 4.27573, 2.60391], kur1: [0.68994, 0.5625, 0.84131, 0.66667, 0.69336, 0.53883], kur2: [0.84619, 0.57075, 0.99756, 0.66667, 3.57586, 2.5607], kaya1: [0.68994, 0.67969, 0.84131, 0.77778, 1.27766, 0.93438], kaya2: [0.84619, 0.69661, 0.99756, 0.77778, 2.42156, 1.45852], lucA: [0.07715, 0.78038, 0.17236, 0.88889, 1.8084, 2.31787], cali: [0.25244, 0.79036, 0.49756, 0.88889, 3.39336, 1.53562], zakkum: [0.57715, 0.78038, 0.67236, 0.88889, 1.8084, 2.31787], aycicek: [0.75244, 0.78472, 0.99756, 0.88889, 1.62627, 0.77924], ot1: [0.0127, 0.89149, 0.2373, 1, 1.6291, 0.88506], ot3: [0.25244, 0.9158, 0.49756, 1, 1.58895, 0.61496], ot4: [0.50684, 0.89149, 0.74316, 1, 1.71835, 0.88125], ot5: [0.78906, 0.89149, 0.96045, 1, 1.60415, 1.14486] };
const bos = () => Object.assign(new T.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1), { needsUpdate: true });
export const BU = { uAt: { value: bos() }, uBend: BEND, uTime: TIME, ...HAVA, uSd: { value: new T.Vector3(0, 1, 0) }, uSc: { value: new T.Vector3(1, 1, 1) }, uSk: { value: new T.Vector3(.4, .5, .6) }, uGr: { value: new T.Vector3(.1, .1, .08) }, uKar: YER.uKar, uGk: { value: .5 }, uSoluk: { value: 1 }, uLam: LAM, uLax: LAX };
const TEMEL = 'attribute vec3 iP;attribute vec4 iB;attribute vec4 iU;attribute vec4 iR;' + EGIM + 'uniform float uTime;varying vec2 vU;varying vec3 vBw;';
const VS = TEMEL + `varying vec2 vN;varying vec4 vR;varying vec3 vF,vWq;varying float vH;
void main(){vH=iB.y;vec4 w=modelMatrix*vec4(iP,1.);vec3 f=cameraPosition-w.xyz;f.y=0.;f=normalize(f+vec3(0.,0.,1e-3));vec3 r=vec3(f.z,0.,-f.x);float y=position.y,fz=iP.x*.7+iP.z*.31;
float sw=(sin(uTime*1.25+fz)+.5*sin(uTime*2.7+fz*2.3+y*3.))*iB.z*y*y;vec3 p=w.xyz+r*(position.x*iB.x+sw);p.y+=y*iB.y;vWq=p;float bz=max(0.,abs(w.z)-18.);p.xy+=egim(bz);
vU=mix(iU.xy,iU.zw,vec2(iB.w>0.?position.x+.5:.5-position.x,1.-y));vN=vec2(position.x*2.,y);vR=iR;vF=f;vBw=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const FS = UFUK + `uniform sampler2D uAt;uniform vec3 uSd,uSc,uSk,uGr;uniform float uKar;varying vec2 vU,vN;varying vec4 vR;varying vec3 vBw,vF,vWq;varying float vH;${LAMF}
void main(){vec4 t=texture2D(uAt,vU);vec2 dx=dFdx(vU)*vec2(2048.,2304.),dy=dFdy(vU)*vec2(2048.,2304.);float ml=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))+1e-6));float a=t.a*(1.+ml*.24);
a=clamp((a-.42)/max(fwidth(a),.0001)+.5,0.,1.);a*=smoothstep(.5*vH+1.,.9*vH+3.,distance(vBw.xz,cameraPosition.xz));if(a<.08)discard;vec3 r=vec3(vF.z,0.,-vF.x),n=normalize(r*vN.x*.95+vec3(0.,(vN.y-.32)*1.5,0.)+vF*.6);
float d=dot(n,uSd),w=clamp(d*.62+.38,0.,1.);w=mix(w,w*w,.35);float ic=smoothstep(.02,.16,dot(t.rgb,vec3(.3,.6,.1)));vec3 al=t.rgb*vR.rgb;
if(uKar>0.&&vR.a>.5){float s=uKar*smoothstep(.25,.75,n.y*.55+ic*.5+.12);al=mix(al,vec3(.66,.71,.78),s*.86);}
float arka=pow(clamp(dot(-vF,uSd)*.5+.5,0.,1.),4.)*.5*vR.a;vec3 c=al*(uSc*(w*mix(.55,1.1,ic)+arka*ic*vec3(1.,1.1,.45))+mix(uGr,uSk,clamp(n.y*.5+.62,0.,1.)))*mix(.62,1.,smoothstep(0.,.45,vN.y));
if(uLam.y>0.){float lz=uLam.x+uLam.z*floor((vWq.z-uLam.x)/uLam.z+.5)-vWq.z,lw=smoothstep(uLam.z*.5,uLam.z*.34,abs(lz))*uLam.y*.318;for(int i=0;i<2;i++){vec3 lv=vec3((i==0?uLax.x:-uLax.x)-vWq.x,uLax.y-vWq.y,lz);float l2=dot(lv,lv)+1.5;lv/=sqrt(l2);c+=al*vec3(1.,.76,.47)*(lw*smoothstep(-.1,.3,lv.y)*(.4+.6*clamp(dot(n,lv)*.6+.4,0.,1.))/l2);}}
gl_FragColor=vec4(sisle(c,vBw-cameraPosition),a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export const bitkiM = new T.ShaderMaterial({ uniforms: BU, vertexShader: VS, fragmentShader: FS, side: T.DoubleSide, alphaToCoverage: true });
/* Ağaç gölgesi: ağacın görüntüsü güneşin ters yönünde yere yatırılır */
export const golgeM = new T.ShaderMaterial({ uniforms: { ...BU, uEdge: YER.uEdge }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: T.DoubleSide,
  vertexShader: TEMEL + `uniform vec3 uSd;uniform vec2 uEdge;varying float vY;
void main(){vec4 w=modelMatrix*vec4(iP,1.);vec2 s=uSd.xz;float l=length(s),L=min(iB.y*l/max(uSd.y,.1),30.);vec2 d=-s/max(l,1e-3),r=vec2(-d.y,d.x);vec3 p=w.xyz;p.xz+=d*L*position.y+r*position.x*iB.x;float a0=max(abs(w.x)-17.,.4),a1=(p.x*w.x>0.?abs(p.x):0.)-17.;p.y=(w.y+.12)*pow(clamp(a1/a0,0.,1.6),1.35)+.045+max(0.,a1)*.012;
float bz=max(0.,abs(w.z)-18.);p.xy+=egim(bz);vU=mix(iU.xy,iU.zw,vec2(position.x+.5,1.-position.y));vBw=p;vY=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader: `uniform sampler2D uAt;uniform float uGk;varying vec2 vU;varying vec3 vBw;varying float vY;void main(){float a=texture2D(uAt,vU,1.6+vY*1.6).a;a=smoothstep(.08,.75,a)*uGk*smoothstep(190.,60.,length(vBw-cameraPosition));if(a<.01)discard;gl_FragColor=vec4(0.,0.,0.,a);}` });
const kare = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; })();
/* L: [ad, x, y, z, ölçek, renk [r,g,b], rüzgâr, en çarpanı, gölge]; tek seferde çizilen bitki kümesi */
export function bitkiler(L) {
  L.sort((a, b) => (b[8] ? 1 : 0) - (a[8] ? 1 : 0)); const n = L.length, P = new Float32Array(n * 3), B = new Float32Array(n * 4), U = new Float32Array(n * 4), K = new Float32Array(n * 4); let ng = 0;
  for (let i = 0; i < n; i++) { const [ad, x, y, z, s, c, r = .1, e = 1, gl] = L[i], q = BIT[ad]; if (gl) ng++; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; const j = i * 4; B[j] = q[4] * s * e; B[j + 1] = q[5] * s; B[j + 2] = r; B[j + 3] = (i * 7919) % 2 ? 1 : -1; U[j] = q[0]; U[j + 1] = q[1]; U[j + 2] = q[2]; U[j + 3] = q[3]; K[j] = c[0]; K[j + 1] = c[1]; K[j + 2] = c[2]; K[j + 3] = ad.startsWith('kaya') ? 0 : 1; }
  const A = { iP: new T.InstancedBufferAttribute(P, 3), iB: new T.InstancedBufferAttribute(B, 4), iU: new T.InstancedBufferAttribute(U, 4), iR: new T.InstancedBufferAttribute(K, 4) };
  const mk = (k, m) => { const g = new T.InstancedBufferGeometry(); g.index = kare.index; g.attributes.position = kare.attributes.position; for (const a in A) g.setAttribute(a, A[a]); g.instanceCount = k; const o = new T.Mesh(g, m); o.frustumCulled = false; o.userData.bitki = 1; return o; };
  const a = mk(n, bitkiM), g = mk(ng, golgeM); g.renderOrder = 2; g.userData.golge = 1; return [a, g];
}
/* Uzak dağlar: ad -> [tur başına tekrar, alt açı, üst açı] */
const DAG = { kuru: [2, -1, 17], yesil: [2, -1, 17], tepe: [2, -1, 14], mavi: [2, .9, 15], alp: [1, 0, 20], orman: [1, -1, 13], plato: [2, -1, 10.5], kar: [2, 0, 17], col: [2, .4, 16.5], clar: [2, -1, 11.5] };
const dagD = {}, DU = { t: { value: bos() }, uR: { value: 1 }, uYaw: { value: 0 }, uSis2: { value: .5 }, uIs: { value: new T.Vector3(1, 1, 1) }, uKar: YER.uKar, ...HAVA };
const HU = { uC: { value: new T.Vector3(.1, .1, .08) }, uDz: { value: 0 }, ...HAVA }; let dag, ova, simdi = '';
export function uzakKur(scene) {
  const n = 128, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; for (const v of [0, 1]) { P.push(Math.sin(a) * 1150, v, -Math.cos(a) * 1150); U.push(i / n, v); } if (i < n) { const j = i * 2; I.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
  dag = new T.Mesh(g, new T.ShaderMaterial({ uniforms: DU, side: T.DoubleSide, transparent: true, depthWrite: false, vertexShader: 'uniform float uR,uYaw;varying vec2 u;varying vec3 d;void main(){u=vec2(uv.x*uR,1.-uv.y);float c=cos(uYaw),s=sin(uYaw);vec3 p=position;p.xz=vec2(p.x*c-p.z*s,p.x*s+p.z*c);d=(modelMatrix*vec4(p,1.)).xyz-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: UFUK + `uniform sampler2D t;uniform float uSis2,uKar;uniform vec3 uIs;varying vec2 u;varying vec3 d;void main(){vec4 q=texture2D(t,u);if(q.a<.01)discard;vec3 al=q.rgb*.6;al=mix(al,vec3(.5,.54,.6),uKar*.6*smoothstep(.02,.2,al.g));float h=1.-u.y;vec3 c=mix(al*uIs,ufuk(d),clamp(uSis2+.42*smoothstep(.42,.0,h),0.,1.));gl_FragColor=vec4(c,q.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); dag.frustumCulled = false; dag.renderOrder = -5; dag.visible = false; scene.add(dag);
  ova = new T.Mesh(new T.RingGeometry(30, 1300, 48, 5).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: HU, vertexShader: 'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: UFUK + `uniform vec3 uC;uniform float uDz;varying vec3 p;void main(){if(uDz>.5&&p.x>40.){gl_FragColor=vec4(sisle(ufuk(p-cameraPosition)*vec3(.5,.62,.7),(p-cameraPosition)*1.3),1.);}else gl_FragColor=vec4(sisle(uC,p-cameraPosition),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); ova.position.y = -3.2; ova.renderOrder = -4; ova.material.depthWrite = false; ova.frustumCulled = false; scene.add(ova);
}
let hedef = '', solma = 0; export function uzakSec(ad, hemen) { hedef = ad; if (hemen) { solma = 0; sec(ad); } }
function sec(ad) {
  if (ad === simdi) return; simdi = ad; if (!ad) { dag.visible = false; return; } const [n, a, b] = DAG[ad], R = 1150, y0 = Math.tan(a * Math.PI / 180) * R, y1 = Math.tan(b * Math.PI / 180) * R; const koy = t => { if (simdi !== ad) return; DU.t.value = t; DU.uR.value = n; dag.scale.y = y1 - y0; dag.position.y = y0; };
  if (dagD[ad]) koy(dagD[ad]); else resim('./d_' + ad + '.webp', { mip: 1, an: 2 }).then(t => { t.wrapS = n > 1 ? T.MirroredRepeatWrapping : T.RepeatWrapping; dagD[ad] = t; const K = Object.keys(dagD); if (K.length > 3) { const e = K.find(k => k !== simdi && k !== ad); dagD[e].dispose(); delete dagD[e]; } koy(t); }).catch(() => { simdi = ''; });
}
export const uzakGoster = v => { if (!dag) return; ova.visible = v; dag.visible = v && !!simdi && !!dagD[simdi]; };
let sisD = .4; export function uzakAyar(cam, zemin = [.14, .13, .1], deniz, sis, dt = 1) { if (hedef !== simdi) { solma = Math.min(1, solma + dt * .5); if (solma >= 1) sec(hedef); } else solma = Math.max(0, solma - dt * .35); sisD += (sis - sisD) * Math.min(1, dt * .8); dag.position.x = ova.position.x = cam.position.x; dag.position.z = ova.position.z = cam.position.z; DU.uYaw.value = (gok.dagYaw || 0) + (gok.yaw || 0); DU.uSis2.value = Math.max(sisD, solma); const s = gok.sun, k = (Math.max(0, gok.dir.y) * .75 + .3) / Math.PI, u = gok.u; const amb = i => (u.z0.value.getComponent(i) * u.g0.value.getComponent(i) + u.hA.value.getComponent(i)) * .5; DU.uIs.value.set(s.r * k + amb(0) * 1.1, s.g * k + amb(1) * 1.1, s.b * k + amb(2) * 1.1); { const s = Math.max(.1, gok.dir.y) / Math.PI; HU.uC.value.set(...[0, 1, 2].map(i => zemin[i] * (gok.sun.toArray()[i] * s + gok.amb[i]))); } HU.uDz.value = deniz ? 1 : 0; }
/* Zemin dokuları: istenince yüklenir, bellekte en çok 6 tane durur */
const yerD = {}, yerB = {};
export function yerDoku(ad, u) { const t = yerD[ad]; if (t) { u.value = t; return; } (yerB[ad] ??= resim('./y_' + ad + '.webp', { mip: 1, tekrar: 1, an: 6 })).then(t => { yerD[ad] = t; u.value = t; }).catch(() => { delete yerB[ad]; }); }
export function dunyaKur(scene) { uzakKur(scene); resim('./bitki.webp', { mip: 1, an: 2 }).then(t => { BU.uAt.value = golgeM.uniforms.uAt.value = t; }); yerDoku('cakil', YER.uYC); yerDoku('asfalt', YER.uAsf); }
export const dunyaHazir = () => Promise.all([...Object.values(yerB)]);

/* Deniz: iki katlı dalga, gökyüzü yansıması, güneş ışıltısı, kıyı köpüğü */
export const denizU = { uN: { value: null }, uSd: BU.uSd, uSc: BU.uSc, uZen: BU.uSk, uOff: OFF, uTime: TIME, uKy: { value: 1 }, uGe: { value: 0 }, ...HAVA, uBend: BEND };
export function deniz(L) {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n), W = []; let q = 11; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const k = 2 + r() * 15, a = (r() - .5) * 2.4; W.push([Math.round(k * Math.cos(a)), Math.round(k * Math.sin(a)), r() * 6.28, 1 / (.7 + k * .42)]); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let dx = 0, dy = 0; for (const [a, b, f, m] of W) { const v = Math.cos(6.28318 * (a * i + b * j) / n + f) * m; dx += a * v; dy += b * v; } const o = (j * n + i) * 4; d.data[o] = clampB(128 + dx * 10); d.data[o + 1] = clampB(128 + dy * 10); d.data[o + 2] = 255; d.data[o + 3] = 255; } x.putImageData(d, 0, 0);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.NoColorSpace; t.anisotropy = 6; denizU.uN.value = t;
  return new T.ShaderMaterial({ uniforms: denizU, vertexShader: EGIM + 'varying vec3 w,b;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;float z=max(0.,abs(p.z)-18.);p.xy+=egim(z);b=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: UFUK + `uniform sampler2D uN;uniform vec3 uSd,uSc,uZen;uniform float uOff,uTime,uKy,uGe;varying vec3 w,b;
void main(){vec3 V=cameraPosition-b;float D=length(V);V/=D;vec2 q=vec2(w.x,w.z-uOff);vec2 n=(texture2D(uN,q*.021+vec2(.012,.02)*uTime).xy-.5)*.75+(texture2D(uN,q.yx*.067+vec2(-.03,.017)*uTime).xy-.5)*.55+(texture2D(uN,q*.0057-vec2(.004,.006)*uTime).xy-.5)*.9;float fl=mix(.34,.1,smoothstep(20.,420.,D));vec3 N=normalize(vec3(n.x*fl,1.,n.y*fl));
float nv=max(dot(N,V),.02),F=.02+.98*pow(1.-nv,5.);vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sk=mix(ufuk(R),uZen,smoothstep(.02,.55,R.y));float ky=(w.x-21.)*uKy,s=exp(-max(ky,0.)*.055)*step(.5,uKy);vec3 dip=mix(vec3(.006,.045,.07),vec3(.04,.17,.165),s)*(uSc*2.2+uZen*1.1);
vec3 c=mix(dip,sk,F);c+=uSc*3.14*pow(max(dot(R,uSd),0.),240.)*mix(9.,1.1,uGe);float kp=texture2D(uN,q*.11+uTime*.01).x*.5+texture2D(uN,q*.043-uTime*.008).y*.5,kb=smoothstep(3.6,.0,abs(ky-1.6-sin(uTime*.55+q.y*.05)*1.3))*smoothstep(.43,.6,kp)*step(.5,uKy);c=mix(c,(uSc*2.+uZen)*.62,kb*.85);
gl_FragColor=vec4(sisle(c,b-cameraPosition),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
}
const clampB = v => Math.max(0, Math.min(255, v));
