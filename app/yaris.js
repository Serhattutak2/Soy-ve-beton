// Yarışma: haftanın parkuru, arkadaşa kodla meydan okuma, Game Center sıralaması ve başarımları
import { DRIVE } from './data.js';
import { S, pay, level, bus, note } from './sim.js';
import { ROZET } from './metin.js';
import { sezonPuan, bugun } from './surek.js';
import { cap } from './ortak.js';

export const ON = 'com.serhattutak.uzunyol.', LB = ON + 'haftalik', LBS = ON + 'sonsuz';
/* Yarışılabilen parkurlar: sırası değişmez, kodlar buna bakar */
const PAR = [['rota', 0], ['rota', 1], ['rota', 2], ['rota', 3], ['sol', 0], ['sol', 1], ['sol', 2], ['zaman', 0], ['zaman', 1], ['zaman', 2], ['tek', 0], ['tek', 1], ['tek', 2], ['gecit', 0], ['gecit', 1], ['gecit', 2], ['kirik', 0], ['kirik', 1], ['inis', 1], ['gece', 0], ['hayvan', 1], ['buz', 1], ['nobet', 0], ['nobet', 1]];
export const kurY = s => { s.yrs ??= { h: 0, sc: 0, n: 0, b: 0, L: [], ad: '' }; return s; };
/* Haftanın numarası: pazartesiden pazartesiye, takvimden */
export const hafta = (d = new Date()) => { const t = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); return Math.floor((t / 864e5 + 3) / 7); }, kalanG = (d = new Date()) => 7 - (d.getDay() + 6) % 7;
export const parkur = (h = hafta()) => { const L = [0, 9, 14, 1, 5, 12, 2, 16, 10, 3, 18, 8, 15, 6, 20, 11]; return PAR[L[h % L.length]]; };
export const ad = ([k, i]) => k === 'rota' ? DRIVE.rota.st[i].ad : `${DRIVE[k].n}, ${['kolay', 'orta', 'zor'][i]}`;
export const puan = (ok, n, R, st) => ok ? Math.max(0, Math.round(n * 400 + Math.max(0, (st.time || 100) - R.t) * 12 + R.pass * 30 + R.near * 40 - R.hit * 120 + Math.max(0, R.load ?? 100) * 2)) : 0;
/* ---- Haftalık yarış ---- */
export function haftaBit(sc) { const y = kurY(S).yrs, h = hafta(), ilk = y.h !== h, r = { ilk, rec: ilk || sc > y.sc, m: 0 }; if (ilk) { y.h = h; y.sc = 0; y.n++; r.m = Math.round((22000 + level() * 9000) / 1000) * 1000; pay(r.m, 'nav'); sezonPuan(40); } y.sc = Math.max(y.sc, sc); y.b = Math.max(y.b, sc); gcPuan(LB, y.sc); bus.change(); return r; }
/* ---- Arkadaş kodu: UY + parkur + puan + ad + sağlama ---- */
const B = n => n.toString(36).toUpperCase(), sagla = s => { let a = 7; for (const c of s) a = (a * 33 + c.charCodeAt(0)) % 1296; return B(a).padStart(2, '0'); }, TEMIZ = { Ç: 'C', Ğ: 'G', İ: 'I', Ö: 'O', Ş: 'S', Ü: 'U' };
export const duzAd = s => (s || '').toLocaleUpperCase('tr').replace(/[ÇĞİÖŞÜ]/g, c => TEMIZ[c]).replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'KAPTAN';
export const kod = (p, sc, isim) => { const i = PAR.findIndex(q => q[0] === p[0] && q[1] === p[1]), g = `${B(i).padStart(2, '0')}-${B(sc)}-${duzAd(isim)}`; return `UY${g}-${sagla(g)}`; };
export function coz(x) { const m = /^UY([0-9A-Z]{2})-([0-9A-Z]{1,5})-([0-9A-Z]{1,10})-([0-9A-Z]{2})$/.exec((x || '').trim().toUpperCase().replace(/\s/g, '').replace(/[–—]/g, '-')); if (!m || sagla(`${m[1]}-${m[2]}-${m[3]}`) !== m[4]) return null; const p = PAR[parseInt(m[1], 36)], sc = parseInt(m[2], 36); return p && sc < 2e5 ? { p, sc, ad: m[3][0] + m[3].slice(1).toLocaleLowerCase('en') } : null; }
export function arkBit(q, sc) { const y = kurY(S).yrs, k = sc > q.sc ? 1 : sc === q.sc ? 0 : -1, yeni = !y.L.some(x => x.ad === q.ad && x.p === q.p.join() && x.o === q.sc && x.k > 0); y.L = y.L.filter(x => !(x.ad === q.ad && x.p === q.p.join() && x.o === q.sc)); y.L.unshift({ ad: q.ad, p: q.p.join(), o: q.sc, b: sc, k, g: bugun() }); y.L.length = Math.min(12, y.L.length); let m = 0; if (k > 0 && yeni) { S.st.dost = (S.st.dost || 0) + 1; if (y.og !== bugun()) { y.og = bugun(); m = 9000 + level() * 2500; pay(m, 'nav'); } note(`${q.ad} ile yarışı kazandın`); } bus.change(); return { k, m }; }
/* ---- Game Center. Telefon dışında ya da hesap kapalıyken sessizce durur ---- */
export const GC = { var: 0, ok: 0 }; const eklenti = () => window.Capacitor?.isNativePlatform?.() ? cap()?.GameCenter : null;
export async function gcGir() { const g = eklenti(); GC.var = g ? 1 : 0; if (!g) return false; try { const r = await g.signIn(); GC.ok = r?.ok ? 1 : 0; if (GC.ok) gcEsle(); } catch { GC.ok = 0; } return !!GC.ok; }
export const gcAc = () => eklenti()?.show().catch(() => {});
export function gcPuan(id, v) { if (GC.ok) eklenti()?.score({ id, value: Math.round(v) }).catch(() => {}); }
/* Kazanılmış rozetler başarım olarak bildirilir */
export function gcEsle() { if (!GC.ok || !S) return; const ids = ROZET.map(r => r[0]).filter(k => S.roz[k]).map(k => ON + 'ach.' + k); if (ids.length) eklenti().report({ ids }).catch(() => {}); const s = S.drv.best.sonsuz0?.sc; if (s) gcPuan(LBS, s); if (S.yrs?.h === hafta()) gcPuan(LB, S.yrs.sc); }
export const paylas = async x => { try { if (navigator.share) { await navigator.share({ text: x }); return 'p'; } } catch (e) { if (e?.name === 'AbortError') return ''; } try { await navigator.clipboard.writeText(x); return 'k'; } catch { return ''; } };
