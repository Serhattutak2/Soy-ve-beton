// Uzun sözleşmeler, günün seferi, tam sürüm sayfaları; şoförle konuşma ve çırak pencereleri
import { CITY, TRAILER } from './data.js';
import * as G from './sim.js';
import * as SZ from './soz.js';
import * as KT from './kilit.js';
import { kozAd, bugun } from './surek.js';
import { $, U, AU, esc, tl, kisa, cn, cek, kf, on, hap, toast, show, next, sor, ik, cub, dash, sat, para, yil, yuz } from './ortak.js';
import { sayfa } from './ekran.js';
import { hazir, simdi } from './hikaye.js';

const A = (...a) => U.fn[a[0]](...a.slice(1)), { bus } = G, re = () => { if (U.view === 'sayfa') sayfa(); U.gerek = true; }, res = f => `<img src="${f}.webp" alt="" loading="lazy" decoding="async">`, gun = h => h < 24 ? `${Math.max(1, Math.round(h))} saat` : `${Math.round(h / 24)} gün`;
/* ---- Pencereler: direksiyondayken bekler ---- */
const B = [], akit = () => { if (!B.length) return; if (['stage', 'mola', 'kabin', 'gezi'].includes(U.view) || U.perde || U.modal || U.tam) return setTimeout(akit, 1500); B.shift()(); if (B.length) setTimeout(akit, 1500); }, sonra = f => { B.push(f); if (B.length === 1) setTimeout(akit, 900); };
const BAS = { zam: 'Zam konuşması', git: 'Ayrılmak istiyor', kavga: 'Garajda kavga' };
export function dertAc() {
  const q = G.S.dert, d = q && G.S.drivers.find(x => x.id === q.a), e = q?.b && G.S.drivers.find(x => x.id === q.b); if (!d || (q.k === 'kavga' && !e)) { G.S.dert = null; return re(); }
  show(`<div class="kisi">${yuz(d)}${e ? yuz(e) : ''}<div><h2>${BAS[q.k]}</h2><small>${e ? `${d.n.split(' ')[0]} ile ${e.n.split(' ')[0]}` : `${d.n}, haftalığı ${tl(d.w)}`}</small></div></div><p>${esc(q.x)}</p>${SZ.dertSec(q).map(([a, b], i) => `<button class="opt" data-i="${i}"><b>${a}</b><span>${b}</span></button>`).join('')}`, '', b => on(b, '.opt', o => { const x = SZ.dertCevap(q, +o.i); next(); if (x) show(`<div class="kisi">${yuz(d)}<div><h2>${d.n.split(' ')[0]}</h2></div></div><p>${esc(x)}</p><button class="cta" data-x>Tamam</button>`); re(); }));
}
bus.dert = () => { toast('Bir şoförün seninle konuşmak istiyor', 'warn'); sonra(() => G.S.dert && dertAc()); re(); };
bus.cirak = ({ y, d, t }) => sonra(() => { AU.horn(); show(`<div class="kisi">${yuz(d)}${yuz(y)}<div><h2>${y.n.split(' ')[0]} artık kaptan</h2><small>Ustası ${d.n}</small></div></div><p>Son sınavda ustası yan koltukta uyuyormuş gibi yaptı. “Uyuyabildiysem olmuştur” dedi.</p><div class="gr">${sat('Ustalık', Math.round(y.sk))}${sat('Sadakat', Math.round(y.lo))}${sat('Maaşı', `${tl(y.w)} / hafta`)}${sat('Aracı', t ? t.plate : 'bekliyor')}</div><button class="cta" data-x>Direksiyon onun</button>`); });
/* Şoför sayfasındaki çırak bölümü */
export function cirakH(d) { if (d.me) return ''; const c = d.cir; if (c) return `<div class="bol"><h2>Yanındaki çırak</h2><div class="kap"><div class="kisi">${yuz(c)}<div style="flex:1"><h3>${c.n}, ${c.age} yaşında</h3><small>${c.s} sefer yaptı</small></div><b>%${Math.floor(c.p)}</b></div>${cub(c.p)}<small>Dolunca kendi tırına geçer. Ustası ne kadar iyiyse o da o kadar iyi olur.</small></div></div>`; return SZ.cirakSart(d) ? `<button class="iki" data-cr ${G.S.cash < SZ.CIRAK ? 'disabled' : ''}>Yanına çırak ver, ${tl(SZ.CIRAK)}</button>` : d.sk < 66 ? `<small>Ustalığı 66 olunca yanına çırak verebilirsin.</small>` : ''; }
export const cirakW = (r, d) => on(r, '[data-cr]', () => { if (SZ.cirakVer(d)) { AU.cash(); toast(`${d.cir.n} yan koltuğa oturdu`, 'good'); } re(); });

