// Ekranların ortak parçaları: durum, kayıt, pencere, simge ve küçük bileşenler
import { CITY, MODEL, EDGES, TRAILER, TRAIT } from './data.js';
import * as AU from './audio.js';
import * as G from './sim.js';

export const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const tl = G.tl, cn = c => CITY[c].n, kf = n => Math.round(n).toLocaleString('tr-TR'), ond = (n, b = 1) => n.toFixed(b).replace('.', ',');
/* Kısa para: 4,8 milyon ₺ */
export const kisa = n => { const a = Math.abs(n), s = n < 0 ? '−' : ''; return a >= 1e7 ? `${s}${ond(a / 1e6).replace(',0', '')} mn ₺` : tl(n); };
export const kis2 = n => n >= 1e6 ? `${ond(n / 1e6, 2).replace(/,?0+$/, '')} mn ₺` : `${kf(n / 1e3)} bin ₺`;
export const U = { hiz: 1, sel: null, tab: 'merkez', view: 'intro', yigin: [], arg: {}, gl: false, modal: 0, dur: true, tik: 0, gerek: true, fn: {} };
export const on = (r, s, f) => r.querySelectorAll(s).forEach(b => b.onclick = () => f(b.dataset, b));
export const put = (i, h) => { const e = typeof i === 'string' ? $(i) : i; if (e && e._h !== h) { e._h = h; e.innerHTML = h; return e; } return null; };

/* ---- Telefon ---- */
export const cap = () => window.Capacitor?.Plugins, hap = k => { try { cap()?.Haptics?.impact({ style: k || 'LIGHT' }); } catch {} };
export const KEY = 'uzunyol-1';
export const save = () => { if (!G.S || G.S.over) return; G.S.zaman = Date.now(); const x = JSON.stringify(G.S); try { localStorage.setItem(KEY, x); } catch {} try { cap()?.Preferences?.set({ key: KEY, value: x }); } catch {} };
export const load = () => { try { return G.migrate(JSON.parse(localStorage.getItem(KEY))); } catch (e) { console.error(e); return null; } };
export const opt = Object.assign({ ses: 1, radyo: 0, ctl: 'serit', vites: 'oto', cam: 'arka', gfx: 'yuksek', bil: 0 }, (() => { try { return JSON.parse(localStorage.getItem('uzunyol-ayar')); } catch { return null; } })()), setOpt = (k, v) => { opt[k] = v; try { localStorage.setItem('uzunyol-ayar', JSON.stringify(opt)); } catch {} };
/* Kayıt kodu */
export async function pack() { if (!window.CompressionStream) return 'UY1.' + btoa(unescape(encodeURIComponent(JSON.stringify(G.packSave())))); const b = new Response(new Blob([JSON.stringify(G.packSave())]).stream().pipeThrough(new CompressionStream('deflate-raw'))); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (const x of u) s += String.fromCharCode(x); return 'UY2.' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
export async function unpack(c) { c = c.replace(/\s/g, ''); if (c.startsWith('UY1.')) { const o = JSON.parse(decodeURIComponent(escape(atob(c.slice(4))))); if (!Array.isArray(o.trucks)) throw 0; return G.migrate(o); } if (!c.startsWith('UY2.')) throw 0; const s = atob(c.slice(4).replace(/-/g, '+').replace(/_/g, '/')), u = Uint8Array.from(s, x => x.charCodeAt(0)), o = JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()); if (!o || !Array.isArray(o.trucks) || !o.st || typeof o.cash !== 'number') throw 0; return G.migrate(o); }

