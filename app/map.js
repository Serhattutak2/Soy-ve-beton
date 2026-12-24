// Türkiye haritası: duran katman (kara, yollar, şehirler) + hareketli katman (tırlar, hava)
import { PROV, TR, NB, LAKE } from './geo.js';
import { CITY, EDGES, yd, IL_ILCE } from './data.js';
import * as G from './sim.js';

const P = {}; for (const i in PROV) P[i] = new Path2D(PROV[i]);
const tr = new Path2D(TR), nb = new Path2D(NB), lk = new Path2D(LAKE);
const roadD = [], roadM = []; const pD = new Path2D(), pM = new Path2D();
const pT = new Path2D(), pF = new Path2D(), pI = new Path2D(), KUCUK = Object.values(IL_ILCE).flat().map(i => CITY[i]), epath = EDGES.map(e => { const p = new Path2D(); e.pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); (e.loc ? pI : e.fer ? pF : e.mot ? pM : e.k === 'tek' ? pT : pD).addPath(p); return p; });
const UL = [['BULGARİSTAN', 25.2, 42.55], ['ROMANYA', 24.8, 45.9], ['YUNANİSTAN', 22, 39.4], ['SIRBİSTAN', 20.8, 43.9], ['HIRVATİSTAN', 16.4, 45.3], ['MACARİSTAN', 19.4, 46.9], ['AVUSTURYA', 14.3, 47.5], ['ALMANYA', 10.2, 51.1], ['ÇEKYA', 15.6, 49.7], ['POLONYA', 19, 51.8], ['İTALYA', 11.8, 43.4], ['FRANSA', 2.6, 46.8], ['İSPANYA', -3.6, 41.4], ['HOLLANDA', 5.9, 52.5], ['UKRAYNA', 31, 48.6], ['GÜRCİSTAN', 43.4, 42.2], ['AZERBAYCAN', 47.6, 40.6], ['İRAN', 47.6, 36.6], ['IRAK', 43.2, 35.2], ['SURİYE', 38.4, 35], ['RUSYA', 41, 46], ['İNGİLTERE', -1.5, 52.4], ['BELÇİKA', 4.6, 50.6], ['İSVİÇRE', 8, 46.8], ['PORTEKİZ', -8.1, 39.8], ['İSVEÇ', 14.6, 58.4], ['DANİMARKA', 9.3, 56.1], ['LİTVANYA', 23.6, 55.5], ['LETONYA', 25.6, 57], ['BELARUS', 28, 53.4], ['BOSNA', 17.7, 44.4], ['ARNAVUTLUK', 20, 40.7], ['MOLDOVA', 28.5, 47.4]].map(([n, lo, la]) => [n, (lo - 25.5) * 51.8, (42.3 - la) * 66.7]);
const LAND = { MA: '#cfdc9c', EG: '#dfe0a0', AK: '#d3dc98', IC: '#f0dfa6', KA: '#a9cc8c', DO: '#e0cda0', GD: '#f1d6a0' };
const HILL = []; { let s = 99; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, z = { KA: 5, DO: 8, AK: 5, IC: 2, EG: 3, MA: 1, GD: 2 }; for (const c of Object.values(CITY)) for (let i = 0; i < z[c.reg]; i++) { const a = r() * 6.28, d = 13 + r() * 17, x = c.x + Math.cos(a) * d * 1.3, y = c.y + Math.sin(a) * d; if (EDGES.every(e => Math.hypot((CITY[e.a].x + CITY[e.b].x) / 2 - x, (CITY[e.a].y + CITY[e.b].y) / 2 - y) > 8)) HILL.push([x, y, 3 + r() * 4, c.reg === 'KA', x]); } HILL.sort((a, b) => a[1] - b[1]); }

