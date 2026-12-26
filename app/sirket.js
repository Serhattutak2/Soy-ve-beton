// Yan işler: akaryakıt istasyonları, kendi atölyen, yol yardım, sınır kapısı, tesiste mola
import { CITY, MODEL, NAMES, il } from './data.js';
import { S, bus, pay, note, level, tl, route, slots, newTruck, fillOffers, makeOffer, driverOf } from './sim.js';

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), rf = (a, b) => a + R() * (b - a), pick = a => a[Math.floor(R() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), yuz = n => Math.round(n / 100) * 100;
const kod = () => S.uid = (S.uid || 0) + 1;

export function kurSirket(s) {
  s.ist ??= {}; s.parca ??= {}; s.pro ??= []; s.hur ??= []; s.usta ??= 0; s.kur ??= 0; s.yar ??= []; s.nextYar ??= s.t + 30; s.kurT ??= 0; s.wk.tes ??= 0; s.st.etap ??= 0; s.st.onar ??= 0; s.st.yardim ??= 0; s.st.evrak ??= 0; s.istP ??= 0; return s;
}

/* ---- Akaryakıt istasyonları ---- */
export const IST = [
  [1, 41, 'Gebze', 'O-4', 9.2, 31], [2, 14, 'Bolu Dağı', 'O-4', 8.4, 27], [3, 10, 'Susurluk', 'O-5', 6.8, 22], [4, 3, 'Afyon kavşağı', 'D-300', 5.6, 19], [5, 68, 'Tuz Gölü', 'O-21', 5.2, 17], [6, 1, 'Pozantı', 'O-21', 6.4, 21], [7, 55, 'Samsun sahil', 'D-010', 4.6, 15],
  [8, 16, 'Karacabey', 'O-5', 6.0, 20], [9, 45, 'Salihli', 'D-300', 4.2, 14], [10, 33, 'Tarsus', 'O-51', 5.8, 19], [11, 27, 'Nurdağı', 'O-52', 4.4, 15], [12, 22, 'Kapıkule', 'O-3', 7.4, 25], [13, 25, 'Aşkale', 'D-100', 2.9, 9], [14, 7, 'Çubuk Beli', 'D-650', 4.8, 16],
].map(([id, c, ad, no, p, n]) => ({ id, c, ad, no, p: p * 1e6, n: n * 1000 }));
export const KAT = [['Pompalar', 'Dört pompa, çay makinesi'], ['Market', 'Yolcu durdukça sepet dolar'], ['Lokanta', 'Kuru fasulye için yolunu uzatan olur'], ['Tır oteli', 'Kapalı otopark, duş, yirmi oda']];
export const FIYAT = { ucuz: ['Ucuz', .86, .5], normal: ['Piyasa', 1, 0], pahali: ['Pahalı', 1.12, -.6] };
const CARP = [1, 1.5, 2.15, 2.95];
export const istLv = 4, istKat = i => S.ist[i.id], istBedel = i => { const k = istKat(i); return k ? k.l < 4 ? Math.round(i.p * [.3, .42, .55][k.l - 1] / 1e5) * 1e5 : 0 : i.p; };
/* Günlük kâr: işlek yol, kat ve fiyat siyaseti belirler */
export const istGun = (i, k = istKat(i) || { l: 1, f: 'normal' }) => Math.round(i.p * .0064 * CARP[k.l - 1] * FIYAT[k.f][1] / 100) * 100;
export function istAl(i) { const p = istBedel(i), k = istKat(i); if (!p || S.cash < p || (!k && level() < istLv)) return false; pay(-p, 'diger'); if (k) k.l++; else S.ist[i.id] = { l: 1, f: 'normal', k: 0 }; note(k ? `${i.ad} istasyonuna ${KAT[k.l - 1][0].toLocaleLowerCase('tr')} açıldı` : `${i.ad} istasyonu artık senin`); bus.change(); return true; }
export const istler = () => IST.filter(istKat), istVar = c => { c = il(c); return IST.find(i => i.c === c && S.ist[i.id]); };
/* Kendi istasyonunun bulunduğu ilden geçen tır ucuza doldurur */
export const yakitK = l => S.istP && (istVar(l.from) || istVar(l.to)) ? .84 : 1;
function istGunluk() { let t = 0; S.istP = istler().length; for (const i of istler()) { const k = istKat(i), g = Math.round(istGun(i, k) * rf(.8, 1.2) / 100) * 100; k.k += g; k.d = g; t += g; S.rep = clamp(S.rep + FIYAT[k.f][2] * .12, 0, 100); } if (t) pay(t, 'tes'); }

/* ---- Atölye ----
   a: parça, b: birim fiyat, x/y: motor resmindeki yeri (yüzde), i: usta sorunca verilen üç ipucu */
export const PARCA = {
  turbo: { n: 'Turbo', b: 1500, i: ['Rampada çekmiyor, gaza geç cevap veriyor', 'Gaza basınca ıslık gibi ince bir ses geliyor', 'Egzoz yanında yağ sızıntısı var, basınç düşük'] },
  enj: { n: 'Enjektör', b: 1250, i: ['Rölantide titriyor, bir silindir boşa çalışıyor', 'Sabah ilk çalışmada beyaz duman atıyor', 'Mazot tüketimi arttı, silindir kapağından tıkırtı geliyor'] },
  sog: { n: 'Su pompası', b: 900, i: ['Rampada hararet göstergesi kırmızıya çıkıyor', 'Motorun önünde, yerde su birikintisi var', 'Kayış çevresinden vızıltı geliyor, kalorifer soğuk üflüyor'] },
  sarj: { n: 'Şarj dinamosu', b: 800, i: ['Gece farlar sönükleşiyor', 'Akü ışığı yanıyor, sabah marş basmıyor', 'Gösterge 22 volt, 28 olması gerekir'] },
  filtre: { n: 'Mazot filtresi', b: 450, i: ['Yüksek devirde boğulup tekliyor', 'Pompa çalışıyor ama rampaya mazot az geliyor', 'Şeffaf kabın dibinde su ve tortu var'] },
  debri: { n: 'Debriyaj', b: 1400, i: ['Vites zor geçiyor, kalkışta kaydırıyor', 'Motor devirleniyor ama tır hızlanmıyor', 'Şanzıman tarafından yanık balata kokusu geliyor'] },
  karter: { n: 'Yağ pompası', b: 1000, i: ['Yağ basıncı ışığı yanıp sönüyor', 'Alt taraftan kuru, metal metale bir ses geliyor', 'Çubukta yağ tamam ama göstergede basınç yok'] },
};
const PK = Object.keys(PARCA), SINIF_B = { klasik: 1, ikinci: 1, orta: 2, ust: 3, dev: 4 };
export const birim = (m, pro) => SINIF_B[MODEL[m].s] * (pro ? 2 : 1), sandik = k => Math.round(PARCA[k].b * .75 * (1 - (S.up.tamir || 0) * .08) / 10) * 10, SANDIK = 5, sandikF = k => sandik(k) * SANDIK, stok = k => S.parca[k] || 0;
export function parcaAl(k) { const f = sandikF(k); if (S.cash < f) return false; pay(-f, 'tamir'); S.parca[k] = stok(k) + SANDIK; bus.change(); return true; }
/* Aracın arızaları ilk bakışta belli olur ve onarılana kadar değişmez */
export function arizalar(t) { if (t.cond >= 96) { t.ar = null; return []; } if (!t.ar?.length) t.ar = [...PK].sort(() => R() - .5).slice(0, clamp(Math.ceil((98 - t.cond) / 22), 1, 4)); return t.ar; }
export const isMasrafi = (t, k, pro) => { const b = birim(t.m, pro), e = Math.max(0, b - stok(k)); return { b, e, f: Math.round(e * sandik(k) * 1.35 / 10) * 10 }; };
/* Doğru parçayı değiştir. pn: 0-1 arası işçilik; eksik parça yan sanayiden pahalıya gelir */
export function onar(t, k, pn = 1, pro) { const L = t.ar || []; if (!L.includes(k)) return 0; const m = isMasrafi(t, k, pro); if (S.cash < m.f) return 0; if (m.f) pay(-m.f, 'tamir'); S.parca[k] = Math.max(0, stok(k) - m.b); const p = (99 - t.cond) / L.length * (.72 + .28 * pn); t.cond = Math.min(100, t.cond + p); t.ar = L.filter(x => x !== k); if (!t.ar.length) { t.cond = Math.max(t.cond, 90 + 9 * pn); if (!pro) t.ar = null; } S.st.onar++; bus.change(); return p; }
export const YANLIS = 1200; export function yanlisSok() { pay(-YANLIS, 'tamir'); bus.change(); }
export const USTA_W = 13500, ustaAd = () => S.usta ? `${NAMES[(S.usta * 7) % NAMES.length]} Usta` : '';
export function ustaTut() { S.usta = S.usta ? 0 : ri(1, 90); bus.change(); return S.usta; }
function ustaGun() { if (!S.usta) return; const t = S.trucks.filter(t => !t.job && !t.till && t.cond < 80).sort((a, b) => a.cond - b.cond)[0]; if (!t) return; const L = arizalar(t), k = L.find(k => stok(k) >= birim(t.m)) || L[0]; if (k && onar(t, k, .7)) note(`${ustaAd()} ${t.plate} plakalı aracın ${PARCA[k].n.toLocaleLowerCase('tr')} arızasını giderdi`); }
/* Hurda: ucuza al, topla, sat */
export function hurdaYenile() { const K = Object.keys(MODEL).filter(k => ['ikinci', 'orta', 'ust', 'klasik'].includes(MODEL[k].s) && MODEL[k].lv <= level() + 1), Y = ['Kaza sonrası servis bırakmış', 'İki yıldır sanayide bekliyor', 'Haciz deposundan çıktı', 'Şoförü yolda bırakıp gitmiş', 'Motoru sökük satılıyor']; S.hur = Array.from({ length: 3 }, () => { const m = pick(K), n = ri(3, 5); return { id: kod(), m, c: pick(['#c8201f', '#0b56a8', '#e8e6dd', '#8b9299', '#2f5d3a', '#e2641b']), km: ri(520, 1450) * 1000, y: pick(Y), ar: [...PK].sort(() => R() - .5).slice(0, n), p: Math.round(MODEL[m].p * (.47 - n * .025) * rf(.92, 1.06) / 1000) * 1000 }; }); }
export const proYer = () => S.up.tamir || 0, proDeger = q => Math.round(MODEL[q.m].p * (.5 + (q.isc ?? .7) * .07) / 1000) * 1000;
export function hurdaAl(h) { if (S.cash < h.p || S.pro.length >= proYer()) return false; pay(-h.p, 'diger'); S.hur = S.hur.filter(x => x !== h); S.pro.push({ ...h, cond: 12, n0: h.ar.length, isc: 0, cost: h.p }); bus.change(); return true; }
export function proOnar(q, k, pn) { const c = S.cash, r = onar(q, k, pn, 1); if (r) { q.isc += pn / q.n0; q.cost += c - S.cash; } return r; }
export function proSat(q) { if (q.ar.length) return 0; const f = proDeger(q); pay(f, 'diger'); S.pro = S.pro.filter(x => x !== q); S.st.topla = (S.st.topla || 0) + 1; note(`Toplanan ${MODEL[q.m].n} ${tl(f)} bedelle satıldı`); bus.change(); return f; }
export function proFilo(q) { if (q.ar.length || S.trucks.length >= slots()) return null; const t = newTruck(q.m, 'tente', q.c, S.hq); t.km = q.km; t.cond = Math.round(82 + q.isc * 14); t.las = 70; const f = S.drivers.find(d => !d.quit && !d.iz && !S.trucks.some(t => t.drv === d.id)); if (f) t.drv = f.id; S.trucks.push(t); S.pro = S.pro.filter(x => x !== q); S.st.topla = (S.st.topla || 0) + 1; fillOffers(); bus.change(); return t; }

/* ---- Yol yardım ---- */
export const KUR = { lv: 3, p: 1.45e6, p2: 2.3e6 }, kurBedel = () => S.kur ? S.kur < 2 ? KUR.p2 : 0 : KUR.p;
export function kurAl() { const p = kurBedel(); if (!p || S.cash < p || level() < KUR.lv) return false; pay(-p, 'diger'); S.kur++; if (S.kur === 1) { S.nextYar = S.t; yardimCagri(); } bus.change(); return true; }
const NEDEN = ['Şanzıman dağılmış', 'Rampada motor susmuş', 'Şarampole kaymış', 'Dorse körüğü patlamış', 'Yakıt donmuş, çalışmıyor', 'Aks kırılmış'];
function yardimCagri() { S.yar = S.yar.filter(y => y.exp > S.t); if (!S.kur || S.t < S.nextYar || S.yar.length >= 3) return; S.nextYar = S.t + rf(14, 30); const K = Object.values(CITY).filter(c => c.id < 100 && c.id !== S.hq).map(c => ({ c: c.id, km: route(S.hq, c.id).len })).filter(x => x.km < (S.kur > 1 ? 620 : 380)); if (!K.length) return; const x = pick(K), h = pick([[0, 'açık'], [0, 'açık'], [1, 'gece']]); S.yar.push({ id: kod(), c: x.c, km: Math.round(x.km), n: pick(NEDEN), m: pick(['mann', 'aktros', 'volva', 'fmaks', 'skanyas', 'renolt']), r: pick(['#1f6fae', '#b8622a', '#e8ebee', '#8a1f2c', '#1a8a7e', '#3a4a5a']), g: h[0], p: yuz(16000 + x.km * 62 * rf(.85, 1.2)), exp: S.t + rf(26, 50) }); bus.toast(`Yol yardım: ${CITY[x.c].n} yolunda kalan var`, 'warn'); bus.change(); }
export const kurDolu = () => S.kurT > S.t;
/* k: kendin gidersen yıldıza göre katsayı */
export function yardimGit(y, k = 0) { S.yar = S.yar.filter(q => q !== y); const f = yuz(y.p * (k || .7)); S.kurT = S.t + (k ? 3 : y.km / 28 + 4); pay(f, 'tes'); S.st.yardim++; S.rep = clamp(S.rep + (k ? 1.4 : .6), 0, 100); note(`Yol yardım, ${CITY[y.c].n}: ${tl(f)}`); bus.change(); return f; }

/* ---- Sınır kapısı ---- */
const YUKLER = ['Tekstil', 'Fındık', 'Otomotiv parçası', 'Mermer', 'Beyaz eşya'];
/* Dört satırlık evrak; en çok biri gerçeğe uymaz */
export function evrak(t, kapi) { const j = t.job, ton = j.ton + (j.fz || 0), P = t.plate, u = CITY[j.to].n, d = driverOf(t), L = [['pl', 'Çekici plakası', P, P], ['yk', 'Yükün cinsi', j.p, j.p], ['to', 'Brüt ağırlık', `${ton + 15} ton`, `${ton + 15} ton`], ['va', 'Varış yeri', u, u]].map(([k, n, a, b]) => ({ k, n, a, b })), y = R() < .82 ? pick(L) : null;
  if (y) { if (y.k === 'pl') { const c = P.split(''), i = c.length - 1 - (R() < .5 ? 0 : 1); c[i] = String((+c[i] + ri(1, 8)) % 10); y.a = c.join(''); } if (y.k === 'yk') y.a = pick(YUKLER.filter(x => x !== j.p)); if (y.k === 'to') y.a = `${ton + 15 + pick([-4, -3, 3, 5])} ton`; if (y.k === 'va') y.a = CITY[pick(Object.keys(CITY).filter(c => c > 100 && c < 1000 && +c !== il(j.to)))].n; } return { L, y: y?.k || 'yok', kapi, sof: !d || d.me ? S.name : d.n }; }
export const musavir = () => yuz(8200 + S.eur * 40);
/* s: 'dogru' | 'yanlis' | 'musavir' | 'bekle' */
export function kapiGec(t, s) { const h = { dogru: 1, yanlis: rf(9, 13), musavir: 3, bekle: rf(6, 13) }[s]; if (s === 'musavir') pay(-musavir(), 'diger'); if (s === 'dogru') { S.st.evrak++; S.rep = clamp(S.rep + .5, 0, 100); } if (s === 'yanlis' && t.job.fz) pay(-6000, 'diger'); t.till = S.t + h; t.kp = 1; bus.change(); return h; }

/* ---- Tesiste mola ---- */
export const DEPO = 900; export function molaFiyat(t, c) { if (!t.mf || t.mf.t < S.t - 3) t.mf = { t: S.t, k: rf(.93, 1.05) }; const o = istVar(c); return +(S.fuel * (o ? .84 : t.mf.k)).toFixed(2); }
export function mazotAl(t, c, lt = 300) { const f = molaFiyat(t, c), n = Math.min(lt, DEPO - (t.dep || 0)), p = Math.round(n * f); if (n < 1 || (S.cash < p && !t.em)) return 0; if (!t.em) pay(-p, 'yakit'); t.dep = (t.dep || 0) + n; bus.change(); return n; }
const HABER = ['“İleride radar var, gaza basma” dedi bir Ordulu. Sıradaki yol sorununu atlattın.', 'Bir tanker şoförü kestirme yolu tarif etti. Önündeki terslik artık seni bulmaz.', '“Köprü çıkışında kaza vardı, açıldı” haberi geldi. Yol bir süre rahat.'];
export function cayIc(t) { if (t.cay && S.t - t.cay < 8) return null; t.cay = S.t; pay(-180, 'diger'); const d = driverOf(t); if (d) d.mo = clamp(d.mo + 9, 0, 100); if (R() < .45 && t.job) { const o = makeOffer(t.job.to, t.tr); o.pay = yuz(o.pay * 1.14); o.tel = 1; o.exp = S.t + 90; S.offers.push(o); bus.change(); return `Yan masadaki şoför bir yük fısıldadı: ${CITY[t.job.to].n} çıkışlı ${o.p.toLocaleLowerCase('tr')}, ${tl(o.pay)}. Listene yazıldı.`; } t.nextEv = Math.max(t.nextEv || 0, t.pos + 420); bus.change(); return pick(HABER); }
export function uyu(t) { if (t.dr < 2) return false; t.rest = S.t + 9; t.mola = 0; const d = driverOf(t); if (d) d.mo = clamp(d.mo + 5, 0, 100); bus.change(); return true; }

/* ---- Günlük ve haftalık kancalar ---- */
export function sirketGun() { istGunluk(); ustaGun(); yardimCagri(); if (!S.hur.length) hurdaYenile(); }
export function sirketHafta() { hurdaYenile(); if (S.usta) pay(-USTA_W, 'maas'); }
export const sirketSaat = () => { if (S.kur && S.t > S.nextYar) yardimCagri(); };
/* Yıldıza göre müşteri primi oranı, tasarrufa göre yakıt iadesi */
export const ETAP = [0, .1, .22, .35], etapKm = t => { const kal = t.rt.len - t.pos, dr = Math.max(25, (9 - (t.dr || 0)) * 68); return Math.max(8, Math.min(kal, dr, 95)); };
