// Şoför dertleri ve çıraklar, uzun sözleşmeler, günün seferi
import { CITY, TRC, TRAILER, FIRMA, DRIVE } from './data.js';
import { S, bus, pay, note, level, tl, makeOffer, newDriver } from './sim.js';
import { bugun, sezonPuan, KOZ, kozAd } from './surek.js';

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), rf = (a, b) => a + R() * (b - a), pick = a => a[Math.floor(R() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), yuz = n => Math.round(n / 100) * 100, ad = d => d.n.split(' ')[0];
export const kurS = s => { s.soz ??= { L: [], T: [], n: 0 }; s.dert ??= null; s.derT ??= 0; s.gs ??= { d: 0, sc: 0, b: 0, n: 0, s: 0, h: [] }; return s; };

/* ---- Uzun sözleşmeler: haftada belli sayıda sefer sözü ---- */
const ISIM = { tente: ['koli', 'paletli yük'], frigo: ['soğuk ürün', 'taze sebze'], damper: ['tahıl', 'mıcır'], tanker: ['akaryakıt', 'süt'], konteyner: ['ithal yük', 'konteyner'], lowbed: ['makine', 'ağır parça'], hayvan: ['canlı hayvan', 'koyun'], arac: ['otomobil', 'kiralık filo'], kanat: ['türbin kanadı', 'türbin kanadı'] };
export const SURE = 4, hakS = () => clamp(level(), 1, 4);
export function teklifS() {
  kurS(S); const T = S.soz.T = [], lv = level(), D = [...new Set(S.trucks.map(t => t.tr))], U = Object.keys(FIRMA).slice(0, 15).filter(f => !S.soz.L.some(l => l.f === f)); for (let i = 0; i < 3 && U.length; i++) { const f = U.splice(Math.floor(R() * U.length), 1)[0], tr = i < 2 ? pick(D) : pick(Object.keys(TRAILER).filter(k => TRAILER[k].lv <= lv + 1)), c = i ? pick(TRC.filter(q => q.pop > 6)).id : CITY[S.hq].id, n = Math.max(1, Math.min(2 + lv, Math.round(S.trucks.length * rf(.5, .9)) + i % 2)); T.push({ id: ++S.soz.n, f, c, t: tr, n, k: 1.06 + i * .03 + lv * .01, x: pick(ISIM[tr] || ISIM.tente) }); }
}
export function imzala(q) { if (S.soz.L.length >= hakS()) return false; S.soz.T = S.soz.T.filter(x => x !== q); S.soz.L.push({ ...q, done: 0, h: 0, ust: 0, kac: 0, t0: S.t, hf: S.t + 24 * 7 }); ilan(S.soz.L.at(-1)); note(`${q.f} ile haftada ${q.n} seferlik sözleşme`); bus.change(); return true; }
/* Her anlaşmanın kalan seferleri kadar ilanı masada durur */
function ilan(l) { const var0 = S.offers.filter(o => o.soz === l.id).length + S.trucks.filter(t => t.job?.soz === l.id).length; for (let i = var0; i < l.n - l.done; i++) { let o, k = 0; do o = makeOffer(l.c, l.t); while (o.to >= 100 && k++ < 12); Object.assign(o, { who: l.f, pay: yuz(o.pay * l.k), soz: l.id, exp: l.hf, hot: false, due: Math.round(o.due * 1.2), vade: 0 }); S.offers.push(o); } }
export const cezaS = l => yuz(9000 + level() * 3500 + l.n * 1000);
export const primS = l => yuz((9000 + level() * 4000) * l.n * (1 + Math.min(6, l.ust) * .15));
export function bozS(l) { const c = cezaS(l) * Math.max(1, l.n - l.done); pay(-c, 'diger'); S.rep = clamp(S.rep - 4, 0, 100); kapat(l); note(`${l.f} sözleşmesi bozuldu, ceza ${tl(c)}`); bus.change(); return c; }
const kapat = l => { S.soz.L = S.soz.L.filter(x => x !== l); S.offers = S.offers.filter(o => o.soz !== l.id); };
export function gunS() {
  kurS(S); if (S.is || S.over) return; if (!S.soz.T.length && !S.soz.L.length && S.st.del >= 4) teklifS(); for (const l of [...S.soz.L]) {
    if (S.t < l.hf) { ilan(l); continue; } const yol = S.trucks.filter(t => t.job?.soz === l.id && !t.job.szS); for (const t of yol) if (l.done < l.n) { l.done++; t.job.szS = 1; } /* hafta biterken yolda olan sefer sayılır */ const ek = l.n - l.done; l.h++; if (ek <= 0) { const m = primS(l); pay(m, 'nav'); l.ust++; l.kac = 0; S.rep = clamp(S.rep + 1.5, 0, 100); if (l.ust % 2 === 0 && l.n < Math.min(12, 1 + S.trucks.filter(t => t.tr === l.t).length * 1.6)) { l.n++; l.k += .02; bus.toast(`${l.f} büyütüyor: haftada ${l.n} sefer, prim ${tl(m)}`, 'good'); } else bus.toast(`${l.f}: hafta tamam, prim ${tl(m)}`, 'good'); note(`${l.f} haftası tamam, prim ${tl(m)}`); }
    else { const c = cezaS(l) * ek; pay(-c, 'diger'); l.ust = 0; l.kac++; S.rep = clamp(S.rep - 2.5, 0, 100); bus.toast(`${l.f}: ${ek} sefer eksik, ceza ${tl(-c)}`, 'bad'); note(`${l.f} haftası eksik, ceza ${tl(c)}`); if (l.kac >= 2) { bus.toast(`${l.f} sözleşmeyi bitirdi`, 'bad'); kapat(l); continue; } }
    S.offers = S.offers.filter(o => o.soz !== l.id); l.done = 0; l.hf += 24 * 7; if (S.t > l.hf) l.hf = S.t + 24 * 7; ilan(l);
  }
  dertGun();
}
export function haftaS() { if (!S.is) teklifS(); }
export function teslimS(t, j, d, gec) { kurS(S); const l = S.soz.L.find(l => l.id === j.soz); if (l && !j.szS) { l.done++; if (l.done === l.n) bus.toast(`${l.f}: bu haftanın sözü tutuldu`, 'good'); } cirakYol(d, j, gec); }

/* ---- Şoförün derdi: zam, kavga, ayrılma ---- */
const KAVGA = ['Yatak başındaki lambayı kim kırdı diye başladı, iş anahtarları fırlatmaya vardı.', 'Biri ötekinin termosunu tesiste unutmuş. Termos baba yadigârıymış.', '{a}, {b} için “yokuşta fren yapar” demiş. Garajda herkes duymuş.', '{b}, {a} için ayrılan yeni lastikleri kendi tırına taktırmış.'];
const ZAM = ['“Patron, ekmek pahalı, yol uzun. Ben bu filoda kıdemliyim, maaşım öyle demiyor.”', '“Kızın okul taksiti geldi. Zam demeye utanıyorum ama diyeceğim.”', '“Yan garajda benim yaptığım işe daha çok veriyorlar. Gitmek istemiyorum, konuşalım.”'];
const GIT = ['“Karar verdim patron, başka kapı buldum. Yüzüne söylemeden gitmek olmazdı.”', '“Burada kimse halimi sormuyor. Anahtarı masaya bırakayım mı?”'];
const ekip = () => S.drivers.filter(d => !d.me && !d.quit && !d.iz);
const adil = d => yuz(9000 + (d.sk + d.eco + d.care) * 48);
function dertGun() {
  const E = ekip(); if (S.dert) { const d = S.drivers.find(x => x.id === S.dert.a); if (!d) S.dert = null; else if (S.t > S.dert.t + 72) { d.lo = clamp(d.lo - 9, 0, 100); d.mo = clamp(d.mo - 8, 0, 100); bus.toast(`${ad(d)} beklemekten sıkıldı`, 'bad'); S.dert = null; } return; } if (S.t < S.derT || !E.length || S.gec) return; if (R() > .3) return; S.derT = S.t + 24 * ri(6, 12);
  const git = E.filter(d => d.lo < 30), zam = E.filter(d => d.w < adil(d) * 1.02 && d.sk > 40); let q; if (git.length && R() < .7) { const d = pick(git); q = { k: 'git', a: d.id, x: pick(GIT) }; } else if (E.length > 1 && R() < .5) { const a = pick(E), b = pick(E.filter(x => x !== a)); q = { k: 'kavga', a: a.id, b: b.id, x: pick(KAVGA).replaceAll('{a}', ad(a)).replaceAll('{b}', ad(b)) }; } else if (zam.length) { const d = pick(zam); q = { k: 'zam', a: d.id, w: yuz(Math.max(d.w * 1.08, Math.min(d.w * 1.2, adil(d) * 1.08))), x: pick(ZAM) }; } if (!q) return; q.t = S.t; S.dert = q; note(`${S.drivers.find(d => d.id === q.a).n} seninle konuşmak istiyor`); bus.dert?.(q);
}
export const SOFRA = 6500;
export const dertSec = q => q.k === 'zam' ? [['Hakkın, veriyorum', `Maaşı haftada ${tl(q.w)} olur, sadakati artar`], ['Ortada buluşalım', 'Yarısını verirsin, homurdanır ama kalır'], ['Şimdi olmaz', 'Morali düşer, gözü dışarı kayar']] : q.k === 'git' ? [['Gitme, maaşını düzelteyim', `Haftada ${tl(yuz((S.drivers.find(d => d.id === q.a)?.w || 12000) * 1.18))}, sadakati toparlanır`], ['Otur, derdini anlat', 'Bir çay. Tutması şansa ve itibarına bağlı'], ['Yolun açık olsun', 'Elindeki işi bitirip ayrılır']] : [[`${ad(S.drivers.find(d => d.id === q.a))} haklı`, 'Biri sevinir, öteki küser'], [`${ad(S.drivers.find(d => d.id === q.b) || { n: 'Öteki' })} haklı`, 'Biri sevinir, öteki küser'], ['İkisini sofraya oturt', `${tl(SOFRA)}, barışırlarsa ekip kaynaşır`]];
export function dertCevap(q, i) {
  const d = S.drivers.find(x => x.id === q.a), e = S.drivers.find(x => x.id === q.b), L = (x, l, m) => { if (x) { x.lo = clamp(x.lo + l, 0, 100); x.mo = clamp(x.mo + m, 0, 100); } }; S.dert = null; if (!d) return ''; S.st.dert = (S.st.dert || 0) + 1; bus.change();
  if (q.k === 'zam') { if (!i) { d.w = q.w; L(d, 16, 14); return `${ad(d)} elini sıktı. “Bu garajın adını lekeletmem.”`; } if (i === 1) { d.w = yuz((d.w + q.w) / 2); L(d, 3, 2); return `${ad(d)} başını salladı. “Eh, yarısı da yarısıdır.”`; } L(d, -15, -12); return `${ad(d)} kapıyı biraz sert kapattı.`; }
  if (q.k === 'git') { if (!i) { d.w = yuz(d.w * 1.18); L(d, 34, 22); return `${ad(d)} anahtarı geri cebine koydu.`; } if (i === 1) { if (R() < .35 + S.rep / 200) { L(d, 26, 18); return `İki saat konuştunuz. ${ad(d)} çantasını arabadan indirdi.`; } } const t = S.trucks.find(t => t.drv === d.id); if (t?.job) d.quit = true; else { if (t) t.drv = null; S.drivers = S.drivers.filter(x => x !== d); } note(`${d.n} ayrıldı`); return i === 1 ? `Dinledi, teşekkür etti ama kararı değişmedi. ${ad(d)} ayrılıyor.` : `${ad(d)} helallik istedi ve çıktı.`; }
  if (i < 2) { L(i ? e : d, 12, 8); L(i ? d : e, -14, -11); return `${ad(i ? d : e)} sana bir süre selam vermeyecek.`; } pay(-SOFRA, 'maas'); if (R() < .72) { L(d, 10, 14); L(e, 10, 14); for (const x of ekip()) L(x, 2, 5); return 'İkinci tabakta gülmeye başladılar. Hesabı bütün garaj konuşuyor.'; } L(d, -3, -4); L(e, -3, -4); return 'Yemek bitti, küslük bitmedi. En azından anahtar fırlatmıyorlar.';
}
/* ---- Çırak: usta şoförün yanında yetişir ---- */
export const CIRAK = 24000, cirakSart = d => !d.me && !d.cir && d.sk >= 66 && S.drivers.length < 40; const CAD = [['Yusuf', 0], ['Emre', 0], ['Zeynep', 1], ['Mert', 0], ['Elif', 1], ['Baran', 0], ['Deniz', 1], ['Kaan', 0]];
export function cirakVer(d) { if (!cirakSart(d) || S.cash < CIRAK) return false; pay(-CIRAK, 'maas'); const c = pick(CAD); d.cir = { n: c[0], f: !!c[1], face: ri(0, 9999), age: ri(19, 23), p: 0, s: 0 }; d.mo = clamp(d.mo + 8, 0, 100); d.lo = clamp(d.lo + 6, 0, 100); note(`${d.cir.n}, ${d.n} yanında çırak`); bus.change(); return true; }
function cirakYol(d, j, gec) { const c = d?.cir; if (!c) return; c.s++; c.p = Math.min(100, c.p + 7 + j.km / 130 + d.sk / 20 - (gec ? 3 : 0)); if (c.p < 100) return; const y = newDriver(); delete d.cir; Object.assign(y, { n: `${c.n} ${y.n.split(' ').at(-1)}`, f: c.f, face: c.face, age: c.age, k: y.k, sk: Math.round(clamp(d.sk * .8 + ri(0, 8), 40, 88)), eco: Math.round(clamp(d.eco * .8 + ri(0, 8), 35, 88)), care: Math.round(clamp(d.care * .8 + ri(0, 8), 35, 88)), lo: 88, mo: 92, city: S.hq, usta: d.id }); y.w = yuz(adil(y) * .82); S.drivers.push(y); const t = S.trucks.find(t => !t.drv && !t.em); if (t) t.drv = y.id; S.st.cirak = (S.st.cirak || 0) + 1; S.rep = clamp(S.rep + 2, 0, 100); note(`${y.n} direksiyona geçti, ustası ${d.n}`); bus.cirak?.({ y, d, t }); }

/* ---- Günün seferi: tarihten üretilir, herkese aynı ---- */
const YOL = [['MA', '', 'İstanbul çevre yolu', 'Gebze'], ['KA', '', 'Karadeniz sahil yolu', 'Trabzon'], ['AK', '', 'Toros geçidi', 'Mersin'], ['IC', '', 'Tuz Gölü yolu', 'Konya'], ['EG', '', 'Ege kıyısı', 'İzmir'], ['DO', '', 'Erzurum yaylası', 'Erzurum'], ['AV', '', 'Tuna boyu', 'Viyana'], ['IC', 'KAPA', 'Kapadokya', 'Nevşehir'], ['GD', '', 'Mezopotamya ovası', 'Urfa'], ['ALP', '', 'Alp geçidi', 'Innsbruck']];
const BAS = [['ocak', 'Taş ocağından mıcır', 'damper'], ['vinc', 'Limandan konteyner', 'konteyner'], ['tak', 'Depodan dorse', 'tente'], ['feribot', 'Feribottan iniş yükü', 'tente']], SON = [['yanas', 'rampaya yanaş'], ['feribot', 'feribota bin'], ['yanas', 'rampaya yanaş'], ['sehir', 'çarşıda dükkâna götür']];
export function gunSefer(d = bugun()) {
  let q = (d * 48271) % 2147483647; const r = n => { q = (q * 16807) % 2147483647; return q % n; }; for (let i = 0; i < 6; i++) r(7); const b = BAS[r(BAS.length)], y = YOL[r(YOL.length)], s = (L => L[r(L.length)])(SON.filter(x => x[0] !== b[0])), h = [6.8, 9.5, 13, 16.5, 18.3, 21][r(6)], wx = y[0] === 'DO' && r(3) === 0 ? 'kar' : ['açık', 'açık', 'açık', 'yağmur', 'yağmur'][r(5)], two = r(3) === 0 && !y[1], gol = 1500 + r(5) * 150;
  return { d, h, wx, b, s, y, ad: `${b[1]}, ${y[2]}`, al: `${y[3]}, ${wx === 'açık' ? (h < 8 ? 'sabah' : h > 20 ? 'gece' : h > 17 ? 'gün batımı' : 'gündüz') : wx}`, E: [{ k: b[0], i: r(2), st: { h: clamp(h, 8, 18), wx: b[0] === 'ocak' ? 'açık' : wx === 'kar' ? 'açık' : wx } }, { k: two ? 'tek' : 'zaman', i: 1, st: { reg: y[0], place: y[1] || null, h, wx, goal: gol, time: Math.round(gol / (two ? 17.5 : 19)) } }, { k: s[0], i: s[0] === 'feribot' ? r(2) : r(2), st: { h: clamp(h + 2, 8, 20), wx: wx === 'kar' ? 'açık' : wx } }] };
}
const ODUL = ['jant:turkuaz', 'desen:dag', 'korna:gemi', 'jant:mor', 'desen:gunes', 'boya:sedef', 'jant:zumrut', 'korna:tren', 'jant:gece', 'desen:kar', 'jant:yakut', 'jant:buz', 'jant:gul', 'jant:beyaz'], dun = () => bugun(new Date(Date.now() - 864e5));
export const gsSira = () => S.gs.d === bugun() || S.gs.d === dun() ? S.gs.n : 0, gsOdul = n => yuz((12000 + level() * 5000) * (1 + Math.min(n, 10) * .2)), gsHediye = () => ODUL.find(k => KOZ[k.split(':')[0]]?.[k.split(':')[1]] && !S.koz[k]);
export const gsYap = () => S.gs.d === bugun();
export function gsBit(sc) { kurS(S); const g = S.gs, ilk = g.d !== bugun(), r = { ilk, rec: sc > g.b, bg: ilk || sc > g.sc }; if (ilk) { g.n = g.d === dun() ? g.n + 1 : 1; g.d = bugun(); g.s++; r.n = g.n; r.m = gsOdul(g.n); pay(r.m, 'nav'); sezonPuan(25); if (g.n % 5 === 0) { const k = gsHediye(); if (k) { S.koz[k] = Math.round(S.t); r.k = kozAd(k); } } g.h.unshift([g.d, sc]); g.h.length = Math.min(7, g.h.length); g.sc = sc; } else { r.n = g.n; if (sc > g.sc) { g.sc = sc; if (g.h[0]?.[0] === g.d) g.h[0][1] = sc; } } g.b = Math.max(g.b, sc); bus.change(); return r; }
void DRIVE;
