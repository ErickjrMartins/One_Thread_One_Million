'use strict';
const Camera={active:null,queue:[],center:null,
 follow(){return {x:S.player.x,y:atCheckout()?CHECKOUT.y+135:S.player.y};},
 bound(p){const hx=CW/zoom/2,hy=CH/zoom/2;return {x:Math.max(hx,Math.min(W-hx,p.x)),y:Math.max(hy,Math.min(H-hy,p.y))};},
 show(node){if(this.active?.id===node.id||this.queue.some(n=>n.id===node.id))return;this.queue.push({...node});if(!this.active)this.start();},
 start(){const n=this.queue.shift();if(!n)return;const from=this.bound(this.follow());this.active={...n,time:0,from,target:this.bound({x:n.x,y:n.y-45})};this.center=from;},
 update(dt){
  if(!this.active)return;const a=this.active;a.time+=dt;
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  const mix=(u,v,t)=>({x:u.x+(v.x-u.x)*t,y:u.y+(v.y-u.y)*t});
  if(a.time<.65)this.center=mix(a.from,a.target,ease(a.time/.65));
  else if(a.time<1.65)this.center=a.target;
  else if(a.time<2.3)this.center=mix(a.target,this.bound(this.follow()),ease((a.time-1.65)/.65));
  else{this.active=null;this.center=null;this.start();}
  document.getElementById('hint').textContent=this.active?tr('Novo espaço: {label}',{label:I18n.nodeLabel(this.active)}):progressionHint();
 },
 reset(){this.active=null;this.queue=[];this.center=null;}
};
