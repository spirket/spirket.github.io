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
const posts = [
  {
    slug:'confirmation-toasts',
    title:['Confirm before publishing in React and Vue', 'تأیید انتشار در React و Vue'],
    lead:['Use one explicit decision for a publish button, even when several notifications are visible.', 'حتی با چند اعلان هم‌زمان، تصمیم کاربر را برای همان درخواست انتشار دریافت کنید.'],
    body:[
      ['Ask for a specific action. “Publish draft” tells people more than “OK”. A confirmation stays open until the user answers. Closing it or pressing Escape returns false.', 'روی دکمه نام کار را بنویسید. «انتشار پیش‌نویس» از «باشه» روشن‌تر است. اعلان تا زمان پاسخ باز می‌ماند و بستن یا زدن Escape نتیجهٔ منفی می‌دهد.'],
      ['Call useToast inside a component under ToastProvider. Run this code in the click handler and wait for the decision before calling your API.', 'در کامپوننت زیرمجموعهٔ ToastProvider از useToast استفاده کنید. در رویداد کلیک، پیش از فراخوانی API منتظر پاسخ کاربر بمانید.'],
      ['Test Cancel, the close button and Escape. None should send a request. For decisions that must block navigation, use a modal dialog.', 'انصراف، بستن و Escape را امتحان کنید. در هیچ‌کدام نباید درخواست ارسال شود. اگر باید حرکت در صفحه متوقف شود از پنجرهٔ محاوره‌ای استفاده کنید.'],
    ],
    code:"const approved = await toast.confirm({\n  title: 'Publish this draft?',\n  content: 'Readers will see the new version.',\n  confirmLabel: 'Publish draft',\n  cancelLabel: 'Keep editing'\n})\nif (approved) await publishDraft()",
    pkg:'toast-fly', page:'examples/confirm/'
  },
  {
    slug:'persian-dates',
    title:['Keep Gregorian dates in storage and display Jalali dates', 'ذخیرهٔ تاریخ میلادی و نمایش تاریخ شمسی'],
    lead:['Separate calendar formatting from the value used for sorting and queries.', 'نمایش تاریخ را از مقداری که برای مرتب‌سازی و جست‌وجو ذخیره می‌کنید جدا کنید.'],
    body:[
      ['Keep the database date column in its existing format. Convert the user’s Jalali input at the application boundary and format it again for display.', 'قالب ستون تاریخ را حفظ کنید. ورودی شمسی را هنگام ورود به برنامه تبدیل کنید و برای نمایش، دوباره تاریخ شمسی بسازید.'],
      ['Check the calendar boundary with a real example. Adding thirty days to the fifth day of Dey should reach the fifth day of Bahman.', 'مرز ماه را با یک مثال واقعی بررسی کنید. اگر به پنجم دی سی روز اضافه کنیم باید به پنجم بهمن برسیم.'],
      ['Test the last day of Esfand in both leap and ordinary years. Use the calendar demo to compare the displayed day with the database value.', 'آخرین روز اسفند را در سال عادی و کبیسه تست کنید. در نمونهٔ تقویم، روز نمایش‌داده‌شده را با مقدار دیتابیس مقایسه کنید.'],
    ],
    code:'$date = JalaliDate::of(1405, 10, 5);\n$date->addDays(30); // 1405-11-05',
    pkg:'laravel-jalali',page:'models/'
  }
]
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

