// Oyun döngüsü, olaylar, harita ekranı, gezinme ve açılış
import { CITY, REG, REGX, TRAILER, MODEL, LEVEL, SAY, COLORS, TRAIT, CHAP, HQ, SEK, ZOR } from './data.js';
import { OGUT, MANSET, KISA } from './metin.js';
import * as G from './sim.js';
import * as SK from './surek.js';
import * as M from './map.js';
import * as V from './scene.js';
import { $, U, AU, esc, tl, kisa, cn, cek, ek, kf, ond, on, put, hap, cap, opt, setOpt, KEY, save, load, pack, unpack, toast, show, next, sor, ik, plaka, dash, cub, sat, sec, para, yuz, sekYuz, RIFAT, durum, gorunus, yolda, gemide, bosta, kalanSure, yolFoto, tirCiz } from './ortak.js';
import { sahne, glAc, goster as salonGoster, arka, salonKare, salonKapat, merkez, merkezYaz, islem, SALON, surukle, sezonResim } from './salon.js';
import { SCR, sayfa, cal, kart } from './ekran.js';
import * as D from './surus.js';
import { sinir } from './ekran2.js';
import './ekran3.js';
import { hedefYaz } from './ekran4.js';
import * as MS from './meslek.js';
import * as SF from './sefer.js';
import './ekran5.js';
import { sirketRoz } from './ekran6.js';
import { kilitBak, EK7 } from './ekran7.js';
import * as KT from './kilit.js';
import { gez, geziTik, EK8 } from './ekran8.js';
import { EK9 } from './ekran9.js';
import * as EG from './egitim.js';
import { gcGir, gcEsle } from './yaris.js';
import { egimBasla } from './kabindug.js';

const { bus } = G; U.kok = {}; AU.A.mute = !opt.ses;
addEventListener('pointerdown', () => { const f = !AU.A.on; AU.wake(); if (f) { AU.A.on = 1; egimBasla(); } });

/* ---- Gezinme: dört ana bölüm, üstüne açılan sayfalar ---- */
const TAB = [['merkez', 'Merkez'], ['yuk', 'Yükler'], ['harita', 'Harita'], ['sirket', 'Şirket']];
function nav() {
  const S = G.S, idle = S.trucks.filter(t => bosta(t) && t.drv).length, roz = { yuk: idle, sirket: sirketRoz() }, ac = U.tab === 'surus' ? 'merkez' : U.tab;
  put('nav', TAB.map(([k, n]) => `<button data-t="${k}" class="${ac === k ? 'on' : ''}">${ik(k)}${n}${roz[k] ? `<em>${roz[k]}</em>` : ''}</button>`).join(''));
}
$('nav').onclick = e => { const b = e.target.closest('button'); if (b) git(b.dataset.t); };
function git(tab, a) { if (a) U.kok[tab] = { ...a }; else if (tab === 'yuk') { const k = U.kok.yuk; if (k) k.c = 0; } U.tab = tab; U.yigin = []; goster(1); }
function ac(s, a = {}) { U.yigin.push({ s, a }); goster(1); }
function geri() { U.yigin.pop(); goster(0, 1); }
function goster(bas, don) {
  const u = U.yigin.at(-1); $('perde').hidden || U.perde || ($('perde').hidden = true);
  if (u && SALON[u.s]) { $('nav').hidden = true; if (don) u.a.dn = 0; SALON[u.s](u.a); }
  else if (u || ['yuk', 'surus', 'sirket'].includes(U.tab)) { salonKapat(); sahne('sayfa'); $('nav').hidden = false; sayfa(bas); }
  else if (U.tab === 'merkez') { $('nav').hidden = false; merkez(); }
  else { salonKapat(); $('nav').hidden = false; harita(); }
  nav(); U.gerek = true;
}
const hizla = s => { U.hiz = s; $('hiz')?.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.s === s)); };
/* Sol kenardan sağa kaydırınca geri döner */
{ let k = null; const a = $('app'); a.addEventListener('pointerdown', e => { const r = a.getBoundingClientRect(); k = U.yigin.length && e.clientX - r.left < 24 && !U.modal && ['sayfa', 'garaj'].includes(U.view) ? [e.clientX, e.clientY] : null; }, true); a.addEventListener('pointermove', e => { if (k && e.clientX - k[0] > 64 && Math.abs(e.clientY - k[1]) < 50) { k = null; geri(); } }, true); a.addEventListener('pointerup', () => { k = null; }, true); a.addEventListener('pointercancel', () => { if (k) k = null; }, true); }

