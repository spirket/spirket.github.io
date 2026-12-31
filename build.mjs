import { guideUrl } from './src/guide.mjs';
import { resolvePackage } from './src/npm.mjs';
// Writes the site into dist/ from site.json and packages.json. Run it with: npm run build
import { categories, nav, packagist, toastDemo, ecosystems, discover, hubRoutes } from './src/hub.mjs';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('./', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

export const site = JSON.parse(read('site.json'));
export const packages = JSON.parse(read('packages.json'));
// A browser keeps a stylesheet for a while. Its address changes with its source, so a new page never gets an old stylesheet.
const version = createHash('sha1').update(['build.mjs', 'src/style.css', 'src/site.js'].map(read).join('')).digest('hex').slice(0, 8);

const languages = ['en', 'fa'];
const origin = site.domain ? `https://${site.domain}` : site.url;
const prefix = { en: '', fa: '/fa' };
const locale = { en: 'en_US', fa: 'fa_IR' };

const escape = (text) =>
  String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const each = (items, render) => items.map(render).join('');
const number = (n, lang) => new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en').format(n);
const count = (n, t, lang) => (n === 1 ? t.catalog.one : t.catalog.many).replace('{n}', number(n, lang));
// Featured packages come first. Inside each group the order is that of packages.json, as in the picker.
// The pages of each package's documentation, in the groups of its own menu.
const guides = JSON.parse(read('guides.json'));
const glyphs = {
  flow: '<rect x="8.5" y="3" width="7" height="5" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/><path d="m17.5 15 3.5 3.5-3.5 3.5-3.5-3.5zM12 8v4M6.5 16v-4h11v3"/>',
  tour: '<path d="m5 3 15 11-7 1-3 6L5 3Z"/><path d="M15 5V2m3 5 3-3m-2 6h3"/>',
  toast: '<path d="M3 10 21 3l-7 18-4-7-7-4zm7 4L21 3"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  slug: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>',
  message: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  receipt: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
  cards: '<rect x="2.5" y="4" width="13" height="9" rx="1.5"/><rect x="8.5" y="11" width="13" height="9" rx="1.5"/><path d="M19 5.5v3m0 0-1.5-1.5M19 8.5 20.5 7M5 18.5v-3m0 0 1.5 1.5M5 15.5 3.5 17"/>',
};
const drawing = (pkg) => glyphs[pkg.glyph ?? pkg.picture] ?? '<path d="M12 3 3 8v8l9 5 9-5V8z"/><path d="m3 8 9 5 9-5M12 13v8"/>';
const glyph = (pkg, size = 'h-6 w-6') => `<svg class="${size} shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawing(pkg)}</svg>`;
const ordered = (pkgs) => [...pkgs].sort((a, b) => !!b.featured - !!a.featured);
const packagePath = (pkg, lang) => `${prefix[lang]}/packages/${pkg.name}/`;

const primary = 'inline-flex min-h-13 items-center justify-center rounded-lg bg-lamp px-6 py-2 text-center text-lg leading-snug font-bold text-night transition-colors duration-150 hover:bg-pine';
const ghost = 'inline-flex min-h-13 items-center justify-center rounded-lg px-5 py-2 text-center font-semibold leading-snug text-white ring-1 ring-foam/30 transition-colors duration-150 hover:text-lamp hover:ring-lamp/60';
const link = 'inline-flex min-h-11 items-center font-semibold underline decoration-1 underline-offset-[6px] transition-colors duration-150 hover:text-lamp';
const plain = 'inline-flex min-h-11 items-center font-medium transition-colors duration-150 hover:text-lamp';
const facet = 'rounded-2xl bg-white/[.035] p-6 ring-1 ring-foam/10';
const chip = 'rounded-md bg-night/60 px-2.5 py-1 text-sm font-semibold text-foam ring-1 ring-foam/15';
const glow = 'bg-[radial-gradient(55%_34%_at_22%_36%,var(--color-glow),transparent),linear-gradient(to_bottom,var(--color-night),var(--color-deep)_18%,var(--color-deep)_78%,var(--color-night))] rtl:bg-[radial-gradient(55%_34%_at_78%_36%,var(--color-glow),transparent),linear-gradient(to_bottom,var(--color-night),var(--color-deep)_18%,var(--color-deep)_78%,var(--color-night))]';

const mark = `<svg class="h-9 w-9 shrink-0" viewBox="0 0 32 32" aria-hidden="true"><path d="M5 3v10c0 8 3 13 8 15M27 3v10c0 8-3 13-8 15" fill="none" stroke="currentColor" stroke-width="4.5"/><path d="M13.75 7h4.5v13h-4.5z" fill="#ff9d45"/></svg>`;
const brand = (t, lang) =>
  `<a class="flex min-h-11 items-center gap-2 text-pine sm:gap-3" href="${prefix[lang]}/">${mark}<span class="poster text-3xl sm:text-4xl ltr:font-[Big_Shoulders_Stencil]">${escape(t.brand)}</span></a>`;

// Small flags for the language switch. The language's name always stands beside its flag.
const flags = {
  fa: `<svg class="h-4 w-6 shrink-0 rounded-[3px] ring-1 ring-white/25" viewBox="0 0 24 16" aria-hidden="true"><path fill="#239f40" d="M0 0h24v5.4H0z"/><path fill="#fff" d="M0 5.4h24v5.2H0z"/><path fill="#da0000" d="M0 10.6h24V16H0z"/><circle cx="12" cy="8" r="1.5" fill="#da0000"/></svg>`,
  en: `<svg class="h-4 w-6 shrink-0 rounded-[3px] ring-1 ring-white/25" viewBox="0 0 24 16" aria-hidden="true"><path fill="#012169" d="M0 0h24v16H0z"/><path stroke="#fff" stroke-width="3.2" d="m0 0 24 16M24 0 0 16"/><path stroke="#c8102e" stroke-width="1.3" d="m0 0 24 16M24 0 0 16"/><path stroke="#fff" stroke-width="5.4" d="M12 0v16M0 8h24"/><path stroke="#c8102e" stroke-width="3.2" d="M12 0v16M0 8h24"/></svg>`,
};
const languageName = { fa: 'فارسی', en: 'English' };
const languageLink = (other, name = '') => `${flags[other]}<span class="${name}">${languageName[other]}</span>`;

// The button under a picture that shows its next state. It is quieter than the page's own buttons.
const again = 'inline-flex min-h-11 items-center gap-2.5 rounded-full px-5 font-semibold text-pine ring-1 ring-foam/30 transition-colors duration-150 hover:bg-pine hover:text-night hover:ring-pine';
const cycle = '<svg class="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.5 10a6.5 6.5 0 1 1-2-4.7M16.5 3.5v3h-3"/></svg>';

// Pictures that a package can ask for by name with "picture" in packages.json.
const pictures = {
  flow: (t, pkg) => {
    const fa = t === site.text.fa;
    return `<a class="block overflow-hidden rounded-2xl bg-night" href="${pkg.docs[fa ? 'fa' : 'en']}${pkg.playground}">
      <img class="block w-full" src="/package-media/flow${fa ? '-fa' : ''}.png" loading="lazy" width="1984" height="1134" alt="${fa ? 'فلوچارت درخواستی که تا تایید شدن برای بازبینی برمی‌گردد' : 'Flowchart of a request that goes back for review until it is approved'}">
      <span class="block px-5 py-4 font-bold text-lamp">${fa ? 'ویرایش همین نمودار ←' : 'Edit this diagram →'}</span>
    </a>`;
  },
  cardface: (t, pkg) => {
    const fa = t === site.text.fa;
    return `<a class="block overflow-hidden rounded-2xl bg-night" href="${pkg.docs[fa ? 'fa' : 'en']}${pkg.playground}">
      <img class="block w-full" src="/package-media/cardface.png" loading="lazy" width="1280" height="850" alt="${fa ? 'کارت بانک‌ها و شبکه‌های کشورهای مختلف' : 'Cards of banks and networks from many countries'}">
      <span class="block px-5 py-4 font-bold text-lamp">${fa ? 'شماره‌ی یک کارت را امتحان کنید ←' : 'Try a card number →'}</span>
    </a>`;
  },
  tour: (t, pkg) => {
    const fa = t === site.text.fa;
    const preview = 'https://raw.githubusercontent.com/spirket/tour/main/site/tour';
    return `<a class="block overflow-hidden rounded-2xl bg-night" href="${pkg.docs[fa ? 'fa' : 'en']}#play">
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcset="${preview}.png">
        <img class="block w-full" src="${preview}.gif" loading="lazy" width="660" height="522" alt="${fa ? 'تور تعاملی روی نقشه با انتخاب مسیر و ذخیرهٔ مقصد' : 'Map tour with interactive route and save controls'}">
      </picture>
      <span class="block px-5 py-4 font-bold text-lamp">${fa ? 'باز کردن نقشه ←' : 'Try the map →'}</span>
    </a>`;
  },
  datewheel: (t, pkg) => {
    const fa = t === site.text.fa;
    const lang = fa ? 'fa' : 'en';
    const month = fa ? 'دی ۱۴۰۵' : 'December 2026';
    const weekdays = fa ? ['ش','ی','د','س','چ','پ','ج'] : ['Su','Mo','Tu','We','Th','Fr','Sa'];
    // Both example months begin on Tuesday. Persian weeks start on Saturday.
    const offset = fa ? 3 : 2;
    const days = Array.from({ length: fa ? 30 : 31 }, (_, i) => i + 1);
    return `<section class="range-demo" aria-label="${fa ? 'انتخاب بازه' : 'Pick a date range'}">
      <header>
        <svg width="66" height="62" viewBox="0 0 78 72" aria-hidden="true">
          <g transform="rotate(-9 35 35)">
            <rect x="7" y="16" width="54" height="48" rx="9" fill="#caa872"/>
            <rect x="7" y="12" width="54" height="49" rx="9" fill="#fff2cd" stroke="#dfc18d" stroke-width="2"/>
            <path fill="#669453" d="M6 28v-8q0-9 10-9h36q10 0 10 9v8Z"/>
            <path d="M21 7v10M46 7v10" stroke="#214b2e" stroke-width="6" stroke-linecap="round"/>
            <path d="M17 37h7m6 0h7m6 0h7M17 48h7m6 0h7" stroke="#ddb876" stroke-width="6"/>
          </g>
          <path fill="#60924c" d="M42 63Q42 41 74 35Q71 62 42 63"/>
          <path d="M37 69 65 44" stroke="#345f33" stroke-width="2.5"/>
          <path fill="#ed981f" d="m67 1 2.5 8L77 12l-7.5 2L67 23l-2-9-8-2 8-3Z"/>
        </svg>
        <div><strong>${month}</strong><output aria-live="polite">${fa ? '۸ تا ۱۴ دی' : 'Dec 8 – Dec 14'}</output></div>
      </header>
      <div class="range-days">
        ${each(weekdays, label => `<span aria-hidden="true">${label}</span>`)}
        ${'<i></i>'.repeat(offset)}
        ${each(days, d => `<button type="button" aria-label="${fa ? number(d, lang) + ' دی' : 'Dec ' + d}" aria-pressed="${d >= 8 && d <= 14}" ${d === 8 ? 'data-start' : d === 14 ? 'data-end' : ''}><b>${number(d, lang)}</b></button>`)}
      </div>
      <a href="${pkg.docs[lang]}${pkg.playground}">${fa ? 'باز کردن آزمایشگاه' : 'Open playground'} <span aria-hidden="true">${fa ? '←' : '→'}</span></a>
    </section>`;
  },
  toast: t => toastDemo(t === site.text.fa ? 'fa' : 'en'),
  calendar: (t) => `
        <div>
          <div class="calendar mx-auto w-full max-w-[340px]" data-calendar dir="rtl">
            <div class="relative z-10 flex h-11 items-center justify-around rounded-t-lg bg-print px-16" aria-hidden="true">
              <i class="h-3.5 w-3.5 rounded-full bg-night"></i><i class="h-3.5 w-3.5 rounded-full bg-night"></i>
            </div>
            <div class="stack relative rounded-b-md">
              <div class="leaf group flex flex-col items-center px-6 pt-5 pb-6 text-night" data-leaf>
                <p class="font-[Lalezar] text-3xl" data-weekday lang="fa"></p>
                <p class="font-[Lalezar] text-[clamp(150px,38vw,200px)] leading-[.86] group-data-friday:text-print" data-day lang="fa"></p>
                <p class="font-[Lalezar] text-3xl" data-month lang="fa"></p>
                <p class="mt-1 text-night/75" data-gregorian lang="en" dir="ltr"></p>
              </div>
            </div>
          </div>
          <div class="relative mt-9 flex flex-col items-center gap-2">
            <button type="button" class="${again}" data-tear>${cycle}${escape(t.calendar.tear)}</button>
            <button type="button" class="${link} disabled:hidden" data-today disabled>${escape(t.calendar.today)}</button>
          </div>
        </div>`,
  receipt: (t) => {
    const [status, then, label] = t.receipt.states[0];
    return `
        <div class="mx-auto w-full max-w-[340px]" data-receipt="${escape(JSON.stringify(t.receipt.states))}">
          <p class="text-balance font-bold text-pine">${escape(t.receipt.title)}</p>
          <div class="slip mt-4">
            <div class="receipt rounded-t-2xl bg-paper px-6 pt-5 pb-9 text-night">
              <p class="flex items-center gap-3">
                <img class="h-10 w-10 shrink-0 rounded-lg bg-[#fff] object-contain p-1 ring-1 ring-night/10" src="/assets/images/supports/zarinpal.webp" width="40" height="40" alt="">
                <span class="min-w-0"><strong class="block leading-snug">${escape(t.receipt.gatewayName)}</strong><code class="block font-mono text-xs text-night/60 rtl:text-right" dir="ltr">${escape(t.receipt.gateway)}</code></span>
              </p>
              <p class="mt-5 text-sm text-night/65">${escape(t.receipt.amountLabel)}</p>
              <p class="persian mt-0.5 text-[28px] leading-tight font-black">${escape(t.receipt.amount)}</p>
              <dl class="mt-5 grid gap-4 border-t border-dashed border-night/25 pt-5" aria-live="polite">
                <div class="flex items-center justify-between gap-3"><dt class="text-sm text-night/65">${escape(t.receipt.status)}</dt><dd class="badge inline-flex min-h-8 items-center gap-2 rounded-full ps-2.5 pe-3 text-sm font-bold" data-receipt-badge data-state="${escape(status)}"><i class="h-2 w-2 rounded-full bg-current" aria-hidden="true"></i><span data-receipt-label>${escape(label)}</span><code class="font-mono text-xs font-medium opacity-75" dir="ltr" data-receipt-status>${escape(status)}</code></dd></div>
                <div><dt class="text-sm text-night/65">${escape(t.receipt.then)}</dt><dd class="mt-1.5 flex min-h-[4.25rem] items-center rounded-xl bg-night/[.06] px-4 py-2.5 leading-snug font-bold" data-receipt-then>${escape(then)}</dd></div>
              </dl>
            </div>
          </div>
          <p class="mt-7 text-center"><button type="button" class="${again}" data-receipt-next>${cycle}${escape(t.receipt.next)}</button></p>
        </div>`;
  },
  transfer: (t) => {
    const [head, tail, tomans, plus] = t.transfer.states[0];
    return `
        <div class="mx-auto w-full max-w-[340px]" data-transfer="${escape(JSON.stringify(t.transfer.states))}" data-equals="${escape(t.transfer.equals)}" data-order="${escape(t.transfer.order)}">
          <p class="flex items-baseline justify-between gap-4"><span class="text-balance font-bold text-pine">${escape(t.transfer.title)}</span><span class="shrink-0 text-sm text-foam"><strong class="persian me-1.5 text-xl font-black text-pine">${escape(t.transfer.time)}</strong>${escape(t.transfer.left)}</span></p>
          <div class="mt-3 h-1 overflow-hidden rounded-full bg-foam/20" aria-hidden="true"><i class="block h-full w-[96%] rounded-full bg-pine"></i></div>
          <div class="slip mt-4">
            <div class="receipt bg-paper px-6 pt-5 pb-9 text-night" aria-live="polite">
              <p class="text-sm font-medium">${escape(t.transfer.exact)}</p>
              <p class="persian mt-1 flex items-baseline gap-2.5 text-[40px] leading-tight font-black"><span dir="ltr"><span data-transfer-head>${escape(head)}</span><span class="text-[#b4530a] underline decoration-[3px] underline-offset-[7px]" data-transfer-tail>${escape(tail)}</span></span><span class="text-base font-bold">${escape(t.transfer.unit)}</span></p>
              <p class="mt-1.5 text-sm text-night/65" data-transfer-equals>${escape(t.transfer.equals.replace('{t}', tomans))}</p>
              <p class="mt-1 text-sm text-night/65" data-transfer-order>${escape(t.transfer.order.replace('{n}', plus))}</p>
              <p class="mt-3 text-sm leading-relaxed font-bold text-[#b4530a]">${escape(t.transfer.warn)}</p>
              <div class="mt-5 flex items-center justify-between gap-3 border-t border-dashed border-night/25 pt-5">
                <p class="min-w-0"><span class="block text-sm text-night/65">${escape(t.transfer.holder)}</span><strong class="persian mt-0.5 block text-lg font-black whitespace-nowrap" dir="ltr">${escape(t.transfer.card)}</strong></p>
                <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-night text-paper" aria-hidden="true"><svg class="h-4.5 w-4.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 7V3h10v10h-4M3 7h10v10H3z"/></svg></span>
              </div>
            </div>
          </div>
          <p class="mt-7 text-center"><button type="button" class="${again}" data-transfer-next>${cycle}${escape(t.transfer.next)}</button></p>
        </div>`;
  },
  message: (t) => {
    const row = (id, name, part, value, kind) => `
            <li class="flex min-h-14 items-center gap-3 rounded-xl bg-night px-3 py-2 ring-1 ring-foam/15"><img class="h-9 w-9 shrink-0 rounded-lg bg-[#fff] object-contain p-1" src="/assets/images/supports/${id}.webp" width="36" height="36" alt=""><span class="min-w-0"><strong class="block text-[15px] leading-snug text-white">${escape(name)}</strong><code class="block font-mono text-xs text-foam/80 rtl:text-right" dir="ltr">${id}</code></span><span class="state ms-auto inline-flex items-center gap-2 text-end text-sm leading-snug font-bold" ${part} data-kind="${kind}">${escape(value)}</span></li>`;
    const [first, second, result, , one, two] = t.message.states[0];
    return `
        <div class="mx-auto w-full max-w-[340px]" data-failover="${escape(JSON.stringify(t.message.states))}">
          <p class="text-balance font-bold text-pine">${escape(t.message.title)}</p>
          <div class="phone mx-auto mt-4 w-[236px] rounded-[2.4rem] border-[6px] border-[#2c3037] bg-paper px-3.5 pt-2.5 pb-2 text-night" data-failover-phone data-state="arrived" data-none="${escape(t.message.phone.none)}" data-maybe="${escape(t.message.phone.maybe)}">
            <div class="flex items-center justify-between px-2 text-[11px] font-bold" dir="ltr" aria-hidden="true"><span>9:41</span><i class="h-[18px] w-[68px] rounded-full bg-night"></i><span>5G</span></div>
            <div class="mt-3 flex items-center gap-2.5 border-b border-night/10 pb-2.5">
              <svg class="h-9 w-9 shrink-0 rounded-full bg-night/10 p-2 text-night/60" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-7 7a7 7 0 0 1 14 0H3Z"/></svg>
              <p class="min-w-0 leading-tight"><span class="block font-mono text-[13px] font-bold rtl:text-right" dir="ltr">2000500666</span><span class="block text-[11px] text-night/60">${escape(t.message.phone.sender)}</span></p>
            </div>
            <div class="relative h-[150px] pt-3.5" dir="rtl">
              <p class="bubble w-fit max-w-[92%] rounded-2xl rounded-ss-sm bg-night/10 px-3.5 py-2 font-[Vazirmatn] text-[17px] font-bold" lang="fa">کد ورود شما: 4821</p>
              <p class="note absolute inset-x-0 top-9 text-center text-sm text-night/65" data-failover-note></p>
            </div>
            <i class="mx-auto block h-1 w-24 rounded-full bg-night/25" aria-hidden="true"></i>
          </div>
          <div class="mt-6" aria-live="polite">
            <ol class="grid gap-2">${row('kavenegar', t.message.names[0], 'data-failover-first', first, one)}${row('smsir', t.message.names[1], 'data-failover-second', second, two)}
            </ol>
            <p class="mt-3 flex min-h-[3.75rem] items-center justify-center rounded-xl bg-white/[.05] px-4 py-2 text-center leading-snug font-bold text-pine" data-failover-result>${escape(result)}</p>
          </div>
          <p class="mt-6 text-center"><button type="button" class="${again}" data-failover-next>${cycle}${escape(t.message.next)}</button></p>
        </div>`;
  },
  slug: (t, pkg) => {
    const titles = [
      ['قیمت طلا در ۱۴۰۵', 'قیمت-طلا-در-1405', 'gheymat-tala-dar-1405'],
      ['آموزش برنامه‌نویسی لاراول', 'آموزش-برنامه-نویسی-لاراول', 'amoozesh-barnamenevisi-laravel'],
      ['خانۀ ما، شهرِ ما؟', 'خانه-ما-شهر-ما', 'khane-ma-shahr-ma'],
    ];
    const bar = (label, name, value, dir) => `
            <div>
              <p class="text-sm text-foam">${escape(label)}</p>
              <p class="ink mt-2 flex min-h-12 items-center gap-1 overflow-hidden rounded-full bg-night px-5 py-2 text-[15px] text-white ring-1 ring-foam/25" dir="ltr"><span class="shrink-0 font-mono text-foam/70">/blog/</span><bdi class="min-w-0 font-bold text-lamp wrap-anywhere ${dir === 'rtl' ? '' : 'font-mono'}" dir="${dir}" ${dir === 'rtl' ? 'lang="fa" ' : ''}${name}>${escape(value)}</bdi></p>
            </div>`;
    return `
        <div class="mx-auto w-full max-w-[380px]" data-slugs="${escape(JSON.stringify(titles))}" data-rules="${escape(pkg.slugs ?? '')}" data-type="${escape(t.slug.type)}" data-none="${escape(t.slug.none)}">
          <label class="block font-bold text-pine" for="${escape(pkg.name)}-title" data-slug-label>${escape(t.slug.title)}</label>
          <div class="slugfield relative mt-2">
            <input class="block h-16 w-full rounded-md border-2 border-pine/60 bg-paper pr-4 pl-12 font-[Vazirmatn] text-2xl font-bold text-night caret-print outline-none transition-colors duration-150 placeholder:font-normal placeholder:text-night/45 hover:border-pine focus:border-lamp focus:ring-4 focus:ring-lamp/35 read-only:cursor-default" id="${escape(pkg.name)}-title" type="text" lang="fa" dir="auto" value="${escape(titles[0][0])}" placeholder="${escape(t.slug.placeholder)}" readonly spellcheck="false" autocomplete="off" enterkeyhint="done" data-slug-title>
            <svg class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-night/55" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m13.5 3.5 3 3L7 16l-4 1 1-4 9.5-9.5Z"/></svg>
          </div>
          <div class="mt-7 grid gap-5" aria-live="polite">${bar(t.slug.persian, 'data-slug-persian', titles[0][1], 'rtl')}${bar(t.slug.finglish, 'data-slug-finglish', titles[0][2], 'ltr')}
          </div>
          <p class="mt-7 text-center"><button type="button" class="${again}" data-slug-next>${cycle}${escape(t.slug.next)}</button></p>
        </div>`;
  },
};

const code = (lines, under = 'max-sm:block max-sm:ps-4') =>
  each(lines, ([source, result]) => `<span class="block">${escape(source).replace(/[\u0600-\u06ff][\u0600-\u06ff\u200c -]*[\u0600-\u06ff]/g, '<bdi class="persian">$&</bdi>')}${result ? ` <span class="whitespace-nowrap text-lamp ${under}"><span class="text-foam/70">//</span> <bdi${/[\u0600-\u06ff]/.test(result) ? ' class="persian"' : ''}>${escape(result)}</bdi></span>` : ''}</span>`);

const install = (pkg, t) => {
  const entries = Object.entries(pkg.install);
  const id = (language, kind) => `${pkg.name}-${language.toLowerCase()}-${kind}`;
  return `
          <div class="ink overflow-hidden rounded-xl bg-night text-white shadow-xl ring-1 ring-foam/20">
            <div class="flex border-b border-foam/20" role="tablist" aria-label="${escape(t.language)}">${each(entries, ([language], i) => `
              <button type="button" role="tab" id="${id(language, 'tab')}" aria-controls="${id(language, 'panel')}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" class="min-h-13 flex-1 text-lg font-bold text-foam -outline-offset-4! transition-colors duration-150 hover:text-white aria-selected:bg-deep aria-selected:text-lamp">${escape(language)}</button>`)}
            </div>${pkg.ecosystem === 'javascript' ? `
            <div class="flex flex-wrap gap-1 border-b border-foam/20 px-4 py-2" dir="ltr" data-managers>
              ${each(['npm','pnpm','Yarn','Bun'], (name,i) => `<button type="button" class="rounded-lg px-3 py-2 font-semibold text-foam hover:text-white aria-pressed:bg-deep aria-pressed:text-lamp" aria-pressed="${!i}">${name}</button>`)}
            </div>` : ''}${each(entries, ([language, { command, registry, code: lines }], i) => `
            <div role="tabpanel" id="${id(language, 'panel')}" aria-labelledby="${id(language, 'tab')}"${i ? ' hidden' : ''}>
              <div class="flex items-center gap-3 border-b border-foam/20 pl-5 sm:pl-7" dir="ltr">
                <code class="min-w-0 flex-1 py-4 font-mono text-[15px] max-sm:text-sm wrap-anywhere">${command.split(' ').map((word) => `<span class="inline-block max-w-full">${escape(word)}</span>`).join(' ')}</code>
                <a class="${plain} shrink-0 text-[15px] text-foam underline decoration-1 underline-offset-[6px] max-sm:hidden" href="${escape(registry[1])}" dir="ltr">${escape(registry[0])}</a>
                <button type="button" class="min-h-14 shrink-0 px-5 font-semibold text-foam -outline-offset-4! transition-colors duration-150 hover:text-lamp sm:px-7" data-copy="${escape(command)}" data-done="${escape(t.copied)}" aria-label="${escape(`${t.copy}: ${command}`)}" aria-live="polite">${escape(t.copy)}</button>
              </div>
              <pre class="runs overflow-x-auto px-5 py-6 font-mono text-[15px] leading-8 max-sm:text-[13px] max-sm:py-5 max-sm:leading-7 sm:px-7" dir="ltr" tabindex="0" aria-label="${escape(language)}"><code>${code(lines)}</code></pre>
              <p class="border-t border-foam/15 px-5 py-1 sm:hidden" dir="ltr"><a class="${link} text-[15px] text-foam" href="${escape(registry[1])}" dir="ltr">${escape(registry[0])}</a></p>
            </div>`)}
          </div>`;
};

// The picture of a package on its stage: in its panel, and in the post that introduces it.
const stage = (pkg, lang, place = '') => {
  const t = site.text[lang];
  return `
        <div class="${place} ${pkg.picture === 'datewheel' ? '' : 'stage rounded-3xl px-5 py-7 ring-1 ring-foam/12 sm:px-7 sm:py-8'}">${pictures[pkg.picture](t, pkg)}${pkg.picture === 'calendar' ? `
          <dl class="mx-auto mt-7 grid max-w-[340px] grid-cols-2 gap-6 border-t border-foam/15 pt-6" aria-live="polite">
            <div><dt class="text-sm text-foam">${escape(t.calendar.page)}</dt><dd class="mt-1 text-lg font-bold"><bdi data-page lang="fa"></bdi></dd></div>
            <div><dt class="text-sm text-foam">${escape(t.calendar.database)}</dt><dd class="mt-1 font-mono text-lg font-bold tabular-nums rtl:text-right" data-database dir="ltr"></dd></div>
          </dl>` : ''}
        </div>`;
};

// The panel of one package: on the home page for a featured package, and at the top of its own page.
const panel = (pkg, lang, own) => {
  const t = site.text[lang];
  const h = own ? 'h1' : 'h2';
  const js = pkg.ecosystem === 'javascript';
  const registry = js && Object.values(pkg.install).find(entry => entry.registry[0] === 'npm')?.registry[1];
  return `
    <article class="relative overflow-hidden ${glow}" data-package${own ? '' : ` id="${escape(pkg.name)}" data-shown`}>${own ? `
      <nav class="shell pt-8" aria-label="${escape(t.package.breadcrumb)}">
        <ol class="flex flex-wrap items-center gap-x-3 text-foam">
          <li><a class="${plain} underline decoration-1 underline-offset-[6px]" href="${prefix[lang]}/packages/">${escape(t.catalog.title)}</a></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" lang="en" dir="ltr">${escape(pkg.name)}</li>
        </ol>
      </nav>` : ''}
      <div class="shell grid grid-cols-[minmax(0,1fr)] items-start gap-x-16 gap-y-14 pb-16 max-lg:gap-y-0 ${own ? 'pt-8 lg:pt-10' : 'pt-20 lg:pt-28'} lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:pb-20">
        <div class="max-lg:contents">
          <${h} class="text-pine max-lg:order-1">
            <span class="poster block ${pkg.name.length > 16 ? 'text-[clamp(38px,5.2vw,78px)]' : 'text-[clamp(44px,6.6vw,96px)]'} wrap-anywhere sm:whitespace-nowrap rtl:text-right" lang="en" dir="ltr">${escape(pkg.name)}</span>${pkg.heading?.[lang] ? `
            <span class="mt-3 block text-lamp ltr:text-[clamp(20px,2.1vw,28px)] ltr:leading-snug ltr:font-bold rtl:font-[Lalezar,Vazirmatn,sans-serif] rtl:text-[clamp(28px,3.4vw,44px)] rtl:leading-[1.4]">${escape(pkg.heading[lang])}</span>` : ''}
          </${h}>
          <p class="mt-5 max-w-[34em] text-xl leading-relaxed text-white max-lg:order-2">${escape(pkg.summary[lang])}</p>
          <div class="mt-8 max-lg:order-5 max-lg:mt-10">${install(pkg, t)}
          </div>
          <p class="mt-8 flex flex-wrap items-center gap-3 max-lg:order-3">${pkg.docs ? `
            <a class="${primary} max-sm:w-full" href="${escape(guideUrl(pkg, lang))}">${escape(t.docs)}</a>` : ''}${own ? pkg.docs ? `
            <a class="${ghost} max-sm:flex-1" href="${escape(pkg.docs[lang])}">${escape(t.home)}</a>` : '' : `
            <a class="${ghost} max-sm:flex-1" href="${packagePath(pkg, lang)}">${escape(t.details)}</a>`}
            ${js ? `<a class="${ghost} max-sm:flex-1" href="${escape(pkg.docs[lang])}${escape(pkg.playground ?? '#play')}">${lang === 'fa' ? 'آزمایشگاه' : 'Playground'}</a>` : ''}
            <a class="${ghost} max-sm:flex-1" href="${escape(pkg.repo ?? pkg.docs[lang])}">${js ? 'GitHub' : escape(pkg.repo ? t.source : pkg.short[lang])}</a>${registry ? `
            <a class="${ghost} max-sm:flex-1" href="${escape(registry)}" dir="ltr">npm ↗</a>` : ''}${pkg.app && pkg.docs ? `
            <a class="${ghost} max-sm:w-full" href="${escape(pkg.docs[lang])}${escape(pkg.app)}">${escape(t.app)}</a>` : ''}
          </p>
        </div>${pkg.picture ? stage(pkg, lang, 'max-lg:order-4 max-lg:mt-10') : ''}
      </div>${pkg.features ? `
      <dl class="shell grid gap-3 pb-20 sm:grid-cols-2 ${pkg.features[lang].length > 4 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} lg:pb-24">${each(pkg.features[lang], ([term, text]) => `
        <div class="${facet}"><dt class="poster text-[28px] text-pine">${escape(term)}</dt><dd class="mt-3 leading-relaxed text-[#b9bdc5]">${escape(text).replace(/(^|\s)(-\d+)/g, '$1<bdi dir="ltr">$2</bdi>')}</dd></div>`)}
      </dl>` : ''}
    </article>`;
};

// The services that a package works with, such as SMS providers: a name each, and a logo when the entry has one.
const supports = (pkg, lang) => {
  const { title, text, note, more, page, items } = pkg.supports;
  return `
    <section class="shell pb-20">
      <div class="grid gap-x-16 gap-y-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end">
        <h2 class="poster text-[clamp(40px,5vw,68px)] text-pine">${escape(title[lang])}</h2>
        <p class="max-w-[30em] text-lg leading-relaxed text-foam">${escape(text[lang])} <a class="${link}" href="${escape(pkg.docs[lang])}${escape(page)}">${escape(more[lang])}</a></p>
      </div>
      <ul class="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" data-fold="8" data-fold-label="${escape(site.text[lang].fold.replace('{n}', number(items.length, lang)))}">${each(items, ([id, en, fa, logo]) => `
        <li class="flex min-h-20 min-w-0 items-center gap-3 rounded-lg bg-deep px-4 py-3 ring-1 ring-foam/15 max-sm:min-h-16 max-sm:gap-2 max-sm:px-2.5">${logo ? `
          <img class="h-11 w-11 shrink-0 rounded-lg bg-[#fff] object-contain p-1.5 ring-1 ring-foam/15 max-sm:h-8 max-sm:w-8 max-sm:p-1" src="/assets/images/supports/${escape(logo)}" width="44" height="44" alt="" loading="lazy">` : `
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-night text-lg font-bold text-foam ring-1 ring-foam/20 max-sm:h-8 max-sm:w-8 max-sm:text-base" aria-hidden="true">${escape((lang === 'fa' ? fa : en)[0])}</span>`}
          <span class="min-w-0"><strong class="line-clamp-2 text-lg leading-snug text-white [overflow-wrap:break-word] max-sm:text-sm max-sm:leading-tight">${escape(lang === 'fa' ? fa : en)}</strong><code class="block truncate font-mono text-sm text-foam/80 rtl:text-right max-sm:text-xs" dir="ltr">${escape(id)}</code></span>
        </li>`)}
      </ul>
      <p class="mt-6 max-w-[52em] text-[15px] leading-relaxed text-foam">${escape(note[lang])}</p>
    </section>`;
};

const card = (pkg, lang) => {
  const t = site.text[lang];
  const used = Object.keys(pkg.install);
  const words = [pkg.name, pkg.summary.en, pkg.summary.fa, pkg.keywords?.en, pkg.keywords?.fa, ...used].filter(Boolean).join(' ').toLowerCase();
  return `
        <li class="[&[hidden]]:hidden" data-languages="${escape(used.join(' '))}" data-words="${escape(words)}">
          <article class="relative flex h-full flex-col rounded-2xl bg-night p-7 shadow-[0_1px_2px_rgb(6_42_49/.06),0_8px_24px_-12px_rgb(6_42_49/.18)] ring-1 ring-foam/15 transition duration-200 hover:-translate-y-1 hover:shadow-[0_2px_4px_rgb(6_42_49/.08),0_20px_40px_-16px_rgb(6_42_49/.28)] hover:ring-foam/30 has-[a:focus-visible]:ring-lamp">
            <p class="mb-5 flex items-center justify-between gap-3"><span class="grid h-12 w-12 place-items-center rounded-xl bg-glow text-lamp">${glyph(pkg)}</span>${packagist(pkg) ? `<span class="font-mono text-sm text-foam" dir="ltr" hidden data-packagist="${escape(packagist(pkg))}"><span data-version></span></span>` : ''}</p>
            <h3><a class="poster block text-[clamp(22px,1.75vw,28px)] text-pine wrap-anywhere outline-none after:absolute after:inset-0 after:rounded-xl rtl:text-right" href="${packagePath(pkg, lang)}" lang="en" dir="ltr">${escape(pkg.name)}</a></h3>${pkg.heading?.[lang] ? `
            <p class="mt-2 font-semibold text-lamp">${escape(pkg.heading[lang])}</p>` : ''}
            <p class="mt-3 max-w-[34em] flex-1 leading-relaxed text-foam">${escape(pkg.summary[lang])}</p>${pkg.features ? `
            <ul class="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[15px] text-[#b9bdc5]">${each(pkg.features[lang], ([term]) => `<li class="flex items-center gap-2"><svg class="h-4 w-4 shrink-0 text-lamp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>${escape(term)}</li>`)}</ul>` : ''}
            <p class="mt-6 flex items-center justify-between gap-x-4">
              <span class="flex flex-wrap gap-2" dir="ltr">${each(used, (language) => `<span class="${chip}">${escape(language)}</span>`)}</span>${pkg.docs ? `
              <a class="${link} relative z-10" href="${escape(guideUrl(pkg, lang))}" aria-label="${escape(`${t.guideShort}: ${pkg.name}`)}">${escape(t.guideShort)}</a>` : ''}
            </p>
          </article>
        </li>`;
};
const cards = (pkgs, lang) => `
      <ul class="grid gap-5 sm:grid-cols-2 ${pkgs.length === 3 || pkgs.length > 4 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}" data-cards>${each(ordered(pkgs), (pkg) => card(pkg, lang))}
      </ul>`;

// The catalog: search by name or keyword, and filter by language.
const catalog = (pkgs, lang) => {
  const t = site.text[lang];
  const used = [...new Set(pkgs.flatMap((pkg) => Object.keys(pkg.install)))];
  const filter = (value, label, on) => `
          <button type="button" class="min-h-13 rounded-md px-5 font-semibold text-foam ring-1 ring-foam/20 transition-colors duration-150 hover:text-white aria-pressed:bg-pine aria-pressed:text-night aria-pressed:ring-pine" data-filter="${escape(value)}" aria-pressed="${on}">${escape(label)}</button>`;
  return `
    <section class="shell pb-24" data-catalog data-one="${escape(t.catalog.one)}" data-many="${escape(t.catalog.many)}">
      <form class="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end" role="search" data-search>
        <label class="grid gap-2 font-semibold">${escape(t.catalog.search)}
          <span class="relative block">
            <svg class="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-foam" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
            <input class="min-h-13 w-full rounded-md bg-deep ps-12 pe-4 text-[17px] font-normal text-white ring-1 ring-foam/30 placeholder:text-foam/70 focus-visible:ring-lamp" type="search" name="q" placeholder="${escape(t.catalog.placeholder)}" autocomplete="off" spellcheck="false" enterkeyhint="search">
          </span>
        </label>
        <div class="flex flex-wrap gap-2" role="group" aria-label="${escape(t.catalog.filter)}">${filter('', t.catalog.all, true)}${each(used, (language) => filter(language, language, false))}
        </div>
      </form>
      <p class="mt-8 mb-5 text-foam" data-count aria-live="polite">${escape(count(pkgs.length, t, lang))}</p>${cards(pkgs, lang)}
      <div class="rounded-xl bg-deep px-7 py-12 text-center ring-1 ring-foam/15" data-empty hidden>
        <p class="text-xl">${escape(t.catalog.none)}</p>
        <p class="mt-4"><button type="button" class="${link}" data-clear>${escape(t.catalog.clear)}</button></p>
      </div>
    </section>`;
};

const header = (lang, path, own) => {
  const t = site.text[lang];
  const other = lang === 'en' ? 'fa' : 'en';
  const links = [
    [`${prefix[lang]}/packages/`, t.nav.packages],
    ...nav(lang, ['docs','playground','blog','about']),
  ];
  return `
  <a class="sr-only z-50 rounded-md bg-lamp px-5 py-3 font-bold text-night focus:not-sr-only focus:fixed! focus:top-4 focus:start-4" href="#main">${escape(t.skip)}</a>
  <header class="sticky top-0 z-40 border-b border-foam/10 bg-night/85 backdrop-blur-md">
    <div class="shell flex min-h-16 items-center justify-between gap-3 sm:min-h-18 sm:gap-6">
      ${brand(t, lang)}
      <nav class="flex items-center gap-x-2 sm:gap-x-8" aria-label="${escape(t.nav.main)}">
        <spirket-packages class="font-medium max-lg:hidden" lang="${lang}"${own ? ` current="${escape(own.name)}"` : ''}><a class="${plain}" href="${links[0][0]}">${escape(links[0][1])}</a></spirket-packages>${each(links.slice(1), ([href, label]) => `
        <a class="${plain} max-lg:hidden" href="${href}">${escape(label)}</a>`)}
        <a class="${plain} max-lg:hidden" href="${escape(site.github)}" lang="en">GitHub</a>
        <a class="language ${plain} gap-2 px-1 sm:gap-2.5" href="${prefix[other]}${path}" lang="${other}" hreflang="${other}">${languageLink(other, 'max-[359px]:sr-only')}</a>
        <details class="relative lg:hidden">
          <summary class="flex min-h-11 cursor-pointer list-none items-center rounded-md px-3 font-semibold ring-1 sm:px-4 ring-foam/30 [&::-webkit-details-marker]:hidden">${escape(t.nav.menu)}</summary>
          <div class="absolute end-0 top-full mt-3 grid min-w-56 rounded-xl bg-deep p-3 shadow-2xl ring-1 ring-foam/20">${each(links, ([href, label]) => `
            <a class="${plain} min-h-12 rounded-md px-4 hover:bg-sea" href="${href}">${escape(label)}</a>`)}
            <a class="${plain} min-h-12 rounded-md px-4 hover:bg-sea" href="${escape(site.github)}" lang="en">GitHub</a>
          </div>
        </details>
      </nav>
    </div>
  </header>`;
};

// The closing band asks for contributions; below it are the site's links.
const footer = (lang, pkgs, own) => {
  const t = site.text[lang];
  const other = lang === 'en' ? 'fa' : 'en';
  const list = ordered(pkgs);
  const heading = 'font-semibold text-pine';
  const item = `${plain} text-foam hover:text-white`;
  return `
  <footer class="bg-[linear-gradient(to_bottom,var(--color-night),var(--color-deep)_70%)]" id="contribute">
    <div class="shell grid gap-x-20 gap-y-8 pt-24 pb-20 max-sm:pt-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
      <h2 class="poster text-[clamp(40px,5vw,68px)] text-pine">${escape(t.helpTitle)}</h2>
      <div>
        <p class="max-w-[32em] text-xl leading-relaxed">${escape(t.helpText)}</p>
        ${own ? `<p class="mt-7"><a class="${primary} max-sm:px-4 max-sm:text-base" href="${escape(own.issueRepo ?? own.repo)}/issues"><span>${escape(t.issues)} <bdi class="whitespace-nowrap">${escape(own.name)}</bdi></span></a></p>` : `<details class="report relative mt-7 w-fit max-w-full">
          <summary class="${primary} cursor-pointer list-none gap-3 [&::-webkit-details-marker]:hidden"><span>${escape(t.report.choose)}</span><svg class="h-4 w-4 transition-transform duration-150" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg></summary>
          <ul class="absolute inset-s-0 top-full z-20 mt-2 max-h-72 w-max min-w-full max-w-[min(22rem,calc(100vw-2.5rem))] overflow-y-auto rounded-md bg-night p-2 ring-1 ring-foam/30">${each(list, (pkg) => `
            <li><a class="flex min-h-11 items-center rounded px-3 text-foam transition-colors duration-150 hover:bg-sea hover:text-white" href="${escape(pkg.issueRepo ?? pkg.repo)}/issues" lang="en" dir="ltr">${escape(pkg.name)}</a></li>`)}
          </ul>
        </details>`}
      </div>
    </div>
    <div class="shell"><div class="grid gap-x-16 gap-y-10 border-t border-white/12 py-14 max-md:grid-cols-[3fr_2fr] max-md:gap-x-6 max-md:[&>:first-child]:col-span-2 md:grid-cols-[minmax(0,6fr)_minmax(0,3fr)_minmax(0,3fr)]">
      <div>
        ${brand(t, lang)}
        <p class="mt-4 max-w-[26em] leading-relaxed">${escape(t.footer.license)}</p>
        <p class="mt-2">${escape(t.author)}</p>
      </div>
      <nav aria-label="${escape(t.footer.packages)}">
        <h2 class="${heading}">${escape(t.footer.packages)}</h2>
        <ul class="mt-2">${each(list.slice(0, 8), (pkg) => `
          <li><a class="${item}" href="${packagePath(pkg, lang)}" lang="en" dir="ltr">${escape(pkg.name)}</a></li>`)}
          <li><a class="${item}" href="${prefix[lang]}/packages/">${escape(t.catalog.seeAll)}</a></li>
        </ul>
      </nav>
      <nav aria-label="${escape(t.footer.project)}">
        <h2 class="${heading}">${escape(t.footer.project)}</h2>
        <ul class="mt-2">
          <li><a class="${item}" href="${escape(site.github)}" lang="en">GitHub</a></li>
          ${each(nav(lang,['docs','releases','blog','about','contributing']),([url,label])=>`<li><a class="${item}" href="${url}">${label}</a></li>`)}
          <li><a class="${item} gap-2.5" href="${prefix[other]}/" lang="${other}" hreflang="${other}">${languageLink(other)}</a></li>
        </ul>
      </nav>
    </div></div>
  </footer>`;
};

const home = (lang, pkgs) => {
  const t = site.text[lang];
  // The picker shows the featured packages. The grid comes only when there are more than those.
  const rest = pkgs.some((pkg) => !pkg.featured);
  // What all packages share is shown with one of them.
  const sample = pkgs.find((pkg) => pkg.featured && guides[pkg.name]);
  const served = pkgs.filter((pkg) => pkg.supports).flatMap((pkg, at) => pkg.supports.items.filter(([, , , logo]) => logo).map((item, i) => [i * 2 + at, item])).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
  const servedAll = pkgs.reduce((sum, pkg) => sum + (pkg.supports?.items.length ?? 0), 0);
  const tile = 'rounded-3xl bg-deep/80 p-6 ring-1 ring-foam/12 sm:p-9';
  const tileTitle = 'text-[26px] leading-tight font-bold text-pine';
  const tileText = 'mt-3 max-w-[30em] leading-relaxed text-foam';
  return `
  <div class="relative isolate overflow-hidden">
    <div class="shell relative z-10 pt-[clamp(48px,7vw,96px)]">
      <h1 class="poster max-w-[9.3em] text-[clamp(56px,6.4vw,98px)] text-wrap text-pine max-sm:text-[9.4vw] rtl:max-w-none rtl:text-[clamp(54px,6.2vw,94px)] max-sm:rtl:text-[9.6vw]">${escape(t.title)}</h1>
      <p class="mt-7 max-w-[24em] text-balance text-xl leading-relaxed text-white">${escape(t.intro)}</p>
      <form action="${prefix[lang]}/packages/" role="search" class="hub-search"><input type="search" name="q" aria-label="${escape(t.catalog.search)}" placeholder="${escape(t.catalog.placeholder)}"><button>${escape(t.catalog.search)}</button></form>
      <p class="mt-5 flex flex-wrap items-center gap-3"><a class="${primary} whitespace-nowrap max-sm:flex-1 max-sm:px-3 max-sm:text-base" href="#packages">${escape(t.see)}</a><a class="${ghost} bg-night/85 whitespace-nowrap backdrop-blur-sm max-sm:flex-1 max-sm:px-3" href="${escape(site.github)}">${escape(t.source)}</a></p>
    </div>
    <div class="hull relative -z-10 -mt-[max(96px,22vw)] max-md:mt-2 max-md:-ms-[62%] max-md:w-[165%]">
      <div class="mirror">
        <div class="ship relative">
          <img class="h-auto w-full" src="/assets/images/hull.webp" width="2400" height="1350" alt="${escape(t.hull)}" fetchpriority="high">
          <div class="lantern absolute inset-0" aria-hidden="true"></div>
          <div class="sparks absolute inset-0" aria-hidden="true"><i style="left:52%;--time:6.5s;--wait:0s;--side:30px"></i><i style="left:58%;--time:5s;--wait:1.2s;--side:-24px"></i><i style="left:63%;--time:7.5s;--wait:2.6s;--side:46px"></i><i style="left:67%;--time:5.5s;--wait:0.6s;--side:-36px"></i><i style="left:71%;--time:6.8s;--wait:3.4s;--side:22px"></i><i style="left:56%;--time:8s;--wait:4.1s;--side:58px"></i><i style="left:61%;--time:5.8s;--wait:4.9s;--side:-12px"></i><i style="left:74%;--time:7.2s;--wait:1.9s;--side:34px"></i><i style="left:65%;--time:6.2s;--wait:5.6s;--side:-44px"></i></div>
        </div>
      </div>
    </div>
  </div>
  <main id="main">
    <section class="shell hub"><h2>${lang==='fa'?'اکوسیستم‌ها':'Ecosystems'}</h2>${ecosystems(lang,pkgs)}</section>
    <div class="scroll-mt-18" id="packages" data-picker>
      <div class="shell pt-6 pb-6" hidden data-pick>
        <div class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
          <h2 class="poster text-[clamp(40px,5vw,68px)] text-pine">${escape(t.pick)}</h2>
          <a class="${link} text-[15px]" href="${prefix[lang]}/packages/">${escape(t.catalog.seeAll)} (${number(pkgs.length, lang)})</a>
        </div>
        <div class="mt-6 grid grid-cols-2 gap-2 ${pkgs.filter((pkg) => pkg.featured).length > 4 ? 'max-lg:[&>:last-child:nth-child(odd)]:col-span-2 lg:grid-cols-4' : 'lg:grid-cols-4'}" role="group" aria-label="${escape(t.pick)}">${each(pkgs.filter((pkg) => pkg.featured), (pkg, i) => `
          <button type="button" class="pick flex min-h-16 min-w-0 flex-col items-start justify-center gap-1 rounded-xl bg-deep px-4 py-3 text-start text-foam ring-1 ring-foam/15 transition-colors duration-150 hover:text-white hover:ring-foam/40 aria-pressed:bg-glow aria-pressed:text-lamp aria-pressed:ring-2 aria-pressed:ring-lamp sm:flex-row sm:items-center sm:justify-start sm:gap-3" aria-pressed="${i === 0}" data-show="${escape(pkg.name)}">${glyph(pkg)}<span class="min-w-0"><strong class="block text-[17px] leading-snug text-white max-sm:text-[15px]">${escape(pkg.short?.[lang] ?? pkg.name)}</strong><span class="block truncate font-mono text-[13px] opacity-80 max-sm:text-[11.5px]" lang="en" dir="ltr">${escape(pkg.name)}</span></span></button>`)}
        </div>
      </div>${each(pkgs.filter((pkg) => pkg.featured), (pkg) => panel(pkg, lang, false))}
    <section class="ways py-20 lg:py-28">
      <div class="shell">
        <h2 class="poster max-w-[12em] text-[clamp(40px,5vw,68px)] text-pine">${escape(t.ways.title)}</h2>
        <div class="mt-10 grid gap-4 lg:grid-cols-12">
          <div class="${tile} flex flex-col lg:col-span-7">
            <h3 class="${tileTitle}">${escape(t.ways.items[0][0])}</h3>
            <p class="${tileText}">${escape(t.ways.items[0][1])}</p>
            <ul class="mt-7 grid flex-1 content-end gap-2" dir="ltr">${each(Object.entries(sample.install), ([language, { code: lines }]) => `
              <li class="flex min-h-12 items-center gap-4 overflow-hidden rounded-xl bg-night px-4 ring-1 ring-foam/12 max-sm:gap-2.5 max-sm:px-3"><span class="w-10 shrink-0 text-sm font-bold text-foam max-sm:w-8 max-sm:text-xs">${escape(language)}</span><code class="min-w-0 overflow-x-auto py-3 font-mono text-[14.5px] whitespace-nowrap text-white max-sm:text-[11.5px]">${code([lines[1]], '')}</code></li>`)}
            </ul>
          </div>
          <div class="${tile} lg:col-span-5">
            <h3 class="${tileTitle}">${escape(t.ways.items[1][0])}</h3>
            <p class="${tileText}">${escape(t.ways.items[1][1])}</p>
            <ul class="mt-7 border-t border-foam/12">${each(guides[sample.name].flatMap((group) => group.pages).filter(([page]) => ['install', 'models', 'validation', 'queries'].includes(page)), ([page, en, fa]) => `
              <li class="flex min-h-12 items-center justify-between gap-4 border-b border-foam/12 text-[15px]">${each(lang === 'fa' ? ['fa', 'en'] : ['en', 'fa'], (other, i) => `<a class="${plain} min-h-12${i ? ' text-foam' : ''}" href="${escape(sample.docs[other])}${escape(page)}/" lang="${other}" dir="${other === 'fa' ? 'rtl' : 'ltr'}" hreflang="${other}">${escape(other === 'fa' ? fa : en)}</a>`)}</li>`)}
            </ul>
          </div>
          <div class="${tile} lg:col-span-5">
            <h3 class="${tileTitle}">${escape(t.ways.items[2][0])}</h3>
            <p class="${tileText}">${escape(t.ways.items[2][1])}</p>
            <ul class="mt-7 flex flex-wrap gap-2" aria-hidden="true">${each(served.slice(0, 13), ([, , , logo]) => `
              <li><img class="h-11 w-11 rounded-xl bg-[#fff] object-contain p-1.5 max-sm:h-9.5 max-sm:w-9.5" src="/assets/images/supports/${escape(logo)}" width="44" height="44" alt="" loading="lazy"></li>`)}
              <li class="flex h-11 items-center rounded-xl bg-night px-3.5 text-sm font-semibold text-foam ring-1 ring-foam/15 max-sm:h-9.5">${escape(t.ways.iran.more.replace('{n}', number(servedAll - 13, lang)))}</li>
            </ul>
            <ul class="mt-6 grid gap-x-6 border-t border-foam/12 sm:grid-cols-2">${each(pkgs.filter((pkg) => pkg.supports), (pkg, i) => `
              <li><a class="flex min-h-14 items-baseline gap-2.5 py-3 font-medium transition-colors duration-150 hover:text-lamp" href="${packagePath(pkg, lang)}"><strong class="text-2xl font-bold text-lamp">${number(pkg.supports.items.length, lang)}</strong><span class="text-[15px]">${escape(t.ways.iran.counts[i])}</span></a></li>`)}
            </ul>
          </div>
          <div class="${tile} grid gap-x-10 gap-y-7 sm:grid-cols-[1fr_auto] lg:col-span-7">
            <div class="sm:col-span-2">
              <h3 class="${tileTitle}">${escape(t.ways.items[3][0])}</h3>
              <p class="${tileText}">${escape(t.ways.items[3][1])}</p>
            </div>
            <div class="self-end">
              <dl class="border-t border-foam/12">${each(t.ways.free[0], (name, i) => `
                <div class="flex min-h-12 items-center justify-between gap-6 border-b border-foam/12 text-[15px]"><dt class="text-foam">${escape(name)}</dt><dd class="font-semibold text-white">${escape(t.ways.free[1][i])}</dd></div>`)}
              </dl>
              <a class="${link} mt-4 text-[15px]" href="${escape(site.github)}">${escape(t.ways.source)}</a>
            </div>
            <p class="self-end font-[Big_Shoulders_Stencil] text-[clamp(72px,8vw,112px)] leading-[.8] font-black text-lamp max-sm:hidden" lang="en" dir="ltr" aria-hidden="true">MIT</p>
          </div>
        </div>
      </div>
    </section>${rest ? `
    <section class="shell py-20 lg:py-24">
      <div class="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <h2 class="poster text-[clamp(44px,6vw,80px)] text-pine">${escape(t.catalog.title)}</h2>
        <a class="${link}" href="${prefix[lang]}/packages/">${escape(t.catalog.seeAll)} (${number(pkgs.length, lang)})</a>
      </div>${cards(ordered(pkgs).slice(0, 6), lang)}
    </section>` : ''}
    </div>
    ${discover(lang,pkgs)}
    <section class="dark relative isolate grid min-h-[max(800px,62vw)] scroll-mt-18 overflow-hidden bg-night max-md:min-h-[640px]" id="name">
      <div class="hold absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <img class="inside h-full w-full object-cover object-[50%_100%] max-md:absolute max-md:bottom-0 max-md:left-[-45%] max-md:h-auto max-md:w-[190%] max-md:max-w-none" src="/assets/images/frames.webp" width="2000" height="1250" alt="" loading="lazy">
        <div class="swing absolute inset-y-0 start-[20%] w-[60%]"></div>
        <div class="dust absolute inset-0"><i style="left:18%;top:62%;--time:9s;--wait:0s;--side:60px"></i><i style="left:31%;top:48%;--time:12s;--wait:2s;--side:-40px"></i><i style="left:44%;top:70%;--time:10s;--wait:4.5s;--side:30px"></i><i style="left:57%;top:55%;--time:13s;--wait:1s;--side:-70px"></i><i style="left:66%;top:66%;--time:9.5s;--wait:6s;--side:50px"></i><i style="left:78%;top:50%;--time:11s;--wait:3s;--side:-30px"></i><i style="left:86%;top:72%;--time:12.5s;--wait:7.5s;--side:40px"></i><i style="left:25%;top:78%;--time:10.5s;--wait:8s;--side:80px"></i><i style="left:50%;top:44%;--time:14s;--wait:5.5s;--side:-20px"></i><i style="left:71%;top:80%;--time:9s;--wait:9.5s;--side:-60px"></i></div>
      </div>
      <div class="shell pt-24 text-center max-md:pt-16">
        <h2 class="poster text-[clamp(52px,8vw,120px)] text-pine">${escape(t.nameTitle)}</h2>
        <p class="mx-auto mt-6 max-w-[30em] text-balance text-xl leading-relaxed text-white">${escape(t.nameText)}</p>
      </div>
    </section>
  </main>`;
};

const all = (lang, pkgs) => {
  const t = site.text[lang];
  return `
  <main id="main">
    <div class="shell pt-[clamp(48px,7vw,96px)] pb-12">
      <h1 class="poster text-[clamp(60px,10.4vw,158px)] text-pine">${escape(t.catalog.title)}</h1>
      <p class="mt-6 max-w-[30em] text-xl leading-relaxed text-white">${escape(t.catalog.intro)}</p>
    ${ecosystems(lang,pkgs)}</div>${catalog(pkgs, lang)}
  </main>`;
};

const one = (pkg, lang, pkgs) => {
  const t = site.text[lang];
  const facts = [
    [pkg.ecosystem === 'javascript' ? t.package.adapters : t.package.languages, Object.keys(pkg.install).join(', '), 'ltr'],
    pkg.license && [t.package.license, pkg.license, 'ltr'],
    pkg.release && [t.package.release, pkg.release.tag, 'ltr', pkg.release.url, pkg.release.at],
    pkg.requires && [t.package.requires, pkg.requires[lang]],
  ].filter(Boolean);
  const others = ordered(pkgs).filter((other) => other !== pkg).sort((a, b) => (b.ecosystem === pkg.ecosystem) - (a.ecosystem === pkg.ecosystem)).slice(0, 3);
  return `
  <main id="main">${panel(pkg, lang, true)}${['datewheel','toast-fly'].includes(pkg.name) ? `
    <div class="shell pb-20">
      <img class="w-full rounded-3xl" loading="lazy" src="/package-media/${pkg.name}-variants.png" width="1470" height="${pkg.name === 'datewheel' ? 1098 : 792}" alt="${escape(pkg.name)} ${lang === 'fa' ? 'در حالت‌ها و تم‌های مختلف' : 'variants and themes'}">
    </div>` : ''}${pkg.docs && guides[pkg.name] ? `
    <section class="shell pb-20">
      <div class="grid gap-x-16 gap-y-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end">
        <h2 class="poster text-[clamp(40px,5vw,68px)] text-pine">${escape(t.package.guide)}</h2>
        <p class="max-w-[30em] text-lg leading-relaxed text-foam">${escape(t.package.guideText)}</p>
      </div>
      <div class="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-8 ${{ 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 5: 'lg:grid-cols-5' }[guides[pkg.name].length]}">${each(guides[pkg.name], (group) => `
        <div>
          <h3 class="border-b border-foam/20 pb-3 text-[15px] font-bold text-lamp">${escape(group.title[lang])}</h3>
          <ul class="mt-2">${each(group.pages.map(([page, en, fa, faPage]) => [lang === 'fa' && faPage || page, en, fa]), ([page, en, fa]) => `
            <li><a class="flex min-h-11 items-center py-1.5 leading-snug text-foam transition-colors duration-150 hover:text-white" href="${escape(pkg.docs[lang])}${escape(page)}${/#|\/$/.test(page) ? '' : '/'}">${escape(lang === 'fa' ? fa : en)}</a></li>`)}
          </ul>
        </div>`)}
      </div>
    </section>` : ''}${pkg.supports ? supports(pkg, lang) : ''}
    <section class="shell pb-20">
      <dl class="grid gap-x-12 gap-y-8 border-y border-foam/15 py-8 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">${each(facts, ([term, text, dir, href, date]) => `
        <div><dt class="text-foam">${escape(term)}</dt><dd class="mt-1 text-xl font-bold">${href ? `<a class="underline decoration-1 underline-offset-[6px] transition-colors duration-150 hover:text-lamp" href="${escape(href)}"><bdi dir="ltr">${escape(text)}</bdi></a>${date ? ` <time class="ms-2 font-mono text-base font-normal text-foam" datetime="${date}" dir="ltr">${date}</time>` : ''}` : dir ? `<bdi dir="${dir}">${escape(text)}</bdi>` : escape(text)}</dd></div>`)}${packagist(pkg) && !pkg.release ? `
        <div hidden data-packagist="${escape(packagist(pkg))}"><dt class="text-foam">${escape(t.package.release)}</dt><dd class="mt-1 text-xl font-bold"><a class="underline decoration-1 underline-offset-[6px] transition-colors duration-150 hover:text-lamp" href="https://packagist.org/packages/${escape(packagist(pkg))}"><bdi dir="ltr" data-version></bdi></a> <time class="ms-2 text-base font-normal text-foam" data-released></time></dd></div>
        <div hidden data-packagist="${escape(packagist(pkg))}" data-least="1000"><dt class="text-foam">${escape(t.package.downloads)}</dt><dd class="mt-1 text-xl font-bold" data-downloads></dd></div>` : ''}
      </dl>
    </section>${pkg.reliability ? `
    <section class="shell pb-24">
      <h2 class="poster text-[clamp(40px,5vw,68px)] text-pine">${escape(t.package.reliability)}</h2>
      <dl class="mt-10 grid gap-3 md:grid-cols-2">${each(pkg.reliability[lang], ([term, text]) => `
        <div class="${facet} sm:p-8"><dt class="flex items-start gap-3 text-[22px] leading-snug font-bold text-pine"><svg class="mt-1 h-6 w-6 shrink-0 text-lamp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>${escape(term)}</dt><dd class="mt-3 max-w-[34em] leading-relaxed text-[#b9bdc5]">${escape(text)}</dd></div>`)}
      </dl>
    </section>` : ''}${others.length ? `
    <section class="shell pb-32">
      <h2 class="poster mb-10 text-[clamp(44px,6vw,80px)] text-pine">${escape(t.package.more)}</h2>${cards(others, lang)}
    </section>` : ''}
  </main>`;
};

const missing = () => `
  <main class="shell grid min-h-[70vh] content-center gap-14 py-24 md:grid-cols-2" id="main">${each(languages, (lang) => `
    <div lang="${lang}" dir="${lang === 'fa' ? 'rtl' : 'ltr'}">
      <h1 class="poster text-[clamp(44px,6vw,80px)] text-pine">${escape(site.text[lang].notFound.title)}</h1>
      <p class="mt-5 text-xl">${escape(site.text[lang].notFound.text)}</p>
      <p class="mt-8"><a class="${primary}" href="${prefix[lang]}/">${escape(site.text[lang].notFound.home)}</a></p>
    </div>`)}
  </main>`;

// Every page of the site: its address without the language, and what goes in it.
export const routes = (pkgs = packages) => [
  {
    path: '/',
    body: (lang) => home(lang, pkgs),
    seo: (t) => t.seo,
    data: (lang, t, url) => [
      { '@type': 'WebSite', '@id': `${origin}/#site`, url: `${origin}/`, name: site.text.en.brand, alternateName: site.text.fa.brand, inLanguage: languages, description: t.seo.description, publisher: { '@id': `${origin}/#author` } },
      { '@type': 'Person', '@id': `${origin}/#author`, name: site.author.name, alternateName: site.text.fa.authorName, url: site.author.url, sameAs: [site.github] },
    ],
  },
  {
    path: '/packages/',
    body: (lang) => all(lang, pkgs),
    seo: (t) => ({ title: t.catalog.seoTitle, description: t.catalog.seoDescription }),
    data: (lang, t, url) => [
      { '@type': 'CollectionPage', url, name: t.catalog.title, inLanguage: lang, isPartOf: { '@id': `${origin}/#site` } },
      { '@type': 'ItemList', numberOfItems: pkgs.length, itemListElement: ordered(pkgs).map((pkg, i) => ({ '@type': 'ListItem', position: i + 1, name: pkg.name, url: origin + packagePath(pkg, lang) })) },
    ],
  },
  ...hubRoutes(pkgs,{cards,escape,site,glyph,stage}),
  ...pkgs.map((pkg) => ({
    path: `/packages/${pkg.name}/`,
    pkg,
    body: (lang) => one(pkg, lang, pkgs),
    seo: (t, lang) => pkg.seo?.[lang] ?? { title: `${pkg.name} | ${t.brand}`, description: pkg.summary[lang] },
    data: (lang, t, url) => [
      { '@type': 'SoftwareSourceCode', url, name: pkg.name, description: pkg.summary[lang], inLanguage: lang, codeRepository: pkg.repo, programmingLanguage: pkg.ecosystem==='javascript'?['TypeScript','JavaScript']:Object.keys(pkg.install), ...(pkg.license && { license: `https://spdx.org/licenses/${pkg.license}.html` }), author: { '@id': `${origin}/#author` }, isPartOf: { '@id': `${origin}/#site` } },
      { '@type': 'BreadcrumbList', itemListElement: [[t.brand, `${prefix[lang]}/`], [t.catalog.title, `${prefix[lang]}/packages/`], [pkg.name, packagePath(pkg, lang)]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item: origin + item })) },
    ],
  })),
];