/* ---- Bildirim ve pencere ---- */
export function toast(x, k = '') { const T = $('toasts'), d = document.createElement('div'); d.className = 'toast ' + k; d.textContent = x; T.prepend(d); while (T.children.length > 2) T.lastChild.remove(); setTimeout(() => d.remove(), 3400); }
const q = [];
export function show(html, cls = '', wire) { q.push({ html, cls, wire }); if (!U.modal) next(); }
export function next() { const m = q.shift(), b = $('mb'); U.modal = m ? 1 : 0; $('modal').hidden = !m; if (!m) return; b.className = m.cls; b.innerHTML = m.html; b.scrollTop = 0; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; b.querySelectorAll('[data-x]').forEach(b => b.onclick = next); tirCiz(b); m.wire?.(b); }
/* Onay penceresi: soru, açıklama, düğme, iş */
export const sor = (h, p, ev, f, kir) => show(`<h2>${h}</h2><p>${p}</p><button class="${kir ? 'iki r' : 'cta'}" id="evt">${ev}</button><button class="iki" data-x>Vazgeç</button>`, '', m => m.querySelector('#evt').onclick = () => { next(); f(); });

/* ---- Türkçe ekler: Köln’den, Rize’ye, İstanbul’da, Selma’nın ---- */
const ISTISNA = { Toulouse: 'a', Lille: 'i' }, IYELIK = /(oğlu|düzü|içi|başı|altı|pazarı|dağı|beli|burnu|hanı|adası|ovası|özü|yüzü|yeri|yolu|madeni|şehri|ereğlisi|önü|eli)$/, DEGIL = new Set(['İnönü', 'Dereli', 'Develi', 'Tunceli']);
export function ek(ad, k) {
  const s = (ISTISNA[ad] ? 'l' + ISTISNA[ad] + 'l' : ad.toLocaleLowerCase('tr')), U1 = 'aıoueiöüâîû'; let v = 'a'; for (const c of s) if (U1.includes(c)) v = c; const son = s.at(-1), ince = 'eiöüî'.includes(v), yuv = 'ouöüû'.includes(v), ses = U1.includes(son), iy = IYELIK.test(s) && !DEGIL.has(ad), d = iy ? 'nd' : 'fstkçşhp'.includes(son) ? 't' : 'd', y = iy ? 'n' : ses ? 'y' : '';
  const e = { den: d + (ince ? 'en' : 'an'), de: d + (ince ? 'e' : 'a'), e: y + (ince ? 'e' : 'a'), i: y + (ince ? (yuv ? 'ü' : 'i') : yuv ? 'u' : 'ı'), in: (ses ? 'n' : '') + (ince ? (yuv ? 'ün' : 'in') : yuv ? 'un' : 'ın') }[k]; return `${ad}’${e}`;
}
export const cek = (c, k) => ek(cn(c), k);