/* ---- Harita ---- */
function harita() {
  U.view = 'map'; sahne('harita'); const h = $('harita'); if (!h.firstChild) {
    h.innerHTML = `<div class="hust"><div class="pul" id="hkas"><b id="hr-kasa"></b><small id="hr-gun"></small></div><div class="pul" id="hiz">${[[0, '❚❚'], [1, '1×'], [4, '4×'], [12, '12×']].map(([s, n]) => `<button data-s="${s}" ${s ? '' : 'aria-label="Durdur"'}>${n}</button>`).join('')}</div></div><button class="pul" id="hedef"></button><div class="pul" id="hzum"><button data-z="1.5" aria-label="Yakınlaş">${ik('arti')}</button><button data-z=".67" aria-label="Uzaklaş">${ik('eksi')}</button><button data-z="0" aria-label="Bütün harita">${ik('hepsi')}</button></div><div id="dock"></div>`;
    $('hiz').onclick = e => { const b = e.target.closest('button'); if (b) hizla(+b.dataset.s); }; $('hzum').onclick = e => { const b = e.target.closest('button'); if (b) +b.dataset.z ? M.zoom(+b.dataset.z) : M.all(); }; $('hedef').onclick = () => ac(G.S.is ? 'isyeri' : 'defter');
    $('dock').onclick = e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (b.dataset.a === 'x') { U.sel = null; U.gerek = true; return; } if (b.dataset.id) U.sel = +b.dataset.id; islem(b.dataset.a, b.dataset); };
    M.init($('m1'), $('m2'), h => { if (h?.truck) { U.sel = h.truck.id; M.view.sel = null; } else if (h?.city) { U.sel = null; M.view.sel = h.city; const n = G.S.offers.filter(o => o.from === h.city).length; toast(`${cn(h.city)}: ${G.wxAt(h.city)}, ${n ? n + ' yük ilanı' : 'ilan yok'}`); } else { U.sel = null; M.view.sel = null; } M.redraw(); U.gerek = true; });
    const t = G.S.trucks.find(t => t.id === U.sel) || G.S.trucks[0], c = M.truckPos(t); Object.assign(M.view, { x: c.x, y: c.y, k: 1.4 }); M.zoom(1); hizla(U.hiz);
  }
  M.redraw(); dock();
}
function dock() {
  const S = G.S, c = CHAP[S.chap]; $('hedef').hidden = !c; if (S.is) { const h = hedefYaz(); put('hedef', `<b>Kendi tırın</b>${cub(h.v / h.n * 100)}<small>${kisa(h.v)} / ${kisa(h.n)} birikti</small>`); } else if (c) { const v = Math.max(0, Math.min(c.n, c.q(S))); put('hedef', `<b>${c.t}</b>${cub(v / c.n * 100)}<small>${kf(v)} / ${kf(c.n)}, ${tl(c.r)} ödül</small>`); }
  const t = S.trucks.find(t => t.id === U.sel); let h = '';
  if (t) { const y = yolda(t), g = gemide(t), j = t.job, yol = (y || g) && t.rt; h = `<div class="dk"><div class="sat"><div><h3>${j ? `${cek(j.from, 'den')} ${cek(j.to, 'e')}` : cn(t.city)}</h3><small>${plaka(t)} ${j ? esc(j.p) : MODEL[t.m].n}</small></div><button class="yuv" data-a="x" aria-label="Kapat">${ik('x')}</button></div>${j ? `${cub(yol && t.ph !== 'boş git' ? t.pos / t.rt.len * 100 : t.ph === 'boşalt' ? 100 : 0)}<div class="sat"><small>${durum(t)}</small><small>${kalanSure(t)}</small></div>` : `<small>${durum(t)}</small>`}<div class="duo g">${y ? `<button class="cta" data-a="tam">Baştan sona sür</button><button class="iki" data-a="cam">Yolda izle</button>` : t.ph === 'yükle' ? '<button class="cta" data-a="tam">Baştan sona sür</button>' : t.hs ? '<button class="cta" data-a="topla">Tırı topla</button>' : t.ph === 'boşalt' && !t.dock ? '<button class="cta" data-a="dok">Rampaya yanaştır</button>' : bosta(t) && t.drv ? `<button class="cta" data-a="yukbul">${S.is ? 'İş emri al' : 'Yük bul'}</button>` : !t.drv ? '<button class="cta" data-a="gar">Şoför ata</button>' : '<button class="cta" disabled>Bekleniyor</button>'}${y ? '' : '<button class="iki" data-a="gar">Garaj</button>'}</div></div>`; }
  else { const L = S.trucks.filter(t => bosta(t) && t.drv); if (L[0]) h = `<div class="dk"><div class="sat o"><div><h3>${L.length > 1 ? `${L.length} araç yük bekliyor` : `${cek(L[0].city, 'de')} yük bekliyor`}</h3><small>${L.length > 1 ? L.slice(0, 3).map(t => cn(t.city)).join(', ') : plaka(L[0])}</small></div><button class="cta ufak" data-a="yukbul" data-id="${L[0].id}">Yük bul</button></div></div>`; else { const i = Math.floor(performance.now() / 16000) % OGUT.length; h = `<div class="dk"><div class="kisi">${yuz(RIFAT)}<div><b style="font-size:15.5px">Rıfat Usta</b><p style="color:#d3dae1">${OGUT[i]}</p></div></div></div>`; } }
  put('dock', h);
}
/* Kasadaki para sayarak değişir */
let gor = 0; function kasa(dt) { const S = G.S; gor += (S.cash - gor) * Math.min(1, dt * 9); if (Math.abs(S.cash - gor) < 2) gor = S.cash; const id = U.view === 'map' ? 'hr-kasa' : 'mk-kasa', e = $(id), x = gor >= 1e8 ? kisa(gor) : tl(gor); if (e && e.textContent !== x) { e.textContent = x; e.className = S.cash < 0 ? 'eks' : ''; } if (U.view === 'map') { const d = G.dateOf(), w = `${d.toLocaleDateString('tr-TR', { weekday: 'short' })} ${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}, ${String(d.getHours()).padStart(2, '0')}.${String(Math.floor(d.getMinutes() / 10) * 10).padStart(2, '0')}`, g = $('hr-gun'); if (g && g.textContent !== w) g.textContent = w; } }

