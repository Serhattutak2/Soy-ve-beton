// İlk gün eğitimi: yeni oyuncuyu ilk işten ilk teslimata kadar adım adım götürür
import * as G from './sim.js';
import * as V from './scene.js';
import { U, hap, AU, toast } from './ortak.js';

const q = s => [...document.querySelectorAll(s)].find(e => e.offsetParent !== null && !e.disabled), son = () => U.yigin.at(-1)?.s, tirim = () => G.S.trucks.find(t => t.job);
let gaz = 0, fr = 0, v0 = 0;
/* gor: bu adım ne zaman görünür, h: gösterilecek düğme, bit: ne zaman tamam */
const ADIM = [
  { x: () => 'Yükler burada. Bir iş seçmek için dokun.', h: '#nav [data-t="yuk"]', gor: () => U.view === 'merkez' || U.view === 'map', bit: () => U.tab === 'yuk' },
  { x: () => G.S.is ? 'İş emirleri bunlar. Nereden nereye gideceğin ve kazancın üstünde yazar. Birine dokun.' : 'Her kart bir yük. Yolu ve parayı karşılaştır, birine dokun.', h: '#sc .kart, #sc [data-o], #sc [data-e]', gor: () => U.view === 'sayfa' && U.tab === 'yuk' && !son(), bit: () => ['teklif', 'emir'].includes(son()) || !!tirim() },
  { x: () => 'Kazancı ve süreyi gördün. Hazırsan işi al.', h: '#alt .cta, #sc .cta', gor: () => ['teklif', 'emir'].includes(son()), bit: () => !!tirim() },
  { x: () => 'İş senin. Şimdi direksiyona geç, yolu baştan sona sen sür.', h: '[data-a="tam"], #mb #tm, #mb .cta', gor: () => !!tirim() && (U.view === 'merkez' || U.view === 'map' || U.modal), bit: () => !!U.tam || U.view === 'stage' },
  { s: 1, x: () => 'Gaz’a basılı tut, 75’e çık.', h: '[data-c="g"]', bit: dt => (gaz += V.drv.gas ? dt : 0) > .8 && V.drv.v > 74 },
  { s: 1, x: () => V.drv.ctl === 'serit' ? 'Sol’a dokun: sol şeride geçersin.' : 'Sola çevir: sol şeride geç.', h: '[data-c="l"], #wheel, #egm', tek: 1, bit: () => V.drv.x < 3 },
  { s: 1, x: () => V.drv.ctl === 'serit' ? 'Solladıktan sonra Sağ’a dokun, yerine dön.' : 'Sağa çevir, yerine dön.', h: '[data-c="r"], #wheel, #egm', tek: 1, bit: () => V.drv.x > 5 },
  { s: 1, x: () => 'Fren’e bas, 50’nin altına in. Yük ağırsa tır geç durur.', h: '[data-c="b"]', bit: dt => { if (!V.drv.brake) v0 = V.drv.v; fr += V.drv.brake ? dt : 0; return fr > .3 && V.drv.v < 52; } },
  { s: 1, sure: 7, x: () => 'Oldu bu iş. Hız levhasına uy, çarpma, yıldızlar prime döner. Yolun açık olsun.', bit: () => false },
  { x: () => G.S.is ? 'İlk teslimatın tamam. Tır vardığın şehirde kalır, sıradaki işi oradan seç.' : 'İlk teslimatın tamam. Tır vardığı şehirde kalır, dönüş yükünü oradan bul.', h: '#nav [data-t="yuk"]', gor: () => G.S.st.del > 0 && !U.modal && U.view === 'merkez', bit: () => G.S.st.del > 0 && U.tab === 'yuk' },
];
let e = null, t = 0, hz = '', bek = 0;
const sil = () => { e?.remove(); e = null; hz = ''; };
export const bitti = () => !G.S || G.S.egt === undefined || G.S.egt >= ADIM.length;
export function basla() { G.S.egt = 0; gaz = fr = 0; }
export function bitir(atla) { if (!G.S) return; G.S.egt = 99; sil(); if (atla) toast('Eğitim kapandı, yol senin', 'good'); }
export function tik(dt) {
  if (bitti()) { if (e) sil(); return; } if (bek > 0) { bek -= dt; return; } const S = G.S, a = ADIM[S.egt]; if (!a) return bitir();
  /* Sürüşe başka yoldan girdiyse önceki adımlar geçilmiş sayılır */
  if (!a.s && S.egt < 4 && U.view === 'stage' && V.drv.stage?.etap && !U.perde) { S.egt = 4; sil(); return; } if (S.egt < 9 && S.st.del > 0) { S.egt = 9; sil(); return; }
  const ek = !U.perde && !U.modal && S.egt <= 4 ? q('#mola [data-k]') ? { x: () => 'Satırlara dokunup tırı kontrol et. Kusur varsa şimdi çıkar, sonra dorseyi tak.', h: '#mola .cta' } : V.dock.on && V.dock.tak ? { x: () => 'Gaz’a basılı tut, tır geri gider. Sol ve Sağ ile dorseyi ortala.', h: '#ctl [data-c="g"]' } : null : null; if (ek) return ciz(ek);
  const gor = !U.perde && (a.s ? U.view === 'stage' && V.drv.on && V.drv.stage?.etap && !U.modal : a.gor() && (!U.modal || S.egt === 3)); if (!gor) { if (e) sil(); if (!a.s && a.bit(0)) ilerle(); return; }
  if (a.tek && V.ikiYon()) { S.egt++; return; } t += dt; if (a.bit(dt) || (a.sure && t > a.sure)) return ilerle(); ciz(a);
}
function ilerle() { const S = G.S; S.egt++; t = 0; sil(); bek = .55; hap(); AU.beep(880, .09, 'triangle', .04); if (S.egt >= ADIM.length) { S.egt = 99; G.pay(S.is ? 1500 : 5000, 'nav'); toast('Eğitimi bitirdin, küçük bir hediye kasada', 'good'); } }
function ciz(a) {
  if (!e) { e = document.createElement('div'); e.id = 'egt'; e.innerHTML = `<i></i><div><p></p><button>Eğitimi geç</button></div>`; document.getElementById('app').append(e); e.querySelector('button').onclick = () => bitir(1); hz = ''; }
  const p = e.querySelector('p'), x = a.x(); if (p.textContent !== x) p.textContent = x; const A = e.getBoundingClientRect(), h = a.h && q(a.h), r = h?.getBoundingClientRect(), i = e.firstChild, d = e.children[1], k = r && r.top < A.bottom - 8 && r.bottom > 60 ? [r.left - A.left, r.top - A.top, r.width, r.height].map(Math.round).join() : ''; if (k === hz && k) return; hz = k;
  i.hidden = !k; if (k) { const [l, u, w, H] = k.split(',').map(Number), y = Math.min(H, A.height * .4); Object.assign(i.style, { left: l - 6 + 'px', top: u - 6 + 'px', width: w + 12 + 'px', height: y + 12 + 'px' }); const ust = u > A.height * .42; d.style.top = ust ? '' : u + y + 20 + 'px'; d.style.bottom = ust ? A.height - u + 18 + 'px' : ''; } else { d.style.top = ''; d.style.bottom = '150px'; }
}
