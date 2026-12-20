// موتور محاسبات نجومی ASTRA — همه مقادیر محاسبه‌شده‌اند (نه تخمین AI). منبع: astronomy-engine (VSOP87 / JPL)
import * as Astro from 'astronomy-engine';

export const D2R = Math.PI / 180, R2D = 180 / Math.PI;
export const norm = x => ((x % 360) + 360) % 360;
export const ang180 = x => ((x % 360) + 540) % 360 - 180;
export const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
export const BODIES = ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'];
export const POINTS = [...BODIES, 'Node', 'SouthNode', 'Lilith'];
const EPS2000 = 23.4392911 * D2R;

export const jdOf = ms => ms / 86400000 + 2440587.5;
export const msOf = jd => (jd - 2440587.5) * 86400000;
const T = jd => (jd - 2451545) / 36525;
export const signOf = lon => SIGNS[Math.floor(norm(lon) / 30)];
export const fmtDeg = lon => { const d = norm(lon) % 30, m = Math.floor((d % 1) * 60); return `${Math.floor(d)}°${String(m).padStart(2,'0')}'`; };

/* ---------- زمان و منطقهٔ زمانی ---------- */
function tzOffsetMs(ms, tz) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map(x => [x.type, +x.value]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
}
export function localToUtc(date, time, tz) {
  const [y, m, d] = date.split('-').map(Number), [hh, mm] = (time || '12:00').split(':').map(Number);
  const m1 = /^([+-])(\d{2}):?(\d{2})$/.exec(tz || '');
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  if (m1) return guess - (m1[1] === '-' ? -1 : 1) * (+m1[2] * 60 + +m1[3]) * 60000;
  let off = tzOffsetMs(guess, tz); let utc = guess - off;
  off = tzOffsetMs(utc, tz); utc = guess - off;           // بازبینی برای ساعت تابستانی
  return utc;
}

/* ---------- مختصات ---------- */
function eclFromEqj(v) {
  const c = Math.cos(EPS2000), s = Math.sin(EPS2000);
  const x = v.x, y = v.y * c + v.z * s, z = -v.y * s + v.z * c;
  return { lon: norm(Math.atan2(y, x) * R2D), lat: Math.atan2(z, Math.hypot(x, y)) * R2D, dist: Math.hypot(x, y, z) };
}
const precession = t => (5028.796195 * t + 1.1054348 * t * t) / 3600;
function nutation(t) {
  const om = (125.04452 - 1934.136261 * t) * D2R, L = (280.4665 + 36000.7698 * t) * D2R, Lm = (218.3165 + 481267.8813 * t) * D2R;
  return { dpsi: (-17.2 * Math.sin(om) - 1.32 * Math.sin(2 * L) - 0.23 * Math.sin(2 * Lm) + 0.21 * Math.sin(2 * om)) / 3600,
           deps: (9.2 * Math.cos(om) + 0.57 * Math.cos(2 * L) + 0.1 * Math.cos(2 * Lm) - 0.09 * Math.cos(2 * om)) / 3600 };
}
export const obliquity = jd => { const t = T(jd); return 23.4392911 - 0.0130042 * t - 1.64e-7 * t * t + nutation(t).deps; };

export function ayanamsa(jd) { return 23.85306 + (jd - 2451545) / 365.25 * 0.013969; } // لاهیری

function lunarPoints(jd) {
  const t = T(jd);
  const Om = norm(125.0445479 - 1934.1362891 * t + 0.0020754 * t * t);
  const D = norm(297.8501921 + 445267.1114034 * t) * D2R, M = norm(357.5291092 + 35999.0502909 * t) * D2R,
        Mp = norm(134.9633964 + 477198.8675055 * t) * D2R, F = norm(93.272095 + 483202.0175233 * t) * D2R;
  const node = norm(Om - 1.4979 * Math.sin(2 * (D - F)) - 0.15 * Math.sin(M) - 0.1226 * Math.sin(2 * D) + 0.1176 * Math.sin(2 * F) - 0.0801 * Math.sin(2 * (Mp - F)));
  return { Node: node, Lilith: norm(83.3532465 + 4069.0137287 * t - 0.01032 * t * t + 180) };
}

/** موقعیت ظاهری زمین‌مرکزی در دایرةالبروج تاریخ (tropical) */
export function rawPos(name, jd) {
  if (name === 'Node' || name === 'Lilith') return { lon: lunarPoints(jd)[name], lat: 0, dist: 0 };
  if (name === 'SouthNode') return { lon: norm(lunarPoints(jd).Node + 180), lat: 0, dist: 0 };
  const v = Astro.GeoVector(name, new Date(msOf(jd)), true);
  const e = eclFromEqj(v), t = T(jd);
  return { lon: norm(e.lon + precession(t) + nutation(t).dpsi), lat: e.lat, dist: e.dist };
}
export function speedOf(name, jd) {
  const h = name === 'Moon' ? 0.02 : 0.25;
  return ang180(rawPos(name, jd + h).lon - rawPos(name, jd - h).lon) / (2 * h);
}
export const lonAt = (name, jd) => rawPos(name, jd).lon;

