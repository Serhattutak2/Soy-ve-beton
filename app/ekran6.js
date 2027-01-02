// Şirket sekmesi: beş kapı ve her kapının arkasında düz bir liste
import { MODEL, CHAP } from './data.js';
import { PATRON } from './sirket2.js';
import * as MS from './meslek.js';
import { mezatAcik } from './mezat.js';
import * as G from './sim.js';
import * as SK from './surek.js';
import { hazir, bitti, simdi } from './hikaye.js';
import { U, kisa, on, ik, tl, kf, tir, yuz, bosta, cub, dash } from './ortak.js';
import { SCR } from './ekran.js';
import { YAPI, yapiAlinir, sezonResim } from './salon.js';

const A = (...a) => U.fn[a[0]](...a.slice(1)), F = f => `<img src="${f}.webp" alt="" loading="lazy" decoding="async">`, Y = L => `<span class="yzl">${L.map(yuz).join('')}</span>`;
/* Satır: sayfa, resim, ad, açıklama, rozet, rozet rengi */
const L = {
  filo() {
    const S = G.S, b = S.trucks.filter(t => bosta(t) && t.drv).length, hz = S.esk.some(e => e.d === 0) || S.esk.some(e => e.d === 1 && !SK.kalan(e).length); return [
      !S.is && ['gez', F('k_garaj'), 'Garajını gez', 'Yürü, tırlarına bak, ustayla laf at'], ['filo', tir(S.trucks[0]), 'Araçların', `${S.trucks.length} / ${G.slots()} yer dolu${b ? `, ${b} boşta` : ''}`], ['galeri', tir({ m: 'skanyas', color: '#e2641b' }), 'Galeri', `${Object.keys(MODEL).length} sıfır çekici`], ['pazar', F('f_pazark'), 'İkinci el', `${S.used.length} ilan`],
      !S.is && ['mezat', tir({ m: 'volva', color: '#8b9299' }), 'Tır mezadı', S.trucks.some(t => t.hs) ? 'Tamir bekleyen tırın var' : `${mezatAcik()} tır satışta`], !S.is && (G.level() >= 4 || S.trucks.some(t => MODEL[t.m].e)) && ['sarj', F('m_elek'), 'Şarj', S.sarj ? 'Garajda şarj ünitesi var' : 'Elektrikli tırlar için'], !S.is && ['atolye', F('k_motor'), 'Motor atölyesi', S.pro.length ? `${S.pro.length} araç tezgâhta` : `${S.trucks.filter(t => t.cond < 60).length} araç bakım ister`], !S.is && ['muze', F('e_dodce'), 'Eski kamyonlar', `${S.esk.filter(e => e.d === 2).length} / ${SK.KLASIK.length} müzede`, hz ? 'Bak' : '']];
  },
  ekip() {
    const S = G.S; return [['kaptan', F('r_aksam'), 'Şoförlüğün', `${Object.keys(S.blg).length} belge, ${S.yet.n} yetenek`, S.yet.p ? 'Puan' : ''], S.is ? ['isyeri', Y([MS.isveren().p.yuz]), 'İş yerin', `Sicilin ${Math.round(S.is.s)}`, MS.IS.some((x, i) => i && MS.isAcik(i) && !S.is.F[i] && i > S.is.f) ? 'Teklif' : ''] : ['sofor', Y([S.drivers[1] || S.cands[0] || S.drivers[0]]), 'Şoförler', `${S.drivers.length} kişi, ${S.cands.length} aday`, S.drivers.some(d => d.sec) ? 'Uzmanlık' : S.dert ? 'Konuş' : ''], !S.is && ['rakipler', Y([PATRON[0].yuz]), 'Rakip patronlar', S.bah ? 'İddia sürüyor' : 'Dost mu, düşman mı', S.bah ? 'İddia' : '']];
  },
  isler() {
    const S = G.S; return [!S.is && ['soz', F('r_sehir'), 'Uzun sözleşmeler', S.soz?.L.length ? `${S.soz.L.length} firmayla anlaşman var` : 'Haftalık düzenli iş', S.soz?.T.length && !S.soz.L.length ? 'Yeni' : ''], !S.is && ['ihale', F('r_liman'), 'İhaleler', S.tender ? 'Açık dosya var' : S.cons.length ? `${S.cons.length} sözleşme` : 'Zarf bekliyor', S.tender ? 'Yeni' : ''], !S.is && ['proje', F(S.prj ? `p_${S.prj.k}${Math.min(3, Math.floor(S.prj.done / S.prj.n * 4))}` : 'p_kopru3'), 'Büyük projeler', S.prj ? `${S.prj.done} / ${S.prj.n} sefer` : 'Köprü, stadyum, santral'], ['gorev', F('r_otoyol'), 'Bugünün işi', SK.isYazi(SK.gunKontrol()), S.gun?.ok && !S.gun.al ? 'Ödül' : ''], ['yaris', F('m_sol'), 'Yarışma', 'Haftanın parkuru, arkadaşına meydan oku'], ['gseferi', F('r_dag'), 'Günün seferi', 'Herkese aynı yol, kendi rekorun']];
  },
  tesis() {
    const S = G.S, b = SK.BINA[S.bina || 0], n = SK.BINA[(S.bina || 0) + 1]; return [['ofis', F('k_ofis'), S.is ? 'Hesabın' : 'Yazıhane', S.is ? `Kredi limitin ${kisa(G.loanMax())}` : 'Kasa, kredi, belge, sigorta', S.cash < 0 ? 'Ekside' : '', 'k'], ['piyasa', F('r_liman'), 'Piyasa', `Mazot ${S.fuel.toFixed(2).replace('.', ',')} ₺, euro ${S.eur.toFixed(2).replace('.', ',')} ₺`, S.piy?.yeni ? 'Haber' : ''], !S.is && ['defterim', F('k_depo'), 'Hesap defteri', 'KDV, gider, araç karnesi'], !S.is && ['tesis', F(`f_${b.yer}k`), b.n, `Bina ${(S.bina || 0) + 1}. kademe, atölye, tank, lojman`, n && S.cash >= n.p && G.level() >= n.lv ? 'Taşın' : YAPI.some(([k]) => yapiAlinir(k)) ? 'Büyüt' : ''], !S.is && ['depo', F('r_koy'), 'Depolar', S.depots.length ? `${S.depots.length} şehirde` : 'Henüz yok'], !S.is && ['istasyon', F('r_mola'), 'Akaryakıt istasyonları', S.istP ? `${S.istP} istasyon` : 'Henüz yok'], !S.is && ['yardim', F('k_yardim'), 'Yol yardım', S.kur ? `${S.yar.length} çağrı` : 'Kurtarıcı yok', S.kur && S.yar.length && S.kurT <= S.t ? 'Çağrı' : '']];
  },
  anilar() {
    const S = G.S, z = SK.sezonAy(); return [!S.is && ['hikaye', F('e_mersedo'), 'Üç Kamyon', bitti() ? 'Hikâye tamam' : simdi().ad, hazir() ? 'Yeni' : ''], ['sezon', F(sezonResim()), z[0], `${SK.kademe()} / ${SK.KADEME} kademe, ${SK.sezonGun()} gün kaldı`, SK.kademe() > S.sz.al ? 'Ödül' : ''], !S.is && ['lig', F('r_bozkir'), SK.KUME[S.lig?.k || 0], `${SK.ligSira().findIndex(r => r.me) + 1}. sıradasın`], !S.is && ['defter', F('r_aksam'), 'Yol defteri', `${S.chap} / ${CHAP.length} sayfa`], ['pas', F('r_avrupa'), 'Pasaport', `${Object.keys(S.pas).length} şehir`], ['album', F('r_dag'), 'Fotoğraf albümü', `${Object.keys(S.alb).filter(c => c < 100).length} / 81 il`], ['roz', F('r_kis'), 'Rozetler', `${Object.keys(S.roz).length} rozet`]];
  },
};
const KAPI = [['filo', 'z_gar', 'Filo', 'Araçlar, galeri, mezat, atölye'], ['ekip', 'z_guz', 'Ekip', 'Sen, şoförlerin, rakipler'], ['isler', 'z_liman', 'İşler', 'Sözleşme, ihale, proje, yarışma'], ['tesis', 'z_yaz', 'İşletme', 'Kasa, piyasa, bina, depo'], ['anilar', 'z_kis', 'Yolculuğun', 'Sezon, pasaport, albüm, rozet']];
const KIS = { filo: 'Araçlar, galeri, ikinci el', ekip: 'Şoförlüğün ve iş yerin', isler: 'Günlük iş, yarışma', tesis: 'Kasa, kredi, piyasa' };
const satir = g => L[g]().filter(Boolean), roz = g => satir(g).filter(q => q[4]);
export const sirketRoz = () => KAPI.reduce((a, [g]) => a + roz(g).length, 0);
const yakin = a => { if (a === 'gez') A('gez'); else A('ac', a); };
Object.assign(SCR, {
  sirket() {
    const S = G.S; return { kok: 1, h: `<div class="yb"><h1>${S.is ? 'İşin' : 'Şirket'}</h1><div>${S.is ? '' : `${S.trucks.length} araç, ${S.drivers.length} kişi`}<b>${kisa(S.cash)}</b></div></div><div class="srl">${KAPI.map(([g, f, n, x]) => { const q = roz(g); return `<button class="kapi" data-k="${g}">${F(f)}<p><b>${n}</b><small>${S.is && KIS[g] || x}</small></p>${q.length ? `<em>${q.length > 1 ? `${q.length} yeni` : q[0][4]}</em>` : ''}</button>`; }).join('')}</div><button class="iki" data-ay>Ayarlar ve kayıt</button>`, w: r => { on(r, '[data-k]', d => A('ac', 'grup', { g: d.k })); on(r, '[data-ay]', () => A('ac', 'ayar')); } };
  },
  grup(a) {
    return { b: KAPI.find(k => k[0] === a.g)[2], s: kisa(G.S.cash), h: `<div class="srl">${satir(a.g).map(([k, g, n, x, z, c]) => `<button class="sr" data-k="${k}"><span class="g">${g}</span><span><b>${n}</b><small>${x}</small></span>${z ? `<em class="${c || ''}">${z}</em>` : ik('sag')}</button>`).join('')}</div>`, w: r => on(r, '[data-k]', d => yakin(d.k)) };
  },
  gorev() {
    const S = G.S, g = SK.gunKontrol(), n = S.seri.n, od = SK.seriOdul(), v = SK.isOran(g); return { b: 'Bugünün işi', s: kisa(S.cash), h: `<div class="kap"><div class="sat"><h2>${SK.isYazi(g)}</h2></div>${cub(g.ok ? 100 : v / g.n * 100)}<small>${g.ok ? 'Bugünkü tamam. Yarın yenisi gelir.' : `${kf(v)} / ${kf(g.n)}, ${tl(g.r)} kazandırır`}</small>${g.ok && !g.al ? `<button class="cta" data-al>Ödülü al, ${tl(g.r)}</button>` : ''}</div><div class="kap"><div class="sat"><h3>Üst üste ${n} gün</h3></div>${dash(7, g.ok ? n : n % 7, 1)}<small>Yedinci günde ${od ? `${SK.kozAd(od).toLocaleLowerCase('tr')} senin` : 'üç kat ödül var'}.</small></div>`, w: r => on(r, '[data-al]', () => { U.fn.islem('gunal'); SCR_yenile(); }) };
  },
});
const SCR_yenile = () => { if (U.view === 'sayfa') U.fn.goster(0); };
