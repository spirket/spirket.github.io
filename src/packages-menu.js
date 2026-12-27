// The "Packages" menu of spirket.github.io and of every package's docs.
//
//   <spirket-packages lang="en" current="laravel-jalali"><a href="https://spirket.github.io/packages/">Packages</a></spirket-packages>
//   <script src="https://spirket.github.io/assets/packages-menu.js" defer></script>
//
// The link inside is what shows until this file loads, and if it never does.
// build.mjs writes the list of packages into this file, so a new package appears in every menu by itself.
// The page can set the colors: --sp-panel, --sp-ink, --sp-quiet, --sp-line, --sp-hover, --sp-accent, --sp-on-accent.
(() => {
  const data = __DATA__;

  const style = `
    :host { position: relative; display: inline-flex; }
    * { box-sizing: border-box; }
    button { display: inline-flex; align-items: center; gap: .4em; min-block-size: 2.75rem; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; transition: color .15s; }
    button:hover, button[aria-expanded="true"] { color: var(--sp-button-hover, var(--sp-accent, #ff9d45)); }
    button svg { inline-size: .75em; block-size: .75em; fill: none; stroke: currentColor; stroke-width: 2; transition: transform .15s; }
    button[aria-expanded="true"] svg { transform: rotate(180deg); }
    :focus-visible { outline: 2px solid var(--sp-accent, #ff9d45); outline-offset: 3px; border-radius: 4px; }
    .panel { position: absolute; inset-block-start: calc(100% + .5rem); z-index: 50; inline-size: min(27rem, 100vw - 1.5rem); max-block-size: min(34rem, 100dvh - 6rem); display: flex; flex-direction: column; border: 1px solid var(--sp-line, #2c3037); border-radius: .75rem; background: var(--sp-panel, #15171b); color: var(--sp-ink, #f6e3c5); box-shadow: 0 1.5rem 3rem -1rem #000c; overflow: hidden; text-align: start; font-size: 1rem; font-weight: 400; line-height: 1.5; animation: open .14s ease-out; }
    .panel[hidden] { display: none; }
    @keyframes open { from { opacity: 0; transform: translateY(-.35rem); } }
    ul { flex: 1; min-block-size: 0; margin: 0; padding: .5rem; overflow-y: auto; list-style: none; overscroll-behavior: contain; }
    li a { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; column-gap: .85rem; padding: .6rem .7rem; border-radius: .5rem; color: inherit; text-decoration: none; transition: background-color .12s; }
    li a:hover, li a:focus-visible { background: var(--sp-hover, #2c3037); }
    li a:focus-visible { outline-offset: -2px; }
    li svg { inline-size: 1.5rem; block-size: 1.5rem; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; color: var(--sp-quiet, #a4a9b2); transition: color .12s; }
    li a:hover svg, li a:focus-visible svg, [aria-current] svg, [aria-current] .title { color: var(--sp-accent, #ff9d45); }
    .name { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; column-gap: .75rem; }
    .title { font-weight: 650; }
    .name code { color: var(--sp-quiet, #a4a9b2); font: 500 .78125rem/1.6 "JetBrains Mono", ui-monospace, monospace; }
    .about { display: block; overflow: hidden; color: var(--sp-quiet, #a4a9b2); font-size: .84375rem; line-height: 1.6; text-overflow: ellipsis; white-space: nowrap; }
    .all { display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-block-size: 3.25rem; padding-inline: 1.35rem; border-block-start: 1px solid var(--sp-line, #2c3037); color: inherit; font-weight: 650; text-decoration: none; }
    .all:hover, .all:focus-visible { background: var(--sp-accent, #ff9d45); color: var(--sp-on-accent, #0a0b0d); }
    .all:focus-visible { outline-offset: -3px; outline-color: var(--sp-on-accent, #0a0b0d); }
    .all span { font-weight: 400; opacity: .8; }
    @media (prefers-reduced-motion: reduce) { .panel { animation: none; } button, svg, li a { transition: none; } }
  `;

  const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  class Packages extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const lang = this.getAttribute('lang') === 'fa' ? 'fa' : 'en';
      const t = data[lang];
      const current = this.getAttribute('current');
      const label = this.textContent.trim() || t.label;
      this.setAttribute('dir', t.dir);

      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `<style>${style}</style>
        <button type="button" part="button" aria-expanded="false" aria-controls="panel">${escape(label)}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4"/></svg></button>
        <div class="panel" id="panel" part="panel" hidden>
          <ul>${t.items.map((item) => `
            <li><a href="${escape(item.href)}"${item.name === current ? ' aria-current="page"' : ''}>
              <svg viewBox="0 0 24 24" aria-hidden="true">${item.glyph}</svg>
              <span><span class="name"><span class="title">${escape(item.title ?? item.name)}</span>${item.title ? `<code lang="en" dir="ltr">${escape(item.name)}</code>` : ''}</span>
              <span class="about">${escape(item.summary)}</span></span>
            </a></li>`).join('')}
          </ul>
          <a class="all" href="${escape(t.all)}">${escape(t.seeAll)}<span>${escape(t.count)}</span></a>
        </div>`;

      const button = root.querySelector('button');
      const panel = root.querySelector('.panel');
      const links = () => [...panel.querySelectorAll('a')];

      const place = () => {
        // The panel starts under the word, and moves only as far as it must to stay on the screen.
        panel.style.left = '0px';
        const host = this.getBoundingClientRect();
        const width = panel.offsetWidth;
        const edge = 12;
        const wanted = t.dir === 'rtl' ? host.right - width : host.left;
        const left = Math.max(edge, Math.min(wanted, document.documentElement.clientWidth - width - edge));
        panel.style.left = `${left - host.left}px`;
      };
      const close = (focus) => {
        if (panel.hidden) return;
        panel.hidden = true;
        button.setAttribute('aria-expanded', 'false');
        if (focus) button.focus();
      };
      const open = () => {
        panel.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        place();
      };

      button.addEventListener('click', () => (panel.hidden ? open() : close()));
      button.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowDown') return;
        event.preventDefault();
        open();
        links()[0].focus();
      });
      panel.addEventListener('keydown', (event) => {
        const all = links();
        const at = all.indexOf(root.activeElement);
        const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[event.key];
        if (to === undefined) return;
        event.preventDefault();
        if (to < 0) button.focus();
        else all[Math.min(to, all.length - 1)].focus();
      });
      this.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !panel.hidden) {
          event.stopPropagation();
          close(true);
        }
      });
      this.addEventListener('focusout', (event) => {
        // A press on a link may move the focus nowhere, so only a move to another part of the page closes the menu.
        const to = event.relatedTarget;
        if (to && !this.contains(to) && !root.contains(to)) close();
      });
      document.addEventListener('pointerdown', (event) => {
        if (!event.composedPath().includes(this)) close();
      });
      addEventListener('resize', () => panel.hidden || place());
    }
  }

  if (!customElements.get('spirket-packages')) customElements.define('spirket-packages', Packages);
})();