/* ---- Olaylar ---- */
const opts = L => L.map((o, i) => `<button class="opt" data-i="${i}"><b>${o[0]}</b>${typeof o[1] === 'string' ? `<span>${o[1]}</span>` : ''}</button>`).join(''), resim = f => `<img src="${f}.webp" alt="" style="width:calc(100% + 36px);margin:-22px -18px 0;height:168px;object-fit:cover">`;
bus.toast = toast; bus.sound = AU.cash; bus.hold = () => U.modal === 1; bus.change = () => { U.gerek = true; };
bus.event = ev => { AU.beep(520, .15, 'square', .04); show(`${resim('r_' + yolFoto(ev.t.job))}<h2>${ev.title}</h2><p>${esc(ev.x)}</p><div>${plaka(ev.t)}</div>${ev.e.o.map((o, i) => `<button class="opt" data-i="${i}"><b>${o.t}</b><span>${o.s}</span></button>`).join('')}`, '', b => on(b, '.opt', d => { const o = ev.e.o[+d.i]; if (o.drive) { next(); D.eventDrive(ev, o.drive); return; } const r = G.choose(ev, +d.i); next(); if (r) toast(r, r.startsWith('Sorunsuz') ? 'good' : 'bad'); })); };
bus.story = v => show(`<div class="kisi">${yuz(v.d)}<div><h2>${v.d.n}</h2><small>${TRAIT[v.d.k].n}, ${v.d.as + 1}. bölüm</small></div></div><p>${esc(v.x)}</p>${opts(v.st.o)}`, '', b => on(b, '.opt', d => { G.storyPick(v.d, v.st, +d.i); next(); }));
bus.move = v => { const f = x => x.replaceAll('{r}', v.r.n).replaceAll('{b}', REG[v.b] || 'Marmara'); show(`<h2>${v.h.t}</h2><p>${f(v.h.x)}</p>${opts(v.h.o.map(o => [f(o[0]), f(o[1])]))}`, '', b => on(b, '.opt', d => { const r = G.movePick(v, +d.i); next(); if (r) toast(r, r.startsWith('İşe') ? 'good' : 'bad'); })); };
bus.season = z => show(`${resim({ karkis: 'r_kar', hasat: 'r_ova' }[z.id] || 'r_aksam')}<h2>${z.n}</h2><p>${z.x}</p><p>${z.g} gün sürecek. Etkilenen yükler “Sezon” etiketiyle görünür.</p><button class="cta" data-x>Anladım</button>`);
bus.level = l => { AU.horn(); show(`<h2>Yeni unvan: ${LEVEL[l - 1].n}</h2><p>Garajında ${G.slots()} araçlık yer var. Banka da kapıyı biraz daha araladı.</p><div class="gr">${[...Object.values(TRAILER).filter(t => t.lv === l).map(t => sat(`${t.n} dorse`, 'açıldı')), ...Object.values(MODEL).filter(t => t.lv === l && l > 1).slice(0, 5).map(t => sat(t.n, 'galeride')), ...(l === 2 ? [sat('İhaleler', 'açıldı')] : []), ...(l === 3 ? [sat('Komşu ülkeler', 'belge al')] : []), ...(l === 4 ? [sat('Filo müdürü', 'işe alınabilir')] : []), ...SK.BINA.filter(b => b.lv === l).map(b => sat(b.n, 'taşınabilirsin'))].join('') || sat('Kredi limitin', 'arttı')}</div><button class="cta" data-x>Devam</button>`); };
bus.chapter = (c, n) => { AU.cash(); show(`<h2>${c.t}: tamam</h2><p>Kasana <b class="am">${tl(c.r)}</b> girdi.</p>${n ? `<div class="kap"><h3>${n.t}</h3><p>${n.x}</p></div>` : '<p>Yol defterinin son sayfasını da doldurdun. Bundan sonrası senin yolun.</p>'}<button class="cta" data-x>Yola devam</button>`); };
bus.tender = () => toast('Yeni ihale açıldı', 'warn');
bus.week = (w, old = [], lg) => {
  const S = G.S, L = { nav: S.is ? 'Ücretin' : 'Navlun geliri', yakit: 'Yakıt', hgs: 'Geçiş ücretleri', maas: 'Maaş ve harcırah', tamir: 'Tamir', sabit: 'Sigorta, SGK, aidat', kdv: 'KDV', borc: 'Senet, taksit, kredi', tes: 'İstasyon ve yol yardım', diger: 'Diğer' }, A = MANSET.filter(m => m.q(S, w)), m = A.length > 1 && Math.random() < .75 ? A[Math.floor(Math.random() * (A.length - 1))] : A.at(-1), h = m.t[Math.floor(Math.random() * m.t.length)].replace('{f}', S.name), k = [...KISA].sort(() => Math.random() - .5).slice(0, 2), ok = old.filter(g => g.ok).length;
  show(`<header><b>YOL POSTASI</b><span>${G.dateOf().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}, sayı ${Math.max(1, Math.floor(S.t / 168))}</span></header><h2>${esc(h)}</h2><img src="${['r_otoyol', 'r_dag', 'r_avrupa', 'r_ova', 'r_aksam', 'r_sehir'][Math.floor(S.t / 168) % 6]}.webp" alt=""><p>${m.x}</p><div class="cols"><p><b>Kısa kısa.</b> ${k[0]}</p><p>${k[1]}</p></div><div>${Object.entries(L).filter(([k]) => Math.round(w[k] || 0)).map(([k, n]) => sat(n, para(w[k]))).join('')}${sat('Haftanın sonucu', para(w.net), 'top')}</div>${lg ? `<small>${SK.KUME[lg.k0]}: ${lg.i}. sıra${lg.m ? `, ${tl(lg.m)} ödül` : ''}${lg.k > lg.k0 ? '. Bir üst lige çıktın.' : lg.k < lg.k0 ? '. Bir alt lige düştün.' : '.'}</small>` : ''}<small>${old.length ? `Haftanın işlerinden ${ok} / ${old.length} tamamlandı. ` : ''}${S.senet.left ? `Rıfat Usta’ya kalan senet: ${S.senet.left}.` : ''}</small><button class="cta" data-x>Yeni hafta</button>`, 'gazete');
};
bus.pas = (c, m, b) => { toast(`Pasaporta yeni damga: ${cn(c)}, +${tl(m)}`, 'good'); if (b) show(`<h2>${REGX[CITY[c].reg]} tamam</h2><p>Bölgedeki bütün şehirlere yük götürdün. Pasaportun bu sayfası doldu.</p><b class="am" style="font-size:30px">${tl(b)}</b><button class="cta" data-x>Yola devam</button>`); };
bus.badge = r => { gcEsle(); AU.cash(); hap('MEDIUM'); toast(`Rozet: ${r[1]}`, 'warn'); }; bus.task = (t, m) => { AU.cash(); toast(`Haftanın işi tamam: ${t}, +${tl(m)}`, 'good'); };
bus.gun = () => { AU.cash(); toast('Bugünün işi tamam, ödülün Merkez’de', 'good'); }; bus.kademe = k => toast(`Sezon: ${k}. kademe açıldı`, 'good');
bus.sezon30 = e => show(`<h2>Yeni ay, yeni sezon</h2><p>Geçen sezonu ${Math.min(SK.KADEME, Math.floor(e.p / SK.KP))}. kademede bitirdin. ${SK.sezonAy()[0]} başladı, ödüller değişti.</p><button class="cta" data-x>Hadi bakalım</button>`);
bus.klasik = ({ e, k }) => show(`<img src="e_${k.id}.webp" alt="" style="width:calc(100% + 36px);margin:-22px -18px 0;height:210px;object-fit:cover"><h2>Yolda bir söylenti</h2><p>${k.yt} bir <b>${k.n}</b> varmış. ${k.x}</p><button class="cta" id="kg">Gidip bakalım</button><button class="iki" data-x>Sonra</button>`, '', b => b.querySelector('#kg').onclick = () => { next(); ac('klasik', { id: e.id }); });
bus.parca = ({ p, u, k, son }) => { AU.cash(); hap('MEDIUM'); toast(`${k.n}: ${p.n.toLocaleLowerCase('tr')} bulundu, ${tl(-u)}`, 'good'); if (son) show(`<h2>${k.n} tamamlandı</h2><p>Bütün parçalar yerine oturdu. Geriye bir kat boya kaldı.</p><button class="cta" id="kg">Rengini seç</button><button class="iki" data-x>Sonra</button>`, '', b => b.querySelector('#kg').onclick = () => { next(); ac('klasik', { id: k.id }); }); };
bus.usta = d => toast(`${d.me ? 'Sen' : d.n}: yeni uzmanlık seçilebilir`, 'warn');
bus.call = ({ o, t }) => { cal(2); const S = G.S, k = S.sek && SEK[S.sek.k], e = k && G.estimate(t, o), ip = e ? (e.net < 0 ? 'Bu iş zarar yazar, bulaşmayın.' : e.net / e.h > 1400 ? 'Kaçırmayın, iyi para.' : 'Fena değil, biraz daha isteyin.') : ''; show(`<svg class="tel" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#0d7a45"/><path d="M26 22c4-3 7-2 9 2l3 6c1 3 0 5-3 7 2 6 6 10 12 13 2-3 4-4 7-3l6 3c4 2 5 5 2 9-4 5-10 6-16 3C35 57 25 47 22 36c-2-6-1-11 4-14z" fill="#fff"/></svg><h2 style="text-align:center">Telefon çalıyor</h2><p>${esc(o.x0)}</p><div style="pointer-events:none">${kart(o, t, 0, 1, [])}</div>${ip ? `<small>${k.n} fısıldıyor: “${ip}”</small>` : ''}<button class="opt" data-c="ok"><b>Olur, yaz bizi</b><span>Yük listene düşer, altmış saat bekler</span></button><button class="opt" data-c="up"><b>Yüzde on sekiz fazlasına gelirim</b><span>Kızıp kapatabilir</span></button><button class="opt" data-c="no"><b>Müsait değiliz</b><span>Kapat</span></button>`, '', b => on(b, '[data-c]', d => { next(); if (d.c === 'no') return; const r = G.takeCall(o, d.c === 'up'); r === 'kapat' ? toast('Telefonu yüzüne kapattı', 'bad') : r === 'ayni' ? toast('Fiyat değişmedi, yük listende', 'warn') : toast(`Anlaştınız: ${tl(o.pay)}`, 'good'); U.gerek = true; })); };
bus.sinir = sinir;
bus.over = () => { try { localStorage.removeItem(KEY); } catch {} show(`<h2>İcra kapıda</h2><p>Kasa haftalarca ekside kaldı, elde satılacak araç da kalmadı. ${esc(G.S.name)} tabelası indi.</p><p>${G.S.st.del} teslimat, ${kf(G.S.st.km)} km yol yaptın.</p><button class="cta" id="re">Yeniden başla</button>`, '', b => b.querySelector('#re').onclick = () => { next(); intro(); }); };