let a, b, A, B, W, H, D = 1; export const view = { x: 300, y: 180, k: 1, sel: null }; let dirty = true, fly = null, onTap = () => {};
let hillOK = null;
export function init(base, top, tap) {
  a = base; b = top; A = a.getContext('2d'); B = b.getContext('2d'); onTap = tap; size(); new ResizeObserver(size).observe(b);
  hillOK = HILL.filter(h => { A.setTransform(1, 0, 0, 1, 0, 0); return A.isPointInPath(tr, h[0], h[1]) && !A.isPointInPath(lk, h[0], h[1]); });
  const pt = new Map(); let mv = 0, pd = 0;
  b.addEventListener('pointerdown', e => { pt.set(e.pointerId, [e.clientX, e.clientY]); b.setPointerCapture(e.pointerId); if (pt.size === 1) mv = 0; pd = 0; fly = null; });
  b.addEventListener('pointermove', e => { const o = pt.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; mv += Math.abs(dx) + Math.abs(dy); pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 1) { view.x -= dx / view.k; view.y -= dy / view.k; } else if (pt.size === 2) { const [p, q] = [...pt.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]), r = b.getBoundingClientRect(); view.x -= dx / view.k / 2; view.y -= dy / view.k / 2; if (pd) zoom(d / pd, (p[0] + q[0]) / 2 - r.left, (p[1] + q[1]) / 2 - r.top); pd = d; mv += 9; } lim(); });
  const up = e => { if (pt.delete(e.pointerId) && mv < 9 && e.type === 'pointerup') { const r = b.getBoundingClientRect(); hit(e.clientX - r.left, e.clientY - r.top); } pd = 0; }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  b.addEventListener('wheel', e => { e.preventDefault(); const r = b.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * .0016), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
}
function size() { D = Math.min(devicePixelRatio || 1, 2.5); W = b.clientWidth; H = b.clientHeight; for (const c of [a, b]) { c.width = W * D; c.height = H * D; } lim(); }
const minK = () => Math.min(W / 2500, H / 1100);
function lim() { view.k = Math.max(minK(), Math.min(5, view.k)); view.x = Math.max(-1800, Math.min(1420, view.x)); view.y = Math.max(-1150, Math.min(790, view.y)); dirty = true; }
export function zoom(f, sx = W / 2, sy = H / 2) { const wx = view.x + (sx - W / 2) / view.k, wy = view.y + (sy - H / 2) / view.k; view.k = Math.max(minK(), Math.min(5, view.k * f)); view.x = wx - (sx - W / 2) / view.k; view.y = wy - (sy - H / 2) / view.k; lim(); }
export function flyTo(x, y, k) { fly = { x, y, k: k || view.k }; }
export function all() { const k = Math.min(W / 1080, H / 520); if (Math.abs(view.k - k) < .04 && Math.abs(view.x - 500) < 60) flyTo(-330, -150, Math.min(W / 1950, H / 1100)); else flyTo(500, 205, k); }
const pos = t => t.job && t.rt && (t.ph === 'yolda' || t.ph === 'boş git') ? G.xyAt(t.rt, t.pos) : { x: CITY[t.city].x, y: CITY[t.city].y, an: 0, still: 1 };
export const truckPos = pos;
function hit(sx, sy) {
  const wx = view.x + (sx - W / 2) / view.k, wy = view.y + (sy - H / 2) / view.k; let best = null, bd = 26 / view.k;
  for (const t of G.S.trucks) { const p = pos(t), d = Math.hypot(p.x - wx, p.y - wy - (p.still ? 10 / view.k : 0)); if (d < bd) { bd = d; best = { truck: t }; } }
  if (!best) { bd = 22 / view.k; for (const c of Object.values(CITY)) { const d = Math.hypot(c.x - wx, c.y - wy); if (d < bd) { bd = d; best = { city: c.id }; } } }
  onTap(best);
}
function base(night) {
  const c = A, k = view.k * D; c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(0, 0, 0, a.height); g.addColorStop(0, '#5fb0d3'); g.addColorStop(1, '#3f97c4'); c.fillStyle = g; c.fillRect(0, 0, a.width, a.height);
  c.setTransform(k, 0, 0, k, (W / 2 - view.x * view.k) * D, (H / 2 - view.y * view.k) * D); c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = 'rgba(255,255,255,.16)'; for (const w of [16, 9, 4]) { c.lineWidth = w; c.stroke(tr); c.stroke(nb); }
  c.fillStyle = '#d9d6c8'; c.fill(nb); c.strokeStyle = '#b9b5a4'; c.lineWidth = .7; c.stroke(nb);
  c.save(); c.translate(0, 2.2); c.fillStyle = 'rgba(20,50,70,.35)'; c.fill(tr); c.restore();
  for (const i in P) { c.fillStyle = LAND[CITY[i].reg]; c.fill(P[i]); } c.strokeStyle = 'rgba(120,105,60,.34)'; c.lineWidth = .8 / view.k ** .5; for (const i in P) c.stroke(P[i]);
  if (view.sel && P[view.sel]) { c.fillStyle = 'rgba(255,209,0,.4)'; c.fill(P[view.sel]); }
  // Dağlar
  for (const [x, y, s, gr] of hillOK) { c.fillStyle = gr ? '#7fae6b' : '#cdb27a'; c.beginPath(); c.moveTo(x - s * 1.1, y); c.lineTo(x, y - s * 1.25); c.lineTo(x + s * 1.1, y); c.fill(); c.fillStyle = gr ? '#5f9354' : '#ac9058'; c.beginPath(); c.moveTo(x, y - s * 1.25); c.lineTo(x + s * 1.1, y); c.lineTo(x + s * .15, y); c.fill(); if (s > 5) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - s * .35, y - s * .85); c.lineTo(x, y - s * 1.25); c.lineTo(x + s * .35, y - s * .85); c.lineTo(x, y - s * .7); c.fill(); } }
  c.fillStyle = '#5fb0d3'; c.fill(lk); c.strokeStyle = '#3a86ad'; c.lineWidth = .5; c.stroke(lk); c.strokeStyle = '#8a7a45'; c.lineWidth = 1.1 / view.k ** .4; c.stroke(tr);
  const z = view.k ** -.55 * (view.k < .5 ? .7 : 1); c.setLineDash([7 * z, 6 * z]); c.strokeStyle = '#eaf6ff'; c.lineWidth = 2 * z; c.stroke(pF); c.setLineDash([]);
  if (view.k > 1.45) { c.strokeStyle = 'rgba(120,108,70,.75)'; c.lineWidth = 1.15 * z; c.stroke(pI); c.strokeStyle = '#fbf3da'; c.lineWidth = .6 * z; c.stroke(pI); }
  c.strokeStyle = '#9c8a55'; c.lineWidth = 2.1 * z; c.stroke(pT); c.strokeStyle = '#fff3c4'; c.lineWidth = 1.2 * z; c.stroke(pT); c.strokeStyle = '#fff'; c.lineWidth = 3.4 * z; c.stroke(pD); c.strokeStyle = '#d2492f'; c.lineWidth = 2.1 * z; c.stroke(pD);
  c.strokeStyle = '#fff'; c.lineWidth = 4.6 * z; c.stroke(pM); c.strokeStyle = '#00803f'; c.lineWidth = 3.3 * z; c.stroke(pM); c.strokeStyle = '#ffe45c'; c.lineWidth = .5 * z; c.stroke(pM);
  if (night > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(12,24,66,${night * .52})`; c.fillRect(0, 0, a.width, a.height); }
  // Yol tabelaları, ülkeler, şehirler
  c.setTransform(D, 0, 0, D, 0, 0); c.textAlign = 'center'; const S = G.S, used = []; c.font = '700 13px Overpass, Arial'; if (view.k < 1.6 && view.k > .3) for (const [n, x, y] of UL) { c.fillStyle = night > .5 ? 'rgba(200,215,240,.6)' : 'rgba(70,76,84,.62)'; c.fillText(n, (x - view.x) * view.k + W / 2, (y - view.y) * view.k + H / 2); }
  if (view.k > 1.15) for (const e of EDGES) { if (!/^[OD]-/.test(e.no) || e.km < 70 / view.k * 1.6) continue; const m = e.pts[Math.floor(e.pts.length / 2)], x = (m[0] - view.x) * view.k + W / 2, y = (m[1] - view.y) * view.k + H / 2; if (x < 0 || y < 0 || x > W || y > H || used.some(u => Math.abs(u[0] - x) < 46 && Math.abs(u[1] - y) < 20)) continue; used.push([x, y, 18]); c.font = '700 11.5px Overpass, Arial'; const w = c.measureText(e.no).width + 9; c.beginPath(); c.roundRect(x - w / 2, y - 8.5, w, 17, 4); c.fillStyle = e.mot ? '#00703c' : '#0b4fa3'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#fff'; c.fillText(e.no, x, y + 4.5); }
  for (const q of Object.values(CITY).sort((m, n) => (n.id === S.hq) - (m.id === S.hq) || n.pop - m.pop)) {
    const x = (q.x - view.x) * view.k + W / 2, y = (q.y - view.y) * view.k + H / 2; if (x < -40 || y < -20 || x > W + 40 || y > H + 20) continue;
    if (view.k < .62 && q.pop < 3 && q.id !== S.hq && !S.depots.includes(q.id)) continue; const big = q.pop >= 6, r = big ? 4.6 : q.pop >= 3 ? 3.6 : 2.7, own = q.id === S.hq || S.depots.includes(q.id);
    if (night > 0) { const gl = c.createRadialGradient(x, y, 0, x, y, 9 + q.pop * 2.4); gl.addColorStop(0, `rgba(255,214,120,${night * .8})`); gl.addColorStop(1, 'rgba(255,190,80,0)'); c.fillStyle = gl; c.fillRect(x - 40, y - 40, 80, 80); }
    if (own) { c.fillStyle = q.id === S.hq ? '#c8201f' : '#0b4fa3'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 8, y + 6); c.lineTo(x - 8, y - 3); c.lineTo(x, y - 9); c.lineTo(x + 8, y - 3); c.lineTo(x + 8, y + 6); c.closePath(); c.stroke(); c.fill(); c.fillStyle = '#fff'; c.fillRect(x - 3, y, 6, 6); }
    else { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = yd(q.id) ? '#ffd100' : '#fff'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#23303e'; c.stroke(); }
    if (own || q.pop * view.k > (yd(q.id) ? 2.6 : 5.2) || (yd(q.id) && view.k < .4 && q.pop > 5)) { const fs = big ? 14 : 12.5; c.font = `${big || own ? 900 : 700} ${fs}px Overpass, Arial`; const w = c.measureText(q.n).width / 2 + 3, ty = y + (own ? 21 : 17); if (!used.some(u => Math.abs(u[0] - x) < u[2] + w && Math.abs(u[1] - ty) < 14)) { used.push([x, ty, w]); c.lineWidth = 3.4; c.lineJoin = 'round'; c.strokeStyle = night > .5 ? 'rgba(12,22,50,.85)' : 'rgba(255,255,255,.88)'; c.strokeText(q.n, x, ty); c.fillStyle = night > .5 ? '#fff' : '#17263a'; c.fillText(q.n, x, ty); } }
    // İlçeler
  if (view.k > 1.75) { c.font = '700 11.5px Overpass, Arial'; const ns = view.k > 2.35; for (const q of KUCUK) { const x = (q.x - view.x) * view.k + W / 2, y = (q.y - view.y) * view.k + H / 2; if (x < -20 || y < -10 || x > W + 20 || y > H + 10) continue; const v = S.ilc[q.id]; c.beginPath(); c.arc(x, y, 2.3, 0, 7); c.fillStyle = v ? '#c8201f' : '#fff'; c.fill(); c.lineWidth = 1.3; c.strokeStyle = '#4b5866'; c.stroke(); if (!ns) continue; const w = c.measureText(q.n).width / 2 + 2, ty = y - 6; if (used.some(u => Math.abs(u[0] - x) < u[2] + w && Math.abs(u[1] - ty) < 12)) continue; used.push([x, ty, w]); c.lineWidth = 3; c.strokeStyle = night > .5 ? 'rgba(12,22,50,.8)' : 'rgba(255,255,255,.85)'; c.strokeText(q.n, x, ty); c.fillStyle = night > .5 ? '#dfe8f5' : '#3a4858'; c.fillText(q.n, x, ty); } }
}
}
const trace = (c, r, X, Y) => { let f = 1; for (const l of r.legs) { const e = EDGES[l.e], P = e.a === l.from ? e.pts : [...e.pts].reverse(); for (const q of P) { f ? c.moveTo(X(q[0]), Y(q[1])) : c.lineTo(X(q[0]), Y(q[1])); f = 0; } } };
/* Yük ekranındaki küçük güzergâh haritası */
export function mini(cv, rs, si) {
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2.5), c = cv.getContext('2d'); cv.width = w * d; cv.height = h * d; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const r of rs) for (const l of r.legs) for (const q of EDGES[l.e].pts) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } const k = Math.min((w - 70) / Math.max(20, x1 - x0), (h - 56) / Math.max(20, y1 - y0)), ox = w / 2 - (x0 + x1) / 2 * k, oy = h / 2 - (y0 + y1) / 2 * k + 5, X = x => x * k + ox, Y = y => y * k + oy;
  c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#6fb7d6'; c.fillRect(0, 0, w, h); c.setTransform(d * k, 0, 0, d * k, ox * d, oy * d); c.fillStyle = '#dcd9cc'; c.fill(nb); c.strokeStyle = '#b9b5a4'; c.lineWidth = .7 / k; c.stroke(nb); for (const i in P) { c.fillStyle = LAND[CITY[i].reg]; c.fill(P[i]); } c.strokeStyle = 'rgba(120,105,60,.25)'; c.stroke(new Path2D(TR)); c.fillStyle = '#6fb7d6'; c.fill(lk); c.strokeStyle = 'rgba(140,125,85,.5)'; c.lineWidth = 1.1 / k; c.stroke(pD); c.stroke(pT); c.stroke(pM); c.setTransform(d, 0, 0, d, 0, 0); c.lineJoin = c.lineCap = 'round';
  rs.map((r, i) => i).sort((a, b) => (a === si) - (b === si)).forEach(i => { const r = rs[i], on = i === si; c.beginPath(); trace(c, r, X, Y); c.strokeStyle = '#fff'; c.lineWidth = on ? 8 : 5; c.stroke(); if (!on) { c.strokeStyle = '#7b8896'; c.lineWidth = 3; c.stroke(); return; } for (const l of r.legs) { const e = EDGES[l.e]; c.beginPath(); trace(c, { legs: [l] }, X, Y); c.setLineDash(e.fer ? [7, 6] : []); c.strokeStyle = { oto: '#00803f', bol: '#d2492f', tek: '#e09a00', gemi: '#0b4fa3' }[e.k]; c.lineWidth = 5; c.stroke(); } c.setLineDash([]); });
  const r = rs[si], pt = [r.a, ...r.legs.map(l => l.to)], us = []; pt.map((q, i) => [q, i === 0 || i === pt.length - 1]).sort((a, b) => b[1] - a[1]).forEach(([q, end]) => { const p = CITY[q], x = X(p.x), y = Y(p.y); c.beginPath(); c.arc(x, y, end ? 6 : 3.4, 0, 7); c.fillStyle = end ? '#c8201f' : '#fff'; c.fill(); c.lineWidth = 2; c.strokeStyle = end ? '#fff' : '#23303e'; c.stroke(); c.font = `${end ? 900 : 700} ${end ? 15 : 12.5}px Overpass, Arial`; c.textAlign = 'center'; const tw = c.measureText(p.n).width / 2, tx = Math.max(tw + 4, Math.min(w - tw - 4, x)), ty = y - 11; if (us.some(u => Math.abs(u[0] - tx) < u[2] + tw + 3 && Math.abs(u[1] - ty) < 14)) return; us.push([tx, ty, tw]); c.lineWidth = 3.6; c.strokeStyle = 'rgba(255,255,255,.92)'; c.strokeText(p.n, tx, ty); c.fillStyle = '#17263a'; c.fillText(p.n, tx, ty); });
}
let ln = -1;
function truckIcon(c, t, x, y, an, s, sel) {
  c.save(); c.translate(x, y); if (sel) { c.beginPath(); c.arc(0, 0, 19, 0, 7); c.fillStyle = 'rgba(255,209,0,.45)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#ffd100'; c.stroke(); } c.rotate(an); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.roundRect(-15, -4, 30, 11, 2); c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#fff';
  c.beginPath(); c.roundRect(-16, -5, 21, 10, 1.6); c.fillStyle = { tente: t.color, frigo: '#fbfcfc', konteyner: '#a2402a', tanker: '#cfd6db', damper: t.color, lowbed: '#f2b705' }[t.tr]; c.stroke(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-15, -4, 19, 2.4); c.beginPath(); c.roundRect(6, -5, 9, 10, 2.4); c.fillStyle = t.color; c.stroke(); c.fill(); c.fillStyle = '#12212e'; c.fillRect(10.6, -4, 2.4, 8); c.restore();
}
export function draw(tm, sel) {
  const S = G.S; if (!S || !W) return;
  if (fly) { const f = .14; view.x += (fly.x - view.x) * f; view.y += (fly.y - view.y) * f; view.k += (fly.k - view.k) * f; dirty = true; if (Math.abs(fly.x - view.x) + Math.abs(fly.y - view.y) < .4 && Math.abs(fly.k - view.k) < .01) fly = null; }
  const h = G.hour(), n = Math.round(Math.max(0, Math.min(1, h < 12 ? (6.8 - h) / 1.6 : (h - 18.6) / 1.8)) * 20) / 20; if (n !== ln) { ln = n; dirty = true; } if (dirty) { base(n); dirty = false; }
  const c = B; c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); const X = x => (x - view.x) * view.k + W / 2, Y = y => (y - view.y) * view.k + H / 2;
  // Hava
  const wc = { AV: [-560, -300], YD: [1180, 70], KA: [570, 130], MA: [190, 140], EG: [150, 260], AK: [420, 350], IC: [430, 220], DO: [810, 190], GD: [740, 315] };
  for (const r in S.wx) { const w = S.wx[r]; if (w === 'açık') continue; for (let i = 0; i < 3; i++) { const x = X(wc[r][0] + (i - 1) * 62 + Math.sin(tm * .12 + i * 2) * 16), y = Y(wc[r][1] + (i % 2) * 24 - 12), q = Math.max(.55, Math.min(1.5, view.k * .7)); if (x < -80 || x > W + 80 || y < -80 || y > H + 80) continue; c.fillStyle = w === 'sis' ? 'rgba(240,243,246,.5)' : w === 'kar' ? 'rgba(248,251,255,.82)' : 'rgba(150,165,182,.75)'; c.beginPath(); for (const [a, b, s] of [[-18, 3, 11], [-5, -5, 15], [12, -1, 13], [24, 5, 8]]) { c.moveTo(x + a * q + s * q, y + b * q); c.arc(x + a * q, y + b * q, s * q, 0, 7); } c.fill(); if (w !== 'sis') for (let j = 0; j < 6; j++) { const p = (tm * (w === 'kar' ? .5 : 1.6) + j * .37) % 1, dx = x + (-20 + j * 8) * q, dy = y + (13 + p * 20) * q; if (w === 'kar') { c.fillStyle = '#fff'; c.beginPath(); c.arc(dx + Math.sin(tm * 2 + j) * 2, dy, 1.7, 0, 7); c.fill(); } else { c.strokeStyle = 'rgba(40,95,150,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(dx, dy); c.lineTo(dx - 2, dy + 6); c.stroke(); } } } }
  // Seçili aracın rotası
  const T = S.trucks.find(t => t.id === sel); if (T?.job && T.rt) { c.lineCap = 'round'; const rs = [T.rt]; if (T.ph === 'boş git') rs.push(G.route(T.job.from, T.job.to, T.job.mode)); rs.forEach((r, i) => { c.setLineDash([9, 8]); c.lineDashOffset = -tm * 22; c.beginPath(); trace(c, r, X, Y); c.strokeStyle = i || T.ph !== 'boş git' ? '#c8201f' : '#5a6b7c'; c.lineWidth = 4; c.stroke(); }); c.setLineDash([]); const d = CITY[T.job.to], x = X(d.x), y = Y(d.y); c.fillStyle = '#c8201f'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 13, y - 17, x - 9, y - 25); c.arc(x, y - 25, 10, Math.PI, 0); c.quadraticCurveTo(x + 13, y - 17, x, y); c.stroke(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - 25, 4, 0, 7); c.fill(); }
  const stack = {}; const s = Math.max(.8, Math.min(1.35, view.k * .75));
  for (const t of S.trucks) { const p = pos(t); let x = X(p.x), y = Y(p.y); if (p.still) { const n = stack[t.city] = (stack[t.city] || 0) + 1; y -= 6 + n * 12; } if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue; truckIcon(c, t, x, y, p.an, s, t.id === sel);
    const bad = t.till > S.t && (t.ph === 'yolda' || t.ph === 'boş git'), zz = t.rest > S.t, idle = !t.job && !t.till; if (bad || zz || idle) { const bx = x + 13, by = y - 15 - Math.abs(Math.sin(tm * 3)) * (idle ? 3 : 0); c.beginPath(); c.arc(bx, by, 9, 0, 7); c.fillStyle = bad ? '#c8201f' : zz ? '#0b4fa3' : '#ffd100'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.fill(); c.fillStyle = idle ? '#17263a' : '#fff'; c.font = '900 13px Overpass, Arial'; c.textAlign = 'center'; c.fillText(bad ? '!' : zz ? 'z' : '?', bx, by + 5); } }
}
export const redraw = () => { dirty = true; };
