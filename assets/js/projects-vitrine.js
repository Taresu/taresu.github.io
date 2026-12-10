// Projects showcase: a grouped list and one stage on desktop, snapping slides on mobile.
// Announces every activation with a `projects:activate` event so the demos can start on demand.
(function () {
  'use strict';

  const section = document.getElementById('projetos');
  const vitrine = section?.querySelector('[data-vitrine]');
  if (!vitrine) return;

  const projects = [...vitrine.querySelectorAll('article[data-project]')];
  const items = [...vitrine.querySelectorAll('[data-project-target]')];
  const rail = vitrine.querySelector('[data-rail]');
  const bar = vitrine.querySelector('[data-rail-bar]');
  const groupLabel = vitrine.querySelector('[data-rail-group]');
  const countLabel = vitrine.querySelector('[data-rail-count]');
  const railQuery = matchMedia('(max-width: 900px)');
  const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const HOVER_INTENT_MS = 90;
  let current = -1;

  const indexOf = id => projects.findIndex(project => project.dataset.project === id);
  const wrap = index => (index + projects.length) % projects.length;

  function updateStatus() {
    const project = projects[current];
    if (!project) return;
    const group = vitrine.querySelector(`[data-spine-group="${project.dataset.group}"]`);
    groupLabel.textContent = group ? group.textContent.trim() : '';
    countLabel.textContent = `${current + 1} / ${projects.length}`;
    [...bar.children].forEach((segment, index) => segment.classList.toggle('is-on', index <= current));
  }

  function reveal(index, behavior) {
    projects[index].scrollIntoView({ block: 'start', inline: 'start', behavior });
  }

  function activate(index, { focus = false, scroll = false, behavior } = {}) {
    const next = wrap(index);
    const changed = next !== current;
    current = next;
    projects.forEach((project, i) => project.classList.toggle('is-active', i === current));
    items.forEach((item, i) => {
      item.setAttribute('aria-current', String(i === current));
      // Roving tab stop: Tab leaves the list for the active card instead of visiting every project.
      item.tabIndex = i === current ? 0 : -1;
    });
    if (focus) items[current].focus({ preventScroll: true });
    if (scroll && railQuery.matches) reveal(current, behavior || (reduceQuery.matches ? 'auto' : 'smooth'));
    updateStatus();
    if (changed) {
      section.dispatchEvent(new CustomEvent('projects:activate', {
        detail: { id: projects[current].dataset.project, article: projects[current] },
      }));
    }
  }

  let hoverTimer = 0;
  items.forEach((item, index) => {
    item.addEventListener('mouseenter', () => {
      clearTimeout(hoverTimer);
      // A short intent delay keeps the stage from flickering while the pointer crosses the list.
      hoverTimer = setTimeout(() => activate(index), HOVER_INTENT_MS);
    });
    item.addEventListener('mouseleave', () => clearTimeout(hoverTimer));
    item.addEventListener('click', () => activate(index));
    item.addEventListener('focus', () => activate(index));
    item.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        activate(index + (event.key === 'ArrowDown' ? 1 : -1), { focus: true });
      } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        if (stepTab(event.key === 'ArrowRight' ? 1 : -1)) event.preventDefault();
      } else if (event.key === 'Enter') {
        const primary = projects[index].querySelector('[data-project-link]');
        if (primary) {
          event.preventDefault();
          primary.click();
        }
      }
    });
  });

  vitrine.querySelector('[data-prev]').addEventListener('click', () => activate(current - 1, { scroll: true }));
  vitrine.querySelector('[data-next]').addEventListener('click', () => activate(current + 1, { scroll: true }));

  projects.forEach(() => bar.appendChild(document.createElement('i')));

  // On mobile the slide that fills most of the rail becomes the current project.
  const slideObserver = new IntersectionObserver(entries => {
    if (!railQuery.matches) return;
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.6) activate(projects.indexOf(entry.target));
    });
  }, { root: rail, threshold: [0.6] });
  projects.forEach(project => slideObserver.observe(project));

  function followHash({ initial = false } = {}) {
    const match = location.hash.match(/^#project-([a-z0-9]+)$/);
    const index = match ? indexOf(match[1]) : -1;
    if (index < 0) return false;
    activate(index);
    reveal(index, initial || reduceQuery.matches ? 'auto' : 'smooth');
    return true;
  }

  window.addEventListener('hashchange', () => followHash());
  window.addEventListener('portfolio:languagechange', updateStatus);

  // ←/→ switch the active project's own tabs (cover, figures, scenarios…), wrapping around.
  function stepTab(step) {
    const tabs = [...projects[current].querySelectorAll('[role="tab"]')].filter(tab => tab.offsetParent !== null && !tab.disabled);
    if (tabs.length < 2) return false;
    const selected = Math.max(0, tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true'));
    const next = tabs[(selected + step + tabs.length) % tabs.length];
    const hadFocus = tabs.includes(document.activeElement);
    next.click();
    if (hadFocus) next.focus();
    return true;
  }

  // Tab walks through the active card's controls and then continues into the next
  // project (Shift+Tab into the previous one); past the ends it leaves the section.
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const focusables = article => [...article.querySelectorAll(FOCUSABLE)].filter(el =>
    el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden], dialog:not([open])'));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey || railQuery.matches) return;
    if (document.querySelector('#projetos dialog[open]')) return;
    const article = projects[current];
    const active = document.activeElement;
    if (!article || !(active instanceof Element) || !article.contains(active)) return;
    const list = focusables(article);
    if (!list.length) return;
    const back = event.shiftKey;
    if (active !== (back ? list[0] : list[list.length - 1])) return;
    const next = current + (back ? -1 : 1);
    if (next < 0 || next >= projects.length) return;
    event.preventDefault();
    activate(next);
    const target = projects[next];
    const focusInto = () => {
      const targets = focusables(target);
      const el = back ? targets[targets.length - 1] : targets[0];
      (el || target).focus({ preventScroll: true });
      const box = target.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      if (box.top < 0 || box.top > vh * 0.5) target.scrollIntoView({ block: 'start', behavior: reduceQuery.matches ? 'auto' : 'smooth' });
    };
    // The card becomes visible as soon as the class changes; wait one frame for styles.
    requestAnimationFrame(focusInto);
  });

  // On desktop, ↓/↑ read the showcase like pages: the page scrolls until the end (or
  // the start) of the card is visible, then the key moves to the next (or previous)
  // project. Past the last or first project the page scrolls on as usual.
  window.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    const vertical = event.key === 'ArrowDown' || event.key === 'ArrowUp';
    if (!horizontal && !vertical) return;
    const target = event.target;
    if (target instanceof Element && (target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]') || target.isContentEditable)) return;
    if (document.querySelector('#projetos dialog[open]')) return;
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenu && !mobileMenu.hidden) return;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const hasFocus = document.activeElement instanceof Element && section.contains(document.activeElement);

    if (railQuery.matches) {
      // Mobile slides keep ←/→ for the previous and next project.
      if (!horizontal) return;
      const rect = section.getBoundingClientRect();
      const visibleHeight = Math.min(rect.bottom, vh) - Math.max(rect.top, 0);
      if (visibleHeight < Math.min(rect.height * 0.35, vh * 0.35) && !hasFocus) return;
      event.preventDefault();
      activate(current + (event.key === 'ArrowRight' ? 1 : -1), { scroll: true });
      return;
    }

    const navbar = document.getElementById('navbar');
    const top = navbar ? navbar.getBoundingClientRect().bottom : 0;
    const stage = vitrine.getBoundingClientRect();
    if (horizontal) {
      const visible = Math.min(stage.bottom, vh) - Math.max(stage.top, top);
      if (visible < Math.min(stage.height, vh - top) * 0.5 && !hasFocus) return;
      if (stepTab(event.key === 'ArrowRight' ? 1 : -1)) event.preventDefault();
      return;
    }
    if (stage.bottom <= top || stage.top >= vh) return;
    const down = event.key === 'ArrowDown';
    // Let the page scroll until the whole card has been seen in that direction.
    if (down ? stage.bottom > vh + 2 : stage.top < top - 2) return;
    const next = current + (down ? 1 : -1);
    if (next < 0 || next >= projects.length) return;
    event.preventDefault();
    activate(next);
    // The next project starts at its top, so its title and summary are read first.
    const after = vitrine.getBoundingClientRect();
    if (after.top < top || after.top > vh) {
      window.scrollTo({ top: window.scrollY + after.top - top - 16, behavior: reduceQuery.matches ? 'auto' : 'smooth' });
    }
  });

  section.dataset.vitrineReady = '';
  activate(0);
  if (!followHash({ initial: true })) updateStatus();

  globalThis.ProjectsVitrine = {
    activate(id, options) {
      const index = indexOf(id);
      if (index >= 0) activate(index, options);
    },
    current: () => projects[current]?.dataset.project,
  };
})();
