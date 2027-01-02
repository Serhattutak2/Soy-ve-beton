// Yolda kalanlar: bozuk araçların 3B hâli, yol yardım nöbeti ve elle yapılan küçük işler
import * as T from './three.module.min.js';
import { S, mat, mesh, box, cyl, rbox, bake } from './truck.js';
import { kur } from './ozel2.js';
import { yazili, direk } from './ozel.js';
import { parkTir, parkAraba } from './trafik.js';
import { insan } from './insan.js';
import { duman } from './canli.js';
import { cizgiOyun } from './oyun.js';
import { AU, hap } from './ortak.js';

const M = {}, ma = (k, c, r = .9) => M[k] ??= mat(c, { roughness: r }), K = {}, kal = (k, f) => (K[k] ??= bake(f(), false, 1)).clone(), PI = Math.PI;
const ucgen = (g, x, z) => { const m = ma('uc', '#d8231d', .4); for (let i = 0; i < 3; i++) { const a = i * 2.094 + PI / 2, b = a + 2.094, x0 = Math.cos(a) * .34, y0 = Math.sin(a) * .34, x1 = Math.cos(b) * .34, y1 = Math.sin(b) * .34, o = box(Math.hypot(x1 - x0, y1 - y0), .08, .03, m, x + (x0 + x1) / 2, .27 + (y0 + y1) / 2, z, false); o.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(o); } };
const koli = (g, x, y, z, a, k) => { const q = rbox(.8 + k % 3 * .16, .62 + k % 2 * .14, .7, .03, ma('kl' + k % 3, ['#b98a52', '#a87a44', '#c99c64'][k % 3]), 0, 0, 0), b = box(.84 + k % 3 * .16, .1, .72, ma('bnt', '#d8c49a'), 0, .02, 0, false), h = new T.Group(); h.add(q, b); h.position.set(x, y, z); h.rotation.set(k % 4 === 0 ? .4 : 0, a, k % 5 === 0 ? .5 : 0); g.add(h); };
export const AD = { lastik: 'Lastiği patlamış', yuk: 'Yükü dökülmüş', aku: 'Aküsü bitmiş', hararet: 'Motoru kaynamış' }, SOZ = { lastik: '“Stepne var ama tek başıma bijon sökülmüyor.”', yuk: '“Kapak açılmış, koliler yola saçıldı.”', aku: '“Çocuklar üşüdü, marş basmıyor.”', hararet: '“Rampada kaynattı. Kapağı açmaya korktum.”' };
/* Yol kenarında duran arızalı araç. Döner: { eng, yan } */
export function arizaG(tip, no = 3) {
  const e = new T.Group(), g = new T.Group(); if (tip === 'aku') { const a = parkAraba(no); a.position.z = -1; e.add(a); e.add(box(1.5, .05, 1.1, S.d_dark, 0, 1.42, -3.0)); e.children.at(-1).rotation.x = -.95; for (const [x, z, k] of [[1.7, -2.6, 4], [2.2, .6, 7], [2.5, 1.5, 11]]) { const q = new T.Group(); insan(q, 0, 0, 0, 0, k); if (k === 11) q.scale.setScalar(.68); q.position.set(x, 0, z); q.rotation.y = PI * .9; g.add(q); } }
  else { const a = parkTir(no); a.position.z = -6; if (tip === 'lastik') { a.rotation.z = -.018; a.position.y = -.05; } e.add(a); const q = new T.Group(); insan(q, 0, 0, 0, 0, 2 + no); q.position.set(2.1, 0, 4.4); q.rotation.y = PI; g.add(q); g.userData.el = q; if (tip === 'lastik') { const t = cyl(.5, .3, ma('lst', '#17181a'), 1.75, .16, 2.0, '', 24), j = cyl(.24, .32, S.alu, 1.75, .165, 2.0, '', 18); e.add(t, j); const k = new T.Group(); for (let i = 0; i < 6; i++) { const b = box(.34, .02, .16, ma('lst', '#17181a'), -.4 + (i * 37 % 12) / 5, .03, 6 + i * 2.4, false); b.rotation.y = i; k.add(b); } g.add(k); } if (tip === 'yuk') g.add(kal('ykd', () => { const q = new T.Group(); for (let i = 0; i < 15; i++) koli(q, -2.0 + (i * 53 % 40) / 10, .36 + (i % 6 === 5 ? .62 : 0), 3.6 + (i * 31 % 70) / 10, i * 1.3, i); return q; })); }
  g.add(kal('uck', () => { const q = new T.Group(); ucgen(q, .2, 21); return q; })); return { e, g };
}
/* ---- Yol yardım nöbeti: her durakta ayrı iş ---- */
export function nobetKur(st, sahne, W) {
  const O = kur(sahne, st), X = W.two ? 1.95 : 5.6; O.ser = 1; O.vmin = 0; O.say = 0; O.top = st.is.length; let n = 0;
  for (const [tip, d] of st.is) { const { e, g } = arizaG(tip, 2 + n * 3), c = { k: 'is', tek: 1, on: 0, l: 1, v: 0, vg: 0, a: tip === 'aku' ? -3.6 : -14.5, b: tip === 'aku' ? 2 : 2.6, tx: X + .7, bek: 0, yv: 0, vx: 0, sg: 0, sy: 0, fr: 0, done: 0, nm: 1, free: 0, g: e }; e.userData.key = ''; e.userData.len = [c.a, c.b]; e.position.set(X + .7, 0, -d * 1.25); g.position.x = X + .7; direk(g, 2.2, 82, yazili('yyd', 'YOL|YARDIM', '#1656a8', '#ffffff'), 1.7, .8, 1.9); O.ek({ g, k: 'is', tip, c, no: n++ }, d * 1.25); if (tip === 'hararet') { const dm = duman(g, 0, 1.6, -13.4, 12); O.dm = [...(O.dm || []), dm]; } O.bekler ??= []; O.bekler.push(c); }
  /* Yardım bitince araç kendi yoluna gider */
  O.tamam = iyi => { const o = O.sira; if (!o) return; O.sira = null; o.gc = 1; if (iyi) { O.say++; o.git = .01; } };
  O.adim = (dt, ds, D, F) => {
    O.ilerle(dt, ds); O.tut = O.sira ? 1 : 0; for (const o of O.L) { const m = F - o.z, c = o.c; if (!o.git) { c.g.position.z = o.z; if (o.z > -400 && !o.ek2) { o.ek2 = 1; sahne.add(c.g); W.cars().push(c); } } else { o.git += dt; c.v = Math.min(82, o.git * 18); c.tek = 0; c.k = 'tir'; } const el = o.g.userData.el; if (el) { el.rotation.z = Math.sin(O.t * 3.4) * .06; if (o.git) el.visible = false; } if (o.git) o.g.visible = o.g.visible && o.git < 1.2;
      if (!o.gord && m < 215) { o.gord = 1; D.cb?.('oz', { k: 'yar', tip: o.tip }); } const ic = m > 3 && m < 46 && D.x > X - 1.6; if (!o.gc && ic && D.v < 3) { O.sira = o; o.gc = 1; D.v = 0; D.cb?.('oz', { k: 'yaris', tip: o.tip }); } else if (!o.gc && ic && D.v < 5) O.tut = 1; if (!o.gc && m < -6) { o.gc = 1; D.cb?.('oz', { k: 'yark' }); } }
    if (O.sira) D.v = 0; for (const d of O.dm || []) d?.(O.t, dt);
  };
  return O;
}
/* ---- Elle yapılan işler ---- kok: nereye, bitti(oran) */
const kutu = (kok, h) => { const d = document.createElement('div'); d.className = 'cizo zin'; d.innerHTML = h; kok.append(d); return d; };
/* Basılı tut, çizgiye gelince bırak */
function tut(kok, baslik, alt, dug, renk, bitti) { let v = 0, b = 0, kac = 0, son = performance.now(), bit = 0; const h0 = .58 + Math.random() * .2, d = kutu(kok, `<b>${baslik}</b><small>${alt}</small><div class="cz"><u style="left:${h0 * 100}%;width:17%"></u><em style="animation:none;left:0;width:0;background:${renk}"></em></div><button class="cta">${dug}</button>`), e = d.querySelector('em'), B = d.querySelector('button'); const bas = q => { q.preventDefault(); b = 1; hap(); }, bir = () => { if (!b || bit) return; b = 0; if (v >= h0 && v <= h0 + .17) { bit = 1; AU.beep(900, .12, 'triangle', .05); hap('MEDIUM'); d.remove(); bitti(1 / (1 + kac * .5)); } else { kac++; AU.beep(190, .14, 'sawtooth', .04); } }; B.addEventListener('pointerdown', bas); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) B.addEventListener(k, bir); const don = n => { if (bit || !d.isConnected) return; const dt = Math.min(.05, (n - son) / 1000); son = n; v = Math.max(0, Math.min(1, v + (b ? .5 : -.34) * dt)); e.style.width = v * 100 + '%'; requestAnimationFrame(don); }; requestAnimationFrame(don); return d; }
/* Sırayla dokun */
function sirala(kok, baslik, alt, L, dogru, bitti) { let n = 0, kac = 0; const d = kutu(kok, `<b>${baslik}</b><small>${alt}</small><div class="srd">${L.map((x, i) => `<button data-i="${i}" class="${x.c || ''}">${x.ad}${x.alt ? `<small>${x.alt}</small>` : ''}</button>`).join('')}</div>`); d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { if (b.classList.contains('ok')) return; if (+b.dataset.i === dogru[n]) { n++; b.classList.add('ok'); hap('MEDIUM'); AU.beep(480 + n * 90, .1, 'square', .05); if (n === dogru.length) { setTimeout(() => { d.remove(); bitti(Math.max(.4, 1 - kac * .2)); }, 260); } } else { kac++; AU.beep(180, .15, 'sawtooth', .04); d.classList.add('ters'); setTimeout(() => d.classList.remove('ters'), 220); } }); return d; }
const kar = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
export function isYap(tip, kok, bitti) {
  const P = [], son = (...f) => { const a = f.shift(); a ? a(q => { P.push(q); setTimeout(() => son(...f), 180); }) : bitti(P.reduce((x, y) => x + y, 0) / P.length); };
  if (tip === 'lastik') return son(b => sirala(kok, 'Önce güvenlik', 'Doğru sırayla dokun', [{ ad: 'Krikoyu koy' }, { ad: 'Üçgeni dik' }, { ad: 'Takozu sıkıştır' }], [1, 2, 0], b), b => cizgiOyun({ kok, cls: 'zin', n: 3, baslik: 'Bijonları gevşet', alt: 'Çizgi yeşile gelince dokun', dug: 'Çevir', bitti: b }), b => tut(kok, 'Krikoyu kaldır', 'Basılı tut, yeşilde bırak', 'Kaldır', '#ffc21a', b), b => cizgiOyun({ kok, cls: 'zin', n: 4, baslik: 'Yeni lastiği sık', alt: 'Çapraz git, yeşilde dokun', dug: 'Sık', bitti: b }));
  if (tip === 'yuk') { const A = kar([340, 260, 190, 120, 70, 35]), L = A.map(k => ({ ad: `${k} kg` })), D = A.map((k, i) => [k, i]).sort((a, b) => b[0] - a[0]).map(q => q[1]); return son(b => sirala(kok, 'Kolileri yükle', 'En ağırdan en hafife doğru', L, D, b), b => tut(kok, 'Kayışı ger', 'Basılı tut, yeşilde bırak', 'Ger', '#ffc21a', b)); }
  if (tip === 'aku') { const A = kar([['Dolu akü +', 'kirm', 0], ['Boş akü +', 'kirm', 1], ['Dolu akü −', 'siy', 2], ['Motor gövdesi', 'siy', 3]]); return son(b => sirala(kok, 'Takviye kablosu', 'Önce kırmızı, doludan boşa. Sonra siyah', A.map(a => ({ ad: a[0], c: a[1] })), [0, 1, 2, 3].map(k => A.findIndex(a => a[2] === k)), b), b => cizgiOyun({ kok, cls: 'zin', n: 2, baslik: 'Marşa bas', alt: 'Çizgi yeşile gelince dokun', dug: 'Marş', bitti: b })); }
  const A = kar([['Kontağı kapat', 0], ['Soğumasını bekle', 1], ['Kapağı bezle aç', 2]]); return son(b => sirala(kok, 'Motoru soğut', 'Doğru sırayla dokun', A.map(a => ({ ad: a[0] })), [0, 1, 2].map(k => A.findIndex(a => a[1] === k)), b), b => tut(kok, 'Suyu yavaş doldur', 'Basılı tut, yeşilde bırak', 'Dök', '#4db5ff', b));
}
