// Şehir içi teslimat, yolda sürprizler ve canlı sınır kapısının 3B sahneleri ve kuralları
import * as T from './three.module.min.js';
import { S, mat, mesh, box, cyl, rbox, bake, canvas } from './truck.js';
import { parkTir, parkAraba, trafficCar, cakar } from './trafik.js';
import { insan } from './insan.js';
import { agirYuk } from './yuk.js';
import { arizaG } from './ariza.js';
import { duman } from './canli.js';
import { sinirKapi, pano, yazili, direk, isik } from './ozel.js';
const PI2 = Math.PI / 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), M = {}, ma = (k, c, r = .9) => M[k] ??= mat(c, { roughness: r }), K = {}, kal = (k, f) => (K[k] ??= bake(f(), false, 1)).clone();
const kure = (g, m, r, x, y, z, sx = 1, sy = 1, sz = 1, n = 9) => { const o = mesh(new T.SphereGeometry(r, n, Math.round(n * .75)), m, x, y, z); o.scale.set(sx, sy, sz); g.add(o); return o; };
/* Koyun, keçi ve köpek */
const koyun = i => kal('ky' + i, () => { const g = new T.Group(), y = i === 2 ? ma('kyk', '#3a2c22') : i ? ma('ky1', '#d8cfbb') : ma('ky0', '#eee8da'), k = ma('kyb', '#2a211c'); kure(g, y, .36, 0, .66, .06, .92, .9, 1.42, 11); kure(g, y, .24, 0, .8, -.36, .9, .95, .9); for (const [x, q, z] of [[-.17, .82, .2], [.18, .84, -.05], [.02, .92, .12], [-.1, .78, .42], [.14, .7, .46]]) kure(g, y, .19, x, q, z); kure(g, k, .12, 0, .86, -.6, .8, 1, 1.5); for (const s of [-1, 1]) { const e = kure(g, k, .07, s * .13, .9, -.52, 1.6, .5, .8, 6); e.rotation.z = -s * .4; for (const z of [-.28, .36]) g.add(cyl(.04, .44, k, s * .15, .22, z, '', 6)); } return g; });
const kopek = i => kal('kp' + i, () => { const g = new T.Group(), a = i ? ma('kpa', '#d9c39a') : ma('kps', '#8a5a2c'), b = i ? ma('kpb', '#3a2a20') : ma('kpk', '#211a15'); kure(g, a, .2, 0, .56, .18, .85, .95, 1.5); kure(g, i ? a : b, .21, 0, .58, -.14, .9, 1.02, 1.2); kure(g, a, .13, 0, .8, -.44, .85, 1, 1.1); g.add(rbox(.1, .1, .2, .035, b, 0, .76, -.6)); for (const s of [-1, 1]) { const e = mesh(new T.ConeGeometry(.05, .13, 5), b, s * .08, .93, -.4); g.add(e); for (const z of [-.24, .36]) g.add(cyl(.036, .44, a, s * .11, .22, z, '', 7), box(.07, .05, .12, b, s * .11, .03, z - .03)); } const k = cyl(.03, .36, b, 0, .66, .56, '', 6, .05); k.rotation.x = -.9; g.add(k); return g; });
/* Memur: reflektif yelek, şapka; el: 1 dur levhası, 2 köpek tasması */
function memur(k, el) {
  return kal('mm' + k + el, () => { const g = new T.Group(); insan(g, 0, 0, 0, 0, k); const y = ma('yl', '#d4ea28', .7), r = ma('ylr', '#e9edf0', .3), v = cyl(.205, .46, y, 0, 1.2, 0, '', 12, .175); v.scale.z = .74; g.add(v); for (const h of [1.08, 1.27]) { const q = cyl(.209, .045, r, 0, h, 0, '', 12, .206); q.scale.z = .76; g.add(q); } g.add(cyl(.125, .07, ma('sp', '#1c2c4a'), 0, 1.79, 0, '', 14), box(.17, .015, .1, ma('sp', '#1c2c4a'), 0, 1.76, -.13)); if (el === 1) g.add(cyl(.018, .8, S.steel, .3, 1.55, -.18, '', 6), pano(DUR(), .5, .5, .3, 2.05, -.17), (() => { const p = pano(DUR(), .5, .5, .3, 2.05, -.19); p.rotation.y = Math.PI; return p; })()); return g; });
}
const DUR = () => M.dur ??= Object.assign(new T.MeshStandardMaterial({ map: canvas(192, 192, (c, w) => { c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(w / 2 + Math.cos((i + .5) * Math.PI / 4) * 94, w / 2 + Math.sin((i + .5) * Math.PI / 4) * 94); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(w / 2 + Math.cos((i + .5) * Math.PI / 4) * 84, w / 2 + Math.sin((i + .5) * Math.PI / 4) * 84); c.closePath(); c.fillStyle = '#c8231d'; c.fill(); c.fillStyle = '#fff'; c.font = '900 72px Overpass, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DUR', w / 2, w / 2 + 6); }), alphaTest: .4, roughness: .45 }), { userData: { keep: 1 } });
const huni = (g, x, z) => g.add(mesh(new T.ConeGeometry(.19, .68, 12), ma('hn', '#e2531b', .6), x, .36, z), cyl(.13, .13, ma('hnb', '#f1f2f0', .6), x, .4, z, '', 12, .1), box(.42, .04, .42, ma('hnk', '#222'), x, .02, z));
const ucgen = (g, x, z) => { const m = ma('uc', '#d8231d', .4); for (let i = 0; i < 3; i++) { const a = i * 2.094 + PI2, b = a + 2.094, x0 = Math.cos(a) * .3, y0 = Math.sin(a) * .3, x1 = Math.cos(b) * .3, y1 = Math.sin(b) * .3, o = box(Math.hypot(x1 - x0, y1 - y0), .07, .03, m, x + (x0 + x1) / 2, .24 + (y0 + y1) / 2, z, false); o.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(o); } };
/* Yürüyen insan: gövde hafif salınır */
const yuru = (o, t) => { o.position.y = (o.userData.y || 0) + Math.abs(Math.sin(t * 6.4)) * .045; o.rotation.z = Math.sin(t * 6.4) * .035; };

