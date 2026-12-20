// پایگاه دانش و تفسیر ASTRA: تفسیر قاعده‌مند و منطقی (سیاره × برج × خانه × شأن × زاویه) جدا از محاسبات.
import { SIGNS, DOM, MODERN_RULER, BODIES, ELEMENT, MODE, ang180 } from './astro.js';

export const L = l => (l === 'fa' ? 'fa' : 'en');
const pick = (o, l) => o[L(l)];
export const DISCLAIMER = { fa: 'تفسیر آسترولوژی نمادین و احتمالی است، نه حقیقت علمی اثبات‌شده؛ برای تصمیم‌های پزشکی، حقوقی و مالی جایگزین مشاور متخصص نیست.', en: 'Astrology is symbolic and probabilistic, not proven science; it is no substitute for medical, legal or financial professional advice.' };

export const N = {
  fa: { Sun: 'خورشید', Moon: 'ماه', Mercury: 'عطارد', Venus: 'زهره', Mars: 'مریخ', Jupiter: 'مشتری', Saturn: 'زحل', Uranus: 'اورانوس', Neptune: 'نپتون', Pluto: 'پلوتو', Node: 'گره شمالی', SouthNode: 'گره جنوبی', Lilith: 'لیلیت', Asc: 'طالع', MC: 'میانهٔ آسمان', Dsc: 'غارب', IC: 'میان‌زمین', Fortune: 'سهم سعادت', Spirit: 'سهم روح', Ketu: 'کتو', Rahu: 'راهو' },
  en: { Node: 'North Node', SouthNode: 'South Node', Asc: 'Ascendant', MC: 'Midheaven', Dsc: 'Descendant', IC: 'Imum Coeli', Fortune: 'Part of Fortune', Spirit: 'Part of Spirit' } };
export const nm = (k, l) => N[L(l)][k] || k;
export const SG = { fa: { Aries: 'حمل', Taurus: 'ثور', Gemini: 'جوزا', Cancer: 'سرطان', Leo: 'اسد', Virgo: 'سنبله', Libra: 'میزان', Scorpio: 'عقرب', Sagittarius: 'قوس', Capricorn: 'جدی', Aquarius: 'دلو', Pisces: 'حوت' } };
export const sg = (s, l) => (L(l) === 'fa' ? SG.fa[s] : s);
const ASP = { fa: { conjunction: 'همایش', sextile: 'تسدیس', square: 'تربیع', trine: 'تثلیث', opposition: 'مقابله', quincunx: 'کوئین‌کانکس', semisextile: 'نیم‌تسدیس', semisquare: 'نیم‌تربیع', sesquiquadrate: 'یک‌ونیم‌تربیع', quintile: 'کوئینتایل' }, en: {} };
export const an = (a, l) => (L(l) === 'fa' ? ASP.fa[a] : a);
const HARM = new Set(['trine', 'sextile']), TENSE = new Set(['square', 'opposition']);
export const aspTone = a => (HARM.has(a) ? 'harmonious' : TENSE.has(a) ? 'tense' : ['conjunction'].includes(a) ? 'fusion' : 'subtle');

const FN = {
  fa: { Sun: 'هویت، اراده و جوهر وجودی', Moon: 'احساسات، عادت‌ها و نیاز به امنیت', Mercury: 'ذهن، یادگیری و ارتباط', Venus: 'عشق، جاذبه، ارزش‌ها و پول', Mars: 'انرژی، میل، جسارت و اقدام', Jupiter: 'رشد، بخت و باورها', Saturn: 'مسئولیت، ساختار و آزمون زمان', Uranus: 'استقلال، نوآوری و تغییر ناگهانی', Neptune: 'شهود، رؤیا و ابهام', Pluto: 'قدرت و دگرگونی ریشه‌ای', Node: 'مسیر رشد و سرنوشت', SouthNode: 'عادت‌ها و استعدادهای گذشته', Lilith: 'سایه، تمایل سرکوب‌شده و استقلال خام', Asc: 'شخصیت بیرونی و شیوهٔ آغاز', MC: 'جایگاه اجتماعی و مسیر شغلی' },
  en: { Sun: 'identity, will and core vitality', Moon: 'emotions, habits and need for security', Mercury: 'mind, learning and communication', Venus: 'love, attraction, values and money', Mars: 'energy, desire, courage and action', Jupiter: 'growth, luck and beliefs', Saturn: 'responsibility, structure and the test of time', Uranus: 'independence, innovation and sudden change', Neptune: 'intuition, dreams and ambiguity', Pluto: 'power and deep transformation', Node: 'growth path and destiny', SouthNode: 'past habits and talents', Lilith: 'shadow and raw independence', Asc: 'outer personality and way of starting', MC: 'public standing and career path' } };
const STY = {
  fa: { Aries: 'مستقیم، جسور و آغازگر', Taurus: 'آرام، حسی و پایدار', Gemini: 'کنجکاو، سریع و اجتماعی', Cancer: 'حمایتگر، احساسی و محافظ', Leo: 'پرشور، خلاق و نیازمند دیده‌شدن', Virgo: 'دقیق، کاربردی و تحلیلگر', Libra: 'هماهنگ‌ساز، زیبایی‌دوست و عدالت‌جو', Scorpio: 'عمیق، شدید و پنهان‌کار', Sagittarius: 'آزادی‌خواه، خوش‌بین و جستجوگر', Capricorn: 'جدی، هدف‌محور و منضبط', Aquarius: 'مستقل، نوآور و فاصله‌گیر', Pisces: 'شهودی، دل‌رحم و مرزگریز' },
  en: { Aries: 'direct, bold and initiating', Taurus: 'calm, sensual and steady', Gemini: 'curious, quick and social', Cancer: 'protective, emotional and nurturing', Leo: 'passionate, creative and needing recognition', Virgo: 'precise, practical and analytical', Libra: 'harmonising, aesthetic and fairness-seeking', Scorpio: 'deep, intense and private', Sagittarius: 'freedom-loving, optimistic and seeking', Capricorn: 'serious, goal-driven and disciplined', Aquarius: 'independent, inventive and detached', Pisces: 'intuitive, compassionate and boundary-less' } };
