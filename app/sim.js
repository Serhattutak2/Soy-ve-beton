// Oyun kuralları. Ekranla işi yok; Node içinde de çalışıp test edilebilir.
import { CITY, ADJ, EDGES, TRAILER, MODEL, PROD, GENEL, SHIPPER, LEVEL, SAY, NAMES, SUR, WOMEN, TRAIT, RIVAL, EVENT, CHAP, CHAP3, REG, REGX, TRC, GATE, ESKI, TUN, UP, SEZON, ARC, HAMLE, DRIVE, FIRMA, SHIPEU, SEK, TEL, ZOR, yd, il, IL_ILCE } from './data.js';
import { ROZET, GOREV } from './metin.js';
import * as SK from './surek.js';
import * as SR from './sirket.js';
import * as S2 from './sirket2.js';
import * as SZ from './soz.js';
import { kurH } from './hikaye.js';
import * as KP from './kaptan.js';
import { mezatKur, saglam, tamirTop } from './mezat.js';
import * as MS from './meslek.js';
import * as PY from './piyasa.js';

export const START = new Date(2026, 3, 6, 7);
export let S = null;
export const setState = s => { S = s; };
export const bus = { toast() {}, event() {}, change() {}, sound() {}, over() {}, level() {}, chapter() {}, tender() {}, story() {}, move() {}, season() {}, call() {}, gun() {}, kademe() {}, sezon30() {}, klasik() {}, parca() {}, usta() {}, pas() {}, badge() {}, task() {}, sinir() {}, hayal() {}, istek() {}, rakip() {}, proje() {}, isTeklif() {}, kovul() {} };

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), rf = (a, b) => a + R() * (b - a), pick = a => a[Math.floor(R() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let uid = 1; const id = () => (uid = Math.max(uid, S?.uid || 0) + 1, S && (S.uid = uid), uid);
export const tl = n => (n < 0 ? '−' : '') + Math.round(Math.abs(n)).toLocaleString('tr-TR') + ' ₺';
export const dateOf = (t = S.t) => new Date(START.getTime() + t * 36e5);
export const month = () => dateOf().getMonth() + 1;
export const hour = () => { const d = dateOf(); return d.getHours() + d.getMinutes() / 60; };
export const level = () => { let l = 0; while (LEVEL[l + 1] && S.xp >= LEVEL[l + 1].xp) l++; return l + 1; };
export const driverOf = t => S.drivers.find(d => d.id === t.drv);
const inSeason = p => { if (!p.s) return true; const m = month(), [a, b] = p.s; return a <= b ? m >= a && m <= b : m >= a || m <= b; };

/* ---- Rota ----
   oto: en hızlı, dev: ücretsiz devlet yolu, alt: başka güzergâh, gemi: Ro-Ro */
const memo = {}, HIZ = { oto: 86, bol: 75, tek: 58, gemi: 37 };
export function route(a, b, mode = 'oto') {
  const key = a + '-' + b + mode; if (memo[key]) return memo[key]; if (a === b) return memo[key] = { a, b, mode, legs: [], len: 0, mot: 0, toll: 0 };
  if (a >= 1000 || b >= 1000) { // ilçeden ilçeye: uçlara il yolu eklenir
    const A = il(a), B = il(b), c = A === B ? { legs: [] } : route(A, B, mode), lf = (q, out) => ({ e: CITY[q].e.i, from: out ? q : il(q), to: out ? il(q) : q, km: CITY[q].e.km, mot: false, fer: false }), legs = [...(a >= 1000 ? [lf(a, 1)] : []), ...c.legs.map(l => ({ ...l })), ...(b >= 1000 ? [lf(b, 0)] : [])]; let len = 0, mot = 0, toll = 0; for (const l of legs) { l.at = len; len += l.km; if (l.mot) mot += l.km; toll += tollOf(l); } return memo[key] = { a, b, mode, legs, len, mot, toll: Math.round(toll) };
  }
  const used = mode === 'alt' ? new Set(route(a, b, 'oto').legs.map(l => l.e)) : null, D = { [a]: 0 }, P = {}, Q = new Set([a]);
  while (Q.size) {
    let u = null; for (const q of Q) if (u === null || D[q] < D[u]) u = q;
    Q.delete(u); if (u === b) break;
    for (const e of ADJ[u]) {
      const v = e.a === u ? e.b : e.a; if (yd(v) && v !== b && !(yd(a) || yd(b))) continue; if (e.fer && mode !== 'gemi') continue;
      const w = D[u] + e.km / HIZ[e.k] * (e.fer ? .04 : mode === 'dev' && e.mot ? 2.6 : used?.has(e.i) ? 2 : mode === 'alt' && e.k === 'tek' ? .9 : 1);
      if (D[v] === undefined || w < D[v]) { D[v] = w; P[v] = [u, e]; Q.add(v); }
    }
  }
  const legs = []; let c = b, len = 0, mot = 0, toll = 0;
  while (c !== a) { const [u, e] = P[c]; legs.unshift({ e: e.i, from: u, to: c, km: e.km, mot: e.mot, fer: e.fer, gate: GATE[e.a + '-' + e.b] }); c = u; }
  for (const l of legs) { l.at = len; len += l.km; if (l.mot) mot += l.km; toll += tollOf(l); }
  return memo[key] = { a, b, mode, legs, len, mot, toll: Math.round(toll) };
}
/* Geçiş ücretleri, 5. sınıf (çekici ve dorse): köprü ve tünel tek seferde, otoyol km başına */
export const KOPRU = { 1: ['Yavuz Sultan Selim ve Kuzey Marmara', 2650], 6: ['Osmangazi Köprüsü', 3720], 20: ['1915 Çanakkale Köprüsü', 5560] };
const OTYL = { 'O-5': 11.2, 'O-21': 4.2, 'O-3': 2.6 }, kmU = l => !l.mot ? 0 : CITY[l.to].reg === 'AV' && CITY[l.from].reg === 'AV' ? .19 * (S?.eur || 55) : yd(l.to) || yd(l.from) ? 6.5 : OTYL[EDGES[l.e].no] || 2.15;
const tollOf = l => l.fer ? 1750 * (S?.eur || 55) : l.mot ? (KOPRU[l.e]?.[1] || 0) + l.km * kmU(l) : 0;
export const YOLAD = { oto: 'En hızlı', dev: 'Ücretsiz yol', alt: 'Diğer güzergâh', gemi: 'Ro-Ro ile' };
export function routes(a, b) { const seen = new Set(), o = []; let best = 0; for (const m of ['oto', 'dev', 'alt', ...(CITY[a].reg === 'AV' || CITY[b].reg === 'AV' ? ['gemi'] : [])]) { const r = route(a, b, m), k = r.legs.map(l => l.e).join(); if (!best) best = r.len; if (seen.has(k) || (r.len > best * 1.7 && m !== 'gemi') || (m === 'gemi' && (!r.legs.some(l => l.fer) || r.len > best * 1.9))) continue; seen.add(k); o.push(r); } return o; }
export const roadNos = r => { const o = []; for (const l of r.legs) { const n = EDGES[l.e].no; if (o.at(-1) !== n) o.push(n); } return [...new Set(o)]; };
export const roadMix = r => { const m = { oto: 0, bol: 0, tek: 0, gemi: 0 }; for (const l of r.legs) m[EDGES[l.e].k] += l.km / r.len; return m; };
export const legAt = (r, pos) => { let l = r.legs[0]; for (const x of r.legs) if (x.at <= pos) l = x; return l; };
export function xyAt(r, pos) {
  if (!r.legs.length) return { x: CITY[r.a].x, y: CITY[r.a].y, an: 0 };
  const l = legAt(r, pos), e = EDGES[l.e]; let k = clamp((pos - l.at) / l.km, 0, 1); const rev = e.a !== l.from; if (rev) k = 1 - k;
  const d = k * e.cum.at(-1); let i = 1; while (i < e.cum.length - 1 && e.cum[i] < d) i++; const p = e.pts[i - 1], q = e.pts[i], f = (d - e.cum[i - 1]) / ((e.cum[i] - e.cum[i - 1]) || 1); let dx = q[0] - p[0], dy = q[1] - p[1]; if (rev) { dx = -dx; dy = -dy; }
  return { x: p[0] + (q[0] - p[0]) * f, y: p[1] + (q[1] - p[1]) * f, an: Math.atan2(dy, dx) };
}

/* ---- Hava: bölge başına ---- */
function rollWeather() {
  const m = month(), win = m === 12 || m <= 2, W = {};
  for (const r in REGX) {
    const cold = { AV: .35, YD: .25, DO: .6, IC: .35, KA: .3, MA: .15, GD: .1, EG: .04, AK: .01 }[r], wet = { AV: .28, YD: .22, KA: .4, MA: .25, EG: .2, DO: .2, AK: .15, IC: .18, GD: .1 }[r], x = R();
    W[r] = win && x < cold ? 'kar' : x < wet * (m >= 6 && m <= 9 ? .4 : 1) ? 'yağmur' : x > .94 ? 'sis' : 'açık';
  }
  if (S.sez?.id === 'karkis') W.DO = W.KA = 'kar'; S.wx = W;
}
export const wxAt = c => S.wx[CITY[c].reg];

/* ---- Yük ilanları ---- */
/* Navlun: taban + km. Km ücretinin bir kısmı mazota bağlı, mazotu birkaç gün geriden izler */
const TABAN = 4950, RATE = f => 15.5 + 19.8 + .31 * (f - 58);
export const navlunKm = () => RATE(S.nf || S.fuel);
const priceFor = (km, f, ton, to, from) => {
  const fame = clamp((S.fame[CITY[from].reg] || 0) / 900, 0, .08), rep = (S.rep - 50) / 100 * .14;
  return Math.round((TABAN + km * RATE(S.nf || S.fuel)) * (S.zk || 1) * (.77 + ton / 100) * (1 + (f - 1) * .7) * (1 + fame + rep + S.up.yikama * .02) / 100) * 100;
};
const sureTahmin = (r, x) => { const d = r.legs.reduce((q, l) => q + (l.fer ? 0 : l.km / HIZ[EDGES[l.e].k] * 1.22), 0), f = r.legs.reduce((q, l) => q + (l.fer ? l.km / 37 : 0), 0); return f + d + Math.floor(d / 4.5) * .75 + Math.floor(d / 9) * 11 + r.legs.filter(l => l.gate).length * 14 + (x ? 10 : 0); };
export function makeOffer(from, forced, dest, hedef) {
  const lv = level(), own = new Set(S.trucks.map(t => t.tr));
  let P = PROD.filter(p => p.from.includes(il(from)) && inSeason(p) && (forced || TRAILER[p.t].lv <= lv + 1));
  let G = GENEL.filter(p => forced || TRAILER[p.t].lv <= lv + 1);
  if (forced) { P = P.filter(p => p.t === forced); G = G.filter(p => p.t === forced); }
  else if (R() < .7) { const a = P.filter(p => own.has(p.t)), b = G.filter(p => own.has(p.t)); P = a; G = b.length ? b : G; }
  const pr = P.length && R() < .65 ? pick(P) : pick(G.length ? G : GENEL);
  const ab = yd(from), out = Object.values(CITY).filter(c => (c.reg === 'YD' && S.izin) || (c.reg === 'AV' && S.ab)), x0 = R(), all = (dest ? Object.values(CITY).filter(c => c.reg === dest) : ab ? (x0 < .6 || !out.length ? TRC : CITY[from].reg === 'AV' ? out.filter(c => c.reg === 'AV') : out) : out.length && lv >= 3 && x0 < (S.ab ? .24 : .15) ? out : TRC).filter(c => c.id !== il(from));
  let to, k = 0, r;
  if (hedef) { to = CITY[hedef]; r = route(from, hedef); } else do {
    let x = R() * all.reduce((s, c) => s + c.pop ** 1.3, 0); for (const c of all) { x -= c.pop ** 1.3; if (x <= 0) { to = c; break; } }
    to ??= all[0]; const Q = IL_ILCE[to.id]; if (Q && R() < .52) to = CITY[pick(Q)]; r = route(from, to.id);
  } while (((r.len < 120 && !dest) || (lv < 3 && r.len > 900)) && k++ < 14);
  const exp = ab || yd(to.id), sz = sezon()?.f(pr, CITY[from].reg, to.reg) || 1, kir = S.kir && S.kir.t > S.t && S.kir.r === CITY[from].reg ? .85 : 1;
  const who = pick(CITY[from].reg === 'AV' ? SHIPEU : SHIPPER), vade = exp ? pick([0, 15, 30]) : pick(lv < 2 ? [0, 0, 0, 0, 7] : [0, 0, 0, 7, 15]); const fz = pr.ton >= 20 && !exp && ['tente', 'damper', 'konteyner'].includes(pr.t) && R() < .1 ? ri(3, 6) : 0, ton = Math.max(4, Math.round(pr.ton * rf(.75, 1.05))) + fz, hot = R() < .12;
  return {
    id: id(), from, to: to.id, p: pr.n, t: pr.t, ton, km: r.len, f: pr.f, hot,
    pay: Math.round(priceFor(r.len, pr.f, ton, to.id, from) * rf(.8, 1.13) * (hot ? 1.16 : 1) * (fz ? 1.14 : 1) * (1 + vade * .0035) * sz * kir * PY.navlun(pr.t, to.reg) * (exp ? 1.42 * S.eur / 55 : 1) / 100) * 100, x: exp ? 1 : 0, sz: sz > 1.1 ? 1 : 0,
    vade, ...(fz ? { fz } : {}), due: Math.round(sureTahmin(r, exp) + (hot ? 12 : 27)), exp: S.t + rf(16, 60), who, hag: 0,
  };
}
const from0 = c => c < 100;
export const sezon = () => S.sez && S.sez.end > S.t ? SEZON.find(z => z.id === S.sez.id) : null;
export function fillOffers() {
  S.offers = S.offers.filter(o => o.exp > S.t || o.con || o.soz && S.soz?.L.some(l => l.id === o.soz));
  const cities = new Set([S.hq, ...S.depots, ...S.trucks.map(t => t.job ? t.job.to : t.city), ...S.trucks.map(t => il(t.job ? t.job.to : t.city))]);
  for (const c of cities) {
    if (c >= 1000) { for (const t of S.trucks.filter(t => (t.job ? t.job.to : t.city) === c)) for (let n = S.offers.filter(o => o.from === c && o.t === t.tr).length; n < 2; n++) S.offers.push(makeOffer(c, t.tr)); continue; }
    const want = 4 + Math.min(3, Math.floor(CITY[c].pop / 3)) + (S.depots.includes(c) ? 3 : 0) + S.up.simsar * 2;
    let have = S.offers.filter(o => o.from === c && !o.con).length;
    // Şehirde duran aracın dorsesine uygun en az iki yük olsun
    for (const t of S.trucks.filter(t => (t.job ? t.job.to : t.city) === c)) for (let n = S.offers.filter(o => o.from === c && o.t === t.tr).length; n < 2; n++) { S.offers.push(makeOffer(c, t.tr)); have++; }
    for (; have < want; have++) { const Q = IL_ILCE[c]?.filter(q => CITY[q].d < 75); S.offers.push(makeOffer(Q?.length && R() < .45 ? pick(Q) : c)); }
    // Yakın şehirler
    for (const e of ADJ[c]) { const v = e.a === c ? e.b : e.a; if (v < 100 && from0(c) && e.km < 260 && S.offers.filter(o => o.from === v).length < 2) S.offers.push(makeOffer(v)); }
  }
  if (S.offers.length > 260) S.offers = S.offers.slice(-260);
}

/* ---- Araç, şoför üretimi ---- */
const L = 'ABCDEFGHKLMNPRSTUVYZ';
export const plate = c => String(c).padStart(2, '0') + ' ' + Array.from({ length: ri(2, 3) }, () => pick([...L])).join('') + ' ' + ri(100, 999);
export function newTruck(m, tr, color, city) {
  return { id: id(), m, tr, color, say: pick(SAY), plate: plate(S.hq), cond: { klasik: 76, ikinci: 84, orta: 95 }[MODEL[m].s] || 100, d2: ['klasik', 'ikinci'].includes(MODEL[m].s) ? 1 : 0, km: Math.round({ klasik: 1.2e6, ikinci: 7.4e5, orta: 2.1e5 }[MODEL[m].s] * rf(.8, 1.2) || 0), tun: {}, liv: 'dalga', rim: '', led: false, bar: false, dirt: 0, las: { klasik: 64, ikinci: 72 }[MODEL[m].s] || 100, mua: (S?.t || 0) + 24 * (MODEL[m].s === 'klasik' ? 190 : 365), d45: 0, city, drv: null, job: null, ph: 'boş', dr: 0, auto: false };
}
export function newDriver() {
  const k = pick(Object.keys(TRAIT)), T = TRAIT[k], b = rf(35, 78), st = d => Math.round(clamp(b + d + rf(-10, 10), 12, 98)), n = pick(NAMES);
  const o = { id: id(), n: n + ' ' + pick(SUR), f: WOMEN.includes(n), k, age: k === 'acemi' ? ri(23, 28) : ri(29, 58), sk: st(T.sk), eco: st(T.eco), care: st(T.care), lo: ri(35, 75), mo: 70, city: pick(TRC).id, face: ri(0, 9999), arc: pick(Object.keys(ARC)), as: 0, an: ri(4, 9) };
  o.w = Math.round((9000 + (o.sk + o.eco + o.care) * 48) * T.w / 100) * 100; return o;
}
export const ZORK = () => ZOR[S.zor] || ZOR.normal;
export function newGame(name, hq, color, zor = 'normal', kar = '') {
  const Z = ZOR[zor];
  S = { v: 5, renk: color, kdv: { h: 0, i: 0, d: 0, son: 0 }, nf: 88, is: null, sek: null, debt: [], vis: {}, fis: [], ab: false, nextTel: 40, up: { tamir: 0, tank: 0, yikama: 0, oda: 0, simsar: 0 }, izin: false, eur: 55, sez: null, kir: null, used: [], drv: { best: {}, day: {} }, uid: 1, name, hq, t: 0, zor, zk: Z.k, pas: {}, ilc: {}, roz: {}, gor: [], yld: 0, cash: Z.c, xp: 0, rep: 50, fuel: 88.4, fuelH: [88.4], trucks: [], drivers: [], cands: [], offers: [], cons: [], tender: null, nextTen: 24 * 9, loan: 0, senet: { left: 20, amt: Z.s }, depots: [], fame: {}, chap: 0, log: [], wk: blank(), weeks: [], day: 0, wx: {}, mgr: false, neg: 0,
    st: { del: 0, km: 0, empty: 0, hag: 0, senet: 0, win: 0, low: 0, late: 0, pass: 0, exp: 0 }, rivals: RIVAL.map(r => ({ n: r.n, reg: r.reg, c: r.c, p: r.p, own: false })), lastEv: -9, kz: 0, kasko: false, bina: 0 }; SK.kurBos(S); SR.kurSirket(S); SK.ligKur(); kurH(SZ.kurS(S2.kur2(S))); KP.kurK(S); PY.kur(S);
  S.drivers.push({ id: id(), me: true, n: 'Sen', k: 'kaptan', age: 34, sk: 62, eco: 60, care: 64, lo: 100, mo: 80, w: 0, face: 7 });
  const t = newTruck('m1924', 'tente', color, hq); t.drv = S.drivers[0].id; S.trucks.push(t);
  if (kar === 'is') { S.cash = { rahat: 40e3, normal: 15e3, zorlu: 5e3 }[zor]; S.senet = { left: 0, amt: Z.s }; MS.basla(); }
  for (let i = 0; i < 5; i++) S.cands.push(newDriver());
  usedLot(); rollWeather(); fillOffers(); makeTasks(); note(S.is ? 'Karadayı Nakliyat’ta işe başladın' : 'Rıfat Usta anahtarı verdi: “Bana 20 senet, sana 20 yıl bereket.”');
  return S;
}
const blank = () => ({ nav: 0, yakit: 0, hgs: 0, maas: 0, tamir: 0, sabit: 0, kdv: 0, borc: 0, tes: 0, diger: 0 });
export function pay(n, k) { S.cash += n; S.wk[k] = (S.wk[k] || 0) + n; MS.kdvGider(n, k); if (k === 'kdv') return; if (k !== 'borc' && k !== 'diger') { S.kz = (S.kz || 0) + n; S.gn = (S.gn || 0) + n; } }
export function note(x) { S.log.unshift({ t: S.t, x }); S.log.length = Math.min(S.log.length, 40); }

/* Eski kayıtları yeni sürüme taşı */
export function migrate(s) {
  if (!s) return s; const b = { up: { tamir: 0, tank: 0, yikama: 0, oda: 0, simsar: 0 }, izin: false, eur: 52, sez: null, kir: null, used: [], drv: { best: {}, day: {} } }; for (const k in b) s[k] ??= b[k]; s.st.exp ??= 0; s.wx.YD ??= 'açık'; s.wx.AV ??= 'açık'; s.sek ??= null; s.debt ??= []; s.vis ??= {}; s.fis ??= []; s.ab ??= false; s.nextTel ??= s.t + 24; s.pas ??= Object.fromEntries(Object.keys(s.vis).map(k => [k, Math.round(s.t)])); s.roz ??= {}; s.ilc ??= {}; s.gor ??= []; s.yld ??= 0; s.zk ??= 1; s.kz ??= 0; s.kasko ??= false; SK.kurBos(s); SR.kurSirket(s); kurH(SZ.kurS(S2.kur2(s))); KP.gocK(s);
  for (const t of s.trucks) { t.m = ESKI[t.m] || t.m; if (!MODEL[t.m]) t.m = 'mann'; t.tun ??= {}; t.liv ??= 'dalga'; t.rim ??= ''; t.dirt ??= .2; t.las ??= 55 + (t.id * 7) % 40; t.mua ??= s.t + 24 * (60 + (t.id * 37) % 290); t.d45 ??= 0; } for (const d of s.drivers.concat(s.cands)) if (!d.me) { d.arc ??= Object.keys(ARC)[d.id % 5]; d.as ??= 0; d.an ??= 4; } if ((s.v || 1) < 2) { if (s.chap > 6) s.chap++; if (s.chap > 14) s.chap += 2; } if ((s.v || 1) < 3) { s.offers = s.offers.filter(o => o.con); s.v = 3; } if (s.v < 4) { const i = CHAP.findIndex(c => c.t === CHAP3[s.chap]); s.chap = i < 0 ? CHAP.findIndex(c => c.t === 'Yolların patronu') + 1 : i; s.offers = s.offers.filter(o => o.con); s.v = 4; } s.is ??= null; s.kdv ??= { h: 0, i: 0, d: 0, son: 0 }; if (s.v < 5) { s.v = 5; s.fuel = 88.4; s.fuelH = [88.4]; s.nf = 88; s.eur = Math.max(s.eur, 55); s.used = []; s.tender = null; s.offers = s.offers.filter(o => o.con); for (const o of s.offers) o.pay = Math.round(o.pay * 1.2 / 100) * 100; for (const c of s.cons) c.pay = Math.round(c.pay * 1.2 / 100) * 100; for (const d of s.debt) d.k ??= 0; for (const t of s.trucks) t.d2 ??= ['klasik', 'ikinci'].includes(MODEL[t.m].s) ? 1 : 0; } return PY.kur(s);
}
/* Haftanın işleri, rozetler, şehir pasaportu */
export function makeTasks() { const L = GOREV.filter(g => !S.is || !['hag', 'mot'].includes(g[0])).sort(() => R() - .5).slice(0, 3), i = Math.min(2, Math.floor(level() / 3)); S.gor = L.map(([k, , n]) => { const g = GOREV.find(q => q[0] === k), b = g[3](S); return { k, n: n[i], b, r: Math.round((S.is ? 4 : [12, 32, 90][i]) * rf(.8, 1.3)) * 1000 }; }); }
export const taskOf = g => { const q = GOREV.find(x => x[0] === g.k); return { t: q[1].replace('{n}', g.n.toLocaleString('tr-TR')), v: Math.max(0, Math.min(g.n, Math.floor(q[3](S) - g.b))) }; };
export function checks() { S.yld = Object.values(S.drv.best).reduce((a, b) => a + b.st, 0); for (const g of S.gor) if (!g.ok && taskOf(g).v >= g.n) { g.ok = 1; pay(g.r, 'diger'); bus.task(taskOf(g).t, g.r); } for (const r of ROZET) if (!S.roz[r[0]] && r[3](S)) { S.roz[r[0]] = Math.round(S.t); bus.badge(r); } }
function stamp(c) { c = il(c); if (S.pas[c]) return; S.pas[c] = Math.round(S.t); const m = yd(c) ? 12000 : S.is ? 800 : 2500; pay(m, 'diger'); let b = 0; const reg = CITY[c].reg, A = Object.values(CITY).filter(q => q.reg === reg); if (A.every(q => S.pas[q.id])) { b = reg === 'AV' ? 900000 : S.is ? 15000 : 150000; pay(b, 'diger'); } bus.pas(c, m, b); }
export const packSave = () => ({ ...S, offers: S.offers.filter(o => o.con) });
/* İkinci el pazarı */
export function usedLot() { S.used = S.used.filter(() => R() < .35); const K = Object.keys(MODEL).filter(k => !['dev', 'elek'].includes(MODEL[k].s) && MODEL[k].lv <= level() + 1); while (S.used.length < 6) { const m = pick(K), c = ri(38, 92), tr = pick(Object.keys(TRAILER).filter(k => TRAILER[k].lv <= level())); S.used.push({ id: id(), m, tr, cond: c, km: Math.round(rf(180, 1300)) * 1000, color: pick(['#c8201f', '#0b56a8', '#f1efe8', '#8b9299', '#22262b', '#2f5d3a', '#e2641b']), p: Math.round((MODEL[m].p * (MODEL[m].s === 'ust' ? .42 + c / 260 : .62 + c / 270) + MS.trp(tr, 1)) * rf(.84, 1.1) / 1000) * 1000, hid: R() < .3 }); } }
export function buyUsed(u) { if (S.cash < u.p || S.trucks.length >= slots() || MS.emanet()?.job) return null; pay(-u.p, 'diger'); if (S.is) MS.ayril(); S.used = S.used.filter(x => x !== u); const t = newTruck(u.m, u.tr, u.color, S.hq); t.d2 = 1; t.km = u.km; t.las = ri(22, 70); t.mua = S.t + 24 * ri(25, 300); t.cond = u.hid ? Math.max(15, u.cond - 28) : u.cond; S.trucks.push(t); const f = S.drivers.find(d => !d.quit && !d.iz && !S.trucks.some(t => t.drv === d.id)); if (f) t.drv = f.id; fillOffers(); chapters(); bus.change(); return [t, u.hid]; }

/* ---- Sefer hesabı ---- */
export const PACE = { sakin: { n: 'Sakin', v: .9, c: .9, r: .55, lim: 9, din: 11 }, normal: { n: 'Kurallı', v: 1, c: 1, r: 1, lim: 9, din: 11 }, bas: { n: 'Bastır', v: 1.13, c: 1.17, r: 1.8, lim: 12, din: 8 } };
export const HARCIRAH = { ic: 1100, dis: 45 }, harcirah = (h, x) => Math.max(1, Math.ceil(h / 24)) * (x ? HARCIRAH.dis * S.eur : HARCIRAH.ic);
const dlim = (t, d, P) => P.lim + (d?.k === 'gece' ? 1 : 0) + (t.tun.kabin ? 1 : 0), molalar = (t, d, pace, dh) => (pace === 'bas' ? 0 : Math.floor(((t.d45 || 0) + dh) / 4.5) * .75) + Math.floor((t.dr + dh) / dlim(t, d, PACE[pace])) * PACE[pace].din;
export const litre = (t, d, pace, loaded) => MODEL[t.m].c * (t.tun.aero ? .94 : 1) * (1 - S.up.tank * .04) * (loaded ? 1 : .72) * (1.18 - (d ? d.eco : 50) / 280) * PACE[pace].c * (1 + (100 - t.cond) / 500) * (SK.has(d, 'yakit') ? .95 : 1) * KP.yakitK(d) / 100;
const speed = (t, d, pace, l, wx) => l.fer ? 37 : HIZ[EDGES[l.e].k] * MODEL[t.m].sp * (.9 + (d ? d.sk : 50) / 500) * PACE[pace].v * (t.tun.motor ? 1.04 : 1) * (SK.has(d, 'hiz') ? 1.04 : 1) * (sezon()?.v || 1) * ((t.tun.lastik ? { kar: .9, sis: .82 } : { kar: .7, yağmur: .9, sis: .82 })[wx] || 1);
const upKm = t => ((3.4 / MODEL[t.m].dur * (330 + MODEL[t.m].p / 17000) / 1000 + 3) * (t.tun.fren ? .75 : 1));
export function quote(t, o, mode = 'oto', pace = 'normal') {
  const d = driverOf(t), r0 = route(t.city, o.from, mode), r = route(o.from, o.to, mode);
  const fl = r.legs.reduce((q, l) => q + (l.fer ? l.km : 0), 0), ep = MODEL[t.m].e ? PY.plan(t, r0, { len: r.len - fl, a: r.a }, pace) : null, fuel = ep ? ep[0] : (r0.len * litre(t, d, pace, false) + (r.len - fl) * litre(t, d, pace, true)) * PY.fiyat(), toll = r0.toll + r.toll, wear = (r0.len + r.len - fl) * upKm(t);
  const hrs = (x) => x.legs.reduce((s, l) => s + l.km / speed(t, d, pace, l, S.wx[CITY[l.to].reg]), 0);
  const av = o.x && o.t !== 'frigo' && r.legs.some(l => CITY[l.to].reg === 'AV'), fh = fl / 37, dh = hrs(r0) + hrs(r) - fh, ml = molalar(t, d, pace, dh), eh = hrs(r) + ml + 1.5 + (av ? hrs(r) / 168 * 40 : 0), h = fh + dh + ml + 5.5 + [...r0.legs, ...r.legs].filter(l => l.gate).length * (SK.has(d, 'gumruk') ? 5 : 9) + (av ? dh / 168 * 40 : 0) + (ep ? Math.max(0, ep[1] * PY.DURAK - ml * .4) : 0), har = harcirah(h, o.x);
  return { r0, r, fuel, toll, wear, har, h, mola: ml, net: o.pay - fuel - toll - wear - har, late: h > o.due + (r0.len ? hrs(r0) + 6 : 2), eh };
}
export const teslimT = (t, o) => S.t + o.due + (t ? route(t.city, o.from).len / 60 : 0) + 3;
export function haggle(o, up) {
  const base = { 8: .8, 15: .55, 25: .28 }[up] + (S.rep - 50) / 200 - o.hag * .25 + S.up.simsar * .05 + KP.yk('pazar') * .06;
  if (R() < base) { o.pay = Math.round(o.pay * (1 + up / 100) / 100) * 100; o.hag++; S.st.hag++; chapters(); return 'ok'; }
  o.hag++; if (R() < up / 60 + o.hag * .12) { S.offers = S.offers.filter(x => x !== o); return 'gitti'; } return 'yok';
}
export function dispatch(t, o, mode, pace) {
  const q = quote(t, o, mode, pace), r0 = q.r0;
  S.offers = S.offers.filter(x => x !== o);
  t.job = { ...o, t1: S.t, bk: r0.len, F: { y: 0, h: 0, s: 0, c: 0, km: 0 }, cost: 0, mode, pace, dl: teslimT(t, o), dmg: 0, ff: 1, ev: 0, pas: 0 };
  t.pos = 0; t.rest = 0; t.gt = 0; t.dock = 0; if (MODEL[t.m].e && !t.em) { const m = PY.doldur(t, t.city); if (m) gid(t, t.job, m, 'yakit', 'y'); }
  if (r0.len) { t.ph = 'boş git'; t.rt = r0; t.nextEv = rf(200, 700); } else { t.ph = 'yükle'; t.till = S.t + 3; t.rt = q.r; t.nextEv = rf(60, 420); }
  bus.change();
}

/* ---- Zaman ---- */
export function advance(h) { while (h > 0 && !S.over && !bus.hold?.()) { const d = Math.min(h, .25); step(d); h -= d; } }
function step(dt) {
  S.t += dt;
  SR.sirketSaat(); for (const t of S.trucks) if (t.job) move(t, dt); else if (t.till && S.t >= t.till) { t.till = 0; t.ph = 'boş'; bus.toast(t.mu ? `${t.plate} muayeneden geçti` : `${t.plate} sanayiden çıktı`); t.mu = 0; bus.change(); }
  const day = Math.floor((S.t + 7) / 24); if (day > S.day) { S.day = day; newDay(); }
}
const loaded0 = t => t.ph === 'yolda';
/* Seferin gideri: emanet tırda işveren öder */
function gid(t, j, n, k, f) { if (t.em) { if (S.is) S.is.gid += n; return; } pay(-n, k); j.cost = (j.cost || 0) + n; if (j.F) j.F[f] += n; if (f !== 'c') MS.karne(t)[f] += n; }
function move(t, dt) {
  const j = t.job, d = driverOf(t);
  if (t.ph === 'yükle' || t.ph === 'boşalt') {
    if (S.t < t.till) return;
    if (t.ph === 'yükle') { t.ph = 'yolda'; j.t0 ??= S.t; t.rt = route(j.from, j.to, j.mode); t.pos = 0; t.nextEv = rf(60, 420); t.city = j.from; bus.change(); } else deliver(t);
    return;
  }
  if (t.till > S.t) return; t.till = 0;
  if (t.rest > S.t) return;
  if (t.rest) { t.rest = 0; if (t.mola) t.mola = 0; else { t.dr = 0; t.ayS = 0; } t.d45 = 0; }
  const l = legAt(t.rt, t.pos); if (l.gate && t.gt !== l.e && t.pos > l.at + l.km * .4) { t.gt = l.e; if (!j.gk && !t.auto && !S.gec && loaded0(t)) { j.gk = 1; note(`${t.plate} ${l.gate} kapısına vardı`); t.till = S.t + 9; bus.sinir({ t, l }); bus.change(); return; } t.till = S.t + rf(5, 13) * (SK.has(d, 'gumruk') ? .5 : 1); note(`${t.plate} ${l.gate} kapısında sıraya girdi`); bus.toast(`${l.gate}: ${Math.round(t.till - S.t)} saat gümrük sırası`, 'warn'); bus.change(); return; } const wx = S.wx[CITY[l.to].reg], loaded = t.ph === 'yolda';
  { const D = dateOf(); if (CITY[l.to].reg === 'AV' && j.t !== 'frigo' && D.getDay() === 0 && D.getHours() < 22 && !l.fer) { t.till = S.t + 22 - D.getHours(); t.pz = 1; note(`${t.plate}: Avrupa’da pazar tır yasağı, 22.00’yi bekliyor`); bus.toast(`${t.plate}: pazar yasağı, 22.00’de devam`, 'warn'); bus.change(); return; } t.pz = 0; }
  const v = speed(t, d, j.pace, l, wx) * (t.manual || 1) * trafik(t, l), km = Math.min(v * dt, t.rt.len - t.pos);
  t.v = v; t.pos += km; if (l.fer) { t.dr = 0; t.rest = 0; if (t.fe !== l.e) { t.fe = l.e; const c = tollOf(l); gid(t, j, c, 'hgs', 'h'); note(`${t.plate} gemiye bindi`); } if (t.pos >= t.rt.len - .01) { t.city = t.rt.b; t.ph = loaded ? 'boşalt' : 'yükle'; t.till = S.t + 2; bus.change(); } return; } t.fe = 0; t.km += km; t.dr += dt; t.d45 = (t.d45 || 0) + dt; t.las = Math.max(1, t.las - km / 1100 * (j.pace === 'bas' ? 1.35 : 1) * (SK.has(d, 'titiz') ? .8 : 1) * (loaded && j.ton > 24 ? 1.12 : 1)); SK.soforYol(d, km); S.st.km += km; if (!loaded) S.st.empty += km;
  if (MODEL[t.m].e) { let b = l.mot ? km * kmU(l) : 0; if (t.pos - km < .01) t.lk = -1; if (t.lk !== l.e) { t.lk = l.e; const K = KOPRU[l.e]; if (K) { b += K[1]; note(`${t.plate}, ${K[0]}: ${tl(K[1])}`); } } if (b) gid(t, j, b, 'hgs', 'h'); if (j.F) j.F.km += km; { const q = MS.karne(t); q.km += km; if (!loaded) q.bos += km; } if (PY.tuket(t, km * PY.kwkm(t, loaded, l.to, j.pace)) && t.pos < t.rt.len - 3) { gid(t, j, PY.yolSarj(t), 'yakit', 'y'); note(`${t.plate} şarj istasyonuna girdi`); bus.change(); return; } } else { let lt = km * litre(t, d, j.pace, loaded), tk = 0; if (!t.em && S.piy.stok > 0) { [lt, tk] = PY.yak(lt); if (tk) { j.cost = (j.cost || 0) + tk; if (j.F) j.F.y += tk; MS.karne(t).y += tk; } } if (t.dep > 0) { const q = Math.min(t.dep, lt); t.dep -= q; lt -= q; } const a = lt * (t.em ? S.fuel : PY.fiyat()) * j.ff * (S.istP ? SR.yakitK(l) : 1) * (MODEL[t.m].y > 2008 && !MODEL[t.m].e ? 1.02 : 1); let b = l.mot ? km * kmU(l) : 0; if (t.pos - km < .01) t.lk = -1; if (t.lk !== l.e) { t.lk = l.e; const K = KOPRU[l.e]; if (K) { b += K[1]; note(`${t.plate}, ${K[0]}: ${tl(K[1])}`); } } gid(t, j, a, 'yakit', 'y'); if (b) gid(t, j, b, 'hgs', 'h'); if (j.F) j.F.km += km; if (!t.em) { const q = MS.karne(t); q.km += km; if (!loaded) q.bos += km; } }
  const P = PACE[j.pace];
  t.cond = Math.max(5, t.cond - km / 1000 * 3.4 / MODEL[t.m].dur * (t.tun.fren ? .75 : 1) * P.r ** .5 * (1.3 - d.care / 160) * (SK.has(d, 'titiz') ? .8 : 1));
  t.dirt = Math.min(1, (t.dirt || 0) + km / (wx === 'açık' ? 9000 : 2600));
  if (!t.manual && R() < dt * .004 * (t.tun.fren ? .75 : 1) * P.r * (1.5 - d.care / 100) * (wx === 'açık' ? 1 : 1.8) * (1 + (100 - t.cond) / 60) * (t.las < 20 ? 1.7 : 1) * (SK.has(d, 'sakin') ? .7 : 1)) breakdown(t); denetim(t, j, d, km, loaded);
  if (t.pos >= t.rt.len - .01) {
    t.city = t.rt.b;
    if (loaded) { t.ph = 'boşalt'; t.till = S.t + 2.5; } else { t.ph = 'yükle'; t.till = S.t + 3; }
    bus.change(); return;
  }
  if (t.till > S.t) return;
  if (t.dr >= dlim(t, d, P)) { t.rest = S.t + P.din; t.mola = 0; t.where = l.to; if (j.pace === 'bas' && R() < .1) ceza(t, 'Takograf denetimi', 9800); }
  else if (j.pace !== 'bas' && t.d45 >= 4.5 && !t.manual) { t.rest = S.t + .75; t.mola = 1; t.where = l.to; }
  else if (t.pos > t.nextEv && !t.manual) { t.nextEv = t.pos + rf(380, 1100) / P.r ** .4; tryEvent(t, l); }
}
/* Şehir trafiği: büyük şehre giriş çıkışta iş saatleri */
const dolu = c => c < 1000 && CITY[c].pop >= 6; export function trafik(t, l) { const D = dateOf(), h = D.getHours() + D.getMinutes() / 60, g = D.getDay(); if (g === 0 || g === 6 || !((h >= 7 && h < 10) || (h >= 16.5 && h < 20))) return 1; const q = t.pos - l.at; return (dolu(l.from) && q < 26) || (dolu(l.to) && l.km - q < 26) ? .45 : 1; }
/* Yol denetimleri: kantar, muayene, kış lastiği */
function ceza(t, ad, m, bek = 0) { if (t.em) { S.is.s = Math.max(0, S.is.s - 4); if (bek) t.till = S.t + bek; bus.toast(`${ad}: cezayı firma ödedi, sicilin düştü`, 'bad'); bus.change(); return; } gid(t, t.job, m, 'diger', 'c'); if (bek) t.till = S.t + bek; note(`${t.plate}, ${ad.toLocaleLowerCase('tr')}: ceza ${tl(m)}`); bus.toast(`${t.plate}, ${ad}: ${tl(-m)}`, 'bad'); bus.change(); }
function denetim(t, j, d, km, dolu) {
  if (j.fz && dolu && (j.kn || 0) < 2 && R() < km / 1000 * .42) { j.kn = (j.kn || 0) + 1; S.rep = clamp(S.rep - 1, 0, 100); ceza(t, 'Kantarda fazla tonaj', 9000 + j.fz * 2600, 2); return; }
  if (t.mua < S.t && !j.mc && R() < km / 1000 * .3) { j.mc = 1; ceza(t, 'Muayenesi geçmiş', 5400, 4); return; }
  const m = month(); if ((m === 12 || m < 4) && !t.tun.lastik && !j.kc && CITY[legAt(t.rt, t.pos).to].reg !== 'AK' && R() < km / 1000 * .09) { j.kc = 1; ceza(t, 'Kış lastiği denetimi', 5900); }
}
export const LASTIK = t => t.tun.lastik ? 385e3 : 330e3, KAPLAMA = 148e3, MUAYENE = 4200;
export function lastikTak(t, kap) { const m = kap ? KAPLAMA : LASTIK(t); if (S.cash < m || t.job || t.till) return false; pay(-m, 'tamir'); MS.karne(t).t += m; t.las = kap ? 55 : 100; t.till = S.t + 3; t.ph = 'sanayi'; bus.change(); return true; }
export function muayene(t) { if (S.cash < MUAYENE || t.job || t.till) return ''; if (t.cond < 50 || t.las < 14) { pay(-MUAYENE / 2, 'diger'); bus.change(); return t.las < 14 ? 'lastik' : 'mekanik'; } pay(-MUAYENE, 'diger'); t.mua = S.t + 24 * 365; t.till = S.t + 4; t.ph = 'sanayi'; t.mu = 1; bus.change(); return 'gecti'; }
export const kaskoPrim = MS.kaskoPrim;
/* Kaza masrafı: kasko varsa dörtte biri cepten çıkar */
export function hasar(n, k = 'tamir') { const m = Math.round(S.kasko ? n * .25 : n); pay(-m, k); return m; }
/* Merkezde gösterilecek uyarılar */
export function uyarilar() {
  const L = []; for (const t of S.trucks) { if (t.em) continue; const ad = t.plate; if (!t.drv) L.push({ t, k: 'sofor', x: `${ad}: şoförü yok`, r: 3 }); if (t.las < 20) L.push({ t, k: 'bakim', x: `${ad}: lastikler bitti`, r: 2 }); if (t.cond < 45) L.push({ t, k: 'bakim', x: `${ad}: bakım istiyor`, r: 2 }); const g = Math.ceil((t.mua - S.t) / 24); if (g < 15) L.push({ t, k: 'bakim', x: g < 0 ? `${ad}: muayenesi geçti` : `${ad}: muayeneye ${g} gün`, r: g < 0 ? 3 : 1 }); }
  if (S.cash < 0) L.push({ k: 'kasa', x: 'Kasa ekside', r: 4 }); return L.sort((a, b) => b.r - a.r);
}
function breakdown(t) {
  const c = Math.round((100 - t.cond) * 340 + rf(6000, 19000)) * (1 - S.up.tamir * .15); if (!t.em) { pay(-c, 'tamir'); MS.karne(t).t += c; } t.till = S.t + rf(3, 8); t.cond = Math.min(100, t.cond + 10);
  note(`${t.plate} yolda kaldı, tamir ${tl(c)}`); bus.toast(t.em ? `${t.plate} arızalandı, tamiri firma ödüyor` : `${t.plate} arızalandı: ${tl(-c)}`, 'bad'); bus.change();
}
function deliver(t) {
  const j = t.job, d = driverOf(t), late = Math.max(0, S.t - j.dl);
  const cut = clamp(late * .02, 0, .4) + j.dmg / 100, W = t.em && S.is ? MS.teslimIs(t, j, late) : null, got = W ? W.top : Math.round(j.pay * (1 - cut)), kdv = W || j.x ? 0 : MS.kdvSat(got);
  if (!W) { const h = harcirah(S.t - (j.t1 ?? S.t), j.x); gid(t, j, h, 'maas', 's'); const q = MS.karne(t); q.n++; q.g += got; if (j.vade) S.debt.push({ n: j.who, a: got + kdv, k: kdv, t: S.t + j.vade * 24 }); else { pay(got, 'nav'); if (kdv) pay(kdv, 'kdv'); } } S.st.del++; S.vis[il(j.to)] = (S.vis[il(j.to)] || 0) + 1; S.vis[il(j.from)] = (S.vis[il(j.from)] || 0) + 1; if (j.to >= 1000) S.ilc[j.to] = 1;
  S.fis.unshift({ a: j.from, b: j.to, p: j.p, pay: got, c: Math.round(j.cost || 0), h: Math.round(S.t - (j.t1 ?? S.t)), pl: t.plate, km: Math.round(j.F?.km || j.km), bk: Math.round(j.bk || 0), ton: j.ton, kd: kdv, vd: j.vade || 0, bt: Math.round(j.pay), gc: Math.round(late), dm: Math.round(j.dmg), w: W, F: j.F && !W ? Object.fromEntries(Object.entries(j.F).map(([k, v]) => [k, Math.round(v)])) : null, ay: W ? 0 : Math.round((j.F?.km || j.km) * upKm(t)) }); S.fis.length = Math.min(20, S.fis.length); if (yd(j.to) || yd(j.from)) S.st.exp++; if (SK.has(d, 'sevilen') && late <= 0) S.rep = clamp(S.rep + .5, 0, 100); story(d); if (j.t === 'lowbed') S.st.low++; if (late > 0) S.st.late++;
  const reg = CITY[j.to].reg, rg = CITY[j.from].reg, xp = 6 + j.km / 60; S.fame[reg] = (S.fame[reg] || 0) + xp / 2; S.fame[rg] = (S.fame[rg] || 0) + xp / 2;
  S.rep = clamp(S.rep + (late > 0 ? -2 - late * .12 : 1 - S.rep / 115) - j.dmg * .1, 0, 100); d.mo = clamp(d.mo + 2, 0, 100); d.sk = Math.min(98, d.sk + .25); d.eco = Math.min(98, d.eco + .15);
  const c = S.cons.find(c => c.id === j.con); if (c) { c.done++; if (c.done >= c.n) { pay(c.bonus, 'nav'); S.rep = Math.min(100, S.rep + 4); S.cons = S.cons.filter(x => x !== c); note(`${c.p} sözleşmesi tamam, prim ${tl(c.bonus)}`); bus.toast(`Sözleşme bitti, prim ${tl(c.bonus)}`, 'good'); } }
  t.job = null; t.ph = 'boş'; t.till = 0; t.city = j.to; t.rt = null; if (W && !S.trucks.includes(t)) S.trucks[0].city = j.to;
  if (d.quit) { S.drivers = S.drivers.filter(x => x !== d); t.drv = null; note(`${d.n} işten ayrıldı`); bus.toast(`${d.n} anahtarı bırakıp gitti`, 'bad'); }
  KP.teslimK(t, j); S2.teslim2(t, j, d, late > 0); SZ.teslimS(t, j, d, late > 0); stamp(j.to); SK.teslim(j, late > 0); bus.sound('cash'); bus.toast(`${CITY[j.to].n}: ${j.p} teslim, ${W ? `ücretin +${tl(got)}` : j.vade ? `${tl(got)} ${j.vade} gün vadeli` : `+${tl(got)}`}${late > 0 ? ' (gecikme kesintisi)' : ''}`, late > 0 ? 'warn' : 'good');
  const l0 = level(); if (!W) S.xp += xp; if (level() > l0) { bus.level(level()); note(`Yeni unvan: ${LEVEL[level() - 1].n}`); }
  chapters(); fillOffers(); if (S.mgr && t.auto) autoSend(t); bus.change();
}
export function autoSend(t) {
  if (!driverOf(t) || t.job || t.till || t.hs) return; if (t.las < 18 && (lastikTak(t) || lastikTak(t, 1))) return; if (t.cond < 45) return repair(t); if (t.mua - S.t < 24 * 7 && muayene(t) === 'gecti') return;
  let b = null, bv = 0; for (const o of S.offers) { if (o.t !== t.tr || o.con || !canGo(t, o)) continue; if (route(t.city, o.from).len > (o.soz ? 1300 : 300)) continue; const q = quote(t, o); if (q.late && !o.soz) continue; const v = q.net / q.h + (o.soz ? 9000 : 0); if (v > bv) { bv = v; b = o; } }
  if (b) dispatch(t, b, 'oto', 'normal');
}
export const repCost = t => Math.round((100 - t.cond) * (330 + MODEL[t.m].p / 17000) * (1 - S.up.tamir * .15) / 100) * 100 + (t.cond < 100 ? 1500 : 0);
export const washCost = () => S.up.yikama ? 0 : 1800;
export function wash(t) { if (S.cash < washCost()) return false; pay(-washCost(), 'diger'); t.dirt = 0; return true; }
export function tune(t, k) { if (t.tun[k] || S.cash < TUN[k].p) return false; pay(-TUN[k].p, 'diger'); t.tun[k] = 1; bus.change(); return true; }
export function upgrade(k) { const l = S.up[k], c = UP[k].p[l]; if (!c || S.cash < c || l > S.bina) return false; pay(-c, 'diger'); S.up[k]++; fillOffers(); bus.change(); return true; }
export const IZIN = 420e3; export function permit() { if (KL.k || S.izin || S.cash < IZIN) return false; pay(-IZIN, 'diger'); S.izin = true; S.offers = S.offers.filter(o => o.con || o.soz); fillOffers(); note('TIR karnesi ve C2 belgesi alındı'); bus.change(); return true; }
export function repair(t) { const c = repCost(t); if (S.cash < c || t.job) return false; pay(-c, 'tamir'); MS.karne(t).t += c; t.cond = 100; t.ar = null; t.dirt = 0; t.till = S.t + 6; t.ph = 'sanayi'; bus.change(); return true; }

/* ---- Yol olayları ---- */
const inWinter = c => S.wx[CITY[c].reg] === 'kar';
function tryEvent(t, l) {
  const d = driverOf(t), can = EVENT.filter(e => !e.w || (e.w === 'yuk' && t.ph === 'yolda') || (e.w === 'eski' && t.cond < 65) || (e.w === 'sofor' && !d.me) || (e.w === 'kis' && inWinter(l.to)) || (e.w === 'yagmur' && S.wx[CITY[l.to].reg] === 'yağmur') || (e.w === 'dis' && (yd(l.to) || yd(l.from))) || ((e.w === 'frigo' || e.w === 'tente') && t.tr === e.w && t.ph === 'yolda')).filter(e => !(t.tun.takip && ['hirsiz', 'elden'].includes(e.id)) && !(e.id === 'kaza' && CITY[l.to].reg === 'YD'));
  if (d.me) can.splice(0, can.length, ...can.filter(e => !['cay'].includes(e.id)));
  const e = pick(can.filter(e => e.id !== S.lastId)); S.lastId = e.id;
  const rv = pick(S.rivals.filter(r => !r.own)) || { n: 'Rakip' };
  const cargo = t.job.p, f = x => x.replaceAll('{s}', d.me ? 'Direksiyondaki sen' : d.n.split(' ')[0]).replaceAll('{k}', CITY[l.to].n).replaceAll('{p}', t.plate).replaceAll('{l}', cargo).replaceAll('{r}', rv.n);
  const x = d.me ? (ME[e.id] || e.x) : e.x;
  const ev = { e, t, d, title: e.t, x: f(x), f };
  if (S.mgr || (S.trucks.length > 3 && S.t - S.lastEv < 14)) { const k = e.o.findIndex(o => !o.drive), i = k + (d.care > 50 || !e.o[k + 1] ? 0 : 1); const r = choose(ev, i); note(`${t.plate}: ${e.t}. ${r || e.o[i].t}`); return; }
  S.lastEv = S.t; bus.event(ev);
}
const ME = {
  lastik: 'Dorsenin arka lastiği dağıldı, sağa çektin. Stepne var ama yol karanlık.', hararet: '{p} rampada kaynattı. Kaputtan duman çıkıyor.', elden: 'Yol üstündeki bir esnaf iki palet göndermek istiyor. Fatura yok, para peşin.',
  hirsiz: 'Dinlenme tesisinde gece depo kapağını zorlamışlar. Sese uyandın.', yardim: 'Kaputu açık bir araba, içinde çocuklar. El sallıyorlar.', radar: 'Tabelayı geç fark ettin: 104 km/s. Arkanda flaş patladı.', dugun: 'Gelin arabası yolu kesmiş, dikiz aynana havlu bağlıyorlar.',
};
export function choose(ev, i) {
  const { t, d } = ev, o = ev.e.o[i]; if (!t.job || o.drive) return ''; let p = o.p; if (p === 'lo') p = d.lo / 100;
  const ok = p === undefined || R() < p, e = ok ? o.e : o.f;
  if (e.m && t.em && e.m < 0) { if (S.is) S.is.s = Math.max(0, S.is.s - 1); } else if (e.m) { if (S.kasko && e.m < 0 && ['kaza', 'hirsiz', 'cam'].includes(ev.e.id)) hasar(-e.m, 'diger'); else pay(e.m, 'diger'); } if (e.h) t.till = Math.max(S.t, t.till || 0) + e.h; if (e.c) t.cond = clamp(t.cond + e.c, 5, 100);
  if (e.r) S.rep = clamp(S.rep + e.r, 0, 100); if (e.mo) d.mo = clamp(d.mo + e.mo, 0, 100); if (e.lo) d.lo = clamp(d.lo + e.lo, 0, 100);
  if (e.d) KP.zarar(t, e.d); if (e.fuel) t.job.ff = e.fuel; if (e.zam) d.w = Math.round(d.w * e.zam / 100) * 100; if (e.quit) d.quit = true;
  bus.change(); return ok ? (p === undefined ? '' : 'Sorunsuz atlatıldı.') : ev.f(o.ft);
}

/* ---- Günlük ve haftalık işler ---- */
function newDay() {
  S.gn = 0;
  S.fuel = clamp(S.fuel * (1 + rf(-.02, .021)) + (91 - S.fuel) * .012, 62, 128); S.nf = (S.nf || S.fuel) + (S.fuel - (S.nf || S.fuel)) * .16; S.fuelH.push(+S.fuel.toFixed(1)); if (S.fuelH.length > 30) S.fuelH.shift();
  for (const d of S.debt.filter(d => d.t <= S.t)) { const g = FIRMA[d.n] ?? .9; if (!d.late && R() > g) { d.late = 1; d.t = S.t + 24 * ri(5, 12); note(`${d.n} ödemeyi geciktirdi: ${tl(d.a)}`); bus.toast(`${d.n} ödemeyi geciktirdi`, 'bad'); continue; } const got = d.late && R() > g + .35 ? Math.round(d.a * .6) : d.a; S.debt = S.debt.filter(x => x !== d); { const k = Math.min(got, d.k || 0); pay(got - k, 'nav'); if (k) pay(k, 'kdv'); } note(`${d.n} ${got < d.a ? 'borcun ancak bir kısmını' : 'borcunu'} ödedi: ${tl(got)}`); bus.toast(`${d.n} ödedi, +${tl(got)}`, got < d.a ? 'warn' : 'good'); }
  if (S.sek) S.sek.hak = SEK[S.sek.k].hak;
  if (S.t > S.nextTel && !S.mgr && !S.is && S.trucks.length < 9) { const t = pick(S.trucks.filter(t => t.drv)); if (t) { S.nextTel = S.t + 24 * rf(2, 5); const c = t.job ? t.job.to : t.city, o = makeOffer(c, t.tr); o.tel = 1; o.exp = S.t + 60; o.x0 = pick(TEL).replaceAll('{f}', o.who).replaceAll('{y}', o.p.toLocaleLowerCase('tr')).replaceAll('{a}', CITY[c].n).replaceAll('{b}', CITY[o.to].n); bus.call({ o, t }); } }
  S.eur = clamp(S.eur * (1 + rf(-.006, .0078)), 46, 92); PY.gun();
  if (S.sez && S.sez.end <= S.t) { S.sez = null; S.sezN = S.t + 24 * ri(8, 18); } if (!S.sez && S.t > (S.sezN || 24 * 12)) { const L = SEZON.filter(z => (!z.m.length ? R() < .35 : z.m.includes(month())) && z.id !== S.sezL); if (L.length) { const z = pick(L); S.sez = { id: z.id, end: S.t + z.g * 24 }; S.sezL = z.id; if (z.fuel) S.fuel = Math.min(122, S.fuel * z.fuel); S.offers = S.offers.filter(o => o.con || o.soz || R() < .3); rollWeather(); bus.season(z); } }
  if (R() < .5) rollWeather(); SK.ligGun();
  { const D = dateOf(), g = D.getDate(), a = D.getMonth() + 1; if (g === 28 && !S.is) MS.kdvAy(); if (g === 17 && !S.is && [2, 5, 8, 11].includes(a)) { const v = Math.max(0, Math.round(S.kz * .2 / 100) * 100); if (v) { pay(-v, 'diger'); note(`Geçici vergi ödendi: ${tl(v)}`); bus.toast(`Geçici vergi: ${tl(-v)}`, 'warn'); } S.vergi = { t: S.t, v }; S.kz = 0; } if (g === 1 && (a === 1 || a === 7) && !S.is) { const v = S.trucks.length * MS.MTV; pay(-v, 'sabit'); note(`Motorlu taşıtlar vergisi: ${tl(v)}`); bus.toast(`Taşıt vergisi: ${tl(-v)}`, 'warn'); } }
  fillOffers();
  if (S.mgr) for (const t of S.trucks) if (t.auto) autoSend(t);
  for (const c of [...S.cons]) if (S.t > c.dl) { const miss = c.n - c.done, pen = Math.round(miss * c.pay * .35); pay(-pen, 'diger'); S.rep = clamp(S.rep - 6, 0, 100); S.cons = S.cons.filter(x => x !== c); S.offers = S.offers.filter(o => o.con !== c.id); note(`${c.p} sözleşmesi yetişmedi, ceza ${tl(pen)}`); bus.toast(`Sözleşme cezası ${tl(-pen)}`, 'bad'); }
  if (S.tender && S.t > S.tender.exp) S.tender = null;
  if (!S.tender && !S.is && S.t > S.nextTen && level() >= 2) makeTender();
  if (S.day % 7 === 0) newWeek();
  // İflas denetimi
  if (S.cash < 0) { S.neg++; if (S.neg === 2) bus.toast('Kasa ekside. Beş gün içinde toparla, yoksa icra gelir.', 'bad'); if (S.neg > 6) seize(); } else S.neg = 0;
  SR.sirketGun(); S2.gun2(); SZ.gunS(); chapters(); bus.change();
}
function seize() {
  S.neg = 0; const idle = S.trucks.filter(t => !t.job), t = idle.sort((a, b) => sellPrice(b) - sellPrice(a))[0];
  if (S.trucks.length > 1 && t) { const p = Math.max(0, Math.round(sellPrice(t) * .75) - taksitKalan(t)); if (S.tak) S.tak = S.tak.filter(x => x.id !== t.id); S.trucks = S.trucks.filter(x => x !== t); pay(p, 'diger'); note(`İcra ${t.plate} plakalı aracı ${tl(p)} bedelle sattı`); bus.toast(`İcra ${t.plate} aracını sattı`, 'bad'); }
  else if (S.trucks.length <= 1 && S.cash < -60000) { S.over = true; bus.over(); }
}
/* Ödenmeyen taksit: üç kere üst üste kaçarsa araç geri alınır */
function taksitKacti(x) { const t = S.trucks.find(q => q.id === x.id), ad = t ? t.plate : MODEL[x.m].n; x.g = (x.g || 0) + 1; S.rep = clamp(S.rep - 2, 0, 100); if (x.g < 3 || !t || t.job) { bus.toast(`${ad}: taksit ödenemedi (${Math.min(3, x.g)} / 3)`, 'bad'); note(`${ad}: ${x.g}. taksit gecikti`); return; } if (S.trucks.length < 2) { bus.toast('Kiralama şirketi son kez süre verdi', 'bad'); return; } S.tak = S.tak.filter(q => q !== x); S.trucks = S.trucks.filter(q => q !== t); note(`${ad}: ödenmeyen taksitler yüzünden geri alındı`); bus.toast(`${ad} geri alındı`, 'bad'); }
function newWeek() {
  SR.sirketHafta(); S2.hafta2(); SZ.haftaS(); mezatKur();
  let w = 0; for (const d of S.drivers) { w += d.w; { const t = S.trucks.find(t => t.drv === d.id && !t.em); if (t) MS.karne(t).m += d.w * 1.25 + 1020; } if (!d.me) { d.mo = clamp(d.mo - 3 + (S.cash > 0 ? 2 : -10) + S.up.oda * 2 + (S.trucks.find(t => t.drv === d.id)?.tun.kabin ? 3 : 0), 0, 100); if (d.mo < 18 && R() < .5 * (1 - (S.up.lojman || 0) * .25)) { d.quit = true; const t = S.trucks.find(t => t.drv === d.id); if (!t || !t.job) { S.drivers = S.drivers.filter(x => x !== d); if (t) t.drv = null; bus.toast(`${d.n} mutsuzdu, ayrıldı`, 'bad'); } } } }
  if (S.mgr) w += 28000; if (S.sek) w += SEK[S.sek.k].w; if (w) pay(-w, 'maas');
  MS.haftaGider(); { const g = SK.muzeGelir(); if (g) { pay(g, 'diger'); S.rep = clamp(S.rep + .3, 0, 100); } }
  if (S.senet.left && !(S.senet.b > S.t)) { pay(-S.senet.amt, 'borc'); S.senet.left--; S.st.senet += S.cash >= 0 ? 1 : 0; if (!S.senet.left) { note('Rıfat Usta son senedi yırttı'); bus.toast('Son senet ödendi. Kamyon senin.', 'good'); } }
  for (const x of [...(S.tak || [])]) { if (S.cash < x.a) { taksitKacti(x); continue; } x.g = 0; pay(-x.a, 'borc'); if (--x.n <= 0) { S.tak = S.tak.filter(q => q !== x); const t = S.trucks.find(q => q.id === x.id); note(`${t ? t.plate : MODEL[x.m].n}: son taksit ödendi`); bus.toast(`${t ? t.plate : MODEL[x.m].n} artık borçsuz`, 'good'); } }
  if (S.loan > 0) { const i = Math.round(S.loan * .009), a = Math.min(S.loan, Math.max(8000, Math.round(S.loan * .05))); pay(-i - a, 'borc'); S.loan -= a; }
  for (const r of S.rivals) if (!r.own) r.p = clamp(r.p * (1 + rf(-.04, .055)), 10, 220);
  const k = Object.values(S.wk).reduce((a, b) => a + b, 0); S.weeks.push({ ...S.wk, net: k }); if (S.weeks.length > 12) S.weeks.shift(); S.wk = blank();
  usedLot(); if (S.weeks.length % 2 === 0 && level() >= 2) { const a = S.rivals.filter(r => !r.own); if (a.length) { const r = pick(a), h = pick(HAMLE); bus.move({ h, r, b: Object.keys(S.fame).sort((x, y) => S.fame[y] - S.fame[x])[0] || r.reg }); } }
  S.cands = S.cands.filter(() => R() < .4); while (S.cands.length < 6) S.cands.push(newDriver());
  const old = S.gor, lg = SK.ligHafta(); makeTasks(); bus.week?.(S.weeks.at(-1), old, lg);
}

/* ---- İhale ---- */
function makeTender() {
  const lv = level(), own = [...new Set(S.trucks.map(t => t.tr))], P = PROD.filter(p => own.includes(p.t) && inSeason(p) && p.t !== 'lowbed'); if (!P.length) return;
  const p = pick(P), from = pick(p.from); let to, k = 0; do to = pick(TRC.filter(c => c.pop >= 3 && c.id !== from)).id; while ((route(from, to).len > (lv < 4 ? 800 : 1300) || route(from, to).len < 180) && k++ < 30);
  const n = ri(3, 4 + Math.min(10, S.trucks.length * 2)), km = route(from, to).len, fair = Math.round(priceFor(km, p.f, p.ton, to, from) * 1.12 / 100) * 100, days = Math.ceil(n * (km * 2 / 70 + 22) / 24 / Math.max(1, S.trucks.filter(t => t.tr === p.t).length * .8)) + 5;
  const A = S.rivals.filter(r => !r.own).sort(() => R() - .5).slice(0, 3).map(r => ({ n: r.n, bid: Math.round(fair * rf(.86, 1.16) * (r.reg === CITY[from].reg ? .96 : 1) * (r.ort ? 1.08 : (r.g || 0) < -20 ? .95 : 1) / 100) * 100 }));
  S.tender = { id: id(), p: p.n, t: p.t, ton: p.ton, from, to, km, n, days, fair, riv: A, exp: S.t + 72, max: Math.round(fair * 1.25 / 100) * 100, min: Math.round(fair * .7 / 100) * 100 };
  S.nextTen = S.t + 24 * ri(6, 11); bus.tender();
}
export function bid(v) {
  const T = S.tender, all = [...T.riv, { n: S.name, bid: v, me: true, eff: v * (1 - (S.rep - 50) / 600) }].map(b => ({ eff: b.bid, ...b })).sort((a, b) => a.eff - b.eff), win = !!all[0].me;
  if (win) {
    const c = { id: T.id, p: T.p, t: T.t, from: T.from, to: T.to, n: T.n, done: 0, pay: v, dl: S.t + T.days * 24, bonus: Math.round(v * T.n * .08 / 1000) * 1000 }; S.cons.push(c); S.st.win++;
    for (let i = 0; i < T.n; i++) S.offers.unshift({ id: id(), from: T.from, to: T.to, p: T.p, t: T.t, ton: T.ton, km: T.km, f: 1, pay: v, due: Math.round(T.km / 55 + 36), exp: 1e9, who: 'Sözleşmeli', hag: 9, con: T.id });
    note(`İhale kazanıldı: ${T.p}, ${T.n} sefer`);
  }
  S.tender = null; chapters(); bus.change(); return { all, win };
}

/* ---- Alım satım ---- */
export const sellPrice = t => t.hs ? Math.max(60e3, Math.round((saglam(t.m, t.tr) * .92 - tamirTop(t.m, t.hs) * 1.12) / 1000) * 1000) : Math.round((MODEL[t.m].p * (.45 + t.cond / 330) + MS.trp(t.tr, t.d2) * (t.d2 ? .85 : .6)) / 1000) * 1000;
/* Ücretsiz sürümde filo sınırı; 0 ise kilit yok */
export const KL = { k: 0 };
export const slotsTam = () => LEVEL[level() - 1].slot + S.depots.length + SK.binaSlot(), slots = () => KL.k ? Math.min(KL.k, slotsTam()) : slotsTam();
/* Taksitle alış: %30 peşin, kalanı 156 hafta. Aynı anda en çok unvan kadar araç taksitte olabilir */
export const TAKSIT = { pes: .3, h: 156, o: .0068 }, taksitHak = () => level() - (S.tak?.length || 0), pesinat = p => Math.round(p * TAKSIT.pes / 1000) * 1000, haftalik = p => Math.round(p * TAKSIT.o / 100) * 100;
export const taksitOf = t => S.tak?.find(x => x.id === t.id), taksitKalan = t => { const x = taksitOf(t); return x ? Math.round(x.n * x.a * (x.n > 80 ? .74 : .86) / 1000) * 1000 : 0; };
export function buyTruck(m, tr, color, tak, d2) { d2 ??= ['klasik', 'ikinci'].includes(MODEL[m].s) ? 1 : 0; const p = MODEL[m].p + MS.trp(tr, d2), od = tak ? pesinat(p) : p; if (S.cash < od || S.trucks.length >= slots() || (tak && taksitHak() < 1) || MS.emanet()?.job) return null; pay(-od, 'diger'); if (S.is) MS.ayril(); if (MODEL[m].y > 2023) MS.kdvAl(p); const t = newTruck(m, tr, color, S.hq); t.d2 = d2; S.trucks.push(t); if (tak) (S.tak ??= []).push({ id: t.id, m, n: TAKSIT.h, a: haftalik(p) }); const free = S.drivers.find(d => !d.quit && !d.iz && !S.trucks.some(t => t.drv === d.id)); if (free) t.drv = free.id; fillOffers(); chapters(); bus.change(); return t; }
export function sell(t) { pay(sellPrice(t) - taksitKalan(t), 'diger'); if (S.tak) S.tak = S.tak.filter(x => x.id !== t.id); S.trucks = S.trucks.filter(x => x !== t); bus.change(); }
/* İkinci elde ekspertiz: gizli kusuru ortaya çıkarır */
export const EKSPER = 6500; export function eksper(u) { if (u.ex || S.cash < EKSPER) return false; pay(-EKSPER, 'diger'); u.ex = 1; bus.change(); return true; }
/* Zam: dört haftada bir */
export const zamHak = d => !d.zt || S.t - d.zt > 24 * 28; export function zam(d) { if (!zamHak(d)) return false; d.w = Math.round(d.w * 1.1 / 100) * 100; d.zt = Math.round(S.t); d.lo = clamp(d.lo + 14, 0, 100); d.mo = clamp(d.mo + 18, 0, 100); bus.change(); return true; }
/* Bir şehre yük lazım olduğunda en az iki ilan bulunur */
export function hedefYuk(t, c) { const L = () => S.offers.filter(o => il(o.to) === c && o.t === t.tr && il(o.from) !== c && route(t.city, o.from).len <= 300); if (il(t.city) !== c) for (let i = L().length; i < 2; i++) { const o = makeOffer(t.city, t.tr, null, c); o.exp = S.t + 72; S.offers.push(o); } return L(); }
/* Hikâye ve rakip hamleleri */
function story(d) { if (d.me || S.mgr && R() < .5) return; d.an = (d.an ?? 5) - 1; const A = ARC[d.arc]; if (d.an <= 0 && d.as < A.length && !d.quit) { d.an = ri(5, 10); const st = A[d.as], rv = (S.rivals.find(r => !r.own) || { n: 'Rakip' }).n; bus.story({ d, st, x: st.x.replaceAll('{s}', d.n.split(' ')[0]).replaceAll('{r}', rv) }); } }
export function storyPick(d, st, i) { const e = st.o[i][1]; d.as++; (d.gec ??= []).push([st.x.slice(0, 90), st.o[i][0]]); if (d.gec.length > 8) d.gec.shift(); SK.yeniHikaye(d); if (e.m) pay(e.m, 'diger'); if (e.mo) d.mo = clamp(d.mo + e.mo, 0, 100); if (e.lo) d.lo = clamp(d.lo + e.lo, 0, 100); if (e.s) d.sk = Math.min(98, d.sk + e.s); if (e.r) S.rep = clamp(S.rep + e.r, 0, 100); bus.change(); }
export function movePick(m, i) { const e = m.h.o[i][2], b = m.b; let ok = true; if (e.p) ok = R() < (e.p === 'r' ? S.rep / 100 : e.p); if (e.m) pay(e.m, 'diger'); if (e.fame) S.fame[b] = Math.max(0, (S.fame[b] || 0) + e.fame); if (e.kir || (!ok && e.kirF)) { S.kir = { r: b, t: S.t + 168 }; S.offers = S.offers.filter(o => o.con || CITY[o.from].reg !== b); fillOffers(); } if (ok && e.r) S.rep = clamp(S.rep + e.r, 0, 100); if (!ok && e.rF) S.rep = clamp(S.rep + e.rF, 0, 100); if (e.riv) m.r.p *= e.riv; bus.change(); return e.p ? (ok ? 'İşe yaradı.' : 'Tutmadı.') : ''; }
/* Sürüş ödülleri: yıldız, günlük tam prim, tekrar %30 */
export const drivePrize = (k, i, st) => Math.round((S.is ? 1500 + i * 2500 : 5000 + i * 7000) * (.6 + level() * .28) * (.4 + st * .2) / 100) * 100;
export function driveDone(k, i, st, score) { SK.sezonPuan(st * 4); SK.ligPuan(st * 3); if (st === 3) S.st.uc = (S.st.uc || 0) + 1; const key = k + i, o = S.drv.best[key] || { st: 0, sc: 0 }, day = Math.floor((S.t + 7) / 24), first = S.drv.day[key] !== day, up = Math.max(0, st - o.st); let m = st ? Math.round(drivePrize(k, i, st) * (first ? 1 : .3) / 100) * 100 : 0; if (st) S.drv.day[key] = day; m += up * (S.is ? 900 : 3000) * (i + 1); if (m) pay(m, 'nav'); S.drv.best[key] = { st: Math.max(o.st, st), sc: Math.max(o.sc, Math.round(score)) }; if (st) { const me = S.drivers.find(d => d.me); me.sk = Math.min(98, me.sk + st * .3); S.xp += st * 2; } chapters(); bus.change(); return { m, first, rec: score > o.sc && o.sc > 0 }; }
export function specialDone(k, sc, st) { if (st?.n) { SK.sezonPuan(st.n * 6); if (st.n === 3) S.st.uc = (S.st.uc || 0) + 1; } const o = S.drv.best[k + 0] || { st: 0, sc: 0 }, day = Math.floor((S.t + 7) / 24), first = S.drv.day[k] !== day; let m = k === 'sonsuz' ? sc * (S.is ? 1 : 3.2) * (.6 + level() * .28) * (first ? 1 : .35) : 0; if (k === 'gun' && st && S.drv.gun !== st.d) { S.drv.gun = st.d; m = drivePrize('sol', 1, st.n) * 3; } S.drv.day[k] = day; m = Math.round(m / 100) * 100; if (m) pay(m, 'nav'); S.drv.best[k + 0] = { st: 0, sc: Math.max(o.sc, Math.round(sc)) }; chapters(); bus.change(); return { m, rec: sc > o.sc && o.sc > 0 }; }
export const stars = () => Object.values(S.drv.best).reduce((a, b) => a + b.st, 0);
export const AB = 1.6e6; export const abReq = () => [['Lojistik şirketi unvanı', level() >= 5], ['Komşu ülke belgesi', S.izin], ['2014 ve sonrası bir çekici', S.trucks.some(t => MODEL[t.m].y >= 2014)], ['İtibar 65', S.rep >= 65]];
export function europe() { if (KL.k || S.ab || S.cash < AB || abReq().some(q => !q[1])) return false; pay(-AB, 'diger'); S.ab = true; fillOffers(); note('Avrupa taşıma yetkisi alındı'); bus.change(); return true; }
export const avG = (t, o) => !(CITY[o.to].reg === 'AV' || CITY[o.from].reg === 'AV') || MODEL[t.m].y >= 2014;
export const canGo = (t, o) => avG(t, o) && !t.hs && !KP.eksik(t, o);
export const swapCost = (t, tr, d2 = 1) => MS.trp(tr, d2) - Math.round(MS.trp(t.tr, t.d2) * (t.d2 ? .85 : .6) / 1000) * 1000;
export function swap(t, tr, d2 = 1) { const c = swapCost(t, tr, d2); if (S.cash < c) return false; pay(-c, 'diger'); if (!d2 && c > 0) MS.kdvAl(c); t.tr = tr; t.d2 = d2; fillOffers(); bus.change(); return true; }
export function hire(d) { S2.kisi(d); S.cands = S.cands.filter(x => x !== d); S.drivers.push(d); const t = S.trucks.find(t => !t.drv); if (t) t.drv = d.id; chapters(); bus.change(); }
export function fire(d) { pay(-d.w * 2, 'maas'); S.drivers = S.drivers.filter(x => x !== d); for (const t of S.trucks) if (t.drv === d.id) t.drv = null; bus.change(); }
export const loanMax = () => S.is ? Math.min(60e3, S.is.n * 6e3) : [0, 350e3, 800e3, 2e6, 4.5e6, 9e6, 16e6, 26e6, 42e6][level()];
export function borrow(n) { if (S.loan + n > loanMax()) return false; S.loan += n; pay(n, 'borc'); bus.change(); return true; }
export function payback(n) { n = Math.min(n, S.loan, S.cash); if (n <= 0) return; S.loan -= n; pay(-n, 'borc'); bus.change(); }
export const depotCost = c => 180e3 + CITY[c].pop * 65e3 + S.depots.length * 90e3;
export const depotReq = () => [['Nakliyat firması unvanı', level() >= 4], ['En az 4 araçlık filo', S.trucks.length >= 4], ['İtibar 60', S.rep >= 60]];
export const depotCity = c => (S.vis[c] || 0) >= 3;
export function buyDepot(c) { const p = depotCost(c); if (S.cash < p || depotReq().some(q => !q[1]) || !depotCity(c) || c > 100 || S.depots.includes(c)) return false; pay(-p, 'diger'); S.depots.push(c); fillOffers(); chapters(); bus.change(); return true; }
export const rivalCost = r => Math.round(r.p * 230e3 * (r.ort ? .8 : 1) / 1e5) * 1e5;
export function buyRival(r) { const p = rivalCost(r); if (S.cash < p || level() < 5) return false; pay(-p, 'diger'); r.own = true; r.ort = 0; S.fame[r.reg] = (S.fame[r.reg] || 0) + 200; const m = ['mann', 'fmaks', 'aktros'], c = r.c; for (const k of m) { const t = newTruck(k, pick(['tente', 'frigo', 'konteyner']), c, S.hq); const d = newDriver(); S.drivers.push(d); t.drv = d.id; S.trucks.push(t); } note(`${r.n} satın alındı`); chapters(); fillOffers(); bus.change(); return true; }

/* ---- Yol defteri ---- */
export function chapters() { checks(); if (S.is) return; const c = CHAP[S.chap]; if (!c) return; if (c.q(S) >= c.n) { S.chap++; pay(c.r, 'diger'); note(`Yol defteri: ${c.t} tamamlandı`); bus.chapter(c, CHAP[S.chap]); } }

/* ---- Sekreter ---- */
export function hireSek(k) { S.sek = k ? { k, hak: SEK[k].hak } : null; bus.change(); }
const noise = id => Math.sin(id * 127.1) * .6 + Math.sin(id * 311.7) * .4;
/* Sekreterin tahmini: acemi olan yanılır, ama aynı yük için hep aynı rakamı söyler */
export function estimate(t, o, mode, pace) { const q = quote(t, o, mode, pace), e = S.sek ? SEK[S.sek.k].err * noise(o.id) : 0, cost = (q.fuel + q.toll + q.wear + q.har) * (1 + e); return { ...q, cost, net: o.pay - cost }; }
const useHak = () => { if (!S.sek || S.sek.hak < 1) return false; S.sek.hak--; bus.change(); return true; };
export const pool = t => S.offers.filter(o => o.t === t.tr && canGo(t, o) && route(t.city, o.from).len <= 300);
export function ask(kind, t, reg) {
  if (!useHak()) return null; const L = pool(t).map(o => ({ o, q: estimate(t, o) })); let r = [];
  if (kind === 'saat') r = L.sort((a, b) => b.q.net / b.q.h - a.q.net / a.q.h); if (kind === 'net') r = L.sort((a, b) => b.q.net - a.q.net); if (kind === 'kisa') r = L.filter(x => x.q.net > 0).sort((a, b) => a.q.h - b.q.h);
  if (kind === 'pesin') r = L.filter(x => !x.o.vade || (FIRMA[x.o.who] ?? .9) > .84).sort((a, b) => b.q.net / b.q.h - a.q.net / a.q.h);
  if (kind === 'zincir') { r = L.sort((a, b) => b.q.net / b.q.h - a.q.net / a.q.h).slice(0, 6).map(x => { const T = { ...t, city: x.o.to, dr: 0 }; for (let i = S.offers.filter(o => o.from === x.o.to && o.t === t.tr).length; i < 3; i++) S.offers.push(makeOffer(x.o.to, t.tr)); const b = S.offers.filter(o => o.from === x.o.to && o.t === t.tr && canGo(t, o)).map(o => ({ o, q: estimate(T, o) })).sort((a, b) => b.q.net / b.q.h - a.q.net / a.q.h)[0]; if (b) b.o.exp = Math.max(b.o.exp, S.t + x.q.h + 24); return { ...x, back: b, sum: x.q.net + (b ? b.q.net : 0), hh: x.q.h + (b ? b.q.h : 0) }; }).sort((a, b) => b.sum / b.hh - a.sum / a.hh); }
  if (kind === 'ara') { const n = S.sek.k === 'elif' ? 2 : 3; for (let i = 0; i < n; i++) { const o = makeOffer(t.city, t.tr, reg); o.tel = 1; o.exp = S.t + 48; S.offers.push(o); r.push({ o, q: estimate(t, o) }); } }
  return r.slice(0, 3);
}
export function check(o) { if (!useHak()) return null; o.gv = 1; return FIRMA[o.who] ?? .95; }
export function calc(o) { if (!useHak()) return false; o.hs = 1; return true; }
export function takeCall(o, up) { if (up) { if (R() < .42 + S.rep / 400) { o.pay = Math.round(o.pay * 1.18 / 100) * 100; S.st.hag++; chapters(); } else if (R() < .45) return 'kapat'; else { S.offers.push(o); return 'ayni'; } } S.offers.push(o); bus.change(); return 'ok'; }

/* Kendi sürdüğün etap: tır haritada o kadar ilerler, saat de öyle. Döner: gidilen km, prim, yakıt iadesi */
export function etapBitir(t, km, yil, eko) {
  const j = t.job, d = driverOf(t), p0 = t.pos, ph = t.ph, uc = t.rt.len, hedef = Math.min(uc, t.pos + km), son = hedef >= uc - .5; /* son etapta varış garanti */ t.manual = 1; for (let i = 0; i < 400 && t.job && t.ph === ph && (son || t.pos < hedef - .4); i++) { const p = t.pos; step(Math.min(.1, (hedef - t.pos) / 60 + .01)); if (t.till > S.t || t.rest > S.t || S.over || t.pos === p) break; } t.manual = 0;
  const git = Math.max(0, (t.ph === ph ? t.pos : hedef) - p0), prim = ph === 'yolda' ? Math.round(j.pay * SR.ETAP[yil] * Math.min(1, git / Math.max(60, (t.rt?.len || 60))) / 50) * 50 : 0, iade = Math.round(git * litre(t, d, j.pace, ph === 'yolda') * S.fuel * .3 * eko / 10) * 10; if (prim) pay(prim, 'nav'); if (iade) pay(iade, 'yakit'); S.st.etap++; SK.sezonPuan(yil * 3); SK.ligPuan(yil * 2); if (S.drivers[0] && yil) S.drivers[0].sk = Math.min(98, S.drivers[0].sk + .1); bus.change(); return { git, prim, iade };
}
