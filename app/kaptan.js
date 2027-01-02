// Şoförün kendisi: belgeler, yetenekler, yorgunluk, kabin eşyaları, sefer öncesi kontrol
import { S, bus, pay, note, driverOf, hour } from './sim.js';

const R = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(R() * a.length)];
export const kurK = s => { s.blg ??= {}; s.yet ??= { x: 0, n: 0, p: 0, al: {} }; for (const k in YETENEK) s.yet.al[k] ??= 0; s.kab ??= {}; s.mez ??= null; s.st.tam ??= 0; s.st.oto ??= 0; s.st.mez ??= 0; s.st.top ??= 0; s.st.ktr ??= 0; return s; };
/* Eski kayıtta dorsesi olanın belgesi de vardır */
export function gocK(s) { const yeni = !s.blg; kurK(s); if (yeni) { for (const t of s.trucks) if (ISTER[t.tr]) s.blg[ISTER[t.tr]] = 1; if (s.izin) s.blg.src = 1; s.yet.x = 0; s.yet.p = Math.min(6, Math.floor((s.st.del || 0) / 8)); s.yet.n = s.yet.p; } return s; }

/* ---- Belgeler ---- */
export const BELGE = {
  src: { n: 'SRC 3', k: 'Uluslararası taşımacılık', x: 'Yurt dışına yük götürebilirsin.', p: 6000, s: ['tek', 0, {}], g: 'Karşıdan gelen var. Şeridini bil, süre dolmadan bitir.', r: 'r_sinir' },
  sogut: { n: 'Soğuk zincir', k: 'Frigorifik taşımacılık', x: 'Meyve, süt, balık ve ilaç taşırsın.', p: 4500, s: ['zaman', 0, {}], g: 'Yük ısınmadan yetiştir.', r: 'm_zaman' },
  adr: { n: 'ADR', k: 'Tehlikeli madde', x: 'Tanker sürersin, akaryakıt ve kimyasal taşırsın.', p: 9500, s: ['kirik', 0, { yz: 'Tanker' }], g: 'Sıvı yük sallanır. Ani fren ve sert şerit değişimi yok.', r: 'm_kirik' },
  agir: { n: 'Ağır yük', k: 'Özel yük taşımacılığı', x: 'Lowbed ile trafo, türbin ve iş makinesi çekersin.', p: 14000, s: ['konvoy', 0, {}], g: 'Eskortun arasında dar geçitten santim santim geç.', r: 'm_konvoy' },
};
export const ISTER = { tanker: 'adr', frigo: 'sogut', lowbed: 'agir', kanat: 'agir' };
/* Belge yalnız senin direksiyonunda aranır, tuttuğun şoförün kendi belgesi vardır */
export function eksik(t, o) { if (!driverOf(t)?.me) return ''; const k = ISTER[t.tr]; if (k && !S.blg[k]) return k; return o?.x && !S.blg.src ? 'src' : ''; }
export const sinavBek = k => Math.max(0, ((S.blgT ||= {})[k] || -99) + 20 - S.t);
export function sinavBasla(k) { const b = BELGE[k]; if (S.blg[k] || S.cash < b.p || sinavBek(k)) return false; pay(-b.p, 'diger'); return true; }
export function sinavBit(k, ok) { if (ok) { S.blg[k] = 1; note(`${BELGE[k].n} belgesi alındı`); } else (S.blgT ||= {})[k] = S.t; bus.change(); }

/* ---- Yetenek dalları ---- */
export const YETENEK = {
  yakit: { n: 'Yakıt', ic: 'pompa', b: ['Yumuşak ayak', 'Uygun devir', 'Yokuşu okumak', 'Bir depoyla iki şehir'], e: n => `%${n * 3} az yakarsın` },
  uzun: { n: 'Uzun yol', ic: 'yol', b: ['Erken kalkan', 'Doğru mola', 'Gece gözü', 'Bin kilometrelik sırt'], e: n => `Göz yorgunluğu %${n * 12} geç gelir` },
  hassas: { n: 'Hassas yük', ic: 'kutu', b: ['Sağlam bağ', 'Uzun fren', 'Yumurta taşısan kırılmaz', 'Cam ustası'], e: n => `Yük %${n * 18} az zarar görür` },
  pazar: { n: 'Pazarlık', ic: 'para', b: ['Söze girmek', 'Susmayı bilmek', 'Çayı ısmarlayan', 'Son sözü söyleyen'], e: n => `Pazarlık şansı +${n * 6} puan, ücret +%${(n * 1.5).toString().replace('.', ',')}` },
};
export const EN = 4, yk = k => S?.yet?.al[k] || 0, puanEsik = () => 45 + Math.min(16, S.yet.n) * 9;
export function tecrube(n) { const y = S.yet; if (y.n >= 16) return; y.x += n; while (y.x >= puanEsik() && y.n < 16) { y.x -= puanEsik(); y.n++; y.p++; bus.toast('Yeni yetenek puanın var', 'warn'); bus.change(); } }
export function yetAl(k) { const y = S.yet; if (y.p < 1 || y.al[k] >= EN) return false; y.p--; y.al[k]++; bus.change(); return true; }
/* Yüke gelen zarar, hassas yük yeteneğiyle azalır */
export function zarar(t, n) { if (t?.job) t.job.dmg = Math.min(80, t.job.dmg + n * (driverOf(t)?.me ? 1 - yk('hassas') * .18 : 1)); }
export const yakitK = d => d?.me ? 1 - yk('yakit') * .03 : 1, ucretK = () => 1 + yk('pazar') * .015;
export function teslimK(t, j) { if (driverOf(t)?.me) tecrube(12 + j.km / 45 + (j.tam ? 14 : j.elle ? 6 : 0)); if (driverOf(t)?.me && S.kab.dolap) pay(350, 'maas'); if (j.tam) S.st.tam++; }

