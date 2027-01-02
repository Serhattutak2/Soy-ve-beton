// Kabin: tek parça kabuk. Cam, ızgara, far, basamak ve çamurluk boşlukları gerçekten oyulur; içleri ayrı parçalarla doldurulur.
// Tasarımlar oyuna özgüdür, gerçek marka arması kullanılmaz.
import * as T from './three.module.min.js';
import { susKur, cizgiBoya } from './sus.js';
import { S, V3, mat, mesh, box, cyl, rbox, loft, smooth, canvas } from './truck.js';

const UW = 3.4, V0 = .3, VH = 3.8;
const lerp = (a, b, t) => a + (b - a) * t, cl = (x, a, b) => Math.max(a, Math.min(b, x)), yum = t => t * t * (3 - 2 * t);
// Köşe yarıçapına bağlı ölçüler her kabinde yeniden hesaplanır (u: ön ortadan yana açılmış mesafe)
let RF, BUL, FL, AR, U1, ZR, UE, UA, UD, HW, W, F, B, AX, DOOR;
function boyut(k) { HW = k.hw ?? 1.23; W = HW * 2; F = k.F ?? -2.62; B = k.B ?? -.42; AX = k.AX ?? -1.28; DOOR = k.DOOR ?? -1.0; RF = k.rf ?? .3; BUL = k.bul ?? .09; FL = HW - RF; AR = RF * Math.PI / 2; U1 = FL + AR; ZR = F + RF + BUL * (FL / HW) ** 2; UE = U1 + B - ZR; UA = U1 + AX - ZR; UD = U1 + DOOR - ZR; }
export const CAM = k => k.wt ?? Math.min(2.84, k.H - .28);
const enY = y => HW - (y > 1.6 ? (y - 1.6) * .034 : (1.6 - y) * .016); // gövde 1,6 m'de en geniş: yanda yumuşak bir kat çizgisi oluşur

/* Kabuk yüzeyi */
function shape(k) {
  boyut(k); const H = k.H, wb = k.wb ?? 1.98, wt = CAM(k), rk = k.rk, fr = k.fr ?? Math.min(rk, .3) + .1, rr = k.rr ?? .26, ch = k.cene ?? 1, bel = k.bel ?? .012;
  const FP = k.hood ? [[.34, 0], [wb - .1, bel]] : [[.34, .085], [.37, .03], [.41, -.02], [.47, -.05 * ch], [.6, -.078 * ch], [.76, -.078 * ch], [.845, -.062 * ch], [.88, -.02], [.95, -.004], [1.05, 0], [wb - .1, bel]];
  const f0 = y => {
    if (y >= wb - .1) { const q = y - wb + .1, s = .16, up = Math.max(0, y - wt - .08); return bel + rk * ((q < s ? q * q / (2 * s) : q - s / 2) - up) + up * fr; }
    let i = 0; while (i < FP.length - 2 && FP[i + 1][0] < y) i++; const a = FP[i], b = FP[i + 1], t = cl((y - a[0]) / (b[0] - a[0]), 0, 1); return lerp(a[1], b[1], (yum(t) + t) / 2);
  };
  const rd = (y, R) => { const t = cl((y - H + R) / R, 0, 1); return 1 - Math.sqrt(1 - t * t); };
  const f = y => F + f0(y) + 1.4 * rr * rd(y, rr), hw = y => enY(y) - .17 * rd(y, .2) - .03 * cl((.44 - y) / .1, 0, 1);
  const zs = y => { const h = hw(y); return f(y) + BUL * ((h - RF) / h) ** 2 + RF; };
  const at = (u, y) => {
    const s = u < 0 ? -1 : 1, a = Math.abs(u), h = hw(y), fl = h - RF; let x, z;
    if (a <= FL) { x = a / FL * fl; z = f(y) + BUL * (x / h) ** 2; } else if (a <= U1) { const q = (a - FL) / AR * Math.PI / 2; x = fl + Math.sin(q) * RF; z = f(y) + BUL * (fl / h) ** 2 + RF - Math.cos(q) * RF; } else { const t = (a - U1) / (UE - U1) * 2 - 1; x = h - .008 * t * t; z = Math.max(zs(y), ZR + a - U1); }
    return V3(s * x, y, z);
  };
  const nor = (u, y) => { const e = .006, du = at(u + e, y).sub(at(u - e, y)), dy = at(u, y + e).sub(at(u, y - e)); return dy.cross(du).normalize(); };
  return { H, f, hw, zs, at, nor, wb, wt, yb: k.yb ?? .34 };
}

