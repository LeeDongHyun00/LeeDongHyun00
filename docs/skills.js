(() => {
  'use strict';
  const grid = document.getElementById('skill-box');
  if (!grid) return;
  // Name, local symbol, shape, relative diameter, plate colour, symbol size.
  const technologies = [
    ['React', 'react', 'round', 1.12, '#e0f5ff', 69],
    ['TypeScript', 'typescript', 'tile', .96, '#e4eeff', 65],
    ['Kotlin', 'kotlin', 'tile', .94, '#f2e9ff', 57],
    ['PostgreSQL', 'postgresql', 'round', 1.07, '#e4f2ff', 64],
    ['Vite', 'vitejs', 'round', .95, '#f0eaff', 62],
    ['Docker', 'docker', 'round', 1.14, '#dfedff', 70],
    ['Rust', 'rust', 'round', 1.03, '#ffeadb', 71],
    ['MediaPipe', 'mediapipe', 'tile', .90, '#d9f6fb', 57],
    ['Supabase', 'supabase', 'round', 1.01, '#dcfaea', 62],
    ['Three.js', 'threejs', 'round', 1.02, '#edf0f8', 66],
    ['Compose Multiplatform', 'compose', 'tile', .95, '#e4efff', 63],
    ['Playwright', 'playwright', 'round', 1.06, '#e2f9ed', 73],
    ['Tokio', 'tokio', 'round', .97, '#f4e9ff', 62],
    ['GitHub Actions', 'githubactions', 'tile', .97, '#e0ecff', 63],
    ['Axum', '', 'round', .83, '#ffeddd'],
    ['Vercel', 'vercel', 'round', .94, '#f2f5fb', 58],
    ['CameraX', '', 'tile', .94, '#e4f7eb'],
    ['WebSocket', 'websocket', 'round', .89, '#fff1cc', 63]
  ];
  const groups = [
    ['웹과 모바일', ['TypeScript','React','Vite','Three.js','Kotlin','Compose Multiplatform','CameraX','MediaPipe']],
    ['백엔드와 데이터', ['Rust','Axum','Tokio','WebSocket','PostgreSQL','Supabase']],
    ['테스트와 운영', ['Playwright','GitHub Actions','Docker','Vercel']]
  ];
  const byName = new Map(technologies.map(tech => [tech[0], tech]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const matter = window.Matter;
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const randomVelocity = () => (Math.random() - .5) * 7;
  const meanArea = technologies.reduce((a,[,,shape,scale]) =>
    a + scale**2 * (shape === 'round' ? Math.PI/4 : .95), 0) / groups.length;

  groups.forEach(([title, names], index) => {
    const root = document.createElement('div');
    root.className = 'skill-group';
    root.innerHTML = `
      <h3 id="skill-title-${index}">${title}</h3>
      <div class="skill-field" role="group" aria-labelledby="skill-title-${index}"></div>
      <span class="skill-tooltip" hidden aria-hidden="true"></span>`;
    grid.append(root);
    createField(root, names.map(name => byName.get(name)));
  });

  // Separate engines and observers keep each group's first drop independent.
  function createField(root, entries) {
    const field = root.querySelector('.skill-field');
    const tip = root.querySelector('.skill-tooltip');
    let active = null, shown = false, entered = false, drag, engine, floor, width, height;
    let startTime = 0, last = 0, accumulator = 0, frame = 0, step = 1000 / 90;
    const items = entries.map(([name, icon, shape, scale, surface, mark]) => {
      const node = document.createElement('button');
      node.type = 'button';
      node.className = 'skill-tile ' + shape;
      node.setAttribute('aria-label', name);
      node.style.setProperty('--surface', surface);
      if (name.length > 6) node.dataset.long = '';
      const fallback = () => {
        const label = document.createElement('span');
        label.textContent = name;
        node.replaceChildren(label);
      };
      if (icon) {
        const img = new Image();
        img.alt = '';
        img.draggable = false;
        img.onerror = fallback;
        img.src = 'skills/' + icon + '.svg';
        node.style.setProperty('--mark', mark + '%');
        node.append(img);
      } else fallback();
      field.append(node);
      const item = {name, node, scale, round:shape === 'round'};
      node.addEventListener('pointerenter', () => { if (!drag) showName(item); });
      node.addEventListener('focus', () => showName(item));
      node.addEventListener('blur', () => { if (active === item) showName(null); });
      node.addEventListener('pointerleave', () => {
        if (active === item && !drag && !node.matches(':focus-visible')) showName(null);
      });
      node.addEventListener('keydown', event => {
        if (event.key === 'Escape') { showName(null); return; }
        if (!engine || !item.body || drag) return;
        if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) {
          event.preventDefault();
          fling(item, event.key === 'ArrowLeft' ? -6 : event.key === 'ArrowRight' ? 6 : 0,
            event.key === 'ArrowDown' ? 5 : event.key === 'ArrowUp' ? -12 : -7);
        }
      });
      node.addEventListener('click', e => {
        if (e.detail === 0 && engine && item.body && !drag) fling(item, randomVelocity(), -12);
        showName(item);
      });
      node.addEventListener('pointerdown', e => grab(item, e));
      node.addEventListener('pointermove', move);
      node.addEventListener('lostpointercapture', release);
      node.addEventListener('pointerup', release);
      node.addEventListener('pointercancel', release);
      return item;
    });

    function showName(item) {
      active = item;
      tip.hidden = !item;
      if (item) { tip.textContent = item.name; placeTip(); }
    }
    function placeTip() {
      if (!active) return;
      const r = active.node.getBoundingClientRect(), box = root.getBoundingClientRect();
      const tx = clamp(r.left - box.left + (r.width - tip.offsetWidth) / 2, 5, box.width - tip.offsetWidth - 7);
      const ty = Math.max(4, r.top - box.top - tip.offsetHeight - 6);
      tip.style.transform = `translate3d(${tx}px,${ty}px,0)`;
    }
    function run() {
      if (engine && shown && !frame && !document.hidden) frame = requestAnimationFrame(update);
    }
    function fling(item, vx, vy) {
      const b = item.body;
      matter.Sleeping.set(b,false);
      matter.Body.setVelocity(b, {x:vx,y:vy});
      matter.Body.setAngularVelocity(b, clamp(vx*.01, -.12,.12));
      run();
    }
    function grab(item, e) {
      if (!engine || !item.body || drag || !e.isPrimary || e.button !== 0) return;
      e.preventDefault();
      item.node.setPointerCapture(e.pointerId);
      const p = item.body.position;
      drag = {item,id:e.pointerId, x:e.clientX,y:e.clientY, dx:p.x-e.clientX,dy:p.y-e.clientY,
        stamp:e.timeStamp,vx:0,vy:0,moved:0};
      matter.Sleeping.set(item.body, false);
      matter.Body.setStatic(item.body,true);
      item.node.classList.add('held');
      showName(item);
      run();
    }
    function move(e) {
      if (!drag || drag.id !== e.pointerId) return;
      const {item,x,y,dx,dy,stamp} = drag;
      const r = item.size * (item.round ? .5 : .59);
      const dt = clamp(e.timeStamp - stamp, 5, 100);
      drag.vx = drag.vx*.32 + (e.clientX-x)*11/dt;
      drag.vy = drag.vy*.32 + (e.clientY-y)*11/dt;
      drag.moved += Math.hypot(e.clientX-x,e.clientY-y);
      drag.x=e.clientX; drag.y=e.clientY; drag.stamp=e.timeStamp;
      matter.Body.setPosition(item.body,{x:clamp(e.clientX+dx,r,width-r),y:clamp(e.clientY+dy,r,height-r)});
      run();
    }
    function release(e) {
      if (!drag || drag.id !== e.pointerId) return;
      const {item,moved,vx,vy,stamp} = drag;
      drag = null;
      item.node.classList.remove('held');
      matter.Body.setStatic(item.body,false);
      const still = e.timeStamp-stamp > 100 || e.type !== 'pointerup';
      if (moved < 5 && !still) fling(item,randomVelocity(),-11);
      else fling(item,still?0:clamp(vx,-16,16),still?0:clamp(vy,-16,16));
    }
    function paint() {
      for (const item of items) {
        const b = item.body;
        if (!b) continue;
        const x = b.position.x - item.size/2, y = b.position.y - item.size/2;
        item.node.style.transform = `translate3d(${x}px,${y}px,0) rotate(${b.angle}rad)`;
      }
      placeTip();
    }
    function update(now) {
      frame = 0;
      if (!shown || !engine || document.hidden) { last=0;return; }
      accumulator += last ? Math.min(50,now-last) : step;
      last=now;
      while (accumulator>=step) {
        startTime+=step;
        for (const item of items) {
          if (!item.body && item.delay<=startTime) {
            const {Bodies,Composite}=matter;
            const {x,size,round}=item;
            const config = {friction:.48, restitution:.62, frictionAir:.011, sleepThreshold:35};
            const body = round ? Bodies.circle(x,-size*.52,size/2,config,36)
              : Bodies.rectangle(x,-size*.52,size,size,{...config,chamfer:{radius:size*.24,quality:4}});
            item.body=body;
            Composite.add(engine.world, body);
            matter.Body.setAngle(body, (Math.random()-.5)*.45);
            matter.Body.setVelocity(body,{x:randomVelocity()*.45,y:1.5});
            item.node.style.visibility = '';
          }
        }
        matter.Engine.update(engine,step);
        for (const {body:b,size} of items) {
          if (!b || b.isStatic || b.isSleeping) continue;
          // A quick pointer movement may push a badge through a wall.
          const r=size*.49;
          if (b.position.x<r || b.position.x>width-r || b.position.y>height-r) {
            matter.Body.setPosition(b,{x:clamp(b.position.x,r,width-r),y:Math.min(b.position.y,height-r)});
          }
        }
        accumulator-=step;
      }
      paint();
      if (drag || items.some(i=>!i.body || !i.body.isSleeping)) run();
      else last=0;
    }
    function setup() {
      if (drag) release({pointerId:drag.id});
      if (frame) cancelAnimationFrame(frame);
      frame=last=accumulator=startTime=0;
      showName(null);
      if (engine) {
        matter.Composite.clear(engine.world,false);
        matter.Engine.clear(engine);
        engine=null;
      }
      const dynamic = matter && !reduce.matches;
      root.classList.toggle('static',!dynamic);
      field.classList.toggle('moving',!!dynamic);
      width=field.clientWidth;
      height=field.clientHeight;
      if (!dynamic || !width) {
        for (const item of items) {
          item.body = null;
          item.node.style.removeProperty('visibility');
          item.node.style.removeProperty('transform');
          item.node.style.removeProperty('--size');
        }
        return;
      }
      const {Engine, Bodies, Composite} = matter;
      engine=Engine.create({enableSleeping:true,positionIterations:10,velocityIterations:8,gravity:{x:0,y:1.55}});
      const area = items.reduce((a,i)=>a+i.scale**2*(i.round ? Math.PI/4 : .95),0);
      // Blend this field's area with the group average so a shorter list doesn't
      // produce oversized marks. Cap diameters on wide, single-column layouts.
      const scale = Math.min(108, Math.sqrt(width*height*.414/(.64*area + .36*meanArea)));
      const columns = Math.max(2,Math.floor(width/(scale*1.17)));
      const span = width/columns;
      const wall=(x,y,w,h)=>Bodies.rectangle(x,y,w,h,{isStatic:true,friction:.5,restitution:.35});
      floor = wall(width/2,height+80,width+320,160);
      Composite.add(engine.world,[floor,wall(-80,height/2,160,height*3),wall(width+80,height/2,160,height*3)]);
      const slots=Array.from({length:columns},(_,i)=>i);
      for (let i=0;i<items.length;i++) {
        if (i%columns===0) {
          for(let b=columns-1;b>0;b--){
            const a=Math.floor(Math.random()*(b+1));
            [slots[a],slots[b]]=[slots[b],slots[a]];
          }
        }
        const item=items[i];
        item.body=null;
        item.x=span*(slots[i%columns]+.5);
        item.size=scale*item.scale;
        item.delay=Math.floor(i/columns)*370+(i%columns)*Math.min(60,185/columns);
        item.node.style.setProperty('--size',item.size+'px');
        item.node.style.visibility='hidden';
      }
      run();
    }
    setup();
    reduce.addEventListener('change',setup);
    document.addEventListener('visibilitychange',run);
    if ('ResizeObserver' in window) new ResizeObserver(() => {
      if (field.clientWidth!==width || (engine && field.clientHeight!==height)) setup();
    }).observe(field);
    // Wait for enough of this field to enter before dropping its badges.
    if ('IntersectionObserver' in window) new IntersectionObserver(entries=>{
      const entry = entries[entries.length - 1];
      const visibleHeight = entry.rootBounds?.height ?? innerHeight;
      const threshold = visibleHeight < 360 ? .2 : visibleHeight < 480 ? .4 : .65;
      if (entry.isIntersecting && entry.intersectionRatio >= threshold) entered = true;
      shown = entry.isIntersecting && entered;
      if (shown) run();
    }, {threshold:[0, .2, .4, .65]}).observe(field);
    else {shown=true;run();}
  }
})();
