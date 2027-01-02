// Flashscore veri beslemesi okuyucusu (sayfanın kendi kullandığı besleme; ekran yapısı değişse de çalışır)
(function () {
  'use strict';
  if (!/flashscore/.test(location.hostname)) return;

  const SPORT_ID = { futbol: 1, basketbol: 3, voleybol: 12 };
  const SPORT_OF = { 1: 'futbol', 3: 'basketbol', 12: 'voleybol' };
  let cfg = null;
  function config() {
    if (cfg) return cfg;
    const html = document.documentElement.innerHTML;
    const sign = (html.match(/feed_sign[^A-Za-z0-9]{1,8}([A-Za-z0-9]{6,12})/) || [])[1] || 'SW9D1eZo';
    const proj = (html.match(/(\d{1,3})\.flashscore\.ninja/) || [])[1] || '10';
    const lang = (html.match(/f_1_0_\d+_([a-z]{2})_1/) || [])[1] || (/\.com\.tr$/.test(location.hostname) ? 'tr' : 'en');
    cfg = { sign, base: `https://${proj}.flashscore.ninja/${proj}/x/feed/`, lang };
    return cfg;
  }
  async function get(name) {
    const c = config();
    const r = await fetch(c.base + name, { headers: { 'x-fsign': c.sign } });
    if (r.status === 403 || r.status === 429) { const e = new Error('engel'); e.code = r.status; throw e; }
    if (!r.ok) return null;
    return r.text();
  }
  // "~" kayıt, "¬" alan, "÷" anahtar/değer
  function parse(text) {
    const out = [];
    for (const rec of (text || '').split('~')) {
      if (!rec) continue;
      const o = {}, order = [];
      for (const kv of rec.split('¬')) { const i = kv.indexOf('÷'); if (i > 0) { const k = kv.slice(0, i); if (!(k in o)) { o[k] = kv.slice(i + 1); order.push(k); } } }
      if (order.length) out.push(o);
    }
    return out;
  }
  const n = v => { const x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; };
  const titleCase = s => (s || '').length <= 3 ? s : (s || '').toLocaleLowerCase('tr').replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toLocaleUpperCase('tr'));
  const sportName = { futbol: 'Futbol', basketbol: 'Basketbol', voleybol: 'Voleybol' };
  function crumbFromZA(sport, za) {
    const i = (za || '').indexOf(':');
    const country = i > 0 ? titleCase(za.slice(0, i).trim()) : '';
    const league = i > 0 ? za.slice(i + 1).trim() : (za || '');
    return [sportName[sport], country, league].filter(Boolean).join(' > ');
  }

  // ---- istatistik kodları (Flashscore SD numaraları; dil değişse de aynı) ----
  const SD = { 432: 'xg', 12: 'poss', 34: 'shots', 13: 'sot', 461: 'boxShots', 463: 'outShots', 459: 'bigChances', 471: 'touchesBox', 16: 'corners', 21: 'fouls', 23: 'yellow', 22: 'red' };
  function statsFrom(text) {
    const stats = {}, h2 = {};
    let section = 0, tgt = stats;
    for (const r of parse(text)) {
      if ('SE' in r) { // 1: "Karşılaşma" (tüm maç), sonra 1. yarı, 2. yarı
        section++; const se = String(r.SE || '').toLocaleLowerCase('tr');
        if (section === 1) tgt = stats; else if (/2\.|2nd|second|ikinci/.test(se)) tgt = h2; else tgt = null;
        continue;
      }
      if (!tgt || !('SG' in r)) continue;
      const lab = (r.SG || '').toLocaleLowerCase('tr');
      let k = SD[r.SD];
      if (!k && /kırmızı kart|red card/.test(lab)) k = 'red';
      if (!k || tgt[k]) continue;
      const h = n(r.SH), a = n(r.SI);
      if (h != null && a != null) tgt[k] = [h, a];
    }
    if (Object.keys(h2).length) Object.defineProperty(stats, 'h2', { value: h2, enumerable: false, writable: true }); // 2. yarı (momentum yedeği)
    return stats;
  }
  function cardsFrom(text) { // olaylardan kart sayısı (teknik direktör hariç)
    const ev = { yellow: 0, redH: 0, redA: 0 };
    let any = false;
    for (const r of parse(text)) {
      if (!('IK' in r)) continue;
      const k = (r.IK || '').toLocaleLowerCase('tr'), home = r.IA === '1';
      if (/kırmızı|red card|ikinci sarı|yellow-red|second yellow/.test(k)) { any = true; if (home) ev.redH++; else ev.redA++; }
      else if (/sarı kart|yellow card/.test(k)) { any = true; ev.yellow++; }
    }
    return any ? ev : { yellow: 0, redH: 0, redA: 0 };
  }
  function partsFrom(text) { // df_sur: BA/BB, BC/BD, ... periyot skorları
    const parts = [];
    const keys = [['BA', 'BB'], ['BC', 'BD'], ['BE', 'BF'], ['BG', 'BH'], ['BI', 'BJ'], ['BK', 'BL']];
    const all = {}; for (const r of parse(text)) Object.assign(all, r);
    for (const [h, a] of keys) { if (all[h] == null && all[a] == null) break; parts.push([n(all[h]) || 0, n(all[a]) || 0]); }
    return parts;
  }

  // ---- maç verisini, ekrandan okuyan eski okuyucularla aynı biçime çevir ----
  const FB_STAGE = { 12: '1H', 13: '2H', 38: 'HT', 6: 'ET', 7: 'ET', 41: 'ET', 42: 'ET', 8: 'ET' };
  const BK_Q = { 22: 1, 23: 2, 24: 3, 25: 4 };
  function minuteFootball(stage, periodStart, nowS) {
    const m = periodStart ? Math.max(0, (nowS - periodStart) / 60) : null;
    if (stage === '1H') return m == null ? 1 : Math.min(45 + 8, Math.max(0.5, m));
    if (stage === '2H') return m == null ? 46 : Math.min(90 + 12, 45 + Math.max(0, m));
    if (stage === 'HT') return 45;
    return 90;
  }
  // st: {status:1/2/3, stage, periodStart, sh, sa}
  function build(sport, st, extra, meta) {
    const nowS = Date.now() / 1000;
    const finished = st.status === 3;
    const notStarted = st.status === 1;
    const base = { home: meta.home || 'Ev sahibi', away: meta.away || 'Deplasman', crumb: meta.crumb || sportName[sport] };
    if (sport === 'futbol') {
      const period = finished ? 'FT' : notStarted ? 'NS' : (FB_STAGE[st.stage] || (st.stage === 3 ? 'FT' : '2H'));
      const minute = minuteFootball(period, st.periodStart, nowS);
      const stats = extra.stats || {};
      const evCards = extra.cards || null;
      if (!stats.red && meta.redH != null) stats.red = [meta.redH, meta.redA];
      const lbl = period === 'HT' ? 'Devre arası' : period === 'FT' ? 'Maç sonu' : period === 'NS' ? 'Başlamadı' : `${Math.floor(minute)}'`;
      return { ...base, period, minute, sh: st.sh, sa: st.sa, stats, evCards, statusLabel: lbl, onStats: true, fromFeed: true };
    }
    if (sport === 'basketbol') {
      const parts = extra.parts || [];
      const ht = st.stage === 38;
      let quarter = BK_Q[st.stage] || null;
      const ot = !quarter && !ht && !finished && !notStarted && parts.length > 4;
      if (ot) quarter = parts.length;
      // çeyrek içi dakika: listede varsa onu, yoksa çeyrekte atılan sayıya göre tahmin
      let minuteInQ = null, clockKnown = false;
      if (quarter && meta.bx != null && meta.bx >= 0 && meta.stage === st.stage && meta.sh === st.sh && meta.sa === st.sa) { minuteInQ = meta.bx; clockKnown = true; } // liste güncelse onun dakikası
      else if (quarter && parts[quarter - 1]) {
        const Q = /\bNBA\b/.test(meta.crumb || '') ? 12 : 10;
        const done = parts.slice(0, quarter - 1), qPts = parts[quarter - 1][0] + parts[quarter - 1][1];
        const avgQ = done.length ? done.reduce((s, p) => s + p[0] + p[1], 0) / done.length : 4 * Q;
        minuteInQ = Math.max(0.5, Math.min(Q - 0.5, Q * qPts / Math.max(2 * Q, avgQ))); clockKnown = false;
      }
      const lbl = ht ? 'Devre arası' : finished ? 'Maç sonu' : notStarted ? 'Başlamadı' : quarter ? `${quarter}. çeyrek${minuteInQ != null ? ' ~' + Math.round(minuteInQ) + "'" : ''}` : '';
      return { ...base, sh: st.sh, sa: st.sa, notStarted, quarter, minuteInQ, clockKnown, ht, ot, finished, statusLabel: lbl, fromFeed: true };
    }
    if (sport === 'voleybol') {
      const parts = extra.parts || [];
      const setsH = st.sh, setsA = st.sa, done = setsH + setsA;
      const sets = parts.slice(0, done);
      let cur = null;
      if (!finished && parts[done]) cur = parts[done];
      if (!finished && !cur) cur = [0, 0];
      return { ...base, setsH, setsA, sets, cur, finished: finished || setsH === 3 || setsA === 3, notStarted, statusLabel: finished ? 'Maç sonu' : `Set ${done + 1}`, fromFeed: true };
    }
    return null;
  }
  function statusFromDC(text) {
    const r = parse(text)[0]; if (!r) return null;
    return { status: +r.DA || 0, stage: +r.DB || 0, periodStart: +r.DD || null, start: +r.DC || null, sh: +r.DE || 0, sa: +r.DF || 0 };
  }

  // ---- maç sayfası ----
  function idFromUrl() {
    const mid = new URLSearchParams(location.search).get('mid'); if (mid) return mid;
    const m = location.pathname.match(/\/(?:mac|match)\/([A-Za-z0-9]{8})(?:\/|$)/); return m ? m[1] : null;
  }
  function sportFromPage() {
    const p = location.pathname;
    if (/\/(mac|match)\/(futbol|football|soccer)\//.test(p)) return 'futbol';
    if (/\/(mac|match)\/(basketbol|basketball)\//.test(p)) return 'basketbol';
    if (/\/(mac|match)\/(voleybol|volleyball)\//.test(p)) return 'voleybol';
    return null;
  }
  // mobil sayfada adres/ekran farklı olabilir: sporu ve takım adlarını beslemeden bul
  const sportCache = {};
  async function sportById(id) {
    if (sportCache[id] !== undefined) return sportCache[id];
    sportCache[id] = null;
    for (const sid of [1, 3, 12]) { const t = await get(`dc_${sid}_${id}`).catch(() => null); const r = t && parse(t)[0]; if (r && r.DA) { sportCache[id] = SPORT_OF[sid]; break; } }
    return sportCache[id];
  }
  const listCache = {};
  async function metaById(sport, id) {
    const c = listCache[sport];
    if (!c || Date.now() - c.ts > 120000) listCache[sport] = { ts: Date.now(), list: await liveList(sport).catch(() => []) };
    return listCache[sport].list.find(e => e.id === id) || null;
  }
  const pageCache = { id: null, ts: 0, data: null, err: null, busy: false };
  async function refreshPage(id, sport, meta, intervalMs) {
    if (pageCache.busy) return;
    if (pageCache.id === id && Date.now() - pageCache.ts < intervalMs) return;
    pageCache.busy = true;
    try {
      const sid = SPORT_ID[sport];
      if (!meta.home || meta.home === 'Ev sahibi') { const e = await metaById(sport, id); if (e) meta = { ...meta, home: e.home, away: e.away, crumb: meta.crumb || e.crumb }; }
      const dc = await get(`dc_${sid}_${id}`);
      const st = statusFromDC(dc);
      if (!st) throw new Error('maç durumu boş');
      const extra = {};
      if (sport === 'futbol') {
        const [s, inc] = await Promise.all([get(`df_st_${sid}_${id}`), get(`df_sui_${sid}_${id}`)]);
        extra.stats = statsFrom(s); extra.cards = cardsFrom(inc);
      } else extra.parts = partsFrom(await get(`df_sur_${sid}_${id}`));
      pageCache.data = build(sport, st, extra, meta);
      pageCache.err = null;
    } catch (e) { pageCache.err = e.code ? `Flashscore beslemesi geçici olarak engelledi (${e.code})` : (e.message || String(e)); }
    pageCache.id = id; pageCache.ts = Date.now(); pageCache.busy = false;
  }
  // canlı maç listesi (tarama için)
  async function liveList(sport) {
    const t = await get(`f_${SPORT_ID[sport]}_0_3_${config().lang}_1`);
    const out = []; let za = '';
    for (const r of parse(t)) {
      if (r.ZA) za = r.ZA;
      if (!r.AA || r.AB !== '2') continue;
      out.push({ id: r.AA, sport, home: r.AE || r.CX, away: r.AF, za, crumb: crumbFromZA(sport, za), stage: +r.AC || 0, periodStart: +r.AO || null, sh: +r.AG || 0, sa: +r.AH || 0, bx: r.BX !== '' && r.BX != null ? +r.BX : null, redH: r.AJ != null ? +r.AJ : 0, redA: r.AK != null ? +r.AK : 0 });
    }
    return out;
  }
  async function eventData(ev) { // tarama: listedeki kayıt + gerekli beslemeler
    const sid = SPORT_ID[ev.sport], extra = {};
    let st = { status: 2, stage: ev.stage, periodStart: ev.periodStart, sh: ev.sh, sa: ev.sa };
    if (ev.sport === 'futbol') { extra.stats = statsFrom(await get(`df_st_${sid}_${ev.id}`)); }
    else {
      const dc = statusFromDC(await get(`dc_${sid}_${ev.id}`)); if (dc) st = dc; // liste birkaç dakika gecikebiliyor
      extra.parts = partsFrom(await get(`df_sur_${sid}_${ev.id}`));
    }
    return build(ev.sport, st, extra, { home: ev.home, away: ev.away, crumb: ev.crumb, bx: ev.bx, stage: ev.stage, sh: ev.sh, sa: ev.sa, redH: ev.redH, redA: ev.redA });
  }
  async function finishedData(sport, id) { // sonuçlandırma için
    const sid = SPORT_ID[sport];
    const st = statusFromDC(await get(`dc_${sid}_${id}`)); if (!st || st.status !== 3) return null;
    const extra = {};
    if (sport === 'futbol') { const [s, inc] = await Promise.all([get(`df_st_${sid}_${id}`), get(`df_sui_${sid}_${id}`)]); extra.stats = statsFrom(s); extra.cards = cardsFrom(inc); }
    else extra.parts = partsFrom(await get(`df_sur_${sid}_${id}`));
    return build(sport, st, extra, {});
  }
  window.CTA_FS = { sportById, sportCache, metaById, config, get, parse, statsFrom, cardsFrom, partsFrom, build, statusFromDC, idFromUrl, sportFromPage, refreshPage, pageCache, liveList, eventData, finishedData, crumbFromZA, SPORT_ID, SPORT_OF };
})();
