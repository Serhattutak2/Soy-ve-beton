// Baştan sona sefer: kontrol, dorse takma, yol, mola, sınır ve teslim tek akışta
import { CITY, REG } from './data.js';
import * as G from './sim.js';
import * as KP from './kaptan.js';
import * as V from './scene.js';
import * as D from './surus.js';
import { $, U, AU, esc, tl, cn, cek, kf, hap, toast, show, next, ik, sat, para, yil, yuz, gemide, gorunus, yolFoto, sure } from './ortak.js';
import { glAc } from './salon.js';
import { fisAc } from './ekran4.js';

const A = (...a) => U.fn[a[0]](...a.slice(1)), kare = () => new Promise(r => requestAnimationFrame(r));
export const tamOlur = t => t && t.job && t.drv && !t.dock && (t.ph !== 'boşalt' || !t.dock);
export function tamBas(t) { if (!tamOlur(t)) return toast('Önce bir yük al', 'warn'); U.sel = t.id; U.tam = t.id; t.job.tam = 1; U.tz = { j: t.job.id, et: 0, km: 0, prim: 0, iade: 0, pass: 0, hit: 0, n: [], kon: 0, dk: 0 }; if (!U.hiz) A('hizla', 1); U.yigin = []; U.view = 'ara'; bek = 0; const p = $('perde'); p.className = ''; p.hidden = false; p.style.backgroundImage = 'url(r_mola.webp)'; p.innerHTML = '<span>Hazırlanıyorsun</span><div class="don"></div>'; }
export function tamBirak(sessiz) { const t = G.S.trucks.find(t => t.id === U.tam); if (t?.job) delete t.job.tam; U.tam = 0; U.mola = null; U.tab = 'harita'; U.yigin = []; D.kapat(1); if (!sessiz) toast('Sefer şoför usulü sürüyor, haritadan izle'); }
let bek = 0;
/* Zamanı perde arkasında ileri sar */
async function sar(f, yazi, kos) {
  const p = $('perde'); U.perde = 1; p.className = ''; p.hidden = false; p.style.backgroundImage = `url(${f}.webp)`; p.innerHTML = `<span>${yazi}</span><div class="don"></div>`; await kare(); await kare(); const t0 = performance.now(); let n = 0;
  while (n++ < 700 && kos() && !U.modal && !G.S.over) { G.advance(.25); if (n % 16 === 0) await kare(); } while (performance.now() - t0 < 1100) await kare(); p.classList.add('git'); U.perde = 0; setTimeout(() => { if (!U.perde) p.hidden = true; }, 300);
}
export function tamTik() {
  if (bek && performance.now() < bek) return; bek = 0; const S = G.S, z = U.tz, t = S.trucks.find(q => q.id === U.tam); if (!t || !z || S.over) { tamBirak(1); return; } U.sel = t.id;
  if (!t.job || t.job.id !== z.j) return son(t, z); const j = t.job;
  if (t.ph === 'yükle') { if (!z.kon) { z.kon = 1; kontrol(t); return; } if (z.kon === 1) { z.kon = 2; return tak(t); } sar('k_depo', `${cek(j.from, 'de')} yükleniyor`, () => t.ph === 'yükle'); return; }
  if (t.ph === 'boşalt') { if (j.oto) return yolcuIn(j); if (!t.dock && !z.dk) { z.dk = 1; return D.tripDock(); } sar('k_depo', `${cek(j.to, 'de')} boşaltılıyor`, () => t.job === j); return; }
  if (gemide(t) && !t.feS) { t.feS = 1; return D.sahaIs(t, 'feribot'); } if (!gemide(t)) t.feS = 0;
  if (gemide(t)) return void sar('r_liman', 'Gemidesin, güverteye çıktın', () => gemide(t));
  if (t.rest > S.t) return void sar('r_mola', t.mola ? 'Kırk beş dakikalık mola' : `Tır parkında ${sure(t.rest - S.t)} uyku`, () => t.rest > S.t);
  if (t.till > S.t) { const l = G.legAt(t.rt, t.pos), k = l.gate && t.gt === l.e; return void sar(k ? 'r_sinir' : 'r_mola', k ? `${l.gate} kapısında bekliyorsun` : 'Yol kenarında bekliyorsun', () => t.till > S.t); }
  if (t.auto) t.auto = false; bek = performance.now() + 700; D.drive();
}
function yolcuIn(j) { const y = KP.inecek(j); if (!y) return; show(`<div class="kisi">${yuz(y.y)}<div><h2>${y.n} indi</h2><small>${cn(j.to)}</small></div></div><p>${y.son}</p>${y.m ? `<div class="gr">${sat(y.m > 0 ? 'Bıraktığı zarf' : 'Kaybın', para(y.m), 'top')}</div>` : ''}<button class="cta" data-x>${y.m < 0 ? 'Ders olsun' : 'Yolu açık olsun'}</button>`); }
export { yolcuIn };
function son(t, z) {
  U.tam = 0; const S = G.S, f = S.fis[0], o = z.n.length ? Math.round(z.n.reduce((a, b) => a + b, 0) / z.n.length) : 1; AU.cash(); hap('MEDIUM'); U.tab = 'harita'; U.yigin = []; D.kapat(1);
  show(`<div class="buy">${yil(o)}</div><h2 style="text-align:center">Kapıdan kapıya</h2><p style="text-align:center">${cek(f.a, 'den')} ${cek(f.b, 'e')}, direksiyonu hiç bırakmadın.</p><div class="gr">${sat('Sürdüğün yol', `${kf(z.km)} km, ${z.et} etap`)}${sat('Solladığın araç', z.pass)}${sat('Çarpma', z.hit)}${z.prim ? sat('Yol primi', tl(z.prim)) : ''}${z.iade ? sat('Yakıt tasarrufu', tl(z.iade)) : ''}${sat('Yükün bedeli', tl(f.pay), 'top')}</div><button class="cta" id="fs">Sefer fişine bak</button><button class="iki" id="yb">Sıradaki yükü bul</button>`, '', b => { b.querySelector('#fs').onclick = () => { next(); fisAc(f); }; b.querySelector('#yb').onclick = () => { next(); A('git', 'yuk'); }; });
}

