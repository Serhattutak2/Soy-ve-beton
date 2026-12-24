// Kabin: tek parça kabuk + yüksek çözünürlüklü boya haritası. Tasarımlar oyuna özgüdür, marka arması yoktur.
import * as T from './three.module.min.js';
import { S, V3, mat, mesh, box, cyl, rbox, loft, smooth } from './truck.js';

const W = 2.46, HW = W / 2, RF = .34, F = -2.62, B = -.42, BUL = .1, FL = HW - RF, AR = RF * Math.PI / 2, U1 = FL + AR, ZR = F + RF + BUL * (FL / HW) ** 2, UE = U1 + B - ZR;
const UW = 3.4, V0 = .3, VH = 3.8, AX = -1.28, UA = U1 + AX - ZR, DOOR = -1.0, UD = U1 + DOOR - ZR;
const lerp = (a, b, t) => a + (b - a) * t, cl = (x, a, b) => Math.max(a, Math.min(b, x));

/* Kabuk yüzeyi: u ön ortadan yana açılmış mesafe (m), y yükseklik */
function shape(k) {
  const H = k.H, rk = k.rk, FP = [[.34, .085], [.37, .03], [.41, -.02], [.47, -.055], [.6, -.08], [.76, -.08], [.88, -.055], [.97, -.018], [1.05, 0], [1.9, .012]];
  const f0 = y => {
    if (y >= 1.9) { const q = y - 1.9, s = .16, up = Math.max(0, y - 2.92); return .012 + rk * ((q < s ? q * q / (2 * s) : q - s / 2) - up) + up * (Math.min(rk, .3) + .12); }
    let i = 0; while (i < FP.length - 2 && FP[i + 1][0] < y) i++; const a = FP[i], b = FP[i + 1], t = cl((y - a[0]) / (b[0] - a[0]), 0, 1); return lerp(a[1], b[1], (t * t * (3 - 2 * t) + t) / 2);
  };
  const rd = (y, R) => { const t = cl((y - H + R) / R, 0, 1); return 1 - Math.sqrt(1 - t * t); };
  const f = y => F + f0(y) + .36 * rd(y, .26), hw = y => HW - Math.max(0, y - 1.96) * .0375 - .17 * rd(y, .2) - .03 * cl((.44 - y) / .1, 0, 1);
  const zs = y => { const h = hw(y); return f(y) + BUL * ((h - RF) / h) ** 2 + RF; };
  const at = (u, y) => {
    const s = u < 0 ? -1 : 1, a = Math.abs(u), h = hw(y), fl = h - RF; let x, z;
    if (a <= FL) { x = a / FL * fl; z = f(y) + BUL * (x / h) ** 2; } else if (a <= U1) { const q = (a - FL) / AR * Math.PI / 2; x = fl + Math.sin(q) * RF; z = f(y) + BUL * (fl / h) ** 2 + RF - Math.cos(q) * RF; } else { x = h; z = Math.max(zs(y), ZR + a - U1); }
    return V3(s * x, y, z);
  };
  const nor = (u, y) => { const e = .006, du = at(u + e, y).sub(at(u - e, y)), dy = at(u, y + e).sub(at(u, y - e)); return dy.cross(du).normalize(); };
  return { H, f, hw, zs, at, nor };
}
const uv = (u, y) => [Math.min(.998, Math.abs(u) / UW), cl((y - V0) / VH, .002, .998)];
function grid(P, U, nx, ny, m, flip) { const g = new T.BufferGeometry(), ix = []; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, d = a + nx, c = d + 1; flip ? ix.push(a, b, d, b, c, d) : ix.push(a, d, b, b, d, c); } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(ix); g.computeVertexNormals(); return mesh(g, m); }
function shell(q, A, P) {
  const g = new T.Group(), H = q.H, half = [0, .15, .3, .45, .6, .75, FL]; for (let i = 1; i <= 9; i++) half.push(FL + AR * i / 9); for (let u = U1 + .12; u < UE - .05; u += .15) half.push(u); half.push(UE);
  const us = [...half.slice(1).reverse().map(u => -u), ...half], ys = [.34, .37, .41, .47, .54, .62, .7, .78, .86, .93, .99, 1.06, 1.25, 1.45, 1.65, 1.8, 1.9, 1.96, 2.02, 2.08, 2.25, 2.45, 2.65, 2.8, 2.92, 3.0].filter(y => y < H - .28); const y0 = ys.at(-1); for (let y = y0 + .16; y < H - .3; y += .16) ys.push(y); for (const t of [0, .25, .45, .62, .76, .87, .95, 1]) ys.push(H - .26 + .26 * t);
  const p = [], t = []; for (const y of ys) for (const u of us) { p.push(...q.at(u, y)); t.push(...uv(u, y)); }
  const zc = (q.f(H) + B) / 2; for (const r of [.12, .3, .55, .8, 1]) for (const u of us) { const c = q.at(u, H); p.push(c.x * (1 - r), H + .05 * Math.sin(r * Math.PI / 2), lerp(c.z, zc, r)); t.push(.96, .96); }
  g.add(grid(p, t, us.length, ys.length + 5, A));
  const bp = [], bt = []; for (const y of ys) for (const s of [-1, 1]) { bp.push(s * q.hw(y), Math.max(y, .8), B); bt.push(.96, .96); } g.add(grid(bp, bt, 2, ys.length, P, 1)); return g;
}
/* Yüzeye oturan yastık parça: far camı, ızgara çıtası, kaplama */
function samp(L, r, n) { r = Math.min(r, L / 2); const e = [0, .1, .3, .6, 1].map(t => t * r / L), o = [...e]; for (let i = 1; i < n; i++) o.push(lerp(r / L, 1 - r / L, i / n)); for (const t of e.slice().reverse()) o.push(1 - t); return o; }
function patch(q, u0, u1, lo, hi, d, m, { r = .02, n = 8, nv = 2, off = 0, flip = 0, s = 1 } = {}) {
  const fn = x => typeof x === 'function' ? x : () => x, l = fn(lo), h = fn(hi), o = fn(off), L = u1 - u0, us = samp(L, r, n), vs = samp(Math.max(h(.5) - l(.5), .01), r, nv), P = [], U = [];
  for (const v of vs) for (const a0 of us) { const a = s > 0 ? a0 : 1 - a0, u = s * lerp(u0, u1, a), hh = h(a) - l(a), y = l(a) + hh * v, da = Math.min(1, Math.min(a, 1 - a) * L / r), db = Math.min(1, Math.min(v, 1 - v) * hh / r), t = da < 1 && db < 1 ? Math.max(0, 1 - Math.hypot(1 - da, 1 - db)) : Math.min(da, db), p = q.at(u, y).addScaledVector(q.nor(u, y), o(v, a) - (off ? 0 : .006) + d * Math.sqrt(1 - (1 - t) ** 2)); P.push(...p); U.push(...uv(u, y)); }
  return grid(P, U, us.length, vs.length, m, flip);
}
export const tube = (pts, r, m, n = 16, k = 6) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, k), m);
/* Yuvarlak far camı (merceği, oluğu ve ampulü çizili) */
export function lens(r, x, y, z, ry = Math.PI) { const m = mesh(new T.CircleGeometry(r, 28), S.lamba, x, y, z, false); m.rotation.y = ry; return m; }
export function pebble(w, h, d, m, x, y, z, e = .5) { const g = new T.SphereGeometry(1, 22, 14), p = g.attributes.position, f = (v, s) => Math.sign(v) * Math.abs(v) ** e * s / 2; for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i), w), f(p.getY(i), h), f(p.getZ(i), d)); g.computeVertexNormals(); return mesh(g, m, x, y, z); }

