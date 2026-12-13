const room = document.querySelector('.workroom');
const drawing = room.querySelector('.pixel-scene');
const scene = room.querySelector('.volume-scene');
const canvas = scene.querySelector('canvas');
const toggle = document.querySelector('#room-toggle');
const pet = drawing.querySelector('.pet');
const pause = room.querySelector('.room-pause');
const reset = room.querySelector('.room-reset');
const msg = room.querySelector('#room-message');
const editor = room.querySelector('.editor');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches, volume = false, model, visible = false, petTimer, tick;
canvas.tabIndex=0;

// Pixel-code strokes in the plane of the original illustrated screen.
const palette = ['#f7faff','#139bff','#326af3','#61daff'];
const snippets = [
  [[0,120,0]], [[18,63,1],[87,126,3]], [[18,38,2],[63,78,0],[147,128,1]],
  [[33,95,1]], [[18,57,0],[81,102,2]], [[37,130,3],[173,117,1]],
  [[18,44,1],[68,76,0],[151,60,1]], [[0,26,0],[31,112,1]]
];
const rect = (x,y,w,h,fill) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg','rect');
  for(const [key,val] of Object.entries({x,y,width:w,height:h,fill})) el.setAttribute(key,val);
  editor.append(el);
  return el;
};
const code = snippets.map((line,i)=>{
  rect(19,16+18*i,11,11,'#168aea');
  return line.map(([x,w,color])=>({el:rect(60+x,18+i*18,w,9,palette[color]),x,w}));
});
const caret=rect(0,0,8,14,'#ffe36c');
let counter=99;
function type(){
  const row=Math.floor(counter/20);
  const position=(counter%20)*17;
  code.forEach((s,i)=>s.forEach(({el,x,w})=>{
    const width=i<row?w:i>row?0:Math.max(0,Math.min(w,position-x));
    el.setAttribute('width',width);
  }));
  const line=code[Math.min(row,7)].at(-1);
  caret.setAttribute('x',64+Math.min(position,line.x+line.w));
  caret.setAttribute('y',15+Math.min(7,row)*18);
  caret.style.opacity=row<8 && counter%10<7?1:0;
  counter=(counter+1)%186;
}
function sync(){
  clearInterval(tick);
  const stop=paused||!visible||document.hidden||document.querySelector('dialog[open]')!==null;
  room.classList.toggle('stopped',stop);
  if(!stop&&!volume)tick=setInterval(type,75);
  model?.setPaused(stop||!volume);
  pause.title = paused ? '작업실 재생' : '작업실 일시정지';
  pause.setAttribute('aria-label',pause.title);
  pause.querySelector('path').setAttribute('d',paused?'M6 3 17 10 6 17Z':'M5 4h3.5v12H5zm6.5 0H15v12h-3.5Z');
}
type();
sync();
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(room);
new MutationObserver(sync).observe(document.querySelector('dialog'),{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',sync);
reduced.addEventListener('change',()=>{paused=reduced.matches;sync()});
pause.addEventListener('click',()=>{paused=!paused;sync()});
reset.addEventListener('click',()=>model?.reset());
function pat(){
  clearTimeout(petTimer);
  drawing.classList.remove('petting');
  void drawing.offsetWidth;
  drawing.classList.add('petting');
  petTimer=setTimeout(()=>drawing.classList.remove('petting'),1800);
}
pet.addEventListener('click',pat);
pet.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')pat()});
toggle.addEventListener('click',async()=>{
  toggle.disabled=true;
  try {
    if(!model){
      msg.textContent='작업실을 불러오는 중';
      const {mountRoom}=await import('./room.js');
      scene.hidden=false;
      model=mountRoom(canvas);
    }
    volume=!volume;
    drawing.hidden=volume;
    reset.hidden=scene.hidden=!volume;
    toggle.setAttribute('aria-pressed',String(volume));
    toggle.querySelector('span').textContent=volume?'일러스트 보기':'3D 작업실';
    msg.textContent=volume?'드래그로 회전':'';
    sync();
  }catch(error){
    scene.hidden=true;
    drawing.hidden=false;
    msg.textContent='3D 보기는 WebGL 지원이 필요합니다.';
    console.warn('WebGL scene unavailable',error);
  }finally{toggle.disabled=false}
});
