// Süreklilik: büyüyen merkez, sen yokken, günlük iş, eski kamyonlar, lig, sezon, ikinci nesil
import { CITY, TRC, ARC, UP, SAY, yd, il } from './data.js';
import { S, bus, pay, note, level, makeOffer, route, advance, autoSend, setState, newGame, fillOffers, tl, plate, newTruck } from './sim.js';

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), kat = () => .6 + level() * .5;

/* ---- Merkez binası ---- */
export const BINA = [
  { n: 'Köhne garaj', yer: 'kohne', d: 'Rıfat Usta’nın eski yeri. Çatısı akıyor ama kirası yok.', slot: 0 },
  { n: 'Tuğla hangar', yer: 'hangar', d: 'Vinci yok, ama kapısından iki tır yan yana girer.', p: 750e3, lv: 2, slot: 1 },
  { n: 'Modern servis', yer: 'servis', d: 'Lift var, kanal var, ışık var. Usta artık yerde yatmıyor.', p: 3.6e6, lv: 4, slot: 2 },
  { n: 'Genel merkez', yer: 'liman', d: 'Limana bakan cam bina. Tabelanı karşı kıyıdan okuyorlar.', p: 15e6, lv: 6, slot: 4 },
];
UP.lojman = { n: 'Lojman', d: 'Şoförler uzak şehirde kalacak yer aramaz', p: [110e3, 320e3, 780e3], e: l => `istifa ihtimali −%${l * 25}` };
export const binaSlot = () => BINA.slice(0, (S.bina || 0) + 1).reduce((a, b) => a + b.slot, 0);
export function binaYukselt() { const b = BINA[(S.bina || 0) + 1]; if (!b || S.cash < b.p || level() < b.lv) return false; pay(-b.p, 'diger'); S.bina = (S.bina || 0) + 1; note(`Şirket taşındı: ${b.n}`); sezonPuan(80); bus.change(); return b; }

/* ---- Koleksiyon: jant, boya, korna, desen ---- */
export const KOZ = {
  jant: { krom: ['Krom', '#f2f5f8'], bakir: ['Bakır', '#b4703c'], turkuaz: ['Turkuaz', '#19a7a0'], mor: ['Mor', '#6a3aa8'], yakut: ['Yakut', '#a3122a'], buz: ['Buz', '#9fd3ea'], zumrut: ['Zümrüt', '#0b7a4b'], gece: ['Gece mavisi', '#16305e'], gul: ['Gül kurusu', '#c98a92'], kehribar: ['Kehribar', '#d98a14'], hardal: ['Hardal', '#b8931f'], beyaz: ['Fildişi', '#efe7d6'] },
  boya: { mat: ['Mat boya', 'mat'], sedef: ['Sedefli boya', 'sedef'], metalik: ['Metalik boya', 'metalik'], album: ['Gün doğumu boyası', 'album'] },
  korna: { cift: ['Çift havalı korna', 'cift'], gemi: ['Gemi düdüğü', 'gemi'], tren: ['Tren düdüğü', 'tren'], ezgi: ['Ezgili korna', 'ezgi'] },
  desen: { kilim: ['Kilim', 'kilim'], dag: ['Dağ', 'dag'], gunes: ['Gün batımı', 'gunes'], kanat: ['Kanat', 'kanat'], yildiz: ['Yıldızlar', 'yildiz'], kar: ['Kar tanesi', 'kar'] },
};
export const kozAd = k => { const [t, i] = k.split(':'); return `${KOZ[t][i][0]}${t === 'jant' ? ' jant' : t === 'desen' ? ' dorse deseni' : ''}`; };
export const kozVar = k => !!S.koz[k];
function kozVer(k) { if (S.koz[k]) return false; S.koz[k] = Math.round(S.t); return true; }

