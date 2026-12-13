import { makeLine } from './model.js';
const stage = document.querySelector('three-d-stage');
const { THREE } = await stage.ready;

const { model, M, piggy, press, oven, qc, pack, beacon, belts, BELT_Y, PIG_Y, SENSORS, GROUPS, BAR_BOT, BAR_H } = makeLine(THREE);
stage.setObject(model);

/* ================= panel ================= */
const RAW = new THREE.Color(0xcfcbc7), GLAZE = new THREE.Color(0xffb0a0), ALARM = new THREE.Color(0xec3013);
const rows = {};
const panel = document.getElementById('sensors');
for (const key of ['1', '2', '3']) {
  const [num, title] = GROUPS[key];
  const sec = document.createElement('section');
  sec.className = 'grp';
  sec.innerHTML = `<div class="grp-h"><span class="grp-n">${num}</span><h2>${title}</h2></div>`;
  for (const s of SENSORS.filter((v) => String(v.group) === key)) {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `
      <div class="row-top"><span class="row-label">${s.label}</span><span class="row-val"><b>—</b> <i>${s.unit}</i></span></div>
      <div class="bar"><div class="bar-fill"></div><div class="bar-tick"></div>${s.thrLow != null ? '<div class="bar-tick low"></div>' : ''}</div>
      <input type="range" min="${s.min}" max="${s.max}" step="${s.max - s.min > 60 ? 1 : 0.1}" value="${s.def}" aria-label="${s.label}">
      <div class="row-scale"><span>${s.min}</span><span class="lim">임계 ${s.thr}${s.thrLow != null ? ' / ' + s.thrLow : ''}</span><span>${s.max}</span></div>`;
    sec.appendChild(row);
    const tick = row.querySelector('.bar-tick');
    tick.style.left = pct(s, s.thr) + '%';
    const low = row.querySelector('.bar-tick.low');
    if (low) low.style.left = pct(s, s.thrLow) + '%';
    const input = row.querySelector('input');
    input.addEventListener('input', () => { s.val = parseFloat(input.value); paintSensor(s); evaluate(); });
    rows[s.id] = { row, input, fill: row.querySelector('.bar-fill'), val: row.querySelector('.row-val b') };
  }
  panel.appendChild(sec);
}
function pct(s, v) { return ((v - s.min) / (s.max - s.min)) * 100; }
function exceeded(s) {
  const reading = Number(fmt(s));
  return reading > s.thr || (s.thrLow != null && reading < s.thrLow);
}
function fmt(s) { return s.val.toFixed(s.dec || 0); }

function paintSensor(s) {
  const r = rows[s.id], bad = exceeded(s), f = Math.min(1, Math.max(0, (s.val - s.min) / (s.max - s.min)));
  r.val.textContent = fmt(s);
  r.fill.style.width = (f * 100).toFixed(1) + '%';
  r.row.classList.toggle('bad', bad);
  s.fill.scale.y = Math.max(0.001, BAR_H * f);
  s.fill.position.y = BAR_BOT + (BAR_H * f) / 2;
  s.fill.material.color.set(bad ? 0xec3013 : 0x201e1d);
  s.fill.material.emissive.set(bad ? 0x7c1405 : 0x000000);
  s.fill.material.emissiveIntensity = bad ? 0.6 : 0;
}

/* ================= run state ================= */
const S = { mode: 'idle', t: 0, alarmT: 0, cycle: 0, done: 0, reject: 0, cause: [], glaze: 0, beltPos: 0, rejected: false };
const el = {
  status: document.getElementById('status'),
  statusNote: document.getElementById('status-note'),
  phase: document.getElementById('phase'),
  done: document.getElementById('c-done'),
  cyc: document.getElementById('c-cycle'),
  rej: document.getElementById('c-reject'),
};

const KEYS = [[2.6, -3.85], [3.5, -2.8], [6.0, -0.9], [8.3, 0.8], [9.7, 1.6], [10.7, 1.6], [11.5, 2.25], [12.3, 2.25], [13.7, 3.55], [16.6, 3.55]];
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (p) => p * p * (3 - 2 * p);
function pathX(t) {
  if (t <= KEYS[0][0]) return KEYS[0][1];
  for (let i = 1; i < KEYS.length; i++) {
    if (t <= KEYS[i][0]) {
      const [t0, x0] = KEYS[i - 1], [t1, x1] = KEYS[i];
      return x0 + (x1 - x0) * ease(seg(t, t0, t1));
    }
  }
  return KEYS[KEYS.length - 1][1];
}

