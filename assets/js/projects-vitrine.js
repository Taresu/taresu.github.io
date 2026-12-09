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
    items.forEach((item, i) => item.setAttribute('aria-current', String(i === current)));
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