/* ---- Günün seferi: üç bölüm arka arkaya ---- */
let sf = null;
export function gsBasla() { const S = G.S, q = SZ.gunSefer(), t = { ...(S.trucks.find(t => G.driverOf(t)?.me) || S.trucks[0]), tr: q.b[2], job: null }; sf = { q, t, i: 0, sc: 0, y: [] }; bolum(); }
const ADI = { ocak: 'Kantar ve damper', vinc: 'Vinçle yükleme', tak: 'Dorseyi tak', feribot: 'Feribota biniş', yanas: 'Rampaya yanaş', sehir: 'Çarşıya gir', zaman: 'Yol', tek: 'Yol' };
function bolum() {
  const c = sf, e = c.q.E[c.i]; A('play', e.k, e.i, { t: c.t, st: e.st, bas: `${c.i + 1}. bölüm: ${ADI[e.k]}`, done: (ok, n, k) => { const dk = k.dock || ['sehir'].includes(e.k), D = k.sk || {}; const p = ok ? n * 300 + Math.max(0, Math.round(((k.st.time || 100) - (D.t || 0)) * 6)) + (D.pass || 0) * 15 + (D.near || 0) * 25 - (D.hit || 0) * 60 : 0; c.sc += Math.max(0, p); c.y.push([ADI[e.k], ok ? n : 0, Math.max(0, p)]); void dk; if (!ok) return bitti(0); if (++c.i < c.q.E.length) setTimeout(bolum, 60); else bitti(1); } });
}
function bitti(ok) {
  const c = sf; sf = null; const L = c.y.map(([a, n, p]) => sat(`${a}<small>${['bitmedi', 'geçer', 'temiz', 'kusursuz'][n]}</small>`, kf(p), 'o')).join(''); if (!ok) { show(`<h2>Sefer yarım kaldı</h2><p>Bugün istediğin kadar yeniden deneyebilirsin.</p><div class="gr">${L}</div><button class="cta" id="tk">Baştan dene</button><button class="iki" data-x>Kapat</button>`, '', b => { b.querySelector('#tk').onclick = () => { next(); gsBasla(); }; }); return re(); }
  const r = SZ.gsBit(c.sc); AU.cash(); if (r.rec) AU.horn(); show(`<h2 style="text-align:center">${r.rec ? 'Yeni rekor' : 'Günün seferi tamam'}</h2><div class="buy" style="font-size:44px;text-align:center"><b>${kf(c.sc)}</b></div><div class="gr">${L}${r.ilk ? sat(`${r.n}. gün üst üste`, para(r.m), 'top') : sat('Bugünkü en iyin', kf(G.S.gs.sc), 'top')}</div>${r.k ? `<p>Hediyen açıldı: <b class="art">${r.k}</b>.</p>` : ''}<button class="cta" data-x>Tamam</button><button class="iki" id="tk">Rekoru zorla</button>`, '', b => { b.querySelector('#tk').onclick = () => { next(); gsBasla(); }; }); re();
}
export const EK7 = {
  gseferi() {
    const S = SZ.kurS(G.S), q = SZ.gunSefer(), g = S.gs, n = SZ.gsSira(), y = SZ.gsYap(), h = SZ.gsHediye(), k5 = 5 - n % 5, d = new Date(); return { b: 'Günün seferi', s: kisa(S.cash), h: `<div class="kapi" style="cursor:default">${res(`m_${q.b[0]}`)}<p><b>${q.y[2]}</b><small>${q.b[1]}, ${q.al}</small></p><em style="top:12px;transform:none">${d.getDate()} ${['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'][d.getMonth()]}</em></div>
      <div class="gr">${q.E.map((e, i) => sat(`${i + 1}. ${ADI[e.k]}`, i === 1 ? `${kf(e.st.goal)} m` : ['kolay', 'orta', 'zor'][e.i])).join('')}</div><button class="cta" data-go>${y ? 'Rekoru zorla' : `Sefere çık, ilk bitirişte ${tl(SZ.gsOdul(n + 1))}`}</button>
      <div class="kap"><div class="sat"><h3>Üst üste ${n} gün</h3><small>Her gün ödül büyür</small></div>${dash(5, n ? (n - 1) % 5 + 1 : 0, 1)}<small>${h ? `${k5} gün sonra: ${kozAd(h)}` : 'Bütün hediyeleri topladın'}</small></div><div class="gr">${sat('Bugünkü en iyin', y ? kf(g.sc) : 'daha yok')}${sat('Rekorun', g.b ? kf(g.b) : 'daha yok')}${sat('Bitirdiğin sefer', g.s)}</div><small>Yük, yol ve hava tarihten çıkar: bugün oynayan herkes aynı sefere çıkar.</small>`, w: r => on(r, '[data-go]', () => gsBasla()) };
  },
  soz() {
    const S = SZ.kurS(G.S), L = S.soz.L, T = S.soz.T, hk = SZ.hakS(); void CITY; return { b: 'Uzun sözleşmeler', s: `${L.length} / ${hk}`, h: `${L.map(l => `<div class="kap"><div class="sat"><h3>${l.f}</h3><small>${gun(l.hf - S.t)} kaldı</small></div><p>${cek(l.c, 'den')} haftada ${l.n} sefer, ${TRAILER[l.t].n.toLocaleLowerCase('tr')} dorse</p>${dash(l.n, Math.min(l.n, l.done), 1)}<div class="gr">${sat('Hafta tamamlanınca', para(SZ.primS(l)))}${sat('Eksik sefer başına', para(-SZ.cezaS(l)))}${sat('Üst üste tutulan hafta', l.ust)}</div><div class="duo"><button class="cta" data-yk="${l.c}" ${l.done >= l.n ? 'disabled' : ''}>${l.done >= l.n ? 'Bu hafta tamam' : 'Yükleri gör'}</button><button class="iki r" data-bz="${l.id}">Bırak</button></div></div>`).join('') || '<p class="k">Bir firmaya haftada belli sayıda sefer sözü verirsin. Tutarsan prim alırsın ve anlaşma büyür, aksatırsan eksik sefer için ceza ödersin.</p>'}
      ${T.length ? `<div class="bol"><h2>Masadaki teklifler</h2>${T.map(q => `<div class="kap"><div class="sat"><h3>${q.f}</h3><small>${TRAILER[q.t].n}</small></div><p>${cek(q.c, 'den')} haftada <b class="art">${q.n} sefer</b> ${q.x}. Navlun piyasanın %${Math.round((q.k - 1) * 100)} üstünde.</p><button class="cta" data-im="${q.id}" ${L.length >= hk ? 'disabled' : ''}>${L.length >= hk ? 'Yerin dolu' : 'İmzala'}</button></div>`).join('')}</div><small>Teklifler pazartesi yenilenir. Unvanın yükseldikçe daha çok anlaşma tutabilirsin.</small>` : '<p class="bos">Yeni teklifler pazartesi gelir.</p>'}`,
      w: r => { on(r, '[data-im]', d => { const q = T.find(x => x.id === +d.im); sor(`${q.f} ile anlaş`, `Her hafta ${q.n} sefer yapacaksın. Eksik her sefer için ceza <b>${tl(SZ.cezaS(q))}</b>. İlk hafta bugün başlar.`, 'İmzala', () => { if (SZ.imzala(q)) { AU.cash(); hap('MEDIUM'); toast('Sözleşme imzalandı', 'good'); } re(); }); }); on(r, '[data-bz]', d => { const l = L.find(x => x.id === +d.bz); sor('Sözleşmeyi bırak?', `Cayma bedeli <b>${tl(SZ.cezaS(l) * Math.max(1, l.n - l.done))}</b>, itibarın da düşer.`, 'Bırak', () => { SZ.bozS(l); re(); }, 1); }); on(r, '[data-yk]', () => { A('git', 'yuk'); }); } };
  },
  tam() {
    const k = KT.K; return { b: 'Tam sürüm', h: `<div class="kapi" style="cursor:default">${res('r_avrupa')}<p><b>${k.tam ? 'Tam sürüm açık' : 'Yolun tamamı'}</b><small>${k.tam ? 'Bütün yollar senin' : 'Tek ödeme, reklam yok, abonelik yok'}</small></p></div><div class="gr">${[['Avrupa’nın tamamı', 'Sınır kapıları, feribot hatları, yurt dışı yükleri'], ['Sınırsız filo', `Ücretsiz sürümde en çok ${KT.FILO} araç`], ['Bundan sonraki eklemeler', 'Yeni içerik için ayrıca ödeme yok']].map(([a, b]) => `<div class="sat o"><span>${a}<small>${b}</small></span></div>`).join('')}</div>${k.tam ? '' : `<button class="cta" data-al ${k.bek ? 'disabled' : ''}>${k.bek ? 'Mağaza açılıyor' : `Tam sürümü al${k.fiyat ? `, ${k.fiyat}` : ''}`}</button><button class="iki" data-gy>Satın alımımı geri yükle</button>${k.msj ? `<p>${k.msj}</p>` : ''}<small>Kayıtlı şirketin, araçların ve ilerlemen olduğu gibi kalır. Türkiye içinde oynamaya ücretsiz devam edebilirsin.</small>`}`,
      w: r => { const q = async f => { const p = f(); re(); const ok = await p; if (ok) { AU.horn(); toast('Tam sürüm açıldı', 'good'); } re(); }; on(r, '[data-al]', () => q(KT.al)); on(r, '[data-gy]', () => q(KT.geriYukle)); } };
  },
};
/* Kilitli bir şeye dokununca */
export const kilitBak = x => { if (!G.KL.k) return false; show(`<h2>Bu kapı tam sürümde</h2><p>${x}</p><button class="cta" id="ts">Tam sürüme bak</button><button class="iki" data-x>Şimdi değil</button>`, '', b => { b.querySelector('#ts').onclick = () => { next(); A('ac', 'tam'); }; }); return true; };
/* Ana ekrandaki tek satır */
U.fn.gunOz = () => { const S = SZ.kurS(G.S); if (S.dert) return { a: 'sofor', b: 'Şoförün konuşmak istiyor', x: S.drivers.find(d => d.id === S.dert.a)?.n || '' }; if (hazir()) return { a: 'hikaye', c: 'sari', b: 'Rıfat Usta seni bekliyor', x: `Üç Kamyon: ${simdi().ad}` }; if (S.st.del < 1 || SZ.gsYap()) return null; const q = SZ.gunSefer(), n = SZ.gsSira(); return { a: 'gseferi', b: 'Günün seferi', x: q.ad, r: n ? `${n}. gün` : '' }; };
void $; void esc; void cn; void yil; void bugun;
