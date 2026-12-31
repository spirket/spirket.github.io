# Spirket — Open-source packages for Laravel, React and Vue

Browse the [Spirket package catalog](https://spirket.github.io/packages/) in English or [Persian](https://spirket.github.io/fa/packages/). Find installation commands, documentation and interactive examples.

- **Laravel** — [Payment gateways and BNPL](https://spirket.github.io/laravel-pardakht/), [card-to-card payments](https://spirket.github.io/laravel-card-to-card/), [SMS delivery](https://spirket.github.io/laravel-payamak/), [Jalali dates](https://spirket.github.io/laravel-jalali/) and [Persian slugs](https://spirket.github.io/laravel-sluggable-fa/).
- **TypeScript** — [Date and range pickers](https://spirket.github.io/datewheel/), [toast notifications](https://spirket.github.io/toast-fly/), [guided product tours](https://spirket.github.io/tour/), [bank cards](https://spirket.github.io/cardface/) and [flowcharts](https://spirket.github.io/flow/).

The website has a home page, a catalog at `/packages/` with search and a language filter, and a page for each package. Every page exists in both languages, with its own title, description and structured data for search engines.

[Documentation](https://spirket.github.io/docs/) · [Playground](https://spirket.github.io/playground/) · [Blog](https://spirket.github.io/blog/) · [Releases](https://spirket.github.io/releases/)

The catalog uses the `ecosystem` field to build categories. Laravel and JavaScript are live. AI and developer tools appear after their first package is listed. Add bilingual editorial content in `src/hub.mjs`.

The [Toast Fly](https://spirket.github.io/toast-fly/) site is published by its [own repository](https://github.com/spirket/toast-fly), as the Laravel packages' docs are.

The [Datewheel](https://spirket.github.io/datewheel/), [Tour](https://spirket.github.io/tour/), [Cardface](https://spirket.github.io/cardface/) and [Flow](https://spirket.github.io/flow/) sites ship from `public/datewheel/`, `public/tour/`, `public/cardface/` and `public/flow/`. Run `npm run site` in the [Datewheel](https://github.com/spirket/datewheel), [Tour](https://github.com/spirket/tour), [Cardface](https://github.com/spirket/cardface) or [Flow](https://github.com/spirket/flow) repository, and copy its `site-dist/` here without the `.tgz`. Keep previous archives available for existing links. Check the [playground](https://spirket.github.io/datewheel/#play) and [docs](https://spirket.github.io/datewheel/install/) after deployment.

## Add a package

Add an entry to `packages.json` and push to `main`. The site publishes itself, and the package gets its own page, a card in the catalog and a line in the sitemap.

- `name`, `summary` and `install` are required. Include `repo` when the source repository is public. `install` holds, for each language, the `command`, the `registry` link and a few lines of `code` with their results.
- `docs` is the documentation link in each language, and `guide` is the page or `#anchor` that "Read the docs" opens there. Without it, that is `install/`. When the two languages have different addresses, `guide` holds one for each. The pages listed on the package's page are in `guides.json`, where a fourth value is the page's address in the Persian docs when it differs.
- `playground` is the address of the demo, after the English `docs` link.
- `sitemap` is optional: the address of the sitemap of the package's own docs. It is listed in `robots.txt`.
- `keywords` are extra words that the catalog search finds, in each language.
- `seo` is the page's title and description for search engines, in each language. Without it, the name and the summary are used.
- `menu` is the short line under the package in the Packages menu, in each language. Keep it under about 40 characters, so that it fits on one line. Without it, the summary is used.
- `license`, `requires`, `features` and `reliability` fill the package's page.
- `"featured": true` also shows the package's panel on the home page.
- `picture` is optional. `"calendar"` shows the tear-off Jalali calendar. The pictures are in `build.mjs`.

## Add a blog post

A post that introduces a package is two Markdown files, `src/blog/introducing-<package>.en.md` and `.fa.md`, with the same sections and examples. The build finds them by the package's name and adds them to the blog and the sitemap.

- The lines between the two `---` are the package, the date, the title and the lead.
- Code blocks that follow each other are one example in several languages, and become tabs.
- `{{demo}}` shows the package's picture, and `{{supports}}` the logos of the services that it works with.
- `docs:install/` links to a page of the package's docs in the same language, and `post:<slug>` to another post.

## Build it on your computer

Node 22 or newer:

```
npm install
npm run build
```

The result is in `dist/`. The links start at the root of the site, so serve that folder, for example with `npx serve dist`.

## Change the address

The address without a custom domain is `url` in `site.json`.

For your own domain, put the domain in `domain` in `site.json`, then set the same domain in the repository under Settings, Pages, and add the DNS records that GitHub shows.

## After the first publish

Add the site to Google Search Console and Bing Webmaster Tools, and submit `sitemap.xml` there.

## Files at the root

A file in `public/` is copied to the root of the site unchanged. `googlef1c368d67c7f6f6f.html` proves the site to Google Search Console, so keep it.

## The Packages menu

`src/packages-menu.js` is the dropdown under "Packages". The build writes the list of packages into it and publishes it as `assets/packages-menu.js`, so a new package appears in the menu of this site and of every package's docs with no other change. A docs site uses it like this:

```html
<spirket-packages lang="en" current="the-package-name"><a href="https://spirket.github.io/packages/">Packages</a></spirket-packages>
<script src="https://spirket.github.io/assets/packages-menu.js" defer></script>
```

The link inside is what shows if the file doesn't load. The menu groups the packages by ecosystem in up to three columns, with the `menu` line under each name and a search box. It never gets taller than the screen: when there are more packages than fit, the list scrolls inside it.

## npm availability

Each site deployment checks the public npm registry for JavaScript packages.
The package name, repository URL and maintainer must match the checks in
`src/npm.mjs`. A package that npm does not have, or that fails the check, gets no npm button.
The two playgrounds read `/npm-packages.json` from the same deployment.
After the first npm publish, run **Publish the site** from GitHub Actions
to refresh all three install sections. Run `node --test src/npm.test.mjs`
to check both the preview and registry paths.
