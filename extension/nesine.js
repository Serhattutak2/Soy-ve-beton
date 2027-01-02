// Nesine (iddaa) CANLI oranları: Türkiye'deki sitelerde (Nesine, Bilyoner, Misli…) görünen canlı iddaa oranları.
// Kaynak: bulten.nesine.com/api/bulten/getlivebultenfull (açık canlı bülten). Sadece AÇIK (MS=1) marketler alınır.
// Market kodları Ocak 2027'de Nesine ekranıyla birebir doğrulandı:
//   53 Maç Sonucu (1,X,2) • 55 Çifte Şans (1X,12,X2) • 67 2,5 Gol Alt/Üst • 68 3,5 Gol Alt/Üst (Alt, Üst)
//   287 Karşılıklı Gol (Var, Yok) • 217 Korner Sayısı Alt/Üst (barem SOV) • 524 Kart Puanı Alt/Üst
//   115 basketbol Maç Sonucu (1,2) • 168 voleybol Maç Sonucu (1,2)
(function () {
  'use strict';
  if (!/flashscore/.test(location.hostname)) return;
  const C = window.CTA;
  const TYPE = { futbol: 1, basketbol: 2, voleybol: 23 };
  let cache = { ts: 0, evs: [], err: null }, inflight = null;
  function bg() {
    return new Promise((resolve) => {
      try { chrome.runtime.sendMessage({ type: 'nesineLive' }, r => { const le = chrome.runtime.lastError; resolve(le || !r ? { err: le ? le.message : 'yanıt yok' } : r); }); }
      catch (e) { resolve({ err: String(e.message || e) }); }
    });
  }
  async function list(maxAge) {
    if (Date.now() - cache.ts < (maxAge || 15000)) return cache;
    if (!inflight) inflight = bg().then(r => { cache = { ts: Date.now(), evs: r.evs || [], err: r.err || null }; return cache; }).finally(() => { inflight = null; });
    return inflight;
  }
  function find(sport, evs, home, away) {
    const F = window.CTA_FSODDS; if (!F) return null;
    let best = null, bs = 0;
    for (const e of evs) {
      if (e.t !== TYPE[sport]) continue;
      const h = F.sim(home, e.h), a = F.sim(away, e.a);
      if (h < 0.6 || a < 0.6) continue;
      if (h + a > bs) { bs = h + a; best = e; }
    }
    return bs >= 1.3 ? best : null;
  }
  // bir marketin oranlarını olasılığa çevir (kâr payı atılır)
  function put(out, ids, odds, ts) {
    if (odds.some(o => !(o > 1.001))) return; // kapalı seçenek (oran 1) varsa market güvenilmez
    const p = C.devigN(odds);
    ids.forEach((id, i) => { if (id) out[id] = { o: odds[i], pMkt: p[i], src: 'Nesine (iddaa) canlı', ts, age: Date.now() - ts, nesine: true }; });
  }
  function parse(sport, e, ts) {
    const out = {}; const lad = { tot: [], cor: [], card: [] };
    for (const [id, sov, o] of e.m) {
      if (sport === 'futbol') {
        if (id === 53 && o.length === 3) put(out, ['ms_0', 'ms_2', 'ms_1'], o, ts);
        else if (id === 55 && o.length === 3) ['dc_1X', 'dc_12', 'dc_X2'].forEach((k, i) => { if (o[i] > 1.001) out[k] = { o: o[i], pMkt: null, src: 'Nesine (iddaa) canlı', ts, age: Date.now() - ts, nesine: true }; });
        else if (id === 287 && o.length === 2) put(out, ['btts_Y', 'btts_N'], o, ts);
        else if ((id === 67 || id === 68) && o.length === 2 && sov) lad.tot.push([sov, o]);
        else if (id === 217 && o.length === 2 && sov) lad.cor.push([sov, o]);
        else if (id === 524 && o.length === 2 && sov) lad.card.push([sov, o]);
      } else if (sport === 'basketbol' && id === 115 && o.length === 2) put(out, ['bml_0', 'bml_1'], o, ts);
      else if (sport === 'voleybol' && id === 168 && o.length === 2) put(out, ['v_win_0', 'v_win_1'], o, ts);
    }
    // çifte şans olasılığı maç sonucundan (kâr payı atılmış) türetilir
    if (out.ms_0 && out.ms_1 && out.ms_2) { const h = out.ms_0.pMkt, a = out.ms_1.pMkt, d = out.ms_2.pMkt; if (out.dc_1X) out.dc_1X.pMkt = h + d; if (out.dc_12) out.dc_12.pMkt = h + a; if (out.dc_X2) out.dc_X2.pMkt = a + d; }
    else for (const k of ['dc_1X', 'dc_12', 'dc_X2']) if (out[k]) out[k].pMkt = Math.min(0.98, 0.94 / out[k].o);
    // baremler: Nesine sırası Alt, Üst. Birden fazla barem varsa tutarlılık (barem büyüdükçe Üst olasılığı düşer) aranır.
    const flagged = [];
    for (const [k, L] of Object.entries(lad)) {
      if (!L.length) continue;
      const s = L.map(([line, o]) => ({ line, o, pO: C.devigN(o)[1] })).sort((a, b) => a.line - b.line);
      let ok = true; for (let i = 1; i < s.length; i++) if (!(s[i].pO < s[i - 1].pO)) ok = false;
      if (!ok) { flagged.push(k); continue; }
      for (const x of s) put(out, [`${k}_U_${x.line}`, `${k}_O_${x.line}`], x.o, ts);
    }
    return { odds: out, flagged };
  }
  async function oddsFor(sport, home, away) {
    const L = await list(15000);
    if (L.err) return { err: 'Nesine: ' + L.err };
    const e = find(sport, L.evs, home, away);
    if (!e) return { err: 'Nesine canlı bülteninde bu maç yok' };
    const r = parse(sport, e, L.ts);
    return { ev: { home: e.h, away: e.a }, odds: r.odds, flagged: r.flagged };
  }
  window.CTA_NES = { oddsFor, list, parse, find };
})();