export const HS = {
  fa: ['خود، بدن و شیوهٔ آغاز', 'پول، دارایی و ارزش شخصی', 'ارتباط، همنشینی و یادگیری', 'خانه، خانواده و ریشه‌ها', 'عشق، فرزند، خلاقیت و تفریح', 'کار روزمره، خدمت و سلامت', 'ازدواج، شراکت و دشمن آشکار', 'منابع مشترک، میراث، بحران و تحول', 'سفر، آموزش عالی، دین و فلسفه', 'شغل، شهرت و جایگاه اجتماعی', 'دوستان، شبکه و آرزوها', 'ناخودآگاه، انزوا و رنج پنهان'],
  en: ['self, body and way of starting', 'money, possessions and self-worth', 'communication, siblings and learning', 'home, family and roots', 'romance, children, creativity and play', 'daily work, service and health', 'marriage, partnerships and open enemies', 'shared resources, inheritance, crisis and transformation', 'travel, higher education, religion and philosophy', 'career, reputation and public standing', 'friends, networks and hopes', 'the unconscious, solitude and hidden suffering'] };
const DIGN = {
  fa: { domicile: 'در برج خود (دُم) است: توانمند و مستقیم عمل می‌کند', exaltation: 'در شرف است: بهترین و آبرومندانه‌ترین کیفیت را بروز می‌دهد', triplicity: 'از نظر تثلیثه تقویت می‌شود', term: 'در حدّ خود است: تقویت جزئی', face: 'در وجه خود است: تقویت جزئی', detriment: 'در وبال است: برای ابراز آزادانه باید تلاش و آگاهی بیشتری صرف شود', fall: 'در هبوط است: نیازمند رشد آگاهانه و پشتیبانی بیرونی است', peregrine: 'منصب ذاتی ندارد (غریب): نتیجه‌اش به حاکم برج و زوایایش وابسته است' },
  en: { domicile: 'is in its own sign: strong and direct', exaltation: 'is exalted: expresses its finest, most honoured quality', triplicity: 'is supported by triplicity', term: 'is in its own term: mild support', face: 'is in its own face: mild support', detriment: 'is in detriment: needs extra effort and awareness to express freely', fall: 'is in fall: requires conscious growth and outside support', peregrine: 'has no essential dignity (peregrine): its outcome depends on its sign ruler and aspects' } };
const ASPT = {
  fa: { conjunction: 'می‌آمیزند و یک کارکرد واحد و پررنگ می‌سازند', sextile: 'فرصتی نرم‌اند که با کمی ابتکار فعال می‌شود', square: 'اصطکاک و فشار سازنده ایجاد می‌کنند که به اقدام وامی‌دارد', trine: 'روان و بی‌زحمت همکاری می‌کنند (استعداد طبیعی)', opposition: 'در کشمکش توازن‌اند و باید میان دو قطب تعادل یافت', quincunx: 'نیازمند تنظیم و انعطاف مداوم‌اند', semisextile: 'پیوند ظریف و کم‌اثری دارند', semisquare: 'تنش خفیف و تحریک‌کننده دارند', sesquiquadrate: 'تنش پنهانی دارند که ناگهان آشکار می‌شود', quintile: 'استعداد خلاقانهٔ خاصی می‌سازند' },
  en: { conjunction: 'merge into one strong function', sextile: 'form a gentle opportunity that activates with some initiative', square: 'create friction and productive pressure that forces action', trine: 'cooperate easily (natural talent)', opposition: 'pull against each other and need balance between two poles', quincunx: 'need constant adjustment and flexibility', semisextile: 'share a subtle, minor link', semisquare: 'carry mild, irritating tension', sesquiquadrate: 'hold hidden tension that surfaces suddenly', quintile: 'form a particular creative talent' } };
const RETRO = { fa: 'رجعتی است؛ انرژی‌اش به درون برمی‌گردد، بازبینی و تأخیر دارد و ظهور بیرونی‌اش کندتر ولی عمیق‌تر است', en: 'is retrograde; its energy turns inward, with review and delay, and shows outwardly more slowly but more deeply' };
const COMB = { fa: { combust: 'در سوختگی خورشید است (کم‌دیده‌شدن یا زیر فشار هویت)', cazimi: 'در قلب خورشید (کازیمی) است؛ بسیار تقویت‌شده' }, en: { combust: 'is combust the Sun (overshadowed by identity)', cazimi: 'is cazimi (in the heart of the Sun) — greatly empowered' } };

export function ruler(sign) { return DOM[sign]; }
const sentence = (l, planet, p, includeRuler = true, chart) => {
  const f = FN[L(l)][planet] || '', st = STY[L(l)][p.sign];
  const fa = L(l) === 'fa';
  let t = fa ? `${nm(planet, l)} در ${sg(p.sign, l)} (${p.pretty}) و خانهٔ ${p.house}: ${f} با سبکی ${st} و در حوزهٔ «${HS.fa[p.house - 1]}» ظاهر می‌شود.`
             : `${nm(planet, l)} in ${p.sign} (${p.pretty}), house ${p.house}: ${f} expressed in a ${st} way, within the arena of “${HS.en[p.house - 1]}”.`;
  const d = p.dignity?.flags?.filter(x => ['domicile', 'exaltation', 'detriment', 'fall', 'peregrine'].includes(x)) || [];
  if (d.length) t += ' ' + (fa ? 'این سیاره ' : 'This planet ') + d.map(x => DIGN[L(l)][x]).join(fa ? ' و ' : ' and ') + '.';
  if (p.retro && !['Node', 'SouthNode'].includes(planet)) t += ' ' + (fa ? 'همچنین ' : 'It also ') + RETRO[L(l)] + '.';
  if (p.combust) t += ' ' + (fa ? 'سیاره ' : 'The planet ') + COMB[L(l)][p.combust] + '.';
  if (includeRuler && chart && DOM[p.sign] !== planet && chart.points[DOM[p.sign]]) {
    const r = chart.points[DOM[p.sign]];
    t += fa ? ` حاکم برج (${nm(DOM[p.sign], l)}) در ${sg(r.sign, l)} و خانهٔ ${r.house} است؛ یعنی این انرژی به «${HS.fa[r.house - 1]}» هدایت می‌شود.`
            : ` Its sign ruler (${nm(DOM[p.sign], l)}) sits in ${r.sign}, house ${r.house}, channelling this energy into “${HS.en[r.house - 1]}”.`;
  }
  return t;
};

