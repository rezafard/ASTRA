"use strict";
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const SIGNS = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"], SG = "♈♉♊♋♌♍♎♏♐♑♒♓".split("");
const PG = { Sun:"☉",Moon:"☽",Mercury:"☿",Venus:"♀",Mars:"♂",Jupiter:"♃",Saturn:"♄",Uranus:"♅",Neptune:"♆",Pluto:"♇",Node:"☊",SouthNode:"☋",Lilith:"⚸",Earth:"⊕" };
const PNAME = { fa: { Sun:"خورشید",Moon:"ماه",Mercury:"عطارد",Venus:"زهره",Mars:"مریخ",Jupiter:"مشتری",Saturn:"زحل",Uranus:"اورانوس",Neptune:"نپتون",Pluto:"پلوتو",Node:"گره شمالی",SouthNode:"گره جنوبی",Lilith:"لیلیت",Earth:"زمین",Asc:"طالع",MC:"میانهٔ آسمان" } };
const T = {
 fa: { dir:"rtl", tabs:{home:"آسمان",chart:"چارت تولد",chat:"چت",forecast:"پیش‌بینی",topics:"عشق و شغل",compat:"سازگاری",time:"پیشروی و بازگشت",world:"رویداد جهانی",cycles:"چرخه‌ها",preds:"ثبت پیش‌بینی"},
  name:"نام",date:"تاریخ تولد",time:"ساعت دقیق تولد",city:"جستجوی شهر",search:"جستجو",lat:"عرض جغرافیایی",lon:"طول جغرافیایی",tz:"منطقه زمانی (IANA)",calc:"محاسبه",load:"در حال محاسبه…",need:"ابتدا اطلاعات تولد را در تب «چارت تولد» وارد کنید.",
  hs:"سیستم خانه",zod:"زودیاک",trop:"گرمسیری (غربی)",sid:"نجومی (ودیک/لاهیری)",send:"ارسال",ask:"هر سؤالی دربارهٔ آینده بپرسید…",
  disc:"تفسیرها نمادین و احتمالی‌اند، نه حقیقت علمی. موقعیت سیارات با موتور نجومی محاسبه می‌شود و از تفسیر جداست.",credit:"طراحی و برنامه‌نویسی: رضا رسام",
  daily:"روزانه",weekly:"هفتگی",monthly:"ماهانه",yearly:"سالانه",love:"عشق",marriage:"ازدواج",relationships:"روابط",career:"شغل",money:"مالی",health:"انرژی و سلامت",family:"خانواده",education:"تحصیل",travel:"سفر",spiritual:"معنویت",personality:"شخصیت",
  ov:"نمای کلی",pl:"سیارات",ho:"خانه‌ها",as:"زوایا",di:"شأن ذاتی",ex:"الگوها و ستارگان",ve:"ودیک",live:"موقعیت لحظه‌ای",phase:"فاز ماه",speed:"سرعت زمان",day:"روز/ثانیه",
  pA:"شخص اول",pB:"شخص دوم",evt:"عنوان رویداد",ps:"پیشروی ثانویه",sr:"بازگشت خورشیدی",year:"سال",ptitle:"عنوان پیش‌بینی",pdate:"حداکثر تاریخ وقوع",pconf:"اطمینان %",add:"ثبت",hit:"درست",partial:"نیمه‌درست",miss:"نادرست",pending:"در انتظار",acc:"دقت کلی",
  retro:"رجعت‌ها و رویدادها",loc:"مکان (اختیاری برای رویداد)",none:"—",rx:"رجعتی" },
 en: { dir:"ltr", tabs:{home:"Sky",chart:"Birth Chart",chat:"Chat",forecast:"Forecast",topics:"Love & Career",compat:"Compatibility",time:"Progressions",world:"World Events",cycles:"Cycles",preds:"Predictions"},
  name:"Name",date:"Birth date",time:"Exact birth time",city:"Search city",search:"Search",lat:"Latitude",lon:"Longitude",tz:"Time zone (IANA)",calc:"Calculate",load:"Calculating…",need:"Enter your birth data in the Birth Chart tab first.",
  hs:"House system",zod:"Zodiac",trop:"Tropical (Western)",sid:"Sidereal (Vedic/Lahiri)",send:"Send",ask:"Ask anything about your future…",
  disc:"Interpretations are symbolic and probabilistic, not proven science. Planet positions come from an ephemeris engine, separate from interpretation.",credit:"Designed & programmed by Reza Rassam",
  daily:"Daily",weekly:"Weekly",monthly:"Monthly",yearly:"Yearly",love:"Love",marriage:"Marriage",relationships:"Relationships",career:"Career",money:"Money",health:"Vitality & health",family:"Family",education:"Education",travel:"Travel",spiritual:"Spiritual",personality:"Personality",
  ov:"Overview",pl:"Planets",ho:"Houses",as:"Aspects",di:"Dignities",ex:"Patterns & stars",ve:"Vedic",live:"Live positions",phase:"Moon phase",speed:"Time speed",day:"days/sec",
  pA:"Person A",pB:"Person B",evt:"Event title",ps:"Secondary progressions",sr:"Solar return",year:"Year",ptitle:"Prediction title",pdate:"Resolve-by date",pconf:"Confidence %",add:"Log",hit:"Hit",partial:"Partial",miss:"Miss",pending:"Pending",acc:"Overall accuracy",
  retro:"Retrogrades & events",loc:"Place (optional)",none:"—",rx:"retrograde" }
};
T.ar = { ...T.en, dir:"rtl", tabs:{home:"السماء",chart:"خريطة الميلاد",chat:"دردشة",forecast:"التوقعات",topics:"الحب والعمل",compat:"التوافق",time:"التقدم",world:"أحداث عالمية",cycles:"الدورات",preds:"التوقعات المسجلة"}, name:"الاسم",date:"تاريخ الميلاد",time:"وقت الميلاد الدقيق",calc:"احسب",send:"إرسال",ask:"اسأل عن مستقبلك…",credit:"تصميم وبرمجة: رضا رسام",disc:"التفسيرات رمزية واحتمالية وليست حقائق علمية؛ مواقع الكواكب محسوبة منفصلة عن التفسير.",need:"أدخل بيانات الميلاد أولاً." };
let lang = localStorage.getItem("astra_lang") || "fa";
let birth = JSON.parse(localStorage.getItem("astra_birth") || "null"), opts = JSON.parse(localStorage.getItem("astra_opts") || '{"houseSystem":"placidus","zodiac":"tropical"}');
const t = k => T[lang][k] ?? T.en[k] ?? k;
const pn = k => (lang === "fa" || lang === "ar") && PNAME.fa[k] && lang === "fa" ? PNAME.fa[k] : k;
const apiLang = () => (lang === "ar" ? "en" : lang);
let history = [], cleanup = [];

