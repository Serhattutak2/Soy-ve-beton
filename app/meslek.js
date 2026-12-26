// Başkasının yanında şoförlük, sabit giderler, KDV ve araç karnesi
import { MODEL, TRAILER } from './data.js';
import { S, bus, pay, note, tl, route, newTruck, fillOffers, makeOffer, ZORK } from './sim.js';
import { ucretK, ISTER } from './kaptan.js';

const R = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), yuz = n => Math.round(n / 100) * 100; 

/* ---- İşverenler ---- */
export const IS = [
  { r: 0, m: 'volvaeski', tr: 'tente', y: 1500, km: 3, n: 0, s: 0, d: 'Tır eski ama sağlam. Temel Bey yeni şoföre kapı açar, laf da söyler.', p: { n: 'Temel Karadayı', yuz: { face: 311, age: 63 } } },
  { r: 2, m: 'fmaks', tr: 'tente', y: 1700, km: 3.6, n: 5, s: 55, d: 'Yeni araçlar, hızlı seferler. Geç kalanı aramaz, gruba yazar.', p: { n: 'Efe Kaan Tunalı', yuz: { face: 1477, age: 31 } } },
  { r: 3, m: 'renolt', tr: 'frigo', y: 1850, km: 3.9, n: 9, s: 62, d: 'Narenciye ve balık taşır. Soğuk zincirde bir saat bile önemlidir.', p: { n: 'Hatice Sayar', yuz: { face: 640, age: 52, f: true } } },
  { r: 1, m: 'aktros', tr: 'konteyner', y: 2100, km: 4.4, n: 14, s: 74, d: 'Liman işi, düzenli hat, tertemiz tır. Sicili zayıf olanı görüşmeye almaz.', p: { n: 'Neslihan Boğaz', yuz: { face: 902, age: 46, f: true } } },
  { r: 4, m: 'skanya770', tr: 'lowbed', y: 2900, km: 6, n: 22, s: 86, d: 'Trafo, türbin, iş makinesi. En ağır yük, en yüksek yevmiye.', p: { n: 'Halit Hisar', yuz: { face: 2210, age: 58 } } },
];
export const EV = 4500, RIFAT = 100e3, isveren = () => S.is && IS[S.is.f], isFirma = i => S.rivals[IS[i].r], emanet = () => S.trucks.find(t => t.em);
export const isBelge = i => { const k = ISTER[IS[i].tr]; return k && !S.blg[k] ? k : ''; };
export const isAcik = i => { const q = IS[i], w = S.is; return (w.n >= q.n && w.s >= q.s && !isBelge(i)) || i === 0; };
function anahtar(f, city) { const q = IS[f], t = newTruck(q.m, q.tr, isFirma(f).c, city); Object.assign(t, { em: 1, ad: isFirma(f).n, cond: 88, las: 85, drv: S.drivers.find(d => d.me).id, bar: f === 4, dirt: .1 }); return t; }
export function basla() { S.is = { f: 0, n: 0, s: 50, ok: 0, gec: 0, top: 0, t0: S.t, gid: 0, F: { 0: 0 } }; S.trucks = [anahtar(0, S.hq)]; S.drivers.find(d => d.me).sk = 48; }
export function gecis(i) { const t = emanet(); if (!S.is || i === S.is.f || !isAcik(i) || t?.job) return false; const c = t.city; S.trucks = S.trucks.filter(x => !x.em); S.is.f = i; S.is.F[i] ??= 0; S.trucks.push(anahtar(i, c)); S.offers = []; fillOffers(); note(`${isFirma(i).n} firmasında işe başladın`); bus.change(); return true; }
/* Ücret: gün başına yevmiye, km başına prim */
export function ucret(o, t, h) { const q = isveren(), r = route(o.from, o.to).len + (t ? route(t.city, o.from).len * .5 : 0); return yuz((Math.max(.5, h / 24) * q.y + r * q.km) * ucretK()); }
export function emirler(t) { const L = () => S.offers.filter(o => o.t === t.tr && !o.x && !o.fz && route(t.city, o.from).len <= 260); for (let i = L().length; i < 4; i++) { const o = makeOffer(t.city, t.tr); if (o.x) { i--; if (R() < .02) break; continue; } delete o.fz; S.offers.push(o); } return L().sort((a, b) => (a.id * 7919) % 1009 - (b.id * 7919) % 1009).slice(0, 5); }
/* Teslimat: ücret, sicil, işverenin tuttuğu tır */
export function teslimIs(t, j, gec) {
  const w = S.is, q = isveren(), h = S.t - (j.t1 ?? S.t), bas = yuz((Math.max(.5, h / 24) * q.y + (j.km + (j.bk || 0) * .5) * q.km) * ucretK()), pr = gec > 0 || j.dmg > 5 ? 0 : yuz(bas * .12), ks = yuz(bas * clamp(gec * .012 + j.dmg / 120, 0, .5)), top = bas + pr - ks, s0 = w.s;
  pay(top, 'nav'); w.n++; w.top += top; w.F[w.f] = (w.F[w.f] || 0) + 1; if (gec > 0) w.gec++; else w.ok++;
  w.s = clamp(w.s + (gec > 0 ? -3 - gec * .25 : 3.2 - w.s / 45) - j.dmg * .25 + (j.elle ? 1.5 : 0), 0, 100); if (t.cond < 55) t.cond = 88; if (t.las < 25) t.las = 88; t.mua = Math.max(t.mua, S.t + 24 * 60);
  const yeni = IS.findIndex((x, i) => i && !w.g?.[i] && isAcik(i)); if (yeni > 0) { (w.g ??= {})[yeni] = 1; bus.isTeklif({ i: yeni }); }
  if (w.s < 18) { const e = isFirma(w.f).n; w.kov = 1; bus.kovul({ e, f: w.f }); w.f = 0; w.s = 40; const c = t.city; t.em = 2; S.trucks = [anahtar(0, c)]; S.offers = []; }
  return { bas, pr, ks, top, ds: Math.round(w.s - s0) };
}
/* Kendi tırını alınca */
export function ayril() { const w = S.is; if (!w) return; S.trucks = S.trucks.filter(t => !t.em); S.isG = { n: w.n, top: w.top, f: w.f, gun: Math.round((S.t - w.t0) / 24), s: Math.round(w.s) }; for (const i in w.F) { const r = isFirma(i); r.g = clamp((r.g || 0) + Math.min(24, w.F[i] * 2) + (w.s > 70 ? 6 : 0), -100, 100); } S.xp += Math.min(140, w.n * 5); S.rep = clamp(46 + w.s * .16, 0, 100); S.d0 = S.st.del; S.is = null; S.offers = []; S.nextTel = S.t + 40; S.nextTen = Math.max(S.nextTen, S.t + 24 * 6); if (!S.senet.left) S.senetY = 1; note(`${isFirma(w.f).n} anahtarını teslim ettin. Artık kendi tırın var.`); }
export function rifatAl(renk) { const t = emanet(); if (!S.is || S.cash < RIFAT || t?.job) return null; pay(-RIFAT, 'diger'); S.senet = { left: 20, amt: ZORK().s, b: S.t + 24 * 13 }; const c = t.city; ayril(); S.senetY = 0; const k = newTruck('m1924', 'tente', renk, c); Object.assign(k, { d2: 1, las: 92, cond: 86, dep: 700 }); k.drv = S.drivers.find(d => d.me).id; S.trucks.push(k); fillOffers(); bus.change(); return k; }