export const kur = (sahne, st) => { const kok = new T.Group(); sahne.add(kok); const O = { kok, yol: 0, vmin: 0, cruise: 70, top: 200, slip: 0, tut: 0, kenar: 0, L: [], t: 0, sil: () => sahne.remove(kok) }; O.ek = (o, s) => { o.g.position.z = -s; o.s = s; kok.add(o.g); O.L.push(o); return o; }; O.ilerle = (dt, ds) => { O.t += dt; O.yol += ds; for (const o of O.L) { const z = o.z = O.yol - o.s; o.g.position.z = z; o.g.visible = z > -430 && z < 70; } }; O.st = st; return O; };
/* Karşıdan gelenler çizgide sıraya girer */
function karsiDur(W, z, dur) { const A = W.cars().filter(c => c.on).sort((a, b) => b.g.position.z - a.g.position.z); let j = 0; for (const c of A) { const q = c.g.position.z; if (dur && q < z && q > z - 110) { const h = z - 5 - j * 11, u = h - q; j++; c.sv ??= c.v; c.v = u < 0 ? 0 : Math.min(c.sv, u * 2.2); } else if (c.sv !== undefined) { c.v = c.sv; delete c.sv; } } }

/* ---- Yolda sürprizler ---- */
export const SURPRIZ = { cevir: 1, kaza: 1, koyun: 1, heyelan: 1, otostop: 1 };
export function surprizKur(tip, st, sahne, W) {
  const O = kur(sahne, st), two = W.two, X = two ? 1.95 : 5.6, g = new T.Group(); O.ser = 1; O.vmin = 18; O.tip = tip; const e = O.ek({ g, k: tip }, st.sur * 1.25);
  if (tip === 'koyun') {
    O.S = []; for (let i = 0; i < 24; i++) { const o = koyun(i % 11 === 5 ? 2 : i % 3 ? 0 : 1); o.userData = { x: 8 + (i % 8) * 1.15 + Math.random() * .7, z: (i / 8 | 0) * 1.35 - 1.6 + Math.random() * .8, f: Math.random() * 6 }; o.rotation.y = PI2; g.add(o); O.S.push(o); }
    O.cob = new T.Group(); insan(O.cob, 0, 0, 0, 0, 8); O.cob.add(cyl(.02, 1.6, S.wood, .3, .85, -.2, '', 6)); O.cob.userData = { x: 18.5, z: 1.2, f: 0 }; O.cob.rotation.y = PI2; O.kop = kopek(1); O.kop.userData = { x: 17.6, z: -2.6, f: 2 }; O.kop.rotation.y = PI2; g.add(O.cob, O.kop); O.iler = 0; O.hz = 1;
  } else if (tip === 'otostop') {
    /* Yol kenarında baş parmağını kaldıran biri, elinde karton */
    const q = new T.Group(); insan(q, 0, 0, 0, 0, [3, 14, 6, 9][Math.random() * 4 | 0]); q.position.set(X + 2.75, .02, 0); q.rotation.y = Math.PI * .92; q.add(rbox(.34, .46, .2, .06, ma('cnt', '#c8641b', .8), 0, 1.22, .2), pano(yazili('ots', 'BENİ DE|GÖTÜR', '#caa877', '#2a1c0e'), .62, .28, .18, 1.12, -.24)); q.children.at(-1).rotation.y = Math.PI; const w = cyl(.035, .5, ma('tn', '#d9a57c', .7), -.42, 1.42, -.06, '', 7); w.rotation.z = 1.15; q.add(w, rbox(.55, .3, .3, .06, ma('bvl', '#2f5d3a', .8), .55, .16, .15)); g.add(q); O.mem = q; O.yaya = 1;
  } else {
    const eng = new T.Group(); // şeridi kapatan parça; trafik onu yol çalışması gibi tanır
    if (tip === 'cevir') {
      const p = trafficCar('polis'); p.position.set(0, 0, -1); p.children[0].visible = true; if (p.children[1]) p.children[1].visible = false; eng.add(p); const m = memur(4, 1); m.position.set(-X + (two ? 3.6 : 7.05), 0, 7.5); m.rotation.y = Math.PI; g.add(m); const n = memur(8, 0); n.position.set(X - 1.5, 0, -1.5); n.rotation.y = PI2 * 1.5; g.add(n); O.mem = m; m.position.x = X + 1.5;
      g.add(kal('cv' + two, () => { const q = new T.Group(); for (let i = 0; i < 6; i++) huni(q, X + 1.3 - i * .52, 24 - i * 3.2); direk(q, X + 2.3, 70, yazili('cvr', 'DUR|KONTROL', '#1656a8', '#ffffff'), 1.7, .74, 1.9); return q; }));
    } else if (tip === 'ariza') { O.ar = st.ar || window.__ARZ || ['lastik', 'yuk', 'aku', 'hararet'][Math.random() * 4 | 0]; const a = arizaG(O.ar, 1 + (Math.random() * 7 | 0)); a.g.position.x = X + (two ? .3 : .7); eng.add(a.e); a.e.position.x = two ? .3 : .7; g.add(a.g); O.mem = a.g.userData.el;
    } else if (tip === 'kaza') {
      const a = parkAraba(3), b = parkAraba(8); a.position.set(-.1, 0, -2.6); a.rotation.y = .5; b.position.set(.55, 0, 3.0); b.rotation.y = -.35; eng.add(a, b); O.adam = []; for (const [x, z, r, k] of [[1.75, 6.8, 2.6, 4], [2.1, 1.2, 1.2, 13]]) { const q = new T.Group(); insan(q, 0, 0, 0, 0, k); q.position.set(X + x - (two ? .2 : 0), 0, z); q.rotation.y = r; g.add(q); O.adam.push(q); }
      g.add(kal('kz' + two, () => { const q = new T.Group(); ucgen(q, X, 34); for (let i = 0; i < 4; i++) huni(q, X + 1.1 - i * .75, 22 - i * 3.4); for (let i = 0; i < 16; i++) { const c = box(.08 + (i % 3) * .07, .03, .1 + (i % 4) * .05, i % 4 ? ma('cam', '#9fb7bd', .2) : ma('prc', '#2b2f33'), X - 1.6 + (i * 37 % 32) / 10, .03, -5 + (i * 53 % 100) / 10, false); c.rotation.y = i; q.add(c); } return q; }));
    } else {
      eng.add(kal('hy', () => { const q = new T.Group(), k = ma('ky_', '#8a7a64', 1), k2 = ma('ky2', '#6f6251', 1), t = ma('tp', '#6b5238', 1); let r = 7; const n = () => (r = (r * 16807) % 2147483647) / 2147483647; const y = mesh(new T.SphereGeometry(1, 18, 9, 0, 6.3, 0, PI2), t, 1.1, -.05, 0); y.scale.set(3.0, 1.35, 6.4); q.add(y); for (let i = 0; i < 34; i++) { const G = new T.IcosahedronGeometry(.22 + n() ** 2.4 * .95, 0), p = G.attributes.position; for (let j = 0; j < p.count; j++) { const h = Math.sin(p.getX(j) * 9 + p.getY(j) * 7 + p.getZ(j) * 5 + i); p.setXYZ(j, p.getX(j) * (1 + h * .16), p.getY(j) * (.78 + h * .1), p.getZ(j) * (1 + h * .12)); } G.computeVertexNormals(); const o = mesh(G, i % 3 ? k : k2, -1.7 + n() * 4.4, .1 + n() * 1.0, -6 + n() * 12); o.rotation.set(n() * 6, n() * 6, n() * 6); q.add(o); } return q; }));
      const [ex] = agirYuk('İş makinesi'); ex.position.set(X + .2, 0, -14); ex.rotation.y = Math.PI * .92; g.add(ex); O.ex = ex; const m = memur(12, 1); m.position.set(X - 1.6, 0, 17); m.rotation.y = Math.PI; g.add(m); O.mem = m; g.add(kal('hyk' + two, () => { const q = new T.Group(); for (let i = 0; i < 7; i++) huni(q, X + 1.4 - i * .5, 30 - i * 2.6); direk(q, X + 2.3, 78, yazili('hyl', 'HEYELAN|YOL DARALIR'), 2.0, .86, 1.9); return q; }));
    }
    const c = { k: 'is', tek: 1, on: 0, l: 1, v: 0, vg: 0, a: tip === 'heyelan' ? -6.4 : tip === 'ariza' && O.ar !== 'aku' ? -14.5 : -5, b: tip === 'heyelan' ? 6.4 : tip === 'ariza' ? 2.6 : 5, tx: X, bek: 0, yv: 0, vx: 0, sg: 0, sy: 0, fr: 0, done: 0, nm: 1, free: 0, g: eng }; eng.userData.key = ''; eng.userData.len = [c.a, c.b]; eng.position.set(X, 0, -st.sur * 1.25); sahne.add(eng); W.cars().push(c); O.eng = c;
  }
  if (O.ar === 'hararet') O.dm = duman(g, X, 1.6, -13.4, 12);
  O.korna = () => { if (tip === 'koyun' && O.iler > 0) O.hz = Math.min(2, O.hz + .3); };
  O.adim = (dt, ds, D, F) => {
    O.ilerle(dt, ds); O.dm?.(O.t); const z = e.z, m = F - z; if (O.eng && O.eng.g.parent) O.eng.g.position.z = z - 0; if (tip === 'cevir' || tip === 'kaza') cakar(Math.floor(O.t * 5) % 2 ? 2.6 : .25);
    if (!e.gord && m < 210) { e.gord = 1; D.cb?.('oz', { k: tip }); } O.vmin = !e.gc && m < 130 && m > -14 ? 0 : 18; O.tut = 0;
    if (tip === 'koyun') {
      if (m < 165 && O.iler < 1e3) O.iler += dt * 2.15 * O.hz; const h = O.iler, son = 18.5 - h; let yolda = false; for (const q of [...O.S, O.cob, O.kop]) { const u = q.userData, x = q.position.x = u.x - h; u.y = 0; q.position.z = u.z + Math.sin(h * .5 + u.f) * .25; q.position.y = h > 0 && h < 34 ? Math.abs(Math.sin(O.t * 7 + u.f)) * .06 : 0; if (x > -5.6 && x < 5.2) yolda = true; if (q !== O.kop && !e.gc && !D.inv && Math.abs(x - D.x) < 1.9 && m < 1.6 && m > -13) { D.inv = 2.5; D.hit++; D.v *= .3; D.shake = 1; O.hz = 3; D.cb?.('oz', { k: 'urk' }); } }
      karsiDur(W, z - 3, yolda && z > -300); O.tut = yolda && m < 26 && m > 0 && D.v < 4 ? 1 : 0; if (O.tut && !O.bek) { O.bek = 1; D.cb?.('oz', { k: 'bekle2' }); } if (!yolda && h > 12 && !e.gc) { e.gc = 1; if (!D.hit || O.bek) D.cb?.('oz', { k: 'gec2', b: O.bek }); } void son; return;
    }
    if (O.isk) { O.vmin = 0; O.tut = 1; D.v = 0; return; } if (O.mem) O.mem.rotation.z = Math.sin(O.t * 3) * .05; if (O.adam) O.adam.forEach((q, i) => { q.rotation.z = Math.sin(O.t * (3 + i)) * .06; }); if (O.ex) O.ex.rotation.y = Math.PI * .92 + Math.sin(O.t * .5) * .12;
    const ic = m > 4 && m < 62 && D.x > (two ? .3 : 3.6); if (!e.gc && ic && D.v < 3) { e.gc = 1; D.cb?.('oz', { k: 'sor', tip, ar: O.ar }); } if (!e.gc && ic && D.v < 4) O.tut = 1; if (!e.gc && m < -4) { e.gc = 1; if (tip === 'cevir') D.cb?.('oz', { k: 'kac' }); }
    if (e.bin && O.mem) O.mem.visible = false; if (e.gc && tip === 'cevir' && O.mem) O.mem.position.x += (X + 2.2 - O.mem.position.x) * dt;
  };
  return O;
}