/* ---- Günün işi ve seri (telefonun gerçek günüyle döner) ---- */
export const bugun = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
const dun = () => bugun(new Date(Date.now() - 864e5)), SERI = ['desen:kilim', 'jant:krom', 'korna:cift', 'boya:mat', 'jant:bakir', 'desen:kanat', 'boya:metalik', 'jant:kehribar', 'korna:ezgi', 'desen:yildiz', 'jant:hardal'];
export const seriOdul = () => SERI.find(k => !S.koz[k]);
const GUN = {
  del: { x: g => `${g.n} yük teslim et`, v: () => S.st.del }, km: { x: g => `Filonla ${g.n.toLocaleString('tr-TR')} km yap`, v: () => S.st.km }, pass: { x: g => `Sürüşte ${g.n} araç solla`, v: () => S.st.pass },
  yildiz: { x: () => 'Bir sürüşü üç yıldızla bitir', v: () => S.st.uc || 0 }, hag: { x: g => g.n > 1 ? `${g.n} kez pazarlıkla fiyat yükselt` : 'Bir yükün fiyatını pazarlıkla yükselt', v: () => S.st.hag }, vakit: { x: g => `${g.n} yükü gününde yetiştir`, v: () => S.st.del - S.st.late },
  getir: { x: g => `${CITY[g.c].n} çıkışlı bir yük taşı`, v: g => S.vic?.[g.c] || 0 }, gotur: { x: g => `${CITY[g.c].n} şehrine yük götür`, v: g => S.vis[g.c] || 0 },
};
export const isYazi = g => GUN[g.k].x(g), isOran = g => clamp(GUN[g.k].v(g) - g.b, 0, g.n);
export function gunKontrol() {
  const d = bugun(); if (S.gun?.d !== d) {
    const bos = S.gun && !S.gun.ok && S.gun.d; if (S.seri.son && S.seri.son !== dun() && S.seri.son !== d) { if (S.seri.kor && S.seri.son === bugun(new Date(Date.now() - 2 * 864e5))) { S.seri.kor = 0; S.seri.son = dun(); S.seri.kurtar = 1; } else S.seri = { n: 0, son: 0, kor: S.seri.kor }; }
    const n = S.trucks.length, t = pick(S.trucks), yer = il(t.job ? t.job.to : t.city), K = ['del', 'pass', 'km', 'vakit', ...(S.st.del > 2 ? ['hag', 'yildiz', 'gotur', 'getir', 'gotur'] : [])], k = K.filter(q => q !== S.gun?.k && !(S.is && q === 'hag'))[ri(0, K.length - (S.is ? 3 : 2))] || 'del', g = { d, k, n: 1 };
    if (k === 'del' || k === 'vakit') g.n = clamp(Math.round(1 + n * .7), 1, 9); if (k === 'km') g.n = clamp(n, 1, 12) * 900; if (k === 'pass') g.n = pick([15, 25, 35]); if (k === 'hag') g.n = n > 3 ? 2 : 1;
    if (k === 'getir' || k === 'gotur') { const L = TRC.filter(c => { const l = route(yer, c.id).len; return l > 120 && l < 750; }); g.c = pick(L).id; const o = k === 'gotur' ? makeOffer(yer, t.tr, null, g.c) : makeOffer(g.c, t.tr); o.exp = S.t + 200; S.offers.push(o); }
    g.b = GUN[k].v(g); g.r = Math.round((S.is ? 5000 : 11000) * kat() / 1000) * 1000; S.gun = g; void bos; bus.change();
  }
  const g = S.gun; if (!g.ok && isOran(g) >= g.n) { g.ok = 1; S.seri.n = (S.seri.n % 7) + 1; S.seri.son = d; S.seri.top = (S.seri.top || 0) + 1; if (S.seri.n === 1 && S.seri.top % 7 === 1) S.seri.kor = 1; bus.gun?.(g); bus.change(); } return g;
}
export function gunAl() { const g = S.gun; if (!g?.ok || g.al) return null; g.al = 1; pay(g.r, 'diger'); sezonPuan(60); let k = null; if (S.seri.n === 7) { k = seriOdul(); if (k) kozVer(k); else pay(g.r * 3, 'diger'); } bus.change(); return { m: g.r, k }; }

