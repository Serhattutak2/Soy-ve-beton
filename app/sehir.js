// Şehir ve köy yapıları: bütün cepheler tek dokuda durur, bir yol parçasındaki bütün binalar tek çizimde çıkar
import * as T from './three.module.min.js';
import { resim } from './gok.js';
const AW = 1920, AH = 1680, B = 3.2, KARO = { balkon: [0, 0], yeni: [640, 0], mozaik: [1280, 0], avrupa: [0, 640], tugla: [640, 640], yan: [1280, 640] }, SERIT = { tr: 1280, eu: 1480 }, KIR = [1600, 1282, 1918, 1478], KAL = [1602, 1482, 1918, 1678], NK = [1866, 1225, 1872, 1231], SIV = [1764, 700, 1916, 796], TUG = [772, 1158, 830, 1264], DO = [.522, .504, .475];
const C = (c, a = 1) => { const q = new T.Color(c); return [q.r * a, q.g * a, q.b * a]; }, bos = v => Object.assign(new T.DataTexture(new Uint8Array([v, v, v, 255]), 1, 1), { needsUpdate: true });
let M = null, bek = null;
/* Doku gelene kadar düz renk durur; malzeme değişmediği için gölgelendirici yeniden derlenmez */
export function sehirM() {
  if (M) return M; M = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, emissive: '#ffffff', emissiveIntensity: 0, map: Object.assign(bos(190), { colorSpace: T.SRGBColorSpace }), emissiveMap: Object.assign(bos(0), { colorSpace: T.SRGBColorSpace }) }); M.userData = { keep: 1, kr: 1 };
  bek = Promise.all([resim('./y_sehir.webp', { mip: 1, an: 4 }), resim('./y_sehirg.webp', { mip: 1 })]).then(([a, b]) => { M.map = a; M.emissiveMap = b; }).catch(e => { console.warn('şehir dokusu', e); }); return M;
}
let yyBek = null; export const sehirHazir = () => Promise.all([bek, yyBek]);
const RTR = ['#fbf3e2', '#f3e2c4', '#ead0b8', '#dfe8e6', '#f4ecda', '#f2e2ae', '#d8e0ea', '#e6c4a8', '#d3dcc4', '#ffffff', '#efe6dc'], REU = ['#f6e5bb', '#ecca98', '#e4b498', '#dde4e8', '#f5eedb', '#d5dfc4', '#ecd2ca', '#ffffff'], TNT = ['#b8242a', '#0f5a9c', '#d8901a', '#1f7a48', '#7a2f5a', '#3a4a58'];

