'use strict';
/* Keep the original card links in the DOM. Rotation only moves one link
   between the ends, so there are no cloned links or duplicate tab stops. */
window.initCarousel = function initCarousel({ projects, cards, filters, tags, summaries, results }) {
  const teams = new Set(['trex', 'piggyfactory', 'kwater']);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const count = document.getElementById('count');
  const dialog = document.getElementById('project');
  const viewport = document.createElement('div');
  viewport.className = 'project-window';
  cards.before(viewport);
  viewport.append(cards);
  const controls = document.createElement('div');
  controls.className = 'project-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', '프로젝트 슬라이드 조작');
  controls.innerHTML = `
    <div class="project-meter" aria-hidden="true"><i></i></div>
    <span class="project-counter" aria-hidden="true"></span>
    <button type="button" class="previous" aria-label="이전 프로젝트" title="이전 프로젝트" aria-controls="cards">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 4 6 10l6 6"/></svg>
    </button>
    <button type="button" class="autoplay" aria-controls="cards">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path/></svg>
    </button>
    <button type="button" class="next" aria-label="다음 프로젝트" title="다음 프로젝트" aria-controls="cards">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m8 4 6 6-6 6"/></svg>
    </button>`;
  viewport.after(controls);
  const toggle = controls.querySelector('.autoplay');
  const position = controls.querySelector('.project-counter');
  const meter = controls.querySelector('.project-meter i');
  const slideCount = () => Number(getComputedStyle(cards).getPropertyValue('--per-view')) || 1;
  const interval = 4300;
  let items = [], mode, active = false, paused = reduce.matches;
  let timer, animation, drag, onScreen = true, hovered = false;

  function schedule() {
    clearTimeout(timer);
    if (!active || paused || hovered || !onScreen || drag || animation ||
        document.hidden || dialog?.open || cards.querySelector(':focus-visible')) return;
    timer = setTimeout(() => move(1), interval);
  }

  function syncToggle() {
    toggle.title = paused ? '자동 재생 시작' : '자동 재생 일시정지';
    toggle.setAttribute('aria-label', toggle.title);
    toggle.querySelector('path').setAttribute('d',
      paused ? 'M5 3 16 10 5 17Z' : 'M5 4h3.5v12H5zM11.5 4H15v12h-3.5z');
    schedule();
  }

  function update(announce = false) {
    const shown = slideCount();
    const index = Number(cards.firstElementChild?.dataset.position || 0);
    [...cards.children].forEach((card, i) => {
      card.inert = active && i >= shown;
    });
    const pad = value => String(value).padStart(2, '0');
    position.textContent = pad(index + 1) + ' / ' + pad(items.length);
    meter.style.width = 100 / items.length + '%';
    meter.style.transform = 'translateX(' + index * 100 + '%)';
    if (announce) count.textContent = items[index].name + ', ' + (index + 1) + ' / ' + items.length;
    schedule();
  }

  // Measure actual grid pitch, including the fractional gap on wide screens.
  function distance() {
    return cards.children[1].getBoundingClientRect().left - cards.children[0].getBoundingClientRect().left;
  }
  const shift = x => 'translate3d(' + x + 'px,0,0)';
  function settle() {
    if (animation) animation.finish();
  }
  function animate(start, end, append, announce) {
    cards.style.transform = '';
    function completeStep() {
      if (append) cards.append(cards.firstElementChild);
      animation = null;
      update(announce);
    }
    if (reduce.matches || !cards.animate || Math.abs(start - end) < 1) {
      completeStep();
      return;
    }
    const current = cards.animate([{ transform: shift(start) }, { transform: shift(end) }],
      {duration: 480, easing: 'cubic-bezier(.22,.75,.2,1)'});
    // Completing synchronously on repeated input prevents stale finalizers
    // from rotating cards belonging to a newly selected filter.
    animation = { finish() {
      current.onfinish = null;
      current.cancel();
      completeStep();
    }};
    current.onfinish = animation.finish;
  }
  function move(direction, announce = false) {
    if (!active || drag || dialog?.open) return;
    settle();
    clearTimeout(timer);
    const pitch = distance();
    if (direction < 0) cards.prepend(cards.lastElementChild);
    animate(direction > 0 ? 0 : -pitch, direction > 0 ? -pitch : 0, direction > 0, announce);
  }

  function render(nextMode) {
    settle();
    drag = null;
    cards.style.transform = '';
    mode = nextMode;
    items = projects.filter(p => mode === 'all' || teams.has(p.id) === (mode === 'team'));
    active = items.length > 4;
    controls.hidden = !active;
    viewport.classList.toggle('sliding', active);
    filters.forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    cards.innerHTML = items.map((p, i) => `
      <div class="card" data-position="${i}"><a href="#${p.id}" class="case-link" aria-haspopup="dialog">
        <span class="cover ${p.id}" aria-hidden="true"></span>
        <h3>${p.name}<small>${teams.has(p.id) ? '4인 팀' : '개인'}</small></h3>
        <p>${p.subtitle}</p><span class="outcome">${results[p.id] || ''}</span>${tags(summaries[p.id] || p.tech.slice(0, 3))}
      </a>
      ${p.id === 'piggyfactory' ? `<a href="${p.links[0].url}" target="_blank" rel="noopener" class="live-factory" aria-label="PiggyFactory 사이트 열기">사이트 열기</a>` : ''}
      </div>`).join('');
    count.textContent = '프로젝트 ' + items.length + '개';
    update();
  }
  filters.forEach(b => b.addEventListener('click', () => {
    if (mode !== b.dataset.mode) render(b.dataset.mode);
  }));
  controls.querySelector('.previous').addEventListener('click', () => move(-1, true));
  controls.querySelector('.next').addEventListener('click', () => move(1, true));
  toggle.addEventListener('click', () => { paused = !paused; syncToggle(); });
  reduce.addEventListener('change', e => { paused = e.matches; settle(); syncToggle(); });
  cards.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') { hovered = true; schedule(); }
  });
  cards.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  cards.addEventListener('focusin', schedule);
  cards.addEventListener('focusout', () => queueMicrotask(schedule));
  document.addEventListener('visibilitychange', schedule);
  if (dialog) new MutationObserver(schedule).observe(dialog, {attributes:true, attributeFilter:['open']});
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  }).observe(viewport);

  // The browser owns normal vertical page scrolling. On a horizontal swipe
  // follow the finger, including a drag back to the previous project.
  viewport.addEventListener('touchstart', e => {
    if (!active || e.touches.length !== 1) return;
    settle();
    const touch = e.touches[0];
    drag = {x:touch.clientX, y:touch.clientY, pitch:distance(), dx:0, prepended:false};
    clearTimeout(timer);
  }, {passive:true});
  viewport.addEventListener('touchmove', e => {
    if (!drag || !e.cancelable || e.touches.length !== 1) return;
    const touch = e.touches[0], dx = touch.clientX - drag.x;
    if (!drag.dx) {
      if (Math.abs(dx) < 7) return;
      if (Math.abs(dx) < Math.abs(touch.clientY - drag.y)) {
        drag = null; schedule(); return;
      }
    }
    e.preventDefault();
    if (dx > 0 && !drag.prepended) cards.prepend(cards.lastElementChild);
    if (dx <= 0 && drag.prepended) cards.append(cards.firstElementChild);
    drag.prepended = dx > 0;
    drag.dx = Math.max(-drag.pitch, Math.min(dx, drag.pitch));
    cards.style.transform = shift(drag.dx - (drag.prepended ? drag.pitch : 0));
  }, {passive:false});
  function release(cancel) {
    if (!drag) return;
    const {dx, prepended, pitch} = drag;
    drag = null;
    const commit = !cancel && Math.abs(dx) > Math.min(52, pitch * .18);
    const append = prepended !== commit;
    animate(dx - (prepended ? pitch : 0), append ? -pitch : 0, append, commit);
  }
  viewport.addEventListener('touchend', () => release(false));
  viewport.addEventListener('touchcancel', () => release(true));
  window.addEventListener('resize', () => { release(true); settle(); update(); });
  render('all');
  syncToggle();
};