/* ---- Sefer öncesi kontrol: tırın etrafında bir tur ---- */
const ACI = { gir: [8.5, 3.2, -14, 0, 1.9, 1, 56], far: [2.9, 1.5, -10.6, 0, 1.15, -4, 46], lastik: [6.8, 1.35, 11.6, .9, .85, 7.4, 50], hortum: [6.3, 2.6, -1.6, .2, 1.6, .2, 50], bag: [7.4, 2.5, 13, .4, 2, 4, 54], kapak: [3.6, 2.2, 18.6, 0, 1.75, 11.5, 50] };
export function kontrol(t) {
  const j = t.job, ku = KP.kusurKur(j), c = CITY[j.from], bak = {}, S = G.S; let son = '';
  const gh = Math.max(8, Math.min(16.5, G.hour()));
  D.perdeyle('r_mola', 'Tırın etrafında bir tur', () => {
    if (!glAc()) return; U.view = 'mola'; U.mola = { t, kt: 1, h: gh }; D.yolSahne(); V.setTruck({ ...gorunus(t), load: j.p }); V.setMode('yol', { ...D.molaDunya({ reg: REG[c.reg] ? D.manzara(c) : 'AV', wx: G.wxAt(j.from), gun: (96 + S.day) % 365, lat: 40, yon: 180 + (gh - 12.5) * 16 - 60 }), poster: false, mola: 1, bak: ACI.gir }); ciz();
  }, () => ({ h: gh, v: 0 }));
  function ciz() {
    const n = Object.keys(bak).length, R = $('road'); R.innerHTML = `<button class="yuv x" aria-label="Bırak">${ik('x')}</button><div id="mola" class="kt"><div class="sat"><h2>Yola çıkmadan bak</h2><small>${n} / 5</small></div><div class="kts">${Object.entries(KP.KONT).map(([k, q]) => { const b = bak[k], bz = b && ku[k]; return `<button data-k="${k}" class="${son === k ? 'on' : ''} ${bz ? 'bz' : b ? 'ok' : ''}"><b>${q.n}</b><span>${!b ? 'Bak' : ku[k] ? q.kus : b === 2 ? 'Düzelttin' : q.sag}</span></button>`; }).join('')}</div>${son && ku[son] ? `<button class="iki" data-y="${son}">${KP.KONT[son].yap}, ${KP.KONT[son].dk} dakika${KP.KONT[son].p && !t.em ? `, ${tl(KP.KONT[son].p)}` : ''}</button>` : ''}<button class="cta" data-g>${n < 5 ? 'Atla, dorseyi tak' : 'Dorseyi tak'}</button><small>${n < 5 ? 'Bakmadığın yerde bir kusur varsa yolda karşına çıkar.' : Object.keys(ku).length ? 'Gördüğün kusuru bırakırsan yolda büyür.' : 'Her şey yerli yerinde.'}</small></div>`;
    R.querySelector('.x').onclick = () => tamBirak(); R.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; son = k; bak[k] ??= 1; hap(); AU.beep(ku[k] ? 300 : 760, .09, 'triangle', .04); V.bak(ACI[k]); ciz(); });
    const y = R.querySelector('[data-y]'); if (y) y.onclick = () => { KP.kusurYap(t, y.dataset.y); bak[y.dataset.y] = 2; AU.hiss(); hap('MEDIUM'); ciz(); }; R.querySelector('[data-g]').onclick = () => { if (U.perde) return; U.mola = null; if (Object.keys(bak).length === 5 && !Object.keys(ku).length) KP.tecrube(3); U.view = 'ara'; };
  }
}
/* Yalnız çekiciyle geri yanaş, dorseyi al */
function tak(t) {
  const i = Math.min(2, Math.floor(Math.random() * Math.min(3, 1 + G.S.st.tam / 3))), h = Math.max(7, Math.min(18, G.hour())); D.play('tak', i, { t, st: { h, wx: G.wxAt(t.job.from) === 'sis' ? 'açık' : G.wxAt(t.job.from), reg: D.manzara(CITY[t.job.from]) }, done: (ok, n) => {
    if (ok) { AU.hiss(); hap('HEAVY'); t.till = Math.max(G.S.t + .2, (t.till || 0) - .4 * n); toast(['', 'Dorse kilitlendi', 'Tek seferde kilitlendi', 'Milimi milimine oturdu'][n], 'good'); } else { t.till = Math.max(t.till || 0, G.S.t) + .7; toast('Dorseyi garajın ustası taktı, kırk dakika gitti', 'warn'); } } });
}
void [esc, yolFoto];