function setPhase(txt) { el.phase.textContent = txt; }
function phaseFor(t) {
  if (t < 2.4) return '사출 성형 — 금형 가압';
  if (t < 3.5) return '취출 · 컨베이어 이송';
  if (t < 6.0) return '1호 컨베이어 이송';
  if (t < 8.3) return '유약 도장 · 건조 터널';
  if (t < 10.7) return '두께 계측';
  if (t < 12.3) return '경도 계측';
  if (t < 13.7) return '포장 라인 이송';
  return '제품 완성 · 적재';
}

function start(scenario) {
  if (scenario === 'normal') reset(false);
  S.mode = 'run'; S.t = 0; S.scenario = scenario; S.rejected = false; S.glaze = 0; S.cause = [];
  S.cycle += 1; el.cyc.textContent = String(S.cycle);
  piggy.visible = true;
  document.body.classList.remove('alarm');
  paintStatus();
}
function reset(full = true) {
  clearTimeout(S.ovTimer);
  window.PLANT?.close();
  S.rejectX = null; S.mode = 'idle'; S.t = 0; S.alarmT = 0; S.glaze = 0; S.rejected = false; S.counted = false; S.cause = [];
  press.platen.position.y = 1.78;
  qc.probe.position.y = 1.28;
  qc.beam.visible = false;
  pack.arm.rotation.y = 0;
  for (const s of SENSORS) { s.val = s.def; rows[s.id].input.disabled = false; rows[s.id].input.value = s.def; paintSensor(s); }
  if (full) { S.cycle = 0; S.done = 0; S.reject = 0; el.cyc.textContent = '0'; el.done.textContent = '0'; el.rej.textContent = '0'; clearLog(); }
  piggy.visible = false;
  piggy.position.set(-3.85, PIG_Y, 0);
  piggy.rotation.set(0, 0, 0);
  piggy.scale.setScalar(1);
  piggy.userData.skin.color.copy(RAW);
  document.body.classList.remove('alarm');
  setPhase('대기 · 사이클을 선택하세요');
  paintStatus();
}
/* ================= 제품 생산 이력 =================
   제품이 하나 완성(또는 불량 배출)되는 순간의 센서 9종 값을 통째로 붙잡아 둔다.
   카운터만 올라가면 "그때 값이 얼마였는지"를 되짚을 수 없어서, 스냅샷을 남긴다. */
const LOG = [];
const LOG_MAX = 100;                       // 패널이 무한정 길어지지 않도록 최근 100건만 보관
const histList = document.getElementById('hist-list');
const histEmpty = document.getElementById('hist-empty');

function snapshot(result) {
  const now = new Date();
  const entry = {
    no: S.done + S.reject,
    result,                                // '양품' | '불량'
    cycle: S.cycle,
    time: now.toTimeString().slice(0, 8),
    sensors: SENSORS.map((s) => ({
      id: s.id, label: s.label, unit: s.unit,
      value: parseFloat(fmt(s)),           // 화면에 보이는 자릿수 그대로 기록
      threshold: s.thr, thresholdLow: s.thrLow ?? null,
      exceeded: exceeded(s),               // 이 제품이 만들어질 때 임계를 넘겨 있었는가
    })),
  };
  LOG.unshift(entry);                      // 최신이 위로
  if (LOG.length > LOG_MAX) LOG.length = LOG_MAX;
  renderLog();
  return entry;
}

function renderLog() {
  histEmpty.hidden = LOG.length > 0;
  histList.innerHTML = LOG.map((e) => `
    <article class="hist" data-result="${e.result}">
      <div class="hist-h">
        <span class="hist-no">#${e.no}</span>
        <span class="hist-tag">${e.result}</span>
        <span class="hist-time">사이클 ${e.cycle} · ${e.time}</span>
      </div>
      <dl class="hist-grid">
        ${e.sensors.map((s) => `
          <div${s.exceeded ? ' class="over"' : ''}>
            <dt>${s.label}</dt>
            <dd>${s.value}<i>${s.unit}</i></dd>
          </div>`).join('')}
      </dl>
    </article>`).join('');
}

function clearLog() { LOG.length = 0; renderLog(); }