export function helio(jd) {
  const out = {}; const d = new Date(msOf(jd)), d2 = new Date(msOf(jd + 1));
  for (const b of ['Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']) {
    const a = eclFromEqj(Astro.HelioVector(b, d)), c = eclFromEqj(Astro.HelioVector(b, d2));
    out[b] = { lon: +a.lon.toFixed(4), speed: +ang180(c.lon - a.lon).toFixed(5), r: +a.dist.toFixed(4) };
  }
  out.Moon = { lon: +lonAt('Moon', jd).toFixed(4), speed: +speedOf('Moon', jd).toFixed(4), r: 0.00257 };
  return out;
}

/* ---------- خانه‌ها ---------- */
export function calcHouses(ramc, eps, lat, system = 'placidus') {
  const e = eps * D2R, f = lat * D2R, th = ramc * D2R;
  const mc = norm(Math.atan2(Math.sin(th), Math.cos(th) * Math.cos(e)) * R2D);
  let asc = norm(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(e) + Math.tan(f) * Math.sin(e))) * R2D);
  if (norm(asc - mc) > 180) asc = norm(asc + 180);
  const lonFromRA = ra => norm(Math.atan2(Math.sin(ra * D2R), Math.cos(ra * D2R) * Math.cos(e)) * R2D);
  let used = system, cusps = new Array(12);
  const porphyry = () => {
    const q1 = norm(asc - mc), q2 = norm(mc + 180 - asc);       // MC→ASC (عکس جهت) و ASC→IC
    const c = [];
    c[0] = asc; c[9] = mc; c[3] = norm(mc + 180); c[6] = norm(asc + 180);
    const a = norm(asc - mc) ; // فاصلهٔ MC تا ASC در جهت زودیاک
    c[10] = norm(mc + a / 3); c[11] = norm(mc + 2 * a / 3);
    const b = norm(c[3] - asc);
    c[1] = norm(asc + b / 3); c[2] = norm(asc + 2 * b / 3);
    c[4] = norm(c[10] + 180); c[5] = norm(c[11] + 180); c[7] = norm(c[1] + 180); c[8] = norm(c[2] + 180);
    return c;
  };
  if (system === 'whole') { const s = Math.floor(asc / 30) * 30; cusps = cusps.fill(0).map((_, i) => norm(s + 30 * i)); }
  else if (system === 'equal') { cusps = cusps.fill(0).map((_, i) => norm(asc + 30 * i)); }
  else if (system === 'porphyry') cusps = porphyry();
  else {
    const plac = h => {
      let ra = { 11: ramc + 30, 12: ramc + 60, 2: ramc + 120, 3: ramc + 150 }[h];
      for (let i = 0; i < 40; i++) {
        const lam = lonFromRA(ra), dec = Math.asin(Math.sin(e) * Math.sin(lam * D2R));
        const x = -Math.tan(f) * Math.tan(dec); if (Math.abs(x) >= 1) return null;
        const sa = Math.acos(x) * R2D, nsa = 180 - sa;
        const nra = h === 11 ? ramc + sa / 3 : h === 12 ? ramc + 2 * sa / 3 : h === 2 ? ramc + 180 - 2 * nsa / 3 : ramc + 180 - nsa / 3;
        const done = Math.abs(ang180(nra - ra)) < 1e-8; ra = nra; if (done) break;
      }
      return lonFromRA(ra);
    };
    const c11 = plac(11), c12 = plac(12), c2 = plac(2), c3 = plac(3);
    if ([c11, c12, c2, c3].some(v => v === null)) { used = 'porphyry'; cusps = porphyry(); }
    else cusps = [asc, c2, c3, norm(mc + 180), norm(c11 + 180), norm(c12 + 180), norm(asc + 180), norm(c2 + 180), norm(c3 + 180), mc, c11, c12];
  }
  return { system: used, asc, mc, cusps };
}
export function houseOf(lon, cusps) {
  for (let i = 0; i < 12; i++) { const a = cusps[i], b = cusps[(i + 1) % 12]; const w = norm(b - a) || 30; if (norm(lon - a) < w) return i + 1; }
  return 1;
}

/* ---------- شأن ذاتی (Essential Dignities) ---------- */
export const DOM = { Aries:'Mars',Taurus:'Venus',Gemini:'Mercury',Cancer:'Moon',Leo:'Sun',Virgo:'Mercury',Libra:'Venus',Scorpio:'Mars',Sagittarius:'Jupiter',Capricorn:'Saturn',Aquarius:'Saturn',Pisces:'Jupiter' };
export const MODERN_RULER = { Scorpio: 'Pluto', Aquarius: 'Uranus', Pisces: 'Neptune' };
const EXALT = { Sun: 'Aries', Moon: 'Taurus', Mercury: 'Virgo', Venus: 'Pisces', Mars: 'Capricorn', Jupiter: 'Cancer', Saturn: 'Libra' };
const TRIP = { Fire: ['Sun','Jupiter','Saturn'], Earth: ['Venus','Moon','Mars'], Air: ['Saturn','Mercury','Jupiter'], Water: ['Venus','Mars','Moon'] };
export const ELEMENT = i => ['Fire','Earth','Air','Water'][i % 4];
export const MODE = i => ['Cardinal','Fixed','Mutable'][i % 3];
const TERMS = { Aries:[['Jupiter',6],['Venus',12],['Mercury',20],['Mars',25],['Saturn',30]], Taurus:[['Venus',8],['Mercury',14],['Jupiter',22],['Saturn',27],['Mars',30]],
 Gemini:[['Mercury',6],['Jupiter',12],['Venus',17],['Mars',24],['Saturn',30]], Cancer:[['Mars',7],['Venus',13],['Mercury',19],['Jupiter',26],['Saturn',30]],
 Leo:[['Jupiter',6],['Venus',11],['Saturn',18],['Mercury',24],['Mars',30]], Virgo:[['Mercury',7],['Venus',17],['Jupiter',21],['Mars',28],['Saturn',30]],
 Libra:[['Saturn',6],['Mercury',14],['Jupiter',21],['Venus',28],['Mars',30]], Scorpio:[['Mars',7],['Venus',11],['Mercury',19],['Jupiter',24],['Saturn',30]],
 Sagittarius:[['Jupiter',12],['Venus',17],['Mercury',21],['Saturn',26],['Mars',30]], Capricorn:[['Mercury',7],['Jupiter',14],['Venus',22],['Saturn',26],['Mars',30]],
 Aquarius:[['Mercury',7],['Venus',13],['Jupiter',20],['Mars',25],['Saturn',30]], Pisces:[['Venus',12],['Jupiter',16],['Mercury',19],['Mars',28],['Saturn',30]] };
