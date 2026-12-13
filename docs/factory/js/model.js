export function makeLine(THREE) {
  /* ---------- materials (named — they become usemtl / GLB material names) ---------- */
  const M = {
    floor:      new THREE.MeshStandardMaterial({ name: 'floor_plate',   color: 0xe4e2e0, roughness: 0.9,  metalness: 0.0 }),
    stripe:     new THREE.MeshStandardMaterial({ name: 'floor_stripe',  color: 0xec3013, roughness: 0.7 }),
    panel:      new THREE.MeshStandardMaterial({ name: 'machine_panel', color: 0xd6d3d0, roughness: 0.55, metalness: 0.3 }),
    steel:      new THREE.MeshStandardMaterial({ name: 'steel_frame',   color: 0x8f8b87, roughness: 0.4,  metalness: 0.35 }),
    dark:       new THREE.MeshStandardMaterial({ name: 'dark_ink',      color: 0x201e1d, roughness: 0.6 }),
    belt:       new THREE.MeshStandardMaterial({ name: 'belt_rubber',   color: 0x35322f, roughness: 0.85 }),
    slat:       new THREE.MeshStandardMaterial({ name: 'belt_slat',     color: 0x4a4643, roughness: 0.8 }),
    accent:     new THREE.MeshStandardMaterial({ name: 'accent_red',    color: 0xec3013, roughness: 0.5 }),
    glass:      new THREE.MeshStandardMaterial({ name: 'glass_guard',   color: 0xbfc6c8, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.28 }),
    piggy:      new THREE.MeshStandardMaterial({ name: 'piggy_glaze',   color: 0xcfcbc7, roughness: 0.45 }),
    piggyDark:  new THREE.MeshStandardMaterial({ name: 'piggy_detail',  color: 0x201e1d, roughness: 0.5 }),
    barFill:    new THREE.MeshStandardMaterial({ name: 'gauge_fill',    color: 0x201e1d, roughness: 0.5 }),
    lampOven:   new THREE.MeshStandardMaterial({ name: 'lamp_oven',     color: 0xffb59c, emissive: 0xff5a2a, emissiveIntensity: 0.35, roughness: 0.4 }),
    lampBeacon: new THREE.MeshStandardMaterial({ name: 'lamp_beacon',   color: 0xf0eeec, emissive: 0xec3013, emissiveIntensity: 0.05, roughness: 0.3 }),
    lampOk:     new THREE.MeshStandardMaterial({ name: 'lamp_status',   color: 0xe8e6e4, emissive: 0x201e1d, emissiveIntensity: 0.0, roughness: 0.3 }),
    laser:      new THREE.MeshStandardMaterial({ name: 'scan_beam',     color: 0xec3013, emissive: 0xec3013, emissiveIntensity: 0.8, transparent: true, opacity: 0.5, roughness: 0.4 }),
  };

  const model = new THREE.Group();
  model.name = 'piggybank_factory_line';

  const BELT_Y = 0.91;
  const PIG_Y = BELT_Y + 0.22;

  function box(name, w, h, d, mat, x, y, z, parent = model) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.name = name; m.position.set(x, y, z); parent.add(m); return m;
  }
  function cyl(name, rt, rb, h, mat, x, y, z, parent = model, seg = 32) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.name = name; m.position.set(x, y, z); parent.add(m); return m;
  }

  /* ---------- floor ---------- */
  box('floor_plate', 10.4, 0.08, 3.8, M.floor, 0, -0.04, 0);
  box('floor_stripe_front', 10.4, 0.012, 0.07, M.stripe, 0, 0.005, 1.68);
  box('floor_stripe_back', 10.4, 0.012, 0.07, M.stripe, 0, 0.005, -1.68);

  /* ---------- conveyors ---------- */
  const belts = [];
  function conveyor(name, x0, x1) {
    const g = new THREE.Group(); g.name = name; model.add(g);
    const len = x1 - x0, cx = (x0 + x1) / 2;
    box(name + '_bed', len, 0.10, 0.72, M.belt, cx, BELT_Y - 0.05, 0, g);
    box(name + '_rail_a', len, 0.07, 0.035, M.steel, cx, BELT_Y + 0.03, 0.375, g);
    box(name + '_rail_b', len, 0.07, 0.035, M.steel, cx, BELT_Y + 0.03, -0.375, g);
    for (const lx of [x0 + 0.18, x1 - 0.18]) {
      for (const lz of [0.3, -0.3]) cyl(name + '_leg', 0.035, 0.035, BELT_Y - 0.1, M.steel, lx, (BELT_Y - 0.1) / 2, lz, g, 12);
      const r = cyl(name + '_roller', 0.075, 0.075, 0.7, M.steel, lx, BELT_Y - 0.05, 0, g, 24);
      r.rotation.x = Math.PI / 2;
    }
    const slats = [];
    const n = Math.max(4, Math.round(len / 0.22));
    for (let i = 0; i < n; i++) {
      slats.push(box(name + '_slat_' + i, 0.055, 0.022, 0.66, M.slat, x0 + (i + 0.5) * (len / n), BELT_Y + 0.005, 0, g));
    }
    belts.push({ slats, x0, x1, len });
    return g;
  }
  conveyor('conveyor_1', -2.95, -0.9);
  conveyor('conveyor_2', -0.85, 0.8);
  conveyor('conveyor_3', 0.85, 3.0);

  /* ---------- 1. injection moulding press ---------- */
  const press = (() => {
    const g = new THREE.Group(); g.name = 'moulding_press'; model.add(g);
    box('press_base', 1.85, 0.72, 1.35, M.panel, -3.85, 0.36, 0, g);
    box('press_base_skirt', 1.87, 0.10, 1.37, M.dark, -3.85, 0.06, 0, g);
    box('press_column_a', 0.22, 1.35, 1.15, M.panel, -4.55, 1.42, 0, g);
    box('press_column_b', 0.22, 1.35, 1.15, M.panel, -3.15, 1.42, 0, g);
    box('press_crown', 1.85, 0.26, 1.2, M.panel, -3.85, 2.22, 0, g);
    box('press_crown_band', 1.86, 0.06, 1.22, M.accent, -3.85, 2.05, 0, g);
    box('mould_die_lower', 0.86, 0.22, 0.82, M.steel, -3.85, 0.94, 0, g);
    const platen = box('mould_platen_upper', 0.86, 0.3, 0.82, M.steel, -3.85, 1.78, 0, g);
    cyl('press_ram', 0.09, 0.09, 0.5, M.dark, -3.85, 2.0, 0, g, 20);
    const hop = cyl('resin_hopper', 0.3, 0.11, 0.52, M.dark, -3.85, 2.66, 0.0, g, 24);
    cyl('hopper_neck', 0.07, 0.07, 0.3, M.steel, -3.85, 2.28, 0, g, 16);
    box('press_hmi', 0.42, 0.3, 0.05, M.dark, -3.4, 1.55, 0.62, g);
    const lamp = cyl('press_status_lamp', 0.055, 0.055, 0.07, M.lampOk, -3.85, 2.4, 0.5, g, 16);
    box('press_guard', 1.3, 0.9, 0.03, M.glass, -3.85, 1.5, 0.66, g);
    return { platen, lamp, hop };
  })();

  /* ---------- 2. glaze / drying tunnel ---------- */
  const oven = (() => {
    const g = new THREE.Group(); g.name = 'glaze_oven'; model.add(g);
    box('oven_wall_a', 1.7, 0.72, 0.06, M.panel, -0.02, 1.32, 0.44, g);
    box('oven_wall_b', 1.7, 0.72, 0.06, M.panel, -0.02, 1.32, -0.44, g);
    box('oven_roof', 1.74, 0.1, 0.96, M.panel, -0.02, 1.73, 0, g);
    box('oven_roof_band', 1.76, 0.05, 0.98, M.accent, -0.02, 1.8, 0, g);
    box('oven_curtain_in', 0.05, 0.34, 0.9, M.dark, -0.86, 1.5, 0, g);
    box('oven_curtain_out', 0.05, 0.34, 0.9, M.dark, 0.82, 1.5, 0, g);
    const lamps = [];
    for (let i = 0; i < 4; i++) {
      const l = cyl('oven_lamp_' + i, 0.045, 0.045, 0.7, M.lampOven, -0.62 + i * 0.4, 1.62, 0, g, 16);
      l.rotation.x = Math.PI / 2; lamps.push(l);
    }
    const duct = cyl('oven_duct', 0.16, 0.16, 0.75, M.steel, 0.45, 2.15, 0, g, 20);
    box('oven_duct_box', 0.5, 0.3, 0.5, M.panel, 0.45, 1.95, 0, g);
    return { lamps, duct };
  })();

  /* ---------- 3. QC gantry: thickness gauge + hardness tester ---------- */
  const qc = (() => {
    const g = new THREE.Group(); g.name = 'qc_gantry'; model.add(g);
    box('gantry_post_a', 0.1, 1.55, 0.1, M.steel, 1.85, 0.78, 0.56, g);
    box('gantry_post_b', 0.1, 1.55, 0.1, M.steel, 1.85, 0.78, -0.56, g);
    box('gantry_beam', 0.16, 0.14, 1.3, M.panel, 1.85, 1.62, 0, g);
    box('gantry_beam_band', 0.17, 0.05, 1.32, M.accent, 1.85, 1.7, 0, g);
    // thickness caliper
    box('thickness_head_upper', 0.2, 0.14, 0.34, M.dark, 1.6, 1.4, 0, g);
    box('thickness_head_lower', 0.2, 0.1, 0.34, M.dark, 1.6, BELT_Y + 0.06, 0.42, g);
    const beam = box('thickness_laser', 0.012, 0.42, 0.3, M.laser, 1.6, 1.2, 0, g);
    // hardness probe
    box('hardness_housing', 0.24, 0.3, 0.3, M.panel, 2.25, 1.42, 0, g);
    const probe = cyl('hardness_probe', 0.032, 0.02, 0.36, M.steel, 2.25, 1.28, 0, g, 16);
    const lamp = cyl('qc_status_lamp', 0.05, 0.05, 0.06, M.lampOk, 1.85, 1.78, 0, g, 16);
    // reject pusher
    const pusher = box('reject_pusher', 0.26, 0.14, 0.12, M.accent, 2.6, BELT_Y + 0.11, -0.52, g);
    box('reject_pusher_body', 0.3, 0.2, 0.24, M.dark, 2.6, BELT_Y + 0.11, -0.72, g);
    box('reject_bin', 0.6, 0.5, 0.5, M.dark, 2.6, 0.25, 1.15, g);
    box('reject_bin_band', 0.62, 0.06, 0.52, M.accent, 2.6, 0.47, 1.15, g);
    return { beam, probe, lamp, pusher };
  })();

  /* ---------- 4. packing station ---------- */
  const pack = (() => {
    const g = new THREE.Group(); g.name = 'packing_station'; model.add(g);
    box('pack_table', 1.15, 0.09, 0.95, M.panel, 3.6, BELT_Y - 0.05, 0, g);
    for (const lx of [3.15, 4.05]) for (const lz of [0.35, -0.35]) cyl('pack_leg', 0.035, 0.035, 0.82, M.steel, lx, 0.41, lz, g, 12);
    cyl('robot_base', 0.16, 0.19, 0.16, M.dark, 4.35, 0.99, -0.55, g, 24);
    const arm = new THREE.Group(); arm.name = 'robot_arm'; arm.position.set(4.35, 1.07, -0.55); g.add(arm);
    box('arm_lower', 0.5, 0.11, 0.13, M.panel, -0.2, 0.16, 0, arm);
    box('arm_upper', 0.13, 0.34, 0.11, M.steel, -0.42, 0.0, 0, arm);
    box('arm_gripper', 0.1, 0.1, 0.16, M.dark, -0.42, -0.18, 0, arm);
    box('carton_a', 0.34, 0.3, 0.34, M.panel, 3.55, 1.06, -0.02, g);
    box('carton_a_band', 0.35, 0.05, 0.35, M.accent, 3.55, 0.94, -0.02, g);
    box('carton_stack_1', 0.34, 0.3, 0.34, M.panel, 4.4, 0.16, 0.75, g);
    box('carton_stack_2', 0.34, 0.3, 0.34, M.panel, 4.4, 0.47, 0.75, g);
    const lamp = cyl('pack_status_lamp', 0.06, 0.06, 0.07, M.lampOk, 3.15, 1.2, 0.42, g, 16);
    return { arm, lamp };
  })();

  /* ---------- control cabinet + beacon ---------- */
  const beacon = (() => {
    const g = new THREE.Group(); g.name = 'control_post'; model.add(g);
    box('cabinet', 1.15, 1.6, 0.42, M.panel, 3.0, 0.8, -1.42);
    box('cabinet_screen', 0.8, 0.5, 0.04, M.dark, 3.0, 1.28, -1.2);
    box('cabinet_band', 1.17, 0.06, 0.44, M.accent, 3.0, 0.4, -1.42);
    cyl('beacon_post', 0.06, 0.06, 2.5, M.steel, -0.2, 1.25, -1.4, g, 16);
    const lamp = cyl('beacon_lamp', 0.19, 0.19, 0.3, M.lampBeacon, -0.2, 2.62, -1.4, g, 28);
    cyl('beacon_cap', 0.13, 0.19, 0.09, M.dark, -0.2, 2.81, -1.4, g, 28);
    box('beacon_horn', 0.2, 0.2, 0.24, M.dark, -0.2, 2.28, -1.4, g);
    return { lamp };
  })();

  /* ---------- sensor gauges (one bar per sensor, front row) ---------- */
  const SENSORS = [
    { id: 'temp',      group: 1, label: '온도센서',        unit: '°C',   min: 150, max: 320, thr: 280, def: 214, x: -3.95 },
    { id: 'pressure',  group: 1, label: '압력센서',        unit: 'bar',  min: 40,  max: 160, thr: 132, def: 88,  x: -3.4 },
    { id: 'vibration', group: 1, label: '진동센서',        unit: 'mm/s', min: 0,   max: 20,  thr: 12,  def: 4.2, x: -2.1, dec: 1 },
    { id: 'humidity',  group: 1, label: '습도센서',        unit: '%RH',  min: 10,  max: 90,  thr: 68,  def: 37,  x: -0.55 },
    { id: 'cycle',     group: 1, label: '사이클타임 센서', unit: 's',    min: 8,   max: 40,  thr: 30,  def: 18,  x: 0.45, live: 0.5 },
    { id: 'thickness', group: 2, label: '두께 계측기',     unit: 'mm',   min: 1,   max: 6,   thr: 4.4, thrLow: 2.0, def: 2.9, x: 1.45, dec: 2 },
    { id: 'hardness',  group: 2, label: '경도 계측기',     unit: 'Shore D', min: 40, max: 100, thr: 88, def: 68, x: 2.05 },
    { id: 'power',     group: 3, label: '전력량계 센서',   unit: 'kW',   min: 0,   max: 120, thr: 96,  def: 54,  x: 3.15, live: 2 },
    { id: 'runtime',   group: 3, label: '가동/정지 타이머', unit: 'min', min: 0,   max: 600, thr: 480, def: 226, x: 3.7, ticks: true },
  ];
  const GROUPS = {
    1: ['01', '실시간 공정 센서'],
    2: ['02', '품질 및 물성 계측 센서'],
    3: ['03', '설비 에너지 및 가동 계측기'],
  };
  const BAR_BOT = 0.82, BAR_H = 0.62;

  for (const s of SENSORS) {
    const g = new THREE.Group(); g.name = 'gauge_' + s.id; model.add(g);
    box('gauge_post_' + s.id, 0.05, 0.78, 0.05, M.steel, s.x, 0.39, 0.95, g);
    box('gauge_track_' + s.id, 0.1, BAR_H, 0.05, M.dark, s.x, BAR_BOT + BAR_H / 2, 0.95, g);
    box('gauge_plate_' + s.id, 0.16, 0.07, 0.09, M.panel, s.x, BAR_BOT + BAR_H + 0.06, 0.95, g);
    s.fill = box('gauge_fill_' + s.id, 0.075, 1, 0.035, M.barFill.clone(), s.x, BAR_BOT, 0.972, g);
    s.fill.material.name = 'gauge_fill_' + s.id;
    const tick = (v, n) => box(n, 0.15, 0.014, 0.075, M.accent, s.x, BAR_BOT + BAR_H * ((v - s.min) / (s.max - s.min)), 0.958, g);
    tick(s.thr, 'gauge_limit_' + s.id);
    if (s.thrLow != null) tick(s.thrLow, 'gauge_limit_low_' + s.id);
    s.val = s.def;
    s.fill.scale.y = BAR_H * (s.def - s.min) / (s.max - s.min);
    s.fill.position.y = BAR_BOT + s.fill.scale.y / 2;
  }

  /* ---------- the piggy bank ---------- */
  function makePiggy(name) {
    const g = new THREE.Group(); g.name = name;
    const skin = M.piggy.clone(); skin.name = name + '_glaze';
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.17, 40, 28), skin);
    body.name = name + '_body'; body.scale.set(1.32, 1, 1.02); g.add(body);
    const snout = cyl(name + '_snout', 0.072, 0.078, 0.07, skin, 0.222, -0.01, 0, g, 28);
    snout.rotation.z = Math.PI / 2;
    for (const z of [0.026, -0.026]) {
      const n = cyl(name + '_nostril', 0.011, 0.011, 0.03, M.piggyDark, 0.252, -0.01, z, g, 10);
      n.rotation.z = Math.PI / 2;
    }
    for (const z of [0.075, -0.075]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.08, 18), skin);
      ear.name = name + '_ear'; ear.position.set(0.105, 0.15, z); ear.rotation.z = -0.35; g.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 12), M.piggyDark);
      eye.name = name + '_eye'; eye.position.set(0.163, 0.048, z * 0.95); g.add(eye);
    }
    for (const x of [0.115, -0.115]) for (const z of [0.082, -0.082]) {
      cyl(name + '_leg', 0.042, 0.038, 0.13, skin, x, -0.155, z, g, 18);
    }
    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.013, 10, 24, Math.PI * 1.6), skin);
    tail.name = name + '_tail'; tail.position.set(-0.222, 0.03, 0); tail.rotation.y = Math.PI / 2; g.add(tail);
    box(name + '_coin_slot', 0.11, 0.02, 0.032, M.piggyDark, 0, 0.166, 0, g);
    g.userData.skin = skin;
    return g;
  }
  const piggy = makePiggy('piggy_bank');
  piggy.position.set(-3.85, PIG_Y, 0);
  model.add(piggy);
  return { model, M, piggy, press, oven, qc, pack, beacon, belts, BELT_Y, PIG_Y, SENSORS, GROUPS, BAR_BOT, BAR_H };
}