export const body = (route, lang, pkgs = packages) =>
  `${header(lang, route.path, route.pkg)}${route.body(lang)}${footer(lang, pkgs, route.pkg)}`;

const head = ({ lang, title, description, url, alternates, data, preload = '', index = true }) => `<!DOCTYPE html>
<html lang="${lang}" dir="${lang === 'fa' ? 'rtl' : 'ltr'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <meta name="author" content="${escape(site.text[lang].authorName)}">
  <meta name="theme-color" content="#0a0b0d">${index ? `
  <link rel="canonical" href="${url}">${alternates}` : `
  <meta name="robots" content="noindex">`}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${escape(site.text[lang].brand)}">
  <meta property="og:locale" content="${locale[lang]}">
  <meta property="og:locale:alternate" content="${locale[lang === 'en' ? 'fa' : 'en']}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${origin}/assets/images/share-${lang}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escape(site.text[lang].hull)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/assets/images/icon-180.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preload" href="/assets/fonts/${lang === 'fa' ? 'lalezar' : 'big-shoulders'}.woff2" as="font" type="font/woff2" crossorigin>${preload}
  <link rel="stylesheet" href="/assets/style.css?v=${version}">${data ? `
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': data }).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body class="overflow-x-clip bg-night text-[17px] text-white antialiased">`;

