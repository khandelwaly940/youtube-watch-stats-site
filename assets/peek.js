const days=[...document.querySelectorAll('.curve button')];
const kit=document.querySelector('.kit');
const face=kit.querySelector('.face');
const gaze=kit.querySelector('.gaze');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let timer, pointer, frame;
let visible=true;
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible)queueLook();
  }).observe(kit);
}
function look(x,y){
  face.style.transform=`translateY(${y*3}px) rotate(${x*8}deg)`;
  gaze.style.transform=`translate(${x*6}px,${y*4}px)`;
}
function follow(){
  frame=0;
  if(!pointer || reduced.matches)return;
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
window.addEventListener('pointermove',event=>{
  if(reduced.matches || event.pointerType==='touch')return;
  pointer={x:event.clientX,y:event.clientY};
  queueLook();
},{passive:true});
window.addEventListener('scroll',queueLook,{passive:true});
window.addEventListener('resize',queueLook);
window.addEventListener('blur',rest);
document.documentElement.addEventListener('pointerleave',rest);
reduced.addEventListener('change',()=>{
  clearTimeout(timer);
  rest();
  if(!document.querySelector('.curve .active'))pick(3);
});
function pick(index){
  days.forEach((day,i)=>{
    day.classList.toggle('active',index===i);
    day.setAttribute('aria-pressed',String(index===i));
  });
  if(!pointer && !reduced.matches)look((index-4)/4,1);
}
days.forEach((day,i)=>{
  for(const event of ['pointerenter','focus','click']) day.addEventListener(event,()=>{
    clearTimeout(timer);
    pick(i);
  });
});
if(reduced.matches) pick(3);
else {
  const play=i=>{
    pick(i);
    if(i<6)timer=setTimeout(()=>play(i+1),560);
  };
  timer=setTimeout(()=>play(0),950);
}