const CHALDEAN = ['Mars','Sun','Venus','Mercury','Moon','Saturn','Jupiter'];
export function dignity(name, lon, isDay) {
  if (!['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn'].includes(name)) return { score: 0, flags: [] };
  const si = Math.floor(norm(lon) / 30), sign = SIGNS[si], deg = norm(lon) % 30, flags = []; let score = 0;
  if (DOM[sign] === name) { flags.push('domicile'); score += 5; }
  if (EXALT[name] === sign) { flags.push('exaltation'); score += 4; }
  const trip = TRIP[ELEMENT(si)]; if (trip[isDay ? 0 : 1] === name || trip[2] === name) { flags.push('triplicity'); score += trip[isDay ? 0 : 1] === name ? 3 : 1.5; }
  if (TERMS[sign].find(t => deg < t[1])[0] === name) { flags.push('term'); score += 2; }
  if (CHALDEAN[(si * 3 + Math.floor(deg / 10)) % 7] === name) { flags.push('face'); score += 1; }
  const opp = SIGNS[(si + 6) % 12];
  if (DOM[opp] === name) { flags.push('detriment'); score -= 5; }
  if (EXALT[name] && SIGNS[(SIGNS.indexOf(EXALT[name]) + 6) % 12] === sign) { flags.push('fall'); score -= 4; }
  if (!flags.some(f => ['domicile','exaltation','triplicity','term','face'].includes(f))) { flags.push('peregrine'); score -= 5; }
  return { score, flags, ruler: DOM[sign] };
}

/* ---------- زوایا ---------- */
export const ASPECTS = { conjunction: [0, 8, 'major'], opposition: [180, 8, 'major'], trine: [120, 7, 'major'], square: [90, 7, 'major'], sextile: [60, 5, 'major'],
  quincunx: [150, 3, 'minor'], semisextile: [30, 2, 'minor'], semisquare: [45, 2, 'minor'], sesquiquadrate: [135, 2, 'minor'], quintile: [72, 1.5, 'minor'] };
export function aspectBetween(a, b, opts = {}) {
  const { minor = true, scale = 1, maxOrb } = opts;
  const diff = ang180(b.lon - a.lon), ad = Math.abs(diff);
  const lum = ['Sun','Moon'].includes(a.id) || ['Sun','Moon'].includes(b.id) ? 1.2 : 1;
  const soft = ['Node','SouthNode','Lilith','Asc','MC','Dsc','IC'].some(x => a.id === x || b.id === x) ? 0.6 : 1;
  let best = null;
  for (const [name, [ang, orb, kind]] of Object.entries(ASPECTS)) {
    if (kind === 'minor' && (!minor || soft < 1)) continue;
    const o = Math.abs(ad - ang), lim = (maxOrb ?? orb * lum * soft) * scale;
    if (o <= lim && (!best || o < best.orb)) {
      const target = diff >= 0 ? ang : -ang, s = diff - target, rate = (b.speed || 0) - (a.speed || 0);
      best = { a: a.id, b: b.id, aspect: name, orb: +o.toFixed(2), applying: s * rate < 0, kind };
    }
  }
  return best;
}
export function chartAspects(pts, opts) {
  const out = [], ids = Object.keys(pts);
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    if (ids[j] === 'SouthNode' || ids[i] === 'SouthNode') continue;
    const r = aspectBetween({ id: ids[i], ...pts[ids[i]] }, { id: ids[j], ...pts[ids[j]] }, opts); if (r) out.push(r);
  }
  return out.sort((x, y) => x.orb - y.orb);
}