/* ---- 30 günlük sezon: takvim ayıyla döner ---- */
export const AYLIK = [
  ['Ayaz sezonu', '#8fc7e4', 'jant:buz', 'desen:kar', 'korna:tren', 'boya:sedef'], ['Hamsi sezonu', '#5b8fb0', 'jant:turkuaz', 'korna:gemi', 'desen:dag', 'boya:sedef'], ['Bahar yolları', '#7fae5a', 'jant:zumrut', 'desen:kanat', 'korna:cift', 'boya:metalik'], ['Lale zamanı', '#c65a7a', 'jant:gul', 'desen:kilim', 'korna:ezgi', 'boya:sedef'],
  ['Yayla yolu', '#6fa04c', 'jant:zumrut', 'desen:dag', 'korna:tren', 'boya:mat'], ['Hasat sezonu', '#d9a93a', 'jant:hardal', 'desen:gunes', 'korna:ezgi', 'boya:metalik'], ['Sıcak asfalt', '#d9682a', 'jant:kehribar', 'desen:gunes', 'korna:gemi', 'boya:mat'], ['Fındık sezonu', '#a8743c', 'jant:bakir', 'desen:kilim', 'korna:cift', 'boya:metalik'],
  ['Bağ bozumu', '#8a3a5e', 'jant:yakut', 'desen:yildiz', 'korna:ezgi', 'boya:sedef'], ['Sarı yapraklar', '#c98a2a', 'jant:kehribar', 'desen:kanat', 'korna:tren', 'boya:mat'], ['Lodos sezonu', '#5a7a92', 'jant:gece', 'desen:dag', 'korna:gemi', 'boya:sedef'], ['Yıl sonu telaşı', '#b8322a', 'jant:yakut', 'desen:kar', 'korna:cift', 'boya:sedef'],
];
export const KADEME = 20, KP = 100; const ayNo = (d = new Date()) => d.getFullYear() * 100 + d.getMonth() + 1;
export const sezonAy = () => AYLIK[S.sz.ay % 100 - 1]; export const sezonGun = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1; };
export const kademeOdul = i => { const A = sezonAy(), z = { 5: A[2], 10: A[3], 15: A[4], 20: A[5] }[i]; if (z && (!S.koz[z] || S.sz.v?.[i])) return { k: z }; return { m: Math.round((6000 + i * 1800) * kat() * (S.is ? .3 : 1) * (z ? 4 : 1) / 1000) * 1000 }; };
export const kademe = () => Math.min(KADEME, Math.floor(S.sz.p / KP));
export function sezonKontrol() { const a = ayNo(); if (S.sz.ay !== a) { const e = S.sz.p > 0 ? { ...S.sz } : null; S.sz = { ay: a, p: 0, al: 0, v: {} }; if (e) bus.sezon30?.(e); } }
export function sezonPuan(n) { sezonKontrol(); const k = kademe(); S.sz.p += n; if (kademe() > k) bus.kademe?.(kademe()); }
export function kademeAl() { if (S.sz.al >= kademe()) return null; const i = ++S.sz.al, o = kademeOdul(i); if (o.k) { S.sz.v[i] = 1; kozVer(o.k); } else pay(o.m, 'diger'); bus.change(); return { i, ...o }; }