/* قدرت یک سیاره: شأن ذاتی + خانه + زوایا + رجعت/سوختگی */
export function strength(chart, id) {
  const p = chart.points[id]; if (!p) return 0;
  let s = p.dignity?.score || 0;
  s += [1, 4, 7, 10].includes(p.house) ? 2 : [2, 5, 8, 11].includes(p.house) ? 1 : 0;
  if (p.retro && !['Node', 'SouthNode'].includes(id)) s -= 1;
  if (p.combust === 'combust') s -= 1.5; if (p.combust === 'cazimi') s += 2;
  const ben = ['Venus', 'Jupiter', 'Sun', 'Moon'], mal = ['Mars', 'Saturn', 'Pluto'];
  for (const a of chart.aspects) { if (a.a !== id && a.b !== id) continue; const o = a.a === id ? a.b : a.a; const t = aspTone(a.aspect); if (a.kind === 'minor') continue;
    const w = (8 - a.orb) / 8;
    if (ben.includes(o)) s += t === 'harmonious' ? 2 * w : t === 'fusion' ? 1.5 * w : -0.5 * w;
    else if (mal.includes(o)) s += t === 'harmonious' ? 0.5 * w : t === 'fusion' ? -1.5 * w : -2 * w; }
  return +s.toFixed(1);
}
const verdict = (s, l) => (L(l) === 'fa' ? (s >= 5 ? 'قوی و حمایتگر' : s >= 1 ? 'نسبتاً مساعد' : s > -3 ? 'متوسط و وابسته به تلاش' : 'چالش‌برانگیز و نیازمند مراقبت') : (s >= 5 ? 'strong and supportive' : s >= 1 ? 'fairly favourable' : s > -3 ? 'moderate, effort-dependent' : 'challenging, needing care'));

export function houseReading(chart, n, l) {
  const fa = L(l) === 'fa', c = chart.cusps[n - 1], rl = DOM[c.sign], rp = chart.points[rl], occ = Object.entries(chart.points).filter(([id, p]) => p.house === n && !['SouthNode'].includes(id)).map(([id]) => id);
  const modern = MODERN_RULER[c.sign];
  const s = strength(chart, rl) + occ.reduce((a, id) => a + (['Venus', 'Jupiter', 'Sun'].includes(id) ? 1.5 : ['Saturn', 'Mars', 'Pluto'].includes(id) ? -1 : 0), 0);
  let t = fa ? `خانهٔ ${n} («${HS.fa[n - 1]}») در برج ${sg(c.sign, l)} آغاز می‌شود؛ سبک این حوزه ${STY.fa[c.sign]} است. حاکم آن ${nm(rl, l)}${modern ? ` (با هم‌حاکم مدرن ${nm(modern, l)})` : ''} در ${sg(rp.sign, l)} و خانهٔ ${rp.house} است، یعنی مسیر این حوزه به «${HS.fa[rp.house - 1]}» گره خورده است.`
             : `House ${n} (“${HS.en[n - 1]}”) begins in ${c.sign}; its style is ${STY.en[c.sign]}. Its ruler ${nm(rl, l)}${modern ? ` (modern co-ruler ${nm(modern, l)})` : ''} is in ${rp.sign}, house ${rp.house}, tying this area to “${HS.en[rp.house - 1]}”.`;
  const dg = rp.dignity?.flags?.filter(x => ['domicile', 'exaltation', 'detriment', 'fall', 'peregrine'].includes(x)) || [];
  if (dg.length) t += (fa ? ' حاکم ' : ' The ruler ') + dg.map(x => DIGN[L(l)][x]).join(fa ? ' و ' : ' and ') + '.';
  if (occ.length) t += fa ? ` سیارات درون خانه: ${occ.map(i => nm(i, l)).join('، ')}.` : ` Planets inside: ${occ.map(i => nm(i, l)).join(', ')}.`;
  else t += fa ? ' خانه خالی است و تمرکز بر حاکم آن است.' : ' The house is empty, so the ruler carries the meaning.';
  t += fa ? ` جمع‌بندی: ${verdict(s, l)}.` : ` Overall: ${verdict(s, l)}.`;
  return { house: n, sign: c.sign, ruler: rl, score: +s.toFixed(1), text: t };
}

export function aspectLine(a, l) {
  const fa = L(l) === 'fa';
  return fa ? `${nm(a.a, l)} ${an(a.aspect, l)} ${nm(a.b, l)} (فاصله ${a.orb}°${a.applying !== undefined ? (a.applying ? '، نزدیک‌شونده' : '، دورشونده') : ''}): ${FN.fa[a.a] || a.a} و ${FN.fa[a.b] || a.b} ${ASPT.fa[a.aspect]}.`
            : `${nm(a.a, l)} ${a.aspect} ${nm(a.b, l)} (orb ${a.orb}°${a.applying !== undefined ? (a.applying ? ', applying' : ', separating') : ''}): ${FN.en[a.a] || a.a} and ${FN.en[a.b] || a.b} ${ASPT.en[a.aspect]}.`;
}
const PAT = { fa: { GrandTrine: 'مثلث بزرگ: استعداد جاری و روان در یک عنصر (خطر راحت‌طلبی)', TSquare: 'تی‌اسکوئر: تنش پویا با نقطهٔ فشار در سیارهٔ رأس؛ موتور تلاش و دستاورد', Yod: 'یُد (انگشت سرنوشت): احساس مأموریت و نیاز به تنظیم دقیق در سیارهٔ رأس', GrandCross: 'صلیب بزرگ: فشار چهارجانبه و توان بسیار بالا برای تحمل و ساختن', Stellium: 'استلیوم: تمرکز شدید انرژی در یک برج', StelliumHouse: 'استلیوم خانه: تمرکز شدید زندگی در یک حوزه' },
  en: { GrandTrine: 'Grand Trine: flowing talent within one element (risk of complacency)', TSquare: 'T-Square: dynamic tension with a pressure point at the apex planet; an engine of effort', Yod: 'Yod (finger of fate): sense of mission and fine adjustment at the apex', GrandCross: 'Grand Cross: four-way pressure and great capacity to endure and build', Stellium: 'Stellium: intense concentration of energy in one sign', StelliumHouse: 'House stellium: life focus concentrated in one area' } };

