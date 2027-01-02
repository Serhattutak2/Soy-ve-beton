// Şoför hayatı, rakip patronlar, büyük projeler, fotoğraf albümü: sayfalar ve pencereler
import { CITY, REG, TRC, TRAILER, LEVEL, yd } from './data.js';
import * as G from './sim.js';
import * as S2 from './sirket2.js';
import * as V from './scene.js';
import { $, U, AU, esc, tl, kisa, cn, cek, on, hap, toast, show, next, sor, tarih, dash, cub, sat, yuz, bosta, kalanSure } from './ortak.js';
import { sayfa } from './ekran.js';

const A = (...a) => U.fn[a[0]](...a.slice(1)), re = () => { if (U.view === 'sayfa') sayfa(); U.gerek = true; }, { bus } = G;
const hero = (f, ad, alt) => `<div class="hero-r"><img src="${f}.webp" alt="" decoding="async"><div><h1 class="u">${ad}</h1><small style="color:#e8edf1;text-align:right">${alt}</small></div></div>`;
const resim = f => `<img src="${f}.webp" alt="" style="width:calc(100% + 36px);margin:-22px -18px 0;height:210px;object-fit:cover">`, opts = L => L.map((o, i) => `<button class="opt" data-i="${i}"><b>${o[0]}</b><span>${o[1]}</span></button>`).join('');
const gun = h => h < 24 ? `${Math.max(1, Math.round(h))} saat` : `${Math.round(h / 24)} gün`, bas = (y, ad, alt) => `<div class="kisi">${yuz(y)}<div><h2>${ad}</h2><small>${alt}</small></div></div>`, puan = L => `<div class="puan">${L.map(([n, v, c]) => `<span>${n}</span>${cub(v, c)}<b>${Math.round(v)}</b>`).join('')}</div>`;

