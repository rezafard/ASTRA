import * as A from './astro.js';
import * as I from './interpret.js';

const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'no-store' } });
class HttpErr extends Error { constructor(m, s = 400) { super(m); this.status = s; } }

function parseBirth(b) {
  if (!b || !/^\d{4}-\d{2}-\d{2}$/.test(b.date || '')) throw new HttpErr('تاریخ تولد نامعتبر است (YYYY-MM-DD) / invalid birth date');
  const time = /^\d{2}:\d{2}$/.test(b.time || '') ? b.time : '12:00', lat = Number(b.lat ?? 35.6892), lon = Number(b.lon ?? 51.389), tz = b.tz || 'Asia/Tehran';
  if (!(lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180)) throw new HttpErr('مختصات نامعتبر / invalid coordinates');
  let utcMs; try { utcMs = A.localToUtc(b.date, time, tz); } catch { throw new HttpErr('منطقهٔ زمانی نامعتبر / invalid time zone: ' + tz); }
  if (!Number.isFinite(utcMs)) throw new HttpErr('invalid date/time');
  return { name: b.name || '', date: b.date, time, tz, lat, lon, utcMs, place: b.place || '' };
}
const chartOf = (b, o = {}) => A.buildChart({ utcMs: b.utcMs, lat: b.lat, lon: b.lon, tz: b.tz, place: b.place, houseSystem: ['placidus', 'whole', 'equal', 'porphyry'].includes(o.houseSystem) ? o.houseSystem : 'placidus', zodiac: o.zodiac === 'sidereal' ? 'sidereal' : 'tropical' });
const PERIOD = { daily: 1, weekly: 7, monthly: 30, yearly: 365 };
const startMs = b => (b?.start ? Date.parse(b.start) : Date.now());

/* ---------- D1 ---------- */
async function db(env) {
  if (!env.DB) throw new HttpErr('پایگاه داده D1 متصل نیست (wrangler.toml را ببینید) / D1 not bound', 501);
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS predictions (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, text TEXT DEFAULT '', category TEXT DEFAULT 'general', target_date TEXT NOT NULL, confidence INTEGER DEFAULT 50, basis TEXT DEFAULT '{}', outcome TEXT DEFAULT 'pending', outcome_note TEXT DEFAULT '', created TEXT DEFAULT (datetime('now')), resolved TEXT)").run();
  const c = await env.DB.prepare('SELECT COUNT(*) n FROM predictions').first();
  if (!c.n) await env.DB.batch([
    env.DB.prepare("INSERT INTO predictions (title,category,target_date,confidence,basis,outcome,outcome_note) VALUES ('نمونه: رجعت عطارد با اختلال در ارتباطات و حمل‌ونقل','world','2026-03-01',55,'{\"sample\":true}','partial','نمونهٔ آزمایشی')"),
    env.DB.prepare("INSERT INTO predictions (title,category,target_date,confidence,basis) VALUES ('نمونه: افزایش نوسان بازارها در تربیع مریخ–زحل','economy','2027-01-15',40,'{\"sample\":true}')")]);
  return env.DB;
}
const predRow = r => ({ ...r, basis: (() => { try { return JSON.parse(r.basis); } catch { return {}; } })() });