export function chartReading(chart, l) {
  const fa = L(l) === 'fa', P = chart.points, A = chart.angles;
  const asc = A.Asc.sign, cr = DOM[asc], crp = P[cr];
  const el = chart.balance.elements, md = chart.balance.modalities;
  const de = Object.entries(el).sort((a, b) => b[1] - a[1]), dm = Object.entries(md).sort((a, b) => b[1] - a[1]);
  const E = { fa: { Fire: 'آتش (انرژی و ابتکار)', Earth: 'خاک (واقع‌گرایی و پایداری)', Air: 'هوا (ذهن و ارتباط)', Water: 'آب (احساس و شهود)' }, en: { Fire: 'Fire (energy, initiative)', Earth: 'Earth (realism, stability)', Air: 'Air (mind, communication)', Water: 'Water (feeling, intuition)' } };
  const M = { fa: { Cardinal: 'آغازگر', Fixed: 'پایدار و مصمم', Mutable: 'انعطاف‌پذیر' }, en: { Cardinal: 'initiating', Fixed: 'fixed and determined', Mutable: 'adaptable' } };
  const weak = de[3];
  const strong = BODIES.map(b => [b, strength(chart, b)]).sort((a, b) => b[1] - a[1]);
  const o = [];
  o.push({ title: fa ? 'هستهٔ شخصیت (خورشید، ماه، طالع)' : 'Core (Sun, Moon, Ascendant)', text: [sentence(l, 'Sun', P.Sun, true, chart), sentence(l, 'Moon', P.Moon, true, chart),
    fa ? `طالع ${sg(asc, l)} (${A.Asc.pretty}): از بیرون ${STY.fa[asc]} دیده می‌شوید. حاکم طالع (${nm(cr, l)}) در ${sg(crp.sign, l)} و خانهٔ ${crp.house} است؛ زندگی شما بیشتر حول «${HS.fa[crp.house - 1]}» می‌چرخد.`
       : `Ascendant ${asc} (${A.Asc.pretty}): you come across as ${STY.en[asc]}. The chart ruler (${nm(cr, l)}) is in ${crp.sign}, house ${crp.house}, so life revolves around “${HS.en[crp.house - 1]}”.`].join('\n') });
  o.push({ title: fa ? 'توازن عناصر و کیفیت‌ها' : 'Balance', text: fa ? `عنصر غالب: ${E.fa[de[0][0]]}؛ کم‌رنگ‌ترین: ${E.fa[weak[0]]} (نیاز به آگاهانه پرورش دادن). کیفیت غالب: ${M.fa[dm[0][0]]}. نمودار روز/شب: ${chart.sect === 'day' ? 'روزانه (خورشید بالای افق؛ مشتری و زحل تقویت‌ترند)' : 'شبانه (خورشید زیر افق؛ ماه و زهره تقویت‌ترند)'}.`
      : `Dominant element: ${E.en[de[0][0]]}; weakest: ${E.en[weak[0]]} (to cultivate consciously). Dominant modality: ${M.en[dm[0][0]]}. Sect: ${chart.sect} chart.` });
  o.push({ title: fa ? 'قوی‌ترین و ضعیف‌ترین سیارات' : 'Strongest and weakest planets', text: fa ? `قوی‌ترین: ${strong.slice(0, 2).map(x => `${nm(x[0], l)} (${x[1]})`).join('، ')} — ابزار اصلی موفقیت شماست. ضعیف‌ترین: ${strong.slice(-2).map(x => `${nm(x[0], l)} (${x[1]})`).join('، ')} — حوزه‌ای که نیازمند آگاهی و تلاش بیشتر است.`
      : `Strongest: ${strong.slice(0, 2).map(x => `${nm(x[0], l)} (${x[1]})`).join(', ')} — your main tools. Weakest: ${strong.slice(-2).map(x => `${nm(x[0], l)} (${x[1]})`).join(', ')} — areas needing awareness and effort.` });
  const hs = chart.balance.hemispheres; 
  o.push({ title: fa ? 'نیمکره‌ها' : 'Hemispheres', text: fa ? `${hs.north > hs.south ? 'تمرکز بر نیمکرهٔ بالا (خانه‌های ۷–۱۲): زندگی اجتماعی و بیرونی' : 'تمرکز بر نیمکرهٔ پایین (خانه‌های ۱–۶): زندگی شخصی و درونی'}؛ ${hs.east > hs.west ? 'گرایش به خودمحوری و ابتکار' : 'گرایش به وابستگی و واکنش به دیگران'}.` : `${hs.north > hs.south ? 'Emphasis on the upper hemisphere (houses 7–12): public, outward life' : 'Emphasis on the lower hemisphere (houses 1–6): personal, inner life'}; ${hs.east > hs.west ? 'self-directed and initiating' : 'other-oriented and responsive'}.` });
  const nn = P.Node; o.push({ title: fa ? 'گره‌های ماه (مسیر رشد)' : 'Lunar nodes', text: fa ? `گره شمالی در ${sg(nn.sign, l)} و خانهٔ ${nn.house}: رشد شما در «${HS.fa[nn.house - 1]}» با سبک ${STY.fa[nn.sign]}. گره جنوبی (برج مقابل، خانهٔ ${P.SouthNode.house}) نشان‌دهندهٔ عادت‌ها و توانایی‌های آشنایی است که باید از تکیهٔ صرف بر آن‌ها فراتر رفت.` : `North Node in ${nn.sign}, house ${nn.house}: growth through “${HS.en[nn.house - 1]}” in a ${STY.en[nn.sign]} way. The South Node (opposite, house ${P.SouthNode.house}) shows familiar habits to move beyond.` });
  if (chart.patterns.length) o.push({ title: fa ? 'الگوهای زاویه‌ای' : 'Aspect patterns', text: chart.patterns.map(p => `${PAT[L(l)][p.type]} — ${p.planets.map(x => nm(x, l)).join('، ')}${p.sign ? ' / ' + sg(p.sign, l) : ''}${p.house ? ' / ' + (fa ? 'خانه ' : 'house ') + p.house : ''}`).join('\n') });
  return o;
}
export const planetReadings = (chart, l) => ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Node', 'Lilith'].map(id => ({ id, title: nm(id, l), text: sentence(l, id, chart.points[id], true, chart) }));
export const dignityTable = chart => BODIES.slice(0, 7).map(id => ({ id, score: chart.points[id].dignity.score, flags: chart.points[id].dignity.flags, strength: strength(chart, id) }));