async function api(path, body, method) {
  const r = await fetch("/api" + path, body !== undefined || method ? { method: method || "POST", headers: { "content-type": "application/json" }, body: body ? JSON.stringify({ lang: apiLang(), ...body }) : undefined } : undefined);
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.detail || r.statusText); return j;
}
const busy = el => (el.innerHTML = `<p class="mu"><span class="spin">✦</span> ${t("load")}</p>`);
const fail = (el, e) => (el.innerHTML = `<p class="err">⚠️ ${esc(e.message)}</p>`);
const needBirth = el => (el.innerHTML = `<p class="mu">${t("need")}</p>`);

/* ---------- آسمان ستاره‌ای ---------- */
(function stars() {
  const c = $("#stars"), x = c.getContext("2d"); let w, h, S = [];
  const rs = () => { w = c.width = innerWidth; h = c.height = innerHeight; S = Array.from({ length: Math.min(220, w * h / 6000 | 0) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.1 + .2, p: Math.random() * 6.28, s: Math.random() * .8 + .2 })); };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const f = ts => { x.clearRect(0, 0, w, h); for (const s of S) { x.globalAlpha = .35 + .5 * Math.abs(Math.sin(s.p + ts / 1800 * s.s)); x.fillStyle = s.r > .9 ? "#f1dc9a" : "#cdd6f6"; x.beginPath(); x.arc(s.x, s.y, s.r, 0, 6.28); x.fill(); } if (!reduce) requestAnimationFrame(f); };
  rs(); addEventListener("resize", rs); requestAnimationFrame(f);
})();