export function aspectPatterns(pts, asp) {
  const maj = asp.filter(a => a.kind === 'major' && a.orb <= 7 && !['Node','Lilith','SouthNode'].includes(a.a) && !['Node','Lilith','SouthNode'].includes(a.b));
  const has = (x, y, t) => maj.some(a => a.aspect === t && ((a.a === x && a.b === y) || (a.a === y && a.b === x)));
  const ids = BODIES.filter(b => pts[b]); const out = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) for (let k = j + 1; k < ids.length; k++) {
    const [a, b, c] = [ids[i], ids[j], ids[k]];
    if (has(a,b,'trine') && has(b,c,'trine') && has(a,c,'trine')) out.push({ type: 'GrandTrine', planets: [a,b,c] });
    for (const [p, q, r] of [[a,b,c],[b,a,c],[c,a,b]]) {
      if (has(q,r,'opposition') && has(p,q,'square') && has(p,r,'square')) out.push({ type: 'TSquare', planets: [q,r,p], apex: p });
      if (has(q,r,'sextile') && has(p,q,'quincunx') && has(p,r,'quincunx')) out.push({ type: 'Yod', planets: [q,r,p], apex: p });
    }
  }
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) for (let k = j + 1; k < ids.length; k++) for (let l = k + 1; l < ids.length; l++) {
    const q = [ids[i], ids[j], ids[k], ids[l]];
    const opp = []; for (let x = 0; x < 4; x++) for (let y = x + 1; y < 4; y++) if (has(q[x], q[y], 'opposition')) opp.push([x, y]);
    if (opp.length >= 2 && opp.some((p1, a) => opp.slice(a + 1).some(p2 => !p1.some(z => p2.includes(z)) && [0,1,2,3].every(x => [0,1,2,3].every(y => x === y || has(q[x], q[y], 'opposition') || has(q[x], q[y], 'square')))))) out.push({ type: 'GrandCross', planets: q });
  }
  const bySign = {}; for (const b of ids) (bySign[pts[b].sign] ||= []).push(b);
  for (const [s, l] of Object.entries(bySign)) if (l.length >= 3) out.push({ type: 'Stellium', planets: l, sign: s });
  const byH = {}; for (const b of ids) (byH[pts[b].house] ||= []).push(b);
  for (const [h, l] of Object.entries(byH)) if (l.length >= 3) out.push({ type: 'StelliumHouse', planets: l, house: +h });
  return out;
}

/* ---------- ستارگان ثابت ---------- */
const STARS = [['Algol', 56.17], ['Pleiades', 60.0], ['Aldebaran', 69.78], ['Sirius', 104.08], ['Regulus', 149.83], ['Spica', 203.84], ['Arcturus', 204.25], ['Antares', 249.76], ['Vega', 285.32], ['Fomalhaut', 333.87]];
export function starConjunctions(pts, jd, extra = {}) {
  const prec = (jd - 2451545) / 365.25 * 0.013969, out = [];
  for (const [n, l] of STARS) { const sl = norm(l + prec);
    for (const [id, p] of Object.entries({ ...pts, ...extra })) { const o = Math.abs(ang180(p.lon - sl)); if (o <= 1.5 && !['SouthNode'].includes(id)) out.push({ star: n, point: id, orb: +o.toFixed(2) }); } }
  return out;
}

/* ---------- ویدیک ---------- */
export const NAKSHATRAS = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const DASHA = [['Ketu',7],['Venus',20],['Sun',6],['Moon',10],['Mars',7],['Rahu',18],['Jupiter',16],['Saturn',19],['Mercury',17]];
export const nakshatra = lon => { const u = 360 / 27, i = Math.floor(norm(lon) / u), pada = Math.floor((norm(lon) % u) / (u / 4)) + 1; return { index: i, name: NAKSHATRAS[i], pada, lord: DASHA[i % 9][0] }; };
export function vimshottari(moonSid, birthMs, nowMs) {
  const u = 360 / 27, i = Math.floor(norm(moonSid) / u), frac = (norm(moonSid) % u) / u, Y = 365.2425 * 86400000;
  const list = []; let t = birthMs - frac * DASHA[i % 9][1] * Y;
  for (let k = 0; k < 9; k++) { const [lord, yrs] = DASHA[(i + k) % 9]; list.push({ lord, start: new Date(t).toISOString().slice(0, 10), end: new Date(t + yrs * Y).toISOString().slice(0, 10), startMs: t, endMs: t + yrs * Y, years: yrs }); t += yrs * Y; }
  const cur = list.find(d => nowMs >= d.startMs && nowMs < d.endMs);
  let antar = null;
  if (cur) { const li = DASHA.findIndex(d => d[0] === cur.lord); let at = cur.startMs;
    for (let k = 0; k < 9; k++) { const [l2, y2] = DASHA[(li + k) % 9]; const len = cur.years * y2 / 120 * Y; if (nowMs >= at && nowMs < at + len) { antar = { lord: l2, start: new Date(at).toISOString().slice(0, 10), end: new Date(at + len).toISOString().slice(0, 10) }; break; } at += len; } }
  return { dashas: list.map(({ startMs, endMs, ...r }) => r), current: cur ? { lord: cur.lord, start: cur.start, end: cur.end } : null, antardasha: antar };
}
export const navamsa = lon => SIGNS[Math.floor(norm(lon) / (30 / 9)) % 12];