/* ---- Haftalık lig ---- */
export const KUME = ['Mahalle ligi', 'İl ligi', 'Bölge ligi', 'Türkiye ligi', 'Avrupa ligi'];
const RAK = [['Poyraz Lojistik', '#2f7fb8'], ['Kuzey Yıldızı', '#1b3f7a'], ['Akrep Nakliyat', '#7a2f8a'], ['Toros Ekspres', '#b8622a'], ['Ege Rüzgârı', '#1a9a8c'], ['Demir Yumruk', '#5a626b'], ['Altın Boynuz', '#c79a2c'], ['Sultan Taşımacılık', '#a3122a'], ['Marmara Filosu', '#2c8f4e'], ['Anka Lojistik', '#d9682a'], ['Yedi Tepe', '#8a5a3a'], ['Bozkurt Nakliyat', '#3a4a5a'], ['Kervan Ekspres', '#a8842a'], ['Beyaz Gelincik', '#c65a7a']];
export function ligKur(k = 0) { const A = [...RAK].sort(() => R() - .5).slice(0, 7); S.lig = { k, p: 0, baz: S.lig?.baz || 9, R: A.map(([n, c]) => ({ n, c, p: 0, g: .7 + R() * .6 })) }; }
export function ligPuan(n) { if (!S.lig) ligKur(); S.lig.p += n; }
export function ligGun() { if (!S.lig) ligKur(); const f = [.72, .86, .98, 1.08, 1.18][S.lig.k]; for (const r of S.lig.R) r.p += Math.max(0, S.lig.baz * f * r.g * (.3 + R() * 1.4)); }
export const ligSira = () => [...S.lig.R, { n: S.name, p: S.lig.p, me: 1 }].sort((a, b) => b.p - a.p);
export function ligHafta() { const L = S.lig, s = ligSira(), i = s.findIndex(r => r.me), k0 = L.k; L.baz = clamp(L.baz * .6 + L.p / 7 * .4, 4, 400); const m = L.p > 0 && i < 3 ? Math.round([30, 18, 10][i] * (k0 + 1) ** .6 * kat() * (S.is ? .12 : .6)) * 1000 : 0; if (m) pay(m, 'diger'); if (i < 3 && L.p > 0) sezonPuan(40 - i * 10); const k = clamp(k0 + (i < 2 && L.p > 0 ? 1 : i > 5 ? -1 : 0), 0, 4); if (k0 === 4 && i === 0) S.st.sampiyon = (S.st.sampiyon || 0) + 1; const r = { i: i + 1, m, k0, k, s: s.slice(0, 3).map(q => q.n) }; ligKur(k); S.ligSon = r; return r; }

