import * as T from 'three';
import { RoundedBoxGeometry } from './three/RoundedBoxGeometry.js';

// Desk, figures and accessories use one common voxel grid. Objects that move
// together share a batch, including the dozens of individual keys and lights.
export function mountRoom(canvas) {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-80,80,50,-50,1,650);
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0xffffff,0);
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio || 1));
  const skyLight = new T.HemisphereLight(0xfffaff,0xc9dcff,1.95);
  const sun = new T.DirectionalLight(0xfff8e6,1.95);
  const edge = new T.DirectionalLight(0xaccaff,1.15);
  sun.position.set(-5,10,6); edge.position.set(5,3,-4);
  scene.add(skyLight,sun,edge);
  const ink=0x0a1431, navy=0x18274d, slate=0x324977, silver=0xaac2ed, ice=0xdeeaff,
        white=0xfafcff, blue=0x134dff, royal=0x092abf, light=0x499aff, cyan=0x51dafa,
        skin=0xffcea2, blush=0xf39c87, pink=0xff9d98, gold=0xffbc26;
  const batches = new Map();
  const group = (x=0,y=0,z=0,parent=scene) => {
    const g = new T.Group();
    g.position.set(x,y,z); parent.add(g);
    batches.set(g,[]); return g;
  };
  const world = group();
  function b(g,x,y,z,w,h,d,color,rx=0,ry=0,rz=0) {
    const m = new T.Matrix4().compose(new T.Vector3(x,y,z),
      new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d));
    batches.get(g).push([m,color]);
  }
  const box=(...args)=>b(world,...args);
  // Window and sky, with layered pixel clouds.
  box(-6,69,-24,71,52,2,navy);
  box(-6,69,-22.9,68,49,1,white);
  for(let i=0;i<6;i++)box(-6,50+i*7.25,-22.15,62,7.3,.7,
    [0x91daff,0x6bcbff,0x4cbbff,0x38adff,0x259eff,0x1298ff][i]);
  for (const side of [-1,1]){
    const pane=group(-6+side*32,69,-21);
    pane.rotation.y=.97*side;
    b(pane,side*11,0,0,22,46,1,ink);
    b(pane,side*11,0,.55,21,45,1,white);
    b(pane,side*11,0,1.1,17,41,.6,0x4bb4ff);
    b(pane,side*11,-4,1.5,18,1,.5,white);
    b(pane,side*13,10,1.5,1,10,.3,0x9fdcff,0,0,-.5);
  }
  for(const [x,y,s] of [[-24,81,.84],[7,76,1.25],[-13,67,.75]]){
    const c=group(x,y,-21.4);
    c.scale.setScalar(s);
    b(c,0,0,0,20,2,.9,ice); b(c,-1,1,0,15,3,1,white);
    b(c,-3,3,0,7,4,1,white); b(c,3,2,0,6,3,1,white);
  }
  box(-6,45,-21,74,2,6,ice);

  // Worktop, squared steel legs and braces.
  box(0,37,-1,112,3.1,48,slate);
  box(0,39,-1,112.5,3.25,48.5,white);
  box(0,38.45,23.25,106,.6,.25,ice);
  for(const x of [-51,51]){
    for(const z of [-20,19]){
      box(x,19,z,3.1,35,3.1,silver); box(x+1.55,19,z,1,35,3.2,slate);
      box(x,1,z,4,2,4,navy);
    }
    box(x,3,-.5,3.6,3.2,42,ice);
  }
  box(0,29,-21,101,3,2,slate);
  // Main display, terminal gutter, code highlighting and cursor.
  function display(x,z,w,h,y,angle) {
    const g=group(x,40.7,z); g.rotation.y=angle;
    b(g,0,.5,0,w*.43,1.1,8,navy);
    b(g,0,6,-1,3,12,3,slate);
    b(g,0,y,0,w,h,2.6,ink);
    b(g,0,y,1.31,w-1.4,h-1.4,.32,slate);
    b(g,0,y,1.6,w-2.6,h-2.6,.5,0x091b40);
    b(g,w*.4,y-h*.5+.56,1.45,1,.4,.4,cyan);
    return g;
  }
  const main=display(-5,-11,44,24,18,0);
  const aux=display(-37,-8,13.5,23,13,.35);
  for(let i=0;i<4;i++){
    const n=Math.abs(i-1.5)*1.2;
    for(const s of [-1,1]) b(aux,s*(4.5-n),12.6+(i-1.5)*1.6,2,1.4,1.7,.4,cyan);
  }
  b(aux,0,12.5,2,1,10,.4,light,0,0,-.26);
  const code=group(0,0,0,main);
  const cursor=group(0,0,0,main);
  const codeLengths=[14,24,17,11,28,19,11,26];
  for(let i=0;i<8;i++){
    const y=26-i*2.22, x=-14+(i%3)*1.45;
    b(main,-18.6,y,2,1.12,1.1,.4,light);
    b(main,x+2,y,2,4,1,.4,i%2?cyan:white);
    b(code,x+5+codeLengths[i]/2,y,2,codeLengths[i],1,.4,[light,blue,cyan][i%3]);
  }
  b(cursor,0,0,2.3,.86,1.5,.3,white);
  // Desk pad, keyboard and mouse.
  box(-2,40.8,13,43,.45,15,royal); box(-2,41,13,42,.28,14,blue);
  box(0,41.7,13,25,1.4,9,ink);
  for(let i=0;i<13;i++)for(let j=0;j<4;j++){
    if(j===3&&i>3&&i<9)continue;
    box(-11.2+i*1.84,42.8,10.2+j*1.87,1.56,.95,1.5,
      i===12||i===0?light:((i+j)%4?white:silver));
  }
  box(-.12,42.8,15.8,8.8,.95,1.5,white);
  box(-18,42.1,13,4,2.2,6.5,white);box(-18,43,11.6,.65,.8,1.5,slate);
  // Coffee, tiny citrus icon, steam.
  box(-30,44.9,10,7.5,8.5,7.5,white);box(-30,49.23,10,6,.25,6,0x653826);
  box(-35,45,10,3,5,2,ice);box(-35,45,11,1.5,2.5,1.25,white);
  box(-30,45,13.85,3,2.8,.3,gold);box(-29,47,13.85,1.2,.8,.4,0x5cc453);
  const steam=Array.from({length:3},()=>{const g=group();b(g,0,0,0,.9,1.65,.9,ice);return g});
  // Window plant.
  box(-48,45.5,6,9.5,10,9.5,ice);box(-48,50,6,11,2.4,11,white);box(-48,51,6,9,.6,9,0x594537);
  for(let i=0;i<11;i++){
    const a=i*2.4;
    const leaf=group(-48,51,6); leaf.rotation.y=a;
    const h=5+(i*3)%8;
    b(leaf,2,h*.4,0,1,h,1,0x237445,0,0,-.32);
    b(leaf,4.4,h*.78,0,6,2.5,3.5,[0x65be39,0x529f24,0x299451][i%3],0,0,.5);
    b(leaf,7,h*.78+1.5,0,3,1.65,2.2,0x84d344);
  }

  // Caster chair.
  const chair=group(7,0,36);
  for(let i=0;i<5;i++){
    const leg=group(0,0,0,chair);leg.rotation.y=i*Math.PI*.4;
    b(leg,7,4,0,16,2,2.5,slate,0,0,-.13);
    b(leg,14,1.8,0,3,3.6,4,ink);
    b(leg,14,1.8,2.2,1.6,1.6,.6,silver);
  }
  b(chair,0,11,0,4,16,4,slate);b(chair,0,16,0,6,7,6,ink);
  b(chair,0,20,0,28,4,24,ink);b(chair,0,22,0,27,3,23,blue);
  for(const x of [-14,14]){
    b(chair,x,26,0,2.6,12,3,navy); b(chair,x,32,-1,4,2.4,17,slate);
  }
  b(chair,0,32,11,24,23,5,navy,.10);
  b(chair,0,43,12,22,4,5,slate,.10);
  b(chair,0,33,14,13,13,1.1,ink,.10);
  b(chair,0,34,14.75,6,1.1,.7,light);
  // Bent legs and sneakers.
  for(const s of [-1,1]){
    const x=7+s*5.8;
    box(x,24,25,10,8,22,navy);
    box(x,14,17,8.9,18,9,navy,.18);
    box(x,6,15,7,4,7,white);box(x,2.8,12,9,4.8,15,blue);
    box(x,.9,12,9.6,1.8,15.5,white);
    for(let i=0;i<3;i++)box(x,5.3,8+i*2,5,.65,1,white);
  }
  // Hoodie, hood lining and forearms.
  box(7,38.5,33,21,23,15,blue,.13);
  box(7,31,34,22,3,16,royal);
  box(7,50,32,17,7,14,royal);
  box(7,49,38.5,21,7.5,9,blue,-.35);
  box(7,46,41,15,4.6,5,royal,-.35);
  box(7,51,41,16,1.5,5,light,-.3);
  const hands=[];
  for(const s of [-1,1]){
    const x=7+s*11.6;
    box(x,42,31,7,12,8,blue,-.3);
    const arm=group(x,40,27);
    hands.push(arm);
    arm.rotation.y=(x-s*6)*.075;
    b(arm,0,1.9,-4.8,7.4,7.4,13,blue,.27);
    b(arm,0,3.4,-10.7,6.3,6.1,2.7,royal,.27);
    b(arm,0,4.2,-13.3,6.2,3.2,5,skin);
    for(let j=0;j<4;j++)b(arm,j*1.44-2.1,3.4,-16,1.27,2,3,skin,-.3);
  }
  // Face looks towards the monitor. The temple arms wrap both sides.
  const head=group(6,62,29);head.rotation.y=.33;
  b(head,0,-1,0,21.6,20,20.5,skin);
  b(head,0,-8,-1,17,8,16,skin);
  b(head,0,-2,4,23,15,15,ink);
  b(head,0,6,.6,24.7,14,24.6,ink);
  b(head,0,12,.5,21.4,5,20,navy);
  b(head,0,-5,-10,2.5,2.7,3.7,skin);
  b(head,0,-4,-12,4.7,.9,.8,ink);
  b(head,0,-8.5,-10.3,3.7,.7,.4,0xcc6c60);
  const eyes=group(0,-4,-10.5,head);
  for(const s of [-1,1]){
    b(head,s*10.9,-3,0,3.5,5.6,4.8,skin);
    b(head,s*12.7,-3,.5,.4,2.8,2.5,blush);
    b(head,s*10.9,-2.8,-5,1,1.2,14,ink);
    b(head,s*10.95,-6,-7,.42,1.8,3.8,blush);
    b(head,s*11.2,0,-5,2.4,7,3.3,ink);
    b(eyes,s*5,0,0,1.7,3,.9,ink);
    b(eyes,s*5,.65,-.55,.62,.62,.32,white);
    for(const t of [-1,1]){
      b(head,s*6,-3.7+t*3.55,-12,8.4,1.12,1.2,ink);
      b(head,s*6+t*4,-3.7,-12,1.1,7,1.2,ink);
    }
  }
  for(let i=0;i<8;i++){
    const x=-10.5+i*3, h=4+(i*7)%5;
    b(head,x,3-h*.3,-11,3.6,h,4,ink,.22,0,-.28);
    b(head,x,8+(i*3)%4,5,4.2,7+(i*5)%6,13, i%3?ink:navy,.24,0,-.37);
  }
  for(let i=0;i<5;i++){
    b(head,-11,6+i%3,i*4-7,4.5,6,6,navy,.52,0,.1);
    b(head,-13,8+i%3,i*4-7,.6,1.8,4.2,slate,.52);
  }
  b(head,-5,15,0,3.2,6,4,ink,0,0,.68);
  b(head,-8,17,0,4.4,2,3,ink,0,0,.15);

  // Desk cat. Its tail is articulated from the base, reaching over the edge.
  const cat=group(44,40.65,12);cat.rotation.y=-.23;
  b(cat,0,6,0,11,12,10,white);
  b(cat,0,2,0,13.5,4,11,white);
  b(cat,0,11.3,0,11.5,2,10.6,blue);
  b(cat,0,10,5.9,2.9,3,1.9,gold);
  b(cat,0,9.5,7,.85,.85,.55,navy);
  const catHead=group(0,17,.5,cat);
  b(catHead,0,0,0,15,10.5,12,white);
  b(catHead,0,.7,0,16,7,11.6,white);
  b(catHead,4.6,4.5,1.6,5.8,2,9,navy);
  const catEyes=group(0,.1,6.3,catHead);
  b(catHead,0,-1,6.3,1.5,1.2,1,pink);
  b(catHead,0,-2.45,6.1,1.9,1.2,.5,blush);
  for(const s of [-1,1]){
    b(cat,s*2.8,1,5,3.8,2,3,ice);
    b(cat,s*2.8,4.4,4.6,3.5,7,2.2,white);
    b(catHead,s*5,6,-.15,4.4,4,4,white);
    b(catHead,s*6,8,-.15,2.6,2.5,4,white);
    b(catHead,s*5.25,6.3,2,2.2,2.8,.5,pink);
    b(catEyes,s*3.6,0,0,1.9,2.2,.8,ink);
    b(catEyes,s*3.3,.6,.42,.7,.7,.4,white);
    b(catHead,s*5,-1.7,6.2,2.4,1,.6,pink);
    for(let j=0;j<2;j++)b(catHead,s*7.5,-1.7*j,5.85,5,.48,.6,ink,0,0,s*(.14-.26*j));
  }
  b(cat,7,1,3,4,2.7,9,white);
  b(cat,7,1,9,3.2,2.9,5,navy);
  b(cat,7,.5,13,3,2.8,4,white);
  const tail=group(7,0,14,cat);
  for(let i=0;i<6;i++)b(tail,-Math.max(0,i-3),-i*2.4,0,3.4,2.9,3.4,i%2?navy:white);
  b(tail,-4,-12,0,3.4,2.9,3.4,navy);
  
  // One instanced draw for each independently animated part.
  const cube=new RoundedBoxGeometry(1,1,1,1,.063);
  const material=new T.MeshStandardMaterial({roughness:.8});
  const meshes=[];
  for(const [g,parts] of batches) {
    if(!parts.length)continue;
    const mesh=new T.InstancedMesh(cube,material,parts.length);
    parts.forEach(([matrix,color],i)=>{
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,new T.Color(color));
    });
    mesh.frustumCulled=false;
    g.add(mesh);meshes.push(mesh);
  }
  const shadowGeometry=new T.PlaneGeometry(1,1);
  const shade=document.createElement('canvas');shade.width=shade.height=128;
  const pen=shade.getContext('2d'), grad=pen.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'#3856aa');grad.addColorStop(.55,'#668fe4a4');grad.addColorStop(1,'#b2d2ff00');
  pen.fillStyle=grad;pen.fillRect(0,0,128,128);
  const texture=new T.CanvasTexture(shade);texture.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({transparent:true,map:texture,opacity:.48,depthWrite:false});
  for(const [x,y,z,w,d] of [[0,-.05,7,145,98],[7,-.05,33,59,48],[44,40.7,12,24,19],[-48,40.7,6,17,18]]){
    const shadow=new T.Mesh(shadowGeometry,mat);
    shadow.rotation.x=-Math.PI/2;shadow.scale.set(w,d,1);shadow.position.set(x,y,z);scene.add(shadow);
  }

  // Fit actual transformed corners to the viewport, not an enclosing sphere.
  scene.updateMatrixWorld(true);
  const points=[];
  for(const [g,parts] of batches)for(const [matrix] of parts){
    const transform=new T.Matrix4().multiplyMatrices(g.matrixWorld,matrix);
    for(const i of [-.5,.5])for(const j of [-.5,.5])for(const k of [-.5,.5]){
      points.push(new T.Vector3(i,j,k).applyMatrix4(transform));
    }
  }
  const initial=-.435;
  let yaw=initial,pitch=.302,goalX=yaw,goalY=pitch,aspect=1.5;
  const right=new T.Vector3(),up=new T.Vector3(),view=new T.Vector3();
  function fit(a) {
    view.set(Math.sin(a)*Math.cos(pitch),Math.sin(pitch),Math.cos(a)*Math.cos(pitch));
    right.crossVectors(camera.up,view).normalize();up.crossVectors(view,right);
    let l=Infinity,r=-Infinity,t=-Infinity,d=Infinity;
    for(const p of points){
      const x=p.dot(right),y=p.dot(up);
      l=Math.min(l,x);r=Math.max(r,x);d=Math.min(d,y);t=Math.max(t,y);
    }
    const h=Math.max((r-l)/aspect,t-d)*.54;
    camera.left=-h*aspect;camera.right=h*aspect;camera.top=h;camera.bottom=-h;
    camera.position.copy(right).multiplyScalar((l+r)/2).addScaledVector(up,(t+d)/2).addScaledVector(view,260);
    camera.lookAt(camera.position.clone().addScaledVector(view,-1));
    camera.updateProjectionMatrix();
  }
  let disposed=false,paused=matchMedia('(prefers-reduced-motion:reduce)').matches,visible=true;
  let drag,clock=0,frame=0,last=0;
  function request(){if(!frame&&!disposed&&visible&&!document.hidden)frame=requestAnimationFrame(draw)}
  function draw(now){
    frame=0;
    if(disposed||!visible||document.hidden)return;
    if(!paused&&last&&now-last<30){request();return}
    const dt=last?Math.min((now-last)/1000,.08):.033;last=now;
    if(!paused)clock+=dt;
    const t=clock;
    yaw+=(goalX-yaw)*.24;pitch+=(goalY-pitch)*.24;
    head.rotation.x=-.065+.034*Math.sin(t*2.7);
    head.rotation.y=.36+.06*Math.cos(t*1.31);
    eyes.scale.y=t%4.2<.12?.08:1;
    hands[0].rotation.x=.028*Math.sin(13*t);
    hands[1].rotation.x=.031*Math.sin(16*t+.9);
    catHead.rotation.z=.06*Math.sin(t*2);
    catHead.rotation.y=.28*Math.sin(t*.87);
    catEyes.scale.y=t%3.5<.16?.14:1;
    tail.rotation.z=Math.sin(t*2.5)*.38;
    const line=Math.floor(t*1.85)%8;
    cursor.position.x=-9+(line%3)*1.45+codeLengths[line]+1.7;
    cursor.position.y=26-line*2.22;
    cursor.visible=t%.8<.53;
    code.children[0].count=1+line;
    steam.forEach((g,i)=>{
      const phase=(t*.52+i/3)%1;
      g.position.set(-30+1.5*Math.sin(phase*6),51+phase*10,10);
      g.scale.setScalar(.15+Math.sin(Math.PI*phase));
    });
    fit(yaw+(drag?0:Math.sin(t*.67)*.042));
    renderer.render(scene,camera);
    if(!paused||Math.abs(goalX-yaw)+Math.abs(goalY-pitch)>.00008)request();
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    aspect=w/h;
    renderer.setSize(w,h,false);request();
  }
  const ro=new ResizeObserver(resize);ro.observe(canvas);
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;request()});
  io.observe(canvas);
  const events=new AbortController(),options={signal:events.signal};
  document.addEventListener('visibilitychange',request,options);
  const clamp=y=>Math.min(1.08,Math.max(.09,y));
  const reset=()=>{goalX=initial;goalY=.302;clock=0;request()};
  canvas.style.touchAction='pan-y';canvas.style.cursor='grab';
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,a:goalX,b:goalY};
    canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';
  },options);
  canvas.addEventListener('pointermove',e=>{
    if(!drag||!e.isPrimary)return;
    goalX=drag.a-(e.clientX-drag.x)*.009;
    goalY=clamp(drag.b+(e.clientY-drag.y)*.007);request();
  },options);
  canvas.addEventListener('lostpointercapture',()=>{drag=null;canvas.style.cursor='grab';request()},options);
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Home')reset();
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')goalX+=e.key==='ArrowLeft'?-.24:.24;
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')goalY=clamp(goalY+(e.key==='ArrowUp'?.12:-.12));
    else return;
    e.preventDefault();request();
  },options);
  resize();
  return {
    setPaused(value){paused=Boolean(value);last=0;request()},
    reset,
    dispose(){
      disposed=true;cancelAnimationFrame(frame);io.disconnect();ro.disconnect();events.abort();
      for(const mesh of meshes)mesh.dispose();
      shadowGeometry.dispose();mat.dispose();texture.dispose();cube.dispose();material.dispose();renderer.dispose();
    }
  };
}