/* ---- Yüzey üzerinde parça kurma araçları ---- */
const uv = (u, y) => [Math.min(.998, Math.abs(u) / UW), cl((y - V0) / VH, .002, .998)];
const geo = (P, I, U, N) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); if (U) g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); if (N) g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); return g; };
function grid(P, U, nx, ny, m, flip) { const ix = []; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, d = a + nx, c = d + 1; flip ? ix.push(a, b, d, b, c, d) : ix.push(a, d, b, b, d, c); } return mesh(geo(P, ix, U), m); }
function shell(q, A, P) {
  const g = new T.Group(), H = q.H, half = [0, .15, .3, .45, .6, .75, FL]; for (let i = 1; i <= 9; i++) half.push(FL + AR * i / 9); for (let u = U1 + .12; u < UE - .05; u += .15) half.push(u); half.push(UE);
  const us = [...half.slice(1).reverse().map(u => -u), ...half], yb = q.yb, ys = [yb, .37, .41, .47, .54, .62, .7, .78, .82, .845, .87, .895, .93, .99, 1.06, 1.25, 1.42, 1.54, 1.585, 1.615, 1.66, 1.8, q.wb - .1, q.wb - .04, q.wb + .02, q.wb + .1, 2.25, 2.45, 2.65, 2.8, 2.92, 3.0].filter((y, i, a) => y < H - .28 && (!i || (y > yb && y > a[i - 1]))); const y0 = ys.at(-1); for (let y = y0 + .16; y < H - .3; y += .16) ys.push(y); for (const t of [0, .25, .45, .62, .76, .87, .95, 1]) ys.push(H - .26 + .26 * t);
  const p = [], t = []; for (const y of ys) for (const u of us) { p.push(...q.at(u, y)); t.push(...uv(u, y)); }
  const zc = (q.f(H) + B) / 2; for (const r of [.12, .3, .55, .8, 1]) for (const u of us) { const c = q.at(u, H); p.push(c.x * (1 - r), H + .05 * Math.sin(r * Math.PI / 2), lerp(c.z, zc, r)); t.push(.96, .96); }
  g.add(grid(p, t, us.length, ys.length + 5, A));
  const bp = [], bt = []; for (const y of ys) for (const s of [-1, 1]) { bp.push(s * q.at(UE, y).x, Math.max(y, .8), B); bt.push(.96, .96); } g.add(grid(bp, bt, 2, ys.length, P, 1)); return g;
}
/* Yüzeye oturan yastık parça */
function samp(L, r, n) { r = Math.min(r, L / 2); const e = [0, .1, .3, .6, 1].map(t => t * r / L), o = [...e]; for (let i = 1; i < n; i++) o.push(lerp(r / L, 1 - r / L, i / n)); for (const t of e.slice().reverse()) o.push(1 - t); return o; }
function patch(q, u0, u1, lo, hi, d, m, { r = .02, n = 8, nv = 2, off = 0, flip = 0, s = 1 } = {}) {
  const fn = x => typeof x === 'function' ? x : () => x, l = fn(lo), h = fn(hi), o = fn(off), L = u1 - u0, us = samp(L, r, n), vs = samp(Math.max(h(.5) - l(.5), .01), r, nv), P = [], U = [];
  for (const v of vs) for (const a0 of us) { const a = s > 0 ? a0 : 1 - a0, u = s * lerp(u0, u1, a), hh = h(a) - l(a), y = l(a) + hh * v, da = Math.min(1, Math.min(a, 1 - a) * L / r), db = Math.min(1, Math.min(v, 1 - v) * hh / r), t = da < 1 && db < 1 ? Math.max(0, 1 - Math.hypot(1 - da, 1 - db)) : Math.min(da, db), p = q.at(u, y).addScaledVector(q.nor(u, y), o(v, a) - (off ? 0 : .006) + d * Math.sqrt(1 - (1 - t) ** 2)); P.push(...p); U.push(...uv(u, y)); }
  return grid(P, U, us.length, vs.length, m, flip);
}
/* Köşeleri yuvarlatılmış çokgen: [u, y, yarıçap?] */
function yuv(p, r = .03, n = 5) {
  const N = p.length, o = []; for (let i = 0; i < N; i++) { const a = p[(i + N - 1) % N], b = p[i], c = p[(i + 1) % N], R = b[2] ?? r, ax = a[0] - b[0], ay = a[1] - b[1], cx = c[0] - b[0], cy = c[1] - b[1], la = Math.hypot(ax, ay), lc = Math.hypot(cx, cy), w = Math.acos(cl((ax * cx + ay * cy) / (la * lc), -1, 1)), d = Math.min(R / Math.tan(w / 2), la * .48, lc * .48); if (d < .002) { o.push([b[0], b[1]]); continue; }
    const p0 = [b[0] + ax / la * d, b[1] + ay / la * d], p1 = [b[0] + cx / lc * d, b[1] + cy / lc * d]; for (let k = 0; k <= n; k++) { const t = k / n, s = 1 - t; o.push([s * s * p0[0] + 2 * s * t * b[0] + t * t * p1[0], s * s * p0[1] + 2 * s * t * b[1] + t * t * p1[1]]); } } return o;
}
const sim = h => [...h, ...h.map(([u, y, r]) => [-u, y, r]).reverse()], ayna = p => p.map(([u, y]) => [-u, y]).reverse();
const alan = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const sik = (p, e = .06, ac) => { const o = []; for (let i = 0; i < p.length - (ac ? 1 : 0); i++) { const a = p[i], b = p[(i + 1) % p.length], n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / e)); for (let k = 0; k < n; k++) o.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); } if (ac) o.push(p.at(-1)); return o; };
function kirp(p, ax, v, yon) { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], x = (a[ax] - v) * yon, z = (b[ax] - v) * yon; if (x >= 0) o.push(a); if ((x >= 0) !== (z >= 0)) { const t = x / (x - z); o.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } } return o; }
/* Çokgeni yüzeyin eğrisine giydirir (off: dışa doğru kaydırma) */
function yama(q, p, off, m, { ds = .085, dy = .11, uvf = uv, ters = 0 } = {}) {
  const X = p.map(a => a[0]), Y = p.map(a => a[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), nx = Math.max(1, Math.ceil((x1 - x0) / ds)), ny = Math.max(1, Math.ceil((y1 - y0) / dy)), P = [], N = [], U = [], I = [];
  for (let j = 0; j < ny; j++) {
    const r = kirp(kirp(p, 1, lerp(y0, y1, j / ny), 1), 1, lerp(y0, y1, (j + 1) / ny), -1); if (r.length < 3) continue;
    for (let i = 0; i < nx; i++) { const c = kirp(kirp(r, 0, lerp(x0, x1, i / nx), 1), 0, lerp(x0, x1, (i + 1) / nx), -1); if (c.length < 3) continue; const al = alan(c); if (Math.abs(al) < 1e-7) continue; const s = P.length / 3; for (const [u, y] of c) { const n = q.nor(u, y), v = q.at(u, y).addScaledVector(n, off), w = ters ? -1 : 1; P.push(v.x, v.y, v.z); N.push(n.x * w, n.y * w, n.z * w); U.push(...uvf(u, y)); } for (let k = 1; k < c.length - 1; k++) (al > 0) !== !!ters ? I.push(s, s + k + 1, s + k) : I.push(s, s + k, s + k + 1); }
  }
  return mesh(geo(P, I, U, N), m);
}
/* Boşluğun iç duvarı */
function duvar(q, p, o0, o1, m) {
  const D = sik(p), n = D.length, P = [], I = [], sag = alan(p) > 0; for (const [u, y] of D) { const a = q.at(u, y), N = q.nor(u, y); for (const o of [o0, o1]) P.push(a.x + N.x * o, a.y + N.y * o, a.z + N.z * o); }
  for (let i = 0; i < n; i++) { const a = i * 2, b = ((i + 1) % n) * 2; sag ? I.push(a, a + 1, b, b, a + 1, b + 1) : I.push(a, b, a + 1, b, b + 1, a + 1); } return mesh(geo(P, I), m);
}
/* Yüzeye yapışan yarım yuvarlak çıta (fitil, krom çerçeve, ışık çizgisi). ac: açık çizgi */
function cita(q, p, w, h, m, { off = 0, ac = 0, k = 4, e = .055 } = {}) {
  const D = sik(p, e, ac), n = D.length, A = D.map(([u, y]) => [q.at(u, y), q.nor(u, y)]), P = [], I = [], M = k + 1;
  for (let i = 0; i < n; i++) { const a = A[ac ? Math.max(0, i - 1) : (i + n - 1) % n][0], b = A[ac ? Math.min(n - 1, i + 1) : (i + 1) % n][0], [c, N] = A[i], y = b.clone().sub(a).cross(N).normalize(); for (let j = 0; j <= k; j++) { const g = j / k * Math.PI, s = Math.cos(g) * w / 2, t = off + Math.sin(g) * h; P.push(c.x + y.x * s + N.x * t, c.y + y.y * s + N.y * t, c.z + y.z * s + N.z * t); } }
  for (let i = 0; i < n - (ac ? 1 : 0); i++) for (let j = 0; j < k; j++) { const a = i * M + j, b = ((i + 1) % n) * M + j; I.push(a, b, a + 1, b, b + 1, a + 1); } return mesh(geo(P, I), m);
}
/* İçeri uzanan yatay raf (basamak, eşik) */
function raf(q, u0, u1, y, o0, o1, m, t = .02) {
  const n = Math.max(1, Math.ceil((u1 - u0) / .06)), P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n), a = q.at(u, y), N = q.nor(u, y); for (const [o, d] of [[o0, -t], [o0, 0], [o1, 0]]) { P.push(a.x + N.x * o, y + d, a.z + N.z * o); U.push(u * 5, o * 5); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 3; I.push(a, a + 1, b, b, a + 1, b + 1); } const g = geo(P, I, U).toNonIndexed(); g.computeVertexNormals(); return mesh(g, m);
}
/* Yazı ve amblem çıkartması: her iki yanda da doğru okunur. r: doku bölgesi [u0, v0, u1, v1] */
function cikart(q, a, b, y0, y1, m, r = [0, 0, 1, 1], off = .003, e = .08) { const nx = Math.max(1, Math.ceil((b - a) / e)), ny = Math.max(1, Math.ceil((y1 - y0) / e)), P = [], U = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = lerp(a, b, i / nx), y = lerp(y0, y1, j / ny), v = q.at(u, y).addScaledVector(q.nor(u, y), off); P.push(v.x, v.y, v.z); U.push(lerp(r[2], r[0], i / nx), lerp(r[1], r[3], j / ny)); } return grid(P, U, nx + 1, ny + 1, m); }
export const tube = (pts, r, m, n = 16, k = 6) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, k), m);
/* Yuvarlak far camı (merceği, oluğu ve ampulü çizili) */
export function lens(r, x, y, z, ry = Math.PI) { const m = mesh(new T.CircleGeometry(r, 28), S.lamba, x, y, z, false); m.rotation.y = ry; return m; }
export function pebble(w, h, d, m, x, y, z, e = .5) { const g = new T.SphereGeometry(1, 22, 14), p = g.attributes.position, f = (v, s) => Math.sign(v) * Math.abs(v) ** e * s / 2; for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i), w), f(p.getY(i), h), f(p.getZ(i), d)); g.computeVertexNormals(); return mesh(g, m, x, y, z); }
/* Halka şeklinde yansıtıcı yüz */
function huni(r0, z0, r1, z1, m, n = 22) { const P = [], I = []; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, c = Math.cos(a), s = Math.sin(a); P.push(r0 * c, r0 * s, z0, r1 * c, r1 * s, z1); } for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } return mesh(geo(P, I), m, 0, 0, 0, false); }
/* Far birimi: mercekli ya da yansıtıcılı. Öne bakar, bulunduğu yüzeye hafifçe uyar */
function lamba(q, u, y, r, off, tip = 'mercek') {
  const N = q.nor(u, y), g = new T.Group(), kr = S.chrome; g.position.copy(q.at(u, y).addScaledVector(N, off)); g.quaternion.setFromUnitVectors(V3(0, 0, 1), N.clone().add(V3(0, 0, -1.9)).normalize());
  if (tip === 'mercek') { const G = new T.SphereGeometry(r * .8, 20, 8, 0, 6.2832, 0, 1.25); G.rotateX(Math.PI / 2); g.add(huni(r * 1.1, .004, r * .8, -.022, kr), mesh(new T.TorusGeometry(r * 1.1, r * .07, 6, 26), kr, 0, 0, .004, false), mesh(G, S.mercek, 0, 0, -.018 - r * .1, false)); }
  else { const G = new T.SphereGeometry(r * .26, 12, 6, 0, 6.2832, 0, 1.5); G.rotateX(Math.PI / 2); g.add(huni(r * 1.02, .012, r * .62, -.02, kr), huni(r * .62, -.02, .001, -.032, S.lamba2 || S.lamba), mesh(new T.TorusGeometry(r * 1.02, r * .06, 6, 26), kr, 0, 0, .012, false), mesh(G, S.mercek, 0, 0, -.028, false)); }
  return g;
}

