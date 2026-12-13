import * as T from 'three';
import { RoundedBoxGeometry } from './three/RoundedBoxGeometry.js';
import { makeLine } from './factory/js/model.js';

const factory = document.querySelector('.factory');
const canvas = factory.querySelector('canvas');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const play = factory.querySelector('.play');
const reset = factory.querySelector('.reset-view');
const steps = Array.from(factory.querySelectorAll('.stations button'));

function setup() {
  const renderer = new T.WebGLRenderer({canvas, alpha:true, preserveDrawingBuffer:true, antialias:true, powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-6,6,4,-4,.1,70);
  const {model,M,piggy,press,oven,qc,pack,beacon,belts,SENSORS,BAR_BOT,BAR_H} = makeLine(T);
  scene.add(model);
  // Shared equipment geometry, with a brighter finish for the portfolio.
  for (const [key,color] of Object.entries({
    floor:0xe4efff, stripe:0x2763fe, panel:0xf2f6ff, dark:0x122251,
    steel:0x7187be, slat:0x7491c6, belt:0x203769, accent:0x1553ff, glass:0x8cdcff
  })) {
    M[key].color.setHex(color);
    M[key].metalness = .08;
  }
  const blue = M.accent.clone(), gold = M.accent.clone(), white = M.panel.clone();
  gold.color.set(0xffac1a);
  M.lampBeacon.color.set(0x29e7aa);
  M.lampBeacon.emissive.set(0x00d99a);
  M.lampOk.emissive.set(0x55ffbc);
  M.lampOk.emissiveIntensity = .6;
  const floor = model.getObjectByName('floor_plate');
  floor.scale.y=3.4;
  floor.position.y=-.14;
  const base = new T.Mesh(new T.BoxGeometry(10.25,.15,3.65),blue);
  base.position.y=-.32;
  model.add(base);
  // Contact shadows under the feet and the plinth.
  const map = document.createElement('canvas');
  map.width=map.height=128;
  const ctx = map.getContext('2d');
  const ramp = ctx.createRadialGradient(64,64,0,64,64,64);
  ramp.addColorStop(0,'rgba(30,57,135,.7)');
  ramp.addColorStop(.45,'rgba(30,57,135,.36)');
  ramp.addColorStop(1,'rgba(30,57,135,0)');
  ctx.fillStyle=ramp; ctx.fillRect(0,0,128,128);
  const texture = new T.CanvasTexture(map);
  texture.colorSpace=T.SRGBColorSpace;
  function shade(x,y,z,w,d,opacity) {
    const mesh = new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:texture,transparent:true,opacity,depthWrite:false}));
    mesh.rotation.x=-Math.PI/2;
    mesh.position.set(x,y,z);
    scene.add(mesh);
  }
  for(let i=-4;i<=4;i++) shade(i,-.45,0,5.8,6,.48);
  for(const x of [-3.8,-1.9,0,1.9,3.7])shade(x,.012,0,3.6,2.8,.6);
  model.traverse(o=>{
    if(!o.isMesh) return;
    o.castShadow=!o.material.transparent && o!==floor;
    o.receiveShadow=true;
    if(/^(press_crown|oven_roof|oven_wall_a|cabinet|press_base|arm_lower|gantry_beam|resin_hopper)$/.test(o.name)) o.material=blue;
    if(o.name.match(/carton|oven_duct_box|press_hmi|beacon_cap/)) o.material=gold;
    if(o.name.match(/carton.*band/))o.material=white;
    if(o.geometry.type==='BoxGeometry'){
      const {width:w,height:h,depth:d}=o.geometry.parameters;
      if (Math.min(w,h,d)>.075 || o===floor) {
        o.geometry.dispose();
        o.geometry = new RoundedBoxGeometry(w,h,d,2,Math.min(.075,w*.25,h*.38,d*.26));
      }
    }
    if(o.parent.name.startsWith('gauge_'))o.parent.scale.set(1,.5,1);
  });
  const key=new T.DirectionalLight(0xfffaf2,2.25);
  key.position.set(4,9,5);
  key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-7,right:7,bottom:-6,top:6,near:.2,far:23});
  key.shadow.mapSize.set(1024,1024);
  key.shadow.normalBias=.018;
  key.shadow.bias=-.00015;
  const rim=new T.DirectionalLight(0xc4d9ff,1.55);
  rim.position.set(-5,4,-6);
  scene.add(key,rim,new T.HemisphereLight(0xf5faff,0xc5d6ff,1.73));

  const view={yaw:.58, tilt:.51, x:0, y:.94, width:11.85};
  const goal={...view}, home={...view};
  const stations=[
    {x:-3.85,y:1.35,width:6.3,t:1.94},
    {x:-.25,y:1.12,width:6,t:5.5},
    {x:1.85,y:1.12,width:5.15,t:9.95},
    {x:3.68,y:.97,width:5.5,t:14.4}
  ];
  let time=4.65, paused=motion.matches, focus=-1, visible=true, last=0, frameId=0, dirty=true;
  const clamp=(x,min,max)=>Math.max(min,Math.min(x,max));
  const smooth=x=>x*x*(3-2*x);
  const pigment=new T.Color(0xff9fb9), glazed=new T.Color(0xff5885);
  const route=[[2.6,-3.85],[3.5,-2.8],[6,-.9],[8.3,.8],[9.7,1.6],[10.7,1.6],[11.5,2.25],[12.3,2.25],[13.7,3.55],[16.6,3.55]];
  const zone=t=>t<3.5?0:t<8.3?1:t<12.3?2:3;
  function updateLine(t){
    const phase=(a,b)=>smooth(clamp((t-a)/(b-a),0,1));
    press.platen.position.y=1.78-.52*(phase(.2,1.15)-phase(1.9,2.5));
    let x=-3.85;
    for(let i=1;i<route.length;i++){
      const [t0,x0]=route[i-1], [t1,x1]=route[i];
      x=x0+(x1-x0)*phase(t0,t1);
      if(t<t1)break;
    }
    piggy.position.set(x,1.38-.18*phase(2.6,3.5)+.16*Math.sin(Math.PI*phase(2.6,3.5)),0);
    piggy.scale.setScalar(.001+phase(.85,1.9)*(1+.43*phase(2.6,3.5))*(1-phase(16,16.6)));
    piggy.rotation.y=-.35-1.9*phase(13.7,16.5);
    piggy.userData.skin.color.copy(pigment).lerp(glazed,phase(6,8.2));
    qc.beam.visible=t>9.45&&t<10.7;
    qc.probe.position.y=1.3-.11*Math.sin(Math.PI*phase(11.5,12.3));
    pack.arm.rotation.y=-.65*Math.sin(Math.PI*phase(13.4,15.6));
    for(const l of oven.lamps)l.material.emissiveIntensity=zone(t)===1?1.8:.25;
    beacon.lamp.material.emissiveIntensity=.65+.28*Math.sin(t*4);
    for(const b of belts)b.slats.forEach((s,i)=>s.position.x=b.x0+(b.len*(i+.5)/b.slats.length+t*.68)%b.len);
    SENSORS.forEach((s,i)=>{
      const r=(s.def-s.min)/(s.max-s.min)+.09*Math.cos(t*2+i);
      s.fill.scale.y=BAR_H*r;
      s.fill.position.y=BAR_BOT+s.fill.scale.y/2;
      s.fill.material.color.set(0x36caff);
    });
  }
  let aspect=1;
  function render(now){
    frameId=0;
    if(!visible || document.hidden || document.querySelector('dialog[open]')){last=0;return;}
    const dt=last?Math.min(.09,(now-last)/1000):0;
    if(!dirty&&dt<1/32){schedule();return}
    last=now;
    if(!paused)time=(time+dt*1.45)%16.6;
    let moving=false;
    for(const k of Object.keys(view)){
      const delta=goal[k]-view[k];
      if(motion.matches||Math.abs(delta)<.0005) view[k]=goal[k];
      else {view[k]+=delta*(1-Math.exp(-10*dt));moving=true}
    }
    const depth=10.4*Math.abs(Math.sin(view.yaw))+3.8*Math.abs(Math.cos(view.yaw));
    const neededHeight=depth*Math.sin(view.tilt)+3.3*Math.cos(view.tilt)+.32;
    const framing=clamp((view.width-6.3)/5.55,0,1);
    const w=Math.max(view.width,view.width/1.76*aspect,framing*neededHeight*aspect);
    camera.left=-w/2; camera.right=w/2;
    camera.top=w/(2*aspect); camera.bottom=-camera.top;
    const {x,y,yaw,tilt}=view;
    const d=18*Math.cos(tilt);
    camera.position.set(x+d*Math.sin(yaw),y+18*Math.sin(tilt),d*Math.cos(yaw));
    camera.lookAt(x,y,0); camera.updateProjectionMatrix();
    updateLine(time);
    renderer.render(scene,camera);
    dirty=false;
    if(!paused||moving)schedule();
  }
  function schedule(){
    if(!frameId)frameId=requestAnimationFrame(render);
  }
  function refresh(){dirty=true;schedule()}
  function controls() {
    play.title=paused?'재생':'일시정지';
    play.setAttribute('aria-label',play.title);
    play.querySelector('path').setAttribute('d',paused?'M3 1 14 8 3 15Z':'M3 2h3v12H3zm7 0h3v12h-3Z');
    steps.forEach((button,i)=>button.setAttribute('aria-pressed',i===focus));
    refresh();
  }
  function overview(){
    focus=-1;
    Object.assign(goal,home);
    controls();
  }
  function select(i){
    if(focus===i){overview();return}
    focus=i;
    const {x,y,width,t}=stations[i];
    Object.assign(goal,{yaw:.38,tilt:.35,x,y,width});
    time=t;
    paused=true;
    controls();
  }
  steps.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
  reset.addEventListener('click',overview);
  play.addEventListener('click',()=>{
    paused=!paused;
    if(!paused&&focus!==-1)overview();
    controls();
  });
  const ray=new T.Raycaster();
  let drag=null;
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,a:goal.yaw,b:goal.tilt};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    goal.yaw=drag.a-(e.clientX-drag.x)*.009;
    goal.tilt=clamp(drag.b+(e.clientY-drag.y)*.005,.12,.92);
    refresh();
  };
  canvas.onpointerup=e=>{
    if(!drag||!e.isPrimary)return;
    const move=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);
    drag=null;
    if(move>5)return;
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height),camera);
    const hit=ray.intersectObject(model,true)[0];
    if(!hit||hit.object===floor){overview();return;}
    const x=hit.point.x;
    select(x<-2.45?0:x<1?1:x<2.95?2:3);
  };
  canvas.onpointercancel=()=>{drag=null};
  canvas.onkeydown=e=>{
    if(e.key==='Home'||e.key==='Escape')overview();
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')goal.yaw+=(e.key==='ArrowLeft'?-1:1)*.22;
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')goal.tilt=clamp(goal.tilt+(e.key==='ArrowUp'?.1:-.1),.12,.92);
    else return;
    e.preventDefault(); refresh();
  };
  motion.addEventListener('change',()=>{if(motion.matches){paused=true;controls()}});
  document.addEventListener('visibilitychange',()=>{last=0;refresh()});
  document.querySelector('dialog').addEventListener('close',refresh);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;refresh()}).observe(canvas);
  function size(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    aspect=w/h;
    renderer.setSize(w,h,false);
    refresh();
  }
  new ResizeObserver(size).observe(canvas);
  size();
  controls();
  factory.classList.add('ready');
}
try { setup() } catch(error) {
  console.warn('3D preview unavailable.',error);
  canvas.tabIndex=-1;
}
