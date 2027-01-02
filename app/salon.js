// Fotoğraflı ekranlar: merkez, araç bakımı, galeri, ikinci el ve eski kamyonlar
import { CITY, MODEL, TRAILER, LEVEL, SAY, COLORS, SINIF, TUN, LIV, RIM, UP, CHAP } from './data.js';
import { PATRON } from './sirket2.js';
import * as MS from './meslek.js';
import { mezatAcik } from './mezat.js';
import { hedefYaz, karneYaz, kurulus } from './ekran4.js';
import * as G from './sim.js';
import * as SK from './surek.js';
import * as V from './scene.js';
import * as M from './map.js';
import { $, U, AU, esc, tl, kisa, kis2, cn, cek, kf, ond, on, put, hap, opt, setOpt, toast, show, next, sor, ik, uyIk, plaka, dash, cub, sat, sec, lev, anaYol, tir, tirCiz, yuz, RIFAT, durum, gorunus, yolda, bosta, sure, yolFoto, reqs } from './ortak.js';

const A = (...a) => U.fn[a[0]](...a.slice(1));
/* ---- Sahne: hangi tuval görünecek ---- */
export function glAc() { if (!U.gl) { try { V.akici.k = (opt.ak || 0) - 1; V.akici.degisti = k => setOpt('ak', k); V.quality(opt.gfx); V.init($('gl')); U.gl = true; } catch (e) { console.error(e); toast('Bu cihazda 3B görüntü açılamadı', 'bad'); return false; } } return true; }
export function sahne(k) { // salon | harita | yol | bos
  $('m1').hidden = $('m2').hidden = k !== 'harita'; $('harita').hidden = k !== 'harita'; $('merkez').hidden = k !== 'merkez'; $('gar').hidden = k !== 'gar'; $('road').hidden = k !== 'yol'; const f = k === 'merkez' || k === 'gar' || k === 'form'; $('salon').hidden = !f; if (!f) $('gl').hidden = k !== 'yol'; $('sayfa').hidden = k !== 'sayfa';
}
/* Salon fotoğrafı, 3B kareyle aynı yere oturan düz resim olarak hemen görünür; araç hazır olunca üstüne gelir */
const KAD = { merkez: { kon: [1.35, 10.6, -29], dir: .12, kad: { z: 1, x: .5, y: .505, ax: .47, ay: .44, tas: 1 } }, gar: { kon: [1.35, 10.6, -29], dir: .14, kad: { z: 1, x: .5, y: .505, ax: .47, ay: .275, tas: 1 } }, galeri: { kon: [.62, 8.3, -30], dir: .16, solo: 1, kad: { z: 1, x: .5, y: .505, ax: .5, ay: .365, tas: 1 } }, dorse: { kon: [2.6, 15.5, -33], dir: .1, kad: { z: 1, x: .5, y: .505, ax: .47, ay: .3, tas: 1 } }, pazar: { kon: [1.2, 9.6, -30], dir: .1, kad: { z: 1, x: .5, y: .505, ax: .47, ay: .37, tas: 1 } }, klasik: { kon: [.8, 9, -32], dir: .2, solo: 1, kad: { z: 1, x: .5, y: .505, ax: .5, ay: .3, tas: 1 } }, form: { kon: [1.35, 10.6, -29], dir: .12, kad: { z: 1, x: .5, y: .505, ax: .47, ay: .21, tas: 1 } } };
let acik = '', srn = 0;
const tabT = () => $('gar').querySelector('.tabla')?.offsetTop || 0, ALT = { gar: 415, galeri: 575, klasik: 540, pazar: 455, dorse: 330 };
export function arka(yer, d) { const e = $('salon'), w = $('app').clientWidth, h = $('app').clientHeight, c = KAD[d].kad, S = Math.max(w / 1290, h / 2580) * c.z; if (d === 'merkez') c.ay = h < 740 ? .44 - (740 - h) * .0016 : .44; /* kısa ekranda tır yukarı çekilir */ if (ALT[d]) { const t = U.tabT = tabT(); if (t) c.ay = Math.max(.15, Math.min(.5, (t - ALT[d] * S) / h)); } const W = w / S, H = h / S, x = Math.max(0, Math.min(1290 - W, c.x * 1290 - c.ax * W)), y = Math.max(0, c.y * 2580 - c.ay * H); e.style.backgroundImage = `url(f_${yer}.jpg)`; e.style.backgroundSize = `${1290 * S}px auto`; e.style.backgroundPosition = `${-x * S}px ${-y * S}px`; return { S, alt: c.ay * h + 405 * S }; }
export async function goster(o, yer, d, duz = 1) {
  const n = ++srn, k = yer + d, el = $('gl'); if (acik !== k || el.hidden || (ALT[d] && Math.abs(tabT() - U.tabT) > 24)) { arka(yer, d); if (acik !== k) el.hidden = true; } if (!glAc()) return;
  if (duz) V.duz(); await new Promise(r => setTimeout(r, U.ilk ? 0 : 60)); if (n !== srn) return; U.ilk = 1; V.setTruck(o); const q = KAD[d], ok = await V.foto(yer, { kon: q.kon, dir: q.dir, kad: q.kad, solo: q.solo }).catch(e => { console.warn('salon', e); return false; }); if (!ok || n !== srn || !['merkez', 'gar', 'form'].some(i => i === U.salon)) return;
  const g = el.hidden; if (g) { await V.hazirBekle(); if (n !== srn || !U.salon) return; } V.frame(.01, { h: 12 }); if (g) await V.bitti(); if (n !== srn || !U.salon) return; el.hidden = false; if (g) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = 'bel .25s'; } acik = k; U.kirli = 3;
}
export const salonKare = dt => { if ($('gl').hidden) return; if (V.erteKare()) U.kirli = Math.max(1, U.kirli || 0); if (U.kirli > 0 || V.hareketli()) { U.kirli = Math.max(0, (U.kirli || 0) - 1); V.frame(dt, { h: 12 }); } };
export const salonKapat = () => { srn++; U.salon = ''; acik = ''; };
/* Sağa sola sürükleyince araç döner */
export function surukle(e) { let x = null; e.addEventListener('pointerdown', q => { if (q.target.closest('button')) return; x = q.clientX; }); e.addEventListener('pointermove', q => { if (x === null) return; const d = q.clientX - x; if (Math.abs(d) > 1) { V.cevir(d); x = q.clientX; if (e.id === 'gdon') return; } }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(k, () => { x = null; }); }

/* ---- Merkez ---- */
const secili = () => G.S.trucks.find(t => t.id === U.sel) || G.S.trucks[0];
export const kutu = (a, res, ad, alt, roz = '', rk = '') => `<button class="kut" data-a="${a}">${res}${roz ? `<em class="${rk}">${roz}</em>` : ''}<p>${ad}<small>${alt}</small></p></button>`, foto = f => `<img src="${f}.webp" alt="" loading="lazy" decoding="async">`;
export const YAPI = [['tamir', 'k_atolye', 'Atölye'], ['tank', 'k_tank', 'Mazot tankı'], ['yikama', 'k_yikama', 'Yıkama'], ['oda', 'k_ocak', 'Çay ocağı'], ['simsar', 'k_ofis', 'Yük masası'], ['lojman', 'k_lojman', 'Lojman']];
const binaAlinir = () => { const b = SK.BINA[(G.S.bina || 0) + 1]; return b && G.S.cash >= b.p && G.level() >= b.lv; };
export const yapiAlinir = k => { const l = G.S.up[k], c = UP[k].p[l]; return c && l <= G.S.bina && G.S.cash >= c * 1.4; };
const AYRESIM = ['r_kis', 'r_kar', 'r_kir', 'r_ova', 'r_dag', 'r_bozkir', 'r_sahil', 'r_yamac', 'r_orman', 'r_avrupa', 'r_aksam', 'r_kis'];
export const sezonResim = () => AYRESIM[G.S.sz.ay % 100 - 1];
/* Merkezin manzarası: mevsime göre gerçek bir yol fotoğrafı, akşamüstü uçurum yolu */
export const yerAd = () => { const d = G.dateOf(), h = d.getHours(), a = d.getMonth(); return h >= 17 && h < 23 ? 'aks' : a < 2 || a > 10 ? 'kis' : a < 5 ? 'ilk' : a < 8 ? 'yaz' : 'guz'; };
let yer0 = 'ilk';
export function merkez() {
  U.view = 'merkez'; U.salon = 'merkez'; sahne('merkez'); const m = $('merkez'); if (!m.firstChild) {
    m.innerHTML = `<div id="mbos"></div><div class="ustk"></div><div class="bas"><div><b id="mk-ad"></b><small class="lv" id="mk-lv"></small></div><div><b id="mk-kasa"></b><small id="mk-gn"></small></div></div><div class="altk"><div id="mk-on"></div><div class="arac"><div id="mk-ar"></div><div class="ok" id="mk-ok"></div></div><div id="mk-is"></div></div>`;
    surukle($('mbos')); m.onclick = e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) islem(b.dataset.a, b.dataset); };
  }
  yer0 = yerAd(); arka(yer0, 'merkez'); merkezYaz(1); goster(gorunus(secili()), yer0, 'merkez'); komsu();
}
/* Ekran boşken yandaki araçlar önceden kurulur; ok tuşuna basınca beklenmez. Parmak ekrandayken ya da sayfa kayarken beklenir */
let kmT = 0, dokT = 0; for (const e of ['pointerdown', 'pointermove', 'touchmove', 'wheel', 'scroll']) addEventListener(e, () => { dokT = performance.now(); }, { passive: true, capture: true });
function komsu() {
  clearTimeout(kmT); const sira = [1, -1], is = () => { if (U.salon !== 'merkez' || U.modal || document.hidden || !G.S) return; if (performance.now() - dokT < 900) { kmT = setTimeout(is, 400); return; } const T = G.S.trucks, n = T.length; if (n < 2 || !sira.length) return; const i = T.indexOf(secili()); V.onTir(gorunus(T[(i + sira.shift() + n) % n])); kmT = setTimeout(is, 500); }; kmT = setTimeout(is, 1700);
}
let sonAr = '';
export function merkezYaz(tam) {
  const S = G.S, L = LEVEL[G.level() - 1], N = LEVEL[G.level()], t = secili(), i = S.trucks.indexOf(t); if (!t) return;
  put('mk-ad', esc(S.is ? S.rivals[MS.isveren().r].n : S.name)); put('mk-lv', S.is ? `Şoför, sicil ${Math.round(S.is.s)} <i><u style="width:${Math.round(S.is.s)}%"></u></i>` : `${L.n} <i><u style="width:${N ? Math.round((S.xp - L.xp) / (N.xp - L.xp) * 100) : 100}%"></u></i>`); const gn = Math.round((S.gn || 0) / 100) * 100; put('mk-gn', gn ? `bugün ${gn > 0 ? '+' : ''}${kisa(gn)}` : 'yeni gün başladı');
  put('mk-ar', `<h2>${MODEL[t.m].n}</h2><small>${durum(t)}</small>`); put('mk-ok', S.trucks.length > 1 ? `<button data-a="ok" data-d="-1" aria-label="Önceki araç">${ik('geri')}</button><span>${i + 1} / ${S.trucks.length}</span><button data-a="ok" data-d="1" aria-label="Sonraki araç">${ik('sag')}</button>` : plaka(t));
  if (!tam && U.tik % 30) return;
  /* Tek satır: şu an en önemli olan ne ise o */
  const o = oncelik(); put('mk-on', o ? `<button class="onc ${o.c || ''}" data-a="${o.a}" ${o.d || ''}><span><b>${o.b}</b><small>${o.x}</small></span>${o.r ? `<em>${o.r}</em>` : ik('sag')}</button>` : '');
  const ana = t.hs ? ['topla', 'Tırı topla'] : !t.drv ? ['gar', 'Şoför ata'] : bosta(t) ? ['yukbul', S.is ? 'İş emri al' : 'Yük bul'] : yolda(t) || t.ph === 'yükle' ? ['tam', 'Baştan sona sür'] : t.ph === 'boşalt' && !t.dock ? ['dok', 'Rampaya yanaştır'] : ['hrt', 'Haritada gör'];
  put('mk-is', `<button class="cta" data-a="${ana[0]}">${ana[1]}</button><div class="duo"><button class="iki" data-a="gar">${ik('anahtar')}Garaj</button><button class="iki" data-a="serbest">${ik('surus')}Serbest sürüş</button></div>`);
}
/* Merkezde yalnız bir bilgi görünür; gerisi Şirket sekmesinde durur */
function oncelik() {
  const S = G.S, y = S.yok, g = SK.gunKontrol(), W = G.uyarilar(); if (y) return { a: 'yok', c: 'sari', b: 'Sen yokken', x: y.n ? `${y.n} sefer bitti` : `${kf(y.km)} km yol yapıldı`, r: y.m ? '+' + kisa(y.m) : 'Tamam' };
  if (W[0]) return { a: 'uya', c: 'kir', d: `data-k="${W[0].k}" data-t="${W[0].t?.id || ''}"`, b: W[0].x, x: W.length > 1 ? `${W.length - 1} uyarı daha var` : 'Dokun, hallet' };
  if (g.ok && !g.al) return { a: 'gunal', c: 'sari', b: 'Bugünün işi tamam', x: SK.isYazi(g), r: `+${kisa(g.r)}` };
  const q = U.fn.gunOz?.(); if (q) return q; if (S.is) { const h = hedefYaz(); return { a: 'isyeri', b: h.v >= h.n ? 'Kendi tırını alabilirsin' : 'Kendi tırın için biriktir', x: `${kisa(h.v)} / ${kisa(h.n)}` }; }
  const c = CHAP[S.chap]; if (c) return { a: 'defter', b: c.t, x: `${kf(Math.max(0, Math.min(c.n, c.q(S))))} / ${kf(c.n)}, ${tl(c.r)} ödül` }; return { a: 'gorev', b: 'Bugünün işi', x: SK.isYazi(g) };
}
/* Merkez ve harita düğmeleri */
export function islem(a, d) {
  const S = G.S, t = secili();
  if (a === 'ok') { const n = S.trucks.length, i = (S.trucks.indexOf(t) + +d.d + n) % n; U.sel = S.trucks[i].id; hap(); merkezYaz(1); goster(gorunus(S.trucks[i]), yer0, 'merkez'); komsu(); return; }
  if (a === 'yok') { const m = SK.yokAl(); if (m) { AU.cash(); toast(`Kasaya girdi: ${tl(m)}`, 'good'); } merkezYaz(1); return; }
  if (a === 'gunal') { const r = SK.gunAl(); if (!r) return; AU.cash(); hap('MEDIUM'); show(`<h2>Bugünün işi tamam</h2><p>${tl(r.m)} kasada.${r.k ? ` Yedi günlük seriyi bitirdin: <b class="am">${SK.kozAd(r.k)}</b> artık senin. Garajda takabilirsin.` : ''}</p>${dash(7, S.seri.n)}<button class="cta" data-x>Güzel</button>`); merkezYaz(1); return; }
  if (a === 'uya') { const x = S.trucks.find(q => q.id === +d.t); if (d.k === 'kasa') return A('ac', 'ofis'); if (x) A('ac', 'arac', { t: x.id, z: 'bakim' }); return; }
  if (a === 'serbest') return A('git', 'surus'); if (a === 'gar') return A('ac', 'arac', { t: t.id }); if (a === 'yukbul') { U.sel = t.id; return A('git', 'yuk'); } if (a === 'hrt') { U.sel = t.id; A('git', 'harita'); const p = M.truckPos(t); M.flyTo(p.x, p.y, 1.6); return; }
  if (a === 'tam') return A('tamBas', t); if (a === 'topla') return A('ac', 'topla', { t: t.id }); if (a === 'cam') { U.sel = t.id; return A('cam'); } if (a === 'dok') { U.sel = t.id; return A('tripDock'); } A('ac', a);
}

