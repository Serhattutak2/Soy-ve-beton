// Piyasa: mazot, euro ve navlun haberleri, toptan mazot, sabit fiyat anlaşması, euro hesabı; elektrikli tırların şarjı
import { MODEL, CITY } from './data.js';
import { S, pay, note, bus, litre, driverOf } from './sim.js';

const R = Math.random, rf = (a, b) => a + R() * (b - a), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* f: mazot hedefine etkisi (₺), e: euro hedefine etkisi, n: navlun çarpanı, t: dorse, reg: bölge, g: süre (gün) */
export const HABER = [
  { k: 'kisinti', s: 'Petrol üreticileri toplanıyor, kısıntı konuşuluyor', x: 'Petrol üretimi kısıldı, pompaya zam geldi', y: 'Toplantıdan kısıntı çıkmadı', f: 13, g: 12 },
  { k: 'rafineri', s: 'Rafineride bakım erken başlayabilir', x: 'Rafineri bakımda, mazot pahalandı', y: 'Rafineri bakımı yaza kaldı', f: 9, g: 9 },
  { k: 'firtina', s: 'Tanker rotasında fırtına bekleniyor', x: 'Tankerler limana giremiyor, mazot arttı', y: 'Fırtına yön değiştirdi', f: 7, g: 6 },
  { k: 'bolluk', s: 'Depolarda petrol birikti, fiyat düşebilir', x: 'Petrol bollaştı, mazota indirim geldi', y: 'Depolar beklenenden hızlı eridi', f: -12, g: 12 },
  { k: 'boru', s: 'Yeni boru hattı test ediliyor', x: 'Boru hattı açıldı, mazot ucuzladı', y: 'Hattın açılışı ertelendi', f: -9, g: 10 },
  { k: 'kampanya', s: 'Dağıtım firmaları fiyat savaşına hazırlanıyor', x: 'İstasyonlar fiyat kırıyor', y: 'Firmalar el sıkıştı, savaş çıkmadı', f: -6, g: 7 },
  { k: 'euroy', s: 'Piyasada euro talebi artıyor', x: 'Euro hızlı yükseldi', y: 'Euro yerinde saydı', e: 6, g: 12 },
  { k: 'eurod', s: 'Turizm sezonu erken açılabilir', x: 'Döviz bollaştı, euro geriledi', y: 'Turistler geç kaldı, euro değişmedi', e: -5, g: 12 },
  { k: 'hasat', s: 'Seralarda hasat erken başlıyor', x: 'Hasat başladı, soğutuculu dorse aranıyor', y: 'Hava soğudu, hasat gecikti', t: 'frigo', n: 1.17, g: 9 },
  { k: 'insaat', s: 'Büyük inşaat izinleri imzada', x: 'Şantiyeler açıldı, damperli aranıyor', y: 'İzinler masada bekliyor', t: 'damper', n: 1.16, g: 11 },
  { k: 'liman', s: 'Limana iki dev gemi yanaşacak', x: 'Liman doldu, konteyner navlunu arttı', y: 'Gemiler başka limana gitti', t: 'konteyner', n: 1.18, g: 7 },
  { k: 'alisveris', s: 'Mağazalar büyük indirime hazırlanıyor', x: 'İndirim başladı, tenteli yetişmiyor', y: 'İndirim sönük geçti', t: 'tente', n: 1.13, g: 8 },
  { k: 'kisakin', s: 'Kış yakıtı siparişleri öne çekilebilir', x: 'Herkes depo dolduruyor, tanker aranıyor', y: 'Siparişler normal seyrinde', t: 'tanker', n: 1.15, g: 9 },
  { k: 'durgun', s: 'Fabrikalar üretimi yavaşlatabilir', x: 'Fabrikalar yavaşladı, navlun geriledi', y: 'Siparişler toparladı', n: .93, g: 9 },
  { k: 'tarimg', s: 'Güneyde rekolte yüksek bekleniyor', x: 'Akdeniz’de ürün bol, oraya giden yük kıymetli', y: 'Rekolte düşük kaldı', reg: 'AK', n: 1.15, g: 9 },
];
export const KAP = [0, 6000, 15000, 36000], BAT_KW = 9.2, DURAK = 1.1;
export const kur = s => { s.piy ??= { stok: 0, ort: 0, bag: null, eu: 0, akt: [], soy: [], son: [], eurH: [s.eur || 55], sny: (s.t || 0) + 30 }; s.sarj ??= 0; s.elk ??= 11.8; for (const t of s.trucks) if (MODEL[t.m]?.e) t.sj ??= 90; return s; };
const P = () => S.piy, H = k => HABER.find(h => h.k === k), top = (a, d) => P().akt.reduce((q, x) => q + (H(x.k)?.[a] || 0), d);
/* Navlun çarpanı: dorse türü ve varış bölgesi */
export const navlun = (t, reg) => !S?.piy ? 1 : P().akt.reduce((q, x) => { const h = H(x.k); return h?.n && (!h.t || h.t === t) && (!h.reg || h.reg === reg) ? q * h.n : q; }, 1);
/* Filonun ödediği litre fiyatı: anlaşma varsa o, yoksa pompa */
export const fiyat = () => S?.piy?.bag ? S.piy.bag.f : S.fuel;
export function gun() {
  const p = P(); S.elk = clamp(S.elk * (1 + rf(-.008, .0095)) + (11.8 - S.elk) * .02, 9, 16);
  for (const x of [...p.akt]) if (S.t > x.son) p.akt.splice(p.akt.indexOf(x), 1);
  for (const x of [...p.soy]) if (S.t > x.son) { p.soy.splice(p.soy.indexOf(x), 1); const h = H(x.k); if (!h) continue; if (x.ok) { p.akt.push({ k: x.k, son: S.t + h.g * 24 }); if (h.f) S.fuel = clamp(S.fuel + h.f * .5, 62, 128); if (h.e) S.eur = clamp(S.eur + h.e * .4, 46, 92); yaz(h.x, 1); bus.toast(h.x, h.f > 0 || h.n < 1 ? 'warn' : 'good'); } else yaz(h.y, 0); }
  const hf = top('f', 0), he = top('e', 0); if (hf) S.fuel = clamp(S.fuel + (91 + hf - S.fuel) * .13, 62, 128); if (he) S.eur = clamp(S.eur + he * .05, 46, 92);
  if (S.t > p.sny && p.soy.length < 2) { p.sny = S.t + 24 * rf(3, 7); const L = HABER.filter(h => !p.akt.some(x => x.k === h.k) && !p.soy.some(x => x.k === h.k) && !p.son.slice(0, 5).some(x => x.k === h.k) && !(h.f && p.akt.concat(p.soy).some(x => H(x.k)?.f))), h = L[Math.floor(R() * L.length)]; if (h) { p.soy.push({ k: h.k, son: S.t + 24 * ri(2, 4), ok: R() < .72 ? 1 : 0 }); p.yeni = 1; } }
  if (p.bag && S.t > p.bag.son) { p.bag = null; yaz('Mazot anlaşman bitti', 0); bus.toast('Mazot anlaşman bitti, pompa fiyatına döndün', 'warn'); }
  p.eurH.push(+S.eur.toFixed(2)); if (p.eurH.length > 30) p.eurH.shift();
}
const yaz = (x, d) => { const p = P(); p.son.unshift({ t: Math.round(S.t), x, d, k: HABER.find(h => h.x === x || h.y === x)?.k }); p.son.length = Math.min(8, p.son.length); note(x); };
/* ---- Toptan mazot: tankın varsa ucuzken doldurursun ---- */
export const kap = () => KAP[Math.min(3, S.up.tank || 0)], TOP = .965, toptanF = () => +(S.fuel * TOP).toFixed(2);
export function stokAl(n) { const p = P(), q = Math.min(n, kap() - p.stok), m = Math.round(q * toptanF()); if (q < 50 || S.cash < m) return 0; pay(-m, 'yakit'); p.ort = (p.ort * p.stok + m) / (p.stok + q); p.stok += q; S.st.toptan = (S.st.toptan || 0) + q; bus.change(); return q; }
/* Yolda yanan litre önce tanktan düşer. Döner: pompadan ödenecek litre ve tanktan gelen pay */
export function yak(lt) { const p = P(), q = Math.min(p.stok, lt); if (q > 0) { p.stok -= q; if (p.stok < .5) p.stok = 0; } return [lt - q, q * p.ort]; }
export const bagBedel = () => Math.round((4500 + S.trucks.length * 5200) / 100) * 100, BAGG = 28;
export function bagla() { const p = P(), m = bagBedel(); if (p.bag || S.cash < m) return false; pay(-m, 'yakit'); p.bag = { f: +S.fuel.toFixed(2), son: S.t + 24 * BAGG }; note(`Mazot ${BAGG} gün ${p.bag.f.toFixed(2).replace('.', ',')} ₺ sabitlendi`); bus.change(); return true; }
/* ---- Euro hesabı ---- */
export const EUM = .006; export function euAl(tlm) { const q = Math.min(tlm, S.cash); if (q < 1000) return 0; const e = q / (S.eur * (1 + EUM)); pay(-q, 'diger'); P().eu += e; P().euM = (P().euM || 0) + q; bus.change(); return e; }
export function euSat(pay01 = 1) { const p = P(), e = p.eu * pay01; if (e < 1) return 0; const m = Math.round(e * S.eur * (1 - EUM)); p.euM = (p.euM || 0) * (1 - pay01); p.eu -= e; if (p.eu < 1) { p.eu = 0; p.euM = 0; } pay(m, 'diger'); bus.change(); return m; }