/* ---- İkinci nesil ---- */
function devir() {
  const S = G.S, a = { ad: '', hq: S.hq, r: S.trucks[0]?.color || COLORS[1], m: 'isim' }, ciz = () => show(`<h2>Direksiyonu devret</h2><p>${esc(S.name)} bundan sonra kimin elinde büyüyecek?</p><input type="text" id="dad" maxlength="14" placeholder="Çocuğunun adı" value="${esc(a.ad)}" autocomplete="off"><h3>Hangi şehirde başlasın?</h3><div class="hq">${HQ.map(q => `<button data-h="${q.id}" class="${q.id === a.hq ? 'on' : ''}"><b>${cn(q.id)}</b></button>`).join('')}</div><h3>Ona ne bırakıyorsun?</h3>${Object.entries(SK.MIRAS).map(([k, [n, x]]) => `<button class="opt" data-m="${k}" style="${a.m === k ? 'box-shadow:inset 0 0 0 2px var(--far)' : ''}"><b>${n}</b><span>${x}</span></button>`).join('')}<button class="cta" id="dok">Devret</button><button class="iki" data-x>Henüz değil</button>`, '', b => { const g = $('dad'); g.oninput = () => { a.ad = g.value; }; on(b, '[data-h]', d => { a.hq = +d.h; next(); ciz(); }); on(b, '[data-m]', d => { a.m = d.m; next(); ciz(); }); b.querySelector('#dok').onclick = () => { if (!a.ad.trim()) return toast('Bir isim yaz', 'warn'); next(); const ad = a.ad.trim(); SK.devret(ad, a.hq, a.r, a.m); U.sel = null; gor = G.S.cash; save(); $('harita').innerHTML = ''; git('merkez'); AU.horn(); show(`<h2>${G.S.nesil}. nesil başladı</h2><p>${esc(ad)} iki çekiciyle ${cek(a.hq, 'de')} kontağı çevirdi. Müzen, koleksiyonun ve belgelerin onunla.</p><button class="cta" data-x>Yola çık</button>`); }; }); ciz();
}