/* ---------- موضوعات ---------- */
export const TOPICS = {
  love: { houses: [5, 7], planets: ['Venus', 'Mars', 'Moon'], title: { fa: 'عشق و روابط عاطفی', en: 'Love and romance' } },
  marriage: { houses: [7], planets: ['Venus', 'Jupiter', 'Saturn'], angles: ['Dsc'], title: { fa: 'ازدواج و شراکت', en: 'Marriage and partnership' } },
  relationships: { houses: [7, 11, 3], planets: ['Venus', 'Moon', 'Mercury'], title: { fa: 'روابط، دوستی و خانواده', en: 'Relationships, friends, family' } },
  career: { houses: [10, 6, 2], planets: ['Sun', 'Saturn', 'Jupiter'], angles: ['MC'], title: { fa: 'شغل و جایگاه اجتماعی', en: 'Career and status' } },
  money: { houses: [2, 8, 11], planets: ['Venus', 'Jupiter', 'Saturn'], lots: ['Fortune'], title: { fa: 'وضعیت مالی', en: 'Finances' } },
  health: { houses: [1, 6, 12], planets: ['Sun', 'Moon', 'Mars', 'Saturn'], title: { fa: 'انرژی و سلامت (جنبهٔ نمادین، نه تشخیص پزشکی)', en: 'Vitality and health (symbolic, not medical diagnosis)' } },
  family: { houses: [4, 10], planets: ['Moon', 'Saturn'], title: { fa: 'خانواده و خانه', en: 'Family and home' } },
  education: { houses: [3, 9], planets: ['Mercury', 'Jupiter'], title: { fa: 'تحصیل و یادگیری', en: 'Education and learning' } },
  travel: { houses: [9, 3], planets: ['Jupiter', 'Mercury'], title: { fa: 'سفر و مهاجرت', en: 'Travel and relocation' } },
  spiritual: { houses: [12, 9, 8], planets: ['Neptune', 'Jupiter', 'Node'], title: { fa: 'معنویت و رشد درونی', en: 'Spirituality and inner growth' } },
  personality: { houses: [1], planets: ['Sun', 'Moon', 'Mercury'], angles: ['Asc'], title: { fa: 'شخصیت', en: 'Personality' } },
};
export const TOPIC_KEYWORDS = {
  love: /عشق|عاشق|دوست‌?\s?پسر|دوست‌?\s?دختر|رابطه عاطفی|love|romance|crush|dating|boyfriend|girlfriend/i,
  marriage: /ازدواج|همسر|عروسی|طلاق|marriage|marry|wedding|spouse|divorce/i,
  career: /شغل|کار\b|استخدام|ارتقا|کسب‌?\s?و\s?کار|بیزنس|career|job|work|promotion|business|boss/i,
  money: /پول|مالی|درآمد|سرمایه|ثروت|بدهی|money|finance|income|invest|wealth|debt|salary/i,
  health: /سلامت|بیماری|انرژی|health|illness|vitality|disease/i,
  family: /خانواده|پدر|مادر|فرزند|خانه|family|mother|father|child|home/i,
  education: /تحصیل|دانشگاه|کنکور|درس|education|study|university|exam|school/i,
  travel: /سفر|مهاجرت|ویزا|travel|move|relocat|visa|abroad/i,
  spiritual: /معنوی|روح|مراقبه|spiritual|soul|meditat|purpose/i,
  relationships: /رابطه|دوست|دوستی|relationship|friend|social/i,
  personality: /شخصیت|من کیستم|خصوصیات|personality|character|who am i/i,
};

export function topicReading(chart, topic, events, l) {
  const fa = L(l) === 'fa', cfg = TOPICS[topic], hs = cfg.houses.map(h => houseReading(chart, h, l));
  const sig = new Set(cfg.planets); for (const h of hs) sig.add(h.ruler);
  const pl = [...sig].map(id => ({ id, strength: strength(chart, id), text: sentence(l, id, chart.points[id], false, chart) }));
  const lots = (cfg.lots || []).map(k => ({ id: k, text: fa ? `${nm(k, l)} در ${sg(chart.lots[k].sign, l)} و خانهٔ ${chart.lots[k].house} («${HS.fa[chart.lots[k].house - 1]}»)` : `${nm(k, l)} in ${chart.lots[k].sign}, house ${chart.lots[k].house} (“${HS.en[chart.lots[k].house - 1]}”)` }));
  const score = hs.reduce((a, h) => a + h.score, 0) / hs.length * 0.6 + pl.reduce((a, p) => a + p.strength, 0) / pl.length * 0.4;
  const asp = chart.aspects.filter(a => a.kind === 'major' && (sig.has(a.a) || sig.has(a.b)) && a.orb <= 5).slice(0, 6).map(a => aspectLine(a, l));
  const rel = (events || []).filter(e => e.type === 'aspect' && (sig.has(e.planet) || sig.has(e.target) || (cfg.angles || []).includes(e.target) || hs.some(h => h.house === chart.points[e.target]?.house)) && !(e.planet === 'Moon')).slice(0, 40);
  const good = rel.filter(e => ['harmonious', 'fusion'].includes(aspTone(e.aspect)) && ['Jupiter', 'Venus', 'Sun'].includes(e.planet)).slice(0, 4);
  const hard = rel.filter(e => aspTone(e.aspect) === 'tense' && ['Saturn', 'Mars', 'Pluto', 'Uranus', 'Neptune'].includes(e.planet)).slice(0, 4);
  return { topic, title: cfg.title[L(l)], tendency: { score: +score.toFixed(1), label: verdict(score, l) }, houses: hs, significators: pl, lots, aspects: asp,
    opportunities: good.map(e => eventReading(e, chart, l)), cautions: hard.map(e => eventReading(e, chart, l)), disclaimer: DISCLAIMER[L(l)] };
}