/* ---- Fotoğraf deposu: kayıttan ayrı tutulur ---- */
const F = new Map(); let db = null, okundu = 0;
const ac = () => db ??= new Promise(r => { try { const q = indexedDB.open('uzunyol-foto', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch { r(null); } });
const yaz = async (c, u) => { F.set(c, u); try { (await ac())?.transaction('f', 'readwrite').objectStore('f').put(u, c); } catch (e) { console.warn('foto', e); } };
const oku = async () => { if (okundu) return; okundu = 1; const d = await ac(); if (!d) return; await new Promise(r => { try { const q = d.transaction('f').objectStore('f').openCursor(); q.onsuccess = () => { const c = q.result; if (!c) return r(); if (!F.has(c.key)) F.set(c.key, c.value); c.continue(); }; q.onerror = () => r(); } catch { r(); } }); };

/* Tırın bulunduğu il ya da yabancı şehir */
const DIS = Object.values(CITY).filter(c => c.id >= 100 && c.id < 1000);
export function neresi(t) { const l = G.legAt(t.rt, t.pos), p = G.xyAt(t.rt, t.pos), dis = yd(l.from) && yd(l.to), L = dis ? DIS : TRC; return L.reduce((a, c) => { const d = (c.x - p.x) ** 2 + (c.y - p.y) ** 2; return d < a[1] ? [c.id, d] : a; }, [0, 1e9])[0]; }
let sonK = 0;
export function deklansor(t) {
  if (performance.now() - sonK < 900 || U.modal || !t.rt) return; sonK = performance.now(); AU.beep(1900, .03, 'square', .05); setTimeout(() => AU.beep(1200, .04, 'square', .04), 70); hap('MEDIUM');
  const f = document.createElement('div'); f.className = 'flas'; $('road').append(f); setTimeout(() => f.remove(), 420); setTimeout(() => { if (U.view === 'yol' && t.rt) cekim(t); }, 40);
}
function cekim(t) {
  const u = V.poz(400, 300, .72, G.hour()), c = neresi(t), r = S2.kareCek(c), y = cn(c), n = S2.albSay(); yaz(c, u);
  setTimeout(() => { if (U.view !== 'yol') return; if (r.y) AU.cash(); show(`<div class="pola"><img src="${u}" alt=""><b>${y}</b><small>${tarih()}</small></div><h2>${r.y ? 'Albüme yeni kare' : 'Kare yenilendi'}</h2><p>${r.h ? 'Seksen bir ilin hepsi albümde. Garajda “Gün doğumu” boyası artık senin.' : r.b ? `${r.b} sayfası doldu.` : c < 100 ? `Albümde ${n} / 81 il var.` : 'Yurt dışı sayfasına eklendi.'}</p>${r.y ? `<b class="am" style="font-size:26px">${tl(r.m)}</b>` : ''}<button class="cta" data-x>Yola devam</button><button class="iki" id="alb">Albüme bak</button>`, '', b => b.querySelector('#alb').onclick = () => { next(); U.fn.camKapat(); A('ac', 'album', { r: c < 100 ? CITY[c].reg : 'dis' }); }); }, 380);
}

const HIT = { kopru: 'Asma köprü', stadyum: 'Stadyum', res: 'Rüzgâr santrali' };
export const EK3 = {
  album(a) {
    const S = G.S, B = S2.bolgeler(), r = a.r || B[0].r, D = Object.keys(S.alb).map(Number).filter(c => c > 100), L = r === 'dis' ? D.map(c => CITY[c]) : B.find(b => b.r === r).L, n = S2.albSay(), b = B.find(b => b.r === r);
    if (!okundu) oku().then(() => { if (U.yigin.at(-1)?.s === 'album') re(); });
    return { b: 'Fotoğraf albümü', s: `${n} / 81`, h: `<div class="kap"><h3>${n < 81 ? `${81 - n} il kaldı` : 'Albüm tamam'}</h3>${cub(n / 81 * 100)}<p>${n < 81 ? 'Haritada bir tırı izlerken makineye dokun. Albüm dolunca “Gün doğumu” boyası senin olur.' : 'Gün doğumu boyası garajda, boya seçeneklerinde.'}</p></div>
      <div class="izgs">${[...B.map(b => [b.r, b.n.replace(' Anadolu', ' And.'), `${b.v}/${b.L.length}`]), ['dis', 'Yurt dışı', D.length]].map(([k, ad, s]) => `<button data-r="${k}" class="${k === r ? 'on' : ''}">${ad}<small>${s}</small></button>`).join('')}</div>
      ${b && b.v < b.L.length ? `<small>Bölge tamamlanınca ${tl(40000 + b.L.length * 3000)} ödül.</small>` : ''}
      <div class="alb">${L.map(c => S.alb[c.id] !== undefined ? `<div class="pola">${F.get(c.id) ? `<img src="${F.get(c.id)}" alt="">` : '<i class="yok"></i>'}<b>${c.n}</b></div>` : `<div class="pola bosk"><i class="yok">${c.id < 82 ? String(c.id).padStart(2, '0') : ''}</i><b>${c.n}</b></div>`).join('') || '<p class="bos" style="grid-column:1/-1">Yurt dışında çektiğin kareler burada toplanır.</p>'}</div>`,
      w: q => on(q, '[data-r]', d => { a.r = d.r; sayfa(); }) };
  },
  proje() {
    const S = G.S, p = S.prj, kl = G.level() < S2.PRJ_LV;
    if (p) {
      const P = S2.PRJ[p.k], as = S2.asama(p), L = S.offers.filter(o => o.prj), Y = S.trucks.filter(t => t.job?.prj), kal = p.dl - S.t;
      return { hero: 1, b: 'Büyük proje', s: `${p.done} / ${p.n}`, h: `${hero(`p_${p.k}${as}`, S2.prjAd(p.k, p.c), P.A[as])}<div class="kap"><div class="sat"><h3>${p.done} / ${p.n} sefer</h3><small class="${kal < 72 ? 'eks' : ''}">${kal > 0 ? `${gun(kal)} kaldı` : 'Süre geçti, prim yarıya indi'}</small></div>${cub(p.done / p.n * 100)}<div class="gr" style="padding:0">${sat('Bitirme primi', tl(kal > 0 ? p.m : p.m / 2))}${sat('Her aşamada', tl(Math.round(p.m * .06 / 1000) * 1000))}</div></div>
        ${Y.length ? `<div class="bol"><h2>Yolda</h2><div class="gr">${Y.map(t => `<div class="sat o"><span style="flex:1">${esc(t.job.p)}<small>${cek(t.job.from, 'den')}, ${t.plate}</small></span><small>${kalanSure(t)}</small></div>`).join('')}</div></div>` : ''}
        <div class="bol"><h2>Bekleyen yükler</h2>${L.length ? `<div class="gr">${L.map(o => { const t = S.trucks.find(t => bosta(t) && t.drv && t.tr === o.t && G.route(t.city, o.from).len <= 300); return `<div class="sat o"><span style="flex:1">${esc(o.p)}<small>${cek(o.from, 'den')}, ${TRAILER[o.t].n.toLocaleLowerCase('tr')}, ${tl(o.pay)}</small>${t ? '' : '<small>Yakında boş araç yok</small>'}</span>${t ? `<button class="cta ufak" data-o="${o.id}" data-t="${t.id}">Yükle</button>` : ''}</div>`; }).join('')}</div>` : '<p class="bos">Araçların boşaldıkça şantiyeye yeni yük bulunur.</p>'}</div>`,
        w: r => on(r, '[data-o]', d => A('ac', 'teklif', { o: +d.o, t: +d.t })) };
    }
    return { hero: 1, b: 'Büyük projeler', s: '', h: `${hero('p_kopru3', 'Büyük projeler', S.st.prj ? `${S.st.prj} proje bitti` : 'Haritaya iz bırak')}<p class="k">Malzemenin tamamını sen taşırsın. Yük geldikçe yapı yükselir, haritada da görünür. Aynı anda tek proje alınır.</p>${kl ? `<div class="kap"><p>${LEVEL[S2.PRJ_LV - 1].n} unvanında açılır.</p></div>` : ''}
      ${Object.keys(S2.PRJ).map(k => { const P = S2.PRJ[k]; return `<div class="mod"><div class="res"><img src="p_${k}${S.prjB[k] ? 3 : 1}.webp" alt="" loading="lazy"></div><div class="yz2"><h3>${S2.prjAd(k)}</h3><p>${P.d}</p><div class="gr" style="padding:0">${sat('Taşınacak', `${S2.prjAdet(k)} sefer`)}${sat('Süre', `${P.gun} gün`)}${sat('Bitirme primi', tl(S2.prjPrim(k)))}</div><button class="cta" data-k="${k}" ${kl ? 'disabled' : ''}>İşi al</button></div></div>`; }).join('')}
      ${S.prjY?.length ? `<div class="bol"><h2>Biten işlerin</h2><div class="gr">${[...S.prjY].reverse().slice(0, 8).map(q => sat(S2.prjAd(q.k, q.c), HIT[q.k])).join('')}</div></div>` : ''}`,
      w: r => on(r, '[data-k]', d => { const k = d.k, P = S2.PRJ[k]; sor(S2.prjAd(k), `${P.gun} günde ${S2.prjAdet(k)} sefer. Yükler farklı dorseler ister, bütün filon işe yarar. Süre geçerse prim yarıya iner.`, 'İşi al', () => { if (S2.projeAl(k)) { AU.horn(); hap('HEAVY'); toast('Şantiye kuruldu, yükler hazır', 'good'); } sayfa(1); }); }) };
  },
  rakipler() {
    const S = G.S, L = S2.bosslar(), q = S2.iddia(), ben = Math.round(S.trucks.length * 7 + S.xp / 90);
    return { b: 'Rakip patronlar', h: `${q ? `<div class="kap"><h3>${q.r.n} ile iddia</h3><p>${gun(q.t - S.t)} içinde ${q.n} teslimat. Ortada ${tl(q.m)} var.</p>${dash(Math.min(q.n, 24), Math.round(Math.min(1, q.v / q.n) * Math.min(q.n, 24)))}<small>${q.v} teslimat yaptın</small></div>` : ''}
      ${L.map((r, i) => { const P = S2.PATRON[i]; return `<button class="kap rkp" data-i="${i}"><div class="kisi">${yuz(P.yuz)}<div style="flex:1"><h3>${P.n}</h3><small>${r.n}, ${REG[r.reg]}</small><b class="${r.own || r.g >= 20 ? 'art' : r.g < -10 ? 'eks' : ''}" style="font-size:15px">${S2.iliski(r)}</b></div></div>${r.own ? '' : `<p>“${S2.soz(r)}”</p>`}</button>`; }).join('')}<small>Senin gücün ${ben}. Güç, filo büyüklüğü ve ünden hesaplanır.</small>`, w: r => on(r, '[data-i]', d => A('ac', 'rakip', { i: +d.i })) };
  },
  rakip(a) {
    const S = G.S, r = S.rivals[a.i], P = S2.PATRON[a.i], lv = G.level(), O = S2.ortakSart(r), bk = (k, h) => (r[k] || -999) + 24 * h - S.t, ben = Math.round(S.trucks.length * 7 + S.xp / 90), is = (k, ad, x, ok) => `<button class="opt" data-k="${k}" ${ok ? '' : 'disabled'}><b>${ad}</b><span>${x}</span></button>`;
    return { b: P.n, s: kisa(S.cash), h: `<div class="kisi" style="align-items:flex-start">${yuz(P.yuz)}<div style="flex:1"><h3>${r.n}</h3><small>${CITY[P.c].n}, ${P.huy.toLocaleLowerCase('tr')}</small><p style="color:#d3dae1;margin-top:6px">${P.x}</p></div></div>
      ${r.own ? '<div class="kap"><p>Şirketi sen satın aldın. Tabelası eskidi, adı garajda asılı duruyor.</p></div>' : `<div class="kap"><p style="color:var(--ak)">“${S2.soz(r)}”</p>${puan([['İlişki', (r.g + 100) / 2, r.g < -10 ? 'k' : 'w'], ['Gücü', Math.min(100, r.p), 'w'], ['Senin gücün', Math.min(100, ben), 'w']])}<small>${S2.iliski(r)}${r.ort ? `, haftada ${tl(S2.ortakPay(r))} pay getiriyor` : ''}</small></div>
      <div class="bol"><h2>Ne yapacaksın?</h2>${is('kahve', 'Kahveye çağır', S2.kahveHak(r) ? `${tl(S2.KAHVE)}, aranız ısınır` : `Daha yeni oturdunuz, ${gun(r.kt + 120 - S.t)} sonra`, S2.kahveHak(r) && S.cash >= S2.KAHVE)}${is('ayart', 'Şoförünü ayart', bk('at', 14) > 0 ? `${gun(bk('at', 14))} sonra yeniden` : `${tl(S2.ayartBedel(r))}, tecrübeli bir şoför gelebilir, arayı bozar`, bk('at', 14) <= 0 && S.cash >= S2.ayartBedel(r))}${is('savas', 'Fiyat savaşı aç', bk('sa', 10) > 0 ? `${gun(bk('sa', 10))} sonra yeniden` : `${tl(S2.savasBedel(r))}, gücünü düşürür, ${REG[r.reg]} bölgesinde ünün artar`, bk('sa', 10) <= 0 && S.cash >= S2.savasBedel(r))}${r.ort ? '' : is('ortak', 'Ortaklık öner', O.every(q => q[1]) ? `Haftada ${tl(S2.ortakPay(r))} pay, şirketi alırken yüzde yirmi indirim` : `Eksik: ${O.filter(q => !q[1]).map(q => q[0]).join(', ')}`, O.every(q => q[1]))}${is('al', 'Şirketini satın al', lv < 5 ? 'Lojistik şirketi unvanında açılır' : `${tl(G.rivalCost(r))}, üç araç ve üç şoför gelir`, lv >= 5 && S.cash >= G.rivalCost(r))}</div>`}`,
      w: q => on(q, '[data-k]', ({ k }) => {
        if (k === 'kahve') { const n = S2.kahve(r); if (n) { AU.cash(); toast(`Kahvenin hatırı: ilişki +${n}`, 'good'); } return re(); }
        if (k === 'ayart') return sor('Şoförünü ayart', `Aracıya ${tl(S2.ayartBedel(r))} verirsin. Tutmazsa para gider. ${P.n.split(' ')[0]} bunu öğrenecek.`, 'Haber yolla', () => { const o = S2.ayart(r); toast(o?.ok ? `${o.d.n} artık senin ekibinde` : 'Şoför teklifi geri çevirdi', o?.ok ? 'good' : 'bad'); re(); });
        if (k === 'savas') return sor('Fiyat savaşı', `${tl(S2.savasBedel(r))} harcayıp fiyatları kırarsın. Müşterilerin bir kısmı sana döner.`, 'Fiyatı kır', () => { const n = S2.savas(r); if (n) toast(`${r.n} yüzde ${n} güç kaybetti`, 'good'); re(); });
        if (k === 'ortak') return sor(`${P.n} ile ortaklık`, `Her hafta kârından ${tl(S2.ortakPay(r))} pay alırsın. İlişki bozulursa ortaklık da biter.`, 'El sıkış', () => { if (S2.ortakOl(r)) { AU.cash(); hap('HEAVY'); toast('Ortaklık kuruldu', 'good'); } re(); });
        sor(`${r.n} satın alınsın mı?`, `Üç araç, üç şoför ve ${REG[r.reg]} bölgesindeki müşterileri sana geçer.`, `${tl(G.rivalCost(r))} öde`, () => { G.buyRival(r); AU.horn(); re(); });
      }) };
  },
};

/* Şoför sayfasına eklenen bölüm */
export function hayat(d) {
  if (d.me) return ''; S2.kisi(d); const S = G.S, H = S2.HAYAL[d.hay], k = S2.KATKI(), sh = (d.soT || -999) + S2.ILGI.sohbet - S.t, kh = (d.kaT || -999) + S2.ILGI.katki - S.t;
  return `${d.iz ? `<div class="kap"><h3>İzinde</h3><p>${gun(d.iz - S.t)} sonra dönecek.</p></div>` : ''}<div class="bol"><h2>Hayatı</h2><div class="kap"><p>${S2.aile(d)[0]}. ${H.x}</p>${d.hb && d.hays?.length > 4 ? '' : `<div class="sat"><h3>${H.n}</h3><small>%${Math.floor(d.hy)}</small></div>${cub(d.hy)}<small>Çalıştıkça ve sen destek oldukça yaklaşır.</small>`}</div><div class="duo" style="grid-template-columns:repeat(3,1fr)"><button class="iki" data-hy="sohbet" ${sh > 0 ? 'disabled' : ''}>${sh > 0 ? gun(sh) : 'Çay iç'}</button><button class="iki" data-hy="izin" ${d.iz || d.izB ? 'disabled' : ''}>${d.izB ? 'İzin sırada' : 'İzin ver'}</button><button class="iki" data-hy="katki" ${kh > 0 || S.cash < k || d.hb ? 'disabled' : ''}>${kh > 0 ? gun(kh) : `${kisa(k)} destek`}</button></div></div>`;
}
export function hayatW(r, d) {
  on(r, '[data-hy]', ({ hy }) => { const a = d.n.split(' ')[0];
    if (hy === 'sohbet') { const x = S2.sohbet(d); if (x) show(`${bas(d, d.n, 'Çay ocağı')}<p>${esc(x)}</p><button class="cta" data-x>Afiyet olsun</button>`); return re(); }
    if (hy === 'katki') { if (S2.katki(d)) { AU.cash(); toast(`${a} teşekkür etti`, 'good'); } return re(); }
    sor(`${a} izne çıksın mı?`, 'İki gün evinde kalır. Morali ve sadakati artar, aracı o sürede şoförsüz bekler.', 'İki gün izin ver', () => { toast(S2.izin(d, 48) === 'sonra' ? 'Elindeki işi bitirince çıkacak' : `${a} yola çıktı`, 'good'); re(); }); });
}

/* ---- Pencereler ---- */
/* Direksiyondayken pencere açılmaz, yol bitince gelir */
const bek = [], akit = () => { if (['stage', 'mola', 'gezi'].includes(U.view) || U.perde || U.modal) return setTimeout(akit, 1200); bek.shift()?.(); if (bek.length) setTimeout(akit, 1200); }, sonra = f => v => { if (!['stage', 'mola', 'gezi'].includes(U.view)) return f(v); bek.push(() => f(v)); if (bek.length === 1) setTimeout(akit, 1200); }, acik = new Set();
const son = (y, ad, alt, x, ok) => show(`${bas(y, ad, alt)}<p>${esc(x)}</p><button class="cta" data-x>${ok || 'Devam'}</button>`);
bus.istek = sonra(v => show(`${bas(v.d, v.d.n, S2.aile(v.d)[0])}<p>${esc(v.x)}</p>${opts(S2.istekSec)}`, '', b => on(b, '.opt', o => { const x = S2.istekCevap(v, S2.istekSec[+o.i][2]); next(); toast(x, +o.i < 2 ? 'good' : 'bad'); re(); })));
bus.hayal = d0 => { if (acik.has(d0.id)) return; acik.add(d0.id); hayalAc(d0); };
const hayalAc = sonra(d => { const H = S2.HAYAL[d.hay], a = d.n.split(' ')[0]; AU.horn(); show(`${bas(d, H.n, `${d.n}, hayali gerçek oluyor`)}<p>${esc(H.b.replaceAll('{s}', a))}</p>${opts(H.o)}`, '', b => on(b, '.opt', o => { const k = H.o[+o.i][2]; acik.delete(d.id); next(); if (k === 'yar') { const t = G.S.trucks.find(t => t.drv === d.id) || G.S.trucks[0]; if (U.view !== 'stage' && U.view !== 'yol') { A('play', 'sol', 0, { t, done: ok => { if (ok) G.pay(120000, 'diger'); son(d, d.n, 'Pist kenarı', `${ok ? `Kupayı beraber kaldırdınız, ${tl(120000)} ödül kasaya girdi. ` : 'Bariyere az kaldı ama tribün ayakta alkışladı. '}${S2.hayalSec(d, 'kal')}`); } }); return; } } son(d, d.n, 'Bir hayal tamam', S2.hayalSec(d, k)); re(); })); });
bus.rakip = sonra(v => {
  const r = v.r, P = S2.patronOf(r), y = bas(P.yuz, P.n, r.n);
  if (v.k === 'ayart') { const a = v.d.n.split(' ')[0]; return show(`${y}<p>${esc(`${a} için haftalık ${tl(v.d.tek)} teklif etmiş. ${a} telefonu masaya bırakıp sana bakıyor.`)}</p>${opts([['Aynısını ben veririm', `Maaşı ${tl(v.d.tek)} olur, sadakati artar`], ['Oturup konuşalım', `Sadakati ${Math.round(v.d.lo)}, ikna olmayabilir`], ['Yolu açık olsun', 'Rakibe geçer']])}`, '', b => on(b, '.opt', o => { const x = S2.ayartCevap(v, ['zam', 'konus', 'git'][+o.i]); next(); toast(x, G.S.drivers.includes(v.d) && !v.d.quit ? 'good' : 'bad'); re(); })); }
  if (v.k === 'iddia') return show(`${y}<p>${esc(`“Bir haftada ${v.n} teslimat yapamazsın. ${tl(v.m)} koyuyorum.”`)}</p>${opts([['Varım', `Tutturursan ${tl(v.m)} alırsın, olmazsa ödersin`], ['İşime bakarım', 'Biraz bozulur']])}`, '', b => on(b, '.opt', o => { S2.iddiaCevap(v, o.i === '0'); next(); if (o.i === '0') toast('İddia başladı, bir haftan var', 'warn'); re(); }));
  if (v.k === 'sonuc') { if (v.kaz) AU.cash(); return son(P.yuz, P.n, r.n, v.kaz ? `“Helal olsun, ${v.n} teslimatı yaptın.” ${tl(v.m)} kasana girdi.` : `“${v.v} teslimatta kaldın.” ${tl(v.m)} ödedin.`); }
  son(P.yuz, P.n, r.n, `“Benim araçlar dolu, bu yük sana kalsın.” ${cek(v.o.from, 'den')} ${cek(v.o.to, 'e')} ${v.o.p.toLocaleLowerCase('tr')}, ${tl(v.o.pay)}. Yük listene eklendi.`, 'Eyvallah');
});
bus.proje = sonra(({ p, a, m, zam }) => { AU.horn(); show(`${resim(`p_${p.k}${a}`)}<h2>${S2.PRJ[p.k].A[a]}</h2><p>${zam === undefined ? `${S2.prjAd(p.k, p.c)} yükseliyor. ${p.done} / ${p.n} sefer tamam.` : zam ? `${S2.prjAd(p.k, p.c)} zamanında bitti. Tabelada senin şirketinin adı var.` : `${S2.prjAd(p.k, p.c)} geç de olsa bitti, primin yarısı ödendi.`}</p><b class="am" style="font-size:30px">${tl(m)}</b><button class="cta" data-x>${zam === undefined ? 'Yola devam' : 'Gurur duy'}</button>`); re(); });


/* Garaj duvarı için en yeni kareler */
export const fotolar = async n => { await oku(); return [...F.values()].filter(u => typeof u === 'string').slice(-n); };
