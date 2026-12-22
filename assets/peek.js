const days=[...document.querySelectorAll('.curve button')];
const kit=document.querySelector('.kit');
const face=kit.querySelector('.face');
const gaze=kit.querySelector('.gaze');
const card=kit.closest('.peek');
const enabled=()=>document.documentElement.dataset.motion==='on';
let timer, pointer, frame;
let visible=false;
function look(x,y){
  face.style.transform=`translateY(${y*3}px) rotate(${x*8}deg)`;
  gaze.style.transform=`translate(${x*6}px,${y*4}px)`;
}
function follow(){
  frame=0;
  if(!pointer || !enabled())return;
  const rect=kit.getBoundingClientRect();
  if(rect.bottom<0 || rect.top>innerHeight)return;
  const dx=pointer.x-rect.left-rect.width/2;
  const dy=pointer.y-rect.top-rect.height*57/122;
  const distance=Math.hypot(dx,dy,90);
  look(dx/distance,dy/distance);
}
function queueLook(){
  if(visible && pointer && !frame)frame=requestAnimationFrame(follow);
}
function rest(){
  pointer=null;
  look(0,0);
}
window.addEventListener('PointerEvent' in window ? 'pointermove' : 'mousemove',event=>{
  if(!enabled() || event.pointerType==='touch')return;
  pointer={x:event.clientX,y:event.clientY};
  queueLook();
},{passive:true});
window.addEventListener('scroll',queueLook,{passive:true});
window.addEventListener('resize',queueLook);
window.addEventListener('blur',rest);
document.documentElement.addEventListener('pointerleave',rest);
function pick(index){
  days.forEach((day,i)=>{
    day.classList.toggle('active',index===i);
    day.setAttribute('aria-pressed',String(index===i));
  });
  if(!pointer && enabled())look((index-4)/4,1);
}
days.forEach((day,i)=>{
  for(const event of ['pointerenter','focus','click']) day.addEventListener(event,()=>{
    clearTimeout(timer);
    pick(i);
  });
});
function start(){
  if(!enabled() || !visible || card.classList.contains('playing'))return;
  card.classList.add('playing');
  const play=i=>{
    pick(i);
    if(i<6)timer=setTimeout(()=>play(i+1),560);
  };
  timer=setTimeout(()=>play(0),950);
}
function syncMotion(){
  clearTimeout(timer);
  card.classList.remove('playing');
  rest();
  if(enabled())start();
  else pick(3);
}
document.addEventListener('motionchange',syncMotion);
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=0.3;
    if(visible){
      start();
      queueLook();
    }else if(!entry.isIntersecting){
      clearTimeout(timer);
      card.classList.remove('playing');
    }
  },{threshold:[0,0.3]}).observe(card);
}else visible=true;
syncMotion();