/* ---------- ساخت چارت کامل ---------- */
export function moonPhaseInfo(sun, moon) {
  const el = norm(moon - sun), names = ['New','WaxingCrescent','FirstQuarter','WaxingGibbous','Full','WaningGibbous','LastQuarter','WaningCrescent'];
  return { elongation: +el.toFixed(2), name: names[Math.floor(((el + 22.5) % 360) / 45)], illumination: +((1 - Math.cos(el * D2R)) / 2 * 100).toFixed(1) };
}
export function buildChart({ utcMs, lat = 0, lon = 0, tz = 'UTC', houseSystem = 'placidus', zodiac = 'tropical', place = '' }) {
  const jd = jdOf(utcMs), eps = obliquity(jd);
  const gast = Astro.SiderealTime(new Date(utcMs)); const ramc = norm(gast * 15 + lon);
  const H = calcHouses(ramc, eps, lat, houseSystem);
  const ay = zodiac === 'sidereal' ? ayanamsa(jd) : 0;
  const S = x => norm(x - ay);
  const cusps = H.cusps.map(S), asc = S(H.asc), mc = S(H.mc);
  const sunAbove = (() => { const sl = S(rawPos('Sun', jd).lon); const h = houseOf(sl, cusps); return h >= 7; })();
  const pts = {};
  for (const id of POINTS) {
    const r = rawPos(id, jd), spd = id === 'SouthNode' ? speedOf('Node', jd) : speedOf(id, jd), l = S(r.lon);
    const dec = Math.asin(Math.sin(r.lat * D2R) * Math.cos(eps * D2R) + Math.cos(r.lat * D2R) * Math.sin(eps * D2R) * Math.sin(r.lon * D2R)) * R2D;
    const dg = dignity(id, l, sunAbove);
    pts[id] = { lon: +l.toFixed(5), lat: +r.lat.toFixed(4), speed: +spd.toFixed(5), retro: spd < 0 && !['Sun','Moon'].includes(id), sign: signOf(l), deg: +(l % 30).toFixed(4), pretty: fmtDeg(l), house: houseOf(l, cusps), dec: +dec.toFixed(3), dignity: dg };
    if (['Node','SouthNode','Lilith'].includes(id)) pts[id].retro = id === 'Lilith' ? false : true;
  }
  const sunP = pts.Sun, moonP = pts.Moon;
  for (const b of BODIES) if (b !== 'Sun') { const d = Math.abs(ang180(pts[b].lon - sunP.lon)); pts[b].combust = d <= 8.5 ? (d <= 0.28 ? 'cazimi' : 'combust') : null; }
  const lots = { Fortune: sunAbove ? norm(asc + moonP.lon - sunP.lon) : norm(asc + sunP.lon - moonP.lon), Spirit: sunAbove ? norm(asc + sunP.lon - moonP.lon) : norm(asc + moonP.lon - sunP.lon) };
  for (const k of Object.keys(lots)) lots[k] = { lon: +lots[k].toFixed(4), sign: signOf(lots[k]), pretty: fmtDeg(lots[k]), house: houseOf(lots[k], cusps) };
  const aspects = chartAspects(pts, { minor: true });
  const wts = { Sun: 3, Moon: 3, Mercury: 1, Venus: 1, Mars: 1, Jupiter: 1, Saturn: 1, Uranus: .5, Neptune: .5, Pluto: .5 };
  const el = { Fire: 0, Earth: 0, Air: 0, Water: 0 }, md = { Cardinal: 0, Fixed: 0, Mutable: 0 };
  const add = (lon, w) => { const i = Math.floor(norm(lon) / 30); el[ELEMENT(i)] += w; md[MODE(i)] += w; };
  for (const b of BODIES) add(pts[b].lon, wts[b]); add(asc, 3);
  const hem = { north: 0, south: 0, east: 0, west: 0 };
  for (const b of BODIES) { const h = pts[b].house; (h >= 7 ? hem.north++ : hem.south++); ((h >= 10 || h <= 3) ? hem.east++ : hem.west++); }
  // نیمکره: خانه‌های ۷–۱۲ بالای افق (جنوب نجومی=بالای افق)
  const chart = {
    meta: { utc: new Date(utcMs).toISOString(), jd: +jd.toFixed(5), tz, lat, lon, place, zodiac, ayanamsa: +ay.toFixed(4), houseSystem: H.system, obliquity: +eps.toFixed(4),
            engine: 'astronomy-engine (VSOP87/JPL), apparent positions', accuracy: '≈1 arcminute (planets), nodes/Lilith: mean/true-node approximation' },
    sect: sunAbove ? 'day' : 'night',
    angles: { Asc: { lon: +asc.toFixed(4), sign: signOf(asc), pretty: fmtDeg(asc) }, MC: { lon: +mc.toFixed(4), sign: signOf(mc), pretty: fmtDeg(mc) },
              Dsc: { lon: +norm(asc + 180).toFixed(4), sign: signOf(asc + 180), pretty: fmtDeg(asc + 180) }, IC: { lon: +norm(mc + 180).toFixed(4), sign: signOf(mc + 180), pretty: fmtDeg(mc + 180) } },
    cusps: cusps.map((c, i) => ({ n: i + 1, lon: +c.toFixed(4), sign: signOf(c), pretty: fmtDeg(c) })),
    points: pts, lots, aspects, balance: { elements: el, modalities: md, hemispheres: hem },
    moonPhase: moonPhaseInfo(sunP.lon, moonP.lon),
  };
  chart.patterns = aspectPatterns(pts, aspects);
  chart.stars = starConjunctions(pts, jd, { Asc: { lon: asc }, MC: { lon: mc } });
  const pr = [];
  const keys = BODIES; for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) { const d1 = pts[keys[i]].dec, d2 = pts[keys[j]].dec;
    if (Math.abs(d1 - d2) <= 1) pr.push({ a: keys[i], b: keys[j], type: 'parallel', orb: +Math.abs(d1 - d2).toFixed(2) }); else if (Math.abs(d1 + d2) <= 1) pr.push({ a: keys[i], b: keys[j], type: 'contraparallel', orb: +Math.abs(d1 + d2).toFixed(2) }); }
  chart.declinations = pr;
  if (zodiac === 'sidereal') {
    for (const id of POINTS) pts[id].nakshatra = nakshatra(pts[id].lon), pts[id].navamsa = navamsa(pts[id].lon);
    chart.vedic = { lagna: { sign: signOf(asc), nakshatra: nakshatra(asc), navamsa: navamsa(asc) }, ...vimshottari(pts.Moon.lon, utcMs, Date.now()) };
  }
  return chart;
}