export function yapici(rnd) {
  const P = [], N = [], U = [], K = [], I = [], sec = L => L[rnd() * L.length | 0];
  /* Dört köşe: sol alt, sağ alt, sağ üst, sol üst (dışarıdan bakınca). ka: alt renk, ku: üst renk */
  let OY = 0; const dort = (a, b, c, d, n, u, ka, ku = ka) => { const i = P.length / 3; P.push(a[0], a[1] + OY, a[2], b[0], b[1] + OY, b[2], c[0], c[1] + OY, c[2], d[0], d[1] + OY, d[2]); N.push(...n, ...n, ...n, ...n); K.push(...ka, ...ka, ...ku, ...ku); U.push(u[0] / AW, u[3] / AH, u[2] / AW, u[3] / AH, u[2] / AW, u[1] / AH, u[0] / AW, u[1] / AH); I.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  const nk = k => [k[0] / DO[0], k[1] / DO[1], k[2] / DO[2]];
  /* Duvar takımı: p sol köşe, t sağa doğru yön; içerden dışarı n */
  const duv = (px, pz, tx, tz) => { const nx = -tz, nz = tx, n = [nx, 0, nz], q = (u, y, o = 0) => [px + tx * u + nx * o, y, pz + tz * u + nz * o], t = [tx, 0, tz], tn = [-tx, 0, -tz];
    return {
      q, n, w: (u0, u1, y0, y1, uv, k, ku, o = 0) => dort(q(u0, y0, o), q(u1, y0, o), q(u1, y1, o), q(u0, y1, o), n, uv, k, ku), duz: (u0, u1, y0, y1, k, ku, o = 0) => dort(q(u0, y0, o), q(u1, y0, o), q(u1, y1, o), q(u0, y1, o), n, NK, nk(k), ku ? nk(ku) : undefined),
      /* Karo kaplama: nb açıklık, nf kat, b0/f0 karodaki başlangıç */
      kap(karo, nb, nf, y0, k, b0 = 0, f0 = 0, o = 0) { const [X, Y] = KARO[karo]; for (let i = 0; i < nb;) { const a = (b0 + i) % 4, m = Math.min(4 - a, nb - i); for (let j = 0; j < nf;) { const c = (f0 + j) % 4, r = Math.min(4 - c, nf - j); this.w(i * B, (i + m) * B, y0 + j * B, y0 + (j + r) * B, [X + a * 160 + .6, Y + (4 - c - r) * 160 + .6, X + (a + m) * 160 - .6, Y + (4 - c) * 160 - .6], k, k, o); j += r; } i += m; } },
      /* Küçük bir doku bölgesini tekrar ederek duvar örer */
      or(u0, u1, y0, y1, uv, uw, vh, k, ku = k) { const a = Math.max(1, Math.round((u1 - u0) / uw)), b = Math.max(1, Math.round((y1 - y0) / vh)), m = f => k.map((v, i) => v + (ku[i] - v) * f); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) this.w(u0 + (u1 - u0) * i / a, u0 + (u1 - u0) * (i + 1) / a, y0 + (y1 - y0) * j / b, y0 + (y1 - y0) * (j + 1) / b, uv, m(j / b), m((j + 1) / b)); },
      /* Çıkıntı kutusu: u boyunca, y, o dışa */
      kut(u0, u1, y0, y1, o0, o1, k, ust = k, alt) { const K1 = nk(k), Ku = nk(ust); dort(q(u0, y0, o1), q(u1, y0, o1), q(u1, y1, o1), q(u0, y1, o1), n, NK, K1); dort(q(u0, y0, o0), q(u0, y0, o1), q(u0, y1, o1), q(u0, y1, o0), tn, NK, K1); dort(q(u1, y0, o1), q(u1, y0, o0), q(u1, y1, o0), q(u1, y1, o1), t, NK, K1); dort(q(u0, y1, o1), q(u1, y1, o1), q(u1, y1, o0), q(u0, y1, o0), [0, 1, 0], NK, Ku); if (alt) dort(q(u0, y0, o0), q(u1, y0, o0), q(u1, y0, o1), q(u0, y0, o1), [0, -1, 0], NK, nk(alt)); },
    }; };
  const kutu = (x0, x1, y0, y1, z0, z1, k, ust = k) => { const d = duv(x0, z1, 1, 0); d.kut(0, x1 - x0, y0, y1, z0 - z1, 0, k, ust); const a = duv(x1, z0, -1, 0); a.duz(0, x1 - x0, y0, y1, k); };
  /* Kırma çatı: dört eğim, kiremit dokusu */
  const cati = (x0, x1, z0, z1, y, h, sac, kar) => {
    x0 -= sac; x1 += sac; z0 -= sac; z1 += sac; const w = x1 - x0, d = z1 - z0, uz = d > w, r = Math.min(w, d) / 2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, a = uz ? [cx, y + h, z0 + r] : [x0 + r, y + h, cz], b = uz ? [cx, y + h, z1 - r] : [x1 - r, y + h, cz], L = Math.hypot(r, h), k = kar || [1, 1, 1];
    const yuz = (p, q, s, t, n) => { const e = Math.hypot(q[0] - p[0], q[2] - p[2]), m = Math.max(1, Math.round(e / 6.4)), mk = (A, B2, f) => A.map((v, i) => v + (B2[i] - v) * f); for (let i = 0; i < m; i++) dort(mk(p, q, i / m), mk(p, q, (i + 1) / m), mk(t, s, (i + 1) / m), mk(t, s, i / m), n, [KIR[0], KIR[1], KIR[2], Math.min(KIR[3], KIR[1] + L * 46)], k); };
    const e = h / L, f = r / L; if (uz) { yuz([x1, y, z1], [x1, y, z0], a, b, [e, f, 0]); yuz([x0, y, z0], [x0, y, z1], b, a, [-e, f, 0]); yuz([x0, y, z1], [x1, y, z1], b, b, [0, f, e]); yuz([x1, y, z0], [x0, y, z0], a, a, [0, f, -e]); } else { yuz([x0, y, z1], [x1, y, z1], b, a, [0, f, e]); yuz([x1, y, z0], [x0, y, z0], a, b, [0, f, -e]); yuz([x1, y, z1], [x1, y, z0], b, b, [e, f, 0]); yuz([x0, y, z0], [x0, y, z1], a, a, [-e, f, 0]); }
    const s = C('#d8d2c4', .5), g = duv(x0, z1, 1, 0); g.duz(0, w, y - .16, y, s); duv(x1, z1, 0, -1).duz(0, d, y - .16, y, s); duv(x0, z0, 0, 1).duz(0, d, y - .16, y, s); duv(x1, z0, -1, 0).duz(0, w, y - .16, y, s);
  };
  /* Bina. s: yolun hangi yanı, z: başı, nb: açıklık, nf: kat, nd: derinlik (açıklık) */
  const bina = ({ s, z, nb, nf, nd = 3, X = 23, karo, tint, kir, dil = 'tr', dukkan = 1, kar }) => {
    const w = nb * B, D = nd * B, k = C(tint, 1.1), GH = dukkan ? 4 : 1.1, cik = karo === 'mozaik' || (karo === 'balkon' && rnd() < .35) ? 1.1 : 0, Y1 = GH + nf * B, x0 = s * X, f = s > 0 ? duv(x0, z, 0, 1) : duv(x0, z + w, 0, -1), koyu = k.map(v => v * .55), b0 = 0;
    // Zemin kat
    if (dukkan) { const n = Math.max(1, Math.round(w / 4)), e = w / n; let q = rnd() * 8 | 0; for (let i = 0; i < n; i++) { q = (q + 1 + (rnd() * 6 | 0)) % 8; const Y = SERIT[dil]; f.w(i * e, (i + 1) * e, .1, GH, [q * 200 + 1, Y + 1, q * 200 + 199, Y + 199], [1, 1, 1]); if (rnd() < .42) { const c1 = C(sec(TNT)), c2 = C('#efe9dc'), m = 7, a0 = i * e + .3, aw = e - .6, yu = 3.02, ya = 2.5, u = 1.35; for (let j = 0; j < m; j++) { const c = nk(j % 2 ? c2 : c1), p = a0 + aw * j / m, r = a0 + aw * (j + 1) / m; dort(f.q(p, ya, u), f.q(r, ya, u), f.q(r, yu, .06), f.q(p, yu, .06), [f.n[0] * .36, .93, f.n[2] * .36], NK, c); dort(f.q(p, ya - .24, u), f.q(r, ya - .24, u), f.q(r, ya, u), f.q(p, ya, u), f.n, NK, c.map(v => v * .85)); } } } }
    else f.or(0, w, -.2, GH, karo === 'tugla' ? TUG : SIV, karo === 'tugla' ? 1.16 : 3.2, 1.3, koyu, k);
    // Üst katlar
    f.kap(karo, nb, nf, GH, karo === 'mozaik' || karo === 'tugla' ? C(tint, 1).map(v => .75 + v * .25) : k, b0, 0, cik); if (cik) { dort(f.q(0, GH, 0), f.q(w, GH, 0), f.q(w, GH, cik), f.q(0, GH, cik), [0, -1, 0], NK, nk(koyu)); f.kut(0, .02, GH, Y1, 0, cik, k); f.kut(w - .02, w, GH, Y1, 0, cik, k); }
    // Yan duvarlar (yüzü yoldan gelene bakar)
    const yk = karo === 'tugla' ? k.map(v => .75 + v * .25) : karo === 'mozaik' ? C('#d9c8b4') : k; for (const [px, pz, tx] of s > 0 ? [[x0, z + w, 1], [x0 + D, z, -1]] : [[x0 - D, z + w, 1], [x0, z, -1]]) { const y = duv(px, pz, tx, 0), tg = karo === 'tugla'; y.kap(tg ? 'tugla' : 'yan', nd, nf, GH, yk, tg ? 0 : rnd() * 4 | 0, rnd() * 4 | 0); y.or(0, D, -.2, GH, tg ? TUG : SIV, tg ? 1.16 : 3.2, tg ? 2.1 : 2, yk.map(v => v * .6), yk.map(v => v * .96)); }
    // Balkonlar
    if (karo === 'balkon' || karo === 'yeni') { const kb = rnd() < .5 ? k.map(v => v * .92) : C(sec(['#e8e6e0', '#c9bfae', '#b7c3c9', '#c98f6b'])), be = C('#cfcbc2'), cam = C('#7f97a5', .9), pas = C('#4a4f54'); for (let i = 0; i < nb; i++) { const m = i % 4; let u0, u1; if (karo === 'balkon') { if (m === 1) { u0 = i * B + .15; u1 = Math.min(w - .1, (i + 2) * B - .15); } else continue; } else { if (m !== 2) continue; u0 = i * B + .05; u1 = (i + 1) * B - .05; } for (let j = 0; j < nf; j++) { const y = GH + j * B - .06, o = cik; f.kut(u0, u1, y, y + .16, o, o + 1.3, be, be, C('#8f8b83')); if (karo === 'yeni') { f.kut(u0, u1, y + .2, y + 1.02, o + 1.24, o + 1.29, cam); f.kut(u0, u1, y + 1.02, y + 1.08, o + 1.2, o + 1.3, pas); } else { f.kut(u0, u1, y + .16, y + 1.02, o + 1.2, o + 1.3, kb); f.kut(u0, u1, y + 1.02, y + 1.08, o + 1.17, o + 1.33, pas); } for (const a of [u0, u1 - .06]) f.kut(a, a + .06, y + .16, y + 1.02, o, o + 1.22, karo === 'yeni' ? cam : kb);
      if (rnd() < .15) { let u = u0 + .3; while (u < u1 - .7) { const g = .35 + rnd() * .5; f.duz(u, u + g, y + 1.05 - .5 - rnd() * .5, y + 1.05, C(sec(['#e9e6e0', '#5b7fa8', '#b8473f', '#d9c27a', '#7a9a6a', '#d6dde4'])), null, o + 1.335); u += g + .08 + rnd() * .3; } } else if (rnd() < .25) f.kut(u0 + .2, u0 + .75, y + 1.08, y + 1.5 + rnd() * .3, o + 1.12, o + 1.4, C('#3f6b34'), C('#5b8a48')); } } }
    // Çatı
    const xa = Math.min(x0, x0 + s * D) - (s > 0 ? cik : 0), xb = Math.max(x0, x0 + s * D) + (s < 0 ? cik : 0); if (kir) { cati(xa, xb, z, z + w, Y1, 2.1 + rnd() * .8, .45, kar); if (rnd() < .8) { const cz = z + w * (.3 + rnd() * .4), cx = (xa + xb) / 2 + 1.2; kutu(cx - .35, cx + .35, Y1 + .8, Y1 + 3.4, cz - .5, cz + .5, C('#b98a72'), C('#6d5a50')); } }
    else { const g = kar || C('#a9a59b'), kc = k.map(v => v * .95); dort([xa, Y1, z + w], [xb, Y1, z + w], [xb, Y1, z], [xa, Y1, z], [0, 1, 0], NK, nk(g)); for (const [a, b, c, d] of [[xa, xa + .2, z, z + w], [xb - .2, xb, z, z + w], [xa, xb, z, z + .2], [xa, xb, z + w - .2, z + w]]) kutu(a, b, Y1, Y1 + .85, c, d, kc, C('#c9c5bb')); const cx = (xa + xb) / 2, cz = z + w * .5; kutu(cx - 1.4, cx + 1.4, Y1, Y1 + 2.5, cz - 1.5, cz + 1.5, kc, g);
      if (dil === 'tr') { const n = 1 + (rnd() * 3 | 0); for (let i = 0; i < n; i++) { const pz = z + 1.6 + i * 2.6, px = cx - s * 2.8; if (pz > z + w - 2.4) break; dort([px - .95, Y1 + .55, pz + 1.9], [px + .95, Y1 + .55, pz + 1.9], [px + .95, Y1 + 1.6, pz + .5], [px - .95, Y1 + 1.6, pz + .5], [0, .8, .6], NK, nk(C('#1d2c44'))); kutu(px - .95, px + .95, Y1 + 1.55, Y1 + 2.1, pz - .1, pz + .45, C('#dfe3e6')); } } for (let i = 0; i < 2; i++) if (rnd() < .6) kutu(cx + s * 2 - .5, cx + s * 2 + .5, Y1, Y1 + 1.3, z + 1 + i * 2, z + 2 + i * 2, C('#c4ccd2')); }
    return Y1;
  };
  /* Köy evi: x, z merkez, y zemin */
  const ev = ({ x, y, z, nb = 2, nd = 2, nf = 1, tint, karo = 'yan', kar, duz, tas }) => {
    const w = nb * B, d = nd * B, k = C(tint), x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, h = nf * B; const Y = [[duv(x0, z1, 1, 0), nb], [duv(x1, z1, 0, -1), nd], [duv(x0, z0, 0, 1), nd], [duv(x1, z0, -1, 0), nb]]; Y.forEach(([q, n], i) => { q.kap(i % 2 && karo === 'yan' ? 'yan' : karo, n, nf, y + .3, k, karo === 'yan' ? 1 : i, i); q.duz(0, n * B, y - 1.2, y + .3, C(tas || '#8d8578', .8)); });
    if (duz) { dort([x0, y + .3 + h, z1], [x1, y + .3 + h, z1], [x1, y + .3 + h, z0], [x0, y + .3 + h, z0], [0, 1, 0], NK, nk(kar || C('#b5a68c'))); for (const [a, b, c, e] of [[x0, x0 + .2, z0, z1], [x1 - .2, x1, z0, z1], [x0, x1, z0, z0 + .2], [x0, x1, z1 - .2, z1]]) kutu(a, b, y + .3 + h, y + .75 + h, c, e, k, k); } else { cati(x0, x1, z0, z1, y + .3 + h, 1.5 + rnd() * .7, .5, kar); kutu(x + 1, x + 1.6, y + h + .8, y + h + 2.9, z - .3, z + .3, C('#c9b8a4'), C('#6d5a50')); }
    // Kapı ve basamak
    const q = Y[1][0]; q.kut(d / 2 - .55, d / 2 + .55, y + .3, y + 2.4, 0, .06, C(sec(['#5a3a24', '#3f5a6b', '#6b2f24', '#e8e6e0']))); q.kut(d / 2 - .9, d / 2 + .9, y - .3, y + .28, 0, .9, C('#a29c90'), C('#bdb7aa'));
  };
  /* Kaldırım: x0..x1 arası, z boyunca; bordür taşı ile */
  const kaldirim = (s, x0, x1, z0, z1, y, kar) => { const n = Math.round((z1 - z0) / 6.4), e = (z1 - z0) / n, m = 2; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = s * (x0 + (x1 - x0) * j / m), b = s * (x0 + (x1 - x0) * (j + 1) / m), A = Math.min(a, b), Q = Math.max(a, b), za = z0 + i * e, zb = za + e, kb = kar || [.92, .92, .92], ic = j === m - 1 ? kb.map(v => v * .7) : kb, sol = s > 0 ? kb : ic, sg = s > 0 ? ic : kb, k = P.length / 3; P.push(A, y, zb, Q, y, zb, Q, y, za, A, y, za); for (let q = 0; q < 4; q++) N.push(0, 1, 0); K.push(...sol, ...sg, ...sg, ...sol); const u = KAL; U.push(u[0] / AW, u[3] / AH, u[0] / AW, u[1] / AH, u[2] / AW, u[1] / AH, u[2] / AW, u[3] / AH); I.push(k, k + 1, k + 2, k, k + 2, k + 3); } const d = s > 0 ? duv(x0, z0, 0, 1) : duv(-x0, z1, 0, -1); for (let i = 0; i < n * 2; i++) d.kut(i * e / 2, (i + 1) * e / 2 - .03, y - .22, y + .02, -.02, .14, C(i % 2 ? '#c9c7c0' : '#b9b6ae')); };
  /* Düz yatay şerit (yan yol asfaltı) */
  const serit = (x0, x1, z0, z1, y, k) => { const n = Math.round((z1 - z0) / 12); for (let i = 0; i < n; i++) { const a = z0 + (z1 - z0) * i / n, b = z0 + (z1 - z0) * (i + 1) / n; const f = .9 + rnd() * .2; dort([x0, y, b], [x1, y, b], [x1, y, a], [x0, y, a], [0, 1, 0], NK, nk(k.map(v => v * f)), nk(k.map(v => v * (1.9 - f)))); } };
  const bitir = () => { const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setAttribute('color', new T.Float32BufferAttribute(K, 3)); G.setIndex(I); const m = new T.Mesh(G, sehirM()); m.receiveShadow = false; m.castShadow = false; return m; };
  return { bina, ev, kutu, kaldirim, serit, bitir, sec, RTR, REU, C, taban: v => { OY = v; }, say: () => I.length / 3 };
}
/* Şehirdeki yan yol: yamalı asfalt, park cepleri, rögar kapağı ve ızgara (hazır doku). u kaldırıma doğru büyür, doku 22 metrede bir yinelenir */
const YY = {};
export function yanYol(s, x0, x1, uz, y, kar) {
  const k = kar ? 1 : 0, m = YY[k] ??= Object.assign(new T.MeshStandardMaterial({ roughness: .94, map: Object.assign(bos(k ? 170 : 86), { colorSpace: T.SRGBColorSpace }) }), { userData: { keep: 1 } });
  if (!m.userData.ist) { m.userData.ist = 1; yyBek = resim(k ? './y_yank.webp' : './y_yan.webp', { mip: 1, an: 8 }).then(t => { t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; m.map = t; }).catch(e => console.warn('yan yol dokusu', e)); }
  const g = new T.PlaneGeometry(Math.abs(x1 - x0), uz, 1, Math.round(uz / 12)).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, s > 0 ? u.getX(i) : 1 - u.getX(i), u.getY(i) * uz / 22); const o = new T.Mesh(g, m); o.position.set((x0 + x1) / 2, y, 0); return o;
}
