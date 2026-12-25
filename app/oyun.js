// Dokunma oyunu: çizgi yeşile gelince dokun (zincir takma, cıvata sıkma)
import { hap, AU } from './ortak.js';
export function cizgiOyun({ kok, baslik, alt, n: N = 4, dug = 'Tak', bitti, cls = '' }) {
  const d = document.createElement('div'); let n = 0, h = .5, kac = 0; d.className = 'cizo ' + cls;
  const ciz = () => { d.innerHTML = `<b>${baslik}</b><small>${alt}</small><div class="tk">${Array.from({ length: N }, (_, i) => `<i class="${i < n ? 'k' : i === n ? 'n' : ''}"></i>`).join('')}</div><div class="cz"><u style="left:${h * 100 - 11}%"></u><em style="animation-duration:${1.5 - n * .17}s"></em></div><button class="cta">${dug}</button>`; };
  ciz(); kok.append(d); d.addEventListener('pointerdown', e => {
    e.preventDefault(); if (n >= N) return; const r = d.querySelector('.cz').getBoundingClientRect(), q = d.querySelector('em').getBoundingClientRect(), x = (q.left + q.width / 2 - r.left) / r.width;
    if (Math.abs(x - h) < .125) { n++; hap('MEDIUM'); AU.beep(500 + n * 120, .1, 'square', .05); h = .22 + Math.random() * .56; if (n >= N) { d.remove(); bitti(N / (N + kac)); return; } } else { kac++; AU.beep(180, .15, 'sawtooth', .04); d.classList.add('ters'); setTimeout(() => d.classList.remove('ters'), 220); } ciz();
  }); return d;
}