/* ---------- رویدادهای زمانی ---------- */
const PERIOD_NOTE = { fa: { Pluto: 'اثری بسیار کند و عمیق (ماه‌ها تا سال‌ها)', Neptune: 'اثری کند و محو (ماه‌ها)', Uranus: 'اثری ناگهانی و پرنوسان (ماه‌ها)', Saturn: 'اثری سنجیده و طولانی (هفته‌ها تا ماه‌ها)', Jupiter: 'اثری گسترشی (هفته‌ها)', Mars: 'اثری کوتاه و پرانرژی (چند روز)', Sun: 'اثری کوتاه (۱–۲ روز)', Venus: 'اثری کوتاه (۱–۲ روز)', Mercury: 'اثری کوتاه (۱–۲ روز)', Moon: 'اثری بسیار کوتاه (چند ساعت)' },
  en: { Pluto: 'very slow, deep influence (months to years)', Neptune: 'slow, diffuse influence (months)', Uranus: 'sudden, volatile influence (months)', Saturn: 'measured, long influence (weeks to months)', Jupiter: 'expansive influence (weeks)', Mars: 'short, energetic influence (days)', Sun: 'brief (1–2 days)', Venus: 'brief (1–2 days)', Mercury: 'brief (1–2 days)', Moon: 'very brief (hours)' } };
const TONE = { fa: { harmonious: 'فضایی حمایتگر و روان', tense: 'فضایی پرفشار که باید با احتیاط و صبر مدیریت شود', fusion: 'ترکیب و تمرکز شدید انرژی', subtle: 'اثری ظریف' }, en: { harmonious: 'a supportive, flowing atmosphere', tense: 'a pressured atmosphere to handle with care and patience', fusion: 'a strong merging and focus of energy', subtle: 'a subtle influence' } };
export function eventReading(e, natal, l) {
  const fa = L(l) === 'fa', date = new Date(e.ms).toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  if (e.type === 'aspect') {
    const tp = natal?.points[e.target], house = tp ? tp.house : e.target === 'Asc' ? 1 : e.target === 'MC' ? 10 : null;
    const t = aspTone(e.aspect);
    return { type: e.type, ms: e.ms, date, planet: e.planet, target: e.target, aspect: e.aspect, tone: t, retro: e.retro, weight: eventWeight(e),
      text: fa ? `${nm(e.planet, l)}${e.retro ? ' (رجعتی)' : ''} ${an(e.aspect, l)} ${nm(e.target, l)} تولد: ${FN.fa[e.planet]} با ${FN.fa[e.target] || e.target} ${ASPT.fa[e.aspect]}. این یعنی ${TONE.fa[t]}${house ? ` در حوزهٔ «${HS.fa[house - 1]}»` : ''}. ${PERIOD_NOTE.fa[e.planet]}.`
               : `${nm(e.planet, l)}${e.retro ? ' (retrograde)' : ''} ${e.aspect} natal ${nm(e.target, l)}: ${FN.en[e.planet]} with ${FN.en[e.target] || e.target} ${ASPT.en[e.aspect]}. Expect ${TONE.en[t]}${house ? ` around “${HS.en[house - 1]}”` : ''}. ${PERIOD_NOTE.en[e.planet]}.` };
  }
  if (e.type === 'ingress') return { type: e.type, ms: e.ms, date, weight: ['Pluto', 'Neptune', 'Uranus', 'Saturn', 'Jupiter'].includes(e.planet) ? 5 : 1, text: fa ? `${nm(e.planet, l)} وارد ${sg(e.sign, l)} می‌شود${e.retro ? ' (رجعتی)' : ''}: موضوع ${FN.fa[e.planet]} سبک ${STY.fa[e.sign]} می‌گیرد.${natal ? ` در چارت شما این برج با خانهٔ ${houseOfSign(natal, e.sign)} («${HS.fa[houseOfSign(natal, e.sign) - 1]}») مرتبط است.` : ''}` : `${nm(e.planet, l)} enters ${e.sign}${e.retro ? ' (retrograde)' : ''}: ${FN.en[e.planet]} takes on a ${STY.en[e.sign]} style.${natal ? ` In your chart this sign relates to house ${houseOfSign(natal, e.sign)} (“${HS.en[houseOfSign(natal, e.sign) - 1]}”).` : ''}` };
  if (e.type === 'station') return { type: e.type, ms: e.ms, date, weight: 4, text: fa ? `${nm(e.planet, l)} در ${sg(e.sign, l)} ${e.pretty} ${e.direction === 'retrograde' ? 'رجعت می‌کند: بازبینی، تأخیر و بازگشت موضوعات ' : 'مستقیم می‌شود: رفع انسداد و حرکت رو به جلو در '}${FN.fa[e.planet]}.` : `${nm(e.planet, l)} stations ${e.direction} in ${e.sign} ${e.pretty}: ${e.direction === 'retrograde' ? 'review, delays and revisiting themes of' : 'release and forward movement in'} ${FN.en[e.planet]}.` };
  if (e.type === 'lunation') { const ph = { New: ['ماه نو', 'New Moon', 'آغاز و نیت‌گذاری', 'beginnings and intentions'], Full: ['ماه کامل', 'Full Moon', 'اوج، آشکارشدن و تکمیل', 'culmination, revelation and completion'], FirstQuarter: ['تربیع اول', 'First Quarter', 'تصمیم و عمل', 'decision and action'], LastQuarter: ['تربیع آخر', 'Last Quarter', 'بازنگری و رهاسازی', 'review and release'] }[e.phase];
    return { type: e.type, ms: e.ms, date, weight: 2, text: fa ? `${ph[0]} در ${sg(e.sign, l)} ${e.pretty}: ${ph[2]}.` : `${ph[1]} in ${e.sign} ${e.pretty}: ${ph[3]}.` }; }
  if (e.type === 'eclipse') return { type: e.type, ms: e.ms, date, weight: 6, text: fa ? `${e.kind === 'solar' ? 'خورشیدگرفتگی' : 'ماه‌گرفتگی'} (${e.subtype}) در ${sg(e.sign, l)} ${e.pretty}: نقطهٔ عطف و تغییر موضوعاتی که با این برج و خانهٔ مربوطه گره دارند؛ اثر تا حدود ۶ ماه ادامه دارد.` : `${e.kind === 'solar' ? 'Solar' : 'Lunar'} eclipse (${e.subtype}) in ${e.sign} ${e.pretty}: a turning point for themes tied to this sign and its house; effects last up to ~6 months.` };
  if (e.type === 'slowAspect') return { type: e.type, ms: e.ms, date, weight: 6, text: mundaneAspect(e.a, e.b, e.aspect, l) };
  return { type: e.type, ms: e.ms, date, text: '' };
}
const houseOfSign = (natal, sign) => { const i = SIGNS.indexOf(sign); return natal.cusps.findIndex(c => SIGNS.indexOf(c.sign) === i) + 1 || natal.points.Sun.house; };
function eventWeight(e) { const pw = { Pluto: 5, Neptune: 3.5, Uranus: 4, Saturn: 5, Jupiter: 4, Mars: 3, Sun: 2.5, Venus: 2, Mercury: 2, Moon: 0.5 }[e.planet] || 1; const tw = ['Sun', 'Moon', 'Asc', 'MC'].includes(e.target) ? 2 : ['Venus', 'Mars', 'Mercury', 'Jupiter', 'Saturn'].includes(e.target) ? 1.3 : 1; return +(pw * tw * (e.aspect === 'conjunction' || e.aspect === 'opposition' || e.aspect === 'square' ? 1.2 : 1)).toFixed(2); }

