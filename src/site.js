{
  const plusDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);
  const iso = (date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  const persian = (options) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', options);
  const part = (date, type) =>
    persian({ day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }).formatToParts(date).find((p) => p.type === type).value;

  // Types sample titles into a field that nobody has touched yet, one letter at a time,
  // and stops for good at the first touch. The field is then empty for the visitor.
  const typing = (box, field, titles, show) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const live = box.querySelector('[aria-live]');
    const layer = Object.assign(document.createElement('span'), { className: 'typed', dir: 'rtl', lang: 'fa', ariaHidden: 'true' });
    const text = document.createElement('span');
    layer.append(text, document.createElement('i'));
    let at = 0;
    let shown = [...titles[0]];
    let grow = false;
    let timer;
    const step = () => {
      const whole = [...titles[at]];
      let wait = 35;
      if (grow) {
        shown = whole.slice(0, shown.length + 1);
        grow = shown.length < whole.length;
        wait = grow ? 60 + Math.random() * 80 : 1800;
      } else {
        shown.pop();
        if (!shown.length) {
          at = (at + 1) % titles.length;
          grow = true;
          wait = 450;
        }
      }
      text.textContent = shown.join('');
      show(text.textContent);
      timer = setTimeout(step, wait);
    };
    const stop = () => {
      if (!layer.isConnected) return;
      clearTimeout(timer);
      layer.remove();
      box.classList.remove('typing');
      live?.setAttribute('aria-live', 'polite');
      show('');
    };
    text.textContent = titles[0];
    field.value = '';
    field.after(layer);
    box.classList.add('typing');
    live?.setAttribute('aria-live', 'off');
    show(titles[0]);
    for (const touch of ['pointerdown', 'focusin', 'keydown']) box.addEventListener(touch, stop);
    timer = setTimeout(step, 1800);
  };

  // The first page shows one package at a time, chosen by its button or by the address.
  document.querySelectorAll('[data-picker]').forEach((picker) => {
    const buttons = [...picker.querySelectorAll('[data-show]')];
    const panels = [...picker.querySelectorAll('[data-shown]')];
    if (buttons.length < 2) return;
    const show = (name, reach) => {
      if (!panels.some((panel) => panel.id === name)) return false;
      panels.forEach((panel) => (panel.hidden = panel.id !== name));
      buttons.forEach((button) => button.setAttribute('aria-pressed', button.dataset.show === name));
      if (reach) buttons.find((button) => button.dataset.show === name).scrollIntoView({ block: 'nearest', inline: 'center' });
      return true;
    };
    picker.querySelector('[data-pick]').hidden = false;
    picker.addEventListener('click', ({ target }) => {
      const button = target.closest('[data-show]');
      if (button && show(button.dataset.show, true)) history.replaceState(null, '', `#${button.dataset.show}`);
    });
    const fromAddress = () => show(decodeURIComponent(location.hash.slice(1)), true);
    addEventListener('hashchange', fromAddress);
    fromAddress() || show(panels[0].id);
  });

  // The list of packages in the footer closes at a click outside it, and at Escape.
  document.addEventListener('click', ({ target }) => document.querySelectorAll('details.report[open]').forEach((list) => list.contains(target) || (list.open = false)));
  document.addEventListener('keydown', ({ key }) => key === 'Escape' && document.querySelectorAll('details.report[open]').forEach((list) => ((list.open = false), list.querySelector('summary').focus())));

  // Sets up everything inside root: the calendars, the language tabs and the catalog.
  const start = (root = document) => {
    root.querySelectorAll('[data-failover]').forEach((picture) => {
      const states = JSON.parse(picture.dataset.failover);
      const part = (name) => picture.querySelector(`[data-failover-${name}]`);
      let at = 0;
      part('next').addEventListener('click', () => {
        at = (at + 1) % states.length;
        ['first', 'second', 'result'].forEach((name, index) => (part(name).textContent = states[at][index]));
        part('first').dataset.kind = states[at][4];
        part('second').dataset.kind = states[at][5];
        // The phone shows the message only when a provider sent it.
        const kind = states[at][3];
        part('phone').dataset.state = kind;
        part('note').textContent = part('phone').dataset[kind] ?? '';
      });
    });

    root.querySelectorAll('[data-receipt]').forEach((picture) => {
      const states = JSON.parse(picture.dataset.receipt);
      const part = (name) => picture.querySelector(`[data-receipt-${name}]`);
      let at = 0;
      part('next').addEventListener('click', () => {
        at = (at + 1) % states.length;
        [part('status').textContent, part('then').textContent, part('label').textContent] = states[at];
        part('badge').dataset.state = states[at][0];
      });
    });

    root.querySelectorAll('[data-transfer]').forEach((picture) => {
      const states = JSON.parse(picture.dataset.transfer);
      const part = (name) => picture.querySelector(`[data-transfer-${name}]`);
      let at = 0;
      part('next').addEventListener('click', () => {
        at = (at + 1) % states.length;
        const [head, tail, tomans, plus] = states[at];
        part('head').textContent = head;
        part('tail').textContent = tail;
        part('equals').textContent = picture.dataset.equals.replace('{t}', tomans);
        part('order').textContent = picture.dataset.order.replace('{n}', plus);
      });
    });

    root.querySelectorAll('[data-slugs]').forEach((picture) => {
      const titles = JSON.parse(picture.dataset.slugs);
      const part = (name) => picture.querySelector(`[data-slug-${name}]`);
      const title = part('title');
      let at = 0;
      part('next').addEventListener('click', () => {
        at = (at + 1) % titles.length;
        title.value = titles[at][0];
        part('persian').textContent = titles[at][1];
        part('finglish').textContent = titles[at][2];
      });
      // The package's docs have its rules in JavaScript. With them the visitor can type a title.
      if (!picture.dataset.rules) return;
      const rules = document.createElement('script');
      rules.src = picture.dataset.rules;
      rules.onload = () => {
        if (!window.spirketSlug) return;
        title.readOnly = false;
        part('label').textContent = picture.dataset.type;
        const show = (value) => {
          const persian = window.spirketSlug.persian(value);
          part('persian').textContent = persian || (value.trim() ? picture.dataset.none : '');
          part('finglish').textContent = persian ? window.spirketSlug.finglish(value).slug : '';
        };
        title.addEventListener('input', () => show(title.value));
        typing(picture, title, titles.map(([text]) => text), show);
        title.addEventListener('keydown', (event) => event.key === 'Enter' && event.preventDefault());
      };
      document.head.append(rules);
    });

    root.querySelectorAll('[data-calendar]').forEach((calendar) => {
      const leaf = calendar.querySelector('[data-leaf]');
      const root = calendar.closest('[data-package]');
      const tear = root.querySelector('[data-tear]');
      const back = root.querySelector('[data-today]');
      const today = plusDays(new Date(), 0);
      let shown = today;

      const draw = () => {
        const text = {
          weekday: part(shown, 'weekday'),
          day: part(shown, 'day'),
          month: `${part(shown, 'month')} ${part(shown, 'year')}`,
          gregorian: new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(shown),
        };
        for (const [name, value] of Object.entries(text)) leaf.querySelector(`[data-${name}]`).textContent = value;
        leaf.toggleAttribute('data-friday', shown.getDay() === 5);
        root.querySelector('[data-page]').textContent = `${text.weekday} ${text.day} ${text.month}`;
        root.querySelector('[data-database]').textContent = iso(shown);
        back.disabled = +shown === +today;
      };

      tear.addEventListener('click', () => {
        calendar.querySelector('.torn')?.remove();
        const torn = leaf.cloneNode(true);
        torn.classList.add('torn', 'absolute', 'inset-0');
        torn.setAttribute('aria-hidden', 'true');
        leaf.after(torn);
        setTimeout(() => torn.remove(), 760);
        shown = plusDays(shown, 1);
        draw();
      });
      back.addEventListener('click', () => {
        shown = today;
        draw();
        tear.focus();
      });
      draw();
    });

    // Language tabs, with the arrow keys that a tab list needs.
    root.querySelectorAll('[role=tablist]').forEach((list) => {
      const tabs = [...list.querySelectorAll('[role=tab]')];
      const select = (tab) =>
        tabs.forEach((other) => {
          const on = other === tab;
          other.setAttribute('aria-selected', on);
          other.tabIndex = on ? 0 : -1;
          document.getElementById(other.getAttribute('aria-controls')).hidden = !on;
        });
      tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => select(tab));
        tab.addEventListener('keydown', (event) => {
          const forward = getComputedStyle(list).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
          const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
          const next = { Home: tabs[0], End: tabs.at(-1) }[event.key] ?? (step && tabs.at((index + (event.key === forward ? 1 : -1)) % tabs.length));
          if (!next) return;
          event.preventDefault();
          select(next);
          next.focus();
        });
      });
    });

    // The catalog: the search words and the language filter work together, and stay in the address.
    root.querySelectorAll('[data-catalog]').forEach((catalog) => {
      const input = catalog.querySelector('input[type=search]');
      const filters = [...catalog.querySelectorAll('[data-filter]')];
      const rows = [...catalog.querySelectorAll('[data-cards] > li')];
      const total = catalog.querySelector('[data-count]');
      const fa = document.documentElement.lang === 'fa' || catalog.closest('[lang]')?.lang === 'fa';
      let language = '';

      const apply = (remember = true) => {
        const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        let shown = 0;
        for (const row of rows) {
          const match = (!language || row.dataset.languages.split(' ').includes(language)) && words.every((word) => row.dataset.words.includes(word));
          row.hidden = !match;
          shown += match;
        }
        filters.forEach((button) => button.setAttribute('aria-pressed', button.dataset.filter === language));
        const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en').format(shown);
        total.textContent = (shown === 1 ? catalog.dataset.one : catalog.dataset.many).replace('{n}', number);
        catalog.querySelector('[data-cards]').hidden = !shown;
        catalog.querySelector('[data-empty]').hidden = !!shown;
        if (!remember) return;
        const query = new URLSearchParams();
        if (input.value.trim()) query.set('q', input.value.trim());
        if (language) query.set('language', language);
        try {
          history.replaceState(null, '', `${location.pathname}${query.size ? `?${query}` : ''}`);
        } catch {
          // The address can't always be changed; the list still works.
        }
      };

      const asked = new URLSearchParams(location.search);
      input.value = asked.get('q') ?? '';
      if (filters.some((button) => button.dataset.filter === asked.get('language'))) language = asked.get('language');
      apply(false);

      input.addEventListener('input', () => apply());
      catalog.querySelector('[data-search]').addEventListener('submit', (event) => event.preventDefault());
      filters.forEach((button) =>
        button.addEventListener('click', () => {
          language = button.dataset.filter;
          apply();
        }),
      );
      catalog.querySelector('[data-clear]').addEventListener('click', () => {
        input.value = '';
        language = '';
        apply();
        input.focus();
      });
    });
  };

  document.addEventListener('click', async ({ target }) => {
    const copy = target.closest('[data-copy]');
    if (copy && !copy.dataset.label) {
      try {
        await navigator.clipboard.writeText(copy.dataset.copy);
      } catch {
        // Without clipboard access, select the command so that it can be copied by hand.
        getSelection().selectAllChildren(copy.parentElement.querySelector('code'));
        return;
      }
      copy.dataset.label = copy.textContent;
      copy.textContent = copy.dataset.done;
      setTimeout(() => {
        copy.textContent = copy.dataset.label;
        delete copy.dataset.label;
      }, 1600);
    }
  });

  // Close the phone menu after a choice, or with Escape.
  document.addEventListener('click', ({ target }) => {
    document.querySelectorAll('header details[open]').forEach((menu) => {
      if (!menu.contains(target) || target.closest('a')) menu.open = false;
    });
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('header details[open]').forEach((menu) => {
      menu.open = false;
      menu.querySelector('summary').focus();
    });
  });

  // A long list shows its first rows on a phone, with a button for the rest.
  document.querySelectorAll('[data-fold]').forEach((list) => {
    if (list.children.length <= Number(list.dataset.fold) + 2) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'unfold';
    button.textContent = list.dataset.foldLabel;
    button.addEventListener('click', () => {
      list.classList.remove('folded');
      button.remove();
    });
    list.classList.add('folded');
    list.after(button);
  });

  // The latest version comes from Packagist when the page opens. Downloads show only once they say something.
  const asked = new Map();
  document.querySelectorAll('[data-packagist]').forEach((place) => {
    const name = place.dataset.packagist;
    if (!asked.has(name)) asked.set(name, fetch(`https://packagist.org/packages/${name}.json`).then((answer) => (answer.ok ? answer.json() : null)).catch(() => null));
    asked.get(name).then((data) => {
      const versions = Object.values(data?.package?.versions ?? {}).filter((version) => /^v?\d+\.\d+\.\d+$/.test(version.version));
      const latest = versions.sort((a, b) => new Date(b.time) - new Date(a.time))[0];
      if (!latest) return;
      const persian = document.documentElement.lang === 'fa';
      const total = data.package.downloads?.total ?? 0;
      if (place.dataset.least && total < Number(place.dataset.least)) return;
      // The build already wrote this version and its date.
      if (place.querySelector('[data-version]')?.textContent === latest.version.replace(/^v?/, 'v')) return;
      place.querySelectorAll('[data-version]').forEach((part) => (part.textContent = latest.version.replace(/^v?/, 'v')));
      place.querySelectorAll('[data-released]').forEach((part) => {
        part.dateTime = latest.time.slice(0, 10);
        part.textContent = new Intl.DateTimeFormat(persian ? 'fa-IR-u-ca-persian' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(latest.time));
      });
      place.querySelectorAll('[data-downloads]').forEach((part) => (part.textContent = total.toLocaleString(persian ? 'fa-IR' : 'en-US')));
      place.hidden = false;
    });
  });

  window.spirket = { start };
  start();
}

