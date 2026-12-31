import { guideUrl } from './guide.mjs';
import { blogRoutes } from './blog.mjs'

const labels = {
  docs: ['Documentation', 'مستندات'],
  playground: ['Playground', 'آزمایشگاه'],
  releases: ['Releases', 'نسخه‌ها'],
  blog: ['Blog', 'وبلاگ'],
  about: ['About', 'درباره'],
  contributing: ['Contributing', 'مشارکت'],
}
export const categories = {
  laravel: ['Laravel', 'لاراول', 'Dates, URL slugs, SMS and payments for PHP, Go and Rust.', 'تاریخ، نامک، پیامک و پرداخت برای PHP و Go و Rust.'],
  javascript: ['JavaScript', 'جاوااسکریپت', 'TypeScript libraries for React, Vue and browser applications.', 'کتابخانه‌های تایپ‌اسکریپت برای React و Vue و مرورگر.'],
  ai: ['AI', 'هوش مصنوعی', 'AI SDKs and integrations.', 'ابزارها و رابط‌های هوش مصنوعی.'],
  tools: ['Developer tools', 'ابزارهای توسعه', 'Command-line tools and utilities.', 'ابزارهای خط فرمان و توسعه.'],
}
// Lalezar has no Latin letters, so a Latin name in a Persian title gets the lettering of the English titles.
const latin = (lang, title) => lang === 'fa' ? title.replace(/[A-Za-z][A-Za-z ]*[A-Za-z]/g, '<bdi class="latin">$&</bdi>') : title
const tr = (lang, pair) => pair[lang === 'fa' ? 1 : 0]
const base = lang => lang === 'fa' ? '/fa' : ''
export const nav = (lang, names) => names.map(name => [base(lang)+'/'+name+'/',tr(lang,labels[name])])
// The name on Packagist, from which the page reads the latest version when it opens.
export const packagist = pkg => pkg.install.PHP?.command?.match(/composer require (\S+)/)?.[1]
const tile = (url,title,text) => `<a class="hub-tile" href="${url}"><strong>${title}</strong><span>${text}</span></a>`
// With rows, the tiles are one short list on a phone.
const grid = (html,rows) => `<div class="hub-grid${rows?' hub-rows':''}">${html}</div>`
const groups = pkgs => Object.keys(categories).filter(key=>pkgs.some(pkg=>pkg.ecosystem===key))
export function ecosystems(lang,pkgs){
  return grid(groups(pkgs).map(key=>tile(base(lang)+'/ecosystems/'+key+'/',tr(lang,categories[key]),tr(lang,categories[key].slice(2)))).join(''))
}
export const toastDemo = lang => `<div class="hub-demo" data-demo>
  <div class="hub-message" role="status">${tr(lang,['Your draft is ready.','پیش‌نویس آماده است.'])}</div>
  <button type="button" class="hub-action">${tr(lang,['Save changes','ذخیرهٔ تغییرات'])}</button>
  <a href="${base(lang)}/playground/">${tr(lang,['Open playground','ورود به آزمایشگاه'])}</a>
</div>`
const day = (lang,time) => new Intl.DateTimeFormat(lang==='fa'?'fa-IR-u-ca-persian':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Tehran'}).format(new Date(time))
function releases(lang,pkgs){
  // The site is built only at a push, so site.js updates the version, and the link always goes to the newest release.
  const released = p => `<b${packagist(p)?` data-packagist="${packagist(p)}"`:''}><bdi class="hub-version" dir="ltr" data-version>${p.release.tag}</bdi>${p.release.time?` <time datetime="${p.release.at}" data-released>${day(lang,p.release.time)}</time>`:''}</b>`
  const entry = p => {
    if (p.release) return tile(p.repo+'/releases/latest',p.name,released(p))
    if (Object.values(p.install).every(({registry})=>registry[0]==='Preview')) return tile(p.docs[lang],p.name,tr(lang,['Preview, before the first release','پیش‌نمایش، پیش از اولین نسخه']))
    return tile(p.repo+'/releases',p.name,tr(lang,['View release history','تاریخچهٔ نسخه‌ها']))
  }
  return grid([...pkgs].sort((a,b)=>(b.release?.time||'').localeCompare(a.release?.time||'')).map(entry).join(''),true)
}
export function discover(lang,pkgs){
  const b=base(lang)
  return `<section class="shell hub"><h2>${tr(lang,['Get started','شروع کار'])}</h2>
  ${grid([tile(b+'/docs/',tr(lang,labels.docs),tr(lang,['Choose a library and copy the install command.','کتابخانه را انتخاب و دستور نصب را کپی کنید.'])), tile(b+'/playground/',tr(lang,labels.playground),tr(lang,['Try interactive examples before installing.','قبل از نصب نمونه‌های تعاملی را امتحان کنید.'])),tile(b+'/contributing/',tr(lang,['Contributors','مشارکت‌کنندگان']),tr(lang,['Meet the maintainers and submit your first change.','با سازندگان آشنا شوید و اولین تغییر را پیشنهاد دهید.']))].join(''),true)}
  <h2>${tr(lang,['Latest releases','آخرین نسخه‌ها'])}</h2>${releases(lang,pkgs)}</section>`
}

export function hubRoutes(pkgs,{cards,escape,site,glyph,stage}){
  const render = (path,title,lead,content,{type='WebPage',name='',data={}}={})=>({
    path,
    seo:(_,lang)=>({title:tr(lang,title)+' | '+site.text[lang].brand,description:tr(lang,lead)}),
    data:(lang,t,url)=>[{'@type':type,url,name:tr(lang,title),headline:tr(lang,title),description:tr(lang,lead),inLanguage:lang,...data}],
    body:lang=>`<main class="shell hub${name?' '+name:''}" id="main"><h1 class="poster">${latin(lang,tr(lang,title))}</h1><p class="hub-intro">${tr(lang,lead)}</p>${content(lang,base(lang))}</main>`
  })
  const directory=(lang,mode)=>grid(pkgs.map(p=>{
    const demo = p.playground ?? (p.picture==='toast' ? 'playground/' : null)
    const url = mode==='play' ? (demo ? p.docs.en+demo : base(lang)+'/#'+p.name) : guideUrl(p,lang)
    return tile(url,p.name,p.summary[lang])
  }).join(''))
  return [
    ...groups(pkgs).map(key=>render('/ecosystems/'+key+'/',categories[key],categories[key].slice(2),lang=>cards(pkgs.filter(p=>p.ecosystem===key),lang),{type:'CollectionPage'})),
    render('/docs/',labels.docs,['Installation guides and working examples for each package.','راهنمای نصب و مثال‌های کاربردی هر پکیج.'],lang=>directory(lang,'docs'),{type:'CollectionPage'}),
    render('/playground/',labels.playground,['Try a notification here, then open a package demo to explore its controls.','اعلان را اینجا امتحان کنید و برای تنظیمات بیشتر نمونهٔ هر پکیج را باز کنید.'],lang=>toastDemo(lang).replace(/<a href=.*?<\/a>/,'')+directory(lang,'play')),
    render('/releases/',labels.releases,['Latest published versions and release notes on GitHub.','آخرین نسخه‌های منتشرشده و یادداشت تغییرات در گیت‌هاب.'],lang=>releases(lang,pkgs)),
    render('/about/',labels.about,['Spirket builds open-source packages for Laravel and JavaScript.','اسپرکت ابزارهای متن‌باز برای لاراول و جاوااسکریپت می‌سازد.'],(lang,b)=>ecosystems(lang,pkgs)+`<h2>${site.text[lang].nameTitle}</h2><p>${site.text[lang].nameText}</p><a href="${b}/contributing/">${tr(lang,labels.contributing)} →</a>`),
    render('/contributing/',labels.contributing,['Report a bug, improve a translation or send a tested change.','گزارش خطا، بهبود ترجمه یا ارسال تغییر همراه با تست.'],lang=>`<h2>${tr(lang,['Contributors','مشارکت‌کنندگان'])}</h2><p><a href="${site.author.url}">${site.text[lang].authorName}</a> · ${tr(lang,['Maintainer','نگهدارنده'])}</p><p>${tr(lang,['Choose a repository. Include your framework version, a minimal example, the expected result and the actual output. Link your pull request to the issue and include a regression test.','مخزن را انتخاب کنید. نسخهٔ فریم‌ورک، مثال کوتاه، نتیجهٔ مورد انتظار و خروجی واقعی را بنویسید. درخواست تغییر را به گزارش متصل کنید و یک تست برای جلوگیری از تکرار خطا اضافه کنید.'])}</p>`+grid(pkgs.map(p=>tile((p.issueRepo??p.repo)+'/issues',p.name,tr(lang,['Browse issues','مشاهدهٔ گزارش‌ها']))).join(''))),
    ...blogRoutes(pkgs,{escape,site,glyph,stage,render,grid,tile,categories})
  ]
}
