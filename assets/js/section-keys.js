// Space moves to the next page section (01. sobre, 02. experiência…), Shift+Space to the previous one.
// Keys already handled by a demo, and Space on controls or fields, keep their usual behaviour.
(function () {
  'use strict';

  const sections = [...document.querySelectorAll('body > section[id], main > section[id]')];
  if (sections.length < 2) return;
  const navbar = document.getElementById('navbar');
  const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const INTERACTIVE = 'input, textarea, select, button, a[href], summary, video, audio, [contenteditable=""], [contenteditable="true"], [role="button"], [role="tab"], [role="slider"]';

  window.addEventListener('keydown', event => {
    if (event.key !== ' ' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target;
    if (target instanceof Element && (target.closest(INTERACTIVE) || target.isContentEditable)) return;
    if (document.querySelector('dialog[open]')) return;
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenu && !mobileMenu.hidden) return;

    const offset = navbar ? navbar.getBoundingClientRect().bottom : 0;
    let index = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= offset + 4) index = i;
    });
    const next = sections[index + (event.shiftKey ? -1 : 1)];
    if (!next) return;
    event.preventDefault();
    window.scrollTo({
      top: Math.max(0, window.scrollY + next.getBoundingClientRect().top - offset),
      behavior: reduceQuery.matches ? 'auto' : 'smooth',
    });
  });
})();
