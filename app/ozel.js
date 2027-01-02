// Sürüşün özel sahneleri: ağır yük konvoyu, kış yolu, sınır kapısı
import * as T from './three.module.min.js';
import { S, mat, mesh, box, cyl, rbox, bake, canvas } from './truck.js';
import { eskort, kureyici, cakar, parkTir, parkAraba } from './trafik.js';
import { insan } from './insan.js';
const PI2 = Math.PI / 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), M = {}, km = (k, f, tut) => M[k] ??= tut ? Object.assign(f(), { userData: { keep: 1 } }) : f();
/* Kalıcı parçalar bir kez kurulur, sonraki sürüşte kopyalanır */
const K = {}, kal = (k, f) => { const o = (K[k] ??= bake(f(), false, 1)).clone(); return o; };
const bet = () => km('bet', () => mat('#b4b3ab', { roughness: .95 })), kirm = () => km('kirm', () => mat('#c8231d', { roughness: .5 })), bey = () => km('bey', () => mat('#eff0ee', { roughness: .5 })), tas = () => km('tas', () => mat('#d3c6aa', { roughness: .95 })), koyu = () => km('koyu', () => mat('#33373b', { roughness: .8 }));
export const isik = c => km('is' + c, () => new T.MeshStandardMaterial({ color: '#111', emissive: c, emissiveIntensity: .1, roughness: .4 }), 1);
/* Levha: sarı zemin ya da yuvarlak yasak levhası */
const lev = (k, f, w = 256, h = 256) => km('lv' + k, () => new T.MeshStandardMaterial({ map: canvas(w, h, f), roughness: .5, alphaTest: .4 }), 1);
export const yazili = (k, x, zem = '#ffc21a', renk = '#17130a') => lev(k, (c, w, h) => { c.fillStyle = zem; c.beginPath(); c.roundRect(3, 3, w - 6, h - 6, 14); c.fill(); c.strokeStyle = renk; c.lineWidth = 7; c.beginPath(); c.roundRect(13, 13, w - 26, h - 26, 9); c.stroke(); c.fillStyle = renk; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = x.split('|'); L.forEach((s, i) => { c.font = `900 ${L.length > 1 ? 74 : 96}px Overpass, Arial`; c.fillText(s, w / 2, h * (i + .54) / L.length + (L.length > 1 ? (i ? -10 : 10) : 0), w - 50); }); }, 512, L2(x));
function L2(x) { return x.includes('|') ? 220 : 150; }
const olcu = x => lev('o' + x, (c, w) => { c.fillStyle = '#c8231d'; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 3, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 32, 0, 7); c.fill(); c.fillStyle = '#111'; c.font = '900 84px Overpass, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(x, w / 2, w / 2 + 6); });
export const pano = (m, w, h, x, y, z) => mesh(new T.PlaneGeometry(w, h), m, x, y, z, false);
export const direk = (g, x, z, m, w, h, y = 2.6) => g.add(cyl(.05, y, S.steel, x, y / 2, z, '', 8), pano(m, w, h, x, y + h / 2 - .2, z + .06));

/* ---- Konvoy parçaları. Orta çizgi C: iki şeridin ortası ---- */
export const C = 3.85;
function dar(ac) {
  return kal('dar' + ac, () => { const g = new T.Group(); for (const s of [-1, 1]) { const x = C + s * (ac / 2 + .25); for (let i = 0; i < 8; i++) { const z = -i * 3.1; g.add(box(.5, .28, 3, bet(), x, .14, z), box(.24, .62, 3, bet(), x, .55, z), box(.26, .16, .7, i % 2 ? kirm() : bey(), x, .76, z)); } for (let i = 0; i < 6; i++) g.add(mesh(new T.ConeGeometry(.19, .68, 12), kirm(), x + s * (1.5 - i * .27), .36, 11 - i * 1.7), cyl(.13, .13, bey(), x + s * (1.5 - i * .27), .4, 11 - i * 1.7, '', 12, .1)); }
    for (const x of [8.6, .3]) direk(g, x, 13, olcu(String(ac.toFixed(1)).replace('.', ',') + ' m'), 1.15, 1.15); return g; });
}
/* Alçak taş köprü: iki kemer, tır ancak ortadan sığar */
function kemer() {
  return kal('kemer', () => { const g = new T.Group(), s = new T.Shape(); s.moveTo(-14, 0); s.lineTo(14, 0); s.lineTo(14, 7.1); s.lineTo(-14, 7.1); for (const c of [C, -C]) { const h = new T.Path(); h.moveTo(c - 3.15, 0); h.lineTo(c - 3.15, 2.9); h.absarc(c, 2.55, 3.17, Math.PI - .11, .11, true); h.lineTo(c + 3.15, 0); h.lineTo(c - 3.15, 0); s.holes.push(h); }
    const e = new T.ExtrudeGeometry(s, { depth: 5.4, bevelEnabled: false, curveSegments: 14 }); g.add(mesh(e, tas(), 0, 0, -5.4)); const kt = km('kt', () => mat('#a8997e', { roughness: 1 })); g.add(box(28.4, .3, 6, kt, 0, 7.15, -2.7), box(28.4, .95, .34, tas(), 0, 7.75, .1), box(28.4, .95, .34, tas(), 0, 7.75, -5.5));
    // Kemer taşları ve duvar sıraları
    for (const c of [C, -C]) for (let i = 0; i <= 12; i++) { const a = .12 + i / 12 * (Math.PI - .24), q = box(.36, .62, .12, i % 2 ? kt : tas(), c + Math.cos(a) * 3.44, 2.55 + Math.sin(a) * 3.44, .05, false); q.rotation.z = a - PI2; g.add(q); } for (let y = .7; y < 7; y += .72) for (const [a, b] of [[-14, -C - 3.8], [C + 3.8, 14], [-.62, .62]]) g.add(box(b - a, .04, .05, kt, (a + b) / 2, y, .02, false));
    for (const x of [C - 1.1, C + 1.1]) { const q = box(.12, 1.5, .1, kirm(), x + (x > C ? 1.25 : -1.25), 4.3, .1, false); q.rotation.z = x > C ? .72 : -.72; g.add(q); } g.add(pano(olcu('4,6 m'), 1.15, 1.15, C, 6.35, .08)); direk(g, 8.7, 34, olcu('4,6 m'), 1.15, 1.15); return g; });
}
/* Kavşak: yol ortasındaki adada levhalar var, ekip yatırınca geçilir */
function kavsak() {
  const g = new T.Group(); g.add(kal('kav', () => { const q = new T.Group(), as = km('as', () => mat('#4a4c4e', { roughness: .95 })), cz = km('cz', () => mat('#e8e9e6', { roughness: .8 })); q.add(box(34, .03, 9, as, 0, .035, -9, false)); for (let i = 0; i < 4; i++) q.add(box(.5, .012, 2.6, cz, 1.3 + i * 1.7, .058, 2.6, false)); q.add(box(7, .014, .45, cz, C, .058, 5, false)); for (const x of [8.7, -.1]) { q.add(cyl(.08, 4.2, S.steel, x, 2.1, 4.4, '', 10), rbox(.42, 1.2, .3, .06, koyu(), x, 4.0, 4.5)); } direk(q, 9.1, 40, yazili('kv', 'KAVŞAK|EKİP ÇALIŞIYOR'), 2.6, 1.12, 2.2); for (let i = 0; i < 5; i++) q.add(mesh(new T.ConeGeometry(.19, .68, 12), kirm(), 7.9, .36, 10 - i * 5)); return q; }));
  const L = []; for (const [x, z] of [[C - 1.1, -6], [C + 1.2, -8.5], [C, -12]]) { const p = new T.Group(); p.add(kal('kvl', () => { const q = new T.Group(); direk(q, 0, 0, yazili('sag', 'SAĞDAN GİT', '#1656a8', '#ffffff'), 1.5, .44, 2.4); q.add(box(.5, .1, .5, kirm(), 0, .06, 0)); return q; })); p.position.set(x, .04, z); g.add(p); L.push(p); }
  const I = [8.7, -.1].map(x => [0, 1].map(i => { const m = mesh(new T.SphereGeometry(.13, 12, 8), (i ? isik('#1ee06a') : isik('#ff2a1a')).clone(), x, 4.3 - i * .55, 4.68, false); m.material.userData.keep = 0; g.add(m); return m.material; })); insan(g, 8.0, .04, 1.5, -.5, 3); insan(g, 7.6, .04, -7.5, -PI2, 8); insan(g, .7, .04, -9.5, PI2, 14); return { g, L, I };
}
/* ---- Kış parçaları ---- */
const kardan = no => kal('kd' + no, () => { const g = new T.Group(), m = km('kar', () => mat('#eef3f8', { roughness: 1 })), m2 = km('kar2', () => mat('#dbe4ec', { roughness: 1 })); for (const [x, z, w, h, l] of [[0, 0, 1.75, .62, 3.6], [-.8, 1.7, 1.0, .4, 2.0], [.7, -2.0, 1.2, .46, 2.4], [.2, 2.9, .8, .28, 1.4]]) { const q = mesh(new T.SphereGeometry(1, 16, 8, 0, 6.3, 0, PI2), no ? m2 : m, x, 0, z); q.scale.set(w, h, l); g.add(q); } return g; });
function zincirYeri() { return kal('zy', () => { const g = new T.Group();  direk(g, 13.4, 14, yazili('zn', 'ZİNCİR TAKMA|YERİ', '#1656a8', '#ffffff'), 3.4, 1.46, 2.4); direk(g, 9.0, 72, yazili('zn3', 'ZİNCİR TAKMA|300 m', '#1656a8', '#ffffff'), 3.0, 1.3, 2.4); for (const z of [-2, -22, -42, -62]) g.add(cyl(.045, 2.1, kirm(), 13.1, 1.05, z, '', 8), cyl(.047, .5, bey(), 13.1, 1.3, z, '', 8)); return g; }); }
function kapan() { return kal('kpn', () => { const g = new T.Group(); for (const x of [8.9, -1.0]) g.add(rbox(.5, 1.3, .5, .06, bey(), x, .65, 0), rbox(.54, .2, .54, .05, kirm(), x, 1.38, 0)); for (const [x, s] of [[8.9, -1], [-1.0, 1]]) for (let i = 0; i < 6; i++) { const q = box(.12, .72, .08, i % 2 ? bey() : kirm(), x + s * Math.cos(1.15) * (.4 + i * .72), 1.4 + Math.sin(1.15) * (.4 + i * .72), 0, false); q.rotation.z = -s * (PI2 - 1.15); g.add(q); } direk(g, 10.6, 2, yazili('gc', 'GEÇİT AÇIK', '#0f7a45', '#ffffff'), 2.6, .78, 2.6); return g; }); }

const golgesiz = g => { g.traverse(o => { o.castShadow = false; }); return g; };
/* ---- Yönetici: sürüşe özel nesneleri kurar, ilerletir, kuralları işletir ---- */
export function ozelKur(st, sahne) {
  const kok = new T.Group(), O = { kok, yol: 0, vmin: 0, cruise: 70, top: 200, slip: 0, tut: 0, kenar: 0, L: [], bitti: 0 }; sahne.add(kok); let t = 0; const ek = (o, s, x) => { o.g.position.set(o.g.position.x, 0, -s); o.s = s; kok.add(o.g); O.L.push(o); return Object.assign(o, x); };
  O.sil = () => { sahne.remove(kok); };
  if (st.oz === 'konvoy') {
    O.cruise = 46; O.top = 58; const on = eskort(), ar = eskort(1); on.position.set(C, 0, -34); ar.position.set(C, 0, 35); kok.add(on, ar); O.on = on; O.ar = ar; const n = st.gec.length, W = st.goal * 1.25; st.gec.forEach((k, i) => { const s = 150 + (W - 230) * i / Math.max(1, n - 1); if (k === 'kav') { const q = kavsak(); ek({ g: q.g, k, q, yat: 0, dur: 0 }, s); } else if (k === 'kop') ek({ g: golgesiz(kemer()), k, pay: .62, boy: 5.5 }, s); else ek({ g: dar(k), k: 'dar', pay: k / 2 - 1.42, boy: 25 }, s); });
  } else if (st.oz === 'kis') {
    O.cruise = 58; O.top = 86; const ks = kureyici(); kok.add(ks); O.ks = ks; ks.position.set(5.6, 0, -58); O.ksv = 50; O.zincir = 0; const W = st.goal * 1.25, zs = W * .3; ek({ g: zincirYeri(), k: 'zin', boy: 66 }, zs); ek({ g: kapan(), k: 'kpn' }, W + 4); for (let i = 0, s = 130; s < W - 70; i++, s += 95 + (i * 37 % 60)) if (Math.abs(s - zs - 20) > 110) { const g = kardan(i % 2); g.position.x = i * 5 % 3 ? 5.6 : 2.05; g.rotation.y = i; ek({ g, k: 'kar' }, s); }
  }
  /* ds: bu karede alınan yol. Döner: hız sınırı ve durma isteği D'ye yazılır */
  O.adim = (dt, ds, D, F) => {
    t += dt; O.yol += ds; cakar(Math.floor(t * 5) % 2 ? 2.6 : .25); for (const o of O.L) { const z = o.g.position.z = O.yol - o.s; o.g.visible = z > -420 && z < 60; o.z = z; }
    if (st.oz === 'konvoy') {
      const o = O.L.find(o => !o.gc); O.on.position.z += (-31 - D.v * .12 - O.on.position.z) * Math.min(1, dt * 1.4); O.on.position.x += ((o?.k === 'kav' ? 5.6 : C) - O.on.position.x) * dt; O.ar.position.x += (D.x - O.ar.position.x) * dt * .8; O.tut = 0; if (!o) return; const d = F - o.z;
      if (o.k === 'kav') { // Durma çizgisi z = o.z + 5
        const m = F - (o.z + 5); if (!o.gord && m < 170) { o.gord = 1; D.cb?.('oz', { k: 'dur' }); } if (!o.ac && m < 34 && m > -3 && D.v < 2.5) { O.tut = 1; if (!o.dur) D.cb?.('oz', { k: 'bekle' }); o.dur += dt; if (o.dur > .6) o.yat = Math.min(1, o.yat + dt * .42); if (o.yat >= 1) { o.ac = 1; D.cb?.('oz', { k: 'yurek' }); } } if (!o.ac && m < -3) { o.ac = o.gc = 1; o.yat = 1; D.hit++; D.shake = 1; D.load -= 25; D.v *= .4; D.cb?.('hit'); } if (!o.ac && O.on.position.z < o.z + 12) O.on.position.z = Math.min(O.on.position.z, F - 9);
        o.q.L.forEach((p, i) => { p.rotation.x = -PI2 * .97 * clamp(o.yat * 1.6 - i * .28, 0, 1); }); for (const [r, y] of o.q.I) { r.emissiveIntensity = o.ac ? .05 : 2.2; y.emissiveIntensity = o.ac ? 2.2 : .05; } if (m < -30) o.gc = 1;
      } else {
        if (!o.gord && d < 150) { o.gord = 1; D.cb?.('oz', { k: o.k }); } if (d < 0 && o.z - o.boy < 12 + (D.uz || 0)) { const u = Math.max(o.z > -6 && o.z - o.boy < 12 ? Math.abs(D.x - C) : 0, D.uz && o.z > 14 ? Math.abs(D.x + D.tk * .8 - C) * .8 : 0); o.enk = Math.min(o.enk ?? 9, o.pay - u); if (u > o.pay && !D.inv) { D.inv = 1.6; D.hit++; D.shake = 1; D.load -= 14; D.v *= .55; o.vur = 1; D.x += (C - D.x) * .5; D.vx = 0; D.cb?.('hit'); } } if (o.z - o.boy > 12 + (D.uz || 0)) { o.gc = 1; if (!o.vur) { D.near++; D.cb?.('oz', { k: 'gecti', cm: Math.max(1, Math.round(o.enk * 100)) }); } }
      }
      if (D.v > 50 && Math.abs(D.lat || 0) > 1.7) D.load -= 5 * dt;
    } else if (st.oz === 'kis') {
      const ks = O.ks, p = ks.position; O.ksv = p.z < -150 ? 36 : 50; p.z += (D.v - O.ksv) / 3.6 * dt * 1.25; if (p.z > 70) p.z = 70; const arka = p.x - D.x < 1.6 && Math.abs(p.x - D.x) < 1.7 && p.z < F && p.z > F - 75; O.arka = arka; O.slip = O.zincir ? .82 : arka ? .72 : st.slip; O.top = O.zincir ? 66 : 86; O.cruise = O.zincir ? 60 : 56;
      if (!D.inv && Math.abs(p.x - D.x) < 2.3 && p.z + 5 > F && p.z - 6 < 13) { D.inv = 2; D.hit++; D.v *= .5; D.shake = 1; D.load -= 15; p.z = F - 16; D.cb?.('hit'); }
      for (const o of O.L) { if (o.k === 'kar' && !o.gc && o.z > F - 1 && o.z < 13 && Math.abs(o.g.position.x - D.x) < 2.2) { o.gc = 1; D.v *= .62; D.shake = .7; D.load -= 6; D.x += (Math.random() < .5 ? -1 : 1) * .5; D.cb?.('oz', { k: 'kar' }); }
        if (o.k === 'zin' && !o.gc) { if (!o.gord && o.z > -230) { o.gord = 1; D.cb?.('oz', { k: 'zyer' }); } const ic = o.z + 4 > F && o.z - o.boy < F; o.ic = ic; if (ic && D.v < 3 && D.lane !== 0 && D.x > 3.6) { o.gc = 1; O.kenar = 1; D.cb?.('oz', { k: 'zincir' }); } else if (o.z - o.boy > F + 8) { o.gc = 1; D.cb?.('oz', { k: 'zkac' }); } } }
      O.tut = O.kenar === 1 ? 1 : O.L.some(o => o.k === 'zin' && o.ic && !o.gc) && D.v < 4 ? 1 : 0;
    }
  };
  return O;
}

/* Yolu izlerken ağır yükün önünde ve arkasında eskort */
export function eskortlar(x) { const g = new T.Group(), a = eskort(), b = eskort(1); a.position.set(x, 0, -30); b.position.set(x, 0, 27); g.add(a, b); return g; }
export { cakar };
/* ---- Sınır kapısı: sundurma, kabinler, tır kuyruğu ---- */
export function sinirKapi(ad, ulke, canli) {
  const g = new T.Group(), z = -30, mv = km('mv', () => mat('#174a86', { roughness: .4 })), lam = isik('#fff2d8'); lam.emissiveIntensity = 1.6; const q = new T.Group();
  q.add(box(24, .5, 13, bey(), 3.2, 6.1, z), box(24.3, 1.1, .3, mv, 3.2, 6.35, z + 6.6), box(24.3, 1.1, .3, mv, 3.2, 6.35, z - 6.6)); for (const x of [-7.4, .1, 8.5, 13.6]) { for (const k of [-5, 5]) q.add(cyl(.22, 6, bey(), x, 3, z + k, '', 14)); q.add(box(1.5, .2, 12, bet(), x, .12, z)); }
  for (const x of [.1, 8.5]) q.add(rbox(1.3, 2.5, 2.6, .08, bey(), x, 1.45, z), rbox(1.34, .95, 2.2, .05, S.tint, x, 1.85, z), rbox(1.6, .14, 3, .05, mv, x, 2.75, z)); for (let i = 0; i < 4; i++) for (const k of [-3, 3]) q.add(box(1.8, .06, .5, lam, -3 + i * 4.1, 5.82, z + k, false));
  // Kantar ve kollu geçit
  if (!canli) { q.add(box(3.4, .06, 19, koyu(), 5.6, .05, z + 21, false), box(.12, .1, 19, S.yellow, 3.85, .08, z + 21, false), box(.12, .1, 19, S.yellow, 7.35, .08, z + 21, false)); for (let i = 0; i < 7; i++) q.add(box(.55, .11, .07, i % 2 ? bey() : kirm(), 7.5 - i * .55, 1.12, z + 3.2, false)); } g.add(bake(q, false, 1));
  const tb = canvas(1024, 96, (c, w, h) => { c.fillStyle = '#174a86'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 62px Overpass, Arial'; c.textBaseline = 'middle'; c.fillText(ad.toLocaleUpperCase('tr'), 40, h / 2 + 4, 560); c.textAlign = 'right'; c.fillText(ulke.toLocaleUpperCase('tr'), w - 40, h / 2 + 4, 380); }); const tm = new T.MeshStandardMaterial({ map: tb, roughness: .5, emissive: '#fff', emissiveMap: tb, emissiveIntensity: .25 }); g.add(pano(tm, 11.8, 1.1, 4.2, 6.35, z + 6.77)); { const p = pano(tm, 11.8, 1.1, 4.2, 6.35, z - 6.77); p.rotation.y = Math.PI; g.add(p); } const kn = canvas(256, 96, (c, w, h) => { c.fillStyle = '#ffc21a'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 58px Overpass, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('KANTAR', w / 2, h / 2 + 4); }); if (canli) return g; g.add(cyl(.05, 2.4, S.steel, 8.4, 1.2, z + 30, '', 8), pano(new T.MeshStandardMaterial({ map: kn, roughness: .5 }), 1.7, .64, 8.4, 2.6, z + 30.06));
  for (const [x, k, n] of [[5.6, z - 9, 0], [5.6, z - 28.5, 7], [2.05, z + 10, 1], [2.05, z - 13, 5], [2.05, z - 33, 9], [9.3, z - 24, 4]]) { const p = parkTir(n); p.position.set(x, 0, k); g.add(p); } for (const [x, k, n] of [[11, z + 16, 3], [11, z + 22, 9]]) { const p = parkAraba(n); p.position.set(x, 0, k); g.add(p); }
  insan(g, 7.2, .2, z + 2.4, -PI2, 5); insan(g, 7.4, .05, z + 31, -2.6, 8); insan(g, 3.7, .05, z + 34.5, .3, 21); return g;
}
