'use strict';
// A view preference only: world positions, speed, stock and purchases do not change.
const ViewZoom={
 min:.8,max:1,current:1,target:1,
 base(){return Math.max(.7,CW/W,CH/H,Math.min(CW/680,CH/540,1.8));},
 effective(){return Math.max(CW/W,CH/H,this.base()*this.current);},
 update(dt){
  this.current+=(this.target-this.current)*(1-Math.exp(-12*Math.max(0,dt)));
  if(Math.abs(this.target-this.current)<.0001)this.current=this.target;
  this.current=Math.max(this.min,Math.min(this.max,this.current));
 },
 bind(element){
  element.addEventListener('wheel',event=>{
   if(event.ctrlKey||event.metaKey||!S.sex||paused||Intro.active||document.querySelector('.overlay:not(.hidden)'))return;
   const unit=event.deltaMode===1?16:event.deltaMode===2?CH:1;
   const delta=event.deltaY*unit;if(!Number.isFinite(delta)||delta===0)return;
   event.preventDefault();
   this.target=Math.max(this.min,Math.min(this.max,this.target*Math.exp(-Math.max(-160,Math.min(160,delta))*.0006)));
  },{passive:false});
 }
};
