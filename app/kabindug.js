// Kabinde dokunulan düğmeler ve telefonu eğerek direksiyon
import * as V from './scene.js';
import { $, U, AU, opt, setOpt, hap, toast } from './ortak.js';

/* Yerler kabinin kendi ölçüsünde: [anahtar, ad, x, y, z]; orta konsol sürücüye dönük durur */
const konsol = (st, x, y) => { const ny = st ? -.4 : -.43, nw = st === 2 ? .4 : st ? .29 : .2, by = st ? -nw * .4 - .062 : -.2, ky = by - (st ? .062 : 0), Y = ky + y, c = Math.cos(-.2), s = Math.sin(-.2), y1 = Y * c, z1 = Y * s, a = -.42; return [.5 + x * Math.cos(a) + z1 * Math.sin(a), ny + y1, -.62 - x * Math.sin(a) + z1 * Math.cos(a)]; };
const YER = st => [['korna', 'Korna', 0, -.485, -.45], ['sel', 'Selektör', -.235, -.44, -.57], ['sil', 'Silecek', .235, -.44, -.57], ['dort', 'Dörtlü', ...konsol(st, -.105, -.022)], ['uzun', 'Uzun far', ...konsol(st, -.035, -.022)], ['klima', 'Klima', ...konsol(st, -.105, -.088)], ['rad', 'Radyo', ...konsol(st, .03, -.17)], ['lamba', 'Tavan lambası', .6, .645, -.66], ['telsiz', 'Telsiz', 1.02, .5, -.66], ['boncuk', 'Nazarlık', .5, .32, -.86], ['cam', 'Yan cam', -.6, .12, -.62]];
let goster = 0, e = null, son = '';
export const D = { dort: 0, uzun: 0, klima: 0, lamba: 0, cam: 0 };
export const sifir = () => { Object.assign(D, { dort: 0, uzun: 0, klima: 0, lamba: 0, cam: 0 }); V.kabinAyar(D); goster = 0; };
/* Her karede: bakılan yerdeki düğmelerin adı belirir */
export function tik(dt, api) {
  const ic = opt.cam === 'ic' && U.view === 'stage'; if (!ic) { if (e) { e.remove(); e = null; } return; } if (!e || !e.isConnected) { e = document.createElement('div'); e.id = 'kdg'; $('road').prepend(e); son = ''; if (!opt.kdg) { goster = 5; setOpt('kdg', 1); setTimeout(() => api.pop('Parmağınla sağa bak, düğmelere dokun'), 900); } }
  V.kabinDokun((x, y) => bas(x, y, api)); const b = Math.abs(V.bakis().x) > .16; goster = b ? Math.max(goster, .35) : goster - dt; if (goster <= 0) { if (son) { e.innerHTML = ''; son = ''; } return; }
  const P = noktalar(), h = P.map(q => `<i class="${D[q.k] ? 'on ' : ''}${{ dort: 'sol', klima: 'sol', uzun: 'sag', rad: 'sag' }[q.k] || ''}" style="left:${Math.round(q.x)}px;top:${Math.round(q.y)}px"><b>${q.ad}</b></i>`).join(''); if (h !== son) { son = h; e.innerHTML = h; }
}
function noktalar() { const st = V.kabinTip(), w = innerWidth, alt = ($('ctl')?.getBoundingClientRect().top || innerHeight) - 14; return YER(st).map(q => { const p = V.kabinNokta(q[2], q[3], q[4]); return p && p.x > 14 && p.x < w - 14 && p.y > 130 && p.y < alt && !(p.x > w - 66 && p.y < 400) ? { k: q[0], ad: q[1], x: p.x, y: p.y } : null; }).filter(Boolean); }
function bas(x, y, api) { let b = null, m = 46; for (const q of noktalar()) { const d = Math.hypot(q.x - x, q.y - y); if (d < m) { m = d; b = q; } } if (!b) { goster = 2.2; return; } hap(); yap(b.k, api); goster = Math.max(goster, 1); }
export function yap(k, api) {
  const ac = (a, b) => { D[k] = D[k] ? 0 : 1; AU.tik(D[k]); V.kabinAyar(D); api.pop(D[k] ? a : b); };
  if (k === 'korna') api.korna(); else if (k === 'sil') api.silecek(); else if (k === 'sel') { AU.tik(1); V.selektor(); } else if (k === 'rad') api.radyo(); else if (k === 'telsiz') { AU.squelch(); api.telsiz(); } else if (k === 'boncuk') { V.boncuk(); api.pop('Nazar değmesin'); }
  else if (k === 'dort') ac('Dörtlüler yanıyor', 'Dörtlüler kapalı'); else if (k === 'uzun') ac('Uzun far', 'Kısa far'); else if (k === 'lamba') ac('Tavan lambası açık', 'Tavan lambası kapalı'); else if (k === 'klima') { ac('Klima serin üflüyor', 'Klima kapalı'); if (D.klima) { AU.hiss(); api.ayil(4); } } else if (k === 'cam') { ac('Cam açık, rüzgâr içeride', 'Cam kapalı'); if (D.cam) api.ayil(4); }
}
/* ---- Eğerek direksiyon ---- */
let g0 = null, geldi = 0, dinle = 0;
const olay = q => { if (q.gamma === null) return; geldi = 1; const g = q.gamma; if (g0 === null) g0 = Math.max(-12, Math.min(12, g)); const v = Math.max(-1, Math.min(1, (g - g0) / 24)); EG.v = Math.abs(v) < .05 ? 0 : v; };
export const EG = { v: 0 }, egSifir = () => { g0 = null; EG.v = 0; };
export async function egimAc() { try { const E = window.DeviceOrientationEvent; if (!E) throw 0; if (E.requestPermission && await E.requestPermission() !== 'granted') throw 0; if (!dinle) { addEventListener('deviceorientation', olay); dinle = 1; } egSifir(); geldi = 0; await new Promise(r => setTimeout(r, 700)); if (!geldi && !window.__EG) throw 0; setOpt('ctl', 'egim'); toast('Telefonu eğerek sürebilirsin', 'good'); return true; } catch { toast('Bu cihazda eğme algılanmadı', 'warn'); return false; } }
/* Kayıtlı ayarla açılışta: ilk dokunuşta dinlemeye başla */
export function egimBasla() { if (opt.ctl !== 'egim' || dinle) return; const E = window.DeviceOrientationEvent; if (!E) return setOpt('ctl', 'serit'); addEventListener('deviceorientation', olay); dinle = 1; if (E.requestPermission) E.requestPermission().then(r => { if (r !== 'granted') setOpt('ctl', 'serit'); }).catch(() => {}); }