/* ---- Boya haritası ---- */
const yol = (p, ac) => { const q = new Path2D(); p.forEach((a, i) => i ? q.lineTo(a[0], a[1]) : q.moveTo(a[0], a[1])); if (!ac) q.closePath(); return q; }, poly = (p, r = 0, ac) => yol(r ? yuv(p, r) : p, ac), line = p => yol(p, 1), circ = (u, y, r) => { const q = new Path2D(); q.arc(u, y, r, 0, 7); return q; };
const orm = (coat, ro, me) => `rgb(${coat * 255 | 0},${ro * 255 | 0},${me * 255 | 0})`;
// Far takımları. p: gövde, m: mercekler [u, y, yarıçap], d: gündüz farı çizgileri, a: sinyal, tip: mercek | yansit
const FAR = {
  genis: { p: [[.66, .915], [1.1, .885], [1.34, 1.13], [1.2, 1.195], [.72, 1.12]], m: [[.8, 1.005, .056], [.985, 1.005, .062]], d: [[[.735, 1.098], [1.0, 1.138], [1.19, 1.168], [1.31, 1.125]]], a: [[1.1, .93], [1.14, .935], [1.285, 1.1], [1.2, 1.13]] },
  ince: { p: [[.66, .962], [1.15, .92], [1.38, 1.17], [1.08, 1.15], [.68, 1.078]], m: [[.775, 1.02, .036], [.885, 1.022, .039], [1.0, 1.028, .042]], d: [[[.69, .985], [1.14, .945], [1.345, 1.15]]], a: [[1.1, 1.0], [1.14, .99], [1.25, 1.115], [1.13, 1.115]] },
  damla: { p: [[.7, .905], [1.1, .9], [1.34, 1.24], [1.16, 1.295], [.77, 1.11]], m: [[.865, .99, .054], [1.045, 1.055, .056]], d: [[[.735, .927], [1.09, .922], [1.305, 1.225]], [[1.165, 1.27], [.86, 1.128]]], a: [[1.13, 1.06], [1.165, 1.05], [1.275, 1.205], [1.18, 1.235]] },
  dikey: { p: [[.9, .92], [1.13, .92], [1.29, 1.19], [1.325, 1.62], [1.2, 1.62], [1.07, 1.23]], m: [[1.045, 1.02, .056], [1.155, 1.2, .05]], d: [[[1.297, 1.595], [1.265, 1.2], [1.12, .945], [.94, .943]]], a: [[1.19, 1.33], [1.245, 1.33], [1.265, 1.56], [1.215, 1.56]] },
  c: { p: [[.7, .895], [1.19, .895], [1.325, 1.04], [1.29, 1.2], [.7, 1.2]], m: [[.84, 1.045, .058], [1.01, 1.045, .058]], d: [[[.73, 1.177], [1.27, 1.177], [1.3, 1.045], [1.18, .918], [.73, .918]]], a: [[1.12, .965], [1.165, .965], [1.245, 1.04], [1.225, 1.13], [1.12, 1.13]] },
  l: { p: [[.68, .905], [1.19, .905], [1.37, 1.3], [1.25, 1.3], [1.11, 1.145], [.68, 1.13]], m: [[.815, 1.02, .056], [.985, 1.02, .056]], d: [[[.71, .928], [1.175, .928], [1.335, 1.28]]], a: [[1.1, .985], [1.15, .985], [1.245, 1.18], [1.17, 1.16]] },
  kutu: { p: [[.7, .905], [1.2, .905], [1.24, 1.165], [.7, 1.165]], m: [[.83, 1.035, .086], [1.02, 1.035, .086]], d: [], a: [[1.13, .925], [1.195, .925], [1.215, 1.145], [1.13, 1.145]], tip: 'yansit' },
  yuvar: { p: [], m: [[.93, 1.03, .135]], d: [], a: [[1.13, .95], [1.24, .95], [1.24, 1.1], [1.13, 1.1]], tip: 'yansit' },
  serit: { p: [[.3, 1.075], [1.18, 1.055], [1.38, 1.2], [1.18, 1.17], [.3, 1.13]], m: [], d: [[[-.1, 1.104], [1.17, 1.112], [1.35, 1.185]]], a: null },
};
/* Oyulacak boşlukların köşeleri */
function bosluk(k, q) {
  const { wb, wt } = q, old = k.old, gx = k.gx ?? (old ? 1.0 : 1.12), rake = y => q.zs(y) - ZR, K = {}, [ya, yb] = k.yc || [-.09, .02], y0 = wb + ya, y1 = wb + yb;
  K.on = yuv(sim([[gx - .05, wt, .09], [gx, wb, .08]]));
  K.yan = yuv([[U1 + rake(y0) + .11, y0, .05], [U1 + rake(y0) + .11 + (k.yk ?? .34), y0 + .012, .3], [UD - .12, y1, .06], [UD - .12, wt - .02, .07], [Math.min(UD - .3, U1 + rake(wt) + .11), wt - .02, .06]]);
  if (k.hood) return K.bas = [], K;
  if (k.g) { const [a, c, b0, b1] = k.g; K.iz = yuv(sim(k.gp || [[a / 2, b1], [c / 2, b0]]), k.gr ?? .05); }
  if (!old) K.alt = yuv(sim(k.ap || [[.67, .668], [.6, .45]]), .035);
  const L = FAR[k.l] || FAR.genis; if (L.p.length) K.far = yuv(L.p, .03);
  K.sis = old ? null : yuv([[.84, .47], [1.12, .485], [1.19, .655], [.82, .655]], .035);
  K.bas = [[.415, .6], [.665, .835]].map(([a, b]) => yuv([[1.31, a], [UA - .775, a], [UA - .775, b], [1.29, b]], .028));
  const ar = [[UA - .66, .1], [UA - .66, .52]]; for (let i = 1; i < 28; i++) { const t = Math.PI - i / 28 * Math.PI; ar.push([UA + Math.cos(t) * .66, .52 + Math.sin(t) * .66]); } ar.push([UA + .66, .52], [UA + .66, .1]); K.kem = ar.reverse(); return K;
}
function atlas(o, k, q, K) {
  const PX = o.px || (o.kucuk ? 190 : 340), w = Math.round(UW * PX), h = Math.round(VH * PX), mk = (s, bg) => { const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.setTransform(PX * s, 0, 0, -PX * s, 0, (h + V0 * PX) * s); x.lineJoin = x.lineCap = 'round'; return x; };
  const C = mk(1, o.color), O = mk(.5, orm(1, .34, .28)), Hh = mk(1, '#808080'), old = k.old, { wb, wt } = q, rake = y => q.zs(y) - ZR;
  const put = (p, { c, m, b, lw }) => { for (const [x, v] of [[C, c], [O, m], [Hh, b]]) if (v !== undefined) { if (lw) { x.strokeStyle = v; x.lineWidth = lw; x.stroke(p); } else { x.fillStyle = v; x.fill(p); } } };
  const G = (y0, y1, a, b) => { const g = C.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }, seam = (p, t = .011) => { put(p, { c: 'rgba(0,0,0,.1)', lw: t * 5 }); put(p, { c: 'rgba(255,255,255,.17)', b: '#9a9a9a', lw: t * 2.6 }); put(p, { c: 'rgba(8,9,11,.92)', m: orm(.1, .8, 0), b: '#101010', lw: t }); };
  const PL = orm(.12, .62, 0), GL = orm(1, .18, .05), KR = orm(1, .14, 1), yumusak = (p, e, a) => { for (const [t, s] of [[1, .28], [.66, .34], [.36, .42]]) put(p, { c: `rgba(0,0,0,${a * s})`, lw: e * 2 * t }); };
  // Alt bölgede gövde gölgesi, güneşlik altı gölge
  put(poly([[-1, .3], [4, .3], [4, 1.05], [-1, 1.05]]), { c: G(.32, 1.05, 'rgba(0,0,0,.4)', 'rgba(0,0,0,0)') }); if (k.vis) put(poly([[-1, wt - .02], [1.16, wt - .02], [1.16, wt + .08], [-1, wt + .08]]), { c: G(wt + .08, wt - .02, 'rgba(0,0,0,0)', 'rgba(0,0,0,.4)') });
  // Yan karakter çizgisi
  put(line([[U1 - .1, 1.62], [UE, 1.605]]), { c: 'rgba(255,255,255,.16)', b: '#9c9c9c', lw: .03 }); put(line([[U1 - .1, 1.594], [UE, 1.579]]), { c: 'rgba(0,0,0,.16)', b: '#666', lw: .024 });
  if (o.sus?.cz) cizgiBoya(o.sus, { put, poly, line, U1, UE, UD, hood: k.hood });
  // Tampon
  const ty = .862, bh = k.hood; if (bh); else if (old) put(poly([[-1, .3], [1.75, .3], [1.75, ty], [-1, ty]]), { c: '#c9cfd4', m: orm(1, .16, 1) }); else if (k.tb) put(poly([[-1, .3], [UA - .5, .3], [UA - .5, ty], [-1, ty]]), { c: k.tb, m: PL, b: '#7c7c7c' });
  if (!bh) put(poly([[-1, .28], [U1 + .4, .28], [U1 + .4, .405], [-1, .425]]), { c: '#101214', m: PL, b: '#6a6a6a' });
  // Cam altı siyah bölge
  const cy = wb - .085, cow = poly([[-1, cy], [1.27, cy], [1.36, wb + .02], [1.24, wb + .07], [-1, wb + .07]], .03); if (!bh) put(cow, old ? { c: 'rgba(12,13,15,.9)', m: PL, b: '#707070' } : { c: '#0d0f11', m: PL, b: '#6c6c6c' }); if (!bh) for (let u = .05; u < 1.16; u += .032) put(line([[u, cy + .022], [u, cy + .066]]), { c: '#2a2e33', b: '#303030', lw: .012 });
  // Üst siyah bant (bazı markalar), orta siyah maske
  if (k.bant) { const [a, b, e] = k.bant, p = poly(sim([[e, b], [e - .05, a]]), .03); yumusak(p, .012, .4); put(p, { c: '#0b0d0f', m: GL, b: '#727272' }); }
  // Cam çerçevesi, orta direk
  put(yol(K.on), { c: '#07080a', m: GL, b: '#6e6e6e', lw: .085 }); put(yol(K.yan), { c: '#07080a', m: GL, b: '#6e6e6e', lw: .06 }); for (const p of [K.on, K.yan]) put(yol(p), { c: 'rgba(0,0,0,.4)', lw: p === K.on ? .1 : .072, b: undefined }), put(yol(p), { c: '#07080a', lw: p === K.on ? .085 : .06 });
  // Kapı, dolap kapağı, kapı kolu yuvası
  const d0 = U1 + .03, dt = Math.min(2.96, k.H - .24); const ka = bh ? q.yb + .05 : .985; seam(poly([[d0, ka], [UD, ka], [UD, dt], [Math.min(UD - .1, d0 + rake(dt) + .02), dt], [d0 + rake(1.9), 1.9]], .045)); if (!bh) seam(poly([[UD + .09, 1.24], [UE - .09, 1.24], [UE - .09, 1.56], [UD + .09, 1.56]], .035), .009);
  const hy = wb - .27, hp = poly([[UD - .35, hy - .05], [UD - .085, hy - .05], [UD - .085, hy + .055], [UD - .35, hy + .055]], .045); yumusak(hp, .014, .5); put(hp, { c: '#0c0d0f', m: PL, b: '#1c1c1c' }); put(circ(UD - .06, hy - .1, .011), { c: '#9aa1a8', m: orm(1, .3, 1), b: '#c0c0c0' });
  if (!old && !bh && k.H > 3.4) seam(line([[-.1, wt + .17], [U1, wt + .17], [UE + .1, wt + .155]]), .009);
  // Ön panel derzleri
  const g = !bh && k.g, L = FAR[k.l] || FAR.genis; if (g) { const gu = Math.max(...K.iz.map(p => p[0])); seam(line([[gu + .035, cy - .03], [1.27, cy - .03], [U1 + .03, cy - .06]]), .009); if (gu < 1.05 && k.l !== 'dikey' && L.p.length) seam(line([[gu + .05, 1.262], [1.3, 1.272], [U1 + .03, 1.24]]), .009); }
  // Tampon derzi, çeki kapakları
  if (!bh) { put(line([[-.1, ty - .012], [.66, ty - .012], [1.28, ty - .03], [U1 + .24, ty - .035]]), { c: 'rgba(0,0,0,.3)', lw: .035 }); seam(line([[-.1, ty], [.66, ty], [1.28, ty - .018], [U1 + .24, ty - .022]]), .013); if (!old) { seam(line([[.755, .41], [.735, ty]]), .009); for (const u of [.4]) seam(poly([[u, .735], [u + .12, .735], [u + .12, .82], [u, .82]], .018), .007); } }
  // Boşluk kenarlarında gölge ve parlayan kıvrım
  for (const p of [K.iz, K.alt, K.far, K.sis, ...K.bas]) if (p) { yumusak(yol(p), .03, .5); put(yol(p), { c: 'rgba(255,255,255,.13)', b: '#a4a4a4', lw: .034 }); put(yol(p), { c: '#07080a', m: PL, b: '#3a3a3a', lw: .02 }); }
  if (!L.p.length && !bh) { for (const [u, y, r] of L.m) { yumusak(circ(u, y, r * 1.15), .02, .5); put(circ(u, y, r * 1.12), { c: '#0b0c0e', m: PL }); } }
  if (L.a && !L.p.length && !bh) put(poly(L.a, .02), { c: '#e27410', m: orm(1, .2, .1), b: '#c0c0c0' });
  // Yan sinyal, reflektör, model yazısı altlığı
  if (!bh) put(poly([[U1 + .1, 1.37], [U1 + .24, 1.37], [U1 + .24, 1.405], [U1 + .1, 1.405]], .012), { c: '#e8820f', m: orm(1, .2, 0), b: '#c0c0c0' }); if (!bh) put(poly([[UD + .16, .9], [UD + .27, .9], [UD + .27, .93], [UD + .16, .93]], .008), { c: '#e8820f', m: orm(1, .2, 0), b: '#b0b0b0' });
  // Çamurluk çevresi
  const arc = r => { const p = new Path2D(); p.moveTo(UA - r, .2); p.lineTo(UA - r, .52); p.arc(UA, .52, r, Math.PI, 0, true); p.lineTo(UA + r, .2); p.closePath(); return p; }; if (!bh) yumusak(arc(.745), .05, .55), put(arc(.735), { c: '#141618', m: PL, b: '#808080' });
  // Kir ve su izleri: dipte tozlanma
  let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const u = U1 + .05 + rn() * (UE - U1 - .1), y = 1.0 + rn() * 1.7, e = .1 + rn() * .4; C.fillStyle = G(y, y - e, `rgba(30,26,22,${.03 + rn() * .04})`, 'rgba(30,26,22,0)'); C.fillRect(u, y - e, .004 + rn() * .012, e); }
  C.globalCompositeOperation = 'destination-out'; C.fillStyle = '#000'; for (const p of [K.on, K.yan, K.iz, K.alt, K.far, K.sis, ...K.bas, K.kem]) if (p) C.fill(yol(p));
  const tx = (x, s) => { const t = new T.CanvasTexture(x.canvas); if (s) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }, or = tx(O);
  const M = new T.MeshPhysicalMaterial({ map: tx(C, 1), roughness: 1, metalness: 1, roughnessMap: or, metalnessMap: or, clearcoat: 1, clearcoatMap: or, clearcoatRoughness: .05, bumpMap: tx(Hh), bumpScale: .035, alphaTest: .5, alphaToCoverage: true }); M.userData.dirt = 1; return M;
}
/* Marka yazısı, model yazısı ve şirket adı tek dokuda durur */
const yaziRenk = c => { const t = new T.Color(c), l = .2126 * t.r + .7152 * t.g + .0722 * t.b; return l > .3 ? '#1b2430' : '#f4f5f2'; };
function yaziDoku(o, k) {
  const t = canvas(1024, 384, (c, w) => {
    const ara = (s, y, h, sp, W2) => { c.font = `900 ${h}px Overpass, Arial`; const L = [...s].map(x => c.measureText(x).width), n = L.reduce((a, b) => a + b, 0) + sp * (s.length - 1), f = Math.min(1, (W2 - 16) / n); c.save(); c.translate((W2 - n * f) / 2, y); c.scale(f, 1); let x = 0; [...s].forEach((q, i) => { c.fillText(q, x, 0); x += L[i] + sp; }); c.restore(); };
    c.clearRect(0, 0, w, 384); c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; ara((k.mk || '').toLocaleUpperCase('tr'), 70, 128, 46, w); c.font = '900 92px Overpass, Arial'; ara(`${k.sr || ''} ${k.hood || k.hpsiz ? '' : o.hp || ''}`.trim(), 196, 92, 5, 512);
    c.fillStyle = yaziRenk(o.color); ara((o.name || '').toLocaleUpperCase('tr'), 320, 106, 4, w);
  }); return t;
}