/* ---- Zaman ---- */
const GUNAD = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'], saat = d => `${String(d.getHours()).padStart(2, '0')}.${d.getMinutes() < 30 ? '00' : '30'}`;
export const gunSaat = t => { const d = G.dateOf(t), b = G.dateOf(), f = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5); return `${f <= 0 ? 'bugün' : f === 1 ? 'yarın' : f < 7 ? GUNAD[d.getDay()] : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} ${saat(d)}`; };
export const sure = h => h < 1 ? `${Math.max(5, Math.round(h * 12) * 5)} dk` : h < 36 ? `${Math.round(h)} saat` : `${ond(h / 24).replace(',0', '')} gün`;
export const tarih = (t, y) => G.dateOf(t).toLocaleDateString('tr-TR', y ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short' });

/* ---- Simgeler ---- */
export const IK = {
  pompa: '<path d="M5 24V6h10v18M4 24h12M8 10h4M15 13h3v7a2 2 0 0 0 4 0v-9l-4-4"/>', yol: '<path d="M9 24L12 4M19 24L16 4M14 5v3M14 12v3M14 19v4"/>', kutu: '<path d="M14 3l10 5.500v11L14 25 4 19.500v-11zM4 8.500l10 5.500 10-5.500M14 14v11"/>', para: '<circle cx="14" cy="14" r="10"/><path d="M12 8v12c4 0 6-2 6-5M9.500 13l6-2.500M9.500 16.500l6-2.500"/>', tel: '<path d="M8 4l4 6-2.500 2.500c1.500 3 3 4.500 6 6L18 16l6 4c-1 4-4 5-7 4C10 21 6 17 4 11c-1-3 0-6 4-7z"/>', cay: '<path d="M9 8h10c0 4-2 5-2 8s2 3 2 6a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3c0-3 2-3 2-6s-2-4-2-8M12 5c0-1.500 1-1.500 1-3M16 5c0-1.500 1-1.500 1-3"/>', mfren: '<path d="M5 8h13a5 5 0 0 1 0 10H9M12.500 14.500L8.500 18l4 3.500M22 20l3 3M25 20l-3 3"/>', yuk2: '<path d="M6 17l8-8 8 8"/>', dus: '<path d="M6 11l8 8 8-8"/>', foto: '<path d="M4 9h4.500l2-3h7l2 3H24v13H4z"/><circle cx="14" cy="15" r="4"/>',
  merkez: '<path d="M4 24V11l10-6 10 6v13M8 24v-9h12v9M8 19h12"/>', harita: '<path d="M4 7l7-3 6 3 7-3v17l-7 3-6-3-7 3zM11 4v17M17 7v17"/>', yuk: '<path d="M14 3l10 5.500v11L14 25 4 19.500v-11zM4 8.500l10 5.500 10-5.500M14 14v11"/>', sirket: '<path d="M4 24V9h9v15M13 24V4h11v20M2.500 24h23M7 13h3M7 17.500h3M16.500 8.500h4M16.500 13h4M16.500 17.500h4"/>', silecek: '<path d="M3.500 19.500C6 11 10 8 14 8s8 3 10.500 11.500M14 23L20.500 12M14 23h.01M9 13l.01.01M12 16l.01.01"/>', anahtar: '<path d="M17 11l7-7M21 4h3.500v3.500M17.500 10.500a7 7 0 1 1-4-3.800M8 16.500h.01"/>', surus: '<circle cx="14" cy="14" r="10.500"/><circle cx="14" cy="14" r="3"/><path d="M3.700 12.500L11 13.500M17 13.500l7.300-1M14 17v7.500"/>',
  geri: '<path d="M17.500 6L9.500 14l8 8"/>', sag: '<path d="M10.500 6l8 8-8 8"/>', x: '<path d="M7 7l14 14M21 7L7 21"/>', arti: '<path d="M14 6v16M6 14h16"/>', eksi: '<path d="M6 14h16"/>', hepsi: '<path d="M5 11V5h6M17 5h6v6M23 17v6h-6M11 23H5v-6"/>',
  kamera: '<path d="M4 9h4.500l2-3h7l2 3H24v13H4z"/><circle cx="14" cy="15" r="4"/>', korna: '<path d="M4 11.500v5h4.500L19 22V6L8.500 11.500zM22.500 10.500a5 5 0 0 1 0 7"/>', turbo: '<path d="M15.500 3L6 15.500h7L11.500 25 22 11.500h-7z"/>', radyo: '<rect x="4" y="10" width="20" height="13" rx="2"/><circle cx="10.500" cy="16.500" r="3"/><path d="M17 14.500h4M17 18.500h4M8 10l12-6"/>',
  uyari: '<path d="M14 4l11.500 20h-23zM14 11.500v5.500M14 20.500v.1"/>', buyut: '<circle cx="12" cy="12" r="7.500"/><path d="M17.500 17.500L24 24M9 12h6M12 9v6"/>', kucult: '<circle cx="12" cy="12" r="7.500"/><path d="M17.500 17.500L24 24M9 12h6"/>', ayar: '<circle cx="14" cy="14" r="4"/><path d="M14 3.500v4M14 20.500v4M3.500 14h4M20.500 14h4M6.600 6.600l2.800 2.800M18.600 18.600l2.800 2.800M21.400 6.600l-2.800 2.800M9.400 18.600l-2.800 2.800"/>',
  sol: '<path d="M19 5L8 14l11 9"/>', saga: '<path d="M9 5l11 9-11 9"/>', gaz: '<path d="M14 24V5M6 12.500L14 4.500l8 8"/>', fren: '<path d="M6 9h16M6 19h16"/>', anahtar: '<circle cx="9" cy="14" r="5"/><path d="M14 14h11M21 14v4.500M17.500 14v3"/>',
};
export const ik = (k, c = '') => `<svg class="i ${c}" viewBox="0 0 28 28" aria-hidden="true">${IK[k]}</svg>`;
export const uyIk = '<svg viewBox="0 0 28 26" aria-hidden="true"><path d="M14 2.500L26 23.500H2z" fill="#ffc21a" stroke="#ffc21a" stroke-width="3" stroke-linejoin="round"/><path d="M12.600 9h2.800l-.5 7.500h-1.800z" fill="#1b1503"/><circle cx="14" cy="19.800" r="1.700" fill="#1b1503"/></svg>';
export const plaka = t => `<span class="plk"><span>${t.plate || t}</span></span>`;
export const dash = (n, d, s = 0) => `<div class="dash">${Array.from({ length: n }, (_, i) => `<i class="${i < d ? 'd' : i === d && s ? 'n' : ''}"></i>`).join('')}</div>`;
export const cub = (v, c = '') => `<div class="cub ${c}"><u style="width:${Math.max(0, Math.min(100, v))}%"></u></div>`;
export const sat = (a, b, c = '') => `<div class="sat ${c}"><span>${a}</span><span>${b}</span></div>`;
export const reqs = L => L.map(([n, k]) => `<div class="rq ${k ? 'k' : ''}"><i></i>${n}</div>`).join('');
export const para = n => `<span class="${n < 0 ? 'eks' : 'art'}">${tl(n)}</span>`;
export const yil = n => `<span class="yil">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;
export const sec = (at, L, v, c = '') => `<div class="sec ${c}">${L.map(([k, n]) => `<button data-${at}="${k}" class="${String(v) === String(k) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
export const sek = (at, L, v) => `<div class="sek">${L.map(([k, n]) => `<button data-${at}="${k}" class="${v === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
export const lev = no => /^[OD]-/.test(no) || /^E/.test(no) ? `<span class="lev ${no[0] === 'D' ? '' : 'y'}">${no}</span>` : '';
/* Güzergâhın en uzun gidilen yolu */
export const anaYol = r => { const m = {}; for (const l of r.legs) { const n = EDGES[l.e].no; if (/^[ODE]-?\d/.test(n || '')) m[n] = (m[n] || 0) + l.km; } return Object.entries(m).sort((a, b) => b[1] - a[1])[0]?.[0] || ''; };

/* ---- Tır resmi: siyah gövde + boya katmanı, istenen renkle birleştirilir ---- */
const im = new Map(), yukle = u => { if (!im.has(u)) im.set(u, new Promise((k, r) => { const i = new Image(); i.onload = () => k(i); i.onerror = r; i.src = u; })); return im.get(u); };
export const tir = (t, w = 276) => `<canvas data-tir="${MODEL[t.m]?.cab || t.cab}" data-renk="${t.color}" width="${w}" height="${Math.round(w * .75)}" aria-hidden="true"></canvas>`;
export function tirCiz(r) { r.querySelectorAll('canvas[data-tir]').forEach(async c => { const k = c.dataset.tir + c.dataset.renk; if (c._k === k) return; c._k = k; try { const [t, b] = await Promise.all([yukle(`t_${c.dataset.tir}.webp`), yukle(`b_${c.dataset.tir}.webp`)]), x = c.getContext('2d'), w = c.width, h = c.height; x.globalCompositeOperation = 'source-over'; x.fillStyle = c.dataset.renk; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.drawImage(b, 0, 0, w, h); x.globalCompositeOperation = 'lighter'; x.drawImage(t, 0, 0, w, h); } catch (e) { console.warn('resim', e); } }); }

/* ---- Yol fotoğrafı: varış bölgesine, mevsime ve havaya göre ---- */
const karma = n => ((n * 2654435761) >>> 0) / 4294967296, FOT = { MA: ['otoyol', 'orman', 'kir', 'ova', 'sehir'], EG: ['sahil', 'ova', 'yamac', 'aksam', 'koy'], AK: ['sahil', 'kaya', 'aksam', 'yamac'], IC: ['bozkir', 'ova', 'dag'], KA: ['yamac', 'orman', 'sahil', 'kir'], DO: ['dag', 'bozkir', 'kaya'], GD: ['bozkir', 'ova', 'dag'], YD: ['bozkir', 'dag', 'koy', 'otoyol'], AV: ['avrupa', 'kir', 'koy', 'otoyol', 'orman', 'sehir'] }, LIMAN = new Set([34, 35, 33, 41, 119, 125, 145]);
export function yolFoto(o, once = []) { const b = CITY[o.to], m = G.month(), kis = m === 12 || m < 3; let L = FOT[b.reg] || FOT.IC; if (G.S && G.wxAt(o.to) === 'kar') L = ['kar', 'kis']; else if (kis && ['DO', 'IC'].includes(b.reg)) L = ['kar', ...L]; else if (b.pop >= 8) L = ['sehir', 'otoyol', ...L]; if (o.t === 'konteyner' && LIMAN.has(b.id)) L = ['liman', ...L]; if (!kis || b.reg === 'AK') L = L.filter(x => x !== 'kis' && (x !== 'kar' || L.length < 3)); let i = Math.floor(karma(o.id) * L.length); for (let k = 0; k < L.length && once.includes(L[i]); k++) i = (i + 1) % L.length; return L[i]; }

/* ---- Şoför portresi ---- */
const TEN = [['#f3cdaa', '#d9a57c', '#a8714d'], ['#e7b78d', '#c98f62', '#94603c'], ['#d9a274', '#b57c4e', '#7f4f2e'], ['#f6d6b8', '#e0b18b', '#b07d5b']], SAC = [['#3a2a20', '#1c130e'], ['#55392a', '#2c1c13'], ['#2b2724', '#121010'], ['#7a5236', '#48301f']], KIR = [['#c9c8c4', '#8d8c88'], ['#a9a7a2', '#6c6a66']], CEK = [['#2f5f9e', '#173a69'], ['#8a2f2c', '#521816'], ['#48654a', '#263a29'], ['#6a5f50', '#3b342b'], ['#c07a22', '#7a4a10'], ['#39424c', '#1d242b']];
const gec = (id, L, y) => `<linearGradient id="${id}" ${y}>${L.map((c, i) => `<stop offset="${i / (L.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${gec('yb', ['#5b6b7a', '#28313a'], 'x1="0" y1="0" x2="1" y2="1"')}${TEN.map((c, i) => `<radialGradient id="yt${i}" cx=".36" cy=".3" r=".85"><stop stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`).join('')}${[...SAC, ...KIR].map((c, i) => gec('yh' + i, c, 'x1=".2" y1="0" x2=".8" y2="1"')).join('')}${CEK.map((c, i) => gec('yc' + i, c, 'x1="0" y1="0" x2="1" y2="1"')).join('')}</defs></svg>`);
export function yuz(d) {
  let s = d.face + 1; const r = n => { s = (s * 9301 + 49297) % 233280; return Math.floor(s / 233280 * n); }, t = r(4), yas = d.age > 48, hi = yas ? 4 + r(2) : r(4), hs = yas ? KIR[hi - 4] : SAC[hi], ci = r(6), sp = !d.f && r(4) === 0, sk = TEN[t], cc = CEK[ci], mu = !d.f && (d.me || r(5) < 2), be = !d.f && !mu && r(5) < 2, yel = !d.f && r(4) === 0, dol = r(3), kel = !d.f && !sp && d.age > 44 && r(2), hr = `url(#yh${hi})`, kas = hs[1], goz = ['#3d2616', '#5a3b20', '#46593a', '#3b5468'][r(4)];
  const bas = d.f ? ['M13 40Q9 9 32 9T51 40Q53 52 48 60H16Q11 52 13 40Z', 'M13.500 42Q10 10 32 10T50.500 42L46 47H18Z', 'M15 36Q12 8 32 8T49 36Q51 60 54 66H10Q13 60 15 36Z'][dol] : '';
  return `<svg class="yuz" viewBox="0 0 64 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="64" height="72" fill="url(#yb)"/>
  ${bas ? `<path d="${bas}" fill="${hr}"/>` : ''}<path d="M3 74Q5 56 22 52.500L32 56 42 52.500Q59 56 61 74Z" fill="url(#yc${ci})"/><path d="M25 43V52.500Q32 60 39 52.500V43Z" fill="${sk[2]}"/><path d="M21.500 52.500 32 66 27.500 72 17 55ZM42.500 52.500 32 66 36.500 72 47 55Z" fill="${cc[0]}"/>${yel ? '<path d="M8 74Q9 60 17 55.500L25 74ZM56 74Q55 60 47 55.500L39 74Z" fill="#e8b92a"/><path d="M10.500 65 21 64V67.500L10 68.500ZM53.500 65 43 64V67.500L54 68.500Z" fill="#eef1f3" opacity=".9"/>' : ''}
  <ellipse cx="17.600" cy="32" rx="2.900" ry="4.300" fill="${sk[1]}"/><ellipse cx="46.400" cy="32" rx="2.900" ry="4.300" fill="${sk[2]}"/><path d="M17.800 27Q17.300 42.500 25.200 49.200 32 54 38.800 49.200 46.700 42.500 46.200 27 45 12.500 32 12.500 19 12.500 17.800 27Z" fill="url(#yt${t})"/><path d="M39 49Q46.700 42.500 46.200 27 45.700 20 42.500 16.500 45 34 36 50.500Z" fill="${sk[2]}" opacity=".33"/>
  ${be ? `<path d="M17.900 31Q18 43 25.200 49.200 32 54 38.800 49.200 46 43 46.100 31 44.500 39 39.500 40.200 32 37.600 24.500 40.200 19.500 39 17.900 31Z" fill="${hr}" opacity=".93"/>` : !d.f && !yas ? `<path d="M19 37Q20 45 25.200 49.200 32 54 38.800 49.200 44 45 45 37 42 44 32 44 22 44 19 37Z" fill="${hs[1]}" opacity=".13"/>` : ''}
  ${d.f ? `<path d="M17 31Q15.500 11 32 11T47 31Q45.500 21 35 17.500 25 19 20.500 24.500 18 27.500 17 31Z" fill="${hr}"/>` : sp ? `<path d="M15.500 24.500Q15.500 8.500 32 8.500T48.500 24.500Q32 19.500 15.500 24.500Z" fill="url(#yc${ci})"/><path d="M14.500 25.500Q32 18.500 49.500 25.500 50 28.500 47 28 32 23 17 28 14 28.500 14.500 25.500Z" fill="${cc[1]}"/><rect x="28" y="12.500" width="8" height="5.500" rx="1.500" fill="#f2f4f6" opacity=".85"/>` : kel ? `<path d="M18 30Q15 21 20 16.500 19.500 24 19.600 31ZM46 30Q49 21 44 16.500 44.500 24 44.400 31Z" fill="${hr}"/><ellipse cx="27" cy="17" rx="7" ry="3" fill="#fff" opacity=".16"/>` : [`<path d="M17.300 29Q13.500 9 32 8.500T46.700 29Q45.500 21.500 41 18 30 20.500 21 17.500 18.500 22 17.300 29Z" fill="${hr}"/>`, `<path d="M17.300 30Q14 8.500 33 8.500T46.700 30Q46.500 22 43 19.500 38 14.500 27 17.500 20 19.500 17.300 30Z" fill="${hr}"/>`, `<path d="M17.500 28Q15 10 32 10T46.500 28Q45 20 40 17 32 15 24 17 19 20 17.500 28Z" fill="${hr}"/>`][dol]}
  <path d="M21.300 28.300Q25 25.900 29 27.600L28.800 28.900Q25 27.600 21.600 29.500ZM35 27.600Q39 25.900 42.700 28.300L42.400 29.500Q39 27.600 35.200 28.900Z" fill="${kas}"/><ellipse cx="25.300" cy="32.300" rx="3" ry="1.750" fill="#f7f5f1"/><ellipse cx="38.700" cy="32.300" rx="3" ry="1.750" fill="#f2efe9"/><circle cx="25.600" cy="32.300" r="1.600" fill="${goz}"/><circle cx="38.400" cy="32.300" r="1.600" fill="${goz}"/><circle cx="25.600" cy="32.300" r=".75" fill="#0c0a09"/><circle cx="38.400" cy="32.300" r=".75" fill="#0c0a09"/><circle cx="26.200" cy="31.700" r=".42" fill="#fff"/><circle cx="39" cy="31.700" r=".42" fill="#fff"/><path d="M22 31.900Q25.300 29.400 28.500 32M35.500 32Q38.700 29.400 42 31.900" stroke="${sk[2]}" stroke-width="${d.f ? 1.3 : .95}" fill="none" stroke-linecap="round"/>${yas ? `<path d="M22.500 35.700Q25 36.900 27.700 35.900M36.300 35.900Q39 36.900 41.500 35.700${sp || d.f ? '' : 'M25 23Q32 21.500 39 23'}" stroke="${sk[2]}" stroke-width=".7" fill="none" opacity=".75"/>` : ''}
  <path d="M33.200 31Q34 36.500 35.400 38.600 34.500 40.300 32 40.200 30 40.300 28.900 39.200" stroke="${sk[2]}" stroke-width="1.150" fill="none" stroke-linecap="round" opacity=".85"/><path d="M30.600 33Q30.300 37 29.800 38.800" stroke="#fff" stroke-width="1.300" opacity=".2" fill="none"/>${mu ? `<path d="M22.800 44.300Q26 40.400 32 41.800 38 40.400 41.200 44.300 37 45.700 32 44 27 45.700 22.800 44.300Z" fill="${hr}"/>` : ''}<path d="M27.500 45.600Q32 47.400 36.500 45.600 34.500 48.300 32 48.200 29.500 48.300 27.500 45.600Z" fill="${d.f ? '#b04a4a' : '#8d4a3a'}"/><path d="M27.300 45.600Q32 47 36.700 45.600" stroke="#4d2318" stroke-width=".8" fill="none" opacity=".7"/></svg>`;
}
export const sekYuz = k => ({ f: true, face: { elif: 77, nurhan: 4211, selma: 905 }[k], age: { elif: 24, nurhan: 41, selma: 57 }[k] });
export const RIFAT = { face: 57, age: 68, me: 1 };

/* ---- Araç durumu ---- */
export const gemide = t => t.rt && (t.ph === 'yolda' || t.ph === 'boş git') && t.rt.legs.length && G.legAt(t.rt, t.pos).fer, yolda = t => !!(t.rt && (t.ph === 'yolda' || t.ph === 'boş git') && !gemide(t)), bosta = t => !t.job && !t.till && !t.hs;
export function durum(t) {
  const S = G.S; if (!t.drv) return t.hs ? `Hasarlı, ${Object.keys(t.hs).length} kalem tamir bekliyor` : `${cek(t.city, 'de')}, şoförü yok`; if (t.hs && !(t.till > S.t)) return `Hasarlı, ${Object.keys(t.hs).length} kalem tamir bekliyor`; if (t.ph === 'sanayi') return `${t.mu ? 'Muayenede' : 'Sanayide'}, ${sure(t.till - S.t)}`; if (!t.job) return `${cek(t.city, 'de')}, yük bekliyor`;
  if (t.till > S.t) { if (t.ph === 'yükle') return `${cek(t.job.from, 'de')} yükleniyor`; if (t.ph === 'boşalt') return `${cek(t.job.to, 'de')} boşaltılıyor`; return t.pz ? 'Pazar tır yasağı, 22.00’yi bekliyor' : `Yolda durdu, ${sure(t.till - S.t)}`; }
  if (gemide(t)) return `Gemide, ${cek(G.legAt(t.rt, t.pos).to, 'e')} gidiyor`; if (t.rest > S.t) return t.mola ? 'Kırk beş dakika molada' : `Şoför dinleniyor, ${sure(t.rest - S.t)}`; return t.ph === 'boş git' ? `Boş gidiyor, ${cek(t.job.from, 'den')} yük alacak` : `${cek(t.job.to, 'e')} gidiyor, ${kf(t.rt.len - t.pos)} km kaldı`;
}
export const kalanSure = t => { const h = t.job.dl - G.S.t; return h < 0 ? `<span class="eks">${sure(-h)} gecikti</span>` : `${gunSaat(t.job.dl)} teslim`; };
/* 3B aracın görünüşü */
/* Aynı kabini paylaşan araçların kendi marka ve model yazısı */
const ROZ = { doc: ['Dodçe', 'AS 950'], petermilt: ['Petermilt', '389'], aktrose: ['Mersedo', 'e-Aktros 600'], fmaksl: ['Fort', 'F-Maks L'] };
export const gorunus = t => { const m = MODEL[t.m], z = ROZ[t.m]; return { ...(z ? { mk: z[0], sr: z[1] } : {}), cab: m.cab, ax: m.ax, hp: m.hp * (t.tun?.motor ? 1.12 : 1), heavy: t.job?.ton > 24, tr: t.tr, color: t.color, boya: t.boya || '', say: t.say, plate: t.plate, name: t.ad || G.S?.name || t.name, bar: !!(t.bar || m.bar), led: !!(t.led || m.led), ...(t.ez && t.cond < 97 ? { ez: t.ez } : {}), kab: G.S && G.driverOf(t)?.me ? Object.keys(G.S.kab || {}).sort().join() : '', e: !!m.e, rim: t.rim || '', liv: t.liv || 'dalga', dirt: Math.round((t.dirt || 0) * 10) / 10 * .85, load: t.demo ? '' : t.job && t.ph !== 'boş git' && t.ph !== 'yükle' ? t.job.p : null }; };
/* Her kabinin kendi sesi: [incelik, parlaklık, turbo ıslığı, V8 gurultusu] */
const TINI = { skanyaS: [.86, 1.2, .7, .3], skanyaR: [.9, 1.12, .8, .22], volva: [.96, .95, 1.1, 0], volva16: [.84, 1.05, 1, .06], volvaEski: [1.04, 1.25, .5, .1], mann: [1.02, .9, 1.25, 0], aktros: [.98, .82, .8, 0], aktrosL: [.95, .78, .75, 0], akzor: [1.14, .95, 1, 0], burun: [.92, 1.4, .25, .16], fatih: [1.1, 1.35, .3, .1], kargo: [1.16, 1.2, .5, .05], fmaks: [1.04, 1, 1.35, 0], iveka: [1.07, 1.08, 1.2, 0], dafe: [.94, .88, .95, 0], dafeXG: [.92, .84, .9, 0], renolt: [1, .92, 1.05, 0], magnom: [.88, 1.1, .7, .12], amerika: [.8, 1.35, 1.1, .2], bemce: [1.05, 1.4, .3, .12] };
export const tini = t => TINI[MODEL[t.m]?.cab] || [1, 1, 1, 0];
export const huyu = d => d.me ? 'patron ve ilk şoför' : `${d.age} yaşında, ${TRAIT[d.k].n.toLocaleLowerCase('tr')}`;
export { AU, G, TRAILER };