/* ---- Eski kamyon avı ---- */
export const KLASIK = [
  { id: 'dodce', n: 'Dodçe AS 950', y: 1985, cab: 'burun', yer: 58, yt: 'Divriği’de bir hangarda, 32 yıllık tozun altında', x: 'Sahibi askerden dönecek oğluna saklamış. Oğlan denizci olmuş, kamyon tavuklara kalmış.', p: 85e3, renk: '#d08a2a' },
  { id: 'fort', n: 'Fort D 1210', y: 1983, cab: 'kargo', yer: 1, yt: 'Kozan’da bir portakal bahçesinin dibinde', x: 'Üç kuşak narenciye çekmiş. Kasasında hâlâ kurumuş portakal yaprağı var.', p: 120e3, renk: '#2f7fb8' },
  { id: 'bemce', n: 'Bemce 520', y: 1989, cab: 'fatih', yer: 42, yt: 'Ereğli’de bir değirmenin arkasında', x: 'Değirmenci, “O çalışırsa ben de çalışırım” deyip ikisini aynı gün bırakmış.', p: 140e3, renk: '#a3122a' },
  { id: 'mersedo', n: 'Mersedo 1632', y: 1978, cab: 'burun', yer: 44, yt: 'Darende’de bir kerpiç duvarın ardında', x: 'Almanya’dan kendi yolunu bulup gelmiş. Ruhsatı hâlâ torpidoda, Almanca.', p: 180e3, renk: '#1f6b4a' },
  { id: 'volva', n: 'Volva F 12', y: 1984, cab: 'volvaEski', yer: 61, yt: 'Trabzon’un üstünde bir yaylada', x: 'Yaylaya nasıl çıktığını kimse hatırlamıyor. Nasıl ineceğini de kimse düşünmemiş.', p: 220e3, renk: '#eceae2' },
  { id: 'magnom', n: 'Renolt Magnom, ilk seri', y: 1991, cab: 'magnom', yer: 121, yt: 'Lyon’da kapanmış bir nakliyeci deposunda', x: 'Fabrikadan çıkan ilk yüz araçtan biri. Koltuğunda bir şoförün 28 yıllık çukuru duruyor.', p: 460e3, ab: 1, renk: '#c8c23a' },
  { id: 'skanya', n: 'Skanya 141 V8', y: 1977, cab: 'volvaEski', yer: 165, yt: 'Göteborg’da bir balıkçı ambarında', x: 'Kuzey Denizi tuzu kaportayı yemiş ama motoru bir türlü susturamamışlar.', p: 520e3, ab: 1, renk: '#d9682a' },
  { id: 'kenvort', n: 'Kenvort “Konvoy”', y: 1976, cab: 'amerika', yer: 119, yt: 'Rotterdam’da unutulmuş bir konteynerde', x: 'Bir film için getirilmiş, film yarım kalmış. Kapısında hâlâ sahte plaka duruyor.', p: 740e3, ab: 1, renk: '#1b3f7a' },
];
const PARCA = { Motor: ['Silindir kapağı', 'Mazot pompası', 'Radyatör'], Şasi: ['Arka aks', 'Makas takımı', 'Şaft'], Kaporta: ['Ön tampon', 'Kaput', 'Sol kapı', 'Ön ızgara', 'Far takımı'] };
/* Kabindeki marka ve model yazısı */
export const rozetOf = k => { const [mk, ...r] = k.n.split(',')[0].replace(/[“”]/g, '').split(' '); return { mk, sr: r.join(' ') }; };
export const klasikOf = e => KLASIK.find(k => k.id === e.id), kalan = e => e.P.filter(p => !p.ok), ipucu = e => kalan(e).slice(0, 2);
export function soylenti() { const A = KLASIK.filter(k => !S.esk.some(e => e.id === k.id) && (!k.ab || S.ab)); if (!A.length) return null; const k = A[0], ok = new Set([k.yer]), P = []; for (const g in PARCA) for (const n of PARCA[g]) { const L = Object.values(CITY).filter(c => !ok.has(c.id) && c.pop >= 2 && (c.id < 100 || (S.ab && c.reg === 'AV' && R() < .3))); const c = pick(L).id; ok.add(c); P.push({ g, n, c, ok: 0 }); } const e = { id: k.id, d: 0, P, r: k.renk }; S.esk.push(e); note(`Söylenti: ${k.yt} bir ${k.n} varmış`); bus.klasik?.({ e, k }); return e; }
export function klasikAl(e) { const k = klasikOf(e); if (e.d || S.cash < k.p) return false; pay(-k.p, 'diger'); e.d = 1; note(`${k.n} hurdası merkeze çekildi`); bus.change(); return true; }
export const parcaUcret = e => Math.round(klasikOf(e).p * .07 / 500) * 500;
export function parcaBul(c) { c = il(c); for (const e of S.esk) if (e.d === 1) { const p = ipucu(e).find(p => p.c === c); if (p) { const u = parcaUcret(e); pay(-u, 'diger'); p.ok = 1; sezonPuan(15); note(`${klasikOf(e).n}: ${p.n} ${CITY[c].n} şehrinde bulundu`); bus.parca?.({ e, p, u, k: klasikOf(e), son: !kalan(e).length }); } } }
export const boyaUcret = e => Math.round(klasikOf(e).p * .55 / 1000) * 1000;
export function klasikBoya(e, renk) { const u = boyaUcret(e); if (e.d !== 1 || kalan(e).length || S.cash < u) return false; pay(-u, 'diger'); e.d = 2; e.r = renk; e.t = Math.round(S.t); S.rep = clamp(S.rep + 5, 0, 100); sezonPuan(120); note(`${klasikOf(e).n} müzeye girdi`); bus.change(); return true; }
export const muzeGelir = () => S.esk.filter(e => e.d === 2).reduce((a, e) => a + Math.round(klasikOf(e).p * .045 / 500) * 500, 0);
export const pasOran = e => e.d === 2 ? 0 : .35 + .65 * kalan(e).length / e.P.length;