/* ---- Boya haritası ---- */
const poly = (p, r = 0, open) => { const q = new Path2D(), n = p.length; if (!r) { p.forEach((a, i) => i ? q.lineTo(...a) : q.moveTo(...a)); if (!open) q.closePath(); return q; } const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; q.moveTo(...m(p[n - 1], p[0])); for (let i = 0; i < n; i++) q.arcTo(...p[i], ...m(p[i], p[(i + 1) % n]), r), q.lineTo(...m(p[i], p[(i + 1) % n])); q.closePath(); return q; };
const circ = (u, y, r) => { const q = new Path2D(); q.arc(u, y, r, 0, 7); return q; }, line = p => poly(p, 0, 1), orm = (coat, ro, me) => `rgb(${coat * 255 | 0},${ro * 255 | 0},${me * 255 | 0})`;
// Far takımları: gövde çokgeni, mercekler, gündüz farı çizgileri, sinyal
const FAR = {
  genis: { p: [[.7, .9], [1.17, .875], [1.33, 1.17], [1.02, 1.17], [.7, 1.07]], m: [[.84, .985, .062], [1.02, 1.0, .07]], d: [[[.725, 1.05], [1.01, 1.145], [1.29, 1.145]]], a: [[1.13, .9], [1.17, .9], [1.27, 1.1], [1.19, 1.1]] },
  ince: { p: [[.7, .945], [1.2, .9], [1.36, 1.17], [1.0, 1.12], [.7, 1.06]], m: [[.8, 1.0, .042], [.92, 1.003, .045], [1.05, 1.005, .048]], d: [[[.72, .963], [1.18, .925], [1.33, 1.15]]], a: [[1.16, .97], [1.19, .96], [1.27, 1.12], [1.2, 1.11]] },
  damla: { p: [[.68, .9], [1.12, .9], [1.32, 1.23], [1.1, 1.27], [.74, 1.1]], m: [[.86, .99, .066], [1.05, 1.08, .06]], d: [[[.72, .925], [1.1, .925], [1.285, 1.21]], [[1.12, 1.245], [.8, 1.115]]], a: [[1.16, 1.06], [1.2, 1.05], [1.27, 1.2], [1.19, 1.21]] },
  dikey: { p: [[.93, .93], [1.13, .93], [1.28, 1.2], [1.3, 1.6], [1.17, 1.6], [1.05, 1.24]], m: [[1.06, 1.04, .062], [1.16, 1.24, .056]], d: [[[1.275, 1.57], [1.255, 1.21], [1.12, .955]], [[1.18, 1.57], [1.19, 1.37]]], a: [[1.21, 1.36], [1.25, 1.36], [1.26, 1.52], [1.21, 1.52]] },
  c: { p: [[.72, .89], [1.2, .89], [1.31, 1.03], [1.28, 1.19], [.72, 1.19]], m: [[.85, 1.04, .065], [1.02, 1.04, .065]], d: [[[.75, 1.165], [1.26, 1.165], [1.28, 1.035], [1.19, .915], [.75, .915]]], a: [[1.13, .96], [1.18, .96], [1.23, 1.03], [1.21, 1.13], [1.13, 1.13]] },
  l: { p: [[.7, .9], [1.22, .9], [1.36, 1.29], [1.24, 1.29], [1.12, 1.15], [.7, 1.13]], m: [[.83, 1.02, .062], [1.0, 1.02, .062]], d: [[[.73, .925], [1.2, .925], [1.325, 1.27]]], a: [[1.14, .98], [1.18, .98], [1.25, 1.16], [1.19, 1.15]] },
  kutu: { p: [[.72, .9], [1.24, .9], [1.27, 1.17], [.72, 1.17]], m: [[.84, 1.035, .088], [1.03, 1.035, .088]], d: [], a: [[1.14, .915], [1.235, .915], [1.255, 1.155], [1.14, 1.155]], old: 1 },
  yuvar: { p: [], m: [[.93, 1.03, .135]], d: [], a: [[1.12, .95], [1.22, .95], [1.22, 1.1], [1.12, 1.1]], old: 1 },
  serit: { p: [[.3, 1.08], [1.2, 1.06], [1.4, 1.2], [1.2, 1.17], [.3, 1.13]], m: [], d: [[[-.1, 1.108], [1.18, 1.112], [1.37, 1.185]]], a: null },
};
export const CAM = k => { const y = Math.min(2.84, k.H - .28); return y; };
let SPOT = null;
function atlas(o, k, q) {
  SPOT = null; const PX = o.px || (o.kucuk ? 190 : 340);
  const w = Math.round(UW * PX), h = Math.round(VH * PX), mk = (s, bg) => { const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.setTransform(PX * s, 0, 0, -PX * s, 0, (h + V0 * PX) * s); x.lineJoin = x.lineCap = 'round'; return x; };
  const C = mk(1, o.color), O = mk(.5, orm(1, .34, .28)), Hh = mk(1, '#808080'), E = mk(.5, '#000'), old = k.old, top = CAM(k), rake = y => q.zs(y) - ZR;
  const put = (p, { c, m, b, e, lw }) => { for (const [x, v] of [[C, c], [O, m], [Hh, b], [E, e]]) if (v !== undefined) { if (lw) { x.strokeStyle = v; x.lineWidth = lw; x.stroke(p); } else { x.fillStyle = v; x.fill(p); } } };
  const G = (y0, y1, a, b) => { const g = C.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }, seam = (p, t = .011) => { put(p, { c: 'rgba(255,255,255,.16)', lw: t * 2.4 }); put(p, { c: 'rgba(8,9,11,.88)', m: orm(.1, .8, 0), b: '#161616', lw: t }); };
  const clip = (p, f) => { for (const x of [C, O, Hh, E]) { x.save(); x.clip(p); } f(); for (const x of [C, O, Hh, E]) x.restore(); }, PL = orm(.12, .62, 0), GL = orm(1, .18, .05);
  // Gövde gölgelenmesi
  put(poly([[-1, .3], [4, .3], [4, 1.05], [-1, 1.05]]), { c: G(.32, 1.05, 'rgba(0,0,0,.42)', 'rgba(0,0,0,0)') }); put(poly([[-1, 2.7], [4, 2.7], [4, 3], [-1, 3]]), { c: G(2.99, 2.7, 'rgba(0,0,0,.2)', 'rgba(0,0,0,0)') });
  // Yan karakter çizgisi ve yumuşak kabartma
  put(line([[U1 - .1, 1.64], [UE, 1.6]]), { c: 'rgba(255,255,255,.2)', b: '#a8a8a8', lw: .02 }); put(line([[U1 - .1, 1.618], [UE, 1.578]]), { c: 'rgba(0,0,0,.24)', b: '#5c5c5c', lw: .018 });
  // Cam altı siyah bölge
  const cow = poly([[-1, 1.895], [1.3, 1.895], [1.38, 2.0], [1.24, 2.06], [-1, 2.06]], .03); put(cow, old ? { c: 'rgba(12,13,15,.9)', m: PL, b: '#707070' } : { c: '#0d0f11', m: PL, b: '#6c6c6c' }); clip(cow, () => { for (let u = .05; u < 1.2; u += .032) put(line([[u, 1.915], [u, 1.965]]), { c: '#25292d', b: '#383838', lw: .012 }); });
  // Camlar: siyah çerçeve, sonra kesik
  const gx = old ? 1.0 : 1.1, wf = e => poly([[-1.6, 2.0 - e], [gx + e, 2.0 - e], [gx - .05 + e, top + e], [-1.6, top + e]], .075 + e), sw = e => { const y0 = old ? 1.96 : 1.88; return poly([[U1 + rake(y0) + .1 - e, y0 - e], [U1 + rake(y0) + .42, y0 + (old ? 0 : .02) - e], [UD - .12 + e, 1.99 - e], [UD - .12 + e, top - .02 + e], [Math.min(UD - .3, U1 + rake(top) + .1) - e, top - .02 + e]], .05 + e); };
  for (const p of [wf(.042), sw(.03)]) put(p, { c: '#07080a', m: GL, b: '#707070' }); for (const p of [wf(.05), sw(.036)]) put(p, { c: 'rgba(0,0,0,.55)', b: '#3a3a3a', lw: .01 });
  // Kapı, dolap, basamak
  const d0 = U1 + .03; seam(poly([[d0, .985], [UD, .985], [UD, 2.94], [Math.min(UD - .1, d0 + rake(2.94) + .02), 2.94], [d0 + rake(1.9), 1.9]], .045)); seam(poly([[UD + .09, 1.02], [UE - .09, 1.02], [UE - .09, 1.46], [UD + .09, 1.46]], .03), .009);
  const hy = 1.72, hp = poly([[UD - .34, hy - .045], [UD - .09, hy - .045], [UD - .09, hy + .05], [UD - .34, hy + .05]], .04); put(hp, { c: '#0c0d0f', m: PL, b: '#303030' }); put(poly([[UD - .32, hy + .002], [UD - .11, hy + .002], [UD - .11, hy + .038], [UD - .32, hy + .038]], .016), k.lux || old ? { c: '#d8dde1', m: orm(1, .15, 1), b: '#c8c8c8' } : { c: o.color, m: orm(1, .3, .25), b: '#c8c8c8' }); put(circ(UD - .06, hy - .1, .011), { c: '#9aa1a8', m: orm(1, .3, 1), b: '#c0c0c0' });
  if (!old && k.H > 3.4) seam(line([[-.1, 3.0], [U1, 3.0], [UE + .1, 2.985]]), .009);
  if (k.H > 3.55 && !old && k.vis) { const yy = Math.min(k.H - .42, 3.24); SPOT = [yy]; }
  // Ön panel derzleri
  const g = k.g, ly = 1.215; if (g) { seam(line([[g[0] / 2 + .03, 1.87], [1.3, 1.87], [U1 + .03, 1.84]]), .009); if (g[0] / 2 < 1.05 && k.l !== 'dikey') seam(line([[Math.max(g[0], g[1]) / 2 + .05, ly + .05], [1.33, ly + .06], [U1 + .03, ly + .02]]), .009); }
  // Tampon
  const bc = old ? '#17191c' : null; if (bc) put(poly([[-1, .3], [1.75, .3], [1.75, .86], [-1, .86]]), { c: '#c9cfd4', m: orm(1, .16, 1) }); put(poly([[-1, .28], [U1 + .4, .28], [U1 + .4, .405], [-1, .43]]), { c: '#101214', m: PL, b: '#6a6a6a' });
  seam(line([[-.1, .868], [.66, .868], [1.3, .845], [U1 + .24, .84]]), .012); if (!old) seam(line([[.78, .41], [.75, .86]]), .009);
  const net = (p, s, c1, c2) => clip(p, () => { for (let y = .3; y < 2; y += s * .866) for (let u = -s, j = Math.round(y / (s * .866)) % 2; u < 1.2; u += s) { const a = u + j * s / 2, hx = new Path2D(); for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283 + .5236; hx[i ? 'lineTo' : 'moveTo'](a + Math.cos(t) * s * .47, y + Math.sin(t) * s * .47); } hx.closePath(); if (y > c2[0] - .05 && y < c2[1] + .05) put(hx, { c: '#020303', b: '#202020' }), put(hx, { c: c1, b: '#8a8a8a', lw: s * .14 }); } });
  const lat = (p, y0, y1, st, c1) => clip(p, () => { for (let y = y0; y < y1; y += st) { put(line([[-1, y], [1.3, y]]), { c: c1, b: '#b0b0b0', lw: st * .34 }); put(line([[-1, y + st * .3], [1.3, y + st * .3]]), { c: 'rgba(255,255,255,.12)', lw: st * .07 }); } });
  if (!old) { const bi = poly([[-1, .44], [.6, .44], [.67, .665], [-1, .665]], .035); put(bi, { c: '#060708', m: PL, b: '#303030' }); net(bi, .042, '#23272b', [.44, .665]); put(bi, { c: 'rgba(0,0,0,.6)', lw: .012, b: '#202020' }); }
  const fg = poly([[.85, .455], [1.13, .47], [1.2, .655], [.83, .655]], .035); put(fg, { c: '#0a0b0d', m: GL, b: '#3c3c3c' }); const lens = (u, y, r, f, br = 1) => { const a = C.createRadialGradient(u, y, r * .55, u, y, r * 1.12); a.addColorStop(0, '#dfe5ea'); a.addColorStop(.6, '#6a7279'); a.addColorStop(1, '#14171a'); put(circ(u, y, r * 1.12), { c: a, m: orm(1, .16, .95), b: '#a0a0a0' }); const b = C.createRadialGradient(u - r * .2, y + r * .25, 0, u, y, r * .84); b.addColorStop(0, '#ffffff'); b.addColorStop(.3, '#c3d6e4'); b.addColorStop(.72, '#5c7385'); b.addColorStop(1, '#111a22'); put(circ(u, y, r * .84), { c: b, m: orm(1, .04, .35), b: '#e8e8e8' }); const e = E.createRadialGradient(u, y, 0, u, y, r); e.addColorStop(0, `rgba(255,240,214,${br})`); e.addColorStop(.6, `rgba(255,226,180,${br * .7})`); e.addColorStop(1, 'rgba(0,0,0,0)'); put(circ(u, y, r), { e }); put(line([[u - r * .5, y + r * .45], [u - r * .1, y + r * .66]]), { c: 'rgba(255,255,255,.85)', lw: r * .13 }); }; lens(1.0, .562, .055, 0, .25);
  if (SPOT) { const y = SPOT[0], p = poly([[.5, y - .05], [.84, y - .05], [.84, y + .05], [.5, y + .05]], .045); put(p, { c: '#08090b', m: GL, b: '#5a5a5a' }); lens(.59, y, .038, 0, .3); lens(.75, y, .038, 0, .3); }
  if (!old) for (const u of [.42]) seam(poly([[u, .75], [u + .11, .75], [u + .11, .83], [u, .83]], .015), .007);
  // Basamak boşlukları
  for (const [y0, y1] of [[.43, .6], [.68, .83]]) { const p = poly([[1.36, y0], [UA - .76, y0], [UA - .76, y1], [1.34, y1]], .03); put(p, { c: '#050607', m: PL, b: '#101010' }); put(poly([[1.37, y0 + .004], [UA - .77, y0 + .004], [UA - .77, y0 + .04], [1.37, y0 + .04]]), { c: '#83898f', m: orm(.3, .45, .8), b: '#707070' }); for (let u = 1.385; u < UA - .78; u += .028) put(circ(u, y0 + .022, .008), { c: '#2c3034' }); put(p, { c: 'rgba(0,0,0,.65)', lw: .012 }); }
  // Izgara
  if (g) { const [a, c, y0, y1, n, mk2] = g, p = poly([[-1.6, y0], [c / 2, y0], [a / 2, y1], [-1.6, y1]], .055); put(p, { c: '#050607', m: PL, b: '#202020' }); k.iz === 'petek' ? net(p, .048, '#2b3035', [y0, y1]) : k.iz === 'kafes' ? (lat(p, y0, y1, .05, '#1c2024'), clip(p, () => { for (let u = 0; u < 1.1; u += .05) put(line([[u, y0], [u, y1]]), { c: '#1c2024', b: '#b0b0b0', lw: .012 }); })) : lat(p, y0 + .012, y1, .034, '#15181b');
    clip(p, () => { put(poly([[-1, y1 - .16], [1.2, y1 - .16], [1.2, y1], [-1, y1]]), { c: G(y1, y1 - .16, 'rgba(0,0,0,.85)', 'rgba(0,0,0,0)') }); }); const ch = mk2 === 'chrome' || k.lux; put(p, { c: ch ? '#dfe4e8' : '#0b0c0e', m: ch ? orm(1, .1, 1) : GL, b: '#d8d8d8', lw: ch ? .026 : .02 }); put(p, { c: 'rgba(0,0,0,.5)', lw: .006 }); }
  // Farlar
  const L = FAR[k.l] || FAR.genis; if (L.p.length) { const p = poly(L.p, .035); put(p, { c: 'rgba(0,0,0,.35)', lw: .035 }); put(p, L.old ? { c: '#aeb6bc', m: orm(1, .12, .9), b: '#707070' } : { c: '#0b0d10', m: orm(1, .08, .25), b: '#5c5c5c' });
    clip(p, () => { const Y = L.p.map(x => x[1]), y0 = Math.min(...Y), y1 = Math.max(...Y); if (L.old) for (let u = .73; u < 1.13; u += .017) put(line([[u, y0], [u, y1]]), { c: 'rgba(255,255,255,.34)', b: '#8a8a8a', lw: .006 }); else for (let i = 0; i < 12; i++) put(line([[.6 + i * .075, y0 - .02], [.78 + i * .075, y1 + .02]]), { c: 'rgba(150,165,178,.17)', b: '#6a6a6a', lw: .007 }); if (L.a) { const ap = poly(L.a, .008); put(ap, { c: L.old ? '#e27410' : '#a5520c', m: orm(1, .2, .1), b: '#6a6a6a' }); clip(ap, () => { for (let y = .85; y < 1.7; y += .018) put(line([[1.05, y], [1.4, y]]), { c: 'rgba(255,205,120,.45)', lw: .006 }); }); } for (const m of L.m) lens(...m, 1); for (const d of L.d) { const l = line(d); put(l, { c: '#8fa3b3', e: '#1b242c', lw: .034 }); put(l, { c: '#ffffff', m: orm(1, .2, 0), e: '#dcebfa', b: '#c0c0c0', lw: .019 }); } put(poly([[.5, y1 - .06], [1.5, y1 - .02], [1.5, y1 + .1], [.5, y1 + .1]]), { c: G(y1, y1 - .08, 'rgba(255,255,255,.2)', 'rgba(255,255,255,0)') }); }); put(p, { c: '#050607', b: '#404040', lw: .011 }); }
  else for (const [u, y, r] of L.m) { put(circ(u, y, r * 1.3), { c: '#e3e7ea', m: orm(1, .1, 1), b: '#d8d8d8' }); lens(u, y, r, 0, 1); put(circ(u, y, r * 1.2), { c: '#8a9198', lw: .012 }); const ap = poly(L.a, .02); put(ap, { c: '#e27410', m: orm(1, .2, .1), b: '#c0c0c0' }); }
  if (L.p.length && L.m.length === 0) for (const d of L.d) put(line(d), { c: '#fff', e: '#fff', lw: .02 });
  // Yan sinyal ve reflektör
  put(poly([[U1 + .1, 1.36], [U1 + .24, 1.36], [U1 + .24, 1.395], [U1 + .1, 1.395]], .012), { c: '#e8820f', m: orm(1, .2, 0), b: '#c0c0c0', e: '#2a1400' }); put(poly([[UD + .16, .9], [UD + .27, .9], [UD + .27, .93], [UD + .16, .93]], .008), { c: '#e8820f', m: orm(1, .2, 0), b: '#b0b0b0' });
  // Çamurluk ve kesikler
  const arc = (r, y0) => { const p = new Path2D(); p.moveTo(UA - r, y0); p.lineTo(UA - r, .52); p.arc(UA, .52, r, Math.PI, 0, true); p.lineTo(UA + r, y0); p.closePath(); return p; }; put(arc(.75, .2), { c: '#141618', m: PL, b: '#b8b8b8' }); put(arc(.75, .2), { c: 'rgba(0,0,0,.6)', b: '#404040', lw: .01 }); put(arc(.7, .2), { c: '#0b0c0e', b: '#989898', lw: .012 });
  C.globalCompositeOperation = 'destination-out'; for (const p of [wf(0), sw(0), arc(.645, .1)]) { C.fillStyle = '#000'; C.fill(p); }
  const tx = (x, s) => { const t = new T.CanvasTexture(x.canvas); if (s) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }, or = tx(O);
  const M = new T.MeshPhysicalMaterial({ map: tx(C, 1), roughness: 1, metalness: 1, roughnessMap: or, metalnessMap: or, clearcoat: 1, clearcoatMap: or, clearcoatRoughness: .05, bumpMap: tx(Hh), bumpScale: .035, emissive: '#fff', emissiveMap: tx(E, 1), alphaTest: .5, alphaToCoverage: true });
  Object.defineProperty(M, 'emissiveIntensity', { get: () => .55 + S.head.emissiveIntensity * .75, set() { } }); M.userData.dirt = 1; return M;
}