const foot = `
  <script src="/assets/site.js?v=${version}" defer></script>
  <script src="/assets/packages-menu.js" defer></script>
</body>
</html>
`;

export const page = (route, lang, pkgs = packages) => {
  const t = site.text[lang];
  const url = `${origin}${prefix[lang]}${route.path}`;
  const alternates = [...languages.map((l) => [l, l]), ['x-default', 'en']]
    .map(([code, l]) => `\n  <link rel="alternate" hreflang="${code}" href="${origin}${prefix[l]}${route.path}">`)
    .join('');
  const preload = route.path === '/' ? `\n  <link rel="preload" href="/assets/images/hull.webp" as="image" type="image/webp" fetchpriority="high">` : '';
  return head({ lang, ...route.seo(t, lang), url, alternates, preload, data: route.data(lang, t, url) }) + body(route, lang, pkgs) + foot;
};

// The newest release of a package, read from GitHub while the site is built. A package without one, or a failed request, shows nothing.
const release = async (pkg) => {
  const [, path] = pkg.repo?.match(/^https:\/\/github\.com\/([^/]+\/[^/]+)$/) ?? [];
  if (!path) return;
  try {
    const headers = { 'user-agent': 'spirket-site', accept: 'application/vnd.github+json', ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) };
    const answer = await fetch(`https://api.github.com/repos/${path}/releases/latest`, { headers, signal: AbortSignal.timeout(8000) });
    if (!answer.ok) return;
    const { tag_name: tag, published_at: at, html_url: url } = await answer.json();
    if (tag && url) pkg.release = { tag: escape(tag), url: escape(url), at: at?.slice(0, 10), time: at };
  } catch {}
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const published = await Promise.all(packages.map(pkg => resolvePackage(pkg)));
  await Promise.all(packages.map(release));
  const dist = new URL('dist/', root);
  const write = (path, text) => {
    mkdirSync(new URL('.', new URL(path, dist)), { recursive: true });
    writeFileSync(new URL(path, dist), text);
  };
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist);
  write('npm-packages.json', JSON.stringify(published.filter(Boolean)));
  cpSync(new URL('assets/', root), new URL('assets/', dist), { recursive: true });
  cpSync(new URL('src/site.js', root), new URL('assets/site.js', dist));
  // The Packages menu is one file for this site and for the docs of every package. It carries the list of packages.
  const menu = Object.fromEntries(languages.map((lang) => [lang, {
    dir: lang === 'fa' ? 'rtl' : 'ltr',
    label: site.text[lang].nav.packages,
    seeAll: site.text[lang].catalog.seeAll,
    count: count(packages.length, site.text[lang], lang),
    all: `${origin}${prefix[lang]}/packages/`,
    search: lang === 'fa' ? 'جست‌وجوی پکیج‌ها' : 'Search packages',
    empty: lang === 'fa' ? 'پکیجی پیدا نشد' : 'No packages found',
    items: ordered(packages).map((pkg) => ({ group: categories[pkg.ecosystem]?.[lang === 'fa' ? 1 : 0] ?? pkg.ecosystem, ecosystem: pkg.ecosystem, name: pkg.name, title: pkg.short?.[lang], summary: pkg.menu?.[lang] ?? pkg.summary[lang], glyph: drawing(pkg), href: `${origin}${packagePath(pkg, lang)}` })),
  }]));
  writeFileSync(new URL('assets/packages-menu.js', dist), readFileSync(new URL('src/packages-menu.js', root), 'utf8').replace('__DATA__', () => JSON.stringify(menu)));
  // Files in public/ are served from the root as they are, such as the file that proves the site to Google.
  cpSync(new URL('public/', root), dist, { recursive: true });

  const pages = routes();
  for (const route of pages) for (const lang of languages) write(`${prefix[lang].slice(1)}${route.path}index.html`.replace(/^\//, ''), page(route, lang));
  write('404.html', head({ lang: 'en', title: `${site.text.en.notFound.title} | ${site.text.en.brand}`, description: site.text.en.notFound.text, url: `${origin}/404.html`, index: false }) + header('en', '/') + missing() + footer('en', packages) + foot);

  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.flatMap((route) => languages.map((lang) => `  <url>
    <loc>${origin}${prefix[lang]}${route.path}</loc>
${[...languages.map((l) => [l, l]), ['x-default', 'en']].map(([code, l]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${origin}${prefix[l]}${route.path}"/>`).join('\n')}
  </url>`)).join('\n')}
${packages.filter(pkg => pkg.playground && !pkg.sitemap && pkg.docs.en.startsWith(origin + '/')).map(pkg => `  <url><loc>${escape(pkg.docs.en)}</loc></url>`).join('\n')}
</urlset>
`);
  write('robots.txt', `User-agent: *\nAllow: /\n\n${[`${origin}/sitemap.xml`, ...packages.map((pkg) => pkg.sitemap).filter(Boolean)].map((url) => `Sitemap: ${url}`).join('\n')}\n`);
  // llms.txt lists the packages and their guides for language models, as https://llmstxt.org describes.
  const listed = (ecosystem) => ordered(packages).filter((pkg) => pkg.ecosystem === ecosystem).map((pkg) => `- [${pkg.name}](${pkg.docs.en}): ${pkg.summary.en} Guide for language models: ${pkg.docs.en}llms.txt`).join('\n');
  write('llms.txt', `# Spirket

> Open-source packages for Laravel, React and Vue. The Laravel packages are for Iranian and Persian applications in PHP, Go and Rust. The JavaScript packages work in any language, from left to right and from right to left. All have the MIT license, and guides in English and Persian.

## Laravel packages

${listed('laravel')}

## JavaScript packages

${listed('javascript')}

## More

- [Package catalog](${origin}/packages/)
- [Blog](${origin}/blog/)
- [Persian site](${origin}/fa/)
- [Source on GitHub](https://github.com/spirket)
`);
  write('site.webmanifest', JSON.stringify({ name: site.text.en.brand, short_name: site.text.en.brand, start_url: '/', display: 'browser', background_color: '#0a0b0d', theme_color: '#0a0b0d', icons: [{ src: '/assets/images/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/assets/icon.svg', sizes: 'any', type: 'image/svg+xml' }] }, null, 2));
  console.log(`Built ${pages.length * languages.length} pages for ${packages.length} package(s) into dist/`);
}