/* ---- Şoför ustalığı ---- */
export const USTA = { yakit: ['Rampa ustası', 'Yakıt −%5'], hiz: ['Kestirme bilir', 'Yolda %4 hızlı'], titiz: ['Eli hafif', 'Kondisyon ve lastik %20 az yıpranır'], gumruk: ['Gümrükte ahbabı var', 'Sınır sırası yarıya iner'], sevilen: ['Müşterinin gözdesi', 'Teslimde itibar fazladan artar'], sakin: ['Soğukkanlı', 'Kaza ve arıza ihtimali %30 az'] };
export const soforLv = d => Math.min(12, Math.floor(Math.sqrt((d.km || 0) / 1800)));
export function soforYol(d, km) { const a = soforLv(d); d.km = (d.km || 0) + km; const b = soforLv(d); if (b > a) { d.sk = Math.min(98, d.sk + 1); d.eco = Math.min(98, d.eco + 1); d.care = Math.min(98, d.care + 1); if (b % 3 === 0 && !d.me) { const L = Object.keys(USTA).filter(k => !d.pk?.includes(k)).sort(() => R() - .5).slice(0, 3); if (L.length) { d.sec = L; bus.usta?.(d); } } } }
export function ustaSec(d, k) { d.pk = [...(d.pk || []), k]; delete d.sec; bus.change(); }
export const has = (d, k) => !!d?.pk?.includes(k);
export function yeniHikaye(d) { const A = ARC[d.arc]; if (d.as >= A.length) { d.bit = [...(d.bit || []), d.arc]; const L = Object.keys(ARC).filter(k => !d.bit.includes(k)); if (L.length) { d.arc = pick(L); d.as = 0; d.an = ri(9, 15); } } }

/* ---- Sen yokken: gerçek 1 saat, oyunda 8 saat eder; en çok 3 gün ---- */
export const YOK_HIZ = 8, YOK_SINIR = 72;
export function yokken(ms) {
  const h = Math.min(YOK_SINIR, ms / 36e5 * YOK_HIZ); if (h < 1.5 || S.over) return null; const c0 = S.cash, d0 = S.st.del, k0 = S.st.km, m0 = S.mgr, neg = S.neg, au = S.trucks.map(t => t.auto), b0 = { ...bus }, L0 = S.log.length ? S.log[0] : null, son = [];
  for (const k in bus) bus[k] = () => {}; bus.hold = () => false; S.mgr = true; S.gec = 1; for (const t of S.trucks) t.auto = true;
  try { for (const t of S.trucks) if (!t.job && !t.till && t.drv) autoSend(t); advance(h); } catch (e) { console.error(e); }
  Object.assign(bus, b0); S.mgr = m0; delete S.gec; S.trucks.forEach((t, i) => { t.auto = au[i] ?? false; }); S.neg = Math.min(neg, S.neg);
  for (const l of S.log) { if (l === L0) break; son.push(l.x); } const m = Math.round((S.cash - c0) / 100) * 100, q = { m: Math.max(0, m), n: S.st.del - d0, km: Math.round(S.st.km - k0), h: Math.round(h), L: son.slice(0, 6), yol: S.trucks.filter(t => t.job).length }; S.cash = c0; if (S.yok) { q.m += S.yok.m; q.n += S.yok.n; q.km += S.yok.km; } S.yok = q; return q;
}
export function yokAl() { const q = S.yok; if (!q) return 0; S.yok = null; if (q.m) pay(q.m, 'nav'); bus.change(); return q.m; }
/* Bildirim için: yoldaki araçların tahmini varışı (gerçek milisaniye) */
export function varislar() { return S.trucks.filter(t => t.job && t.rt && (t.ph === 'yolda' || t.ph === 'boş git')).map(t => { const km = t.rt.len - t.pos, sur = km / 68, h = sur + Math.floor((sur + (t.dr || 0)) / 9) * 11 + Math.floor(sur / 4.5) * .75 + Math.max(0, (t.till || 0) - S.t) + Math.max(0, (t.rest || 0) - S.t); return { p: t.plate, c: CITY[t.ph === 'yolda' ? t.job.to : t.job.from].n, yuk: t.job.p, ms: h / YOK_HIZ * 36e5, dolu: t.ph === 'yolda' }; }).filter(v => v.dolu).sort((a, b) => a.ms - b.ms); }