/* ---------- آسمان لحظه‌ای ---------- */
export function sky(ms = Date.now()) {
  const jd = jdOf(ms), pts = {};
  for (const id of POINTS) { const l = lonAt(id, jd), s = speedOf(id === 'SouthNode' ? 'Node' : id, jd); pts[id] = { lon: +l.toFixed(4), speed: +s.toFixed(4), retro: s < 0 && !['Sun','Moon'].includes(id), sign: signOf(l), deg: +(l % 30).toFixed(3), pretty: fmtDeg(l) }; }
  return { utc: new Date(ms).toISOString(), jd: +jd.toFixed(5), points: pts, moonPhase: moonPhaseInfo(pts.Sun.lon, pts.Moon.lon), aspects: chartAspects(Object.fromEntries(BODIES.map(b => [b, pts[b]])), { minor: false, scale: 0.6 }) };
}

/* ---------- رویدادها (ترانزیت، ورود، ایستگاه، ماه‌گرفتگی، فازها) ---------- */
const STEP = { Moon: 0.25, Sun: 1, Mercury: 1, Venus: 1, Mars: 1, Jupiter: 2, Saturn: 2, Uranus: 3, Neptune: 3, Pluto: 3 };
function series(name, jd0, days) {
  const st = Math.min(STEP[name], Math.max(days / 4, 0.05)) * (days <= 3 && name !== 'Moon' ? 0.25 : 1), out = [];
  for (let t = 0; t <= days + st; t += st) out.push({ t: jd0 + t, lon: lonAt(name, jd0 + t) });
  return out;
}
export function scanEvents(natal, startMs, days, opts = {}) {
  const jd0 = jdOf(startMs), ay = natal ? natal.meta.ayanamsa : 0, ev = [];
  const movers = BODIES.filter(b => b !== 'Moon' || days <= 62);
  const targets = natal ? { ...Object.fromEntries(BODIES.concat(['Node']).map(b => [b, natal.points[b].lon])), Asc: natal.angles.Asc.lon, MC: natal.angles.MC.lon } : {};
  const ser = {}; for (const m of movers) ser[m] = series(m, jd0, days);
  const A = [['conjunction', 0], ['sextile', 60], ['sextile', -60], ['square', 90], ['square', -90], ['trine', 120], ['trine', -120], ['opposition', 180]];
  for (const m of movers) {
    const s = ser[m];
    if (natal) for (const [tn, tl] of Object.entries(targets)) for (const [an, ang] of A) {
      if (m === 'Moon' && ['Node'].includes(tn)) continue;
      if (an === 'opposition' && false) continue;
      for (let i = 0; i < s.length - 1; i++) {
        const f1 = ang180(s[i].lon - ay - tl - ang), f2 = ang180(s[i + 1].lon - ay - tl - ang);
        if (f1 * f2 <= 0 && Math.abs(f1 - f2) < 60) {
          const k = f1 === f2 ? 0 : f1 / (f1 - f2), t = s[i].t + k * (s[i + 1].t - s[i].t);
          if (t >= jd0 && t <= jd0 + days) ev.push({ type: 'aspect', t, ms: msOf(t), planet: m, target: tn, aspect: an, retro: speedOf(m, t) < 0 });
        }
      }
    }
    for (let i = 0; i < s.length - 1; i++) {
      const a = Math.floor(norm(s[i].lon) / 30), b = Math.floor(norm(s[i + 1].lon) / 30);
      if (a !== b && s[i + 1].t <= jd0 + days) { const bound = b * 30 + (ang180(s[i].lon - b * 30) > 0 ? 0 : 0); const k = ang180(bound - s[i].lon) / ang180(s[i + 1].lon - s[i].lon); const t = s[i].t + k * (s[i + 1].t - s[i].t); ev.push({ type: 'ingress', t, ms: msOf(t), planet: m, sign: SIGNS[b], retro: speedOf(m, t + 0.01) < 0 }); }
      if (!['Sun','Moon'].includes(m) && i > 0) { const v1 = ang180(s[i].lon - s[i - 1].lon), v2 = ang180(s[i + 1].lon - s[i].lon);
        if (v1 * v2 < 0) ev.push({ type: 'station', t: s[i].t, ms: msOf(s[i].t), planet: m, direction: v2 < 0 ? 'retrograde' : 'direct', sign: signOf(s[i].lon - ay), pretty: fmtDeg(s[i].lon - ay) }); }
    }
  }
  // لونیشن‌ها
  if (ser.Moon && ser.Sun || days > 2) {
    const mo = ser.Moon || series('Moon', jd0, days), su = ser.Sun || series('Sun', jd0, days);
    const sunAt = t => lonAt('Sun', t);
    for (let i = 0; i < mo.length - 1; i++) for (const [ph, a] of [['New', 0], ['FirstQuarter', 90], ['Full', 180], ['LastQuarter', 270]]) {
      const f = j => ang180(mo[j].lon - sunAt(mo[j].t) - a);
      const f1 = f(i), f2 = f(i + 1);
      if (f1 * f2 <= 0 && Math.abs(f1 - f2) < 60) { const k = f1 / (f1 - f2), t = mo[i].t + k * (mo[i + 1].t - mo[i].t); ev.push({ type: 'lunation', t, ms: msOf(t), phase: ph, sign: signOf(lonAt('Moon', t) - ay), pretty: fmtDeg(lonAt('Moon', t) - ay) }); }
    }
  }
  if (days >= 7 || opts.eclipses) for (const e of eclipsesBetween(startMs, startMs + days * 86400000)) ev.push({ type: 'eclipse', t: jdOf(e.ms), ...e });
  return ev.sort((a, b) => a.t - b.t);
}

