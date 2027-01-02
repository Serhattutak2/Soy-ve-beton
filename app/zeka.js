// Arkadan gelenler: aceleci, makasçı, ambulans, polis kovalamacası
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* W: { spawn(k, l, v), sil(c), L, two, flash } ; her araç world.cars içinde normal çarpışmaya girer */
export function zekaKur() { return { bek: 12 + Math.random() * 10, son: '', G: [] }; }
const SEC = ['acele', 'acele', 'makas', 'makas', 'amb', 'amb', 'kov'];
export function zekaAdim(Z, dt, D, W) {
  const L = W.L; Z.bek -= dt; if (Z.bek < 0 && !Z.G.length && !D.oz && D.v > 45) { let k; do k = window.__ZEKA || SEC[Math.floor(Math.random() * SEC.length)]; while (!window.__ZEKA && k === Z.son); Z.son = k; Z.bek = 26 + Math.random() * 34; Z.t = 0; Z.ver = 0; Z.k = k; const l = D.lane, e = (t, l, v, o) => { const c = W.spawn(t, L[l], 74 + (o.ge || 0)); Object.assign(c, { ark: 1, tek: 1, l, hv: v, tx: L[l], done: 1 }, o); Z.G.push(c); return c; }; if (k === 'acele') e('car', 0, D.v + 34, { h: k }); if (k === 'makas') e('car', l, D.v + 58, { h: k }); if (k === 'amb') e('ambulans', l, D.v + 46, { h: k, sr: 1 }); if (k === 'kov') { e('suv', 0, D.v + 62, { h: 'makas' }); e('polis', 0, D.v + 60, { h: 'polis', ge: 34, sr: 1 }); } D.cb?.('arka', { k, l }); }
  for (const c of [...Z.G]) {
    const p = c.g.position, on = p.z + c.a, ayni = Math.abs(p.x - D.x) < 2.1, oncul = W.cars.find(q => q !== c && !q.on && Math.abs(q.g.position.x - c.tx) < 1.7 && q.g.position.z + q.b < p.z + c.a + 2 && p.z + c.a - (q.g.position.z + q.b) < 30); c.v += clamp(c.hv - c.v, -60 * dt, 26 * dt); const bs = x => !W.cars.some(q => q !== c && !q.on && Math.abs(q.g.position.x - x) < 1.9 && p.z + c.b > q.g.position.z + q.a - 7 && p.z + c.a < q.g.position.z + q.b + 12) && !(Math.abs(D.x - x) < 2.3 && p.z + c.a < 15 + 5 && p.z + c.b > W.F - 9);
    /* Tırın kuyruğuna yapışan araç */
    const ta = on - 13.9; if (ayni && ta > -1 && ta < 46) { const h = D.v + clamp((ta - 7) * 1.6, -30, c.hv - D.v); c.v = Math.min(c.v, h); if (ta < 24) { c.sab = (c.sab || 0) + dt; if (c.sab > .6) { c.sel = 1; if (c.h === 'acele' && !c.ses) { c.ses = 1; D.cb?.('arka', { k: 'selek' }); } } const o = Math.abs(c.tx - L[0]) < 1 ? 1 : 0; if ((c.h === 'makas' || c.h === 'polis' || c.sab > (c.h === 'amb' ? 9 : 6)) && bs(L[o])) { c.tx = L[o]; c.l = o; c.sy = o ? 1 : -1; c.sg = 0; if (c.h === 'amb' && !Z.ver) { Z.ver = -1; D.cb?.('arka', { k: 'ambk' }); } } } } else if (c.h !== 'amb' || p.z < 0) c.sel = 0;
    if (c.h === 'amb' && !Z.ver && !ayni && ta < 40) { Z.ver = 1; D.cb?.('arka', { k: 'ambv' }); }
    if (oncul && !c.sg) { const o = Math.abs(c.tx - L[0]) < 1 ? 1 : 0; if (bs(L[o])) { c.tx = L[o]; c.l = o; c.sy = o ? 1 : -1; } else c.v = Math.min(c.v, Math.max(20, oncul.v)); }
    /* Makasçı tırın burnuna kırar */
    if (c.h === 'makas' && !c.krd && !oncul && p.z + c.b < W.F - 5 && p.z > W.F - 34 && Math.abs(c.tx - D.x) > 2 && Math.random() < dt * 2.2 && Math.abs(c.tx - L[D.lane]) > 1 && bs(L[D.lane])) { c.krd = 1; c.tx = L[D.lane]; c.l = D.lane; D.cb?.('arka', { k: 'kirdi' }); }
    c.om = (c.om || 0) + dt; if (p.z < -250 || p.z > 170 || (c.om > 32 && (p.z > 48 || p.z < -150)) || c.ol) { W.sil(c); Z.G.splice(Z.G.indexOf(c), 1); }
  }
  Z.siren = Z.G.filter(c => c.sr).reduce((a, c) => Math.max(a, 1 - Math.min(1, Math.abs(c.g.position.z) / 190)), 0);
}