/* Camın arkasında kalan parçalar için hafif yuvarlak kutu */
export function rbi(w, h, d, r, m, x, y, z) { r = Math.min(r, w / 2.05, h / 2.05); const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r, e = Math.min(r * .5, d * .3), P = Math.PI; s.absarc(a, b, r, 0, P / 2); s.absarc(-a, b, r, P / 2, P); s.absarc(-a, -b, r, P, P * 1.5); s.absarc(a, -b, r, P * 1.5, P * 2); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * e, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelSegments: 1, curveSegments: 3, bevelOffset: -e }); g.translate(0, 0, -(d - 2 * e) / 2); return mesh(g, m, x, y, z, false); }
/* Dalgalı kumaş perde */
function perde(x0, x1, z, y0, y1, m, n = 8, g = .03) { const P = [], U = [], c = n * 6; for (const y of [y0, (y0 + y1) / 2, y1]) for (let i = 0; i <= c; i++) { const t = i / c, k = y === y1 ? .6 : 1; P.push(lerp(x0, x1, t), y, z + Math.sin(t * n * 6.2832) * g * k); U.push(0, 0); } return grid(P, U, c + 1, 3, m, 0); }
/* Dışarıdan görünen iç mekân: torpido, direksiyon, koltuklar, ranza, perdeler, kapı içleri */
function icMekan(q, k, g, K, sofor) {
  const { wb, wt } = q, old = k.old, a = S.icA, b = S.icB, kol = k.lux ? S.kolT : S.kolG, ek = (...L) => { for (const o of L) { o.traverse(x => { x.castShadow = false; }); g.add(o); } }, fy = k.hood ? 1.12 : 1.24, sx = -.6 * HW / 1.23, ks = k.kisa ? .34 : 0;
  const pr = p => { const s = new T.Shape(); p.forEach(([z, y], i) => i ? s.lineTo(-z, y) : s.moveTo(-z, y)); s.closePath(); const G = new T.ExtrudeGeometry(s, { depth: W - .36, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, bevelOffset: -.03 }); G.translate(0, 0, .18 - W / 2); G.rotateY(Math.PI / 2); return G; };
  const tz = F - ks * .5; ek(mesh(smooth(pr([[F + .17, fy], [F + .17, wb - .1], [tz + .42, wb - .045], [tz + .62, wb - .02], [tz + .72, wb - .1], [tz + .7, wb - .36], [tz + .56, fy]])), a)); // torpido
  const gs = rbi(.62, .13, .24, .06, S.d_dark, sx, wb + .015, tz + .62); ek(gs, rbi(.42, .16, .03, .03, S.gosterge, sx, wb - .1, tz + .745)); if (!k.hood) { const eb = rbi(.3, .19, .025, .02, S.gosterge, .02, wb - .14, F + .75); eb.rotation.y = -.25; ek(eb); }
  // Direksiyon
  const dg = new T.Group(); dg.position.set(sx, wb + .035, tz + .9); dg.rotation.x = -.62; const tor = mesh(new T.TorusGeometry(.225, .019, 8, 28), S.d_dark); dg.add(tor, rbi(.17, .13, .05, .04, S.d_dark, 0, 0, -.015)); for (const r of [.25, Math.PI - .25, -Math.PI / 2]) { const c = box(.17, .035, .018, S.d_dark, Math.cos(r) * .13, Math.sin(r) * .13, -.008); c.rotation.z = r; dg.add(c); } ek(dg, cyl(.035, .34, a, sx, wb - .12, tz + .78, '', 10));
  // Koltuklar
  for (const x of [sx, -sx]) { const s = new T.Group(); s.position.set(x, wb - .4, F + 1.3 - ks); const y = rbi(.5, .82, .13, .1, kol, 0, .5, .2), c = rbi(.3, .74, .03, .06, b, 0, .5, .13); y.rotation.x = c.rotation.x = .1; const h = rbi(.3, .19, .1, .06, kol, 0, 1.0, .25); s.add(rbi(.52, .15, .5, .07, kol, 0, .06, 0), y, c, h, rbi(.08, .62, .15, .04, kol, -.23, .46, .13), rbi(.08, .62, .15, .04, kol, .23, .46, .13), cyl(.012, .1, S.chrome, -.06, .91, .23, '', 6), cyl(.012, .1, S.chrome, .06, .91, .23, '', 6), box(.36, .3, .36, S.d_dark, 0, -.17, .02)); for (const w of [-.3, .3]) s.add(rbi(.055, .05, .3, .02, S.d_dark, w, .3, .02)); ek(s); }
  // Ranza, arka duvar, perdeler
  if (!k.kisa) { ek(box(W - .16, .17, .5, S.yatak, 0, 1.83, B - .32), rbi(.62, .11, .34, .05, S.yastik, -.72, 1.95, B - .33), box(W - .14, wt + .45 - fy, .03, S.duvar, 0, (wt + .45 + fy) / 2, B - .05), box(W - .16, .5, .5, b, 0, 1.5, B - .32));
  if (k.H - wt > .5) ek(box(W - .2, .1, .52, S.yatak, 0, wt - .02, B - .33), box(W - .2, .16, .03, a, 0, wt + .02, B - .6)); const pz = F + 1.62; for (const s of [-1, 1]) ek(perde(s > 0 ? .8 : -1.14, s > 0 ? 1.14 : -.8, pz, 1.42, wt + .06, S.perde, 7, .035)); ek(box(W - .2, .035, .05, S.d_dark, 0, wt + .075, pz), perde(-1.1, 1.1, pz - .03, wt - .1, wt + .06, S.perde, 26, .012)); } else ek(box(W - .14, wt + .3 - fy, .03, S.duvar, 0, (wt + .3 + fy) / 2, B - .05));
  // Tavan, üst dolap, taban
  { const z0 = q.zs(wt + .1) + .02, z1 = q.f(wt + .1) + .12; ek(box(W - .22, .03, B - z0 - .06, S.duvar, 0, wt + .1, (z0 + B - .06) / 2), box(1.2 * HW, .03, z0 - z1 + .04, S.duvar, 0, wt + .1, (z0 + z1) / 2)); if (!k.hood) ek(rbi(W - .55, .2, .3, .05, a, 0, wt + .02, z1 + .26)); ek(box(W - .3, .03, B - F - .5, S.d_dark, 0, fy, (F + B) / 2 + .1)); }
  // Kapı ve yan duvarların iç yüzü
  const Y = K.yan, u0 = Math.min(...Y.map(p => p[0])), u1 = Math.max(...Y.map(p => p[0])), al = Y.filter(p => p[1] < (wb + wt) / 2).sort((m, n) => m[0] - n[0]), us = Math.max(...Y.map(p => p[1])), P1 = [[u0 - .22, fy], [u1, fy], ...al.slice().reverse().map(p => [p[0], p[1] - .012]), [u0 - .22, al[0][1] + .05]], P2 = [[u1 + .01, fy], [UE - .01, fy], [UE - .01, wt + .1], [u1 + .01, wt + .1]], P3 = [[u0 - .05, us + .012], [u1 + .01, us + .012], [u1 + .01, wt + .12], [u0 - .05, wt + .12]];
  for (const [p, m] of [[P1, a], [P2, S.duvar], [P3, S.duvar]]) for (const r of [p, ayna(p)]) ek(yama(q, r, -.045, m, { ters: 1, ds: .3, dy: .4 }));
  for (const s of [-1, 1]) { ek(cita(q, [[s * (u0 + .1), wb - .2], [s * (u1 - .1), wb - .2]], .07, .05, b, { off: -.09, ac: 1 })); } // kol dayama (cam altında görünür)
  if (!old) { const e = patch(q, -1.03, 1.03, wt - .13, wt - .015, 0, S.d_dark, { off: -.05, n: 10, flip: 1 }); ek(e, patch(q, -1.03, 1.03, wt - .13, wt - .015, 0, S.d_dark, { off: -.052, n: 10 })); }
  sofor(sx, wb - .38, F + 1.24 - ks, g);
}
/* Dış ayna: çift camlı gövde, boyalı kapak, iki kol */
function disAyna(q, k, s, P) {
  const g = new T.Group(), z = q.zs(q.wb + .4) - .12, x = s * (HW + .215), y0 = q.wb + .36, kab = k.lux || k.sk ? P : S.plas, dn = new T.Group(); dn.position.set(x, y0, z); dn.rotation.y = -s * .14;
  dn.add(rbox(.255, .84, .13, .07, S.plas, 0, 0, .01), rbox(.262, .56, .1, .07, kab, 0, .135, -.045), rbox(.215, .47, .02, .04, S.d_dark, -s * .004, .15, .072), rbox(.19, .445, .012, .03, S.mir, -s * .004, .15, .083), rbox(.215, .24, .02, .04, S.d_dark, -s * .004, -.24, .072), rbox(.19, .215, .012, .03, S.mir, -s * .004, -.24, .083), box(.012, .11, .05, S.amber, s * .126, -.1, -.045, false)); g.add(dn);
  for (const y of [y0 + .31, y0 - .34]) g.add(tube([V3(s * (HW - .035), y, z + .24), V3(s * (HW + .06), y + .012, z + .12), V3(x - s * .05, y, z + .02)], .03, S.plas, 6)); return g;
}
/* Çamurluk dudağı */
function kemer(q, r0, r1, d, m, s) {
  const V = [0, .1, .28, .55, .82, 1], D = [0, .7, 1, 1, .72, 0], Y = [], P = [], U = []; for (const y of [.405, .46]) Y.push([Math.PI, y - .52]); for (let i = 0; i <= 26; i++) Y.push([Math.PI - i / 26 * Math.PI, 0]); for (const y of [.46, .405]) Y.push([0, y - .52]);
  for (const [a, dy] of Y) for (let i = 0; i < V.length; i++) { const r = lerp(r0, r1, V[i]), u = s * (UA + Math.cos(a) * r), y = .52 + Math.sin(a) * r + dy, p = q.at(u, y).addScaledVector(q.nor(u, y), D[i] * d - .012); P.push(p.x, p.y, p.z); U.push(0, 0); } return grid(P, U, V.length, Y.length, m, s < 0);
}