/* ---- Şehir içi teslimat: dar sokak, ışık, yaya, çift sıra park ---- */
export function sehirKur(st, sahne, W) {
  const O = kur(sahne, st), son = st.goal * 1.25; Object.assign(O, { cruise: 34, top: 56, son: 1, X: 1.95, hedef: son });
  const isk = [[S.tail, isik('#ff2a1a')], [S.led, isik('#1ee06a')]]; void isk;
  st.isik.forEach((s, i) => {
    const g = new T.Group(); g.add(kal('gec', () => { const q = new T.Group(), b = ma('ck', '#eceeea', .8); for (let k = 0; k < 9; k++) q.add(box(.52, .012, 3.0, b, -4 + k * 1.0, .052, 0, false)); q.add(box(3.6, .012, .42, b, 2.1, .052, 4.6, false), box(3.6, .012, .42, b, -2.1, .052, -4.6, false)); for (const [x, z] of [[6.9, 3.4], [-6.9, -3.4]]) { q.add(cyl(.07, 3.6, S.steel, x, 1.8, z, '', 10), rbox(.4, 1.15, .28, .06, S.black, x - Math.sign(x) * .1, 3.5, z)); } return q; }));
    const I = []; for (const [x, z, y] of [[6.8, 3.58, 1], [-6.8, -3.58, -1]]) for (const k of [0, 1]) { const m = mesh(new T.SphereGeometry(.13, 12, 8), new T.MeshStandardMaterial({ color: '#111', emissive: k ? '#1ee06a' : '#ff2a1a', emissiveIntensity: .1, roughness: .4 }), x, 3.82 - k * .58, z, false); g.add(m); I.push([m.material, k]); void y; }
    const Y = []; for (let k = 0; k < 3 + i % 2; k++) { const q = new T.Group(), y = (k + i) % 2 ? 1 : -1; insan(q, 0, 0, 0, -y * PI2, i * 5 + k * 3 + 1); q.position.set(-y * (6.6 + k * .35), .1, -1 + k * .75); q.userData = { y, x: q.position.x, h: 1.25 + k * .14, f: k * 1.7 }; g.add(q); Y.push(q); } O.ek({ g, k: 'isik', I, Y, sr: 0, ac: st.acik === i }, s);
  });
  st.park.forEach((s, i) => { const p = parkAraba(i * 7 + 5), g = new T.Group(); g.add(p); const q = new T.Group(); insan(q, 0, 0, 0, .6, i * 3 + 6); q.position.set(1.9, .1, 1.4); g.add(q); g.add(kal('dy', () => { const y = new T.Group(); ucgen(y, .2, 5.2); return y; })); g.userData = { key: '', len: [-2.3, 2.3] }; g.position.set(3.05, 0, -s); sahne.add(g); W.cars().push({ k: 'park', tek: 1, on: 0, l: 1, v: 0, vg: 0, a: -2.3, b: 2.3, tx: 3.05, bek: 0, yv: 0, vx: 0, sg: 0, sy: 0, fr: 0, done: 0, nm: 0, free: 0, g }); });
  // Teslim yeri: sarı kutu, dükkâncı, el arabası
  { const g = new T.Group(); g.add(kal('tsl', () => { const q = new T.Group(), s = ma('sr', '#f2b705', .7); for (const x of [.55, 3.75]) q.add(box(.14, .012, 17.6, s, x, .05, 8.6, false)); for (const z of [-.2, 17.4]) q.add(box(3.34, .012, .16, s, 2.15, .05, z, false)); for (let i = 0; i < 9; i++) { const o = box(.12, .011, 3.3, s, 2.15, .049, 1.6 + i * 1.75, false); o.rotation.y = .9; q.add(o); } direk(q, 6.9, -.6, yazili('tm', 'YÜK İNDİRME|YERİ', '#1656a8', '#ffffff'), 1.7, .74, 2.3); const d = ma('dem', '#b8322a', .5); q.add(box(.5, .05, .4, d, 7.4, .2, 3.0), cyl(.02, 1.2, d, 7.2, .75, 3.18, '', 6), cyl(.02, 1.2, d, 7.6, .75, 3.18, '', 6), rbox(.5, .42, .42, .02, ma('kt', '#a87a48'), 7.4, .45, 2.98), rbox(.44, .36, .4, .02, ma('kt2', '#b98c58'), 7.42, .84, 2.98)); return q; })); const a = new T.Group(); insan(a, 0, 0, 0, 2.2, 10); a.position.set(6.4, .1, .8); g.add(a); O.esnaf = a; O.ek({ g, k: 'son' }, son); }
  O.adim = (dt, ds, D, F) => {
    O.ilerle(dt, ds); O.tut = 0; const E = O.L.find(o => o.k === 'son'); let dur = null;
    for (const o of O.L) if (o.k === 'isik') {
      const m = F - (o.z + 4.6); if (!o.ac && !o.y && m < 120) { o.y = 1; if (m > 0) D.cb?.('oz', { k: 'krm' }); } if (o.y && !o.ac) { o.sr += dt; if (o.sr > (st.sure || 7.5) && m < 45) { o.ac = 1; if (m > -2) D.cb?.('oz', { k: 'ysl' }); } }
      for (const [q, k] of o.I) q.emissiveIntensity = (k === 1) === !!o.ac ? 2.4 : .05; const kir = o.y && !o.ac; if (kir && o.z > -300 && o.z < 30) dur = Math.max(dur ?? -1e9, o.z);
      for (const q of o.Y) { const u = q.userData; if ((o.y && o.sr > .5) || o.ac) if (o.sr > .5 && u.y * q.position.x < 6.8) { q.position.x += u.y * u.h * dt * (o.kc ? 2.4 : 1); yuru(q, O.t + u.f); u.y0 = .1; q.position.y += .02; } if (!o.kc && Math.abs(q.position.x - D.x) < 1.7 && m < 3.4 && m > -9) { o.kc = 1; if (!D.inv) { D.inv = 2; D.hit++; D.v *= .35; D.shake = .8; D.cb?.('oz', { k: 'yaya' }); } } }
      if (kir && !o.gc && m < -1.5) { o.gc = 1; D.cb?.('oz', { k: 'kirmizi' }); D.hit++; } if (kir && m > -1 && m < 13 && D.v < 3.5) O.tut = 1; if (o.ac && m < -20) o.gc = 1;
    }
    karsiDur(W, dur === null ? 0 : dur, dur !== null);
    const u = E.z - F; O.sap = u; /* >0: geçti */ yuru(O.esnaf, D.v < 4 ? 0 : O.t * .6); if (!O.gord && u > -110) { O.gord = 1; D.cb?.('oz', { k: 'dukkan' }); } if (u > -3.4 && u < 3.4 && D.v < 1.6 && D.x > .6) { O.dur = (O.dur || 0) + dt; O.tut = 1; if (O.dur > .7) D.bitir(true, ''); } else if (u > 9) D.bitir(false, 'Dükkânı geçtin'); if (Math.abs(u) < 9 && D.v < 5) O.tut = 1;
  };
  return O;
}

