// Navigasyonun yoldaki karşılığı: çıkış levhaları, kavşaklar ve hız sınırı tabelaları
import * as T from './three.module.min.js';
import { S, box, cyl, mesh, canvas } from './truck.js';
const pano = (m, w, h, x, y, z) => mesh(new T.PlaneGeometry(w, h), m, x, y, z, false), yazi = (w, h, f) => { const map = canvas(w, h, f); return new T.MeshStandardMaterial({ map, roughness: .5, alphaTest: .4, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0 }); };
const F = (c, x, X, Y, px, w, a = 'left') => { c.font = `900 ${px}px Overpass, Arial`; c.textAlign = a; c.textBaseline = 'middle'; c.fillText(x, X, Y, w); };
function zemin(c, w, h, renk) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 20); c.fill(); c.fillStyle = renk; c.beginPath(); c.roundRect(9, 9, w - 18, h - 18, 15); c.fill(); c.fillStyle = '#fff'; c.strokeStyle = '#fff'; }
/* Şerit levhası: ad, yol numarası, aşağı ya da yana ok */
const levha = (ad, no, renk, ok) => yazi(512, 256, (c, w, h) => { zemin(c, w, h, renk); F(c, ad, 34, 74, 66, 444); if (no) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(34, 140, 40 + no.length * 30, 68, 10); c.fill(); c.fillStyle = renk; F(c, no, 54, 178, 50, 200); } c.lineWidth = 19; c.lineCap = 'square'; c.lineJoin = 'miter'; c.beginPath(); if (ok) { c.moveTo(372, 206); c.lineTo(448, 142); c.moveTo(396, 138); c.lineTo(452, 138); c.lineTo(452, 192); } else { c.moveTo(418, 128); c.lineTo(418, 206); c.moveTo(384, 176); c.lineTo(418, 210); c.lineTo(452, 176); } c.stroke(); });
const hiz = {}, hizM = n => hiz[n] ??= Object.assign(yazi(192, 192, (c, w) => { c.fillStyle = '#c8231d'; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 3, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 26, 0, 7); c.fill(); c.fillStyle = '#111'; F(c, String(n), w / 2, w / 2 + 7, 88, 140, 'center'); }), { userData: { keep: 1 } });
export function navKur(scene, two) {
  const kok = new T.Group(), L = [], N = { kok, L }; scene.add(kok); const ek = (d, k, g, o = {}) => { const q = { d, k, g, ...o }; g.visible = false; kok.add(g); L.push(q); return q; };
  /* Hız sınırı tabelası */
  N.hiz = (d, n, cb) => { const g = new T.Group(), x = two ? 6.1 : 9.0; g.add(cyl(.05, 3, S.steel, x, 1.5, 0, '', 8), pano(hizM(n), 1.15, 1.15, x, 2.9, .06)); return ek(d, 'hiz', g, { n, cb }); };
  /* Çıkış: yan 1 sağ şerit, 0 sol şerit. İki yönlü yolda tek levha, yavaş geçmek gerekir */
  N.cikis = (d, { ad, no, yan, diger, mot }, cb) => {
    const r = mot ? '#0a7a44' : '#1656a8', a = levha(ad, no, r, two || yan), b = two ? null : levha(diger, '', r, 0), M = [a, b].filter(Boolean), on = new T.Group(); on.add(cyl(.07, 3.6, S.steel, two ? 6.2 : 9.2, 1.8, 0, '', 8), cyl(.07, 3.6, S.steel, two ? 8.4 : 11.4, 1.8, 0, '', 8), pano(a, 3.4, 1.7, two ? 7.3 : 10.3, 3.5, .08), box(3.4, 1.7, .05, S.steel, two ? 7.3 : 10.3, 3.5, .03)); ek(d - 260, 'on', on);
    const g = new T.Group(); if (two) g.add(cyl(.07, 3.8, S.steel, 6.4, 1.9, 0, '', 8), cyl(.07, 3.8, S.steel, 9.2, 1.9, 0, '', 8), pano(a, 4.2, 2.1, 7.8, 3.8, .08), box(4.2, 2.1, .05, S.steel, 7.8, 3.8, .03));
    else { for (const x of [-.35, 9.1]) g.add(box(.32, 7.9, .32, S.steel, x, 3.95, -.3), box(.7, .16, .7, S.steel, x, .08, -.3)); g.add(box(9.8, .2, .2, S.steel, 4.37, 7.7, -.2), box(9.8, .2, .2, S.steel, 4.37, 6.3, -.2)); for (const [m, x] of [[yan ? b : a, 1.95], [yan ? a : b, 6.35]]) g.add(pano(m, 4.1, 2.05, x, 6.95, .12), box(4.1, 2.05, .06, S.steel, x, 6.95, .04)); }
    return ek(d, 'cikis', g, { yan, cb, M, ad, no });
  };
  N.isik = n => { for (const q of L) for (const m of q.M || [hizM(q.n || 90)]) if (m.emissiveIntensity !== n) m.emissiveIntensity = n; };
  N.adim = (D, F0) => { for (const q of L) { const z = q.z = -(q.d - D.dist) * 1.25; q.g.position.z = z; q.g.visible = z > -420 && z < 60; if (!q.gc && z > F0) { q.gc = 1; q.cb && q.cb(q); } } };
  /* Geçilenleri at */
  N.temizle = () => { for (let i = L.length; i--;) if (L[i].z > 58) { sil(L[i]); L.splice(i, 1); } }; const sil = q => { kok.remove(q.g); q.g.traverse(o => o.isMesh && o.geometry.dispose()); for (const m of q.M || []) { m.map.dispose(); m.dispose(); } };
  N.sil = () => { L.forEach(sil); L.length = 0; scene.remove(kok); }; return N;
}
