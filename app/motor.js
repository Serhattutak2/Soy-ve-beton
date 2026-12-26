// Motor, 12 ileri otomatik şanzıman ve kabin süspansiyonu. Sürüş, göstergeler ve motor sesi aynı değerleri kullanır.
const ORAN = [14.94, 11.73, 9.04, 7.09, 5.54, 4.35, 3.44, 2.7, 2.08, 1.63, 1.27, 1], CEVRE = 3.16, AKS = 2.53, sik = (v, a, b) => Math.max(a, Math.min(b, v));
/* g vites (0-11), n devir, y yük, k vites değişim süresi, b iki vites arası bekleme, tb turbo basıncı, fr fren, el elektrikli
   sin sinyal yönü, uz dinleyen uzaklığı çarpanı, dop Doppler çarpanı, ic kabin içi, ol ses olayları */
export const motor = { g: 11, n: 600, y: 0, k: 0, b: 0, tb: 0, fr: 0, el: 0, v: 0, sin: 0, uz: 1, dop: 1, ic: 0, ol: [], man: 0, guc: 1, rt: 0, tini: null };
/* Elle vites: d +1 ya da -1 */
export function vitesEl(d) { const M = motor, g = sik(M.g + d, 0, 11); if (M.el || g === M.g || (d < 0 && devir(M.v, g) > 2250)) return false; M.ol.push([d > 0 ? 'yukari' : 'asagi']); M.g = g; M.k = .22; return true; }
const devir = (v, g) => v / 3.6 / CEVRE * 60 * AKS * ORAN[g];
/* Sürüşe girerken hıza uygun vites */
export function vitesKur(v, el) { const M = motor; let g = 11; while (g > 0 && devir(v, g) < 1000) g--; Object.assign(M, { g, n: Math.max(560, devir(v, g)), y: .3, k: 0, b: 0, tb: .2, fr: 0, el: el ? 1 : 0, v, sin: 0, uz: 1, dop: 1 }); M.ol.length = 0; Object.assign(sus, { p: 0, pv: 0, r: 0, rv: 0, h: 0, hv: 0 }); }
/* Bir adım ilerletir; vites değişirken çekiş kesilir (0 döner) */
export function sanziman(dt, v, gaz, fren) {
  const M = motor; M.v = v; M.fr = fren ? 1 : 0; M.k = Math.max(0, M.k - dt); M.b = Math.max(0, M.b - dt);
  if (M.el) { M.n = v * 95; M.y += ((fren ? -.6 : gaz) - M.y) * Math.min(1, dt * 6); return 1; }
  const ust = 1330 + 390 * gaz, alt = fren ? 1080 : 860 + 240 * gaz;
  const n = devir(v, M.g); if (M.man) { M.guc = n < 700 && M.g > 0 ? .25 : n < 950 && M.g > 0 ? .6 : n > 2100 ? .05 : n > 1900 ? .5 : n > 1050 && n < 1550 ? 1.12 : .95; if (n > 2300) { M.g = Math.min(11, M.g + 1); M.k = .3; } while (M.g > 0 && n < 480 && v < 12) { M.g--; if (devir(v, M.g) > 700) break; } } else if (M.rt && !gaz && n < 1500 && M.g > 0 && devir(v, M.g - 1) < 2050 && !M.k && !M.b) { M.g--; M.k = .3; M.b = .5; M.ol.push(['asagi']); } else if (!M.k && (!M.b || n > ust + 160)) { let g = M.g; if (n > ust && g < 11) g += g < 10 && devir(v, g + 2) > 1020 ? 2 : 1; else if (n < alt) while (g > 0 && devir(v, g) < alt) g--; if (g !== M.g) { M.ol.push([g > M.g ? 'yukari' : 'asagi']); M.g = g; M.k = .3; M.b = fren ? .5 : 1.1; } }
  const h = v < 4 ? 560 + gaz * 700 : sik(devir(v, M.g), 560, 2150); M.n += (h - M.n) * Math.min(1, dt * (M.k ? 7 : 12));
  M.y += ((M.k > .1 || fren ? 0 : gaz) - M.y) * Math.min(1, dt * 9); M.tb += (M.y * Math.min(1, M.n / 1350) - M.tb) * Math.min(1, dt * (M.y > M.tb ? 1.7 : 2.6)); if (M.ol.length > 6) M.ol.shift(); return M.k > .1 ? 0 : 1;
}
/* Kabin, yaylar üzerinde şasiden ayrı salınır. a: ileri ivme (km/sa/sn), yan: sağa ivme (m/sn²), puru: yol pürüzü */
export const sus = { p: 0, pv: 0, r: 0, rv: 0, h: 0, hv: 0, s: 0 };
export function salin(dt, v, a, yan, puru) {
  const K = sus, n = Math.max(1, Math.ceil(dt / .017)), h = dt / n;
  for (let i = 0; i < n; i++) {
    K.s += v / 3.6 * h; const g = Math.min(1.3, v / 75) * puru, s = K.s, y1 = g * (.0026 * Math.sin(s * .31) * Math.sin(s * .047 + 1) + .0011 * Math.sin(s * .83 + 2)), y2 = g * (.0024 * Math.sin(s * .23 + 1) * Math.sin(s * .031) + .001 * Math.sin(s * .67)), y3 = g * .006 * Math.sin(s * .37 + .6) * Math.sin(s * .053);
    K.pv += ((sik(a * .00075, -.031, .016) + y1 - K.p) * 60 - K.pv * 4.6) * h; K.p += K.pv * h; K.rv += ((sik(yan * .007, -.03, .03) + y2 - K.r) * 46 - K.rv * 4.4) * h; K.r += K.rv * h; K.hv += ((y3 - K.h) * 90 - K.hv * 6) * h; K.h += K.hv * h;
  }
}
/* Kabin gövdesini ön alt mafsalından döndürür. F: aracın önü */
export function kabinEg(o, F, k = 1) { const p = sus.p * k, r = sus.r * k, z = F + 1, y = .95; o.rotation.set(p, 0, r); const cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r); /* konum = mafsal - R·mafsal; R = Rx·Rz */ const x1 = -sr * y, y1 = cr * y; o.position.set(-x1, y - (cp * y1 - sp * z) + sus.h * k, z - (sp * y1 + cp * z)); }
