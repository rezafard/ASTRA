// اجرا پس از npm install:  node test/smoke.mjs
import * as A from '../src/astro.js';
import worker from '../src/index.js';
const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
// J2000: خورشید ≈ 280.37°، ماه ≈ 223.3° (تقریبی)، ۲۰۰۰-۰۱-۰۱ ۱۲:۰۰ UTC
const c = A.buildChart({ utcMs: Date.UTC(2000, 0, 1, 12), lat: 51.5, lon: 0 });
ok(Math.abs(c.points.Sun.lon - 280.37) < 0.1, 'Sun longitude at J2000 = ' + c.points.Sun.lon);
ok(c.cusps.length === 12 && c.angles.Asc.sign, 'houses/asc ' + c.angles.Asc.pretty + ' ' + c.angles.Asc.sign);
ok(A.localToUtc('1990-03-21', '08:30', 'Asia/Tehran') === Date.UTC(1990, 2, 21, 5, 0), 'tz conversion Tehran 1990 (DST) → 05:00 UTC? (tzdb)');
const call = async (path, body, m = body ? 'POST' : 'GET') => (await worker.fetch(new Request('http://x' + path, { method: m, body: body && JSON.stringify(body) }), {})).json();
const birth = { date: '1990-03-21', time: '08:30', tz: 'Asia/Tehran', lat: 35.6892, lon: 51.389 };
ok((await call('/api/health')).ok, 'health');
ok((await call('/api/chart', { birth, lang: 'fa' })).reading.overview.length > 3, 'chart reading');
ok((await call('/api/forecast', { birth, period: 'monthly' })).events.length > 0, 'forecast');
ok((await call('/api/topic', { birth, topic: 'love' })).houses.length > 0, 'topic love');
ok((await call('/api/chat', { message: 'وضعیت شغلی من چطوره؟', birth })).answer.length > 50, 'chat');
ok((await call('/api/cycles/2026')).events.length > 5, 'cycles');