/* ---- Elektrikli tır ---- */
export const el = t => !!MODEL[t.m]?.e, bat = t => MODEL[t.m].bat || 600, kwkm = (t, yuk, c, pace = 'normal') => litre(t, driverOf(t), pace, yuk) * BAT_KW * (S.wx[CITY[c ?? t.city]?.reg] === 'kar' ? 1.16 : 1);
export const SARJ = [{ n: 'İki üniteli şarj', p: 620e3, d: 'Gece boyunca doldurur, kilovatsaati 4,9 ₺' }, { n: 'Hızlı şarj ve güneş paneli', p: 1650e3, d: 'Kilovatsaati 2,8 ₺' }], EVF = [0, 4.9, 2.8];
export function sarjKur() { const q = SARJ[S.sarj]; if (!q || S.cash < q.p) return false; pay(-q.p, 'diger'); S.sarj++; note(`Garaja ${q.n.toLocaleLowerCase('tr')} kuruldu`); bus.change(); return true; }
export const evde = c => S.sarj && (c === S.hq || S.depots.includes(c)) ? 1 : 0, sarjF = c => evde(c) ? EVF[S.sarj] : S.elk, menzil = (t, yuk = true) => Math.round(bat(t) * Math.max(0, (t.sj ?? 90) - 8) / 100 / kwkm(t, yuk));
/* Yola çıkarken bulunduğu şehirde doldurur */
export function doldur(t, c) { const n = bat(t) * (100 - (t.sj ?? 90)) / 100; if (n < 5) return 0; t.sj = 100; return Math.round(n * sarjF(c)); }
/* Yolda harcama. 1 dönerse durup şarj etmesi gerekir */
export function tuket(t, kwh) { t.sj = Math.max(0, (t.sj ?? 90) - kwh / bat(t) * 100); return t.sj < 12 ? 1 : 0; }
export function yolSarj(t) { const n = bat(t) * (85 - t.sj) / 100; t.sj = 85; t.till = S.t + DURAK; t.sjT = t.till; t.d45 = 0; S.st.sarj = (S.st.sarj || 0) + 1; return Math.round(n * S.elk); }
/* Sefer öncesi hesap: [tutar, durak sayısı] */
export function plan(t, r0, r, pace) { const b = bat(t), k = r0.len * kwkm(t, false, t.city, pace) + r.len * kwkm(t, true, r.a, pace), ilk = Math.min(k, b * .88), kal = Math.max(0, k - ilk), n = Math.ceil(kal / (b * .73)); return [ilk * sarjF(t.city) + kal * S.elk, n, k]; }
