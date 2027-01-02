// Flashscore maçını SofaScore'daki aynı maçla eşleştirip GERÇEK canlı oranları getirir.
// İstatistik/analiz Flashscore'dan, oran SofaScore'dan. İstekler eklentinin arka planından gider.
(function () {
  'use strict';
  if (!/flashscore/.test(location.hostname)) return;
  const SLUG = { futbol: 'football', basketbol: 'basketball', voleybol: 'volleyball' };

  function sofa(path) {
    return new Promise((resolve, reject) => {
      try {
        chrome.runtime.sendMessage({ type: 'sofaFetch', path }, r => {
          const le = chrome.runtime.lastError;
          if (le) return reject(new Error(le.message));
          if (!r) return reject(new Error('yanıt yok'));
          if (r.code) { const e = new Error('SofaScore ' + r.code); e.sofaCode = r.code; return reject(e); }
          resolve(r.data);
        });
      } catch (e) { reject(e); }
    });
  }

  // ---- takım adı eşleştirme ----
  const STOP = new Set(['fc', 'fk', 'sk', 'cf', 'ac', 'sc', 'cd', 'bk', 'kk', 'bc', 'vc', 'afc', 'cfc', 'if', 'ik', 'sv', 'tsv', 'vfb', 'vfl', 'spor', 'kulubu', 'club', 'de', 'the', 'as', 'us', 'ss', 'sd', 'ud', 'rc', 'rcd', 'cs', 'fsv', 'bsc', 'jk', 'nk', 'hnk', 'gnk', 'ofk', 'pfc', 'basket', 'basketball', 'volley', 'volleyball', 'vb', 'vk', 'bv', 'ks', 'mks', 'sks', 'bc.', 'a.s.', 'calcio']);
  function toks(name) {
    let s = (name || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
    const women = /\b(w|k|women|kadin|kadınlar|wom)\b|\(w\)|\(k\)/.test(s);
    const youth = (s.match(/\bu\s?(\d{2})\b/) || [])[1] || null;
    s = s.replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9]+/g, ' ');
    const t = s.split(' ').filter(x => x && !STOP.has(x) && !/^u\d{2}$/.test(x) && !(x.length === 1 && /[wk]/.test(x)));
    return { t, women, youth };
  }
  function sim(a, b) {
    const A = toks(a), B = toks(b);
    if (A.women !== B.women || A.youth !== B.youth) return 0;
    if (!A.t.length || !B.t.length) return 0;
    const sa = new Set(A.t), sb = new Set(B.t);
    let inter = 0; for (const x of sa) if (sb.has(x)) inter++;
    let best = inter / Math.min(sa.size, sb.size);
    const ja = A.t.join(''), jb = B.t.join('');
    if (ja.length >= 4 && jb.length >= 4 && (ja.includes(jb) || jb.includes(ja))) best = Math.max(best, 0.9);
    // önek: "galatasaray" ~ "galatasar", "fenerbahce" ~ "fenerbah."
    for (const x of A.t) for (const y of B.t) if (x.length >= 5 && y.length >= 5 && (x.startsWith(y.slice(0, 5)) || y.startsWith(x.slice(0, 5)))) best = Math.max(best, 0.7);
    return best;
  }
  function scoreOf(sport, ev) { return [ev.homeScore && ev.homeScore.current, ev.awayScore && ev.awayScore.current]; }
  function findEvent(sport, events, home, away, sh, sa) {
    let best = null, bestS = 0;
    for (const ev of events) {
      const h = Math.max(sim(home, ev.homeTeam && ev.homeTeam.name), sim(home, ev.homeTeam && ev.homeTeam.shortName));
      const a = Math.max(sim(away, ev.awayTeam && ev.awayTeam.name), sim(away, ev.awayTeam && ev.awayTeam.shortName));
      if (h < 0.5 || a < 0.5) continue;
      const [x, y] = scoreOf(sport, ev);
      let s = h + a;
      if (x === sh && y === sa) s += 0.6; // aynı skor: güçlü işaret
      else if (sport === 'futbol' || sport === 'voleybol') s -= 0.8; // futbol/voleybolda skor farklıysa büyük ihtimalle başka maç
      if (s > bestS) { bestS = s; best = ev; }
    }
    return bestS >= 1.2 ? best : null;
  }

  // ---- önbellek ----
  const lists = {};      // sport -> {ts, events, err}
  const odds = {};       // fsid -> {ts, ev, parsed, err}
  let lastErr = null, blockedUntil = 0;
  const inflight = {};
  function once(k, fn) { if (!inflight[k]) inflight[k] = fn().finally(() => { delete inflight[k]; }); return inflight[k]; }
  async function liveEvents(sport, maxAge) {
    const c = lists[sport];
    if (c && Date.now() - c.ts < (maxAge || 60000)) return c.events;
    return once('L' + sport, () => liveEvents0(sport, maxAge));
  }
  async function liveEvents0(sport, maxAge) {
    const c = lists[sport];
    if (c && Date.now() - c.ts < (maxAge || 60000)) return c.events;
    if (Date.now() < blockedUntil) return (c && c.events) || [];
    try {
      const j = await sofa(`/api/v1/sport/${SLUG[sport]}/events/live`);
      lists[sport] = { ts: Date.now(), events: ((j && j.events) || []).filter(e => e.status && e.status.type === 'inprogress') };
      lastErr = null;
    } catch (e) {
      lastErr = e.sofaCode === 403 || e.sofaCode === 429 ? `SofaScore oran isteklerini geçici olarak durdurdu (${e.sofaCode})` : 'SofaScore\'a ulaşılamadı: ' + e.message;
      if (e.sofaCode === 403 || e.sofaCode === 429) blockedUntil = Date.now() + 10 * 60000;
      lists[sport] = { ts: Date.now(), events: (c && c.events) || [] };
    }
    return lists[sport].events;
  }
  async function oddsFor(fsid, sport, home, away, sh, sa, maxAge) {
    const c = odds[fsid];
    if (c && Date.now() - c.ts < (maxAge || 45000)) return c;
    return once('O' + fsid, () => oddsFor0(fsid, sport, home, away, sh, sa));
  }
  async function oddsFor0(fsid, sport, home, away, sh, sa) {
    const out = { ts: Date.now(), ev: null, parsed: null, err: null };
    try {
      const evs = await liveEvents(sport, 90000);
      const ev = findEvent(sport, evs, home, away, sh, sa);
      if (!ev) { out.err = evs.length ? 'SofaScore\'da bu maç bulunamadı' : (lastErr || 'SofaScore canlı listesi boş'); }
      else {
        out.ev = { id: ev.id, home: ev.homeTeam.name, away: ev.awayTeam.name };
        if (Date.now() < blockedUntil) out.err = lastErr;
        else {
          const j = await sofa(`/api/v1/event/${ev.id}/odds/1/all`);
          const sc = scoreOf(sport, ev);
          out.parsed = window.CTA_SOFA_ODDS.parseOdds(sport, j, Date.now(), [sc[0] || 0, sc[1] || 0]);
          if (!Object.keys(out.parsed.odds).length) out.err = 'SofaScore\'da bu maç için canlı oran yok';
        }
      }
    } catch (e) {
      out.err = e.sofaCode ? `SofaScore oranı alınamadı (${e.sofaCode})` : 'SofaScore oranı alınamadı';
      if (e.sofaCode === 403 || e.sofaCode === 429) { blockedUntil = Date.now() + 10 * 60000; lastErr = out.err; }
    }
    // Nesine (iddaa) canlı oranları: Türk sitelerindeki oran; varsa SofaScore/bet365 oranının önüne geçer
    try {
      if (window.CTA_NES) {
        const n = await window.CTA_NES.oddsFor(sport, home, away);
        if (n && n.odds && Object.keys(n.odds).length) {
          if (!out.parsed) out.parsed = { odds: {}, flagged: [] };
          out.parsed.odds = { ...out.parsed.odds, ...n.odds };
          out.nesine = n.ev; out.err = null;
        } else if (n && n.err) out.nesErr = n.err;
      }
    } catch (e) { out.nesErr = 'Nesine oranı alınamadı'; }
    odds[fsid] = out;
    return out;
  }
  const cached = fsid => odds[fsid] || null;
  window.CTA_FSODDS = { oddsFor, cached, liveEvents, findEvent, sim, toks };
})();
