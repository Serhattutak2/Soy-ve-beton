// Kabinde hayat: evden gelen telefonlar, telsizde sorular, yanındaki yolcu
import * as G from './sim.js';
import * as KP from './kaptan.js';
import { $, AU, esc, hap, toast } from './ortak.js';

/* [arayan, söz, [[cevap, karşılık, etki], ...], koşul]  etki: mo moral, ay ayılma, r itibar, m para, rad radar haberi */
const EV = [
  ['Annen', 'Yemeğini yedin mi? Sesin yorgun geliyor.', [['Yedim anne, merak etme', 'Dönünce mantı var, haberin olsun.', { mo: 8, ay: 8 }], ['Şimdi yoldayım, ararım', 'Tamam evladım, sağdan git.', { mo: 3 }]]],
  ['Annen', 'Komşunun oğlu masa başına geçmiş. Sen de düşünsen diyorum.', [['Ben yolu seviyorum', 'Biliyorum. Baban da böyleydi.', { mo: 10, ay: 6 }], ['Düşünürüm', 'Düşünmezsin sen, neyse.', { mo: 2 }]]],
  ['Kardeşin Umut', 'Abi harçlık bitti, bir de sınav haftası.', [['1.000 ₺ yolluyorum', 'Mezun olunca ilk maaş senin!', { mo: 10, ay: 5, m: -1000 }], ['Bu hafta idare et', 'İdare ederiz, makarna var.', { mo: -3 }]]],
  ['Kardeşin Umut', 'Şu an hangi şehirdesin? Haritaya iğne batırıyorum.', [['Yolu anlat', 'Oha, bu ay yarım tur dünya etmişsin.', { mo: 9, ay: 10 }], ['Kapatmam lazım', 'Tamam, varınca yaz.', { mo: 2 }]]],
  ['Rıfat Usta', 'Motorun sesi buradan duyuluyor evlat, devri düşür.', [['Emredersin usta', 'Hah şöyle. O motor sana emanet.', { mo: 6, ay: 8 }], ['Usta kulağın çok iyi', 'Kırk yılın kulağı bu.', { mo: 8 }]]],
  ['Rıfat Usta', 'Sana bir şey soracağım: şu tabletin şarjı nereden doluyor?', [['Sabırla anlat', 'Oldu galiba. Dondu yine.', { mo: 9, ay: 9 }], ['Torununa sor usta', 'Torun da sana sor dedi.', { mo: 4 }]]],
  ['Mahalleden Cenk', 'Halı sahada bir kişi eksik, akşam gelir misin?', [['Altı yüz kilometre ötedeyim', 'Bahaneye bak! Haftaya yazdım seni.', { mo: 8, ay: 7 }], ['Kaleye taş koyun', 'Taş senden iyi zaten.', { mo: 7 }]]],
  ['Annen', 'Haberlerde kar dediler, zincirin yanında mı?', [['Yanımda, kontrol ettim', 'Aferin. Acele etme, yol kaçmıyor.', { mo: 8, ay: 8 }], ['Alırım yolda', 'Ah evladım ah.', { mo: 1 }]], 'kar'],
  ['Annen', 'Saat kaç oldu, hâlâ direksiyonda mısın?', [['Birazdan mola vereceğim', 'Perdeni çek de öyle uyu.', { mo: 6, ay: 12 }], ['Az kaldı', 'Hep az kalıyor zaten.', { mo: 2, ay: 4 }]], 'gece'],
];
const TS = [
  ['Trabzonlu', 'Uşaklar, karşı şeritte radar var mi? Ha bu tarafta yok.', [['Sizin tarafta görmedim', 'Eyvallah, sağ olasun!', { r: .4, rad: 1 }], ['Bilmiyorum', 'Bilmeyen de lazım.', {}]]],
  ['Mavi Fort', 'Önümdeki tenteli, arka lamban yanmıyor gibi.', [['Teşekkür et', 'Ne demek, yol hepimizin.', { mo: 3, r: .3 }], ['Yanıyor o', 'Peki kaptan, sen bilirsin.', { mo: -1 }]]],
  ['Kaptan Nermin', 'İlk uzun yolum, gece uykuya nasıl dayanıyorsunuz?', [['Dayanma, yat uyu', 'Haklısın. İlk parkta duruyorum.', { r: .8, mo: 6 }], ['Türkü söyle', 'Söylüyorum, dorse şikâyetçi.', { mo: 6, ay: 6 }]], 'gece'],
  ['Isparta 32', 'Mazot nerede ucuz, bilen var mı beyler?', [['Bildiğin yeri söyle', 'Yaz bir çay benden!', { r: .5, mo: 3 }], ['Ben de arıyorum', 'Bulursan seslen.', {}]]],
  ['Poyraz', 'Şu dağı kim koymuş buraya, her sefer daha dik.', [['Vitesi düşür, acele etme', 'Usta sözü. İndirdim iki.', { mo: 4, ay: 5 }], ['Dağ aynı, sen yaşlandın', 'Hahaha, kapatıyorum telsizi.', { mo: 8, ay: 6 }]]],
  ['Sarı Mann', 'Bilmece soruyorum: gider gider izi kalmaz?', [['Gemi', 'Bildi be! Tır diyen çok çıktı.', { mo: 7, ay: 9 }], ['Bizim patronun sözü', 'Cevap bu değil ama daha iyi.', { mo: 9, ay: 9 }]]],
  ['Eskişehir hattı', 'Çevirme var arkadaşlar, evraklar hazır olsun.', [['Haber için sağ ol', 'Yolun açık olsun.', { rad: 1, mo: 2 }], ['Benim her şey tamam', 'Öyle diyenleri gördük.', { mo: 1 }]]],
  ['Çorumlu Leblebi', 'Tesiste iki çorba söyledim, biri soğuyor. Kim geliyor?', [['Ben geliyorum, koru onu', 'Limonu da sıktım.', { mo: 8, ay: 6 }], ['Afiyet olsun', 'İkisini de içerim o zaman.', { mo: 3 }]]],
];
let son = [];
export function kartSec(t, ctx) {
  const me = G.driverOf(t)?.me, H = [...(me ? EV.map(q => [...q, 'ev']) : []), ...TS.map(q => [q[0], q[1], q[2], q[3], 'ts'])].map((q, i) => ({ i, kim: q[0], x: q[1], o: q[2], c: q[3], tip: q[4] || q[3] })).filter(q => (!q.c || q.c === 'ev' || q.c === 'ts' || ctx.includes(q.c)) && !son.includes(q.kim + q.x));
  const L = H.filter(q => q.tip === (me && Math.random() < .5 ? 'ev' : 'ts')), q = (L.length ? L : H)[Math.floor(Math.random() * (L.length || H.length))]; if (!q) { son = []; return null; } son.push(q.kim + q.x); if (son.length > 11) son.shift(); return q;
}
/* Sürerken ekranın altında çıkar, oyunu durdurmaz; cevaplanmazsa kapanır */
export function kartAc(q, t, api) {
  const e = $('kart'); if (!e || e.dataset.on) return; const ev = q.tip === 'ev', d = G.driverOf(t), S = G.S; e.dataset.on = 1; let zil = 0, bit = 0; const kapa = () => { if (bit) return; bit = 1; e.classList.remove('on'); delete e.dataset.on; };
  const cevap = () => { e.innerHTML = `<b>${q.kim}</b><p>${esc(q.x)}</p><div>${q.o.map((o, i) => `<button data-i="${i}">${esc(o[0])}</button>`).join('')}</div>`; e.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const o = q.o[+b.dataset.i], f = o[2]; hap(); if (f.m && S.cash < -f.m) f.m = 0; if (f.m) G.pay(f.m, 'diger'); if (d) d.mo = Math.max(0, Math.min(100, d.mo + (f.mo || 0) * (ev && S.kab?.foto ? 2 : 1))); if (f.r) S.rep = Math.max(0, Math.min(100, S.rep + f.r)); if (f.ay) KP.ayil(t, f.ay); if (f.rad) api.radar?.(); e.innerHTML = `<b>${q.kim}</b><p>${esc(o[1])}</p>`; setTimeout(kapa, 2800); }); };
  if (ev) { e.innerHTML = `<b>${q.kim} arıyor</b><div><button data-a="1" class="ac">Hoparlöre al</button><button data-a="0">Meşgule at</button></div>`; const cal = () => { if (bit || zil++ > 4 || !e.querySelector('.ac')) return; AU.beep(880, .12, 'sine', .05); setTimeout(() => AU.beep(1100, .12, 'sine', .05), 160); setTimeout(cal, 1400); }; cal(); e.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (+b.dataset.a) cevap(); else { if (d) d.mo = Math.max(0, d.mo - 2); kapa(); } }); } else { AU.squelch(); cevap(); }
  requestAnimationFrame(() => e.classList.add('on')); setTimeout(() => { if (!bit) { if (ev && e.querySelector('.ac')) toast(`${q.kim}: cevapsız arama`, 'warn'); kapa(); } }, 15000);
}