/* ---------- نقشهٔ مدار سیارات (هلیوسنتریک، انیمیشن نرم) ---------- */
function orrery(el, data) {
  const R = { Mercury: 44, Venus: 70, Earth: 98, Mars: 128, Jupiter: 166, Saturn: 204, Uranus: 238, Neptune: 264, Pluto: 286 };
  let s = `<svg class="orrery" viewBox="-310 -310 620 620" role="img" aria-label="solar system"><defs><radialGradient id="sg"><stop offset="0" stop-color="#fff6c8"/><stop offset=".4" stop-color="#e6bd4c"/><stop offset="1" stop-color="#e6bd4c00"/></radialGradient></defs>`;
  s += `<circle r="304" fill="none" stroke="#cfae5566"/><circle r="296" fill="none" stroke="#cfae5522"/>`;
  for (let i = 0; i < 12; i++) { const a = (i * 30 + 15) * Math.PI / 180; s += `<text x="${(300 * Math.cos(-a)).toFixed(1)}" y="${(300 * Math.sin(-a)).toFixed(1)}" fill="#cfae55" font-size="11" text-anchor="middle" dominant-baseline="central" opacity=".7">${SG[i]}</text>`; }
  for (const [k, r] of Object.entries(R)) s += `<circle r="${r}" fill="none" stroke="#cfae5533" stroke-dasharray="2 5"/>`;
  s += `<circle r="22" fill="url(#sg)"/>`;
  for (const k of Object.keys(R)) s += `<g id="o-${k}"><circle r="${k === "Earth" ? 6 : k === "Jupiter" || k === "Saturn" ? 6 : 4}" fill="${k === "Earth" ? "#79b8ee" : "#ecd592"}"/><text y="-9" fill="#e9e5d6" font-size="11" text-anchor="middle">${PG[k]}</text></g>`;
  s += `<g id="o-Moon"><circle r="2" fill="#dfe6ff"/></g></svg>`;
  el.innerHTML = s;
  const nodes = Object.fromEntries([...Object.keys(R), "Moon"].map(k => [k, $("#o-" + k, el)]));
  let days = 0, last = performance.now(), spd = 20, raf;
  const base = Date.parse(data.utc), dateEl = $("#odate");
  const frame = ts => {
    days += (ts - last) / 1000 * spd; last = ts;
    for (const [k, r] of Object.entries(R)) { const b = data.bodies[k], a = (b.lon + b.speed * days) * Math.PI / 180; nodes[k].setAttribute("transform", `translate(${(r * Math.cos(-a)).toFixed(2)} ${(r * Math.sin(-a)).toFixed(2)})`); }
    const e = data.bodies.Earth, ea = (e.lon + e.speed * days) * Math.PI / 180, ma = (data.bodies.Moon.lon + data.bodies.Moon.speed * days) * Math.PI / 180;
    nodes.Moon.setAttribute("transform", `translate(${(R.Earth * Math.cos(-ea) + 15 * Math.cos(-ma)).toFixed(2)} ${(R.Earth * Math.sin(-ea) + 15 * Math.sin(-ma)).toFixed(2)})`);
    if (dateEl) dateEl.textContent = new Date(base + days * 86400000).toISOString().slice(0, 10);
    raf = requestAnimationFrame(frame);
  };
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) raf = requestAnimationFrame(frame); else { spd = 0; frame(performance.now()); cancelAnimationFrame(raf); }
  cleanup.push(() => cancelAnimationFrame(raf));
  return v => (spd = v);
}