export function hubRoutes(pkgs,{cards,escape,site}){
  const render = (path,title,lead,content,type='WebPage')=>({
    path,
    seo:(_,lang)=>({title:tr(lang,title)+' | '+site.text[lang].brand,description:tr(lang,lead)}),
    data:(lang,t,url)=>[{'@type':type,url,name:tr(lang,title),headline:tr(lang,title),description:tr(lang,lead),inLanguage:lang}],
    body:lang=>`<main class="shell hub" id="main"><h1 class="poster">${tr(lang,title)}</h1><p class="hub-intro">${tr(lang,lead)}</p>${content(lang,base(lang))}</main>`
  })
  const directory=(lang,mode)=>grid(pkgs.map(p=>{
    const demo = p.playground ?? (p.picture==='toast' ? 'playground/' : null)
    const url = mode==='play' ? (demo ? p.docs[lang]+demo : base(lang)+'/#'+p.name) : p.docs[lang]+(p.guide??'install/')
    return tile(url,p.name,p.summary[lang])
  }).join(''))
  return [
    ...groups(pkgs).map(key=>render('/ecosystems/'+key+'/',categories[key],categories[key].slice(2),lang=>cards(pkgs.filter(p=>p.ecosystem===key),lang),'CollectionPage')),
    render('/docs/',labels.docs,['Installation guides and working examples for each package.','راهنمای نصب و مثال‌های کاربردی هر پکیج.'],lang=>directory(lang,'docs'),'CollectionPage'),
    render('/playground/',labels.playground,['Try a notification here, then open a package demo to explore its controls.','اعلان را اینجا امتحان کنید و برای تنظیمات بیشتر نمونهٔ هر پکیج را باز کنید.'],lang=>toastDemo(lang).replace(/<a href=.*?<\/a>/,'')+directory(lang,'play')),
    render('/releases/',labels.releases,['Latest published versions and release notes on GitHub.','آخرین نسخه‌های منتشرشده و یادداشت تغییرات در گیت‌هاب.'],lang=>releases(lang,pkgs)),
    render('/about/',labels.about,['Spirket builds open-source packages for Laravel and JavaScript.','اسپرکت ابزارهای متن‌باز برای لاراول و جاوااسکریپت می‌سازد.'],(lang,b)=>ecosystems(lang,pkgs)+`<h2>${site.text[lang].nameTitle}</h2><p>${site.text[lang].nameText}</p><a href="${b}/contributing/">${tr(lang,labels.contributing)} →</a>`),
    render('/contributing/',labels.contributing,['Report a bug, improve a translation or send a tested change.','گزارش خطا، بهبود ترجمه یا ارسال تغییر همراه با تست.'],lang=>`<h2>${tr(lang,['Contributors','مشارکت‌کنندگان'])}</h2><p><a href="${site.author.url}">${site.text[lang].authorName}</a> · ${tr(lang,['Maintainer','نگهدارنده'])}</p><p>${tr(lang,['Choose a repository. Include your framework version, a minimal example, the expected result and the actual output. Link your pull request to the issue and include a regression test.','مخزن را انتخاب کنید. نسخهٔ فریم‌ورک، مثال کوتاه، نتیجهٔ مورد انتظار و خروجی واقعی را بنویسید. درخواست تغییر را به گزارش متصل کنید و یک تست برای جلوگیری از تکرار خطا اضافه کنید.'])}</p>`+grid(pkgs.map(p=>tile((p.issueRepo??p.repo)+'/issues',p.name,tr(lang,['Browse issues','مشاهدهٔ گزارش‌ها']))).join(''))),
    render('/blog/',labels.blog,['Practical guides from Spirket projects.','راهنمای کاربردی پروژه‌های اسپرکت.'],(lang,b)=>grid(posts.map(post=>tile(b+'/blog/'+post.slug+'/',tr(lang,post.title),tr(lang,post.lead))).join('')),'CollectionPage'),
    ...posts.map(post=>render('/blog/'+post.slug+'/',post.title,post.lead,lang=>{
      const pkg=pkgs.find(p=>p.name===post.pkg)
      return `<article>${post.body.map((paragraph,i)=>`<p>${tr(lang,paragraph)}</p>${i===1?`<pre dir="ltr"><code>${escape(post.code)}</code></pre>`:''}`).join('')}<a href="${pkg.docs[lang]+post.page}">${site.text[lang].docs} →</a></article>`
    },'BlogPosting'))
  ]
}