export function forecastReading(natal, events, period, l) {
  const fa = L(l) === 'fa', head = { daily: ['پیش‌بینی روزانه', 'Daily forecast'], weekly: ['پیش‌بینی هفتگی', 'Weekly forecast'], monthly: ['پیش‌بینی ماهانه', 'Monthly forecast'], yearly: ['پیش‌بینی سالانه', 'Yearly forecast'] }[period];
  const lim = { daily: 8, weekly: 12, monthly: 16, yearly: 26 }[period];
  const read = events.map(e => eventReading(e, natal, l));
  const asp = read.filter(e => e.type === 'aspect' && e.planet !== 'Moon' || (period === 'daily' && e.type === 'aspect'));
  const main = [...asp].sort((a, b) => b.weight - a.weight).slice(0, lim);
  const ordered = [...main, ...read.filter(e => e.type !== 'aspect' && (e.weight >= (period === 'daily' ? 1 : 2)))].sort((a, b) => a.ms - b.ms).slice(0, lim + 12);
  let sup = 0, ten = 0; for (const e of main) { if (e.tone === 'harmonious') sup += e.weight; else if (e.tone === 'tense') ten += e.weight; else sup += e.weight * .3, ten += e.weight * .3; }
  const tot = sup + ten || 1, s = Math.round(sup / tot * 100);
  const top = main.slice(0, 3);
  const summary = fa ? `${s >= 60 ? 'فضای غالب حمایتگر و فرصت‌ساز است.' : s <= 40 ? 'فضای غالب پرفشار است؛ احتیاط، صبر و برنامه‌ریزی توصیه می‌شود.' : 'فضا آمیخته است: هم فرصت و هم چالش.'} مهم‌ترین عوامل: ${top.map(x => `${nm(x.planet, l)} ${an(x.aspect, l)} ${nm(x.target, l)}`).join('، ') || '—'}.`
    : `${s >= 60 ? 'The prevailing atmosphere is supportive.' : s <= 40 ? 'The prevailing atmosphere is pressured; caution, patience and planning are advised.' : 'Mixed atmosphere: both opportunity and challenge.'} Key factors: ${top.map(x => `${nm(x.planet, l)} ${x.aspect} ${nm(x.target, l)}`).join(', ') || '—'}.`;
  return { title: head[fa ? 0 : 1], summary, tendency: { supportive: s, challenging: 100 - s }, events: ordered, disclaimer: DISCLAIMER[L(l)] };
}

/* ---------- تحلیل رویدادهای جهانی ---------- */
const SLOW_MEANING = { fa: { Saturn: 'دولت‌ها، بانک‌ها، قانون، محدودیت و بدهی', Jupiter: 'بازارها، خوش‌بینی، حقوق و گسترش', Uranus: 'فناوری، شورش، تغییر ناگهانی و ارزهای دیجیتال', Neptune: 'نفت، ارز، رسانه، توهم و بحران‌های پنهان', Pluto: 'قدرت، بدهی، ساختارهای کهن و دگرگونی سیاسی', Mars: 'جنگ، درگیری و انرژی‌های نظامی', Venus: 'ارزش پول، تجارت لوکس و دیپلماسی', Mercury: 'تجارت، ارتباطات، توافق و حمل‌ونقل', Sun: 'رهبران و حاکمیت', Moon: 'مردم و احساسات عمومی' },
  en: { Saturn: 'governments, banks, law, restriction and debt', Jupiter: 'markets, optimism, courts and expansion', Uranus: 'technology, rebellion, sudden change and crypto', Neptune: 'oil, currency, media, illusion and hidden crises', Pluto: 'power, debt, old structures and political transformation', Mars: 'war, conflict and military energy', Venus: 'currency value, luxury trade and diplomacy', Mercury: 'trade, communication, agreements and transport', Sun: 'leaders and sovereignty', Moon: 'the public and mass mood' } };