/* ---- Sabit giderler, haftalık ---- */
export const MTV = 7500, trp = (tr, d2) => Math.round(TRAILER[tr].p * (d2 ? .42 : 1) / 1000) * 1000;
export const kaskoPrim = () => yuz(S.trucks.reduce((a, t) => a + (t.em ? 0 : (MODEL[t.m].p + trp(t.tr, t.d2)) * .00045), 0));
export function sabit() { const n = S.trucks.filter(t => !t.em).length, w = S.drivers.reduce((a, d) => a + d.w, 0) + (S.mgr ? 28000 : 0), L = [['Zorunlu trafik sigortası', n * 800], ['Şoförlerin SGK primi', yuz(w * .25)], ['Yetki belgesi, takograf', n * 220], ['Mali müşavir ve oda aidatı', n ? 1400 : 0], ['Depo kirası', S.depots.length * 14000], ['Kasko', S.kasko ? kaskoPrim() : 0]]; return L.filter(q => q[1]); }
export function haftaGider() { if (S.is) { pay(-EV, 'diger'); return; } const t = sabit().reduce((a, q) => a + q[1], 0); if (t) pay(-t, 'sabit'); S.kz -= S.trucks.reduce((a, t) => a + MODEL[t.m].p * .0012, 0); }

/* ---- KDV: faturada tahsil edilir, alışta ödenen düşülür, kalanı ayın 28'inde yatırılır ---- */
export const KDV = .2; const KD = { yakit: 1, hgs: 1, tamir: 1 };
export const kdvGider = (n, k) => { if (KD[k] && n < 0 && S.kdv) S.kdv.i += -n / 6; }, kdvAl = n => { S.kdv.i += n / 6; };
export function kdvSat(got) { const k = Math.round(got * KDV); S.kdv.h += k; return k; }
export const kdvBorc = () => Math.round(S.kdv.h - S.kdv.i - S.kdv.d);
export function kdvAy() { const v = kdvBorc(); S.kdv.son = v; if (v > 0) { pay(-v, 'kdv'); S.kdv.d = 0; note(`KDV ödendi: ${tl(v)}`); bus.toast(`Aylık KDV: ${tl(-v)}`, 'warn'); } else { S.kdv.d = -v; note(`KDV çıkmadı, ${tl(-v)} sonraki aya devretti`); } S.kdv.h = S.kdv.i = 0; }

/* ---- Araç karnesi ---- */
export const karne = t => t.kr ??= { n: 0, km: 0, bos: 0, g: 0, y: 0, h: 0, s: 0, t: 0, m: 0 };
export const karneTop = t => { const k = karne(t), g = k.y + k.h + k.s + k.t + k.m; return { ...k, gid: g, net: k.g - g, kmM: k.km > 50 ? g / k.km : 0, kmG: k.km > 50 ? k.g / k.km : 0 }; };