/* ---- Canlı sınır kapısı: kuyruk, kantar, evrak, köpek, kol ---- */
export function sinirKur(st, sahne, W) {
  const O = kur(sahne, st), B = st.gise * 1.25, KN = B - 44, N = st.kuy || 4, ARA = 19.6; Object.assign(O, { cruise: 0, top: 24, son: 1, tek: 1, faz: 'kuyruk' }); void W;
  const g = new T.Group(), k = sinirKapi(st.kapi?.[0] || 'Kapıkule', st.kapi?.[1] || 'Bulgaristan', 1); k.position.z = 30; g.add(k); const E = O.ek({ g, k: 'kapi' }, B);
  // Kantar, kendi yerinde
  { const q = new T.Group(); q.add(kal('knt', () => { const p = new T.Group(), s = ma('sr', '#f2b705', .7); p.add(box(3.5, .07, 18.6, ma('kn', '#33383d', .6), 5.6, .05, 9.0, false)); for (const x of [3.86, 7.34]) p.add(box(.12, .11, 18.6, s, x, .07, 9.0, false)); for (const z of [-.25, 18.25]) p.add(box(3.5, .02, .3, s, 5.6, .1, z, false)); for (let i = 0; i < 10; i++) p.add(box(3.3, .014, .05, ma('kn2', '#4b5259', .5), 5.6, .09, .9 + i * 1.8, false)); direk(p, 8.5, 0, yazili('knl', 'KANTAR'), 1.9, .56, 2.3); return p; })); const y = canvas(256, 80, () => {}), m = new T.MeshStandardMaterial({ color: '#0a0c0d', emissive: '#ff8a1a', emissiveMap: y, emissiveIntensity: 1.6 }); q.add(box(1.9, .72, .16, S.black, 8.5, 3.2, -.05), pano(m, 1.7, .53, 8.5, 3.2, .05)); O.ekr = x => { const c = y.image.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 256, 80); c.fillStyle = '#fff'; c.font = '900 60px Overpass, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(x, 128, 44, 240); y.needsUpdate = true; }; O.ekr('0'); O.ekM = [m, y]; O.ek({ g: q, k: 'kantar' }, KN); }
  // Gişe kolu
  const kol = new T.Group(); for (let i = 0; i < 8; i++) kol.add(box(.52, .12, .07, i % 2 ? ma('b', '#eff0ee', .5) : ma('kr', '#c8231d', .5), -.3 - i * .52, 0, 0)); kol.position.set(7.75, 1.15, -4.4); g.add(kol); g.add(rbox(.3, 1.25, .3, .05, ma('sr', '#f2b705', .7), 7.85, .62, -4.4)); O.kol = kol;
  // Önümüzdeki tırlar ve yan sıradakiler
  O.Q = []; for (let i = 0; i < N; i++) { const p = parkTir(i * 3 + 1); p.position.x = 5.6; p.userData = { s: B - 8.6 - i * ARA, h: B - 8.6 - i * ARA }; kokEk(p); O.Q.push(p); } O.Y2 = []; for (let i = 0; i < 5; i++) { const p = parkTir(i * 5 + 2); p.position.x = 2.05; p.userData = { s: B - 26 - i * ARA }; p.position.x = 1.95; kokEk(p); O.Y2.push(p); }
  function kokEk(p) { p.position.z = -p.userData.s; O.kok.add(p); }
  const h = memur(4, 0), kp = kopek(0), m1 = memur(8, 0), m2 = memur(12, 0); for (const [o, x, z] of [[h, 8.2, 3], [kp, 7.9, 2.2], [m1, 7.35, .5], [m2, 3.7, 13]]) { o.position.set(x, .05, z); g.add(o); } m1.rotation.y = PI2; m2.rotation.y = -PI2; O.kp = kp; O.h = h;
  O.adim = (dt, ds, D, F) => {
    O.ilerle(dt, ds); D.lane = 1; O.tut = 0; const kq = O.L[1], kn = kq.z - F, gs = E.z - F; // hedef çizgisine göre ön tampon
    // Kuyruk ilerler
    O.sy = (O.sy || 0) + dt; if (O.sy > (st.ara || 3.6) && O.Q.some(p => !p.userData.git)) { O.sy = 0; let i = 0; for (const p of O.Q) { const u = p.userData; if (u.git) continue; if (!i++) { u.git = 1; u.h = B + 420; } else u.h += ARA; } } let arka = 1e9; for (const p of O.Q) { const u = p.userData; u.v = (u.v || 0) + ((u.git ? 34 : clamp((u.h - u.s) * 2.4, 0, 9)) / 3.6 * 1.25 - (u.v || 0)) * Math.min(1, dt * 1.6); u.s += u.v * dt; p.position.z = O.yol - u.s; p.visible = p.position.z > -380 && p.position.z < 60; arka = Math.min(arka, -(p.position.z + 8.3)); } for (const p of O.Y2) { p.position.z = O.yol - p.userData.s; p.visible = p.position.z < 60; }
    const bosl = arka + F; O.bos = bosl; if (bosl < .25 && !D.inv) { D.inv = 2; D.hit++; D.v = 0; D.shake = .6; D.cb?.('hit'); } if (bosl < 1.2 && D.v > 0 && !D.gas) O.tut = 1; if (bosl < .3) D.v = 0;
    // Kantar
    if (O.faz === 'kuyruk' && kn > -30) { O.faz = 'kantar'; D.cb?.('oz', { k: 'kantar' }); }
    if (O.faz === 'kantar') { O.uzak = kn; if (Math.abs(kn) < 1.7 && D.v < 1.2) { O.tut = 1; O.ks = (O.ks || 0) + dt; O.ekr(String(Math.round((st.kg || 38000) * clamp(O.ks / 1.6, 0, 1) / 20) * 20)); if (O.ks > 2) { O.faz = 'gise'; D.cb?.('oz', { k: 'tartti', kg: st.kg || 38000 }); } } else if (kn > 3.4) { O.faz = 'gise'; D.hit++; O.kac = 1; D.cb?.('oz', { k: 'knkac' }); } }
    // Gişe ve köpek
    if (O.faz === 'gise') { O.uzak = gs; if (gs > -3.2 && gs < 3 && D.v < 1.4) { O.tut = 1; O.faz = 'evrak'; D.cb?.('oz', { k: 'evrak' }); } else if (gs > 3) { D.v = Math.min(D.v, 2); O.faz = 'evrak'; D.cb?.('oz', { k: 'evrak' }); } }
    if (O.faz === 'evrak' || O.faz === 'kopek') { D.v = 0; O.tut = 1; }
    if (O.faz === 'kopek') { O.kt = (O.kt || 0) + dt; const u = O.kt / 6.5, z = 2 + (u < .5 ? u : 1 - u) * 2 * 14; O.kp.position.set(7.35 + Math.sin(O.kt * 3) * .12, .05 + Math.abs(Math.sin(O.kt * 9)) * .04, z - .9); O.kp.rotation.y = u < .5 ? Math.PI + .3 : -.3; O.h.position.set(8.0, .05, z); O.h.rotation.y = u < .5 ? Math.PI : 0; yuru(O.h, O.kt); if (O.kt > 6.5) { O.faz = 'acik'; D.cb?.('oz', { k: 'kol' }); } }
    if (O.faz === 'acik') { O.ka = Math.min(1, (O.ka || 0) + dt * .8); O.kol.rotation.z = -1.42 * O.ka; if (O.ka < .8 && gs > 1) D.v = Math.min(D.v, 3); if (gs > 32) D.bitir(true, ''); }
    D.kam = clamp(.35 + (O.faz === 'evrak' || O.faz === 'kopek' ? .65 : 0), 0, 1);
  };
  const s0 = O.sil; O.sil = () => { s0(); O.ekM.forEach(q => q.dispose()); }; return O;
}