/* ---- Telefon kapalıyken: bildirim ve geçen süre ---- */
async function bildir(ac) { const L = cap()?.LocalNotifications; if (!L) return; if (ac) { const r = await L.requestPermissions().catch(() => null); if (r?.display !== 'granted') { setOpt('bil', 0); toast('Telefonun ayarlarından bildirime izin vermelisin', 'warn'); return; } setOpt('bil', 1); toast('Tır varınca haber vereceğiz', 'good'); } else { setOpt('bil', 0); bilSil(); } }
async function bilSil() { const L = cap()?.LocalNotifications; if (!L) return; try { const p = await L.getPending(); if (p.notifications.length) await L.cancel({ notifications: p.notifications.map(n => ({ id: n.id })) }); } catch {} }
async function bilKur() { const L = cap()?.LocalNotifications, S = G.S; if (!L || !opt.bil || !S || S.over) return; try { await bilSil(); const N = SK.varislar().filter(v => v.ms > 12e4).slice(0, 3).map((v, i) => ({ id: 11 + i, title: `Tır ${ek(v.c, 'e')} vardı`, body: `${v.p}, ${v.yuk.toLocaleLowerCase('tr')} teslim edildi. Sıradaki yük seni bekliyor.`, schedule: { at: new Date(Date.now() + v.ms), allowWhileIdle: true } })); const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(19, 30, 0, 0); if (S.seri.n > 0) N.push({ id: 30, title: `${S.seri.n} günlük serin sürüyor`, body: 'Yarının işi hazır, kısa bir sefer yeter.', schedule: { at: d, allowWhileIdle: true } }); if (N.length) await L.schedule({ notifications: N }); } catch (e) { console.warn('bildirim', e); } }
const yoklama = () => { const S = G.S; if (!S || S.over || !S.zaman) return; const ms = Date.now() - S.zaman; if (ms > 6e5) { SK.yokken(ms); gor = S.cash; U.gerek = true; } };
function bilSor() { if (opt.bil || opt.bilS || !cap()?.LocalNotifications || G.S.st.del < 3 || U.modal) return; setOpt('bilS', 1); show(`<h2>Tır varınca haber verelim mi?</h2><p>Oyun kapalıyken de tırların yoldadır. Biri teslimatını bitirince kısa bir bildirim gelir.</p><button class="cta" id="bh">Haber ver</button><button class="iki" data-x>Şimdi değil</button>`, '', b => b.querySelector('#bh').onclick = () => { next(); bildir(1); }); }