/* ---- İkinci nesil ---- */
export const DEVIR = { lv: 7, del: 250 };
export const devirSart = () => [['Nakliyat holdingi unvanı', level() >= DEVIR.lv], [`${DEVIR.del} teslimat`, S.st.del >= DEVIR.del], ['Rıfat Usta’ya borç yok', !S.senet.left], ['Avrupa taşıma yetkisi', S.ab]];
export const MIRAS = { isim: ['Babanın adı', 'İtibar 70 ile başlar, müşteriler ilk günden iyi öder'], kasa: ['Aile kasası', 'İlk kasaya 1.500.000 ₺ eklenir'], ekip: ['Eski tayfa', 'En iyi iki şoförün seninle gelir'] };
export function devret(ad, hq, renk, miras) {
  const e = S; if (e.is) return; const n = (e.nesil || 1) + 1, en = [...e.drivers].filter(d => !d.me && !d.quit).sort((a, b) => b.sk + b.eco + b.care - a.sk - a.eco - a.care).slice(0, 2), s = newGame(e.name, hq, renk, 'normal');
  Object.assign(s, { nesil: n, cocuk: ad, soy: [...(e.soy || []), { ad: e.cocuk || 'Kurucu', gun: Math.round(e.t / 24), del: e.st.del, km: Math.round(e.st.km), kasa: Math.round(e.cash), filo: e.trucks.length }], koz: e.koz, esk: e.esk.map(x => x.d === 2 ? x : { ...x, d: 0 }), roz: e.roz, pas: e.pas, sz: e.sz, seri: e.seri, gun: e.gun, ist: e.ist, alb: e.alb, prjB: e.prjB, prjY: e.prjY, lok: e.lok, lig: null, bina: 1, ab: true, izin: true, chap: e.chap, senet: { left: 0, amt: 0 }, blg: { src: 1 }, kab: e.kab || {} });
  s.drv.best = e.drv.best; s.cash = 900e3 + Math.min(3e6, e.cash * .06) + (miras === 'kasa' ? 1.5e6 : 0); s.rep = miras === 'isim' ? 70 : 58; s.xp = 520; s.st.del = 0; if (miras === 'ekip') for (const d of en) { s.drivers.push({ ...d, id: ++s.uid }); } ligKur(1);
  s.trucks = []; for (const m of ['mann', 'kargo']) { const t = newTruck(m, 'tente', renk, hq); t.say = pick(SAY); t.plate = plate(hq); const d = s.drivers.find(d => !s.trucks.some(q => q.drv === d.id)); t.drv = d?.id || null; s.trucks.push(t); } S.cands = S.cands || []; s.log = []; note(`${ad} direksiyona geçti. ${n}. nesil ${CITY[hq].n} şehrinde başladı.`); fillOffers(); setState(s); bus.change(); return s;
}

/* Teslimatta, her gün ve her hafta çalışan kancalar */
export function teslim(j, gec) { S.vic ??= {}; S.vic[il(j.from)] = (S.vic[il(j.from)] || 0) + 1; const p = 10 + j.km / 80 + (gec ? 0 : 5); ligPuan(p); sezonPuan(Math.round(6 + j.km / 160)); parcaBul(j.to); parcaBul(j.from); if (S.st.del === 5 || (S.st.del > 5 && S.st.del - (S.eskSon || 5) >= 9 && S.esk.filter(e => e.d < 2).length < 3 && R() < .3)) { S.eskSon = S.st.del; if (!S.is) soylenti(); } }
export function kurBos(s) { s.koz ??= {}; s.seri ??= { n: 0, son: 0, kor: 1 }; s.sz ??= { ay: ayNo(), p: 0, al: 0, v: {} }; s.esk ??= []; s.bina ??= s.trucks.length > 7 ? 2 : s.trucks.length > 2 ? 1 : 0; s.nesil ??= 1; s.up.lojman ??= 0; s.tak ??= []; s.gn ??= 0; return s; }
export { yd };
