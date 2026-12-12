'use strict';
// Short-lived presentation only: never changes equipment positions or saved stock.
const InstallationFX={
 active:new Map(),duration:1.25,
 start(node){
  const box=node.box||(node.kind==='checkout'?CHECKOUT:PRODUCTS.find(p=>p.id===node.type)?.[node.kind]);
  if(!box||this.active.has(node.id))return false;
  this.active.set(node.id,{time:0,box});GameAudio.puff();return true;
 },
 reset(){this.active.clear();},
 update(dt){for(const [id,e]of this.active){e.time+=dt;if(e.time>=this.duration){this.active.delete(id);GameEvents.emit("installed",{id});}}},
 pose(time){
  // Fall, squash on landing, then two increasingly small rebounds.
  const frames=[[0,.76,1.16,-45,0],[.10,.82,1.18,-33,1],[.25,.87,1.12,0,1],[.33,1.15,.82,0,1],[.46,.93,1.09,-11,1],[.59,1.05,.95,0,1],[.71,.985,1.025,-2,1],[.84,1,1,0,1]];
  for(let i=1;i<frames.length;i++)if(time<frames[i][0]){
   const a=frames[i-1],b=frames[i],u=(time-a[0])/(b[0]-a[0]),v=u*u*(3-2*u);
   return {sx:a[1]+(b[1]-a[1])*v,sy:a[2]+(b[2]-a[2])*v,y:a[3]+(b[3]-a[3])*v,alpha:a[4]+(b[4]-a[4])*v};
  }
  return {sx:1,sy:1,y:0,alpha:1};
 },
 groundShadow(id){
  const effect=this.active.get(id);
  if(!effect)return 1;
  const pose=this.pose(effect.time);
  return pose.alpha*Math.max(.25,1+pose.y/55);
 },
 draw(id,box,drawObject){
  const e=this.active.get(id);if(!e){drawObject();return;}
  const cx=box.x+box.w/2,foot=box.y+box.h,pose=this.pose(e.time);
  this.smoke(e,cx,foot,false);
  ctx.save();ctx.translate(cx,foot+pose.y);ctx.scale(pose.sx,pose.sy);ctx.translate(-cx,-foot);ctx.globalAlpha*=pose.alpha;drawObject();ctx.restore();
  this.smoke(e,cx,foot,true);
 },
 smoke(e,cx,foot,front){
  const t=e.time,fade=Math.min(1,t/.06)*Math.max(0,1-Math.max(0,t-.40)/.85),spread=1-Math.exp(-t*5);
  if(fade<=0)return;
  ctx.save();
  for(let i=0;i<12;i++){
   const angle=i*Math.PI*2/12;
   if((Math.sin(angle)>0)!==front)continue;
   const x=cx+Math.cos(angle)*spread*e.box.w*.65,y=foot-e.box.h*.38+Math.sin(angle)*spread*e.box.h*.43-t*19;
   const r=(16+(i%3)*4)*(.55+spread*.75)*Math.max(.18,1-Math.max(0,t-.58)*1.3);
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.cos(angle)*t*.4);ctx.globalAlpha=fade*(front?.90:.96);
   this.cloud(r);ctx.restore();
  }
  if(front)for(let i=0;i<7;i++){
   const a=i*Math.PI*2/7+.3,r=25+spread*(e.box.w*.5+18),x=cx+Math.cos(a)*r,y=foot-e.box.h*.43+Math.sin(a)*r*.7-t*18,size=(4+i%3)*Math.sin(Math.min(1,t/.22)*Math.PI/2);
   ctx.globalAlpha=fade;ctx.fillStyle=i%2?'#fff9c4':'#ffe078';ctx.save();ctx.translate(x,y);ctx.rotate(t*.8+a);ctx.beginPath();ctx.moveTo(0,-size);ctx.lineTo(size*.28,-size*.28);ctx.lineTo(size,0);ctx.lineTo(size*.28,size*.28);ctx.lineTo(0,size);ctx.lineTo(-size*.28,size*.28);ctx.lineTo(-size,0);ctx.lineTo(-size*.28,-size*.28);ctx.closePath();ctx.fill();ctx.restore();
  }
  ctx.restore();
 },
 cloud(r){
  const gradient=ctx.createLinearGradient(0,-r,0,r);gradient.addColorStop(0,'#ffffff');gradient.addColorStop(.45,'#edf7ff');gradient.addColorStop(1,'#c5d9ef');
  ctx.fillStyle=gradient;ctx.strokeStyle='#e5f1ff';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(-.95*r,.10*r);
  ctx.bezierCurveTo(-1.35*r,-.25*r,-.90*r,-.80*r,-.50*r,-.62*r);
  ctx.bezierCurveTo(-.55*r,-1.20*r,.30*r,-1.20*r,.45*r,-.70*r);
  ctx.bezierCurveTo(1.10*r,-.85*r,1.45*r,.05*r,.95*r,.25*r);
  ctx.bezierCurveTo(1.05*r,.90*r,.35*r,1.10*r,.05*r,.75*r);
  ctx.bezierCurveTo(-.65*r,1.00*r,-1.05*r,.65*r,-.95*r,.10*r);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle='#ffffffd9';ctx.lineWidth=2;ctx.lineCap='round';ctx.beginPath();ctx.arc(-r*.12,-r*.32,r*.35,Math.PI*1.08,Math.PI*1.90);ctx.stroke();
 }
};