/* ---- Açılış ---- */
let kapak = 0;
function intro() {
  U.dur = true; U.view = 'intro'; U.yigin = []; U.tab = 'merkez'; U.sel = null; salonKapat(); sahne('bos'); $('nav').hidden = true; const old = load(); let c = COLORS[0], h = 34, nm = '', zr = 'normal', kr = 'is';
  const I = $('intro'), kur = () => { U.salon = 'form'; salonGoster({ cab: 'burun', ax: 2, hp: 240, tr: 'tente', liv: 'dalga', dirt: .15, color: c, say: SAY[0], plate: String(h).padStart(2, '0') + ' RU 1994', name: nm || 'Uzun Yol', load: null, rim: '', boya: '' }, 'kohne', 'form', 0); };
  const gir = () => { kapak = 0; I.hidden = true; I.innerHTML = ''; basla(); };
  // Kapak: gerçek yol fotoğrafı, firma özeti, tek büyük düğme
  const kap = () => {
    kapak = 1; salonKapat(); sahne('bos'); I.hidden = false; I.className = 'kp'; I.innerHTML = `<img class="kf" src="giris.jpg" alt=""><div class="kl"><h1><span>Uzun</span><span class="y">Yol<i></i></span></h1></div><div class="kb">${old ? `<div class="kc"><b>${esc(old.name)}</b><small>${old.st.del} teslimat, ${old.trucks.length} araç</small><em>${tl(old.cash)}</em></div><button class="kg" id="ct">Devam et</button><button class="kn" id="nn">Yeni şirket kur</button>` : `<p>Önce başkasının tırını sür. Biriktir, kendininkini al, filonu kur.</p><button class="kg" id="nn">Yola çık</button>`}</div>`;
    if ($('ct')) $('ct').onclick = () => { G.setState(old); if (!old.used.length) G.usedLot(); G.fillOffers(); gir(); }; $('nn').onclick = () => { kapak = 0; I.className = ''; form(); };
  };
  const form = () => { sahne('form'); arka('kohne', 'form'); I.innerHTML = `<button class="yuv" id="kg" aria-label="Geri">${ik('geri')}</button><form><h3>Nasıl başlamak istersin?</h3><div class="hq"><button type="button" data-kr="is" class="${kr === 'is' ? 'on' : ''}"><b>Şoför olarak</b>Karadayı Nakliyat’ın tırını sür, para biriktir</button><button type="button" data-kr="" class="${kr ? '' : 'on'}"><b>Kendi tırımla</b>1994 model kamyon, yirmi senet</button></div><label for="nm"><h3>Kuracağın firmanın adı</h3></label><input type="text" id="nm" maxlength="18" placeholder="Örneğin Bereket Nakliyat" autocomplete="off" value="${esc(nm)}"><h3>Kendi tırının rengi</h3><div class="renk">${COLORS.map(x => `<button type="button" data-c="${x}" class="${x === c ? 'on' : ''}" style="background:${x}" aria-label="Renk ${x}"></button>`).join('')}</div><h3>Nereden yola çıkıyorsun?</h3><div class="hq">${HQ.map(q => `<button type="button" data-h="${q.id}" class="${q.id === h ? 'on' : ''}"><b>${cn(q.id)}</b>${q.d}</button>`).join('')}</div><h3>Yolun nasıl olsun?</h3><div class="hq u3">${Object.entries(ZOR).map(([k, z]) => `<button type="button" data-zr="${k}" class="${k === zr ? 'on' : ''}"><b>${z.n}</b>${z.d}</button>`).join('')}</div><button class="cta">Anahtarı al</button></form>`;
    const f = I.querySelector('form'); $('kg').onclick = kap; f.onsubmit = e => { e.preventDefault(); G.newGame(nm.trim() || 'Bereket Nakliyat', h, c, zr, kr); gir(); EG.basla(); ilk(); }; const sc = (s, b) => f.querySelectorAll(s).forEach(x => x.classList.toggle('on', x === b));
    const i = $('nm'); i.oninput = () => { nm = i.value; }; i.onchange = kur; on(f, '[data-c]', (d, b) => { c = d.c; sc('[data-c]', b); kur(); }); on(f, '[data-kr]', (d, b) => { kr = d.kr; sc('[data-kr]', b); }); on(f, '[data-zr]', (d, b) => { zr = d.zr; sc('[data-zr]', b); }); on(f, '[data-h]', (d, b) => { h = +d.h; sc('[data-h]', b); }); kur(); };
  // Kapak dururken 3B hazırlanır; oyuna girince beklemek gerekmez
  let dv = 0; try { dv = +sessionStorage.uyDevam || 0; delete sessionStorage.uyDevam; } catch {}
  kap(); if (dv && old) return $('ct').click(); setTimeout(async () => { if (!kapak || !glAc()) return; const y = SK.BINA[old?.bina || 0].yer, t = old?.trucks[0]; V.setTruck(t ? { ...gorunus(t), name: old.name } : { cab: 'burun', ax: 2, hp: 240, tr: 'tente', liv: 'dalga', dirt: .15, color: c, say: SAY[0], plate: '34 RU 1994', name: 'Uzun Yol', load: null, rim: '', boya: '' }); await V.foto(y, { kon: [1.35, 10.6, -29] }).catch(() => {}); if (kapak) await V.hazirBekle(); for (const q of (old?.trucks || []).slice(1, 3)) { await new Promise(r => setTimeout(r, 160)); if (!kapak) return; V.onTir({ ...gorunus(q), name: q.ad || old.name }); } }, 600);
}
function ilk() { if (G.S.is) { const q = MS.isveren(); return show(`<div class="kisi">${yuz(q.p.yuz)}<div><h2>İlk iş günün</h2><small>${q.p.n}, Karadayı Nakliyat</small></div></div><p>“Ula yeni şoför sen misun? Al anahtarı. Mazot benden, yol senden. Yükü sağlam götür, vaktinde ol.”</p><div class="gr">${sat('Yevmiyen', `${tl(q.y)} / gün`)}${sat('Km ücretin', `${q.km} ₺`)}${sat('Cebindeki', tl(G.S.cash))}</div><p>${tl(MS.RIFAT)} biriktirince Rıfat Usta’nın kamyonunu alıp kendi işini kurabilirsin.</p><button class="cta" id="ok">İş emirlerine bak</button>`, '', b => b.querySelector('#ok').onclick = () => { next(); git('yuk'); }); } show(`<div class="kisi">${yuz(RIFAT)}<div><h2>İlk yükünü bul</h2><small>Rıfat Usta anahtarı uzatıyor</small></div></div><p>Kasanda <b class="am">${tl(G.S.cash)}</b> var. Her pazartesi <b>${tl(G.S.senet.amt)}</b> senet ödeyeceksin.</p><p>Teslimattan sonra tır vardığı şehirde kalır. İyi patron, dönüş yükünü de düşünür.</p><button class="cta" id="ok">Yüklere bak</button>`, '', b => b.querySelector('#ok').onclick = () => { next(); git('yuk'); }); }
function basla() { U.dur = false; if (opt.radyo && opt.ses) AU.radio(opt.radyo); U.sel = null; yoklama(); SK.sezonKontrol(); if (!G.S.lig) SK.ligKur(); SK.gunKontrol(); gor = G.S.cash; U.hiz = 1; U.kok = {}; if ($('harita').firstChild) { const c = M.truckPos(G.S.trucks[0]); Object.assign(M.view, { x: c.x, y: c.y, k: 1.4 }); hizla(1); } git('merkez'); if (G.S.yen !== 16) { if (G.S.st.del > 0) yenilik(); G.S.yen = 16; } }
/* Eski kayıtla dönene bir kez: neler eklendi */
function yenilik() { show(`${resim('m_rota0')}<h2>Yeni yollar, süslü tırlar</h2><div class="gr">${[['Büyük yollar', 'Kapadokya, Karadeniz kıyısı, çöl ve Alpler'], ['Tırını süsle', 'Alev, tabela, koruma, flama, cam yazısı'], ['Gerçek kabin', 'Düğmelere dokun, telefonu eğerek sür'], ['Yolda kalanlar', 'Lastik değiştir, yük topla, akü takviyesi yap'], ['Piyasa', 'Mazotu ucuzken doldur, fiyatı bağla'], ['Elektrikli tırlar', 'Dört model, garajına şarj ünitesi'], ['Yarışma', 'Haftanın parkuru ve arkadaş kodu']].map(([a, b]) => `<div class="sat o"><span>${a}<small>${b}</small></span></div>`).join('')}</div><button class="cta" data-x>Yola çık</button>`); }

