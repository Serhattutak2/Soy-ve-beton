// Kaldırımdaki insanlar: 16 farklı kişi bir kez kurulur, sonra kopyaları yerleştirilir
import * as T from './three.module.min.js';
import { V3, mat, mesh, box, bake } from './truck.js';

const UST = ['#7a2a26', '#2c4464', '#3f4a3a', '#c9c2b2', '#1f2329', '#6b5842', '#8a8f94', '#a8752f', '#4d2f4a', '#2f6f78', '#b9b3a6', '#33383f'], ALT = ['#23272d', '#33414f', '#5c5344', '#1d2b3f', '#6f6a60', '#2b2523'], TEN = ['#c98f62', '#d9a67c', '#b67f56', '#e0b48c'], SAC = ['#1d1510', '#3a2618', '#141313', '#8a8682', '#5b3b22'];
const uzuv = (g, a, b, r0, r1, m, n = 6) => { const d = b.clone().sub(a), o = mesh(new T.CylinderGeometry(r1, r0, d.length() + .045, n, 1, true), m); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); g.add(o); }, top = (g, r, m, x, y, z, sx = 1, sy = 1, sz = 1, n = 8) => { const o = mesh(new T.SphereGeometry(r, n, Math.round(n * .75)), m, x, y, z, false); o.scale.set(sx, sy, sz); g.add(o); };
function kur(k, fz = 1, yur = 0) {
  let q = 31 + k * 733; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; r(); r();
  const g = new T.Group(), kadin = k % 2, kap = kadin && k % 8 === 3, kaban = r() < .45, dur = !yur && k % 4 === 0, ust = mat(UST[(k * 5) % UST.length], { roughness: .92 }), alt = mat(ALT[(k * 3 + 1) % ALT.length], { roughness: .95 }), ten = mat(TEN[k % 4], { roughness: .75 }), sac = mat(SAC[(k * 7) % 5], { roughness: .9 }), ayk = mat(k % 3 ? '#1c1a19' : '#d8d5cd', { roughness: .7 }), en = kadin ? .9 : 1, ad = dur ? .03 : .2 + r() * .08;
  // Gövde ve varsa kaban eteği
  const P = [[.14, .9], [.158 * (kadin ? 1.06 : 1), .97], [kadin ? .132 : .15, 1.12], [.172, 1.28], [.183, 1.37], [.15, 1.445], [.066, 1.49], [.056, 1.54]]; if (kaban) P.splice(0, 1, [.215, .56], [.19, .78]); else if (kadin && r() < .4) P.splice(0, 1, [.23, .5], [.18, .8]); const L = new T.LatheGeometry(P.map(([x, y]) => new T.Vector2(x * en, y)), 8), t = mesh(L, ust); t.scale.z = .66; g.add(t);
  // Bacaklar: biri önde, biri arkada; ayakkabılar
  for (const s of [1, -1]) { const z = -s * ad * fz * (yur ? 1.25 : 1), h = V3(s * .082, .92, 0), d = V3(s * .088, .5, z * .5 - (dur ? 0 : .05)), a = V3(s * .092, s < 0 && !dur ? .13 : .08, z + (s < 0 && !dur ? .06 : 0)); uzuv(g, h, d, .09, .066, alt); uzuv(g, d, a, .066, .05, alt); const b = box(.088, .07, .24, ayk, a.x, a.y - .035, a.z - .05); b.rotation.x = s < 0 && !dur ? .5 : 0; g.add(b); }
  // Kollar
  for (const s of [1, -1]) { const z = dur ? -.02 : s * ad * .8 * fz, o = V3(s * .175 * en, 1.4, 0), d = V3(s * .225 * en, 1.14, z * .45 + .02), e = dur && k % 8 === 0 ? V3(s * .05, 1.12, -.2) : V3(s * .215 * en, .9, z - .06); uzuv(g, o, d, .056, .046, ust, 5); uzuv(g, d, e, .046, .036, ust, 5); g.add(box(.055, .1, .075, ten, e.x, e.y - .03, e.z, false)); }
  // Baş, saç, başörtüsü
  const y = 1.64; if (kap) { const o = mat(['#8e3b46', '#355c7d', '#6c5b7b', '#c9b79c'][k % 4], { roughness: .85 }); top(g, .118, o, 0, y + .01, .012, .92, 1.14, 1.05, 8); top(g, .098, ten, 0, y - .004, -.034, .84, 1.12, .95, 8); const c = mesh(new T.CylinderGeometry(.06, .165, .17, 10, 1, true), o, 0, 1.49, 0); c.scale.z = .75; g.add(c); }
  else { top(g, .1, ten, 0, y, 0, .86, 1.18, 1, 8); const h = mesh(new T.SphereGeometry(.108, 8, 5, 0, 6.3, 0, 1.75), sac, 0, y + .012, .016, false); h.scale.set(.9, 1.16, 1.02); h.rotation.x = .3; g.add(h); if (kadin) top(g, .1, sac, 0, y - .1, .05, .95, 1.5, .5, 7); else if (k % 6 === 2) { const s = mesh(new T.CylinderGeometry(.104, .108, .07, 10), mat('#4b5157', { roughness: .9 }), 0, y + .085, 0); g.add(s, box(.13, .012, .09, mat('#4b5157', { roughness: .9 }), 0, y + .06, -.11, false)); } }
  // Çanta, sırt çantası, poşet
  if (k % 5 === 1) g.add(box(.26, .34, .13, mat('#3b4a3c', { roughness: .85 }), 0, 1.22, .18)); else if (k % 5 === 3) { g.add(box(.05, .24, .26, mat('#5a3a26', { roughness: .6 }), .27 * en, .84, .02)); uzuv(g, V3(.12, 1.46, 0), V3(.26, .96, .02), .008, .008, mat('#5a3a26'), 4); } else if (k % 5 === 4) g.add(box(.2, .26, .1, mat('#e4e1d6', { roughness: .7 }), -.24 * en, .7, -.06));
  g.scale.setScalar(kadin ? .93 + r() * .05 : .98 + r() * .07); const o = new T.Group(); o.add(g); return bake(o, false, 1);
}
const K = [];
export function insan(st, x, y, z, a, k) { const n = k % 16, o = (K[n] ??= kur(n)).clone(); o.position.set(x, y, z); o.rotation.y = a; st.add(o); }
/* Yürüyen kişi: üç adım karesi, sırayla görünür */
const Y = []; export function yuruyen(k) { const n = k % 16, g = new T.Group(); for (const o of (Y[n] ??= [1, 0, -1].map(f => kur(n, f, 1)))) g.add(o.clone()); return g; }