/* ---- Fotoğraflı alt sayfalar ---- */
export const SALON = { arac, galeri, pazar, klasik };
const kabuk = (sag, icerik, ren = '', kisa = '') => { const g = $('gar'), s = g.querySelector('.tabla')?.scrollTop || 0, k = g._s; g.innerHTML = `<div id="gdon"></div><div class="ustk"></div><button class="yuv geri" aria-label="Geri">${ik('geri')}</button><span class="sag">${sag}</span>${ren}<div class="tabla ${kisa}">${icerik}</div>`; surukle($('gdon')); g.querySelector('.geri').onclick = () => A('geri'); const T = g.querySelector('.tabla'); if (k === U.yigin.at(-1)) T.scrollTop = s; g._s = U.yigin.at(-1); tirCiz(T); return T; };
const renkler = (c, L) => `<div class="ren">${L.map(x => `<button data-c="${x}" class="${x === c ? 'on' : ''}" aria-label="Renk"><i style="background:${x}"></i></button>`).join('')}</div>`;
function salonAc() { U.view = 'garaj'; U.salon = 'gar'; sahne('gar'); }

/* Araç: bakım, görünüm, donanım, dorse */
const FIY = { color: 38e3, boya: 0, liv: 12e3, rim: 18e3, say: 1500, led: 12e3, bar: 16e3, korna: 0 }, JNT = () => [['', 'Alüminyum'], ...Object.entries(RIM).filter(([k]) => k), ...Object.entries(SK.KOZ.jant).map(([k, v]) => [v[1], v[0], 'jant:' + k])], DSN = () => [...Object.entries(LIV), ...Object.entries(SK.KOZ.desen).map(([k, v]) => [v[1], v[0], 'desen:' + k])], BOY = () => [['', 'Parlak'], ...Object.entries(SK.KOZ.boya).map(([k, v]) => [v[1], v[0].replace(' boya', ''), 'boya:' + k])], KRN = () => [['', 'Klasik'], ...Object.entries(SK.KOZ.korna).map(([k, v]) => [v[1], v[0].replace(' korna', ''), 'korna:' + k])];
const sira = (at, L, v) => `<div class="sira">${L.map(([k, n, z]) => { const kl = z && !SK.kozVar(z); return `<button data-${at}="${k}" ${kl ? `data-kl="${z}"` : ''} class="${k === v ? 'on' : ''} ${kl ? 'kl' : ''}">${n}</button>`; }).join('')}</div>`;
export function arac(a) {
  const S = G.S, t = S.trucks.find(x => x.id === a.t); if (!t) return A('geri'); U.sel = t.id; const yer = SK.BINA[S.bina || 0].yer, m = MODEL[t.m], z = a.z || 'bakim', P = a.p ||= {}, n = { ...t, ...P }, bos = bosta(t), d = G.driverOf(t); salonAc(); if (t.em) return emanetArac(a, t, m, yer);
  const fark = Object.keys(P).filter(k => (P[k] || '') !== (t[k] || '')), ucret = fark.reduce((q, k) => q + ((k === 'led' || k === 'bar') && (!P[k] || t[k + 'O']) ? 0 : FIY[k] || 0), 0);
  let b = `<div class="sat o"><h2>${m.n}</h2>${plaka(t)}</div>${sec('z', [['bakim', 'Bakım'], ['gor', 'Görünüm'], ['don', 'Donanım'], ['dor', 'Dorse'], ['karne', 'Karne']], z, 'bes')}`; if (z === 'karne') b += karneYaz(t);
  const is = (ad, v, alt, id, dug, kapali) => `<div class="sat o"><span style="flex:1">${ad}${v === null ? '' : cub(v, v < 40 ? 'k' : 'w')}<small>${alt}</small></span><button class="iki ufak" id="${id}" ${kapali ? 'disabled' : ''}>${dug}</button></div>`, mg = Math.ceil((t.mua - S.t) / 24);
  if (z === 'bakim') b += `<p class="k">${durum(t)}. ${m.y} model, ${m.hp} beygir, ${kf(t.km)} km.</p><div class="gr">
    ${is('Motor ve mekanik', t.cond, `%${Math.round(t.cond)}${t.cond < 45 ? ', arıza kapıda' : ''}`, 'rp', t.cond < 98 ? tl(G.repCost(t)) : 'Sağlam', !bos || t.cond >= 98)}
    ${t.cond < 96 ? `<div class="sat o"><span style="flex:1">Kendin onar<small>Motoru aç, arızayı bul, parçayı değiştir</small></span><button class="iki ufak" id="mt" ${bos ? '' : 'disabled'}>Motoru aç</button></div>` : ''}
    ${is('Lastikler', t.las, t.las < 20 ? 'Diş kalmadı, muayeneden geçmez' : `%${Math.round(t.las)}, yaklaşık ${kf(t.las * 1100)} km daha gider`, 'ls', t.las < 92 ? tl(G.LASTIK(t)) : 'Yeni', !bos || t.las >= 92)}
    ${t.las < 40 ? `<div class="sat o"><span style="flex:1">Kaplama lastik<small>Yarı fiyatına, ömrü yeni lastiğin yarısı</small></span><button class="iki ufak" id="kp" ${bos ? '' : 'disabled'}>${tl(G.KAPLAMA)}</button></div>` : ''}
    ${is('Muayene', null, mg < 0 ? '<span class="eks">Süresi geçti, yolda ceza yazılır</span>' : `${mg} gün geçerli`, 'mu', mg < 60 ? tl(G.MUAYENE) : 'Geçerli', !bos || mg >= 60)}
    ${is('Temizlik', 100 - (t.dirt || 0) * 100, t.dirt > .6 ? 'Çamurdan plaka okunmuyor' : 'Temiz araç itibar getirir', 'wa', t.dirt > .05 ? (G.washCost() ? tl(G.washCost()) : 'Yıka') : 'Temiz', t.dirt <= .05)}
    <div class="sat o"><span>Şoför<small>${d ? d.me ? 'Sen' : d.n : '<span class="eks">Atanmadı</span>'}</small></span><button class="iki ufak" id="dr" ${t.job ? 'disabled' : ''}>Değiştir</button></div>
    ${S.mgr ? `<div class="sat o"><span>Yük bulma<small>${t.auto ? 'Filo müdürü ilgileniyor' : 'Yükleri sen seçiyorsun'}</small></span><button class="iki ufak" id="au">${t.auto ? 'Bana bırak' : 'Müdüre ver'}</button></div>` : ''}
    ${G.taksitOf(t) ? sat('Taksit', `${G.taksitOf(t).n} hafta, ${tl(G.taksitOf(t).a)}`) : ''}</div><div class="duo"><button class="iki" id="yb">${bos && t.drv ? 'Yük bul' : 'Haritada gör'}</button><button class="iki r" id="sl" ${bos && S.trucks.length > 1 ? '' : 'disabled'}>Sat, ${kisa(G.sellPrice(t) - G.taksitKalan(t))}</button></div>`;
  if (z === 'gor') b += `<div class="renk">${COLORS.map(c => `<button data-c="${c}" class="${n.color === c ? 'on' : ''}" style="background:${c}" aria-label="Renk"></button>`).join('')}</div>
    <h3>Boya cinsi</h3>${sira('by', BOY(), n.boya || '')}<h3>Dorse deseni</h3>${sira('lv', DSN(), n.liv || 'dalga')}<h3>Jant</h3>${sira('rm', JNT(), n.rim || '')}<h3>Korna</h3>${sira('kr', KRN(), n.korna || '')}<h3>Işık</h3>${sira('isk', [['led', 'Mavi LED'], ['bar', 'Tavan farı']].map(([k, x]) => [n[k] ? '1' + k : k, x]), '')}<h3>Kamyon arkası yazısı</h3>${sira('y', SAY.map((s, i) => [String(i), s]), String(SAY.indexOf(n.say)))}<button class="cta" id="uy" ${fark.length && S.cash >= ucret ? '' : 'disabled'}>${!fark.length ? 'Bir şey seç' : S.cash < ucret ? `${tl(ucret - S.cash)} eksik` : ucret ? `Uygula, ${tl(ucret)}` : 'Uygula'}</button>`;
  if (z === 'don') b += `<div class="gr">${Object.entries(TUN).map(([k, u]) => `<div class="sat o"><span>${u.n}<small>${u.d}</small></span>${t.tun[k] ? '<span class="eti g">Takılı</span>' : `<button class="iki ufak" data-tn="${k}" ${S.cash < u.p ? 'disabled' : ''}>${tl(u.p)}</button>`}</div>`).join('')}</div>`;
  const dk = a.dk ?? 1; if (z === 'dor') b += `${sec('dk', [['1', 'İkinci el dorse'], ['0', 'Sıfır dorse']], String(dk))}${bos ? '' : '<p class="k">Dorse değiştirmek için aracın boşta olması gerekir.</p>'}<div class="gr">${Object.entries(TRAILER).map(([k, x]) => { const kl = x.lv > G.level(), c = G.swapCost(t, k, dk); return `<div class="sat o"><span>${x.n}<small>${x.d}</small></span>${t.tr === k && !!t.d2 === !!dk ? '<span class="eti g">Takılı</span>' : `<button class="iki ufak" data-tr="${k}" ${kl || !bos || S.cash < c ? 'disabled' : ''}>${kl ? `${LEVEL[x.lv - 1].n}` : c < 0 ? `+${tl(-c)}` : tl(c)}</button>`}</div>`; }).join('')}</div>`;
  const T = kabuk(kisa(S.cash), b); goster(gorunus(n), yer, z === 'dor' ? 'dorse' : 'gar', !a.dn); a.dn = 1; const re = () => arac(a), o = (i, f) => { const e = T.querySelector('#' + i); if (e) e.onclick = f; }, para = 'Kasa yetmiyor';
  on(T, '[data-z]', q => { a.z = q.z; a.p = {}; T.scrollTop = 0; re(); });
  o('mt', () => A('ac', 'motor', { t: t.id })); o('rp', () => { G.repair(t) ? toast('Usta işe koyuldu, altı saat sürer', 'good') : toast(para, 'bad'); re(); }); o('ls', () => { G.lastikTak(t) ? toast('Lastikler değişiyor, üç saat sürer', 'good') : toast(para, 'bad'); re(); });
  o('kp', () => { G.lastikTak(t, 1) ? toast('Kaplama lastikler takılıyor', 'good') : toast(para, 'bad'); re(); });
  o('mu', () => { const r = G.muayene(t); r === 'gecti' ? toast('Araç muayeneye girdi, dört saat sürer', 'good') : toast(r === 'lastik' ? 'Kaldı: lastiklerde diş yok' : r === 'mekanik' ? 'Kaldı: önce bakım gerekiyor' : para, 'bad'); re(); }); o('wa', () => { G.wash(t) ? toast('Pırıl pırıl oldu', 'good') : toast(para, 'bad'); re(); }); o('au', () => { t.auto = !t.auto; if (t.auto) G.autoSend(t); re(); });
  o('dr', () => { const L = S.drivers.filter(x => !x.quit && !x.iz && (x.id === t.drv || !S.trucks.some(y => y.drv === x.id))); show(`<h2>Kim sürsün?</h2>${L.map(x => `<button class="opt kisi" data-d="${x.id}">${yuz(x)}<span><b>${x.me ? 'Sen' : x.n}</b>${x.id === t.drv ? 'Şu an bu araçta' : `Ustalık ${Math.round(x.sk)}, dikkat ${Math.round(x.care)}`}</span></button>`).join('') || '<p>Boşta şoför yok.</p>'}<button class="iki" id="al">Yeni şoför al</button><button class="iki" data-x>Kapat</button>`, '', b => { on(b, '[data-d]', q => { t.drv = +q.d; next(); re(); }); b.querySelector('#al').onclick = () => { next(); A('ac', 'sofor', { s: 'is' }); }; }); });
  o('yb', () => { if (bos && t.drv) { A('git', 'yuk'); } else islem('hrt', {}); }); o('sl', () => { const k = G.taksitKalan(t); sor(`${t.plate} satılsın mı?`, `Alıcı <b>${tl(G.sellPrice(t))}</b> veriyor.${k ? ` Kalan taksitler için ${tl(k)} kesilir.` : ''} Şoförü boşa çıkar.`, 'Sat', () => { G.sell(t); U.sel = null; toast('Araç satıldı', 'good'); A('geri'); }, 1); });
  const kl = q => { if (!q.kl) return false; const [x] = q.kl.split(':'); toast(`${SK.kozAd(q.kl)}: günlük seri veya sezon ödülü`, 'warn'); return !!x; }, dene = (k, v) => { P[k] = v; re(); };
  on(T, '[data-c]', q => dene('color', q.c)); on(T, '[data-by]', q => kl(q) || dene('boya', q.by)); on(T, '[data-lv]', q => kl(q) || dene('liv', q.lv)); on(T, '[data-rm]', q => kl(q) || dene('rim', q.rm)); on(T, '[data-kr]', q => { if (kl(q)) return; AU.horn(q.kr); dene('korna', q.kr); }); on(T, '[data-isk]', q => { const k = q.isk.replace('1', ''); dene(k, !n[k]); }); on(T, '[data-y]', q => dene('say', SAY[q.y]));
  on(T, '[data-isk]', q => { const k = q.isk.replace('1', ''); dene(k, !n[k]); }); T.querySelectorAll('[data-isk]').forEach(e => e.classList.toggle('on', e.dataset.isk[0] === '1'));
  o('uy', () => { if (S.cash < ucret) return; if (ucret) G.pay(-ucret, 'diger'); for (const k of fark) { t[k] = P[k]; if ((k === 'led' || k === 'bar') && P[k]) t[k + 'O'] = 1; } a.p = {}; AU.horn(t.korna); toast('Yeni görünüm hazır', 'good'); re(); });
  on(T, '[data-dk]', q => { a.dk = +q.dk; re(); }); on(T, '[data-tn]', q => { if (G.tune(t, q.tn)) toast(`${TUN[q.tn].n} takıldı`, 'good'); re(); }); on(T, '[data-tr]', q => { G.swap(t, q.tr, dk) ? toast(`${TRAILER[q.tr].n} dorse takıldı`, 'good') : toast(para, 'bad'); re(); });
}

