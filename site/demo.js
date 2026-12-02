// A real, local component preview using questions extracted from the app's bundled pack.
const data=JSON.parse(document.querySelector('#question-data').textContent);
const card=document.querySelector('.sample-card');
const question=document.querySelector('#sample-question');
const energy=document.querySelector('#sample-energy');
let pool=data.questions,index=0,turned=false,animation;
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function show(animate=false,direction=1){
 const q=pool[index];
 question.textContent=q.question;
 energy.textContent=q.energy==='kiki'?data.energy[1]:data.energy[0];
 energy.dataset.energy=q.energy;card.dataset.energy=q.energy;
 document.querySelector('#sample-count').textContent=`${index+1} / ${pool.length}`;
 if(animation)animation.cancel();
 if(animate&&!reduce()){
  const angle=turned?179:-1;
  animation=card.animate([{opacity:.2,transform:`translateX(${direction*18}px) rotate(${angle+direction*2}deg)`},{opacity:1,transform:`translateX(0) rotate(${angle}deg)`}],{duration:300,easing:'cubic-bezier(.2,.7,.3,1)'});
 }
}
function move(direction){index=(index+direction+pool.length)%pool.length;show(true,direction);}
document.querySelector('#sample-next').addEventListener('click',()=>move(1));
document.querySelector('#sample-previous').addEventListener('click',()=>move(-1));
document.querySelectorAll('button[data-energy]').forEach(button=>button.addEventListener('click',()=>{
 const filter=button.dataset.energy;const candidates=data.questions.filter(q=>filter==='all'||q.energy===filter);
 if(!candidates.length)return;
 pool=candidates;index=0;
 document.querySelectorAll('button[data-energy]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 show(true);
}));
document.querySelector('#sample-turn').addEventListener('click',event=>{
 turned=!turned;card.dataset.turned=String(turned);
 const button=event.currentTarget;button.firstChild.textContent=turned?button.dataset.unturn:button.dataset.turn;button.setAttribute('aria-pressed',String(turned));
});
let startX;
card.addEventListener('pointerdown',event=>{startX=event.clientX;});
card.addEventListener('pointerup',event=>{if(startX===undefined)return;const distance=event.clientX-startX;startX=undefined;if(Math.abs(distance)>50)move(distance<0?1:-1);});
card.addEventListener('pointercancel',()=>{startX=undefined;});
show();
// The screenshot gallery changes actual captured assets, never recreates product UI.
const image=document.querySelector('.screen-image');
const prefix=image.getAttribute('src').replace(/question\.png$/,'');
document.querySelectorAll('[data-screen]').forEach(button=>button.addEventListener('click',()=>{
 document.querySelectorAll('[data-screen]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 image.src=prefix+button.dataset.screen+'.png';image.alt=button.dataset.caption;
 document.querySelector('#screen-link').href=image.src;
 document.querySelector('#screen-caption').textContent=button.dataset.caption;
}));
