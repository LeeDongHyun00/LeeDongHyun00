'use strict';
window.initCarousel = function initCarousel({ projects, cards, filters, tags, summaries, results }) {
  const artwork = {
    molip: '<span class="alarm"></span>',
    trex: '<span class="bottle"></span>',
    darktide: '<span class="gamepad"></span>'
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const count = document.getElementById('count');
  const dialog = document.getElementById('project');
  const viewport = document.createElement('div');
  viewport.className = 'project-window';
  cards.before(viewport);
  viewport.append(cards);

  const speed = 42; // CSS pixels per second
  let mode, sliding = false, hovered = false;
  let pitch = 0, visible = 0, offset = 0, frame = 0, last = null;
  let dragging = null, keyboard = false, suppressClick = false;

  function paint() {
    cards.style.transform = sliding ? 'translate3d(' + (-offset) + 'px,0,0)' : '';
  }

  // Rotate just the card that has completely exited. The spacing and
  // fractional remainder are retained, including the 5-card / 4-slot case.
  function advance(delta) {
    if (!pitch) return;
    offset += delta;
    while (offset >= pitch) {
      cards.append(cards.firstElementChild);
      offset -= pitch;
    }
    while (offset < 0) {
      cards.prepend(cards.lastElementChild);
      offset += pitch;
    }
    paint();
  }

  function tick(now) {
    if (last !== null) advance(speed * Math.min(now - last, 65) / 1000);
    last = now;
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    // During a resize or filter change several intersections can be queued
    // together. Use the current bounds whenever the track can resume.
    const ready = sliding && pitch && !hovered && !keyboard &&
        !dragging && !document.hidden && !dialog?.open;
    const bounds = ready && viewport.getBoundingClientRect();
    if (ready && bounds.bottom >= 0 && bounds.top <= innerHeight) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      last = null;
    }
  }

  // Expose every link to keyboard users. Pan just enough to reveal the
  // focused card without reordering the DOM during Tab / Shift+Tab traversal.
  function focusChanged() {
    const focused = cards.querySelector('a:focus-visible')?.closest('.card');
    keyboard = !!focused;
    if (focused && sliding && pitch) {
      const index = [...cards.children].indexOf(focused);
      const maxOffset = (cards.children.length - visible) * pitch;
      const keepVisible = Math.max((index - visible + 1) * pitch, Math.min(index * pitch, offset));
      offset = Math.min(maxOffset, keepVisible);
      paint();
    } else if (sliding && pitch && offset >= pitch) advance(0);
    sync();
  }
  function measure() {
    if (hovered && !viewport.matches(':hover')) hovered = false;
    if (!sliding) { sync(); return; }
    const [a, b] = cards.children;
    const width = b.getBoundingClientRect().left - a.getBoundingClientRect().left;
    if (width > 0) {
      offset = pitch ? (offset / pitch) * width : 0;
      pitch = width;
      visible = Number(getComputedStyle(viewport).getPropertyValue('--per-view'));
      paint();
    }
    focusChanged();
  }
  function render(nextMode) {
    mode = nextMode;
    release();
    offset = pitch = 0;
    const items = projects.filter(p => mode === 'all' || (p.teamSize > 1) === (mode === 'team'));
    sliding = items.length > 4 && !reduce.matches;
    viewport.classList.toggle('sliding', sliding);
    viewport.classList.toggle('all-visible', !sliding && items.length > 4);
    filters.forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    cards.innerHTML = items.map((p, i) => `
      <div class="card" data-position="${i}"><a href="#${p.id}" class="case-link" aria-haspopup="dialog">
        <span class="cover ${p.id}" aria-hidden="true">${artwork[p.id] || ''}</span>
        <h3>${p.name}<small>${p.teamSize > 1 ? p.teamSize + '인 팀' : '개인'}</small></h3>
        <p>${p.subtitle}</p><span class="outcome">${p.summary || results[p.id] || ''}</span>${tags(summaries[p.id] || p.tech.slice(0, 3))}
      </a>
      ${p.id === 'piggyfactory' ? `<a href="${p.links[0].url}" target="_blank" rel="noopener" class="live-factory" aria-label="PiggyFactory 사이트 열기">사이트 열기</a>` : ''}
      </div>`).join('');
    count.textContent = '프로젝트 ' + items.length + '개';
    paint();
    measure();
  }

  filters.forEach(b => b.addEventListener('click', () => {
    if (mode !== b.dataset.mode) render(b.dataset.mode);
  }));
  viewport.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') { hovered = true; sync(); }
  });
  viewport.addEventListener('pointerleave', () => { hovered = false; sync(); });
  cards.addEventListener('focusin', focusChanged);
  cards.addEventListener('focusout', () => queueMicrotask(focusChanged));
  document.addEventListener('visibilitychange', sync);
  if (dialog) new MutationObserver(sync).observe(dialog, {attributes:true, attributeFilter:['open']});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(sync).observe(viewport);
  } else {
    window.addEventListener('scroll', sync, {passive:true});
  }

  // Keep clicks on the original link until a horizontal drag is confirmed.
  viewport.addEventListener('dragstart', e => {
    if (sliding) e.preventDefault();
  });
  viewport.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    suppressClick = false;
    if (!sliding || dragging) return;
    dragging = {id:e.pointerId, x:e.clientX, y:e.clientY, moved:false};
    sync();
  });
  window.addEventListener('pointermove', e => {
    if (!dragging || e.pointerId !== dragging.id) return;
    const dx = e.clientX - dragging.x;
    if (!dragging.moved) {
      const dy = e.clientY - dragging.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
      if (Math.abs(dy) >= Math.abs(dx)) { release(); return; }
      // Capture on the stable viewport, since cards move in the DOM on wrap.
      viewport.setPointerCapture(e.pointerId);
      viewport.classList.add('dragging');
      dragging.moved = true;
      suppressClick = true;
    }
    dragging.x = e.clientX;
    advance(-dx);
  });
  function release(e) {
    if (!dragging || (e?.pointerId != null && e.pointerId !== dragging.id)) return;
    const {id, moved} = dragging;
    dragging = null;
    if (moved) {
      // Resume even under a stationary mouse. The next hover pauses as usual.
      hovered = false;
      viewport.classList.remove('dragging');
    }
    if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
    sync();
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('blur', release);
  viewport.addEventListener('lostpointercapture', e => {
    if (e.target === viewport) release(e);
  });
  viewport.addEventListener('click', e => {
    if (!suppressClick || e.detail === 0) return;
    suppressClick = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  reduce.addEventListener('change', () => render(mode));
  window.addEventListener('resize', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(viewport);
  render('all');
};
