// Yol üstü akaryakıt ve dinlenme tesisi: sundurma, pompalar, market, lokanta, fiyat totemi, tır parkı
import * as T from './three.module.min.js';
import { S, mat, mesh, box, cyl, rbox, bake } from './truck.js';
import { resim } from './gok.js';
import { parkAraba, parkTir } from './trafik.js';
import { insan } from './insan.js';
import { NIGHT } from './yurt.js';
const PI2 = Math.PI / 2; let TM = null, YM = null, IM = null, bek = null;
/* Doku hazır dosyadan gelir: tabela, cephe ve totem tek resimde */
function malz() {
  if (TM) return; TM = new T.MeshStandardMaterial({ roughness: .55, emissive: '#ffffff', emissiveIntensity: 0 }); YM = new T.MeshStandardMaterial({ roughness: .95 }); IM = new T.MeshStandardMaterial({ color: '#000', roughness: 1, metalness: 1, fog: false, emissive: '#ffe2b0', emissiveIntensity: 0, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  const bos = new T.DataTexture(new Uint8Array([90, 90, 90, 255]), 1, 1); bos.needsUpdate = true; TM.map = TM.emissiveMap = YM.map = IM.emissiveMap = bos; for (const m of [TM, YM, IM]) m.userData.keep = 1; NIGHT.push([TM, .8], [IM, .55]);
  bek = Promise.all([resim('./y_tesis.webp', { mip: 1, an: 6 }), resim('./y_tesisy.webp', { mip: 1, an: 8 })]).then(([a, b]) => { TM.map = TM.emissiveMap = IM.emissiveMap = a; YM.map = b; }).catch(e => console.warn('tesis dokusu', e));
}
export const tesisHazir = () => Promise.all([bek, tbek]);
/* Kendi istasyonun: alın yazısı ve totem şirketinin adıyla yeniden boyanır */
let tbek = null, asil = null, tabAd = '';
export function tabela(ad, fiyat) {
  const k = ad ? ad + fiyat : ''; if (k === tabAd) return; tabAd = k; malz(); if (!ad) { if (asil) { const e = TM.map; TM.map = TM.emissiveMap = asil; asil = null; e.dispose(); } return; }
  tbek = (async () => { await bek; const im = new Image(); im.src = './y_tesis.webp'; await im.decode(); if (tabAd !== k) return; const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), A = '#0b5d43', B = '#ffc21a', R = (a, b, w, h, f) => { x.fillStyle = f; x.fillRect(a, b, w, h); }, Y = (t, X, y, s, f, w, d = 'center') => { x.fillStyle = f; x.font = `900 ${s}px Overpass, Arial`; x.textAlign = d; x.textBaseline = 'middle'; x.fillText(t, X, y, w); }; x.drawImage(im, 0, 0); const AD = ad.toLocaleUpperCase('tr'), P = AD.split(' ');
    R(0, 256, 1024, 64, A); R(0, 300, 1024, 8, B); R(0, 308, 1024, 12, '#eef0ee'); for (const X of [256, 768]) { x.save(); x.translate(X, 280); x.scale(.72, 1); Y(AD, 0, 0, 38, '#fff', 600); x.restore(); }
    R(0, 384, 320, 150, A); R(0, 534, 320, 8, B); if (P.length > 1) { Y(P[0], 160, 428, 60, '#fff', 290); Y(P.slice(1).join(' '), 160, 490, 60, '#fff', 290); } else Y(AD, 160, 462, 76, '#fff', 290); R(128, 588, 172, 40, '#060809'); Y(fiyat.toFixed(2).replace('.', ','), 292, 605, 44, '#ffb22e', 160, 'right'); R(10, 926, 300, 86, A); Y('MARKET  LOKANTA', 160, 949, 25, '#fff', 280); Y('TIR PARKI  DUŞ', 160, 985, 25, B, 280);
    const t = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 6; if (asil) TM.map.dispose(); else asil = TM.map; TM.map = TM.emissiveMap = t; })().catch(e => console.warn('tabela', e));
}
/* Dokudan parça: p = [x0, y0, x1, y1] piksel */
function pano(w, h, p, x, y, z, a, m = TM) { const g = new T.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (p[0] + (p[2] - p[0]) * u.getX(i)) / 1024, (p[1] + (p[3] - p[1]) * (1 - u.getY(i))) / 1024); const o = mesh(g, m, x, y, z, false); o.rotation.y = a; return o; }
/* Zemin: yola giriş ve çıkış kollarıyla. x yola uzaklık (0-36), z tesis ortasına göre */
const IC = [[-50, 0], [-34, 0], [-27, 4.6], [27, 4.6], [34, 0], [52, 0]], DIS = [[-50, 36], [20, 36], [30, 28], [43, 12], [52, 0]], ara = (L, z) => { for (let i = 1; i < L.length; i++) if (z <= L[i][0]) { const [a, p] = L[i - 1], [b, q] = L[i]; return p + (q - p) * (z - a) / (b - a); } return L.at(-1)[1]; };
/* Yer tesise ait mi: ağaç, ot ve çalı buraya dikilmez */
export const tesisIci = (x, z, pay = 0) => z > -50 - pay && z < 52 + pay && x > ara(IC, Math.max(-50, Math.min(52, z))) - .4 && x < ara(DIS, Math.max(-50, Math.min(52, z))) + pay + (z < 24 ? 0 : 1);
function zemin(E, snow) {
  const Z = [...new Set([...IC, ...DIS].map(q => q[0]).concat(Array.from({ length: 25 }, (_, i) => -48 + i * 4)))].sort((a, b) => a - b), P = [], N = [], U = [], t = (x, z) => { P.push(E + x, .05, z); N.push(0, 1, 0); U.push((z + 52) / 104, x / 36); };
  for (let i = 1; i < Z.length; i++) { const a = Z[i - 1], b = Z[i], a0 = ara(IC, a), a1 = ara(DIS, a), b0 = ara(IC, b), b1 = ara(DIS, b); t(a0, a); t(b0, b); t(b1, b); t(a0, a); t(b1, b); t(a1, a); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return mesh(g, snow ? mat('#c9d1d7', { roughness: 1 }) : YM, 0, 0, 0, false);
}
/* Bir pompa: iki yüzü de ekranlı */
function pompa(g, x, z, rk) {
  g.add(rbox(.5, 1.62, .9, .05, mat('#eef0ee', { roughness: .4 }), x, 1.03, z), rbox(.62, .26, 1.0, .07, rk, x, 1.95, z)); for (const s of [1, -1]) { g.add(pano(.82, 1.5, [640, 384, 768, 640], x + s * .262, 1.03, z, s * PI2)); for (const q of [-.2, .2]) { const h = mesh(new T.TorusGeometry(.3, .02, 4, 9, 2.9), S.black, x + s * .33, .86, z + q, false); h.rotation.set(0, PI2, 0); h.rotation.x = 0; h.rotation.z = Math.PI + .1; h.scale.set(.55, 1.5, 1); g.add(h); } }
}
/* Gölgeyi birkaç kutu düşürür; ayrıntılı ağ gölge haritasına girmez */
let GM = null; function golgeler(L) { GM ??= Object.assign(new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), { userData: { keep: 1 } }); const q = new T.Group(); for (const [w, h, d, x, y, z] of L) q.add(box(w, h, d, GM, x, y, z)); return bake(q, false, 0, 1); }
/* s: yolun hangi yanı, E: yol kenarı, tz: orta, o: { eu, snow, lamp, rnd, kok } */
export function* tesisKur(st, s, E, tz, o) {
  malz(); const { eu, snow, lamp, rnd } = o, g = new T.Group(), rk = mat(eu ? '#0b4a96' : '#c1191e', { roughness: .4 }), rk2 = mat(eu ? '#37b26a' : '#ffc21a', { roughness: .45 }), bz = mat('#f1f2f0', { roughness: .5 }), bet = mat('#a9a8a2', { roughness: .95 }), kar = mat('#eef3f7', { roughness: 1 }), cx = E + 10.6, cz = 1.5, K = [[12.4, .9, 23.8, cx, 5.52, cz], [8.6, 4.5, 19, E + 31.3, 2.3, -2], [2.5, 5, .34, E + 3, 4.2, 23]]; for (const x of [7.7, 13.5]) for (const z of [-4.9, 7.9]) K.push([.36, 5, .36, E + x, 2.6, z]); g.position.set(0, 0, tz); if (s < 0) g.rotation.y = Math.PI;
  g.add(zemin(E, snow)); for (const x of [7.7, 13.5]) g.add(box(.95, .2, 14, bet, E + x, .13, cz, false), box(.99, .08, 14.04, rk2, E + x, .1, cz, false));
  yield; for (const x of [7.7, 13.5]) { for (const z of [-2.4, 5.4]) pompa(g, E + x, z, rk); for (const z of [-4.9, 7.9]) g.add(rbox(.36, 5, .36, .06, bz, E + x, 2.6, z), box(.4, .9, .4, rk, E + x, .65, z)); g.add(rbox(.5, .8, .5, .1, S.d_dark, E + x, .6, 1.5)); }
  // Sundurma: alın yazıları, tavan ışıkları
  g.add(box(12.4, .84, 23.8, bz, cx, 5.52, cz), box(11.8, .1, 23.2, snow ? kar : mat('#b9bcbd', { roughness: .9 }), cx, 6.0, cz)); const F = eu ? 320 : 256; for (const q of [1, -1]) g.add(pano(24, 1.02, [0, F + 1, 1024, F + 63], cx + q * 6.26, 5.52, cz, q * PI2), pano(12.52, 1.02, [0, F + 1, 512, F + 63], cx, 5.52, cz + q * 12, q > 0 ? 0 : Math.PI)); for (const x of [-4.1, 0, 4.1]) for (let i = 0; i < 4; i++) g.add(box(.95, .05, .95, lamp, cx + x, 5.09, cz - 8.4 + i * 5.6, false));
  g.add((() => { const q = pano(26, 34, [896, 896, 1024, 1024], cx, .075, cz, 0, IM); q.rotation.set(-PI2, 0, 0); q.renderOrder = 1; return q; })());
  yield; // Market ve lokanta
  { const x = E + 31.3, z = -2, W = 8.6, L = 19, dv = mat(eu ? '#d8d4c8' : '#e6e2d6', { roughness: .92 }); g.add(box(W, 4.4, L, dv, x, 2.25, z), box(W + .3, .34, L + .3, snow ? kar : mat('#8d8b84', { roughness: .9 }), x, 4.6, z), pano(L, 4.3, [0, 0, 1024, 256], x - W / 2 - .02, 2.2, z, -PI2), pano(5.6, .93, [640, eu ? 832 : 704, 1024, eu ? 896 : 768], x - W / 2 - .09, 3.92, z - 5.9, -PI2), pano(6.4, 1.06, [640, eu ? 768 : 640, 1024, eu ? 832 : 704], x - W / 2 - .09, 3.92, z + 4.9, -PI2), box(1.5, .1, L, mat('#33383c', { roughness: .6 }), x - W / 2 - .75, 3.3, z), box(2.2, .16, L + 1.4, bet, x - W / 2 - 1.1, .12, z, false));
    /* Yan duvarlar: tabela, pencere, kapı */ { const cam = mat('#29333a', { roughness: .18, metalness: .2 }), k = mat('#5d6266', { roughness: .6 }); for (const q of [1, -1]) { const Z = z + q * (L / 2 + .03); g.add(pano(5.2, .86, [640, q > 0 ? (eu ? 832 : 704) : (eu ? 768 : 640), 1024, q > 0 ? (eu ? 896 : 768) : (eu ? 832 : 704)], x, 3.75, Z + q * .03, q > 0 ? 0 : Math.PI)); for (const u of [-2.6, -.9, .8]) g.add(box(1.06, .86, .05, bz, x + u, 2.35, Z, false), box(.92, .72, .07, cam, x + u, 2.35, Z, false)); g.add(box(1.0, 2.1, .06, k, x + 3, 1.2, Z, false), box(W, .5, .05, k, x, .3, Z, false)); } }
    for (const q of [-6, -1, 5]) g.add(rbox(1.2, .85, 1.2, .08, mat('#c9cdce', { roughness: .6 }), x + 1, 5.15, z + q)); g.add(cyl(.16, 1.6, S.steel, x + 2.6, 5.4, z - 8, '', 8), box(.7, 1.9, 1.0, bz, x - W / 2 - .5, 1.15, z + 8.7), pano(1.0, 1.9, [768, 384, 896, 640], x - W / 2 - .86, 1.15, z + 8.7, -PI2), box(.7, 1.8, 1.5, S.dark, x - W / 2 - .5, 1.1, z - 9.0), pano(1.5, 1.8, [896, 384, 1024, 640], x - W / 2 - .86, 1.1, z - 9.0, -PI2));
    for (let i = 0; i < 3; i++) { const q = z - 14 - i * 3.4, X = E + 27 + (i % 2) * 3; g.add(rbox(1.7, .07, .85, .02, S.wood, X, .8, q), rbox(1.7, .06, .28, .02, S.wood, X, .5, q - .72), rbox(1.7, .06, .28, .02, S.wood, X, .5, q + .72), box(.1, .74, 1.3, S.wood, X - .6, .42, q), box(.1, .74, 1.3, S.wood, X + .6, .42, q)); if (i < 2) g.add(cyl(.03, 2.5, S.steel, X, 1.3, q, '', 6), mesh(new T.ConeGeometry(1.5, .5, 8, 1), i ? rk : rk2, X, 2.6, q)); } }
  yield; // Totem, park levhası, flamalar, aydınlatma
  { const x = E + 3, z = 23, k = eu ? 320 : 0; g.add(box(2.5, 5.0, .34, bz, x, 4.2, z), box(.24, 1.8, .24, S.steel, x - .8, .85, z), box(.24, 1.8, .24, S.steel, x + .8, .85, z)); for (const q of [1, -1]) g.add(pano(2.42, 4.9, [k + 1, 385, k + 319, 1023], x, 4.2, z + q * .18, q > 0 ? 0 : Math.PI)); g.add(cyl(.05, 3, S.steel, E + 15.5, 1.5, 42.5, '', 7), box(1.16, 1.16, .05, S.steel, E + 15.5, 3, 42.4), pano(1.12, 1.12, eu ? [640, 896, 768, 1024] : [768, 896, 896, 1024], E + 15.5, 3, 42.44, 0)); for (let i = 0; i < 3; i++) g.add(cyl(.045, 6.4, S.steel, E + 3.2, 3.2, 15 - i * 3.2, '', 7), box(.03, 2.3, .95, i % 2 ? rk2 : rk, E + 3.2, 5.0, 14.45 - i * 3.2)); }
  for (const [x, z, y] of [[3.8, -21, 1], [18.6, -17, 1], [25, 15.5, -1], [35.4, -34, -1]]) g.add(cyl(.09, 8.4, S.steel, E + x, 4.2, z, '', 8), box(1.9, .1, .34, lamp, E + x + y * .9, 8.4, z, false));
  yield; const P = [1, 4, 5].slice(0, 2 + (rnd() < .5 ? 1 : 0)), n0 = rnd() * 6 | 0; for (let i = 0; i < P.length; i++) { const q = parkTir(n0 + i); q.position.set(E + 27.2, .05, -47 + 3.9 * (P[i] + .5)); q.rotation.y = i === 1 ? -PI2 : PI2; g.add(q); K.push([16.2, 3.6, 2.5, E + 27.2, 2.1, q.position.z]); yield; }
  for (const [x, z, a] of [[22.2, -5.1, -PI2], [22.2, .1, PI2], [22.1, 7.9, -PI2], [10.7, 4.6, 0]]) { if (rnd() < .2) continue; const q = parkAraba(rnd() * 40 | 0); q.position.set(E + x, .05, z + (rnd() - .5) * .3); q.rotation.y = a; g.add(q); K.push(a ? [4.2, 1.3, 1.7, E + x, .75, z] : [1.7, 1.3, 4.2, E + x, .75, z]); yield; }
  insan(g, E + 9.3, .06, 5.9, PI2, 3); insan(g, E + 25.6, .2, 2.4, -PI2, 8); insan(g, E + 25.4, .2, 1.6, PI2, 14); insan(g, E + 26.2, .2, -8.2, .4, 21); if (rnd() < .6) insan(g, E + 19, .06, -29, 2.4, 5); st.add(g); { const q = golgeler(K); q.position.z = tz; q.rotation.y = g.rotation.y; o.kok.add(q); }
}