Object.assign(SCR, EK7, EK8, EK9); setTimeout(gcGir, 2500); KT.baslat().then(() => { U.gerek = true; });
Object.assign(U.fn, { kilitBak, gez, islem, git, ac, geri, goster, hizla, cam: D.cam, tripDock: D.tripDock, play: D.play, mola: D.mola, kurtar: D.kurtar, sinirGec: D.sinirGec, camKapat: D.kapat, drive: D.drive, gunluk: D.gunluk, basla, intro, bildir, devir, tamBas: SF.tamBas, tamBirak: SF.tamBirak, yolcuIn: SF.yolcuIn, kontrol: SF.kontrol });

/* ---- Döngü ---- */
let last = performance.now(), saveT = 0, sonW = '', sonT = 0;
function yolTik(dt, n) {
  const b = D.board(); if (!b) return; const { t, i } = b, S = G.S, dur = t.rest > S.t || t.till > S.t, y = D.yeri(t); if (y !== U.yer && !U.modal) return D.cam();
  if (U.tik % 20 === 0 && !y) { V.pickF({ gun: i.gun, lat: i.lat, yon: i.yon }); const w = i.reg + i.wx + i.place + i.road; if (w === sonW || n - sonT > 6000) { if (w !== sonW) { sonW = w; sonT = n; } V.setWorld({ reg: i.reg, wx: i.wx, place: i.place, road: i.road, sign: U.tik % 600 === 0 ? i.sign : undefined }, 0); } }
  if (!U.modal) V.frame(dt, { h: G.hour(), nav: [i.c.n, `${i.sign[1]} km`], v: (t.v || 75) * (U.hiz ? 1 : 0), stop: dur || !U.hiz }); if (!dur) D.telsiz(D.telCtx(i, G.hour())); D.ses(!U.modal && !dur && !!U.hiz, i.wx);
}
function loop(n) {
  requestAnimationFrame(loop); const dt = Math.min(.1, (n - last) / 1000), v = U.view; last = n; U.tik++;
  if (v === 'intro') { if (!kapak) salonKare(dt); return; } if (!G.S || U.dur) return; const yol = v === 'yol', ana = v === 'map' || v === 'merkez';
  if ((yol || ana) && !U.modal && !U.perde && !U.tam) { G.advance(dt * U.hiz * (ana ? .75 : .07)); saveT += dt; if (saveT > 6) { saveT = 0; save(); if (ana) bilSor(); } }
  EG.tik(dt); if (U.perde) return; if (U.tam && !U.modal && v !== 'stage' && v !== 'mola') SF.tamTik(); else if (v === 'ara' && !U.modal && !U.tam) goster();
  if (U.view !== v) return; if (v === 'map') M.draw(n / 1000, U.sel); else if (v === 'merkez' || v === 'garaj') salonKare(dt); else if (v === 'stage') D.stageTick(dt); else if (v === 'gezi') geziTik(dt); else if (v === 'mola') D.molaTik(dt); else if (yol) yolTik(dt, n);
  if (!ana) return; kasa(dt); if (U.tik % 15 === 0 || U.gerek) { if (v === 'map') dock(); else merkezYaz(U.gerek); if (U.gerek || U.tik % 60 === 0) nav(); U.gerek = false; }
}
document.addEventListener('visibilitychange', () => { AU.pause(document.hidden); if (document.hidden) { AU.engine(false); if (G.S && !U.dur) { save(); bilKur(); } } else { bilSil(); if (G.S && !U.dur && !U.tam && !['mola', 'stage', 'yol', 'gezi'].includes(U.view)) { yoklama(); G.S.zaman = Date.now(); } U.kirli = 3; } last = performance.now(); }); addEventListener('pagehide', () => { if (G.S && !U.dur) save(); });
addEventListener('resize', () => { if (U.view === 'merkez') merkez(); else if (U.view === 'garaj') goster(); U.kirli = 3; });
V.kayipta(() => { if (G.S && !U.dur) save(); try { if (Date.now() - (+sessionStorage.uyGeri || 0) < 3e4) return; sessionStorage.uyGeri = Date.now(); if (G.S && !U.dur) sessionStorage.uyDevam = 1; } catch { return; } location.reload(); });
window.UY = { G, V, M, SK, U, D, SCR, bus, pack, unpack, git, ac, geri, goster, sel: i => { U.sel = i; } };
Promise.race([Promise.all([400, 700, 900].map(w => document.fonts.load(`${w} 20px Overpass`, 'Ağış'))), new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(async () => { try { if (!localStorage.getItem(KEY) && cap()?.Preferences) { const r = await cap().Preferences.get({ key: KEY }); if (r?.value) localStorage.setItem(KEY, r.value); } } catch {} $('load').remove(); intro(); requestAnimationFrame(loop); });
void [sec, sekYuz, dash, sor, kisa, yolFoto, surukle, sezonResim, tirCiz];