/* ---------- چت ---------- */
const PERIOD_KW = { daily: /امروز|فردا|روزانه|today|tomorrow|daily/i, weekly: /هفته|هفتگی|week/i, monthly: /ماه آینده|این ماه|ماهانه|month/i, yearly: /سال|سالانه|آینده|کی |چه زمان|when|year|future/i };
async function chat(env, m) {
  const l = I.L(m.lang), fa = l === 'fa', q = String(m.message || '').trim().slice(0, 1500);
  if (!q) throw new HttpErr('پیام خالی است / empty message');
  if (/چه کسی.*(ساخت|نوشت|برنامه)|سازنده|who (made|built|created|programmed)/i.test(q)) return { answer: I.aboutText(l), engine: 'builtin' };
  const topic = Object.entries(I.TOPIC_KEYWORDS).find(([, rx]) => rx.test(q))?.[0] || null;
  const period = Object.entries(PERIOD_KW).find(([, rx]) => rx.test(q))?.[0] || (topic ? 'yearly' : 'monthly');
  const sky = A.sky(), ctx = { now_utc: sky.utc, current_sky: Object.fromEntries(Object.entries(sky.points).map(([k, v]) => [k, `${v.sign} ${v.pretty}${v.retro ? ' R' : ''}`])), moon_phase: sky.moonPhase.name, language: m.lang };
  let local = '';
  if (m.birth) {
    const b = parseBirth(m.birth), ch = chartOf(b, m.options || {}), ev = A.scanEvents(ch, Date.now(), PERIOD[period] || 365);
    ctx.natal = { ascendant: ch.angles.Asc.sign, midheaven: ch.angles.MC.sign, sect: ch.sect, planets: Object.fromEntries(Object.entries(ch.points).map(([k, v]) => [k, `${v.sign} ${v.pretty} house${v.house}${v.retro ? ' R' : ''} dignity:${v.dignity.flags.join('/')}`])), top_aspects: ch.aspects.filter(a => a.kind === 'major').slice(0, 12).map(a => I.aspectLine(a, 'en')), patterns: ch.patterns.map(p => p.type + ':' + p.planets.join('/')) };
    if (topic) { const tr = I.topicReading(ch, topic, ev, l); ctx.topic_reading = tr;
      local = [`**${tr.title}** — ${tr.tendency.label}`, ...tr.houses.map(h => h.text), ...tr.significators.slice(0, 4).map(s => s.text), ...tr.lots.map(x => x.text), ...tr.aspects,
        tr.opportunities.length ? (fa ? '\n🟢 پنجره‌های مساعد:' : '\n🟢 Favourable windows:') : '', ...tr.opportunities.map(e => `• ${e.date.slice(0, 10)}: ${e.text}`),
        tr.cautions.length ? (fa ? '\n🔴 دوره‌های احتیاط:' : '\n🔴 Periods for caution:') : '', ...tr.cautions.map(e => `• ${e.date.slice(0, 10)}: ${e.text}`)].filter(Boolean).join('\n'); }
    else { const f = I.forecastReading(ch, ev, period, l); ctx.forecast = f; local = [`**${f.title}** — ${f.summary}`, ...f.events.map(e => `• ${e.date.slice(0, 16)}: ${e.text}`)].join('\n'); }
  } else local = (fa ? 'برای پاسخ شخصی، ابتدا اطلاعات تولد را ثبت کنید (تب «چارت تولد»). فعلاً وضعیت آسمان:\n' : 'For a personal answer, save your birth data first (Birth Chart tab). Current sky:\n') + Object.entries(sky.points).filter(([k]) => !['SouthNode', 'Lilith'].includes(k)).map(([k, v]) => `• ${I.nm(k, l)}: ${I.sg(v.sign, l)} ${v.pretty}${v.retro ? ' ℞' : ''}`).join('\n');
  if (env.AI) {
    try {
      const sys = `You are ASTRA, an astrology assistant built by Reza Rassam. All astronomical data in CONTEXT was computed by an ephemeris engine: NEVER invent, change or recompute planetary positions, houses or dates. Reason like a professional astrologer: use house rulers, dignities, aspects and the dated transits given. Be specific, logical and concise (no generic filler); explain WHY (planet + sign + house + aspect). Present everything as symbolic, probabilistic interpretation, never certain fact; no certain predictions about death, illness, or investments. If birth data is missing, say what you need. Reply in the user's language (${m.lang || 'fa'}).`;
      const msgs = [{ role: 'system', content: sys }, ...(m.history || []).slice(-6).map(h => ({ role: h.role === 'assistant' ? 'assistant' : 'user', content: String(h.content).slice(0, 1200) })),
        { role: 'user', content: `CONTEXT:\n${JSON.stringify(ctx).slice(0, 14000)}\n\nQUESTION: ${q}` }];
      const r = await env.AI.run(env.AI_MODEL || '@cf/meta/llama-3.1-8b-instruct', { messages: msgs, max_tokens: 1100 });
      if (r?.response) return { answer: r.response + '\n\n' + I.DISCLAIMER[l], engine: 'workers-ai', computed: local };
    } catch (_) { /* fallback */ }
  }
  return { answer: local + '\n\n' + I.DISCLAIMER[l], engine: 'builtin' };
}