/* ---------- چرخ چارت ---------- */
function wheel(ch) {
  const S = 600, C = S / 2, R1 = 282, R2 = 232, R3 = 160, asc = ch.angles.Asc.lon;
  const a = lon => (180 - (lon - asc)) * Math.PI / 180, pt = (lon, r) => [C + r * Math.cos(a(lon)), C - r * Math.sin(a(lon))];
  let g = `<svg class="wheel" viewBox="0 0 ${S} ${S}" role="img" aria-label="natal chart"><circle cx="${C}" cy="${C}" r="${R1 + 12}" fill="#040815" stroke="#cfae55"/><circle cx="${C}" cy="${C}" r="${R1}" fill="none" stroke="#cfae55"/><circle cx="${C}" cy="${C}" r="${R2}" fill="none" stroke="#cfae5599"/><circle cx="${C}" cy="${C}" r="${R3}" fill="none" stroke="#cfae5555"/>`;
  const off = ch.meta.zodiac === "sidereal" ? 0 : 0;
  for (let i = 0; i < 12; i++) { const [x1, y1] = pt(i * 30, R2), [x2, y2] = pt(i * 30, R1), [gx, gy] = pt(i * 30 + 15, (R1 + R2) / 2); g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#cfae5577"/><text x="${gx}" y="${gy}" fill="#ecd592" font-size="22" text-anchor="middle" dominant-baseline="central">${SG[i]}</text>`; }
  ch.cusps.forEach((c, i) => { const [x1, y1] = pt(c.lon, R3), [x2, y2] = pt(c.lon, R2), [nx, ny] = pt(c.lon + 12, R3 - 14); g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i % 3 ? "#4b5a92" : "#cfae55"}" stroke-width="${i % 3 ? 1 : 1.8}"/><text x="${nx}" y="${ny}" fill="#8e98b6" font-size="11" text-anchor="middle" dominant-baseline="central">${i + 1}</text>`; });
  const col = { conjunction: "#ecd592", sextile: "#79d3a1", trine: "#79d3a1", square: "#ee7b7b", opposition: "#ee7b7b" };
  for (const x of ch.aspects) { if (!col[x.aspect] || !ch.points[x.a] || !ch.points[x.b] || ["Node","SouthNode","Lilith"].includes(x.a) || ["Node","SouthNode","Lilith"].includes(x.b)) continue; const [x1, y1] = pt(ch.points[x.a].lon, R3), [x2, y2] = pt(ch.points[x.b].lon, R3); g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col[x.aspect]}" stroke-opacity=".5"/>`; }
  const ids = Object.keys(ch.points).filter(k => k !== "SouthNode").sort((p, q) => ch.points[p].lon - ch.points[q].lon); let last = -99, o = 0;
  for (const id of ids) { const p = ch.points[id]; o = p.lon - last < 8 ? o + 1 : 0; last = p.lon; const [x, y] = pt(p.lon, 192 - (o % 3) * 16), [t1x, t1y] = pt(p.lon, R2), [t2x, t2y] = pt(p.lon, R2 - 9);
    g += `<line x1="${t1x}" y1="${t1y}" x2="${t2x}" y2="${t2y}" stroke="#cfae55"/><text x="${x}" y="${y}" fill="${p.retro ? "#ffb0b0" : "#fff"}" font-size="19" text-anchor="middle" dominant-baseline="central"><title>${id} ${p.sign} ${p.pretty}</title>${PG[id]}</text>`; }
  const [ax, ay] = pt(asc, R1 + 6), [mx, my] = pt(ch.angles.MC.lon, R1 + 6); g += `<text x="${ax}" y="${ay}" fill="#cfae55" font-size="11" text-anchor="middle">AC</text><text x="${mx}" y="${my}" fill="#cfae55" font-size="11" text-anchor="middle">MC</text>`;
  return g + "</svg>";
}
const ptable = pts => `<div class="sc"><table><tr><th></th><th>${t("pl")}</th><th>°</th><th>${t("ho")}</th></tr>${Object.entries(pts).map(([k, p]) => `<tr><td>${PG[k] || ""}</td><td>${esc(pn(k))} ${SG[SIGNS.indexOf(p.sign)]} ${p.sign}${p.retro ? ` <span class="rx" title="${t("rx")}">℞</span>` : ""}</td><td>${p.pretty}</td><td>${p.house ?? ""}</td></tr>`).join("")}</table></div>`;
const items = a => a.map(x => `<div class="li ${x.tone ? "tone-" + x.tone : ""}">${x.title ? `<b>${esc(x.title)}</b><br>` : ""}${x.date ? `<span class="mu">${esc(x.date)}</span><br>` : ""}<span class="txt">${esc(x.text)}</span></div>`).join("");
const bar = v => `<div class="bar"><i style="width:${Math.max(3, Math.min(100, v))}%"></i></div>`;

/* ---------- فرم تولد ---------- */
function birthForm(id, b = birth, withName = true, extra = "") {
  b = b || { name: "", date: "1990-03-21", time: "08:30", tz: "Asia/Tehran", lat: 35.6892, lon: 51.389, place: "Tehran" };
  return `<form class="f" id="${id}">${withName ? `<div><label>${t("name")}</label><input name="name" value="${esc(b.name)}"></div>` : ""}
  <div><label>${t("date")}</label><input type="date" name="date" value="${b.date}" required></div><div><label>${t("time")}</label><input type="time" name="time" value="${b.time}" required></div>
  <div style="grid-column:span 2;min-width:200px"><label>${t("city")}</label><div class="row" style="flex-wrap:nowrap"><input name="q" value="${esc(b.place || "")}" placeholder="Tehran"><button type="button" class="btn g" data-geo>${t("search")}</button></div><div data-res></div></div>
  <div><label>${t("lat")}</label><input type="number" step="any" name="lat" value="${b.lat}" required></div><div><label>${t("lon")}</label><input type="number" step="any" name="lon" value="${b.lon}" required></div><div><label>${t("tz")}</label><input name="tz" value="${b.tz}" required></div>${extra}
  <button class="btn">${t("calc")}</button></form>`;
}
function bindBirth(id, cb, save = true) {
  const f = $("#" + id);
  const geo = async () => { const r = $("[data-res]", f); r.innerHTML = "…"; try { const l = await api("/geocode?q=" + encodeURIComponent(f.q.value), undefined, "GET"); r.innerHTML = l.length ? l.map((x, i) => `<button type="button" class="btn g" style="margin:4px 4px 0 0;padding:4px 10px;min-height:30px" data-i="${i}">${esc(x.name)} ${esc(x.country || "")}</button>`).join("") : "—";
    r.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const x = l[b.dataset.i]; f.lat.value = x.lat; f.lon.value = x.lon; f.tz.value = x.tz; f.q.value = x.name; r.innerHTML = `<span class="mu">✓ ${esc(x.name)} · ${esc(x.tz)}</span>`; }); } catch (e) { r.innerHTML = esc(e.message); } };
  $("[data-geo]", f).onclick = geo;
  f.addEventListener("submit", e => { e.preventDefault(); const d = Object.fromEntries(new FormData(f)); const b = { name: d.name || "", date: d.date, time: d.time, tz: d.tz, lat: +d.lat, lon: +d.lon, place: d.q || "" };
    if (save) { birth = b; localStorage.setItem("astra_birth", JSON.stringify(b)); } if (d.houseSystem) { opts = { houseSystem: d.houseSystem, zodiac: d.zodiac }; localStorage.setItem("astra_opts", JSON.stringify(opts)); } cb(b, d); });
}
const subTabs = (el, defs, render) => { el.innerHTML = `<div class="sub">${defs.map(([k, l], i) => `<button class="btn g ${i ? "" : "on"}" data-k="${k}">${l}</button>`).join("")}</div><div data-body></div>`;
  const go = k => { el.querySelectorAll(".sub .btn").forEach(b => b.classList.toggle("on", b.dataset.k === k)); render(k, $("[data-body]", el)); };
  el.querySelectorAll(".sub .btn").forEach(b => b.onclick = () => go(b.dataset.k)); go(defs[0][0]); };

