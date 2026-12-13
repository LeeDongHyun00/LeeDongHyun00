"use strict";
const projects = window.cases;
const $ = selector => document.querySelector(selector);
const menu = $('#menu');
const toggle = $('.menu-btn');
const dialog = $('#project');
const cards = $('#cards');
const filters = [...document.querySelectorAll('[data-mode]')];
const pageTitle = document.title;
const results = {
  molip: '휴대폰과 PC의 타이머 동기화',
  trex: '자세 분석 CPU 사용률 33~43%로 개선',
  wordrelay: '게임방마다 독립적으로 차례 관리',
  cawiki: '목록 화면 LCP 7.08초에서 2.06초로 단축'
};
const summaries = {
  molip: ['React', 'TypeScript', 'Supabase'],
  trex: ['Kotlin', 'MediaPipe', 'Compose'],
  wordrelay: ['Rust', 'WebSocket', 'TypeScript'],
  cawiki: ['Three.js', 'WebAssembly']
};
const tags = items => '<div class="tags">' + items.map(t => '<span>' + t + '</span>').join('') + '</div>';
const team = p => p.id === 'trex';

function renderCards(mode) {
  const visible = projects.filter(p => mode === 'all' || team(p) === (mode === 'team'));
  cards.innerHTML = visible.map(p => `
    <a href="#${p.id}" class="card" aria-haspopup="dialog">
      <span class="cover ${p.id}" aria-hidden="true"></span>
      <h3>${p.name}<small>${team(p) ? '4인 팀' : '개인'}</small></h3>
      <p>${p.subtitle}</p><span class="outcome">${results[p.id]}</span>${tags(summaries[p.id])}
    </a>`).join('');
  $('#count').textContent = '대표 프로젝트 ' + visible.length + '개';
}
renderCards('all');
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(item => item.setAttribute('aria-pressed', item === button));
  renderCards(button.dataset.mode);
}));

function setMenu(open) {
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  menu.classList.toggle('open', open);
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', e => { if(!toggle.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); toggle.focus(); }
});
const nav = [...menu.children];
const sections = nav.map(a => $(a.hash));
function markNav() {
  const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = end ? sections.at(-1) : sections.filter(s => s.getBoundingClientRect().top < 140).at(-1);
  nav.forEach((a, i) => {
    if (sections[i] === current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll', markNav, {passive:true});
addEventListener('resize', markNav);
markNav();

const figure = (file, caption) => `<figure><img src="${file}" alt="${caption}"><figcaption>${caption}</figcaption></figure>`;
const media = {
  molip: figure('molip-og.png', 'Molip 공식 소개 이미지'),
  trex: `<figure class="benchmark"><div>개선 전<i></i><b>140–173%</b></div><div>개선 후<i></i><b>33–43%</b></div><figcaption>Galaxy Note10 5G에서 2분간 측정한 앱 CPU 사용률 · 막대는 최댓값 기준</figcaption></figure>`,
  wordrelay: figure('wordrelay.png','이어 · 게임방 생성 화면'),
  cawiki: '<div class="gallery">' + figure('cawiki-wiki.png','부품 목록') + figure('cawiki-map.png','관계지도') + figure('cawiki-hardware.png','3D 부품 보기') + '</div>'
};
function route() {
  const p = projects.find(item => '#' + item.id === location.hash);
  if(!p) {
    if(dialog.open) dialog.close();
    document.title = pageTitle;
    return;
  }
  setMenu(false);
  document.title = p.name + ' · ' + pageTitle;
  $('#detail').innerHTML = `
    <h2 id="project-name">${p.name}<span>${p.subtitle}</span></h2>
    <p>${p.intro}</p><p class="meta">${p.date}<br>${p.role}</p>
    ${tags(p.tech)}
    <div class="actions">${p.links.map((l,i) => `<a class="btn ${i ? '' : 'primary'}" href="${l.url}" target="_blank" rel="noopener">${l.label}</a>`).join('')}</div>
    ${media[p.id]}
    ${p.sections.map(s => `<article><h3>${s.title}</h3><p>${s.body}</p></article>`).join('')}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function dismiss() {
  if(history.state?.fromPortfolio) history.back();
  else {
    history.replaceState(null, '', '#projects');
    route();
    $('#projects').scrollIntoView();
  }
}
cards.addEventListener('click', e => {
  const link = e.target.closest('a');
  if(!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  history.pushState({fromPortfolio:true}, '', link.hash);
  route();
});
dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
dialog.addEventListener('click', e => {
  if(e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
});
$('.close').addEventListener('click', dismiss);
addEventListener('hashchange', route);
addEventListener('popstate', route);
route();