export function eclipsesBetween(ms0, ms1) {
  const out = [];
  try {
    let e = Astro.SearchLunarEclipse(new Date(ms0 - 86400000)); let n = 0;
    while (e.peak.date.getTime() <= ms1 && n++ < 8) { if (e.peak.date.getTime() >= ms0) out.push({ kind: 'lunar', ms: e.peak.date.getTime(), subtype: e.kind }); e = Astro.NextLunarEclipse(e.peak); }
    let s = Astro.SearchGlobalSolarEclipse(new Date(ms0 - 86400000)); n = 0;
    while (s.peak.date.getTime() <= ms1 && n++ < 8) { if (s.peak.date.getTime() >= ms0) out.push({ kind: 'solar', ms: s.peak.date.getTime(), subtype: s.kind }); s = Astro.NextGlobalSolarEclipse(s.peak); }
  } catch (_) {}
  return out.map(o => { const jd = jdOf(o.ms), l = lonAt('Sun', jd); return { ...o, sign: signOf(l), pretty: fmtDeg(l), moonNode: +Math.abs(ang180(lonAt('Moon', jd) - lonAt('Node', jd))).toFixed(1) }; }).sort((a, b) => a.ms - b.ms);
}

/** چرخه‌های سال: رجعت، ورود سیارات کند، زوایای بین سیارات کند، لونیشن، گرفت */
export function yearCycles(year) {
  const start = Date.UTC(year, 0, 1), days = 366;
  const ev = scanEvents(null, start, days, { eclipses: true }).filter(e => e.type !== 'aspect');
  const jd0 = jdOf(start), slow = ['Jupiter','Saturn','Uranus','Neptune','Pluto'], pair = [];
  const ser = Object.fromEntries(slow.map(s => { const o = []; for (let t = 0; t <= days; t += 2) o.push({ t: jd0 + t, lon: lonAt(s, jd0 + t) }); return [s, o]; }));
  for (let a = 0; a < slow.length; a++) for (let b = a + 1; b < slow.length; b++) for (const [an, ang] of [['conjunction', 0], ['sextile', 60], ['square', 90], ['trine', 120], ['opposition', 180]]) {
    const A = ser[slow[a]], B = ser[slow[b]];
    for (let i = 0; i < A.length - 1; i++) { const sg = k => [ang, -ang].map(x => ang180(B[k].lon - A[k].lon - x));
      for (let q = 0; q < (ang === 0 || ang === 180 ? 1 : 2); q++) { const f1 = sg(i)[q], f2 = sg(i + 1)[q];
        if (f1 * f2 <= 0 && Math.abs(f1 - f2) < 40) { const k = f1 / (f1 - f2), t = A[i].t + k * (A[i + 1].t - A[i].t); pair.push({ type: 'slowAspect', t, ms: msOf(t), a: slow[a], b: slow[b], aspect: an }); } } } }
  return [...ev.filter(e => e.ms < Date.UTC(year + 1, 0, 1)), ...pair].sort((a, b) => a.t - b.t);
}