/* Kabin üstü çeker */
export function cabOver(o, k, g, P, rim, pl, driver) {
  const q = shape(k), A = atlas(o, k, q), H = k.H, top = CAM(k), old = k.old, add = (...m) => g.add(...m), pp = (u0, u1, lo, hi, d, m, op = {}) => { for (const s of [1, -1]) add(patch(q, u0, u1, lo, hi, d, m, { ...op, s })); }, zz = (u, y, e = 0) => q.at(u, y).addScaledVector(q.nor(u, y), e);
  add(shell(q, A, P));
  // Camlar ve iç mekân
  add(patch(q, -1.14, 1.14, 1.97, top + .03, 0, S.glass, { off: -.014, n: 14, nv: 5 })); pp(U1 + .02, UD - .08, 1.84, top + .02, 0, S.glass, { off: -.014, n: 6, nv: 4 });
  add(box(W - .2, top - 1.3, .04, S.ic2, 0, (top + 1.7) / 2, B - .55, false), rbox(W - .3, .2, .5, .08, S.ic, 0, 1.88, F + .64), box(W - .2, .05, 1.8, S.ic, 0, 1.5, F + 1.25, false), box(W - .3, .04, 1.5, S.ic, 0, top + .1, F + 1.5, false), rbox(.5, .72, .15, .09, S.ic2, .62, 1.92, F + 1.49), rbox(.3, .2, .12, .06, S.ic2, .62, 2.38, F + 1.49), driver(-.62, 1.72, F + 1.22)); const st = mesh(new T.TorusGeometry(.23, .022, 8, 24), S.ic, -.62, 2.04, F + .88); st.rotation.x = -.7; add(st); if (!old) add(patch(q, -1.02, 1.02, top - .16, top - .02, 0, S.dark, { off: -.05, n: 10, flip: 1 }));
  // Çamurluk içi
  for (const s of [-1, 1]) { const ar = new T.CylinderGeometry(.655, .655, .5, 28, 1, true, 0, Math.PI); ar.rotateZ(Math.PI / 2); const m = mesh(ar, S.linr, s * (HW - .27), .52, AX); ar.computeBoundingBox(); if (ar.boundingBox.min.y < -.3) ar.rotateX(Math.PI / 2 * (ar.boundingBox.max.z > .6 && ar.boundingBox.min.z < -.6 ? 2 : 1)); ar.computeBoundingBox(); if (ar.boundingBox.min.y < -.3) ar.rotateX(Math.PI); add(m); add(box(.03, 1.2, 1.35, S.d_dark, s * (HW - .5), .95, AX, false)); }
  // Izgara çıtaları
  if (k.g) { const [a, c, y0, y1, n, mk] = k.g, sm = mk === 'paint' ? P : mk === 'black' ? S.black : S[mk]; for (let i = 0; i < n; i++) { const t = (i + .5) / n, wd = (c + (a - c) * t) / 2 - .035, hh = (y1 - y0) / n * (k.ince || .3), y = y0 + (y1 - y0) * t; add(patch(q, -wd, wd, y - hh / 2, y + hh / 2, .034, sm, { r: Math.min(.02, hh / 2), n: 14 })); if (mk === 'black') add(patch(q, -wd, wd, y + hh / 2 - .002, y + hh / 2 + .009, .04, S.chrome, { r: .004, n: 14, nv: 1 })); } if (k.lip) add(patch(q, -.99, .99, y1 + .035, y1 + .062, .03, S.chrome, { r: .012, n: 14 })); }
  // Tampon altı, plaka
  add(patch(q, -1.3, 1.3, .335, .4, .03, S.d_dark, { r: .02, n: 18 })); add(patch(q, -.3, .3, .47, .63, .022, S.black, { r: .015, n: 4 })); const p = mesh(new T.PlaneGeometry(.52, .115), pl, 0, .55, q.at(0, .55).z - .024, false); p.rotation.y = Math.PI; add(p);
  // Silecekler
  for (const [a, b] of [[.12, .86], [-.78, -.04]]) { add(tube([zz(a, 1.99, .02), zz(lerp(a, b, .35), 2.06, .03), zz(lerp(a, b, .72), 2.1, .026)], .011, S.black, 8), tube([zz(lerp(a, b, .3), 2.055, .012), zz(lerp(a, b, .65), 2.09, .012), zz(b, 2.115, .012)], .009, S.black, 8)); }
  // Güneşlik, tepe lambaları
  if (k.vis) { const m = old ? P : S.tint, y0 = top - .04, y1 = top + .15 + .05 * k.vis, off = v => lerp(.05 + .13 * k.vis, .03, v ** 1.4); add(patch(q, -1.0, 1.0, y0, y1, .014, m, { r: .03, n: 16, nv: 5, off })); add(patch(q, -1.0, 1.0, y0, y1, 0, m, { r: .03, n: 16, nv: 5, off: v => off(v) - .004, flip: 1 })); }
  if (H - top > .4) { const y = Math.min(H - .32, top + .42); for (const u of [0, .42, .84]) for (const s of u ? [1, -1] : [1]) add(patch(q, u - .06, u + .06, y, y + .035, .022, S.amber, { r: .014, n: 3, s })); }
  // Rüzgârlık ve yan kanatlar
  const wx = y => HW - Math.max(0, y - 1.96) * .0375, side = { at: (u, y) => V3(Math.sign(u) * wx(y), y, ZR + Math.abs(u) - U1), nor: u => V3(Math.sign(u), .037, 0).normalize() }, wing = (...a) => { const op = a.at(-1); for (const s of [1, -1]) add(patch(side, ...a.slice(0, -1), { ...op, s })); };
  if (k.sp) { const h = .56 * k.sp + .05, f1 = q.f(H - .06), ts = [0, .1, .22, .36, .52, .68, .84, .94, 1]; add(loft(ts.map(t => { const y = H - .05 + h * Math.sin(t * Math.PI / 2 * .97); return { y, f: Math.min(B - .22, f1 + .2 + .98 * (1 - Math.cos(t * Math.PI / 2))), b: B + .41, w: lerp(2 * q.hw(H - .1) - .05, 2 * wx(y) - .035, Math.min(1, t * 1.6)), rf: .34, rb: .03, bul: .16 }; }), [Math.min(B + .1, f1 + 1.25)], (j, z) => z === 'B' ? S.d_dark : P, { m: P, h: .012 }));
    if (!old) { const hi = a => lerp(H - .16, H + h - .1, Math.min(1, a * 2.6) ** .6); wing(UE + .014, UE + .44, .985, hi, .03, P, { r: .035, n: 9, nv: 9, off: -.03 }); wing(UE + .014, UE + .44, .985, hi, 0, S.d_dark, { r: .035, n: 9, nv: 9, off: () => -.032, flip: 1 }); } }
  // Basamak ızgaraları
  for (const y of [.452, .702]) pp(1.37, UA - .77, y, y + .022, .02, S.alu, { r: .008, n: 4, nv: 1 });
  // Aynalar
  for (const s of [-1, 1]) {
    if (k.kam) { const e = zz(s * (U1 + .02), top + .1, 0), r = pebble(.4, .09, .15, S.black, e.x + s * .2, e.y + .03, e.z + .06, .7); r.rotation.y = -s * .25; add(r); }
    else if (old) { const x = s * (HW + .2), z = q.zs(2.3) - .1; add(rbox(.2, .5, .06, .05, S.chrome, x, 2.4, z), rbox(.17, .46, .02, .04, S.mir, x, 2.4, z + .035), tube([V3(s * HW, 2.72, z + .25), V3(x, 2.74, z), V3(x, 2.06, z), V3(s * HW, 2.02, z + .25)], .013, S.chrome, 14)); }
    else { const x = s * (HW + .235), z = q.zs(2.4) - .13, a = pebble(.25, .84, .2, k.lux ? P : S.plas, x, 2.38, z, .42); a.rotation.y = -s * .16; add(a); for (const [y, h] of [[2.53, .44], [2.13, .22]]) { const m = rbox(.19, h, .014, .03, S.mir, x - s * .006, y, z + .1); m.rotation.y = -s * .16; add(m); } for (const y of [2.72, 2.06]) add(tube([V3(s * (HW - .03), y, z + .2), V3(s * (HW + .1), y + .015, z + .08), V3(x, y, z)], .028, S.plas, 6)); }
  }
  if (!old && !k.kam) { const e = zz(-.82, top + .14, .2); add(pebble(.3, .15, .17, S.plas, e.x, e.y, e.z, .5), tube([zz(-.95, top + .2, 0), e], .018, S.plas, 4)); }
  // Tepe barı
  if (k.bar || o.bar) { const y = H + .24 + (k.sp ? .1 : 0), z = q.f(H) + .32; add(tube([V3(-.98, H - .12, z + .2), V3(-.9, y - .02, z), V3(-.5, y, z - .02), V3(.5, y, z - .02), V3(.9, y - .02, z), V3(.98, H - .12, z + .2)], .032, S.chrome, 28, 8)); for (const x of [-.66, -.23, .23, .66]) { add(cyl(.125, .09, S.black, x, y + .02, z - .06, 'z', 22, .09), cyl(.128, .025, S.chrome, x, y + .02, z - .105, 'z', 24), lens(.108, x, y + .02, z - .121)); } }
  if (old) for (const s of [-1, 1]) { const h = mesh(new T.CylinderGeometry(.03, .075, .5, 14, 1, true), S.chrome, s * .5, H + .12, F + .75); h.rotation.x = -Math.PI / 2; add(h); }
  if (k.step) pp(U1 + .05, UD + .4, 1.52, 1.56, .03, S.chrome, { r: .015, n: 6 });
  // Alt etek ya da açık depo
  const heavy = o.ax === 3, ze = heavy ? .5 : 1.36; if (k.sk) { const u1 = U1 + ze - ZR; pp(UE + .014, u1, .4, .965, .03, P, { r: .035, n: 8, nv: 4, off: -.03 }); pp(UE + .014, u1, .335, .41, .03, S.d_dark, { r: .02, n: 8, off: -.032 }); for (const u of [UE + .62, UE + 1.18]) if (u < u1 - .2) pp(u, u + .012, .42, .955, .0015, S.black, { r: .003, n: 1, nv: 3, off: .0005 }); pp(UE + .06, u1 - .02, .97, 1.0, .02, S.alu, { r: .01, n: 6, nv: 1 }); pp(UE + .5, UE + .86, .6, .7, .002, S.black, { r: .02, n: 4, off: .0005 }); pp(UE + .52, UE + .84, .605, .628, .012, S.alu, { r: .008, n: 4, nv: 1, off: .001 }); pp(u1 - .34, u1 - .2, .84, .87, .006, S.amber, { r: .008, n: 2, nv: 1, off: .001 }); }
  if (k.led || o.led) { add(patch(q, -1.2, 1.2, .345, .365, .038, S.led, { r: .006, n: 18, nv: 1 })); pp(UE + .05, U1 + ze - ZR, k.sk ? .42 : .345, k.sk ? .435 : .36, .01, S.led, { r: .004, n: 6, nv: 1, off: k.sk ? .004 : -.05 }); }
  g.userData.eye = V3(-.62, 2.5, F + 1.12); return { F, ax: AX };
}
/* Alüminyum depo, şasi donanımı, hava hortumları */
export function chassis(g, o, k, zf, heavy) {
  const add = (...m) => g.add(...m), z0 = zf, z1 = heavy ? .52 : 1.34, L = z1 - z0; const tank = (s, a, b) => { const l = b - a, sh = new T.Shape(), w = .3, h = .29, r = .11; sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.absarc(w - r, -h + r, r, -Math.PI / 2, 0); sh.lineTo(w, h - r); sh.absarc(w - r, h - r, r, 0, Math.PI / 2); sh.lineTo(-w + r, h); sh.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); sh.lineTo(-w, -h + r); sh.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); const G = new T.ExtrudeGeometry(sh, { depth: l - .06, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3, bevelOffset: -.03, curveSegments: 8 }); G.translate(0, 0, a + .03); add(mesh(smooth(G), S.tank, s * .9, .68, 0)); for (const t of [.22, .78]) { const z = a + l * t; const B2 = new T.ExtrudeGeometry(sh, { depth: .045, bevelEnabled: true, bevelSize: .006, bevelThickness: .003, bevelSegments: 1, curveSegments: 8 }); B2.translate(0, 0, z); add(mesh(B2, S.steel, s * .9, .68, 0)); } add(cyl(.055, .05, S.black, s * 1.12, .93, a + l * .5, '', 16)); };
  if (!k.sk) { if (heavy) { tank(1, z0, z1); tank(-1, z0, z1); } else { tank(1, z0, z1); tank(-1, z0 + .62, z1); add(rbox(.56, .5, .5, .05, S.plas, -.92, .66, z0 + .29), box(.02, .34, .4, S.d_dark, -1.21, .68, z0 + .29, false)); } for (const s of [-1, 1]) add(box(.42, .03, L * .5, S.plate, s * .92, .99, z0 + L * .3, false)); }
  add(box(1.7, .03, .95, S.plate, 0, 1.075, z0 + .5, false)); // yürüme sacı
  [['#c4281c', -.16], ['#e0b21a', 0], ['#2459a8', .16]].forEach(([c, x]) => { const p = []; const n = 22; for (let i = 0; i <= n * 7; i++) { const t = i / (n * 7), a = t * n * 6.283, yy = 1.86 - .4 * Math.sin(t * Math.PI) - t * .34, zz = lerp(zf + .02, 1.04, t); p.push(V3(x + Math.cos(a) * .03, yy + Math.sin(a) * .03, zz)); } add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), n * 7, .0085, 4), S['h' + c] ??= Object.assign(mat(c, { roughness: .4 }), { userData: { keep: 1 } }))); });
}
