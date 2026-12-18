let indexPromise = null;

function loadSearchIndex() {
  if (!indexPromise) {
    indexPromise = fetch('/search-index.json')
      .then(res => {
        if (!res.ok) throw new Error('Search index unavailable');
        return res.json();
      })
      .catch(err => {
        indexPromise = null;
        throw err;
      });
  }
  return indexPromise;
}

function rankResults(items, rawQuery) {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return items.slice(0, 8);
  }
  const terms = query.split(/\s+/).filter(Boolean);
  const scored = [];
  for (const item of items) {
    const title = item.title.toLowerCase();
    const desc = item.description.toLowerCase();
    const kw = (item.keywords || '').toLowerCase();
    const kind = item.kind.toLowerCase();
    const hay = `${title} ${desc} ${kw} ${kind}`;
    if (!terms.every(t => hay.includes(t))) continue;

    let score = 0;
    if (title.startsWith(query)) score += 20;
    else if (title.includes(query)) score += 12;
    if (item.kind === 'Tool') score += 6;
    for (const t of terms) {
      if (title.includes(t)) score += 4;
      if (kw.includes(t)) score += 2;
    }
    scored.push({ item, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 12).map(entry => entry.item);
}

function renderResults(listEl, results, emptyMsg) {
  listEl.innerHTML = '';
  if (!results.length) {
    const li = document.createElement('li');
    li.className = 'search-empty';
    li.textContent = emptyMsg;
    listEl.appendChild(li);
    return;
  }
  for (const item of results) {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.className = 'search-result-link';
    link.href = item.url;

    const head = document.createElement('div');
    head.className = 'search-result-head';
    const badge = document.createElement('span');
    badge.className = 'search-kind-badge';
    badge.textContent = item.kind;
    const title = document.createElement('strong');
    title.textContent = item.title;
    head.append(title, badge);

    const desc = document.createElement('p');
    desc.className = 'search-result-desc';
    desc.textContent = item.description;

    link.append(head, desc);
    li.appendChild(link);
    listEl.appendChild(li);
  }
}

async function runQuery(inputEl, listEl) {
  try {
    const items = await loadSearchIndex();
    const matches = rankResults(items, inputEl.value);
    renderResults(listEl, matches, `No matches for "${inputEl.value.trim()}". Try "A4", "Image", "module", or "twips".`);
  } catch {
    renderResults(listEl, [], 'Could not load search index right now.');
  }
}

/** Initializes both the header Search dialog and any inline `[data-inline-search]` input. */
export function initSiteSearch() {
  const dialog = document.getElementById('site-search-dialog');
  const openBtns = Array.from(document.querySelectorAll('[data-open-search]'));
  const closeBtn = document.getElementById('site-search-close');
  const modalInput = document.getElementById('site-search-input');
  const modalList = document.getElementById('site-search-results');

  let lastTrigger = null;

  function setModalOpen(open) {
    if (!dialog) return;
    dialog.dataset.open = String(open);
    dialog.setAttribute('aria-hidden', String(!open));
    dialog.inert = !open;
    if (open && modalInput && modalList) {
      modalInput.focus();
      runQuery(modalInput, modalList);
    } else if (!open && lastTrigger && lastTrigger.isConnected) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  if (dialog && dialog.dataset.bound !== 'true') {
    dialog.dataset.bound = 'true';
    openBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        lastTrigger = btn;
        setModalOpen(true);
      });
    });

    closeBtn?.addEventListener('click', () => setModalOpen(false));
    dialog.addEventListener('click', ev => {
      if (ev.target === dialog || ev.target.closest?.('.search-result-link')) {
        setModalOpen(false);
      }
    });

    modalInput?.addEventListener('input', () => runQuery(modalInput, modalList));

    document.addEventListener('keydown', ev => {
      if (ev.key === 'Escape' && dialog.dataset.open === 'true') {
        ev.preventDefault();
        setModalOpen(false);
        return;
      }
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        lastTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setModalOpen(dialog.dataset.open !== 'true');
      }
    });
  }

  document.querySelectorAll('[data-inline-search]').forEach(container => {
    const input = container.querySelector('input[type="search"]');
    const list = container.querySelector('[data-inline-search-results]');
    if (!input || !list || input.dataset.bound === 'true') return;
    input.dataset.bound = 'true';

    const syncInline = () => {
      if (!input.value.trim()) {
        list.hidden = true;
        list.innerHTML = '';
        return;
      }
      list.hidden = false;
      runQuery(input, list);
    };

    input.addEventListener('focus', () => loadSearchIndex().catch(() => {}), { once: true });
    input.addEventListener('input', syncInline);
    container.querySelectorAll('[data-search-suggest]').forEach(btn => {
      btn.addEventListener('click', () => {
        input.value = btn.getAttribute('data-search-suggest') || '';
        input.focus();
        syncInline();
      });
    });
    syncInline();
  });
}
