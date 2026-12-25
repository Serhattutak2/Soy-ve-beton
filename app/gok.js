// Gökyüzü: fotoğraf kubbe, güneşin gerçek yolu, ufuk rengi ve yansıma ortamı. Fotoğraflar: Poly Haven (CC0)
import * as T from './three.module.min.js';
import { HAVA } from './truck.js';
/* el: fotoğraftaki güneş yüksekliği, M: en parlak değer, sun: doğrudan güneş, A/B/C: ufuk rengi (yön göre), zen: tepe */
const TAB = {
  gece: { el: 17, M: 1, sun: [.6, .74, 1.08], A: [.085, .112, .16], B: [.006, .009, .013], C: [.05, .06, .075], zen: [.05, .066, .1], g: .62 },
  safak: { el: 9, M: 2.073, sun: [.34, .2, .2], A: [.1821, .1468, .1946], B: [.0951, .064, .0696], C: [.6248, .2027, .1094], zen: [.167, .181, .306], g: 0.95 },
  dogus: { el: 8, M: 3.856, sun: [2.7, 1.62, .82], A: [.4859, .4841, .4739], B: [.0179, -.0149, -.0712], C: [1.5023, .6785, .1766], zen: [.188, .291, .484], g: 0.62 },
  sabah: { el: 13, M: 3.93, sun: [4.1, 3.5, 2.6], A: [.4855, .6648, .8227], B: [-.0261, -.0305, -.0207], C: [1.0953, .9532, .5235], zen: [.155, .181, .27], g: 0.66 },
  ogle: { el: 48, M: 3.263, sun: [3.9, 3.75, 3.35], A: [.4527, .4981, .6043], B: [.0925, .1069, .1204], C: [.1936, .2269, .2818], zen: [.286, .32, .439], g: 1.18 },
  ikindi: { el: 43, M: 2.335, sun: [3.9, 3.6, 2.95], A: [.4316, .4787, .5042], B: [.0253, .018, .0099], C: [.3049, .2673, .1767], zen: [.178, .209, .228], g: 0.95 },
  aksam: { el: 13, M: 4.038, sun: [3.6, 2.55, 1.45], A: [.5897, .57, .5162], B: [.2429, .2147, .1496], C: [1.0, .56, .22], zen: [.46, .5, .58], g: .6 },
  batis: { el: 4.5, M: 9, sun: [2.6, 1.2, .5], A: [.547, .4113, .3419], B: [.5185, .3632, .2119], C: [3.2, 1.55, .5], zen: [.346, .365, .574], g: 0.6 },
  yagmur: { el: 40, M: 1, sun: [.18, .19, .2], A: [.27, .275, .285], B: [.03, .028, .024], C: [0, 0, 0], zen: [.58, .58, .58], kap: 1 },
  kar: { el: 30, M: 1.5, sun: [.55, .57, .6], A: [.62, .65, .68], B: [0, .01, .02], C: [.2, .17, .13], zen: [.75, .74, .74], kap: 1 },
  sis: { el: 40, M: 1, sun: [.3, .3, .3], A: [.55, .57, .59], B: [.03, .03, .02], C: [.1, .1, .08], zen: [.6, .62, .64], kap: 1, duz: 1 },
};
const RAD = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/* Güneşin o günkü yeri: yükseklik ve kuzeyden saat yönünde açı (derece) */
export function gunes(h, gun = 100, lat = 39) {
  const d = 23.44 * RAD * Math.sin(2 * Math.PI * (284 + gun) / 365), H = (h - 12.9) * 15 * RAD, f = lat * RAD, el = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H));
  return { el: el / RAD, az: (Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(f) - Math.tan(d) * Math.cos(f)) / RAD + 180 + 360) % 360 };
}
const SAB = [['gece', -99], ['safak', -8.5], ['dogus', -1.5], ['sabah', 8], ['ogle', 19]], AKS = [['gece', -99], ['safak', -8.5], ['batis', -1.2], ['aksam', 6.5], ['ikindi', 19]];
/* Hangi iki gökyüzü, hangi oranda */
function sec(e, h) {
  const L = h < 12.9 ? SAB : AKS, G = 1.1; let i = L.length - 1; while (e < L[i][1] - G) i--; if (i && e < L[i][1] + G) return [L[i - 1][0], L[i][0], ss(-G, G, e - L[i][1])];
  if (L[i][0] === 'ogle' || L[i][0] === 'ikindi') { const t = ss(12.6, 13.4, h); return t <= 0 ? ['ogle', 'ogle', 0] : t >= 1 ? ['ikindi', 'ikindi', 0] : ['ogle', 'ikindi', t]; } return [L[i][0], L[i][0], 0];
}
const doku = {}, say = [];
/* Dokuyu arka planda çöz, hazır olunca ekran kartına yükle */
export async function resim(u, o = {}) {
  const b = await (await fetch(u)).blob(); let im; try { im = await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); } catch { im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); }
  const t = new T.Texture(im); t.flipY = false; t.colorSpace = o.lin ? T.NoColorSpace : T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.wrapT = o.tekrar ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.generateMipmaps = !!o.mip; t.minFilter = o.mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = o.an || 1; t.needsUpdate = true; t.onUpdate = () => { im.close?.(); t.onUpdate = null; }; return t;
}
let R, dome, pm, envS, envD, envT, envK = '', bek = {};
export const gok = { u: null, dir: new T.Vector3(0, 1, 0), sun: new T.Color(), gece: 0, gun: 1, yaw: 0, cur: null, m: 0 };
function al(ad) {
  if (TAB[ad].duz) return null; const d = doku[ad]; if (d) { const i = say.indexOf(ad); say.splice(i, 1); say.push(ad); return d; }
  if (!bek[ad]) bek[ad] = resim('./g_' + ad + '.webp').then(t => { R.initTexture(t); doku[ad] = t; say.push(ad); while (say.length > 4) { const e = say.find(x => !gok.cur?.includes(x)); if (!e) break; say.splice(say.indexOf(e), 1); doku[e].dispose(); delete doku[e]; } delete bek[ad]; envK = ''; }).catch(() => { setTimeout(() => delete bek[ad], 4000); }); return null;
}
export const gokHazir = async (h, wx, gun, lat) => { const s = wx && wx !== 'açık' ? [WX[wx]] : sec(gunes(h, gun, lat).el, h).slice(0, 2); s.forEach(al); await Promise.all(s.map(a => bek[a])); };
const WX = { 'yağmur': 'yagmur', kar: 'kar', sis: 'sis' };
const ORT = `uniform sampler2D t0,t1;uniform float k,M0,M1,v0,v1;uniform vec3 g0,g1,z0,z1;uniform vec2 gz;uniform float gt;varying vec3 p;
vec3 ufuk(vec2 d,vec3 A,vec3 B,vec3 C){float c=dot(normalize(d+1e-6),gz),m=max(c,0.);m*=m*m;return max(A+B*c+C*m*m,0.);}`;
const VS = 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS = (tam) => ORT + `uniform vec3 hA,hB,hC,sc,yer;uniform float ek;uniform vec3 sd;uniform float gece;
void main(){vec3 q=normalize(p);float a=atan(-q.x*gz.y+q.z*gz.x,dot(q.xz,gz)),e=degrees(asin(clamp(q.y,-1.,1.)));vec2 u=vec2(.5+a/6.2831853,clamp((64.5-e)/67.5,.002,.998));
vec3 a0=v0>.5?texture2D(t0,u).rgb*M0:z0,a1=v1>.5?texture2D(t1,u).rgb*M1:z1;float up=smoothstep(48.,66.,e);a0=mix(a0,z0,up*.85)*g0;a1=mix(a1,z1,up*.85)*g1;vec3 c=mix(a0,a1,k);
c=mix(ufuk(q.xz,hA,hB,hC),c,smoothstep(.3,9.,e));${tam ? 'float s=max(dot(q,sd),0.);if(gece>.02){float an=acos(min(s,1.));c*=1.-gece*(.6*exp(-an*an/.009)+.22*exp(-an*an/.04));}c+=sc*(pow(s,2600.)*14.*(1.-gece)+pow(s,220.)*mix(.55,.16,gece)+pow(s,24.)*mix(.05,.035,gece));if(gece>.02&&s>.9993){vec3 e1=normalize(cross(sd,vec3(0.,1.,0.))),e2=cross(e1,sd);vec2 m=vec2(dot(q,e1),dot(q,e2))/.0165;float r=length(m),w=fwidth(r)+.02,le=.5+.5*sin(m.x*5.1+sin(m.y*4.3+1.)*1.4)*sin(m.y*4.1+m.x*2.2+.6);c=mix(c,vec3(1.,.95,.85)*(2.1-.9*smoothstep(.42,.9,le))*(1.-.3*r*r),smoothstep(1.,1.-w,r)*gece*step(1.2,sc.b*3.));}' : 'c=mix(yer*ek,c,smoothstep(-6.,-.5,e));c=min(c,vec3(6.));'}
gl_FragColor=vec4(c,1.);${tam ? '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n' : ''}}`;
export function gokKur(r, scene) {
  R = r; const bos = new T.DataTexture(new Uint8Array([90, 110, 140, 255]), 1, 1); bos.needsUpdate = true; const v = () => ({ value: new T.Vector3() });
  const u = gok.u = { t0: { value: bos }, t1: { value: bos }, k: { value: 0 }, M0: { value: 1 }, M1: { value: 1 }, v0: { value: 0 }, v1: { value: 0 }, g0: v(), g1: v(), z0: v(), z1: v(), gz: { value: new T.Vector2(0, -1) }, gt: { value: 0 }, hA: v(), hB: v(), hC: v(), sc: v(), sd: v(), yer: v(), ek: { value: 1 }, gece: { value: 0 } };
  dome = new T.Mesh(new T.SphereGeometry(1400, 48, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: VS, fragmentShader: FS(1) })); dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);
  envS = new T.Scene(); envD = new T.Mesh(new T.SphereGeometry(50, 32, 20), new T.ShaderMaterial({ side: T.BackSide, uniforms: u, vertexShader: VS, fragmentShader: FS(0) })); envS.add(envD); pm = new T.PMREMGenerator(R); return dome;
}
const mix3 = (o, a, b, t, ga = [1, 1, 1], gb = ga) => (o.isColor ? (r, g, b) => o.setRGB(r, g, b) : (x, y, z) => o.set(x, y, z))(a[0] * ga[0] * (1 - t) + b[0] * gb[0] * t, a[1] * ga[1] * (1 - t) + b[1] * gb[1] * t, a[2] * ga[2] * (1 - t) + b[2] * gb[2] * t);
/* h: saat, wx: hava, yon: aracın gittiği yön (kuzeyden derece), yer: zemin rengi. Işık değerlerini döndürür */
let gw = null; export function gokAyar({ h, wx, gun, lat, yon = 0, zemin, dt = 1 }) {
  const g = gunes(h, gun, lat), e = g.el, wet = wx && wx !== 'açık', u = gok.u; let [a, b, t] = wet ? [WX[wx], WX[wx], 0] : sec(e, h); const ana = t < .5 ? a : b;
  if (gok.hemen || gok.wx === undefined) { gw = null; gok.hemen = 0; } else if (gok.wx !== wx) gw = { ad: gok.ana, k: 0 }; gok.wx = wx; if (gw) { gw.k += dt / 5; if (gw.k >= 1 || gw.ad === ana) gw = null; else [a, b, t] = [gw.ad, ana, ss(0, 1, gw.k)]; } if (!gw) gok.ana = ana;
  if (gok.cur?.[0] !== a || gok.cur?.[1] !== b) gok.cur = [a, b]; const X = TAB[a], Y = TAB[b], ta = al(a), tb = b === a ? ta : al(b);
  const tb0 = wx === 'yağmur' ? .27 : .14, gd0 = tb0 + (1 - tb0) * ss(-7, 9, e), /* yağmurlu gecede bulut şehir ışığını geri verir */ gd = wet ? gd0 : 1, tn = [gd0 * (.72 + .28 * gd0), gd0 * (.84 + .16 * gd0), gd0], tq = q => TAB[q].kap ? tn : [1, 1, 1], G = q => tq(q).map(n => n * (TAB[q].g || 1)), ga = G(a), gb = G(b), ta1 = tq(a), tb1 = tq(b);
  u.t0.value = ta || u.t0.value; u.v0.value = ta ? 1 : 0; u.t1.value = tb || u.t0.value; u.v1.value = tb ? 1 : 0; u.k.value = t; u.M0.value = X.M; u.M1.value = Y.M; u.g0.value.set(...ga); u.g1.value.set(...gb); u.z0.value.set(...X.zen); u.z1.value.set(...Y.zen);
  const el = (X.el * (1 - t) + Y.el * t) * RAD, az = (g.az - yon) * RAD + gok.yaw; gok.dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); u.gz.value.set(Math.sin(az), -Math.cos(az)); u.sd.value.copy(gok.dir);
  mix3(u.hA.value, X.A, Y.A, t, ga, gb); mix3(u.hB.value, X.B, Y.B, t, ga, gb); mix3(u.hC.value, X.C, Y.C, t, ga, gb); mix3(gok.sun, X.sun, Y.sun, t, ta1, tb1); u.sc.value.set(gok.sun.r, gok.sun.g, gok.sun.b).multiplyScalar(wet ? 0 : a === 'gece' ? 1.6 : 1);
  gok.gece = wet ? 1 - ss(-6, 3, e) : 1 - ss(-7, 1.5, e); u.gece.value = gok.gece; gok.gun = gd; gok.kapali = wet ? 1 : 0; HAVA.uHA.value.copy(u.hA.value); HAVA.uHB.value.copy(u.hB.value); HAVA.uHC.value.copy(u.hC.value); HAVA.uHG.value.copy(u.gz.value);
  // Yerden yansıyan ışık: zemin rengi x (güneş + gök)
  const zr = zemin || [.17, .16, .12], s = Math.max(.1, Math.sin(el)), sky = X.zen.map((z, i) => ((z + X.A[i]) * .5 * ta1[i]) * (1 - t) + ((Y.zen[i] + Y.A[i]) * .5 * tb1[i]) * t); u.yer.value.set(...zr.map((z, i) => z * (gok.sun.toArray()[i] * s / Math.PI + sky[i]))); gok.el = e; gok.az = g.az; const go = (X.g || 1) * (1 - t) + (Y.g || 1) * t; gok.ek = 1 / go; u.ek.value = go; gok.amb = X.zen.map((z, i) => (z * .55 + X.A[i] * .45) * (1 - t) * ta1[i] + (Y.zen[i] * .55 + Y.A[i] * .45) * t * tb1[i]); return gok;
}
/* Yansıma ortamı: gökyüzü değişince yeniden üret */
export function ortam(scene, zor) {
  const u = gok.u, k = [gok.cur, (u.k.value * 6 | 0), u.v0.value, u.v1.value, (gok.gun * 12 | 0), (Math.atan2(u.gz.value.x, u.gz.value.y) * 6 | 0), (u.yer.value.x * 60 | 0)].join(); if (k === envK && !zor) return envT?.texture; const now = performance.now(); if (envT && !zor && now - (ortam.t || 0) < 700) return envT.texture; ortam.t = now; envK = k;
  const tm = R.toneMapping, n = pm.fromScene(envS, 0, 1, 100); R.toneMapping = tm; envT?.dispose(); envT = n; return n.texture;
}
export const kubbe = () => dome;
