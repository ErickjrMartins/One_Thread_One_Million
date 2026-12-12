'use strict';
const Intro={active:false,finished:false,timer:null,previousPaused:false,duration:3000,
 start(){
  if(this.active||this.finished)return;const screen=document.getElementById('introScreen');this.active=true;this.previousPaused=paused;paused=true;stopInputs();
  this.duration=matchMedia('(prefers-reduced-motion:reduce)').matches?1800:3000;screen.style.setProperty('--intro-duration',this.duration+'ms');
  document.getElementById('skipIntro').onclick=()=>this.finish();
  Promise.allSettled([...screen.querySelectorAll('img')].map(image=>image.decode())).then(()=>{if(!this.active)return;screen.classList.add('running');this.startedAt=performance.now();this.timer=setTimeout(()=>this.finish(),this.duration);});
 },
 finish(){if(!this.active)return;clearTimeout(this.timer);this.active=false;this.finished=true;this.finishedAt=performance.now();document.getElementById('introScreen').classList.add('hidden');stopInputs();paused=this.previousPaused;},
};
document.addEventListener('keydown',event=>{if(Intro.active&&['Escape','Enter',' '].includes(event.key)){event.preventDefault();event.stopImmediatePropagation();Intro.finish();}},true);