/* İşverenin tırı: bakım ve görünüm firmaya ait */
function emanetArac(a, t, m, yer) {
  const S = G.S, r = S.rivals[MS.isveren().r], bos = bosta(t), T = kabuk(kisa(S.cash), `<div class="sat o"><h2>${m.n}</h2>${plaka(t)}</div><p class="k">${durum(t)}. ${m.y} model, ${m.hp} beygir, ${kf(t.km)} km. Tır ${r.n} firmasının, sana emanet.</p><div class="gr"><div class="sat o"><span style="flex:1">Motor ve mekanik${cub(t.cond, t.cond < 40 ? 'k' : 'w')}<small>%${Math.round(t.cond)}, tamiri firma yaptırır</small></span></div><div class="sat o"><span style="flex:1">Lastikler${cub(t.las, t.las < 25 ? 'k' : 'w')}<small>Bitince firma değiştirir</small></span></div>${sat('Dorse', TRAILER[t.tr].n)}</div><p class="k">Yük hasarı, gecikme ve ceza siciline işler. Kendi tırını alınca boyası da motoru da sana kalır.</p><div class="duo"><button class="cta" id="yb">${bos ? 'İş emri al' : 'Haritada gör'}</button><button class="iki" id="iy">İş yerin</button></div>`); goster(gorunus(t), yer, 'gar', !a.dn); a.dn = 1;
  T.querySelector('#yb').onclick = () => { if (bos) A('git', 'yuk'); else islem('hrt', {}); }; T.querySelector('#iy').onclick = () => A('ac', 'isyeri');
}