/* 콘솔·자동화에서 그대로 꺼내 쓸 수 있게 열어 둔다. 사용법은 docs/사용법.md 참고. */
window.PLANT_LOG = () => LOG.map((e) => ({ ...e, sensors: e.sensors.map((s) => ({ ...s })) }));
window.PLANT_LOG_TSV = () => {
  const head = ['제품번호', '판정', '사이클', '시각', ...SENSORS.map((s) => `${s.label}(${s.unit})`)];
  const body = LOG.map((e) => [e.no, e.result, e.cycle, e.time, ...e.sensors.map((s) => s.value)]);
  return [head, ...body].map((r) => r.join('\t')).join('\n');
};

document.getElementById('btn-copy-log').addEventListener('click', async (ev) => {
  const btn = ev.currentTarget;
  if (!LOG.length) { btn.textContent = '이력 없음'; setTimeout(() => (btn.textContent = '이력 복사'), 1200); return; }
  try {
    await navigator.clipboard.writeText(window.PLANT_LOG_TSV());
    btn.textContent = `${LOG.length}건 복사됨`;
  } catch {
    btn.textContent = '복사 실패';   // file:// 등 클립보드가 막힌 환경
  }
  setTimeout(() => (btn.textContent = '이력 복사'), 1600);
});

window.PLANT_FEED = () => SENSORS.map((s) => ({ id: s.id, val: s.val }));
function raiseAlarm(cause) {
  if (S.mode === 'alarm') return;
  S.canReject = S.mode === 'run' && !S.counted && piggy.visible;
  S.mode = 'alarm'; S.alarmT = 0;
  S.cause = cause.map(s => ({...s}));
  for (const row of Object.values(rows)) row.input.disabled = true;
  document.body.classList.add('alarm');
  setPhase('라인 정지 — 임계값 초과');
  paintStatus();
  // 경고 3초 후 공장 전경 관리 페이지가 오른쪽에서 슬라이드 인
  clearTimeout(S.ovTimer);
  S.ovTimer = setTimeout(() => {
    window.PLANT?.open({
      line: 'A',
      causes: cause.map((s) => ({ id: s.id, val: s.val })),
      sensors: window.PLANT_FEED(),
    });
  }, 3000);
}
function paintStatus() {
  const bad = SENSORS.filter(exceeded);
  const alarm = S.mode === 'alarm';
  el.status.textContent = alarm ? '경고 · 라인 정지' : S.mode === 'run' ? '정상 가동' : '대기';
  el.statusNote.textContent = alarm
    ? bad.map((s) => `${s.label} ${fmt(s)}${s.unit}`).join(' / ') + ' — 임계값 초과'
    : bad.length ? bad.map((s) => s.label).join(' / ') + ' 임계값 초과' : '전 센서 정상 범위';
}
function evaluate() {
  const bad = SENSORS.filter(exceeded);
  if (bad.length && S.mode !== 'alarm') raiseAlarm(bad);
  else paintStatus();
}

document.getElementById('btn-run').onclick = () => start('normal');
document.getElementById('btn-fault').onclick = () => { reset(false); start('fault'); };
document.getElementById('btn-reset').onclick = () => reset(true);

function spike(id, target, p) {
  const s = SENSORS.find((v) => v.id === id);
  s.val = Number((s.def + (target - s.def) * p).toFixed(s.dec || 0));
  rows[s.id].input.value = s.val;
  paintSensor(s);
}

