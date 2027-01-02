// Tır mezadı: haftalık açık artırma, hasarlı tır toplama
import { MODEL, TRAILER } from './data.js';
import { S, bus, pay, note, level, newTruck, fillOffers } from './sim.js';
import * as MS from './meslek.js';
import { PATRON } from './sirket2.js';

const R = Math.random, rf = (a, b) => a + R() * (b - a), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)], bin = n => Math.round(n / 1000) * 1000;
/* Hasar kalemleri: ad, çekici fiyatına oranı, tamir saati, ustanın sözü */
export const HASAR = {
  motor: ['Motor', .085, 30, 'Silindir kapağı çatlamış. Yenilenince yağ gibi çalışır.'], sanz: ['Şanzıman', .05, 18, 'Üçüncü vites ses yapıyor, dişliler değişecek.'], kap: ['Kaporta', .045, 16, 'Sağ ön darbe almış. Düzelt, boya, tanınmaz.'],
  kab: ['Kabin içi', .022, 10, 'Koltuk yırtık, göğüs sökük. Döşemeci bir günde toplar.'], ele: ['Elektrik', .018, 8, 'Tesisat yanmış. Beyin sağlam, şükret.'], sas: ['Şasi', .06, 24, 'Şasi hafif eğik. Tezgâha girip çekilecek.'], las: ['Lastikler', 0, 4, 'Altı lastik de bitmiş, takım değişecek.'],
};
export const tamirF = (m, k, s) => bin((k === 'las' ? 148e3 : Math.min(MODEL[m].p, 9e6) * HASAR[k][1]) * s * (1 - (S.up?.tamir || 0) * .15));
export const tamirTop = (m, hs) => Object.entries(hs).reduce((a, [k, s]) => a + tamirF(m, k, s), 0);
export const saglam = (m, tr) => bin(MODEL[m].p * (.45 + 86 / 330) + MS.trp(tr, 1) * .85);
const adil = l => Math.max(90e3, saglam(l.m, l.tr) - tamirTop(l.m, l.hs));
/* Mezat pazartesi kurulur, hafta boyunca lotlar sırayla açılır */
export function mezatKur() {
  const K = Object.keys(MODEL).filter(k => !['dev', 'elek'].includes(MODEL[k].s) && MODEL[k].lv <= level() + 2), L = []; let g = 0;
  while (L.length < 4 && g++ < 60) { const m = pick(K); if (L.some(l => l.m === m)) continue; const tr = pick(Object.keys(TRAILER).filter(k => TRAILER[k].lv <= level() + 1)), hs = {}, H = Object.keys(HASAR); for (let i = 0, n = ri(2, 4); i < n; i++) hs[pick(H)] = +rf(.7, 1.35).toFixed(2); const giz = Object.keys(hs).length > 2 && R() < .55 ? pick(Object.keys(hs)) : ''; L.push({ id: S.uid++, m, tr, hs, giz, km: ri(420, 1350) * 1000, color: pick(['#c8201f', '#0b56a8', '#f1efe8', '#8b9299', '#22262b', '#2f5d3a', '#e2641b']), plk: `${pick(['06', '34', '35', '16', '42', '01', '27'])} MZT ${ri(100, 999)}`, st: 0 }); }
  S.mez = { hf: Math.floor((S.t + 7) / 168), L };
}
export const mezatAcik = () => S.mez?.L.filter(l => !l.st).length || 0;
export const EKSP = 7500; export function mezatEks(l) { if (l.ek || S.cash < EKSP) return false; pay(-EKSP, 'diger'); l.ek = 1; return true; }
/* Canlı artırma. Herkesin gizli bir üst sınırı var; fiyat yükseldikçe el kaldıran azalır */
export function artirma(l) {
  const f = adil(l), T = S.rivals.slice(0, 3).map((r, i) => ({ i, r, p: PATRON[i], ust: bin(f * rf(.6, .93) * (r.own ? 0 : 1) * (r.g > 40 ? .92 : 1)), var: !r.own })), a = { l, f, T, fiyat: bin(f * rf(.5, .6)), kim: -1, say: 0, bek: 0, son: '', bitti: 0 };
  a.adim = n => Math.max(5000, bin(a.fiyat * [.03, .06, .12][n]));
  a.ver = n => { if (a.bitti || a.kim === 9) return false; const y = a.fiyat + a.adim(n); if (S.cash < y) return false; a.fiyat = y; a.kim = 9; a.say = 0; a.bek = rf(1.1, 2.4); a.son = ''; return true; };
  /* Her tikte: rakip karşılık verir ya da tellal sayar */
  a.tik = dt => {
    if (a.bitti) return ''; a.bek -= dt; if (a.bek > 0) return ''; const L = a.T.filter(q => q.var && q.i !== a.kim);
    for (const q of a.T) if (q.var && q.i !== a.kim && q.ust < a.fiyat + a.adim(0)) { q.var = false; a.bek = .9; a.son = 'cik'; a.cik = q; return 'cik'; }
    const K = L.filter(q => q.ust >= a.fiyat + a.adim(0)); if (K.length && R() < (a.say === 2 ? .3 : .78)) { const q = pick(K), n = q.i === 2 && q.ust > a.fiyat + a.adim(1) * 1.5 && R() < .6 ? 1 : 0; a.fiyat += a.adim(n); a.kim = q.i; a.say = 0; a.bek = rf(1.3, 2.7); a.son = 'ver'; return 'ver'; }
    a.say++; a.bek = 1.35; if (a.say > 3 || (a.kim < 0 && a.say > 3)) { a.bitti = 1; return 'sat'; } a.son = 'say'; return 'say';
  };
  return a;
}
export function mezatBit(a) {
  const { l } = a; l.st = a.kim === 9 ? 1 : 2; l.sf = a.fiyat; l.kim = a.kim; if (a.kim !== 9) { if (a.kim >= 0) S.rivals[a.kim].p += .4; bus.change(); return null; }
  pay(-a.fiyat, 'diger'); const t = newTruck(l.m, l.tr, l.color, S.hq); Object.assign(t, { d2: 1, km: l.km, cond: 34, las: l.hs.las ? 8 : ri(38, 66), mua: S.t + 24 * ri(40, 200), dirt: 1, plate: l.plk, hs: { ...l.hs }, mf0: a.fiyat }); S.trucks.push(t); S.st.mez++; note(`Mezattan ${MODEL[l.m].n} aldın`); bus.change(); return t;
}
export function hasarYap(t, k) {
  const m = tamirF(t.m, k, t.hs[k]); if (S.cash < m || t.till) return 0; pay(-m, 'tamir'); t.mt = (t.mt || 0) + m; MS.karne(t).t += m; delete t.hs[k]; t.till = S.t + HASAR[k][2]; t.ph = 'sanayi'; if (k === 'las') t.las = 92; t.cond = Math.min(86, t.cond + 12); if (k === 'kap') t.dirt = .1;
  if (!Object.keys(t.hs).length) { delete t.hs; t.cond = 86; t.dirt = 0; S.st.top++; if (!t.drv) { const f = S.drivers.find(d => !d.quit && !d.iz && !S.trucks.some(q => q.drv === d.id)); if (f) t.drv = f.id; } fillOffers(); note(`${t.plate} toplandı, yola hazır`); } bus.change(); return m;
}
export const mezatGun = () => 7 - Math.floor(((S.t + 7) / 24) % 7);