/* Yeni araç galerisi */
const GRENK = ['#c8201f', '#e2641b', '#f2b705', '#0a7a44', '#0b56a8', '#f1efe8', '#22262b'];
export function galeri(a) {
  const S = G.S; a.k ||= a.m ? MODEL[a.m].s : G.level() > 3 ? 'ust' : G.level() > 1 ? 'orta' : 'klasik'; const L = Object.entries(MODEL).filter(([, m]) => m.s === a.k); if (!a.m || MODEL[a.m].s !== a.k) a.m = L[0][0]; a.c ||= GRENK[1]; a.tr ||= S.trucks[0]?.tr || 'tente'; const m = MODEL[a.m], kl = m.lv > G.level(), dolu = S.trucks.length >= G.slots(), pes = G.pesinat(m.p); a.d2 = a.dm === a.m ? a.d2 : ['klasik', 'ikinci'].includes(m.s) ? 1 : 0; a.dm = a.m;
  salonAc();
  const T = kabuk(tl(S.cash), `<h2>${m.n}</h2><div class="uc"><div><b>${m.hp}</b><small>beygir</small></div><div><b>${m.e ? `${ond(m.c / 100 * S.fuel)} ₺` : `${ond(m.c).replace(',0', '')} lt`}</b><small>${m.e ? 'km başı' : '100 km’de'}</small></div><div><b>${m.y}</b><small>model</small></div><div><b>${m.com} / 10</b><small>şoför rahatı</small></div></div>${sek2(a.k)}<div class="kuc">${L.map(([k, q]) => `<button data-m="${k}" class="${k === a.m ? 'on' : ''} ${q.lv > G.level() ? 'kl' : ''}">${tir({ m: k, color: k === a.m ? a.c : GRENK[(k.length * 3 + k.charCodeAt(0)) % 7] })}${kis2(q.p)}</button>`).join('')}</div><div class="fiy"><div><b>${tl(m.p)}</b><small>${kl ? `${LEVEL[m.lv - 1].n} unvanı gerekir` : dolu ? 'Garajda yer yok' : `taksitle haftada ${tl(G.haftalik(m.p))}`}</small></div><button class="cta" id="al" ${kl || S.cash < pes ? 'disabled' : ''}>${dolu && !kl ? 'Yer aç' : 'Satın al'}</button></div>`, renkler(a.c, GRENK)), re = () => galeri(a); goster(gorunus({ m: a.m, tr: 'tente', color: a.c, plate: '', say: '', demo: 1, ad: S.name }), 'servis', 'galeri', !a.dn); a.dn = 1;
  on($('gar'), '[data-c]', q => { a.c = q.c; re(); }); on(T, '[data-k]', q => { a.k = q.k; a.m = null; re(); }); on(T, '[data-m]', q => { a.m = q.m; re(); }); for (const [q, z] of [['.kuc .on', 60], ['.sek .on', 40]]) { const e = T.querySelector(q); if (e) e.parentNode.scrollLeft = e.offsetLeft - z; }
  T.querySelector('#al').onclick = () => {
    if (dolu && G.slotsTam() > S.trucks.length && U.fn.kilitBak('Ücretsiz sürümde filon en çok dört araç olur. Tam sürümde unvanın büyüdükçe garaj da büyür.')) return;
    if (dolu) return show(`<h2>Garajda yer yok</h2><p>${S.trucks.length} araç için ${G.slots()} yer var. Unvan atlayınca, depo açınca veya merkezi büyütünce yer açılır.</p><button class="cta" id="te">Merkezi büyüt</button><button class="iki" data-x>Kapat</button>`, '', b => b.querySelector('#te').onclick = () => { next(); A('ac', 'tesis'); });
    const al = tk => { if (MS.emanet()?.job) return toast('Önce elindeki seferi bitir', 'warn'); const is = !!S.is, t = G.buyTruck(a.m, a.tr, a.c, tk, a.d2); if (!t) return toast('Alım olmadı', 'bad'); next(); if (is) return kurulus(t); AU.horn(); hap('MEDIUM'); U.sel = t.id; if (t.drv) { toast(`${t.plate} filoya katıldı`, 'good'); A('git', 'merkez'); } else { A('git', 'merkez'); show(`<h2>${t.plate} senin</h2><p>Direksiyonuna bir şoför lazım. Adaylar hazır bekliyor.</p><button class="cta" id="sf">Adaylara bak</button><button class="iki" data-x>Sonra</button>`, '', b => b.querySelector('#sf').onclick = () => { next(); A('ac', 'sofor', { s: 'is' }); }); } };
    const ode = () => { const p = m.p + MS.trp(a.tr, a.d2), pe = G.pesinat(p), th = G.taksitHak() > 0, kp = v => v ? 'disabled style="opacity:.5"' : ''; show(`<h2>${m.n}</h2><h3>Hangi dorseyle?</h3>${sec('dd', [['1', 'İkinci el'], ['0', 'Sıfır']], String(a.d2))}<div class="gr">${Object.entries(TRAILER).map(([k, q]) => { const z = q.lv > G.level(); return `<button class="sat" data-tr="${k}" ${z ? 'disabled style="opacity:.5"' : ''}><span><span class="yol ${k === a.tr ? 'on' : ''}" style="display:inline;padding:0"><span class="rad"></span></span>${q.n}</span><span>${z ? LEVEL[q.lv - 1].n : tl(MS.trp(k, a.d2))}</span></button>`; }).join('')}</div><button class="opt" data-n="0" ${kp(S.cash < p)}><b>Peşin, ${tl(p)}</b><span>${S.cash < p ? `${tl(p - S.cash)} eksik` : `Kasada ${tl(S.cash - p)} kalır`}</span></button><button class="opt" data-n="1" ${kp(S.cash < pe || !th)}><b>Taksitle, ${tl(pe)} peşinat</b><span>${th ? `${G.TAKSIT.h} hafta boyunca her pazartesi ${tl(G.haftalik(p))}` : 'Unvanın kadar aracı aynı anda taksitte tutabilirsin'}</span></button><button class="iki" data-x>Vazgeç</button>`, '', b => { on(b, '[data-dd]', q => { a.d2 = +q.dd; next(); ode(); }); on(b, '[data-tr]', (q, e) => { if (e.disabled) return; a.tr = q.tr; next(); ode(); }); on(b, '[data-n]', (q, e) => { if (!e.disabled) al(+q.n); }); }); }; ode();
  };
}
const sek2 = v => `<div class="sek">${Object.entries(SINIF).map(([k, n]) => `<button data-k="${k}" class="${v === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;

