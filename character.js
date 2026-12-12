 'use strict';
// Supplied artwork: front F1–F6, back c1–c6, left Image1–Image6.
// Common alpha bounds per direction normalize apparent height and foot position.
const Character = (() => {
 const frames = {front:[],back:[],side:[],female:[]};
 for(const [group,prefix,count] of [['front','F',6],['back','c',6],['side','Image',6],['female','BF',1]]) {
  for(let i=1;i<=count;i++) {const im=new Image();im.src=AssetURL('assets/characters/'+prefix+(group==='female'?5:i)+'.webp');frames[group].push(im);}
 }
 const woman=new Image();woman.src=AssetURL('assets/v04/woman-atlas.webp');
 const bounds={"front": [89, 20, 439, 905], "back": [122, 52, 439, 846], "side": [22, 0, 484, 930], "female": [46, 19, 502, 932]};
 function direction(previous,dx,dy){
  const ax=Math.abs(dx),ay=Math.abs(dy),h=dx>=0?'right':'left',v=dy>=0?'down':'up';
  if(ax+ay<.01)return previous;
  if(ax>ay*1.18)return h;if(ay>ax*1.18)return v;
  // Equal diagonals retain their facing, avoiding floating-point frame flicker.
  return previous===h||previous===v?previous:v;
 }
 const state={direction:'down',time:0,moving:false,distance:0};
 function step(dx,dy,dt) {
  state.moving=Math.hypot(dx,dy)>.01;
  if(state.moving){state.direction=direction(state.direction,dx,dy);state.distance+=Math.hypot(dx,dy);}
  state.time+=dt;
 }
 function draw(ctx,x,y,sex,carrying=false,pose=state,options={}) {
  const female=sex==='female',side=pose.direction==='left'||pose.direction==='right';
  if(carrying&&side&&CarryVisuals.drawSide(ctx,x,y,sex,pose,options))return;
  const group=female?'female':pose.direction==='up'?'back':side?'side':'front';
  if(female&&woman.complete&&woman.naturalWidth){
   const row=pose.direction==='up'?1:side?2:0,count=row===2?8:7;
   const frame=pose.moving?Math.floor(pose.distance/20)%count:0;
   const sw=woman.naturalWidth/8,sh=woman.naturalHeight/3;
   ctx.save();ctx.translate(x,y);ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(0,2,20,7,0,0,7);ctx.fill();
   if(pose.direction==='right')ctx.scale(-1,1);
   const originalBody=(target=ctx)=>target.drawImage(woman,frame*sw,row*sh,sw,sh,-29,-106,58,106);
   const drawBody=(target=ctx)=>carrying?CarryVisuals.body(target,'female',pose.direction,originalBody,row+':'+frame):originalBody(target);
   drawBody.bootFitKey=carrying?'carrying':'normal';
   const box={x:0,y:0,w:sw,h:sh},dest={x:-29,y:-106,w:58,h:106},view=side?'left':pose.direction;
   const dressedBody=()=>{if(options.boots)BlueBoots.drawBody(ctx,'female',row,frame,view,box,dest,drawBody);else drawBody();};
   StyleAccessories.compose(ctx,sex,'female',row,frame,view,box,dest,options.accessories,dressedBody);ctx.restore();return;
  }
  const frame=pose.moving?Math.floor(pose.distance/20)%frames[group].length:0;
  const im=frames[group][frame];
  ctx.save();ctx.translate(x,y);ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(0,1,22,8,0,0,Math.PI*2);ctx.fill();
  if(im.complete&&im.naturalWidth){
   if(pose.direction==='right')ctx.scale(-1,1);
   const bob=female&&pose.moving?Math.sin(pose.distance/10)*2:0;
   ctx.translate(0,bob);
   if(female&&pose.moving)ctx.rotate(Math.sin(pose.distance/20)*.025);
   // Common group crop keeps frame alignment; each direction has the same visible height.
   const [left,top,right,bottom]=bounds[group];
   const height=104, width=(right-left)*height/(bottom-top);
   const originalBody=(target=ctx)=>target.drawImage(im,left,top,right-left,bottom-top,-width/2,-height,width,height);
   const drawBody=(target=ctx)=>carrying?CarryVisuals.body(target,sex,pose.direction,originalBody,group+frame):originalBody(target);
   drawBody.bootFitKey=carrying?'carrying':'normal';
   const box={x:left,y:top,w:right-left,h:bottom-top},dest={x:-width/2,y:-height,w:width,h:height},view=side?'left':pose.direction;
   const dressedBody=()=>{if(options.boots&&!female)BlueBoots.drawBody(ctx,group,0,frame,view,box,dest,drawBody);else drawBody();};
   StyleAccessories.compose(ctx,sex,female?'femaleFallback':group,0,frame,view,box,dest,options.accessories,dressedBody);
  }
  ctx.restore();
 }
 return {state,step,draw,direction};
})();