/* ---------- پیشروی ثانویه، بازگشت خورشیدی ---------- */
export function progressed(natal, birthMs, targetMs, birth) {
  const yrs = (targetMs - birthMs) / (365.2422 * 86400000), pMs = birthMs + yrs * 86400000;
  const ch = buildChart({ utcMs: pMs, lat: birth.lat, lon: birth.lon, tz: birth.tz, houseSystem: natal.meta.houseSystem, zodiac: natal.meta.zodiac });
  const arc = ang180(ch.points.Sun.lon - natal.points.Sun.lon);
  const solarArc = { Asc: norm(natal.angles.Asc.lon + arc), MC: norm(natal.angles.MC.lon + arc), arc: +arc.toFixed(3) };
  const asp = []; for (const [id, p] of Object.entries(ch.points)) { if (['SouthNode'].includes(id)) continue;
    for (const [nid, n] of Object.entries({ ...Object.fromEntries(BODIES.map(b => [b, natal.points[b]])), Asc: { lon: natal.angles.Asc.lon }, MC: { lon: natal.angles.MC.lon } })) {
      const r = aspectBetween({ id, lon: p.lon, speed: 0 }, { id: nid, lon: n.lon, speed: 0 }, { minor: false, maxOrb: 1 }); if (r && ['Sun','Moon','Mercury','Venus','Mars','Asc','MC'].includes(id)) asp.push({ prog: id, natal: nid, aspect: r.aspect, orb: r.orb }); } }
  return { age: +yrs.toFixed(2), progressedUtc: new Date(pMs).toISOString(), chart: ch, solarArc, aspects: asp.sort((a, b) => a.orb - b.orb).slice(0, 14),
           moonSignChange: ch.points.Moon.sign, profection: profection(natal, Math.floor(yrs)) };
}
export function profection(natal, age) {
  const house = (age % 12) + 1, sign = natal.cusps[house - 1].sign, ruler = DOM[sign];
  return { age, house, sign, lordOfYear: ruler, lordPlacement: { sign: natal.points[ruler].sign, house: natal.points[ruler].house } };
}
export function solarReturn(natal, birth, year, loc) {
  const target = natal.points.Sun.lon + natal.meta.ayanamsa; // tropical
  let jd = jdOf(Date.UTC(year, +birth.date.slice(5, 7) - 1, +birth.date.slice(8, 10), 12));
  for (let i = 0; i < 12; i++) jd += ang180(target - lonAt('Sun', jd)) / 0.9856;
  const ms = Math.round(msOf(jd));
  const ch = buildChart({ utcMs: ms, lat: loc?.lat ?? birth.lat, lon: loc?.lon ?? birth.lon, tz: birth.tz, houseSystem: natal.meta.houseSystem, zodiac: natal.meta.zodiac });
  return { exactUtc: new Date(ms).toISOString(), chart: ch };
}

/* ---------- سیناستری ---------- */
export function synastry(A, B) {
  const mk = c => ({ ...Object.fromEntries(BODIES.concat(['Node']).map(b => [b, { lon: c.points[b].lon, speed: 0 }])), Asc: { lon: c.angles.Asc.lon, speed: 0 }, MC: { lon: c.angles.MC.lon, speed: 0 } });
  const a = mk(A), b = mk(B), asp = [];
  for (const [i, p] of Object.entries(a)) for (const [j, q] of Object.entries(b)) { const r = aspectBetween({ id: i, ...p }, { id: j, ...q }, { minor: false, maxOrb: Math.min(ASPECTS.conjunction[1], 7) * (['Sun','Moon'].includes(i) || ['Sun','Moon'].includes(j) ? 1 : 0.8) }); if (r) asp.push({ a: i, b: j, aspect: r.aspect, orb: r.orb }); }
  const overlays = { aInB: BODIES.map(p => ({ planet: p, house: houseOf(A.points[p].lon, B.cusps.map(c => c.lon)) })), bInA: BODIES.map(p => ({ planet: p, house: houseOf(B.points[p].lon, A.cusps.map(c => c.lon)) })) };
  const comp = {}; for (const p of BODIES) { const d = ang180(B.points[p].lon - A.points[p].lon); const l = norm(A.points[p].lon + d / 2); comp[p] = { lon: +l.toFixed(3), sign: signOf(l), pretty: fmtDeg(l) }; }
  const soft = x => ['trine', 'sextile'].includes(x), conj = x => x === 'conjunction';
  const cat = { emotional: [['Moon', 'Moon'], ['Sun', 'Moon'], ['Moon', 'Venus'], ['Moon', 'Saturn'], ['Moon', 'Asc']], romance: [['Venus', 'Mars'], ['Venus', 'Venus'], ['Mars', 'Mars'], ['Sun', 'Venus'], ['Venus', 'Asc'], ['Mars', 'Asc']],
                communication: [['Mercury', 'Mercury'], ['Mercury', 'Moon'], ['Mercury', 'Sun'], ['Mercury', 'Venus']], stability: [['Sun', 'Saturn'], ['Venus', 'Saturn'], ['Moon', 'Jupiter'], ['Venus', 'Jupiter'], ['Sun', 'Jupiter'], ['Sun', 'Sun']] };
  const scores = {};
  for (const [k, prs] of Object.entries(cat)) { let s = 50;
    for (const x of asp) if (prs.some(([p, q]) => (x.a === p && x.b === q) || (x.a === q && x.b === p))) { const w = (8 - x.orb) / 2;
      const tenseChem = k === 'romance' && ['square', 'opposition'].includes(x.aspect);
      s += soft(x.aspect) ? 6 + w : conj(x.aspect) ? 5 + w / 2 : tenseChem ? 2 : -(4 + w / 2); }
    scores[k] = Math.max(5, Math.min(98, Math.round(s))); }
  const overall = Math.round((scores.emotional * 1.2 + scores.romance + scores.communication * .8 + scores.stability * 1.1) / 4.1);
  return { aspects: asp.sort((x, y) => x.orb - y.orb), overlays, composite: comp, scores: { ...scores, overall } };
}