/* İkinci el */
const PLK = u => `${['06', '34', '35', '16', '42', '01', '27'][u.id % 7]} ${'ESK ABT KDR VLK SRT'.split(' ')[u.id % 5]} ${100 + u.id * 37 % 890}`;
export function pazar(a) {
  const S = G.S, n = S.used.length; if (!n) { toast('Pazar boş, pazartesi yeni ilan gelir', 'warn'); return A('geri'); } a.i = ((a.i || 0) % n + n) % n; const u = S.used[a.i], m = MODEL[u.m], yeni = m.p + MS.trp(u.tr, 1), dolu = S.trucks.length >= G.slots(); salonAc();
  const T = kabuk(tl(S.cash), `<div class="sat o"><h2>${m.n}</h2><div class="ok"><button data-d="-1" aria-label="Önceki ilan">${ik('geri')}</button><span>${a.i + 1} / ${n}</span><button data-d="1" aria-label="Sonraki ilan">${ik('sag')}</button></div></div><p class="k">${m.y} model, ${kf(u.km)} km, ${TRAILER[u.tr].n.toLocaleLowerCase('tr')} dorsesiyle. Galeride eşi ${kisa(yeni)}.</p><div class="gr"><div class="sat o"><span style="flex:1">Kondisyon${cub(u.cond, u.cond < 50 ? 'k' : 'w')}<small>Satıcının söylediği: %${u.cond}</small></span></div><div class="sat o"><span>Ekspertiz<small>${u.ex ? u.hid ? '<span class="eks">Motorda gizli kusur çıktı</span>' : '<span class="art">Temiz çıktı</span>' : 'Ucuz ilanda gizli kusur olabilir'}</small></span>${u.ex ? '' : `<button class="iki ufak" id="ex" ${S.cash < G.EKSPER ? 'disabled' : ''}>${tl(G.EKSPER)}</button>`}</div></div><div class="fiy"><div><b>${kisa(u.p)}</b><small>${dolu ? 'Garajda yer yok' : u.p < yeni * .5 ? 'Piyasanın altında' : 'Pazarlık sonrası fiyat'}</small></div><button class="cta" id="al" ${S.cash < u.p || dolu ? 'disabled' : ''}>Satın al</button></div>`), re = () => pazar(a); goster({ ...gorunus({ ...u, demo: 1, say: SAY[u.id % SAY.length], plate: PLK(u), dirt: .95 }), name: 'Sahibinden' }, 'pazar', 'pazar', a.son !== u.id); a.son = u.id;
  on(T, '[data-d]', q => { a.i += +q.d; re(); }); const e = T.querySelector('#ex'); if (e) e.onclick = () => { G.eksper(u); u.hid ? toast('Usta başını iki yana salladı', 'bad') : toast('Motor temiz', 'good'); re(); };
  T.querySelector('#al').onclick = () => { if (MS.emanet()?.job) return toast('Önce elindeki seferi bitir', 'warn'); const is = !!S.is, x = G.buyUsed(u); if (!x) return; if (is) return kurulus(x[0]); AU.horn(); U.sel = x[0].id; toast(x[1] ? `${x[0].plate}: motorda gizli kusur çıktı` : `${x[0].plate} hayırlı olsun`, x[1] ? 'bad' : 'good'); A('git', 'merkez'); };
}