/* ---- Kabin ---- */
export const KABIN = {
  foto: { n: 'Aile fotoğrafı', p: 600, x: 'Evden telefon gelince moralin iki kat artar' },
  minder: { n: 'Boncuklu minder', p: 1400, x: 'Belin ağrımaz, yorgunluk %5 geç gelir' },
  perde: { n: 'Kadife perde', p: 3500, x: 'Tır parkında deliksiz uyursun, gözün daha geç yorulur' },
  ocak: { n: 'Çay ocağı', p: 6500, x: 'Giderken bir düğmeyle çay koyarsın' },
  telsiz: { n: 'Uzun antenli telsiz', p: 4800, x: 'Radar haberi iki kat erken gelir' },
  dolap: { n: 'Mini buzdolabı', p: 12500, x: 'Yol harcırahından artar, sefer başına 350 ₺' },
};
export function kabAl(k) { const q = KABIN[k]; if (S.kab[k] || S.cash < q.p) return false; pay(-q.p, 'diger'); S.kab[k] = 1; bus.change(); return true; }

/* ---- Yorgunluk: 0 dinç, 100 uyudu ---- */
export function yorgun(t, ekKm = 0, h = hour()) {
  const me = driverOf(t)?.me, g = h < 6 || h > 22 ? 1.22 : 1, k = me ? (1 - yk('uzun') * .12) * (S.kab.minder ? .95 : 1) * (S.kab.perde ? .92 : 1) : .92, ay = t.ayS && S.t - t.ayS < 5 ? t.ayN || 18 : 0;
  return clamp(((t.dr || 0) + ekKm / 68) * 10.4 * g * k - ay, 0, 100);
}
export function ayil(t, n) { const kal = t.ayS && S.t - t.ayS < 5 ? t.ayN || 0 : 0; t.ayS = S.t; t.ayN = Math.min(34, kal * .5 + n); }

/* ---- Sefer öncesi kontrol ---- */
export const KONT = {
  far: { n: 'Farlar', sag: 'İki far da yanıyor', kus: 'Sağ far yanmıyor', yap: 'Ampulü değiştir', p: 900, dk: 10 },
  lastik: { n: 'Lastikler', sag: 'Hepsi sert, dişi yerinde', kus: 'Arka dış lastik inik', yap: 'Hava bas, yamala', p: 1200, dk: 25 },
  hortum: { n: 'Hava hortumu', sag: 'Kırmızı ve sarı uç kilitli', kus: 'Sarı uç hava kaçırıyor', yap: 'Contayı değiştir', p: 350, dk: 8 },
  bag: { n: 'Yük bağı', sag: 'Kayışlar gergin', kus: 'İki kayış gevşemiş', yap: 'Yeniden ger', p: 0, dk: 12 },
  kapak: { n: 'Arka kapak', sag: 'Mandallar kapalı, mühür tamam', kus: 'Alt mandal açık kalmış', yap: 'Kapat ve mühürle', p: 0, dk: 4 },
};
export function kusurKur(j) { if (j.ku) return j.ku; const L = Object.keys(KONT), k = {}; if (R() < .78) k[pick(L)] = 1; if (R() < .3) k[pick(L)] = 1; return j.ku = k; }
export function kusurYap(t, k) { const q = KONT[k]; if (!t.job?.ku?.[k]) return; if (q.p && !t.em) pay(-q.p, 'tamir'); delete t.job.ku[k]; t.till = Math.max(t.till || 0, S.t) + q.dk / 60; S.st.ktr++; }
/* Atlanan kusur yolda çıkar */
export const kusurSec = t => { const k = Object.keys(t.job?.ku || {}); return k.length ? pick(k) : ''; };
export function kusurOl(t, k) {
  const j = t.job; if (!j?.ku?.[k]) return null; delete j.ku[k]; const od = n => { if (t.em) { if (S.is) S.is.s = Math.max(0, S.is.s - 3); return ' Faturayı firma ödedi ama sicilin düştü.'; } pay(-n, 'tamir'); return ` ${n.toLocaleString('tr-TR')} ₺ gitti.`; };
  if (k === 'lastik') { t.las = Math.max(1, t.las - 9); return { h: 1.2, b: 'Lastik patladı', x: `Arka dış lastik bir gürültüyle dağıldı. Stepneyi takmak yetmiş dakika sürdü.${od(5200)}` }; }
  if (k === 'far') return { h: .4, b: 'Farın yanmıyor', x: `Trafik ekibi tek farla geldiğini gördü, ceza yazdı ve ampulü orada değiştirttiler.${od(3600)}` };
  if (k === 'hortum') { t.cond = Math.max(5, t.cond - 2); return { h: .8, b: 'Hava basıncı düştü', x: `Dorsenin freni kendiliğinden kilitlendi. Kenarda contayı değiştirdin.${od(1900)}` }; }
  if (k === 'bag') { zarar(t, 7); return { h: .5, b: 'Yük kaydı', x: 'Virajda kayışlar açıldı, yükün bir kısmı ezildi. Kalanı yeniden bağladın.' }; }
  zarar(t, 5); return { h: .3, b: 'Arka kapak açıldı', x: 'Arkandaki araç selektör yaptı. Kapak açılmış, birkaç parça yola dökülmüş.' };
}

