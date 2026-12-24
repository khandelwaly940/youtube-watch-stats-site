const kit=document.querySelector('.kit');
const face=kit.querySelector('.face');
const gaze=kit.querySelector('.gaze');
const card=kit.closest('.peek');
const header=document.querySelector('.site-header');
// Only one ledge can host the cat while the hero is off screen.
const ledges=[...document.querySelectorAll('.feature-card:nth-child(2), .feature-card:nth-child(4), .final-cta')].map(host=>{
  const cat=document.createElement('span');
  cat.className='visitor';
  cat.setAttribute('aria-hidden','true');
  cat.append(kit.cloneNode(true),card.querySelector('.paws').cloneNode(true));
  host.append(cat);
  return cat;
});
const [patterns,closing]=ledges.slice(-2);
let activeCat, shuffleTimer, paired=false, shuffleDelay=3000;
function hovering(box){
  return pointer && pointer.x>=box.left && pointer.x<=box.right &&
    pointer.y>=box.top && pointer.y<=box.bottom+8;
}
function scheduleShuffle(){
  if(!paired || document.hidden || !enabled() || hovering(activeCat.getBoundingClientRect())){
    clearTimeout(shuffleTimer);
    shuffleTimer=undefined;
    return;
  }
  if(shuffleTimer!==undefined)return;
  shuffleTimer=setTimeout(()=>{
    shuffleTimer=undefined;
    visit(true);
    queueLook();
  },shuffleDelay);
}
function visit(shuffle=false){
  let next;
  let distance=Infinity;
  let bottomCount=0;
  const hero=kit.getBoundingClientRect();
  const top=header.getBoundingClientRect().bottom;
  const height=innerHeight-top;
  if(enabled() && (hero.bottom<=top || hero.top>=innerHeight)){
    // Keep a central perch. In the outer 30%, prefer a closer, fully visible one.
    for(const cat of ledges){
      const box=cat.getBoundingClientRect();
      if(box.top<top+8 || box.bottom>innerHeight-12)continue;
      if(cat===patterns || cat===closing)bottomCount++;
      const offset=Math.abs(box.top+box.height/2-(top+height/2));
      // Small bias keeps trackpad jitter from reversing a handoff.
      const d=cat===activeCat && offset<=height*.2 ? -Infinity : offset-(cat===activeCat?24:0);
      if(d < distance){
        distance=d;
        next=cat;
      }
    }
  }
  const wasPaired=paired;
  paired=bottomCount===2 && (next===patterns || next===closing);
  const swap=shuffle && paired && wasPaired && !document.hidden &&
    !hovering(activeCat.getBoundingClientRect());
  if(!paired)shuffleDelay=3000;
  if(paired && wasPaired){
    next=activeCat;
    if(swap){
      next=activeCat===patterns ? closing : patterns;
      shuffleDelay=Math.min(15000,shuffleDelay+3000);
    }
  }
  if(next!==activeCat){
    activeCat?.classList.remove('visiting','shuffle-in');
    activeCat=next;
    activeCat?.classList.add('visited','visiting');
    if(swap)activeCat.classList.add('shuffle-in');
    card.classList.toggle('away',Boolean(next));
  }
  scheduleShuffle();
}
function onScroll(){
  if(!enabled())return;
  // Resolve ownership during scroll, before a jump can reveal both cats.
  visit();
  queueLook();
}
const enabled=()=>document.documentElement.dataset.motion==='on';
let timer, pointer, frame;
let visible=card.getBoundingClientRect().top<innerHeight && card.getBoundingClientRect().bottom>0;
function look(x,y){
  face.style.transform=`translateY(${y*3}px) rotate(${x*8}deg)`;
  gaze.style.transform=`translate(${x*6}px,${y*4}px)`;
}
function follow(){
  frame=0;
  if(!pointer || !enabled())return;
  const rect=(activeCat || kit).getBoundingClientRect();
  if(rect.bottom<0 || rect.top>innerHeight)return;
  const dx=pointer.x-rect.left-rect.width/2;
  const dy=pointer.y-rect.top-rect.height*(activeCat ? .7 : 57/122);
  const distance=Math.hypot(dx,dy,90);
  if(activeCat){
    if(paired)scheduleShuffle();
    activeCat.querySelector('.gaze').style.transform=`translate(${dx/distance*6}px,${dy/distance*4}px)`;
  }else look(dx/distance,dy/distance);
}
function queueLook(){
  if((visible || activeCat) && pointer && !frame)frame=requestAnimationFrame(follow);
}
function rest(){
  pointer=null;
  scheduleShuffle();
  for(const cat of ledges)cat.querySelector('.gaze').style.transform='';
  look(0,0);
}
window.addEventListener('PointerEvent' in window ? 'pointermove' : 'mousemove',event=>{
  if(!enabled() || event.pointerType==='touch')return;
  pointer={x:event.clientX,y:event.clientY};
  queueLook();
},{passive:true});
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',onScroll);
window.addEventListener('pageshow',onScroll);
window.addEventListener('blur',rest);
document.documentElement.addEventListener('pointerleave',rest);

const controls=[...card.querySelectorAll('.chapters button')];
const panels=[...card.querySelectorAll('.report')];
const chart=panels[0];
const styles=[...chart.querySelectorAll('.chart-mode button')];
const days=[...chart.querySelectorAll('.plot button')];
const reel=card.querySelector('.reel');
const scenes=[
  {view:0,ms:1600},
  {view:0,day:1,ms:950},
  {view:0,day:3,ms:1250},
  {view:0,line:true,ms:1450},
  {view:0,line:true,day:5,ms:1450},
  {view:1,ms:4400},
  {view:2,ms:4400}
];
let step=0;
let manual=false;
function select(view,line=false,day=-1){
  reel.style.setProperty('--page',view);
  panels.forEach((panel,i)=>{
    panel.inert=i!==view;
    panel.classList.toggle('current',i===view);
    controls[i].setAttribute('aria-pressed',String(i===view));
  });
  if(view!==0)return;
  chart.classList.toggle('lines',line);
  styles.forEach((button,i)=>button.setAttribute('aria-pressed',String(Boolean(i)===line)));
  days.forEach((button,i)=>button.classList.toggle('active',i===day));
  if(!pointer && enabled())look(day<0?0:(day-3)/4,1);
}
function hold(){
  clearTimeout(timer);
  manual=true;
}
controls.forEach((button,i)=>button.addEventListener('click',()=>{hold();select(i)}));
styles.forEach((button,i)=>button.addEventListener('click',()=>{hold();select(0,Boolean(i))}));
days.forEach((button,i)=>button.addEventListener('click',()=>{
  hold();
  select(0,chart.classList.contains('lines'),i);
}));
card.addEventListener('focusin',hold);
function sync(){
  clearTimeout(timer);
  const running=enabled() && visible && !document.hidden;
  card.classList.toggle('playing',running);
  if(!running || manual)return;
  const scene=scenes[step];
  select(scene.view,scene.line,scene.day);
  timer=setTimeout(()=>{step=(step+1)%scenes.length;sync()},scene.ms);
}
document.addEventListener('motionchange',()=>{
  rest();
  visit();
  manual=false;
  sync();
});
document.addEventListener('visibilitychange',()=>{
  scheduleShuffle();
  sync();
});
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    sync();
    queueLook();
  }).observe(card);
}else visible=true;
select(0);
sync();