/* Kabin üstü çeker */
export function cabOver(o, k, g, P, rim, pl, sofor) {
  const q = shape(k), K = bosluk(k, q), A = atlas(o, k, q, K), { H, wb, wt } = q, old = k.old, add = (...m) => g.add(...m), pp = (u0, u1, lo, hi, d, m, op = {}) => { for (const s of [1, -1]) add(patch(q, u0, u1, lo, hi, d, m, { ...op, s })); }, zz = (u, y, e = 0) => q.at(u, y).addScaledVector(q.nor(u, y), e), iki = (p, f) => { f(p, 1); f(ayna(p), -1); };
  add(shell(q, A, P));
  // Camlar: gömük cam, lastik fitil
  add(yama(q, K.on, -.016, S.glass, { ds: .16, dy: .22 }), duvar(q, K.on, .002, -.034, S.black), cita(q, K.on, .03, .009, S.fitil, { off: -.002, k: 3 }));
  iki(K.yan, p => add(yama(q, p, -.02, S.glass, { ds: .3, dy: .3 }), duvar(q, p, .002, -.045, S.black), cita(q, p, .024, .008, S.fitil, { off: -.002, k: 3 })));
  icMekan(q, k, g, K, sofor);
  // Çamurluk içi ve dudağı
  for (const s of [-1, 1]) { const ar = new T.CylinderGeometry(.665, .665, .5, 28, 1, true, 0, Math.PI); ar.rotateZ(Math.PI / 2); const m = mesh(ar, S.linr, s * (HW - .27), .52, AX); ar.computeBoundingBox(); if (ar.boundingBox.min.y < -.3) ar.rotateX(Math.PI / 2 * (ar.boundingBox.max.z > .6 && ar.boundingBox.min.z < -.6 ? 2 : 1)); ar.computeBoundingBox(); if (ar.boundingBox.min.y < -.3) ar.rotateX(Math.PI); add(m, box(.03, 1.0, 1.35, S.d_dark, s * (HW - .5), .74, AX, false), kemer(q, .655, .742, .034, S.plas, s)); }
  // Ön ızgara
  if (k.g) {
    const [a, c, y0, y1, n, mk] = k.g, sm = mk === 'paint' ? P : mk === 'black' ? S.black : S[mk], kr = mk === 'chrome' || k.lux || k.kr, hm = (u, y) => k.iz === 'petek' ? [u / .11, y / .0953] : [u / .3, y / .11], X = K.iz, yar = y => { let m = 0; for (let i = 0; i < X.length; i++) { const p = X[i], r = X[(i + 1) % X.length]; if ((p[1] - y) * (r[1] - y) <= 0 && p[1] !== r[1]) m = Math.max(m, lerp(p[0], r[0], (y - p[1]) / (r[1] - p[1]))); } return m; };
    add(duvar(q, X, .002, -.085, S.black), yama(q, X, -.08, k.iz === 'petek' ? S.petek : S.lamel, { ds: .2, dy: .2, uvf: hm }), cita(q, X, kr ? .03 : .024, .016, kr ? S.chrome : S.black, { off: -.004 }));
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, y = lerp(y0, y1, t), wd = yar(y) - .012, hh = (y1 - y0) / n * (k.ince || .34); if (wd < .1) continue; add(patch(q, -wd, wd, y - hh / 2, y + hh / 2, .055, sm, { r: Math.min(.022, hh / 2), n: 14, off: -.05 })); if (mk === 'black' || k.kr) add(cita(q, [[-wd, y + hh / 2 - .004], [wd, y + hh / 2 - .004]], .012, .007, S.chrome, { off: .0, ac: 1, e: .12, k: 3 })); }
    if (k.lip) add(cita(q, [[-1.0, y1 + .05], [1.0, y1 + .05]], .03, .014, S.chrome, { ac: 1, e: .1 }));
  }
  // Alt hava girişi, plaka
  if (K.alt) { add(duvar(q, K.alt, .002, -.075, S.black), yama(q, K.alt, -.07, S.petek, { ds: .2, dy: .3, uvf: (u, y) => [u / .11, y / .0953] })); const m = (Math.max(...K.alt.map(p => p[1])) + Math.min(...K.alt.map(p => p[1]))) / 2, e = Math.max(...K.alt.map(p => p[0])) - .03; add(patch(q, -e, e, m + .055, m + .085, .05, S.d_dark, { off: -.05, r: .012, n: 10 }), patch(q, -e, e, m - .085, m - .055, .05, S.d_dark, { off: -.05, r: .012, n: 10 })); }
  add(patch(q, -1.3, 1.3, .335, .4, .034, S.d_dark, { r: .02, n: 18 })); const zp = q.at(0, .55).z - .03; add(rbox(.56, .15, .04, .015, S.black, 0, .55, zp + .02)); const p = mesh(new T.PlaneGeometry(.52, .115), pl, 0, .55, zp - .004, false); p.rotation.y = Math.PI; add(p);
  // Farlar
  const L = FAR[k.l] || FAR.genis; if (K.far) iki(K.far, (p, s) => {
    add(duvar(q, p, .002, -.062, S.black), yama(q, p, -.058, S.bezel, { ds: .06, dy: .07 }), yama(q, p, .001, S.farcam, { ds: .06, dy: .08 }), cita(q, p, .014, .005, S.black, { k: 3 }));
    for (const m of L.m) add(lamba(q, s * m[0], m[1], m[2], -.034, L.tip)); for (const d of L.d) add(cita(q, d.map(([u, y]) => [s * u, y]), .021, .012, S.drl, { off: -.03, ac: 1, k: 3, e: .04 }));
    if (L.a) { const a = s > 0 ? yuv(L.a, .01) : ayna(yuv(L.a, .01)); add(yama(q, a, -.042, S.sinyal, { ds: .05, dy: .06 }), duvar(q, a, -.042, -.06, S.black)); }
  }); else for (const s of [1, -1]) for (const [u, y, r] of L.m) { const m = lamba(q, s * u, y, r, .018, L.tip); add(m, cita(q, circP(s * u, y, r * 1.1), .035, .03, S.chrome, { k: 5 })); }
  // Sis farları
  if (K.sis) iki(K.sis, (p, s) => { add(duvar(q, p, .002, -.05, S.black), yama(q, p, -.046, S.d_dark, { ds: .07, dy: .09 }), lamba(q, s * .985, .565, .05, -.012, 'yansit'), cita(q, [[s * .88, .642], [s * 1.15, .642]], .012, .006, k.lux ? S.chrome : S.black, { off: -.03, ac: 1 })); });
  // Basamaklar
  for (const b of K.bas) iki(b, (p, s) => { const y0 = Math.min(...p.map(a => a[1])), u0 = Math.min(...p.map(a => a[0])), u1 = Math.max(...p.map(a => a[0])); add(duvar(q, p, .002, -.2, S.black), yama(q, p, -.19, S.d_dark, { ds: .1, dy: .2 }), raf(q, u0 + .015, u1 - .015, y0 + .024, -.004, -.185, S.plate)); });
  // Kapı kolu
  { const hy = wb - .27, u0 = UD - .335, u1 = UD - .1; pp(u0, u1, hy + .002, hy + .042, .026, k.lux || old ? S.chrome : P, { r: .014, n: 4, off: .012 }); for (const u of [u0 + .012, u1 - .03]) pp(u, u + .018, hy + .006, hy + .038, .02, S.black, { r: .004, n: 1, off: -.004 }); }
  // Silecekler
  for (const [a, b] of [[.12, .88], [-.78, -.02]]) add(tube([zz(a, wb + .005, .02), zz(lerp(a, b, .35), wb + .075, .034), zz(lerp(a, b, .72), wb + .115, .028)], .011, S.black, 8), tube([zz(lerp(a, b, .22), wb + .062, .012), zz(lerp(a, b, .6), wb + .105, .014), zz(b, wb + .13, .012)], .009, S.black, 8), cyl(.02, .03, S.black, zz(a, wb + .005, .02).x, wb + .005, zz(a, wb + .005, .02).z, 'z', 10));
  // Güneşlik, tepe lambaları
  if (k.vis) { const m = old ? P : S.tint, y0 = wt - .035, y1 = wt + .15 + .05 * k.vis, off = v => lerp(.055 + .14 * k.vis, .028, v ** 1.4); const ue = FL + .05; add(patch(q, -ue, ue, y0, y1, .014, m, { r: .05, n: 16, nv: 5, off })); add(patch(q, -ue, ue, y0, y1, 0, m, { r: .05, n: 16, nv: 5, off: v => off(v) - .006, flip: 1 })); for (const u of [.3, .8]) pp(u - .02, u + .02, y0 + .05, y1 - .01, .02, S.black, { off: v => off(v) * .5, r: .008, n: 1 }); }
  if (H - wt > .4) { const y = Math.min(H - .24, wt + .5); for (const u of [0, .42, .84]) for (const s of u ? [1, -1] : [1]) add(patch(q, u - .055, u + .055, y, y + .03, .024, S.amber, { r: .013, n: 3, s })); }
  // Yazılar: ön marka, kapıda model, tepede ve kapıda şirket adı
  if (!o.yazisiz) {
    const t = yaziDoku(o, k), acik = yaziRenk(o.color) === '#1b2430' && !k.bant, kr = new T.MeshStandardMaterial({ map: t, color: acik ? '#2a3038' : '#eef2f5', metalness: acik ? .5 : 1, roughness: acik ? .28 : .16, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), by = new T.MeshStandardMaterial({ map: t, roughness: .42, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), [ly, lh, lw] = k.ln || [wb - .15, .07, .9];
    if (k.mk) for (const e of [.002, .005, .008]) add(cikart(q, -lw / 2, lw / 2, ly - lh * .78, ly + lh * .78, kr, [0, 1 - 134 / 384, 1, 1 - 6 / 384], e)); if (k.sr) for (const s of [1, -1]) { const u = s * (UD - .5); add(cikart(q, u - .17, u + .17, wb - .43, wb - .355, kr, [0, 1 - 246 / 384, .5, 1 - 146 / 384], .003)); }
    if (o.name) { const y = Math.min(H - .42, wt + .335), h = .12; if (H - wt > .6 && k.isim !== 0) add(cikart(q, -.72, .72, y - h / 2, y + h / 2, by, [0, 1 - 380 / 384, 1, 1 - 260 / 384], .003)); for (const s of [1, -1]) add(cikart(q, s * (UD - .43) - .3, s * (UD - .43) + .3, 1.3, 1.385, by, [0, 1 - 380 / 384, 1, 1 - 260 / 384], .003)); }
  }
  // Rüzgârlık ve yan kanatlar
  const wx = enY, side = { at: (u, y) => V3(Math.sign(u) * (wx(y) - .008), y, ZR + Math.abs(u) - U1), nor: u => V3(Math.sign(u), .034, 0).normalize() }, wing = (...a) => { const op = a.at(-1); for (const s of [1, -1]) add(patch(side, ...a.slice(0, -1), { ...op, s })); };
  if (k.sp) { const h = .56 * k.sp + .05, f1 = q.f(H - .06), ts = [0, .1, .22, .36, .52, .68, .84, .94, 1]; add(loft(ts.map(t => { const y = H - .05 + h * Math.sin(t * Math.PI / 2 * .97); return { y, f: Math.min(B - .22, f1 + .2 + .98 * (1 - Math.cos(t * Math.PI / 2))), b: B + .41, w: lerp(2 * q.hw(H - .1) - .05, 2 * wx(y) - .035, Math.min(1, t * 1.6)), rf: .34, rb: .03, bul: .16 }; }), [Math.min(B + .1, f1 + 1.25)], (j, z) => z === 'B' ? S.d_dark : P, { m: P, h: .012 }));
    if (!old) { const hi = a => lerp(H - .16, H + h - .1, Math.min(1, a * 2.6) ** .6); wing(UE + .014, UE + .44, .985, hi, .03, P, { r: .035, n: 9, nv: 9, off: -.03 }); wing(UE + .014, UE + .44, .985, hi, 0, S.d_dark, { r: .035, n: 9, nv: 9, off: () => -.032, flip: 1 }); } }
  // Aynalar
  for (const s of [-1, 1]) {
    if (k.kam) { const e = zz(s * (U1 + .02), wt + .1, 0), r = pebble(.4, .09, .15, S.black, e.x + s * .2, e.y + .03, e.z + .06, .7); r.rotation.y = -s * .25; add(r, cyl(.028, .02, S.chrome, e.x + s * .33, e.y + .02, e.z + .135, 'z', 12)); }
    else if (old) { const x = s * (HW + .2), z = q.zs(2.3) - .1; add(rbox(.2, .5, .06, .05, S.chrome, x, 2.4, z), rbox(.17, .46, .02, .04, S.mir, x, 2.4, z + .035), tube([V3(s * HW, 2.72, z + .25), V3(x, 2.74, z), V3(x, 2.06, z), V3(s * HW, 2.02, z + .25)], .013, S.chrome, 14)); }
    else add(disAyna(q, k, s, P));
  }
  if (!old && !k.kam) { const e = zz(-.86, wt + .12, .2), a = rbox(.27, .14, .13, .05, S.plas, e.x, e.y - .02, e.z); a.rotation.x = .3; add(a, tube([zz(-.98, wt + .2, 0), V3(e.x, e.y + .03, e.z + .02)], .018, S.plas, 4)); }
  // Tepe barı
  if (k.bar || o.bar) { const y = H + .24 + (k.sp ? .1 : 0), z = q.f(H) + .32; add(tube([V3(-.98, H - .12, z + .2), V3(-.9, y - .02, z), V3(-.5, y, z - .02), V3(.5, y, z - .02), V3(.9, y - .02, z), V3(.98, H - .12, z + .2)], .032, S.chrome, 28, 8)); for (const x of [-.66, -.23, .23, .66]) add(cyl(.125, .09, S.black, x, y + .02, z - .06, 'z', 22, .09), cyl(.128, .025, S.chrome, x, y + .02, z - .105, 'z', 24), lens(.108, x, y + .02, z - .121)); }
  if (old) for (const s of [-1, 1]) { const h = mesh(new T.CylinderGeometry(.03, .075, .5, 14, 1, true), S.chrome, s * .5, H + .12, F + .75); h.rotation.x = -Math.PI / 2; add(h); }
  if (k.step) pp(U1 + .05, UD + .4, 1.52, 1.56, .03, S.chrome, { r: .015, n: 6 });
  // Alt etek ya da açık depo
  const heavy = o.ax === 3, ze = heavy ? .5 : 1.36; if (k.sk) { const u1 = U1 + ze - ZR, e2 = -.012; pp(UE + .014, u1, .4, .965, .03, P, { r: .035, n: 8, nv: 4, off: -.03 }); pp(UE + .014, u1, .335, .41, .03, S.d_dark, { r: .02, n: 8, off: -.032 }); for (const u of [UE + .62, UE + 1.18]) if (u < u1 - .2) pp(u, u + .012, .42, .955, .0015, S.black, { r: .003, n: 1, nv: 3, off: .0005 }); pp(UE + .06, u1 - .02, .97, 1.0, .02, S.alu, { r: .01, n: 6, nv: 1 }); pp(UE + .5, UE + .86, .6, .7, .002, S.black, { r: .02, n: 4, off: .0005 }); pp(UE + .52, UE + .84, .605, .628, .012, S.alu, { r: .008, n: 4, nv: 1, off: .001 }); pp(u1 - .34, u1 - .2, .84, .87, .006, S.amber, { r: .008, n: 2, nv: 1, off: .001 }); }
  if (k.led || o.led) { add(patch(q, -1.2, 1.2, .345, .365, .038, S.led, { r: .006, n: 18, nv: 1 })); pp(UE + .05, U1 + ze - ZR, k.sk ? .42 : .345, k.sk ? .435 : .36, .01, S.led, { r: .004, n: 6, nv: 1, off: k.sk ? .004 : -.05 }); }
  g.userData.yer = susKur(o, { add, tube, lens, cikart, H, Fz: q.at(0, .6).z, B, q, wt, hood: 0 }); g.userData.eye = V3(-.62, 2.5, F + 1.12); return { F, ax: AX };
}
const circP = (u, y, r, n = 26) => Array.from({ length: n }, (_, i) => [u + Math.cos(i / n * 6.2832) * r, y + Math.sin(i / n * 6.2832) * r]);
/* ---- Burunlu kabinler ---- */
/* Boyuna kesitlerden kaporta. kesit: { z, a yarı en, t üst, b alt, n köşelilik } */
function kaput(L, m, N = 40) { const P = [], U = []; for (const s of L) for (let i = 0; i <= N; i++) { const h = Math.PI - i / N * Math.PI, c = Math.cos(h), d = Math.sin(h), e = 2 / s.n; P.push(Math.sign(c) * Math.abs(c) ** e * s.a, s.b + (s.t - s.b) * Math.max(0, d) ** e, s.z); U.push(0, 0); } return grid(P, U, N + 1, L.length, m); }
const cerK = (a, b, t, n, N = 48) => { const y = (b + t) / 2, h = (t - b) / 2, e = 2 / n; return Array.from({ length: N }, (_, i) => { const g = i / N * 6.2832, c = Math.cos(g), s = Math.sin(g); return new T.Vector2(Math.sign(c) * Math.abs(c) ** e * a, y + Math.sign(s) * Math.abs(s) ** e * h); }); };
/* Kalın krom çerçeveli ızgara: ortası gerçekten boş, çıtalar içeride */
function izgaraK(g, z, a, b, t, n, kal, der, m, dik, say) {
  const s = new T.Shape(cerK(a, b, t, n)); s.holes.push(new T.Path(cerK(a - kal, b + kal, t - kal, n).reverse())); const G = new T.ExtrudeGeometry(s, { depth: der - .04, bevelEnabled: true, bevelSize: .018, bevelThickness: .02, bevelSegments: 3, bevelOffset: -.018 }); g.add(mesh(smooth(G), m, 0, 0, z));
  const ic = new T.Mesh(new T.ShapeGeometry(new T.Shape(cerK(a - kal * .6, b + kal * .6, t - kal * .6, n))), S.lamel); { const p = ic.geometry.attributes.position, u = ic.geometry.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / .3, p.getY(i) / .11); } ic.rotation.y = Math.PI; ic.position.z = z + der - .015; g.add(ic);
  const h = t - b - 2 * kal, yc = (b + t) / 2, A = a - kal, e = 2 / n, gen = y => A * Math.max(0, 1 - Math.abs((y - yc) / (h / 2)) ** n) ** (1 / n);
  for (let i = 0; i < say; i++) { const k = (i + .5) / say; if (dik) { const x = lerp(-A, A, k), l = h * Math.max(0, 1 - Math.abs(x / A) ** n) ** (1 / n); g.add(rbox(A * 2 / say * .42, l, .05, .008, m, x, yc, z + .035)); } else { const y = b + kal + h * k, l = gen(y) * 2; if (l > .1) g.add(rbox(l, h / say * .38, .05, .012, m, 0, y, z + .035)); } }
}
/* Tekerlek üstünü saran sac çamurluk */
function sacCam(s, x0, x1, R, y, z, h0, h1, m, n = 24) {
  const K = [[0, -.03], [.12, .005], [.4, .03], [.7, .028], [.88, .005], [.965, -.035], [1, -.085], [1, -.15]], yap = (dr, ters, M) => { const P = [], U = []; for (let j = 0; j <= n; j++) { const h = lerp(h0, h1, j / n); for (const [k, d] of K) { const r = R + d + dr; P.push(s * lerp(x0, x1, k), y + r * Math.sin(h), z - r * Math.cos(h)); U.push(0, 0); } } return grid(P, U, K.length, n + 1, M, (s < 0) !== ters); }; const g = new T.Group(); g.add(yap(0, false, m), yap(-.012, true, S.d_dark)); return g;
}
/* Bombeli, oluklu camlı yuvarlak far */
function camFar(r, x, y, z) { const G = new T.CircleGeometry(r, 30, 0, 6.2832), g = new T.Group(), p = []; const q = new T.SphereGeometry(r * 1.6, 26, 8, 0, 6.2832, 0, Math.asin(1 / 1.6)); q.rotateX(-Math.PI / 2); q.translate(0, 0, r * 1.6 * Math.cos(Math.asin(1 / 1.6))); const u = q.attributes.uv, v = q.attributes.position; for (let i = 0; i < v.count; i++) u.setXY(i, .5 - v.getX(i) / r / 2, .5 + v.getY(i) / r / 2); G.dispose(); g.add(mesh(q, S.lamba, x, y, z, false), mesh(new T.TorusGeometry(r * 1.05, r * .11, 8, 34), S.chrome, x, y, z + .004)); return g; }
export const BURUN = {
  burun: { hood: 1, hw: 1.13, F: -1.52, B: -.02, DOOR: -.3, yb: .74, H: 2.98, wb: 2.02, wt: 2.64, rk: .17, fr: .3, rf: .27, rr: .32, bul: .07, bel: .0, gx: .98, kisa: 1, yc: [-.02, 0], sr: '1924', ln: [0, 0, 0] },
  amerika: { hood: 2, hw: 1.12, F: -1.74, B: .04, DOOR: -.42, yb: .74, H: 3.22, wb: 2.12, wt: 2.76, rk: .19, fr: .3, rf: .16, rr: .2, bul: .025, bel: .0, gx: 1.02, kisa: 1, yc: [0, 0], sr: 'W 900', ln: [0, 0, 0], lux: 1 },
};
export function burunlu(o, ad, g, P, pl, sofor) {
  const k = { ...BURUN[ad], mk: o.mk || '', ...(o.sr !== undefined ? { sr: o.sr } : {}) }, us = k.hood === 2, q = shape(k), K = bosluk(k, q), A = atlas(o, k, q, K), { H, wb, wt } = q, add = (...m) => g.add(...m), pp = (u0, u1, lo, hi, d, m, op = {}) => { for (const s of [1, -1]) add(patch(q, u0, u1, lo, hi, d, m, { ...op, s })); }, zz = (u, y, e = 0) => q.at(u, y).addScaledVector(q.nor(u, y), e), kr = S.chrome, ikiz = f => { for (const s of [1, -1]) f(s); };
  add(shell(q, A, P), yama(q, K.on, -.016, S.glass, { ds: .16, dy: .22 }), duvar(q, K.on, .002, -.034, S.black), cita(q, K.on, .034, .012, us ? kr : S.fitil, { off: -.002, k: 3 })); for (const p of [K.yan, ayna(K.yan)]) add(yama(q, p, -.02, S.glass, { ds: .3, dy: .3 }), duvar(q, p, .002, -.045, S.black), cita(q, p, .024, .009, us ? kr : S.fitil, { off: -.002, k: 3 }));
  add(patch(q, -.016, .016, wb + .01, wt - .01, .022, us ? kr : S.black, { r: .008, n: 1, off: -.012 })); { const u = Math.min(...K.yan.map(p => p[0])) + .27; pp(u, u + .022, wb + .0, wt - .03, .02, S.black, { r: .008, n: 1, off: -.018 }); }
  icMekan(q, k, g, K, sofor); add(box(W - .1, .04, B - F - .1, S.d_dark, 0, q.yb + .01, (F + B) / 2, false));
  // Kaporta
  const zK = F + .1, zO = us ? -3.98 : -3.2, y0 = us ? .8 : .96, L = us ? [[zO, .5, 1.98, 7], [zO + .1, .53, 2.0, 7], [zO + .6, .56, 2.03, 6.5], [zO + 1.3, .62, 2.06, 6], [zK - .15, .69, 2.1, 5.5], [zK, .7, 2.105, 5.5]] : [[zO, .5, 1.66, 4], [zO + .04, .545, 1.7, 4], [zO + .14, .575, 1.735, 4], [zO + .5, .63, 1.785, 4], [zO + 1.0, .71, 1.85, 4], [zO + 1.4, .79, 1.91, 4], [zK, .83, 1.95, 4]];
  add(kaput(L.map(([z, a, t, n]) => ({ z, a, t, b: y0, n })), P)); { const e = L.at(-1), r = L.at(-2); add(kaput([{ z: zK - .1, a: e[1] + .004, t: e[2] + .004, b: y0, n: e[3] }, { z: zK - .085, a: e[1] + .012, t: e[2] + .012, b: y0, n: e[3] }, { z: zK - .07, a: e[1] + .004, t: e[2] + .004, b: y0, n: e[3] }], S.fitil)); }
  const ust = z => { for (let i = 0; i < L.length - 1; i++) if (z <= L[i + 1][0]) { const t = (z - L[i][0]) / (L[i + 1][0] - L[i][0]); return [lerp(L[i][1], L[i + 1][1], t), lerp(L[i][2], L[i + 1][2], t)]; } return [L.at(-1)[1], L.at(-1)[2]]; };
  { const p = []; for (let i = 0; i <= 14; i++) { const z = lerp(zO + .12, zK - .12, i / 14); p.push(V3(0, ust(z)[1] + .004, z)); } add(tube(p, us ? .012 : .017, us ? kr : P, 20, 6)); }
  izgaraK(g, zO - .1, us ? .56 : .53, us ? .78 : .93, us ? 2.02 : 1.71, us ? 12 : 4.6, us ? .05 : .055, .17, kr, us, us ? 17 : 8);
  // Yan panjurlar, mandallar, kaput yazısı
  ikiz(s => { for (let i = 0; i < 6; i++) { const z = us ? -2.7 + i * .085 : -2.14 + i * .085, [a, t] = ust(z); add(rbox(.02, us ? .34 : .3, .034, .01, S.d_dark, s * (a + .002), us ? 1.52 : 1.42, z), rbox(.03, us ? .33 : .29, .012, .005, P, s * (a + .012), us ? 1.52 : 1.42, z - .018)); } const zl = zO + .55, [a] = ust(zl); add(rbox(.03, .11, .045, .012, kr, s * (a + .012), y0 + .3, zl)); });
  // Çamurluklar
  const ax = k.AX2 ?? (us ? -2.95 : -2.3); ikiz(s => { add(us ? sacCam(s, .5, 1.17, .69, .54, ax, -.28, Math.PI * .93, P, 28) : sacCam(s, .5, 1.16, .7, .55, ax, -.12, Math.PI * .95, P, 28)); add(box(.03, .5, us ? 1.2 : 1.1, S.d_dark, s * .52, 1.0, ax, false)); });
  // Farlar
  ikiz(s => { if (us) { const z = zO + .16; add(rbox(.4, .27, .24, .05, kr, s * .86, 1.34, z), rbox(.36, .23, .02, .035, S.bezel, s * .86, 1.34, z - .122)); for (const x of [.775, .945]) { const m = lamba({ nor: () => V3(0, 0, -1), at: () => V3(s * x, 1.34, z - .13) }, 0, 0, .072, 0, 'mercek'); add(m); } add(tube([V3(s * .56, 1.28, z + .05), V3(s * .7, 1.3, z + .04)], .035, kr, 4), pebble(.16, .09, .11, S.amber, s * .9, 1.52, z + .06, .7)); }
    else { const p = [[.0, 1.02], [.07, .98], [.15, .82], [.2, .56], [.215, .3], [.212, .12], [.196, .02], [.186, 0]].map(([r, y]) => new T.Vector2(r, y)), G = new T.LatheGeometry(p, 34); G.rotateX(Math.PI / 2); const m = mesh(G, P, s * .885, 1.245, zO + .16); add(m, camFar(.172, s * .885, 1.245, zO + .155), pebble(.17, .08, .22, S.amber, s * .885, 1.485, zO + .52, .75)); } });
  // Ön sac ve tampon
  if (us) { add(rbox(2.4, .46, .2, .07, kr, 0, .66, zO - .2), rbox(1.0, .08, .02, .03, S.d_dark, 0, .55, zO - .302)); ikiz(s => { add(cyl(.045, .06, S.d_dark, s * .4, .75, zO - .3, 'z', 14), camFar(.075, s * .82, .68, zO - .305)); }); }
  else { const an = rbox(1.36, .3, .1, .05, P, 0, .84, zO - .02); add(an); const tb = rbox(2.34, .25, .13, .045, S.tampon, 0, .63, zO - .17); add(tb, rbox(2.2, .05, .02, .02, S.d_dark, 0, .565, zO - .236)); ikiz(s => { add(camFar(.07, s * .78, .655, zO - .238), rbox(.09, .13, .09, .02, S.d_dark, s * .5, .63, zO - .22), box(.1, .2, .5, S.d_dark, s * .5, .7, zO + .12, false), tube([V3(s * 1.1, .74, zO - .17), V3(s * 1.1, 1.0, zO - .17)], .009, kr, 4), mesh(new T.SphereGeometry(.024, 10, 8), S.yellow, s * 1.1, 1.01, zO - .17)); }); }
  const p = mesh(new T.PlaneGeometry(.52, .115), pl, 0, us ? .74 : .645, us ? zO - .304 : zO - .24, false); p.rotation.y = Math.PI; add(p);
  // Basamaklar ve kapı altı
  ikiz(s => { const z0 = F + .12, z1 = B - .1, l = z1 - z0, zc = (z0 + z1) / 2, m = us ? S.alu : S.d_dark; add(rbox(.4, .045, l, .015, S.plate, s * .98, .5, zc), rbox(.3, .04, l * .9, .015, S.plate, s * .97, .74, zc), rbox(.03, .3, l, .01, m, s * .8, .6, zc), rbox(.4, .06, .04, .01, m, s * .98, .49, z0 + .02), rbox(.4, .06, .04, .01, m, s * .98, .49, z1 - .02)); });
  // Kapı kolu, tutamak, çamurluk aynası
  { const hy = wb - .3, u1 = UD - .1, u0 = u1 - .2; pp(u0, u1, hy, hy + .036, .024, kr, { r: .014, n: 4, off: .012 }); ikiz(s => { const x = s * (HW + .035), z = B - .16; add(tube([V3(x - s * .04, 1.32, z), V3(x, 1.36, z), V3(x, 2.1, z), V3(x - s * .04, 2.14, z)], .013, kr, 10)); }); }
  // Dış aynalar
  ikiz(s => { const x = s * (HW + .3), z = F - .02, y = wb + .3; add(rbox(.2, .4, .05, .045, kr, x, y, z), rbox(.175, .37, .012, .035, S.mir, x, y, z + .03), tube([V3(s * (HW - .02), y + .36, z + .3), V3(x, y + .3, z + .02), V3(x, y - .3, z + .02), V3(s * (HW - .02), y - .34, z + .3)], .012, kr, 14), pebble(.15, .15, .07, kr, x, y - .34, z, .8)); });
  // Silecek, güneşlik, tepe
  for (const [a, b] of [[-.1, .52], [-.72, -.14]]) add(tube([zz(a, wb - .01, .02), zz(lerp(a, b, .4), wb + .08, .03), zz(b, wb + .17, .02)], .009, S.black, 8), tube([zz(lerp(a, b, .3), wb + .055, .012), zz(b + .08, wb + .2, .014)], .009, S.black, 6));
  { const off = v => lerp(us ? .3 : .27, .035, v ** 1.25), m = us ? kr : P; add(patch(q, -.96, .96, wt + .02, wt + .16, .014, m, { r: .03, n: 16, nv: 5, off }), patch(q, -.96, .96, wt + .02, wt + .16, 0, m, { r: .03, n: 16, nv: 5, off: v => off(v) - .006, flip: 1 })); }
  for (const u of [-.72, -.36, 0, .36, .72]) { const e = zz(u, H - .1, 0); add(pebble(.13, .07, .15, S.amber, e.x, H + .015, e.z + .1, .7)); }
  if (us) ikiz(s => { const zS = B + 1.1; add(cyl(.17, .86, kr, s * .9, 1.62, F + .02, 'z', 26), cyl(.178, .05, S.steel, s * .9, 1.62, F - .3, 'z', 26), cyl(.178, .05, S.steel, s * .9, 1.62, F + .34, 'z', 26), cyl(.1, 3.1, kr, s * 1.09, 2.8, zS, '', 20), cyl(.145, 1.2, kr, s * 1.09, 1.95, zS, '', 20), cyl(.02, .62, kr, s * .42, H + .16, F + .75, 'z', 10), mesh(new T.CylinderGeometry(.075, .02, .16, 16, 1, true).rotateX(-Math.PI / 2), kr, s * .42, H + .16, F + .38)); });
  else { add(cyl(.065, 2.0, kr, 1.0, 2.5, B + .24, '', 16), cyl(.095, .9, S.steel, 1.0, 1.7, B + .24, '', 16)); // egzoz
    const zr = [F + .5, F + .95, B - .08], y = H + .15; for (const x of [-.78, .78]) add(tube([V3(x, y, zr[0]), V3(x, y, zr[2])], .015, S.steel, 4)); for (const z of zr) add(tube([V3(-.78, H - .02, z), V3(-.78, y, z), V3(.78, y, z), V3(.78, H - .02, z)], .014, S.steel, 12)); for (const x of [-.4, 0, .4]) add(tube([V3(x, y, zr[0]), V3(x, y, zr[2])], .01, S.steel, 3)); add(cyl(.02, .5, kr, -.3, H + .07, F + .62, 'z', 10), mesh(new T.CylinderGeometry(.07, .02, .14, 16, 1, true).rotateX(-Math.PI / 2), kr, -.3, H + .07, F + .32)); }
  if (us) { // Yataklı bölüm
    const z0 = B - .02, z1 = B + 1.02; add(loft([[.8, 0], [1.2, 0], [2.6, 0], [H + .3, .04], [H + .44, .14], [H + .5, .4]].map(([y, i]) => ({ y, f: z0 + i, b: z1 - i * .3, w: 2.36 - i * .9, rf: .14, rb: .1, bul: .02 })), [z0 + .4], () => P, { m: P })); ikiz(s => { const x = s * 1.182; add(rbox(.02, .36, .36, .07, S.fitil, x, 2.34, z0 + .52), rbox(.024, .3, .3, .05, S.bezel, x, 2.34, z0 + .52), rbox(.014, .62, .5, .04, S.fitil, x, 1.42, z0 + .56), rbox(.018, .6, .48, .035, P, x, 1.42, z0 + .56), rbox(.03, .03, .1, .01, kr, x + s * .006, 1.42, z0 + .38), rbox(.012, .035, 1.0, .01, kr, x, 1.82, z0 + .52)); for (let i = 0; i < 5; i++) add(pebble(.05, .035, .05, S.amber, x, .9, z0 + .14 + i * .19, .7)); }); }
  if (o.bar) for (const x of [-.6, -.2, .2, .6]) add(cyl(.12, .1, kr, x, H + .27, F + .5, 'z', 20, .08), camFar(.1, x, H + .27, F + .445));
  // Yazılar
  if (!o.yazisiz) { const t = yaziDoku(o, k), acik = yaziRenk(o.color) === '#1b2430', km = new T.MeshStandardMaterial({ map: t, color: acik ? '#2a3038' : '#eef2f5', metalness: acik ? .5 : 1, roughness: .2, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), by = new T.MeshStandardMaterial({ map: t, roughness: .42, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), bolge = [0, 1 - 380 / 384, 1, 1 - 260 / 384];
    if (o.name) for (const s of [1, -1]) { const c = s * ((U1 + UD) / 2 + .04); add(cikart(q, c - .34, c + .34, 1.28, 1.375, by, bolge, .003)); }
    ikiz(s => { const z = us ? -3.3 : -1.93, [a] = ust(z), G = new T.PlaneGeometry(us ? .5 : .4, us ? .12 : .1), u = G.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * .5, lerp(1 - 246 / 384, 1 - 146 / 384, u.getY(i))); const m = mesh(G, km, s * (a + .004), us ? 1.72 : 1.68, z, false); m.rotation.y = s * Math.PI / 2; add(m); }); }
  if (o.led) ikiz(s => add(box(.02, .025, 2.6, S.led, s * 1.17, .42, -.2, false)));
  g.userData.yer = susKur(o, { add, tube, lens, cikart, H, Fz: zO - .3, B, q, wt, hood: 1 }); g.userData.eye = V3(-.55, wb + .5, F + .86); return { F: zO - .3, ax };
}
/* Alüminyum depo, şasi donanımı, hava hortumları */
export function chassis(g, o, k, zf, heavy) {
  const add = (...m) => g.add(...m), z0 = zf, z1 = heavy ? .52 : 1.34, L = z1 - z0; const tank = (s, a, b) => { const l = b - a, sh = new T.Shape(), w = .3, h = .29, r = .11; sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.absarc(w - r, -h + r, r, -Math.PI / 2, 0); sh.lineTo(w, h - r); sh.absarc(w - r, h - r, r, 0, Math.PI / 2); sh.lineTo(-w + r, h); sh.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); sh.lineTo(-w, -h + r); sh.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); const G = new T.ExtrudeGeometry(sh, { depth: l - .06, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3, bevelOffset: -.03, curveSegments: 8 }); G.translate(0, 0, a + .03); add(mesh(smooth(G), S.tank, s * .9, .68, 0)); for (const t of [.22, .78]) { const z = a + l * t; const B2 = new T.ExtrudeGeometry(sh, { depth: .045, bevelEnabled: true, bevelSize: .006, bevelThickness: .003, bevelSegments: 1, curveSegments: 8 }); B2.translate(0, 0, z); add(mesh(B2, S.steel, s * .9, .68, 0)); } add(cyl(.055, .05, S.black, s * 1.12, .93, a + l * .5, '', 16)); };
  if (!k.sk) { if (heavy) { tank(1, z0, z1); tank(-1, z0, z1); } else { tank(1, z0, z1); tank(-1, z0 + .62, z1); add(rbox(.56, .5, .5, .05, S.plas, -.92, .66, z0 + .29), box(.02, .34, .4, S.d_dark, -1.21, .68, z0 + .29, false)); } for (const s of [-1, 1]) add(box(.42, .03, L * .5, S.plate, s * .92, .99, z0 + L * .3, false)); }
  add(box(1.7, .03, .95, S.plate, 0, 1.075, z0 + .5, false)); // yürüme sacı
  [['#c4281c', -.16], ['#e0b21a', 0], ['#2459a8', .16]].forEach(([c, x]) => { const p = []; const n = 22; for (let i = 0; i <= n * 7; i++) { const t = i / (n * 7), a = t * n * 6.283, yy = 1.86 - .4 * Math.sin(t * Math.PI) - t * .34, zz = lerp(zf + .02, 1.04, t); p.push(V3(x + Math.cos(a) * .03, yy + Math.sin(a) * .03, zz)); } add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), n * 7, .0085, 4), S['h' + c] ??= Object.assign(mat(c, { roughness: .4 }), { userData: { keep: 1 } }))); });
}