/* ---- Otostopçular ---- */
export const YOLCU = [
  { n: 'Defne', y: { face: 233, age: 21, f: 1 }, x: 'Sırt çantalı bir üniversiteli. “Final bitti, otobüs parası da bitti” diyor.', l: ['Notlarını yüksek sesle okuyor, sen de öğreniyorsun.', 'Yol boyu türkü söyledi, sesi de güzelmiş.'], s: ['Annesi bir tepsi börekle karşıladı.', 0, 2, 10] },
  { n: 'Hüseyin Amca', y: { face: 1204, age: 71 }, x: 'Elinde bir sepet yumurta var. “Torunu göreceğim, dolmuş kaçtı” diyor.', l: ['Kırk yıl önce bu yolun stabilize halini anlatıyor.', 'Yumurtaları dizinde tutuyor, her çukurda nefesini tutuyor.'], s: ['On iki yumurta ve bir dua bıraktı.', 0, 2, 12] },
  { n: 'Baran', y: { face: 876, age: 27 }, x: 'Askerden yeni dönmüş, çantasında tezkere var. Eve haber vermemiş.', l: ['Camdan bakıp susuyor. Köyünün tabelasını görünce doğruldu.', 'Bölükteki aşçının kuru fasulyesini anlattı.'], s: ['Bütün mahalle tırın etrafına toplandı.', 0, 3, 16] },
  { n: 'Selin', y: { face: 518, age: 34, f: 1 }, x: 'Boynunda fotoğraf makinesi. “Yol hikâyeleri topluyorum” diyor.', l: ['Seni direksiyonda çekti. “Kapak bu olacak” dedi.', 'Defterine bir şeyler yazıyor, göstermiyor.'], s: ['Yazısı yayımlandı, firmanın adı içinde geçiyor.', 0, 5, 6] },
  { n: 'Cemal', y: { face: 1750, age: 45 }, x: 'Arabası bozulmuş, takım elbiseli. Toplantıya yetişmesi gerekiyormuş.', l: ['Telefonda durmadan rakam söylüyor.', 'Kravatını gevşetti, “Keşke ben de şoför olsaydım” dedi.'], s: ['Cebinden zarf çıkardı, ısrar etti.', 2500, 1, 4] },
  { n: 'Tuncay', y: { face: 1399, age: 39 }, x: 'Çantası yok, gideceği yeri de tam söylemiyor.', l: ['Torpidoyu inceliyor, sorunca gülüyor.', 'Her soruya soruyla karşılık veriyor.'], s: ['Sen çay alırken cüzdanındaki bozuklukla birlikte kaybolmuş.', -1800, 0, -8] },
];
export const inecek = j => { const Y = YOLCU[j.oto - 1]; if (!Y) return null; delete j.oto; S.st.oto++; const [x, m, r, mo] = Y.s; if (m) pay(m, 'diger'); S.rep = clamp(S.rep + r * .5, 0, 100); const d = S.drivers.find(d => d.me); if (d) d.mo = clamp(d.mo + mo, 0, 100); return { ...Y, son: x, m }; };