document.querySelectorAll('[data-demo]').forEach((box) => {
  const button = box.querySelector('button')
  const message = box.querySelector('[role=status]')
  const fa = document.documentElement.lang === 'fa'
  const original = [message.textContent, button.textContent]
  button.addEventListener('click', () => {
    const saved = button.dataset.saved !== 'true'
    button.dataset.saved = String(saved)
    message.textContent = saved ? (fa ? 'تغییرات ذخیره شد.' : 'Changes saved.') : original[0]
    button.textContent = saved ? (fa ? 'تکرار نمونه' : 'Reset demo') : original[1]
  })
})

document.querySelectorAll('.range-demo').forEach(demo => {
  const days = [...demo.querySelectorAll('button')];
  const fa = demo.closest('[lang]')?.lang === 'fa';
  let pending = null;
  days.forEach((button, index) => button.addEventListener('click', () => {
    const first = Math.min(pending ?? index, index);
    const last = Math.max(pending ?? index, index);
    pending = pending === null ? index : null;
    days.forEach((day, i) => {
      day.setAttribute('aria-pressed', String(i >= first && i <= last));
      day.toggleAttribute('data-start', i === first);
      day.toggleAttribute('data-end', i === last);
    });
    const label = i => days[i].getAttribute('aria-label');
    demo.querySelector('output').textContent = pending !== null
      ? label(first) + (fa ? ' · پایان را انتخاب کنید' : ' · Pick end date')
      : first === last ? label(first) : fa
        ? days[first].textContent + ' تا ' + label(last)
        : label(first) + ' – ' + label(last);
  }));
});

document.querySelectorAll('[data-managers]').forEach(group => {
  group.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    group.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    const manager = button.textContent.toLowerCase();
    group.parentElement.querySelectorAll('[data-copy]').forEach(copy => {
      const current = copy.dataset.copy;
      const command = manager + (manager === 'npm' ? ' install ' : ' add ') + current.split(' ').at(-1);
      copy.dataset.copy = command;
      copy.setAttribute('aria-label', copy.getAttribute('aria-label').replace(current, command));
      copy.parentElement.querySelector('code').textContent = command;
    });
  });
});

// In a post, one choice of language holds for all its examples.
document.querySelectorAll('.post').forEach(post => {
  const tabs = [...post.querySelectorAll('.post-tabs [role=tab]')];
  let busy = false;
  post.addEventListener('click', ({ target }) => {
    const tab = target.closest('.post-tabs [role=tab]');
    if (!tab || busy) return;
    const top = tab.getBoundingClientRect().top;
    busy = true;
    tabs.filter(other => other !== tab && other.textContent === tab.textContent).forEach(other => other.click());
    busy = false;
    // The examples above can change their height, and the chosen one must stay under the pointer.
    scrollBy({ top: tab.getBoundingClientRect().top - top, behavior: 'instant' });
  });
});
