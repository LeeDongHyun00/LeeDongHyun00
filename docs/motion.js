(() => {
  'use strict';
  const menu = document.querySelector('#menu');
  const cards = document.querySelector('#cards');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  // The current section is owned by main.js. Leave its static underline intact
  // until we have a measured desktop navigation target.
  if (menu) {
    const track = () => {
      const target = menu.querySelector('a:focus-visible') ||
        menu.querySelector('a:hover') || menu.querySelector('a[aria-current]');
      if (!target || !menu.clientWidth) return;
      const rect = target.getBoundingClientRect();
      menu.style.setProperty('--nav-width', rect.width + 'px');
      menu.style.setProperty('--nav-x', (rect.left - menu.getBoundingClientRect().left) + 'px');
      menu.classList.add('tracking');
    };
    let frame = 0;
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; track(); });
    };
    for (const type of ['pointerover', 'pointerleave', 'focusin', 'focusout']) {
      menu.addEventListener(type, queue);
    }
    new MutationObserver(records => {
      if (records.some(r => r.oldValue !== r.target.getAttribute('aria-current'))) queue();
    }).observe(menu, { subtree: true, attributes: true, attributeOldValue: true,
      attributeFilter: ['aria-current'] });
    if ('ResizeObserver' in window) new ResizeObserver(queue).observe(menu);
    else addEventListener('resize', queue);
    document.fonts?.ready.then(queue);
    track();
  }

  // Only add an entrance animation when actual content enters the viewport.
  // Every item is visible by default, including when scripts are unavailable.
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      let i = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        reveal.unobserve(target);
        if (reduced.matches || target.matches(':focus-within')) continue;
        target.style.setProperty('--entry-delay', Math.min(i++, 3) * 55 + 'ms');
        target.classList.add('entered');
      }
    }, { rootMargin: '0px 0px 12px' });
    document.querySelectorAll('.block h2, .card, .rows article, .entry')
      .forEach(item => reveal.observe(item));
    if (cards) new MutationObserver(records => {
      for (const change of records) {
        change.removedNodes.forEach(node => {
          if (node.nodeType === 1) reveal.unobserve(node);
        });
        change.addedNodes.forEach(node => {
          if (node.matches?.('.card')) reveal.observe(node);
        });
      }
    }).observe(cards, { childList: true });
    const finish = e => {
      if (e.animationName !== 'enter-item') return;
      e.target.classList.remove('entered');
      e.target.style.removeProperty('--entry-delay');
    };
    document.addEventListener('animationend', finish);
    document.addEventListener('animationcancel', finish);
  }

  // Tilt only the artwork, leaving text, focus bounds and the click target flat.
  if (!cards) return;
  let pending = 0;
  cards.addEventListener('pointermove', e => {
    if (reduced.matches || !finePointer.matches || e.pointerType === 'touch') return;
    const cover = e.target.closest('.card')?.querySelector('.cover:not(.molip)');
    if (!cover) return;
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      if (!cover.isConnected || !cover.parentElement.matches(':hover')) return;
      const rect = cover.getBoundingClientRect();
      const signed = v => Math.max(-1, Math.min(1, 2 * v - 1));
      const x = signed((e.clientX - rect.left) / rect.width);
      const y = signed((e.clientY - rect.top) / rect.height);
      cover.style.setProperty('--tilt-x', (-2 * y).toFixed(2) + 'deg');
      cover.style.setProperty('--tilt-y', (2.75 * x).toFixed(2) + 'deg');
    });
  }, { passive: true });
  cards.addEventListener('pointerout', e => {
    const card = e.target.closest('.card');
    if (!card || card.contains(e.relatedTarget)) return;
    const cover = card.querySelector('.cover');
    cover?.style.removeProperty('--tilt-x');
    cover?.style.removeProperty('--tilt-y');
  });
})();