/* ---------- تب‌ها ---------- */
const TABS = {
  async home(el) {
    el.innerHTML = `<div class="hero"><div class="card"><h2 style="margin-top:0">ASTRA</h2><div id="orr"></div><div class="row" style="justify-content:center"><span class="mu">${t("speed")}:</span>${[1, 10, 30, 120, 365].map(v => `<button class="btn g sp" data-v="${v}" style="padding:2px 10px;min-height:30px">${v}</button>`).join("")}<span class="mu">${t("day")}</span></div><p class="mu" style="text-align:center" id="odate"></p></div>
      <div id="sky" class="card"></div></div>`;
    busy($("#sky"));
    try {
      const [o, s] = await Promise.all([api("/orrery", undefined, "GET"), api("/sky", undefined, "GET")]);
      const set = orrery($("#orr"), o); el.querySelectorAll(".sp").forEach(b => b.onclick = () => set(+b.dataset.v));
      $("#sky").innerHTML = `<h3>${t("live")} · <span class="mu">${s.utc.slice(0, 16).replace("T", " ")} UTC</span></h3>${ptable(s.points)}<p class="mu">🌙 ${t("phase")}: ${s.moonPhase.name} — ${s.moonPhase.illumination}%</p>`;
    } catch (e) { fail($("#sky"), e); }
  },
  chart(el) {
    const extra = `<div><label>${t("hs")}</label><select name="houseSystem">${["placidus", "whole", "equal", "porphyry"].map(x => `<option ${opts.houseSystem === x ? "selected" : ""}>${x}</option>`).join("")}</select></div><div><label>${t("zod")}</label><select name="zodiac"><option value="tropical" ${opts.zodiac === "tropical" ? "selected" : ""}>${t("trop")}</option><option value="sidereal" ${opts.zodiac === "sidereal" ? "selected" : ""}>${t("sid")}</option></select></div>`;
    el.innerHTML = `<h2>${t("tabs").chart}</h2><div class="card">${birthForm("bf", birth, true, extra)}</div><div id="o" style="margin-top:16px"></div>`;
    const run = async b => { busy($("#o")); try { const r = await api("/chart", { birth: b, ...opts }), ch = r.chart, rd = r.reading;
      const defs = [["ov", t("ov")], ["pl", t("pl")], ["ho", t("ho")], ["as", t("as")], ["di", t("di")], ["ex", t("ex")]]; if (ch.vedic) defs.push(["ve", t("ve")]);
      $("#o").innerHTML = `<div class="grid"><div class="card">${wheel(ch)}<p class="mu">AC ${ch.angles.Asc.sign} ${ch.angles.Asc.pretty} · MC ${ch.angles.MC.sign} ${ch.angles.MC.pretty} · ${ch.meta.houseSystem} · ${ch.meta.zodiac}${ch.meta.zodiac === "sidereal" ? " (ay " + ch.meta.ayanamsa + "°)" : ""}<br>UTC ${ch.meta.utc.slice(0, 16).replace("T", " ")} · JD ${ch.meta.jd}<br>${esc(ch.meta.engine)}</p></div><div class="card" id="det"></div></div><p class="mu">${esc(r.disclaimer)}</p>`;
      subTabs($("#det"), defs, (k, body) => { const P = ch.points;
        if (k === "ov") body.innerHTML = items(rd.overview) + `<div class="li tone-subtle"><span class="txt">${esc(rd.profection)}</span></div>`;
        if (k === "pl") body.innerHTML = ptable(P) + items(rd.planets);
        if (k === "ho") body.innerHTML = rd.houses.map(h => `<div class="li"><b>${h.house}</b> ${bar(Math.max(0, Math.min(100, 50 + h.score * 6)))}<span class="txt">${esc(h.text)}</span></div>`).join("");
        if (k === "as") body.innerHTML = items(rd.aspects.map(a => ({ text: a.text, tone: a.aspect === "trine" || a.aspect === "sextile" ? "harmonious" : a.aspect === "square" || a.aspect === "opposition" ? "tense" : "fusion" })));
        if (k === "di") body.innerHTML = `<div class="sc"><table><tr><th></th><th>score</th><th></th><th>strength</th></tr>${rd.dignities.map(d => `<tr><td>${PG[d.id]} ${esc(pn(d.id))}</td><td>${d.score}</td><td>${d.flags.join(", ")}</td><td>${d.strength}</td></tr>`).join("")}</table></div><p class="mu">☉ ${ch.sect} · ${Object.entries(ch.lots).map(([k2, v]) => `${k2} ${v.sign} ${v.pretty} (H${v.house})`).join(" · ")}</p>`;
        if (k === "ex") body.innerHTML = `<h3>${t("ex")}</h3>` + (ch.patterns.map(p => `<div class="li">${p.type}: ${p.planets.map(x => PG[x]).join(" ")} ${p.sign || p.house || ""}</div>`).join("") || "—") + `<h3 style="margin-top:12px">Fixed stars</h3>` + (ch.stars.map(s => `<div class="li">${s.star} ↔ ${esc(pn(s.point))} (${s.orb}°)</div>`).join("") || "—") + `<h3 style="margin-top:12px">Declination</h3>` + (ch.declinations.map(d => `<div class="li">${d.a} ${d.type} ${d.b} (${d.orb}°)</div>`).join("") || "—");
        if (k === "ve") { const v = ch.vedic; body.innerHTML = `<p>Lagna: ${v.lagna.sign} · ${v.lagna.nakshatra.name} pada ${v.lagna.nakshatra.pada} · D9 ${v.lagna.navamsa}</p><div class="sc"><table><tr><th></th><th>Nakshatra</th><th>pada</th><th>D9</th></tr>${Object.entries(P).map(([k2, p]) => p.nakshatra ? `<tr><td>${PG[k2]}</td><td>${p.nakshatra.name}</td><td>${p.nakshatra.pada}</td><td>${p.navamsa}</td></tr>` : "").join("")}</table></div><h3>Vimshottari</h3><p>${v.current ? `${v.current.lord} (${v.current.start} → ${v.current.end})` : ""}${v.antardasha ? ` · antar: ${v.antardasha.lord} → ${v.antardasha.end}` : ""}</p><div class="sc"><table>${v.dashas.map(d => `<tr><td>${d.lord}</td><td>${d.start}</td><td>${d.end}</td></tr>`).join("")}</table></div>`; } });
    } catch (e) { fail($("#o"), e); } };
    bindBirth("bf", run); if (birth) run(birth);
  },
  chat(el) {
    el.innerHTML = `<h2>${t("tabs").chat}</h2><div class="card"><div id="log" aria-live="polite"></div><div class="chatbar"><input id="q" placeholder="${t("ask")}" autocomplete="off"><button class="btn" id="send">${t("send")}</button></div></div>`;
    const log = $("#log"), add = (c, x) => { const d = document.createElement("div"); d.className = "msg " + c; d.textContent = x; log.append(d); log.scrollTop = log.scrollHeight; return d; };
    if (!birth) add("a", t("need"));
    const go = async () => { const q = $("#q").value.trim(); if (!q) return; $("#q").value = ""; add("u", q); const w = add("a", "✦…"); $("#send").disabled = true;
      try { const r = await api("/chat", { message: q, birth, options: opts, history: history.slice(-6) }); w.textContent = r.answer; history.push({ role: "user", content: q }, { role: "assistant", content: r.answer }); } catch (e) { w.textContent = "⚠️ " + e.message; } $("#send").disabled = false; };
    $("#send").onclick = go; $("#q").onkeydown = e => e.key === "Enter" && go();
  },
  forecast(el) {
    el.innerHTML = `<h2>${t("tabs").forecast}</h2><div class="sub">${["daily", "weekly", "monthly", "yearly"].map(p => `<button class="btn g" data-p="${p}">${t(p)}</button>`).join("")}</div><div id="o"></div>`;
    el.querySelectorAll("[data-p]").forEach(b => b.onclick = async () => { if (!birth) return needBirth($("#o")); busy($("#o")); el.querySelectorAll("[data-p]").forEach(x => x.classList.toggle("on", x === b));
      try { const r = await api("/forecast", { birth, period: b.dataset.p, ...opts }); $("#o").innerHTML = `<div class="card"><h3>${esc(r.title)}</h3><p>${esc(r.summary)}</p>${bar(r.tendency.supportive)}<p class="mu">🟢 ${r.tendency.supportive}% · 🔴 ${r.tendency.challenging}%</p>${items(r.events)}<p class="mu">${esc(r.disclaimer)}</p></div>`; } catch (e) { fail($("#o"), e); } });
    el.querySelector("[data-p=monthly]").click();
  },
  topics(el) {
    const ks = ["love", "marriage", "relationships", "career", "money", "health", "family", "education", "travel", "spiritual", "personality"];
    el.innerHTML = `<h2>${t("tabs").topics}</h2><div class="sub">${ks.map(k => `<button class="btn g" data-k="${k}">${t(k)}</button>`).join("")}</div><div id="o"></div>`;
    el.querySelectorAll("[data-k]").forEach(b => b.onclick = async () => { if (!birth) return needBirth($("#o")); busy($("#o")); el.querySelectorAll("[data-k]").forEach(x => x.classList.toggle("on", x === b));
      try { const r = await api("/topic", { birth, topic: b.dataset.k, ...opts }); $("#o").innerHTML = `<div class="card"><h3>${esc(r.title)} — ${esc(r.tendency.label)}</h3>${bar(50 + r.tendency.score * 7)}</div><div class="grid" style="margin-top:16px"><div class="card"><h3>${t("ho")}</h3>${items(r.houses.map(h => ({ text: h.text })))}${r.lots.length ? items(r.lots) : ""}</div><div class="card"><h3>${t("pl")}</h3>${items(r.significators.map(s => ({ text: s.text })))}${items(r.aspects.map(a => ({ text: a })))}</div></div>
        <div class="grid" style="margin-top:16px"><div class="card"><h3>🟢</h3>${items(r.opportunities) || "—"}</div><div class="card"><h3>🔴</h3>${items(r.cautions) || "—"}</div></div><p class="mu">${esc(r.disclaimer)}</p>`; } catch (e) { fail($("#o"), e); } });
    el.querySelector("[data-k=love]").click();
  },
  compat(el) {
    const A = birth || undefined; el.innerHTML = `<h2>${t("tabs").compat}</h2><div class="grid"><div class="card"><h3>${t("pA")}</h3>${birthForm("fa1", A, true).replace('<button class="btn">' + t("calc") + "</button>", "")}</div><div class="card"><h3>${t("pB")}</h3>${birthForm("fb1", { name: "", date: "1992-07-02", time: "12:00", tz: "Asia/Tehran", lat: 35.6892, lon: 51.389 }, true).replace('<button class="btn">' + t("calc") + "</button>", "")}</div></div><p><button class="btn" id="go">${t("calc")}</button></p><div id="o"></div>`;
    const rd = id => { const d = Object.fromEntries(new FormData($("#" + id))); return { name: d.name, date: d.date, time: d.time, tz: d.tz, lat: +d.lat, lon: +d.lon }; };
    ["fa1", "fb1"].forEach(id => bindBirth(id, () => {}, false));
    $("#go").onclick = async () => { busy($("#o")); try { const r = await api("/synastry", { a: rd("fa1"), b: rd("fb1"), ...opts });
      $("#o").innerHTML = `<div class="card"><p>${esc(r.summary)}</p>${r.scores.map(s => `<div>${esc(s.label)}: <b>${s.value}%</b>${bar(s.value)}</div>`).join("")}</div><div class="card" style="margin-top:16px"><h3>${t("as")}</h3>${items(r.aspects.map(a => ({ text: a })))}</div><p class="mu">${esc(r.disclaimer)}</p>`; } catch (e) { fail($("#o"), e); } };
  },
  time(el) {
    el.innerHTML = `<h2>${t("tabs").time}</h2><div class="sub"><button class="btn g on" data-k="ps">${t("ps")}</button><button class="btn g" data-k="sr">${t("sr")}</button></div><div class="card"><div class="row"><label>${t("year")}</label><input id="yr" type="number" value="${new Date().getFullYear()}" style="width:110px"><button class="btn" id="go">${t("calc")}</button></div></div><div id="o" style="margin-top:16px"></div>`;
    let mode = "ps"; el.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { mode = b.dataset.k; el.querySelectorAll("[data-k]").forEach(x => x.classList.toggle("on", x === b)); });
    $("#go").onclick = async () => { if (!birth) return needBirth($("#o")); busy($("#o")); try {
      if (mode === "ps") { const r = await api("/progressions", { birth, date: `${$("#yr").value}-07-01`, ...opts }); $("#o").innerHTML = `<div class="grid"><div class="card">${wheel(r.chart)}</div><div class="card"><h3>${t("ps")} (${r.age})</h3><p class="mu">${r.progressedUtc.slice(0, 16)} · arc ${r.solarArc.arc}°</p><p>${esc(r.moon)}</p><p>${esc(r.profection)}</p>${items(r.aspects.map(a => ({ text: a })))}</div></div>`; }
      else { const r = await api("/solar-return", { birth, year: +$("#yr").value, ...opts }); $("#o").innerHTML = `<div class="grid"><div class="card">${wheel(r.chart)}<p class="mu">${r.exactUtc.slice(0, 16).replace("T", " ")} UTC</p></div><div class="card"><h3>${t("sr")}</h3>${items(r.reading)}${ptable(r.chart.points)}</div></div>`; } } catch (e) { fail($("#o"), e); } };
  },
  world(el) {
    el.innerHTML = `<h2>${t("tabs").world}</h2><div class="card"><form class="f" id="wf"><div><label>${t("evt")}</label><input name="title" required></div><div><label>${t("date")}</label><input type="date" name="date" required></div><div><label>${t("time")}</label><input type="time" name="time" value="12:00"></div>
      <div><label>${t("lat")}</label><input type="number" step="any" name="lat" value="0"></div><div><label>${t("lon")}</label><input type="number" step="any" name="lon" value="0"></div><div><label>${t("tz")}</label><input name="tz" value="UTC"></div><button class="btn">${t("calc")}</button></form></div><div id="o" style="margin-top:16px"></div>`;
    $("#wf").onsubmit = async e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); busy($("#o")); try { const r = await api("/event", { ...d, lat: +d.lat, lon: +d.lon });
      $("#o").innerHTML = `<div class="grid"><div class="card">${wheel(r.chart)}</div><div class="card"><h3>${esc(r.mundane.title)}</h3><p>${esc(r.mundane.summary)}</p>${items(r.mundane.aspects.map(a => ({ text: a })))}<h3>↔</h3>${r.currentSkyAspectsToEvent.map(a => `<div class="li">${esc(a.text)} (${a.orb}°)</div>`).join("") || "—"}<p class="mu">${r.eclipseNearby.map(x => `${x.kind} eclipse ${new Date(x.ms).toISOString().slice(0, 10)}`).join(" · ")}</p><p class="mu">${esc(r.mundane.disclaimer)}</p></div></div>`; } catch (er) { fail($("#o"), er); } };
  },
  cycles(el) {
    el.innerHTML = `<h2>${t("tabs").cycles}</h2><div class="card" style="max-width:240px"><label>${t("year")}</label><input id="yr" type="number" value="${new Date().getFullYear()}" min="1900" max="2100"></div><div id="o" style="margin-top:16px"></div>`;
    const run = async () => { busy($("#o")); try { const r = await api("/cycles/" + $("#yr").value, undefined, "GET"); const ev = r.events.filter(e => e.text); $("#o").innerHTML = `<div class="card"><h3>${t("retro")}</h3>${items(ev)}</div>`; } catch (e) { fail($("#o"), e); } };
    $("#yr").onchange = run; run();
  },
  preds(el) {
    el.innerHTML = `<h2>${t("tabs").preds}</h2><div class="grid"><div class="card"><form class="f" id="pf" style="grid-template-columns:1fr"><div><label>${t("ptitle")}</label><input name="title" required></div><div><label>${t("pdate")}</label><input type="date" name="target_date" required></div><div><label>${t("pconf")}</label><input type="number" name="confidence" min="1" max="99" value="50"></div><div><label>category</label><select name="category"><option>world</option><option>economy</option><option>politics</option><option>personal</option><option>general</option></select></div><button class="btn">${t("add")}</button></form></div><div class="card" id="st"></div></div><div id="ls" style="margin-top:16px"></div>`;
    const load = async () => { try { const [ls, st] = await Promise.all([api("/predictions", undefined, "GET"), api("/predictions-stats?lang=" + apiLang(), undefined, "GET")]);
      $("#st").innerHTML = `<h3>${t("acc")}</h3><p style="font:600 34px var(--fd);color:var(--gold2);margin:0">${st.accuracy_pct ?? "—"}${st.accuracy_pct != null ? "%" : ""}</p><p class="mu">${st.resolved}/${st.total} · ${t("pending")}: ${st.pending}<br>${esc(st.note)}</p>${Object.entries(st.by_category).map(([k, v]) => `<div class="mu">${k}: ${v.accuracy_pct}% (${v.n})</div>`).join("")}`;
      $("#ls").innerHTML = ls.map(p => `<div class="card" style="margin-bottom:10px"><b>${esc(p.title)}</b> <span class="pill ${p.outcome}">${t(p.outcome)}</span><div class="mu">${esc(p.category)} · ≤ ${p.target_date} · ${p.confidence}%</div>${p.outcome === "pending" ? `<div class="row" style="margin-top:6px">${["hit", "partial", "miss"].map(o => `<button class="btn g" style="padding:2px 12px;min-height:30px" data-id="${p.id}" data-o="${o}">${t(o)}</button>`).join("")}<button class="btn g" style="padding:2px 12px;min-height:30px" data-del="${p.id}">✕</button></div>` : `<button class="btn g" style="padding:2px 12px;min-height:30px;margin-top:6px" data-del="${p.id}">✕</button>`}</div>`).join("");
      el.querySelectorAll("[data-o]").forEach(b => b.onclick = async () => { await api("/predictions/" + b.dataset.id, { outcome: b.dataset.o }, "PATCH"); load(); });
      el.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => { await api("/predictions/" + b.dataset.del, undefined, "DELETE"); load(); }); } catch (e) { fail($("#ls"), e); } };
    $("#pf").onsubmit = async e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); d.confidence = +d.confidence; try { await api("/predictions", d); e.target.reset(); load(); } catch (er) { fail($("#ls"), er); } };
    load();
  }
};
function render() {
  cleanup.forEach(f => f()); cleanup = [];
  document.documentElement.lang = lang; document.documentElement.dir = T[lang].dir; $("#lang").value = lang;
  $("#disc").textContent = t("disc"); $("#credit").textContent = t("credit");
  const keys = Object.keys(TABS), cur = keys.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
  $("#tabs").innerHTML = keys.map(k => `<button role="tab" data-k="${k}" class="${k === cur ? "on" : ""}">${t("tabs")[k] || T.en.tabs[k]}</button>`).join("");
  $("#tabs").querySelectorAll("button").forEach(b => b.onclick = () => (location.hash = b.dataset.k));
  $("#main").innerHTML = ""; const sec = document.createElement("section"); $("#main").append(sec); TABS[cur](sec); scrollTo(0, 0);
}
$("#lang").onchange = e => { lang = e.target.value; localStorage.setItem("astra_lang", lang); render(); };
addEventListener("hashchange", render); render();
