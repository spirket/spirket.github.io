// The blog. Posts that introduce a package are Markdown in src/blog/, one file for each language. The short guides are in this file.
import { guideUrl } from './guide.mjs';
import { readdirSync, readFileSync } from 'node:fs'
import { Marked } from 'marked'

const folder = new URL('./blog/', import.meta.url)
const tr = (lang, pair) => pair[lang === 'fa' ? 1 : 0]
const base = lang => (lang === 'fa' ? '/fa' : '')
const text = {
  blog: ['Blog', 'وبلاگ'],
  lead: ['Meet each Spirket package, and read short guides for common tasks.', 'معرفی پکیج‌های اسپرکت و راهنمای کوتاه برای کارهای رایج.'],
  guides: ['Short guides', 'راهنماهای کوتاه'],
  docs: ['Read the docs', 'مطالعه‌ی مستندات'],
  details: ['About the package', 'صفحه‌ی پکیج'],
  play: ['Playground', 'آزمایشگاه'],
  next: ['More posts', 'نوشته‌های دیگر'],
  published: ['Published', 'تاریخ انتشار'],
  language: ['Language', 'زبان'],
  works: ['Works with', 'سرویس‌هایی که پشتیبانی می‌شوند'],
}

// The first lines of a post are its fields, between two lines of ---.
const read = file => {
  const [, fields, body] = readFileSync(new URL(file, folder), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  return { ...Object.fromEntries(fields.split('\n').map(line => [line.slice(0, line.indexOf(':')), line.slice(line.indexOf(':') + 1).trim()])), body }
}
const introductions = pkgs => {
  const files = readdirSync(folder)
  return pkgs.flatMap(pkg => {
    const slug = 'introducing-' + pkg.name
    return files.includes(slug + '.en.md') ? [{ slug, pkg, en: read(slug + '.en.md'), fa: read(slug + '.fa.md') }] : []
  })
}

const guides = [
  {
    slug: 'confirmation-toasts',
    title: ['Confirm before publishing in React and Vue', 'تأیید انتشار در React و Vue'],
    lead: ['Use one explicit decision for a publish button, even when several notifications are visible.', 'حتی با چند اعلان هم‌زمان، تصمیم کاربر را برای همان درخواست انتشار دریافت کنید.'],
    body: [
      ['Ask for a specific action. “Publish draft” tells people more than “OK”. A confirmation stays open until the user answers. Closing it or pressing Escape returns false.', 'روی دکمه نام کار را بنویسید. «انتشار پیش‌نویس» از «باشه» روشن‌تر است. اعلان تا زمان پاسخ باز می‌ماند و بستن یا زدن Escape نتیجهٔ منفی می‌دهد.'],
      ['Call useToast inside a component under ToastProvider. Run this code in the click handler and wait for the decision before calling your API.', 'در کامپوننت زیرمجموعهٔ ToastProvider از useToast استفاده کنید. در رویداد کلیک، پیش از فراخوانی API منتظر پاسخ کاربر بمانید.'],
      ['Test Cancel, the close button and Escape. None should send a request. For decisions that must block navigation, use a modal dialog.', 'انصراف، بستن و Escape را امتحان کنید. در هیچ‌کدام نباید درخواست ارسال شود. اگر باید حرکت در صفحه متوقف شود از پنجرهٔ محاوره‌ای استفاده کنید.'],
    ],
    code: "const approved = await toast.confirm({\n  title: 'Publish this draft?',\n  content: 'Readers will see the new version.',\n  confirmLabel: 'Publish draft',\n  cancelLabel: 'Keep editing'\n})\nif (approved) await publishDraft()",
    pkg: 'toast-fly', page: { en: 'examples/confirm/', fa: '#confirm' }, date: '2026-12-28',
  },
  {
    slug: 'persian-dates',
    title: ['Keep Gregorian dates in storage and display Jalali dates', 'ذخیرهٔ تاریخ میلادی و نمایش تاریخ شمسی'],
    lead: ['Separate calendar formatting from the value used for sorting and queries.', 'نمایش تاریخ را از مقداری که برای مرتب‌سازی و جست‌وجو ذخیره می‌کنید جدا کنید.'],
    body: [
      ['Keep the database date column in its existing format. Convert the user’s Jalali input at the application boundary and format it again for display.', 'قالب ستون تاریخ را حفظ کنید. ورودی شمسی را هنگام ورود به برنامه تبدیل کنید و برای نمایش، دوباره تاریخ شمسی بسازید.'],
      ['Check the calendar boundary with a real example. Adding thirty days to the fifth day of Dey should reach the fifth day of Bahman.', 'مرز ماه را با یک مثال واقعی بررسی کنید. اگر به پنجم دی سی روز اضافه کنیم باید به پنجم بهمن برسیم.'],
      ['Test the last day of Esfand in both leap and ordinary years. Use the calendar demo to compare the displayed day with the database value.', 'آخرین روز اسفند را در سال عادی و کبیسه تست کنید. در نمونهٔ تقویم، روز نمایش‌داده‌شده را با مقدار دیتابیس مقایسه کنید.'],
    ],
    code: '$date = JalaliDate::of(1405, 10, 5);\n$date->addDays(30); // 1405-11-05',
    pkg: 'laravel-jalali', page: 'models/', date: '2026-12-28',
  },
]

const names = { php: 'PHP', go: 'Go', rust: 'Rust', tsx: 'React', vue: 'Vue', js: 'JavaScript' }

export function blogRoutes(pkgs, { escape, site, glyph, stage, render, grid, tile, categories }) {
  const posts = introductions(pkgs)
  const slugs = new Set([...posts, ...guides].map(post => post.slug))
  const day = (lang, date) => new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR-u-ca-persian' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(date))
  // A comment reads in its own direction, even in a line of code that runs from left to right.
  const code = source => escape(source).replace(/(^|\s)(\/\/ )(.*)$/gm, (_, before, slashes, words) => `${before}<span class="post-comment">${slashes}<bdi>${words}</bdi></span>`)
  const block = token => `<pre dir="ltr" tabindex="0"><code>${code(token.text)}</code></pre>`

  // Code blocks that follow each other are one example in several languages, so they become tabs.
  const tabs = (tokens, id, lang) => `<div class="post-tabs"><div role="tablist" aria-label="${tr(lang, text.language)}" dir="ltr">${tokens.map((token, i) => `<button type="button" role="tab" id="${id}-${i}-tab" aria-controls="${id}-${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${names[token.lang]}</button>`).join('')}</div>${tokens.map((token, i) => `<div role="tabpanel" id="${id}-${i}" aria-labelledby="${id}-${i}-tab"${i ? ' hidden' : ''}>${block(token)}</div>`).join('')}</div>`

  const logos = (pkg, lang) => `<ul class="post-logos" aria-label="${tr(lang, text.works)}">${pkg.supports.items.map(([, en, fa, logo]) => `<li>${logo ? `<img src="/assets/images/supports/${escape(logo)}" width="28" height="28" alt="" loading="lazy">` : `<i aria-hidden="true">${escape(tr(lang, [en, fa])[0])}</i>`}${escape(tr(lang, [en, fa]))}</li>`).join('')}</ul>`

  const article = (post, lang) => {
    // docs: is the package's documentation in this language, and post: is another post of the blog.
    const address = href => {
      if (href.startsWith('docs:')) return post.pkg.docs[lang] + href.slice(5)
      if (!href.startsWith('post:')) return href
      if (!slugs.has(href.slice(5))) throw new Error(`${post.slug} links to a missing post: ${href}`)
      return `${base(lang)}/blog/${href.slice(5)}/`
    }
    const marked = new Marked({
      renderer: {
        code: block,
        link({ href, tokens }) { return `<a href="${escape(address(href))}">${this.parser.parseInline(tokens)}</a>` },
        codespan: ({ text }) => `<code dir="ltr">${escape(text)}</code>`,
      },
    })
    const parts = []
    const tokens = marked.lexer(post[lang].body).filter(token => token.type !== 'space')
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i]
      if (token.type === 'code') {
        const group = [token]
        while (tokens[i + 1]?.type === 'code') group.push(tokens[++i])
        parts.push(group.length > 1 ? tabs(group, 'code-' + parts.length, lang) : block(token))
      } else if (token.raw.trim() === '{{demo}}') parts.push(`<div class="post-demo" data-package>${stage(post.pkg, lang)}</div>`)
      else if (token.raw.trim() === '{{supports}}') parts.push(logos(post.pkg, lang))
      else parts.push(marked.parser([token]))
    }
    return parts.join('\n')
  }

  const dated = (post, lang) => `<p class="post-date"><span class="sr-only">${tr(lang, text.published)}: </span><time datetime="${post.date}">${day(lang, post.date)}</time></p>`
  const card = (post, lang) => `<a class="hub-tile post-card" href="${base(lang)}/blog/${post.slug}/"><span class="post-name">${glyph(post.pkg)}<bdi lang="en" dir="ltr">${escape(post.pkg.name)}</bdi></span><strong>${escape(post[lang].title)}</strong><span>${escape(post[lang].lead)}</span></a>`
  const short = (post, lang) => tile(`${base(lang)}/blog/${post.slug}/`, tr(lang, post.title), tr(lang, post.lead))
  const data = post => ({ datePublished: post.date, dateModified: post.date, author: { '@type': 'Person', name: site.author.name, url: site.author.url } })

  return [
    render('/blog/', text.blog, text.lead, lang => Object.keys(categories).map(key => {
      const group = posts.filter(({ pkg }) => pkg.ecosystem === key)
      return group.length ? `<h2>${tr(lang, categories[key])}</h2>${grid(group.map(post => card(post, lang)).join(''))}` : ''
    }).join('') + `<h2>${tr(lang, text.guides)}</h2>${grid(guides.map(post => short(post, lang)).join(''))}`, { type: 'CollectionPage' }),
    ...posts.map(post => render(`/blog/${post.slug}/`, [post.en.title, post.fa.title], [post.en.lead, post.fa.lead], (lang, b) => {
      const { pkg } = post
      const others = [...posts.filter(other => other !== post && other.pkg.ecosystem === pkg.ecosystem), ...posts.filter(other => other.pkg.ecosystem !== pkg.ecosystem)].slice(0, 3)
      return `${dated(post.en, lang)}<article class="post">${article(post, lang)}
        <p class="post-links"><a href="${escape(guideUrl(pkg, lang))}">${tr(lang, text.docs)}</a><a href="${b}/packages/${pkg.name}/">${tr(lang, text.details)}</a>${pkg.ecosystem === 'javascript' ? `<a href="${escape(pkg.docs.en + (pkg.playground ?? '#play'))}">${tr(lang, text.play)}</a>` : ''}<a href="${escape(pkg.repo)}" lang="en">GitHub</a></p></article>
        <h2>${tr(lang, text.next)}</h2>${grid(others.map(other => card(other, lang)).join(''))}`
    }, { type: 'BlogPosting', name: 'post-page', data: data(post.en) })),
    ...guides.map(post => render(`/blog/${post.slug}/`, post.title, post.lead, lang => {
      const pkg = pkgs.find(p => p.name === post.pkg)
      return `${dated(post, lang)}<article class="post">${post.body.map((paragraph, i) => `<p>${tr(lang, paragraph)}</p>${i === 1 ? block({ text: post.code }) : ''}`).join('')}<p class="post-links"><a href="${pkg.docs[lang] + (post.page[lang] ?? post.page)}">${site.text[lang].docs}</a></p></article>`
    }, { type: 'BlogPosting', name: 'post-page', data: data(post) })),
  ]
}
