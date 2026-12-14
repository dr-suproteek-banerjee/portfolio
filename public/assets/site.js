function enhanceLanguageMenu() {
  const menu = document.querySelector('.language-switch');
  const summary = menu?.querySelector('summary');
  if (!menu || !summary) return;

  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });

  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.preventDefault();
    menu.open = false;
    summary.focus();
  });

  for (const link of menu.querySelectorAll('[data-language]')) {
    link.addEventListener('click', () => {
      link.hash = window.location.hash;
    });
  }
}

function enhanceTheme() {
  const toggle = document.querySelector('[data-theme-toggle]');
  if (!toggle) return;

  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const status = toggle.querySelector('[data-theme-status]');
  const label = toggle.getAttribute('aria-label');

  function reflectTheme(theme) {
    root.dataset.theme = theme;
    const description = toggle.dataset[theme];
    status.textContent = description;
    toggle.setAttribute('aria-pressed', String(theme === 'light'));
    toggle.title = `${label} · ${description}`;
    themeColor?.setAttribute('content', theme === 'light' ? '#f7f1e9' : '#141210');
  }

  reflectTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    reflectTheme(theme);
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {
      // A session can still switch themes without storage.
    }
  });
}

function enhanceProjects() {
  const filters = document.querySelector('[data-project-filters]');
  const cards = Array.from(document.querySelectorAll('[data-project]'));
  if (!filters || !cards.length) return;

  filters.hidden = false;
  const buttons = Array.from(filters.querySelectorAll('[data-filter]'));
  const status = document.createElement('p');
  status.className = 'sr-only';
  status.setAttribute('role', 'status');
  filters.after(status);
  const number = new Intl.NumberFormat(document.documentElement.lang);

  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const candidate of buttons) {
        candidate.setAttribute('aria-pressed', String(candidate === button));
      }
      const selected = button.dataset.filter;
      for (const card of cards) {
        card.hidden = selected !== 'all' && card.dataset.project !== selected;
      }
      const visible = cards.filter(card => !card.hidden).length;
      status.textContent = `${button.textContent.trim()} · ${number.format(visible)}`;
    });
  }

  const dialog = document.querySelector('[data-case-dialog]');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const caseTitle = dialog.querySelector('[data-case-title]');
  const caseCategory = dialog.querySelector('[data-case-category]');
  const caseSummary = dialog.querySelector('[data-case-summary]');
  const caseDetail = dialog.querySelector('[data-case-detail]');
  const caseStack = dialog.querySelector('[data-case-stack]');
  const caseArt = dialog.querySelector('[data-case-art]');
  const caseCode = dialog.querySelector('[data-case-code]');
  const close = dialog.querySelector('[data-case-close]');
  let current = 0;
  let openingButton;

  function showProject(index) {
    current = (index + cards.length) % cards.length;
    const card = cards[current];
    caseTitle.textContent = card.querySelector('h3').textContent;
    caseCategory.textContent = card.querySelector('.project-category').textContent;
    caseSummary.textContent = card.querySelector('.project-summary').textContent;
    caseDetail.textContent = card.querySelector('.project-details p').textContent;
    caseArt.replaceChildren(card.querySelector('[data-project-art]').cloneNode(true));
    caseStack.replaceChildren(card.querySelector('.stack').cloneNode(true));
    caseCode.href = card.querySelector('[data-project-link]').href;
  }

  function stepProject(direction) {
    showProject(current + direction);
    dialog.scrollTop = 0;
    caseTitle.focus({ preventScroll: true });
  }

  caseTitle.tabIndex = -1;
  cards.forEach((card, index) => {
    const trigger = card.querySelector('[data-case-trigger]');
    trigger.hidden = false;
    card.querySelector('.project-details').hidden = true;
    trigger.addEventListener('click', () => {
      openingButton = trigger;
      showProject(index);
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });

  close.addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-case-prev]').addEventListener('click', () => stepProject(-1));
  dialog.querySelector('[data-case-next]').addEventListener('click', () => stepProject(1));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => openingButton?.focus({ preventScroll: true }));
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    stepProject(event.key === 'ArrowLeft' ? -1 : 1);
  });
}

function enhanceReadingProgress() {
  const bar = document.querySelector('[data-progress]');
  const header = document.querySelector('body.portfolio-page .site-header');
  if (!bar || !header) return;

  const entries = Array.from(header.querySelectorAll('nav a[href^="#"], a.header-contact')).map(link => ({
    link,
    section: document.getElementById(link.hash.slice(1)),
  })).filter(entry => entry.section);
  let frame = 0;

  function update() {
    frame = 0;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const progress = range > 0 ? window.scrollY / range : 0;
    bar.style.setProperty('--progress', Math.min(1, Math.max(progress, 0)));

    const threshold = header.offsetHeight + Math.min(170, window.innerHeight * 0.24);
    let active;
    for (const { section } of entries) {
      if (section.getBoundingClientRect().top <= threshold) active = section;
    }
    if (progress > 0.98) active = entries.at(-1)?.section;

    for (const { link, section } of entries) {
      if (section === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function queueUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', queueUpdate, { passive: true });
  window.addEventListener('resize', queueUpdate);
  document.addEventListener('toggle', queueUpdate, true);
  document.querySelector('[data-project-filters]')?.addEventListener('click', queueUpdate);
  document.fonts?.ready.then(queueUpdate);
  queueUpdate();
}

function enhanceArtwork() {
  if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;

  for (const art of document.querySelectorAll('[data-project-art]')) {
    art.addEventListener('pointermove', event => {
      const bounds = art.getBoundingClientRect();
      const x = Math.round((event.clientX - bounds.left) / bounds.width * 100);
      const y = Math.round((event.clientY - bounds.top) / bounds.height * 100);
      art.style.setProperty('--glow-x', `${x}%`);
      art.style.setProperty('--glow-y', `${y}%`);
    }, { passive: true });
    art.addEventListener('pointerleave', () => {
      art.style.removeProperty('--glow-x');
      art.style.removeProperty('--glow-y');
    });
  }
}

function openLinkedExpertise() {
  const fields = new Map(Array.from(document.querySelectorAll('[data-expertise-link]'), link => [
    link.hash,
    document.getElementById(link.hash.slice(1)),
  ]));
  if (!fields.size) return;

  function reveal(hash) {
    const field = fields.get(hash);
    if (field) field.open = true;
  }

  for (const link of document.querySelectorAll('[data-expertise-link]')) {
    link.addEventListener('click', () => reveal(link.hash));
  }
  window.addEventListener('hashchange', () => reveal(window.location.hash));
  reveal(window.location.hash);
}

enhanceLanguageMenu();
enhanceTheme();
enhanceProjects();
enhanceReadingProgress();
enhanceArtwork();
openLinkedExpertise();