/* ---------- مسیرها ---------- */
async function route(req, env) {
  const url = new URL(req.url), p = url.pathname, g = req.method === 'GET';
  const body = g || req.method === 'DELETE' ? {} : await req.json().catch(() => { throw new HttpErr('JSON نامعتبر / invalid JSON'); });
  const lang = body.lang || url.searchParams.get('lang') || 'fa';
  if (p === '/api/health') return { ok: true, engine: 'astronomy-engine', credit: 'Reza Rassam' };
  if (p === '/api/sky') return A.sky(url.searchParams.get('date') ? Date.parse(url.searchParams.get('date')) : Date.now());
  if (p === '/api/orrery') { const ms = url.searchParams.get('date') ? Date.parse(url.searchParams.get('date')) : Date.now(); return { utc: new Date(ms).toISOString(), bodies: A.helio(A.jdOf(ms)) }; }
  if (p === '/api/geocode') {
    const q = url.searchParams.get('q'); if (!q) throw new HttpErr('q required');
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=${lang === 'fa' ? 'fa' : 'en'}`).then(x => x.json()).catch(() => ({}));
    return (r.results || []).map(x => ({ name: x.name, country: x.country, admin: x.admin1, lat: x.latitude, lon: x.longitude, tz: x.timezone }));
  }
  if (p === '/api/chart') {
    const b = parseBirth(body.birth), ch = chartOf(b, body);
    return { chart: ch, reading: { overview: I.chartReading(ch, lang), planets: I.planetReadings(ch, lang), houses: Array.from({ length: 12 }, (_, i) => I.houseReading(ch, i + 1, lang)),
      aspects: ch.aspects.filter(a => a.kind === 'major' || a.orb < 1.5).map(a => ({ ...a, text: I.aspectLine(a, lang) })), dignities: I.dignityTable(ch),
      profection: I.profectionText(A.profection(ch, Math.floor((Date.now() - b.utcMs) / 31556952000)), lang) }, disclaimer: I.DISCLAIMER[I.L(lang)] };
  }
  if (p === '/api/forecast') {
    const per = PERIOD[body.period] ? body.period : 'monthly', b = parseBirth(body.birth), ch = chartOf(b, body);
    const ev = A.scanEvents(ch, startMs(body), PERIOD[per]);
    return I.forecastReading(ch, ev, per, lang);
  }
  if (p === '/api/topic') {
    if (!I.TOPICS[body.topic]) throw new HttpErr('topic must be: ' + Object.keys(I.TOPICS).join(','));
    const b = parseBirth(body.birth), ch = chartOf(b, body);
    return I.topicReading(ch, body.topic, A.scanEvents(ch, startMs(body), 365), lang);
  }
  if (p === '/api/progressions') {
    const b = parseBirth(body.birth), ch = chartOf(b, body), tgt = body.date ? Date.parse(body.date) : Date.now(), pr = A.progressed(ch, b.utcMs, tgt, b);
    const lines = pr.aspects.map(a => I.aspectLine({ a: a.prog, b: a.natal, aspect: a.aspect, orb: a.orb }, lang).replace(/^/, (lang === 'fa' ? 'پیشروی ' : 'Progressed ')));
    return { age: pr.age, progressedUtc: pr.progressedUtc, chart: pr.chart, solarArc: pr.solarArc, aspects: lines,
      moon: lang === 'fa' ? `ماه پیشرفته در ${I.sg(pr.chart.points.Moon.sign, 'fa')} است: فضای احساسی این دورهٔ چندسالهٔ شما.` : `Progressed Moon in ${pr.chart.points.Moon.sign}: the emotional tone of this multi-year phase.`,
      profection: I.profectionText(pr.profection, lang), disclaimer: I.DISCLAIMER[I.L(lang)] };
  }
  if (p === '/api/solar-return') {
    const b = parseBirth(body.birth), ch = chartOf(b, body), y = +body.year || new Date().getUTCFullYear(), sr = A.solarReturn(ch, b, y, body.location);
    return { exactUtc: sr.exactUtc, chart: sr.chart, reading: I.chartReading(sr.chart, lang).slice(0, 3), disclaimer: I.DISCLAIMER[I.L(lang)] };
  }
  if (p === '/api/synastry') {
    const a = parseBirth(body.a), b = parseBirth(body.b), ca = chartOf(a, body), cb = chartOf(b, body), syn = A.synastry(ca, cb);
    return { ...I.synastryReading(syn, a.name || 'A', b.name || 'B', lang), overlays: syn.overlays, composite: syn.composite, raw: syn.aspects };
  }
  if (p === '/api/event') {
    const e = { date: body.date, time: body.time || '12:00', tz: body.tz || 'UTC', lat: body.lat ?? 0, lon: body.lon ?? 0 }, b = parseBirth(e), ch = chartOf(b, body), now = A.sky();
    const cross = A.chartAspects({ ...Object.fromEntries(A.BODIES.map(x => [x, ch.points[x]])), ...Object.fromEntries(A.BODIES.map(x => ['T_' + x, now.points[x]])) }, { minor: false, scale: 0.6 }).filter(a => a.a.startsWith('T_') !== a.b.startsWith('T_')).slice(0, 10);
    const ec = A.eclipsesBetween(b.utcMs - 20 * 86400000, b.utcMs + 20 * 86400000);
    return { chart: ch, mundane: I.mundaneReading(ch, body.title || '', lang), eclipseNearby: ec, currentSkyAspectsToEvent: cross.map(a => ({ ...a, text: `${I.nm(a.a.replace('T_', ''), lang)} (${lang === 'fa' ? 'اکنون' : 'now'}) ${I.an(a.aspect, lang)} ${I.nm(a.b.replace('T_', ''), lang)}` })) };
  }
  if (p.startsWith('/api/cycles/')) {
    const y = +p.split('/').pop(); if (!(y >= 1900 && y <= 2100)) throw new HttpErr('year 1900..2100');
    return { year: y, events: A.yearCycles(y).map(e => ({ ...I.eventReading(e, null, lang), planet: e.planet, a: e.a, b: e.b, aspect: e.aspect, phase: e.phase, kind: e.kind, direction: e.direction })) };
  }
  if (p === '/api/chat') return chat(env, body);
  if (p === '/api/predictions' && g) { const d = await db(env); return (await d.prepare('SELECT * FROM predictions ORDER BY id DESC LIMIT 200').all()).results.map(predRow); }
  if (p === '/api/predictions' && req.method === 'POST') {
    if (!body.title || !/^\d{4}-\d{2}-\d{2}$/.test(body.target_date || '')) throw new HttpErr('title and target_date (YYYY-MM-DD) required');
    const d = await db(env), s = A.sky(), basis = JSON.stringify({ sky_at_logging: Object.fromEntries(Object.entries(s.points).map(([k, v]) => [k, `${v.sign} ${v.pretty}`])), moon_phase: s.moonPhase.name });
    const r = await d.prepare('INSERT INTO predictions (title,text,category,target_date,confidence,basis) VALUES (?,?,?,?,?,?)').bind(String(body.title).slice(0, 250), String(body.text || '').slice(0, 4000), String(body.category || 'general').slice(0, 40), body.target_date, Math.min(99, Math.max(1, +body.confidence || 50)), basis).run();
    return predRow(await d.prepare('SELECT * FROM predictions WHERE id=?').bind(r.meta.last_row_id).first());
  }
  const pm = /^\/api\/predictions\/(\d+)$/.exec(p);
  if (pm && req.method === 'PATCH') { if (!['hit', 'partial', 'miss'].includes(body.outcome)) throw new HttpErr('outcome: hit|partial|miss'); const d = await db(env);
    await d.prepare("UPDATE predictions SET outcome=?, outcome_note=?, resolved=datetime('now') WHERE id=?").bind(body.outcome, String(body.note || ''), +pm[1]).run(); return predRow(await d.prepare('SELECT * FROM predictions WHERE id=?').bind(+pm[1]).first()); }
  if (pm && req.method === 'DELETE') { const d = await db(env); await d.prepare('DELETE FROM predictions WHERE id=?').bind(+pm[1]).run(); return { ok: true }; }
  if (p === '/api/predictions-stats') {
    const d = await db(env), rows = (await d.prepare('SELECT * FROM predictions').all()).results, res = rows.filter(r => r.outcome !== 'pending'), sc = r => ({ hit: 1, partial: .5, miss: 0 }[r.outcome]), by = {};
    for (const r of res) { const x = (by[r.category] ||= { n: 0, s: 0 }); x.n++; x.s += sc(r); }
    return { total: rows.length, resolved: res.length, pending: rows.length - res.length, accuracy_pct: res.length ? +(res.reduce((a, r) => a + sc(r), 0) / res.length * 100).toFixed(1) : null,
      avg_stated_confidence: res.length ? +(res.reduce((a, r) => a + r.confidence, 0) / res.length).toFixed(1) : null, by_category: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, { n: v.n, accuracy_pct: +(v.s / v.n * 100).toFixed(1) }])),
      note: lang === 'fa' ? 'دقت حدود ۵۰٪ برای پیش‌بینی‌های دوحالته معادل شانس است؛ آمار با نتایج واقعی تو به‌روز می‌شود.' : 'About 50% on binary predictions equals chance; stats update with real outcomes.' };
  }
  throw new HttpErr('not found', 404);
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,PATCH,DELETE', 'access-control-allow-headers': 'content-type' } });
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS ? env.ASSETS.fetch(req) : new Response('ASTRA', { status: 200 });
    try { return J(await route(req, env)); } catch (e) { return J({ detail: e.message || String(e) }, e.status || 500); }
  },
};