/* ================= animation ================= */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000); last = now;
  const running = S.mode === 'run';

  if (running) {
    S.t += dt;
    const t = S.t;
    setPhase(phaseFor(t));

    press.platen.position.y = 1.78 - 0.52 * (ease(seg(t, 0.2, 1.15)) - ease(seg(t, 1.9, 2.5)));
    piggy.visible = t > 0.85;
    piggy.scale.setScalar(ease(seg(t, 0.85, 1.9)) || 0.001);
    const x = pathX(t);
    const lift = Math.sin(Math.PI * seg(t, 2.6, 3.5)) * 0.22;
    piggy.position.set(x, (t < 2.6 ? 1.38 : PIG_Y + (1.38 - PIG_Y) * (1 - ease(seg(t, 2.6, 3.5)))) + lift, 0);
    S.glaze = ease(seg(t, 6.2, 8.1));
    piggy.userData.skin.color.copy(RAW).lerp(GLAZE, S.glaze);
    for (const l of oven.lamps) l.material.emissiveIntensity = 0.3 + 0.45 * Math.abs(Math.sin(now / 420)) * (t > 5.6 && t < 8.4 ? 1 : 0.3);
    qc.beam.visible = t > 9.4 && t < 10.9;
    qc.beam.material.opacity = 0.35 + 0.25 * Math.sin(now / 90) ** 2;
    qc.probe.position.y = 1.28 - 0.2 * Math.sin(Math.PI * seg(t, 11.5, 12.3));
    pack.arm.rotation.y = -0.5 * Math.sin(Math.PI * clamp01((t - 13.4) / 2.2));
    if (t > 13.7) piggy.rotation.y = (t - 13.7) * 1.6;
    pack.lamp.material.emissiveIntensity = t > 14.6 ? 0.9 : 0;
    pack.lamp.material.emissive.set(0x201e1d);
    press.hop.rotation.y = now / 4000;

    if (S.scenario === 'fault') {
      const p = ease(seg(t, 8.6, 9.7));
      if (p > 0) {
        // Ramp to the limits together, then inject one synchronized fault sample.
        const fault = p >= .99;
        spike('temp', fault ? 297 : 280, fault ? 1 : p);
        spike('vibration', fault ? 15.6 : 12, fault ? 1 : p);
        evaluate();
      }
    }
    for (const s of SENSORS) {
      if (s.ticks) { s.val = Math.min(s.max, s.val + dt * 1.2); rows[s.id].input.value = s.val; paintSensor(s); }
      else if (s.live) {
        const j = s.def + Math.sin(now / (900 + s.live * 400)) * s.live;
        if (Math.abs(parseFloat(rows[s.id].input.value) - s.def) < 0.6) { s.val = j; paintSensor(s); }
      }
    }
    if (t > 14.9 && !S.counted) {
      S.counted = true; S.done += 1; el.done.textContent = String(S.done);
      snapshot('양품');            // 완성 순간의 센서 9종을 그대로 남긴다
    }
    if (t > 16.6) { S.counted = false; start('normal'); }
  }

  if (S.mode === 'alarm') {
    S.alarmT += dt;
    const pulse = Math.sin(S.alarmT * 9) > 0 ? 1 : 0.05;
    beacon.lamp.material.emissiveIntensity = 0.25 + pulse * 2.4;
    beacon.lamp.material.color.copy(ALARM);
    for (const l of [press.lamp, qc.lamp, pack.lamp]) {
      l.material.emissive.copy(ALARM);
      l.material.emissiveIntensity = pulse * 1.6;
    }
    for (const l of oven.lamps) l.material.emissiveIntensity = 0.15;
    qc.beam.visible = false;
    // reject sequence: pusher shoves the part off the line into the bin
    const p = ease(seg(S.alarmT, 1.4, 2.4));
    if (S.canReject) {
      if (S.rejectX == null) S.rejectX = piggy.position.x;
      const q = ease(seg(S.alarmT, 0, 1.4));
      piggy.position.x = S.rejectX + (2.6 - S.rejectX) * q;
    }
    qc.pusher.position.z = -0.52 + 0.5 * p;
    if (S.canReject && p > 0.35 && !S.rejected) {
      S.rejected = true; S.reject += 1; el.rej.textContent = String(S.reject);
      snapshot('불량');           // 어떤 센서가 임계를 넘겨 걸러졌는지 함께 기록된다
    }
    const d = ease(seg(S.alarmT, 1.7, 3.1));
    if (S.canReject && d > 0) {
      piggy.position.z = 0 + 1.1 * d;
      piggy.position.y = PIG_Y - 0.62 * clamp01((d - 0.45) / 0.55);
      piggy.rotation.x = 1.4 * d;
      setPhase('불량 배출 — 리젝트 빈');
    }
  } else if (S.mode !== 'alarm') {
    beacon.lamp.material.emissiveIntensity = 0.06;
    beacon.lamp.material.color.set(0xf0eeec);
    qc.pusher.position.z = -0.52;
    press.lamp.material.emissiveIntensity = running ? 0.5 : 0;
    press.lamp.material.emissive.set(0x201e1d);
    qc.lamp.material.emissiveIntensity = running ? 0.5 : 0;
    qc.lamp.material.emissive.set(0x201e1d);
  }

  // belt slats + rollers
  if (running) {
    const v = 0.55 * dt;
    for (const b of belts) for (const s of b.slats) {
      s.position.x += v;
      if (s.position.x > b.x1) s.position.x -= b.len;
    }
    model.traverse((o) => { if (o.name && o.name.includes('_roller')) o.rotation.z += v * 4; });
  }
  requestAnimationFrame(frame);
}
for (const s of SENSORS) paintSensor(s);
reset(true);
requestAnimationFrame(frame);