/* Eski kamyon: söylenti, parça avı, boya, müze */
export function klasik(a) {
  const S = G.S, e = S.esk.find(x => x.id === a.id); if (!e) return A('geri'); const k = SK.klasikOf(e), son = !SK.kalan(e).length, ren = e.d === 2 ? e.r : a.c || k.renk; salonAc();
  const Gr = {}; for (const p of e.P) (Gr[p.g] ||= []).push(p); const t = S.trucks.find(t => bosta(t) && t.drv && t.id === U.sel) || S.trucks.find(t => bosta(t) && t.drv) || S.trucks[0], ip = SK.ipucu(e)[0]; let b = `<h2>${k.n}, ${k.y}</h2>`;
  if (e.d === 0) b += `<p class="k">${k.yt} bir ${k.n} varmış. ${k.x}</p><div class="ipu">${uyIk}<div><b>Parçaları eksik</b>Hurdayı alırsan parçalarını başka şehirlerde aramak gerekir.</div></div><div class="fiy"><div><b>${kisa(k.p)}</b><small>çekme ücreti dahil</small></div><button class="cta" id="al" ${S.cash < k.p ? 'disabled' : ''}>Satın al</button></div>`;
  if (e.d === 1) { b += `<p class="k">${k.yt} bulundu. Parçalarını seferlerde topla, ayağa kaldır, müzene koy.</p><div class="adim">${Object.entries(Gr).map(([g, L]) => { const n = L.filter(p => p.ok).length; return `<span>${g}</span>${dash(L.length, n, 1)}<small>${n === L.length ? 'tamam' : `${n} / ${L.length}`}</small>`; }).join('')}<span class="${son ? '' : 's'}">Boya</span>${dash(2, 0, son)}<small>${son ? 'hazır' : 'sırada'}</small></div>`;
    if (son) b += `<div class="renk">${COLORS.map(c => `<button data-c="${c}" class="${ren === c ? 'on' : ''}" style="background:${c}" aria-label="Renk"></button>`).join('')}</div><button class="cta" id="bo" ${S.cash < SK.boyaUcret(e) ? 'disabled' : ''}>Boyat, müzeye koy: ${tl(SK.boyaUcret(e))}</button>`;
    else { const r = G.route(t.job ? G.S.hq : CITY[t.city].il || t.city, ip.c); b += `<div class="ipu">${lev(anaYol(r)) || uyIk}<div><b>${ip.n} ${cek(ip.c, 'de')}</b>Bir hurdacıda görülmüş, ${r.len ? `${kf(r.len)} km` : 'hemen burada'}. Parça ${tl(SK.parcaUcret(e))}.</div></div><button class="cta" id="yk">${cek(ip.c, 'e')} yük bul</button>`; } }
  if (e.d === 2) b += `<p class="k">${k.x}</p><div class="gr">${sat('Müzeye girdiği gün', G.dateOf(e.t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }))}${sat('Haftalık ziyaretçi geliri', tl(Math.round(k.p * .045 / 500) * 500))}</div>`;
  const T = kabuk(tl(S.cash), b), o = (i, f) => { const q = T.querySelector('#' + i); if (q) q.onclick = f; }; goster({ ...SK.rozetOf(k), cab: k.cab, ax: k.cab === 'amerika' ? 3 : 2, hp: 300, tr: 'tente', color: e.d === 1 && son && a.c ? a.c : ren, boya: '', say: '', plate: `${String(k.yer > 99 ? S.hq : k.yer).padStart(2, '0')} HA 0${String(k.y).slice(2)}`, name: '', bar: false, led: false, rim: '', liv: 'dalga', dirt: 0, load: '', pas: a.c && son && e.d === 1 ? 0 : SK.pasOran(e) }, 'depo', 'klasik', !a.dn); a.dn = 1; on(T, '[data-c]', q => { a.c = q.c; klasik(a); }); o('al', () => { if (SK.klasikAl(e)) { toast('Hurda merkeze çekildi', 'good'); AU.hiss(); } klasik(a); });
  o('bo', () => { if (SK.klasikBoya(e, ren)) { AU.horn(); hap('HEAVY'); show(`<h2>${k.n} yeniden parlıyor</h2><p>${k.x}</p><p>Artık müzende. Her hafta ziyaretçi geliri bırakır, itibarını da artırır.</p><button class="cta" data-x>Kornaya bas</button>`); } klasik(a); });
  o('yk', () => { if (!bosta(t) || !t.drv) return toast('Önce bir aracın boşa çıkması gerek', 'warn'); if (!G.canGo(t, { from: t.city, to: ip.c })) return toast('Avrupa’ya 2014 ve sonrası bir çekici gerekir', 'warn'); U.sel = t.id; if ((CITY[t.city].il || t.city) === ip.c) return toast(`Aracın zaten ${cek(ip.c, 'de')}. Buradan bir yük al, parça da gelir.`, 'warn'); G.hedefYuk(t, ip.c); A('git', 'yuk', { c: ip.c }); });
}
export { reqs, sure, yolFoto, RIFAT };

export const yolSahneAc = () => { salonKapat(); sahne('yol'); };