export function mundaneAspect(a, b, asp, l) {
  const fa = L(l) === 'fa', t = aspTone(asp);
  return fa ? `${nm(a, l)} ${an(asp, l)} ${nm(b, l)}: برخورد حوزهٔ «${SLOW_MEANING.fa[a]}» با «${SLOW_MEANING.fa[b]}». ${t === 'tense' ? 'در سطح جهانی معمولاً با تنش، بازتنظیم قدرت و فشار اقتصادی/سیاسی همراه است.' : t === 'harmonious' ? 'معمولاً همکاری، ثبات نسبی و فرصت‌های ساختاری را نشان می‌دهد.' : 'آغاز یک چرخهٔ جدید در این حوزه‌ها را نشان می‌دهد.'}`
    : `${nm(a, l)} ${asp} ${nm(b, l)}: “${SLOW_MEANING.en[a]}” meets “${SLOW_MEANING.en[b]}”. ${t === 'tense' ? 'Globally this often brings tension, power realignment and economic/political pressure.' : t === 'harmonious' ? 'This usually signals cooperation, relative stability and structural opportunity.' : 'This marks the start of a new cycle in these domains.'}`;
}
export function mundaneReading(chart, title, l) {
  const fa = L(l) === 'fa', P = chart.points, notes = [];
  const slow = ['Saturn', 'Jupiter', 'Uranus', 'Neptune', 'Pluto', 'Mars'];
  for (const a of chart.aspects.filter(x => x.kind === 'major' && slow.includes(x.a) && slow.includes(x.b) && x.orb <= 5)) notes.push(mundaneAspect(a.a, a.b, a.aspect, l) + (fa ? ` (فاصله ${a.orb}°)` : ` (orb ${a.orb}°)`));
  const rx = BODIES.filter(b => P[b].retro);
  const lead = [{ fa: 'رهبری و حاکمیت: ', en: 'Leadership: ' }, 'Sun'], pub = 'Moon';
  const sc = x => strength(chart, x);
  const sectors = { economy: ['Jupiter', 'Saturn', 'Venus'], conflict: ['Mars', 'Pluto', 'Uranus'], leadership: ['Sun', 'Saturn'], publicMood: ['Moon', 'Venus'] };
  const out = {};
  for (const [k, ps] of Object.entries(sectors)) { const s = ps.reduce((a, p) => a + strength(chart, p), 0) / ps.length; out[k] = { score: +s.toFixed(1), label: verdict(s, l) }; }
  return { title, moonPhase: chart.moonPhase, retrogrades: rx, aspects: notes, sectors: out,
    summary: fa ? `${rx.length >= 4 ? `${rx.length} سیاره رجعتی‌اند: دوران بازبینی و کندی گسترده. ` : ''}فاز ماه ${chart.moonPhase.name} (${chart.moonPhase.illumination}% روشنایی). ${notes.length ? 'پیکربندی‌های مهم میان سیارات کند در زیر آمده است.' : 'زاویهٔ دقیق مهمی میان سیارات کند وجود ندارد.'}`
                : `${rx.length >= 4 ? `${rx.length} planets are retrograde: a widespread period of review and slowdown. ` : ''}Moon phase ${chart.moonPhase.name} (${chart.moonPhase.illumination}% illuminated). ${notes.length ? 'Key configurations between slow planets are listed below.' : 'No tight aspect between slow planets.'}`,
    disclaimer: DISCLAIMER[L(l)] };
}

/* ---------- سیناستری ---------- */
export function synastryReading(syn, nameA, nameB, l) {
  const fa = L(l) === 'fa', s = syn.scores, labels = { emotional: ['هماهنگی عاطفی', 'Emotional harmony'], romance: ['جاذبه و عاشقی', 'Romance and attraction'], communication: ['ارتباط و تفاهم', 'Communication'], stability: ['پایداری و تعهد', 'Stability and commitment'], overall: ['امتیاز کلی', 'Overall'] };
  const top = syn.aspects.filter(a => ['Sun', 'Moon', 'Venus', 'Mars', 'Asc', 'Saturn'].includes(a.a) && ['Sun', 'Moon', 'Venus', 'Mars', 'Asc', 'Saturn'].includes(a.b)).slice(0, 10);
  const lines = top.map(a => fa ? `${nm(a.a, l)} ${nameA} ${an(a.aspect, l)} ${nm(a.b, l)} ${nameB} (${a.orb}°): ${FN.fa[a.a]} با ${FN.fa[a.b]} ${ASPT.fa[a.aspect]}.` : `${nameA}'s ${nm(a.a, l)} ${a.aspect} ${nameB}'s ${nm(a.b, l)} (${a.orb}°): ${FN.en[a.a]} with ${FN.en[a.b]} ${ASPT.en[a.aspect]}.`);
  return { scores: Object.entries(s).map(([k, v]) => ({ key: k, label: labels[k][fa ? 0 : 1], value: v })), aspects: lines,
    summary: fa ? `امتیاز کلی سازگاری نمادین ${s.overall}٪ است؛ قوی‌ترین بعد «${labels[Object.entries(s).filter(([k]) => k !== 'overall').sort((a, b) => b[1] - a[1])[0][0]][0]}» و ضعیف‌ترین «${labels[Object.entries(s).filter(([k]) => k !== 'overall').sort((a, b) => a[1] - b[1])[0][0]][0]}» است. تنش‌ها لزوماً ناسازگاری نیستند؛ نشان می‌دهند کجا باید آگاهانه‌تر رفتار کرد.`
                : `Overall symbolic compatibility is ${s.overall}%; strongest dimension: ${labels[Object.entries(s).filter(([k]) => k !== 'overall').sort((a, b) => b[1] - a[1])[0][0]][1]}, weakest: ${labels[Object.entries(s).filter(([k]) => k !== 'overall').sort((a, b) => a[1] - b[1])[0][0]][1]}. Tension is not incompatibility; it shows where to act consciously.`,
    disclaimer: DISCLAIMER[L(l)] };
}

export const aboutText = l => (L(l) === 'fa' ? 'من ASTRA هستم؛ پلتفرم آسترولوژی که توسط رضا رسام برنامه‌نویسی شده است. محاسبات نجومی من واقعی و جدا از تفسیر است.' : 'I am ASTRA, an astrology platform programmed by Reza Rassam. My astronomical calculations are real and separate from interpretation.');
export const profectionText = (p, l) => L(l) === 'fa' ? `سال پیشروی ${p.age} به خانهٔ ${p.house} («${HS.fa[p.house - 1]}») می‌رسد؛ حاکم سال ${nm(p.lordOfYear, l)} در ${sg(p.lordPlacement.sign, l)} خانهٔ ${p.lordPlacement.house} است. موضوعات این خانه محور سال هستند.` : `Profected year ${p.age} falls on house ${p.house} (“${HS.en[p.house - 1]}”); the lord of the year ${nm(p.lordOfYear, l)} is in ${p.lordPlacement.sign}, house ${p.lordPlacement.house}. Themes of that house dominate the year.`;
