'use strict';
// Carrying profiles use complete frames, with their own head and foot anchors.
// Front/back poses retain the previous composition.
const CarryVisuals=(()=>{
 const people=new Image(),rolls=new Image(),clothes=new Image(),sidePeople=new Image();
 const ready=Promise.all([[people,'assets/carry/carrying.webp'],[rolls,'assets/carry/fabric-rolls.webp'],[clothes,'assets/carry/folded-clothes.webp'],[sidePeople,'assets/carry/side-walk.webp']].map(([image,src])=>new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=AssetURL(src);})));
 for(const [variant,data]of Object.entries(CARRY_SIDE_DATA)){
  const group='carry_side_'+variant;
  ACCESSORY_DATA.heads[group]=data.frames.map(f=>f.head);
  GEAR_DATA.feet[group]=data.frames.map(f=>f.feet);
 }
 function sideFrame(variant,pose){
  const data=CARRY_SIDE_DATA[variant],index=pose?.moving?Math.floor((pose.distance||0)/20)%4:4;
  const f=data.frames[index],scale=(variant==='female'?106:104)/(f.height||data.height),[sx,sy,w,h]=f.rect;
  return {f,index,scale,image:f.image==='idle'?people:sidePeople,group:'carry_side_'+variant,box:{x:sx,y:sy,w,h},dest:{x:(sx-f.pivot[0])*scale,y:(sy-f.pivot[1])*scale,w:w*scale,h:h*scale}};
 }
 function sideBody(context,sample){const {image,box:b,dest:d}=sample;context.drawImage(image,b.x,b.y,b.w,b.h,d.x,d.y,d.w,d.h);}
 function drawSide(context,x,y,variant,pose,options={}){
  const s=sideFrame(variant,pose);if(!s.image.complete||!s.image.naturalWidth)return false;
  context.save();context.translate(x,y);context.fillStyle='#0003';context.beginPath();context.ellipse(0,2,21,7,0,0,Math.PI*2);context.fill();
  if(pose.direction==='right')context.scale(-1,1);
  const draw=(target=context)=>sideBody(target,s),dressed=()=>options.boots?BlueBoots.drawBody(context,s.group,0,s.index,'left',s.box,s.dest,draw):draw();
  StyleAccessories.compose(context,variant==='female'?'female':'male',s.group,0,s.index,'left',s.box,s.dest,options.accessories,dressed);
  context.restore();return true;
 }
 const view=direction=>direction==='up'?'up':direction==='left'||direction==='right'?'left':'down';
 function frame(variant,direction){return CARRY_ATLAS.actors[variant]?.[view(direction)];}
 function torso(context,variant,direction){
  const data=frame(variant,direction);if(!data||!people.complete||!people.naturalWidth)return false;
  const [x,y,w,h]=data.rect,height=variant==='female'?106:104,width=w*height/h;
  context.drawImage(people,x,y,w,h,-width/2,-height,width,height);return true;
 }
 const legs=new Map();
 function lowerBody(variant,direction,key,drawOriginal){
  const id=variant+':'+view(direction)+':'+key;if(legs.has(id))return legs.get(id);
  const cv=document.createElement('canvas');cv.width=320;cv.height=144;const c=cv.getContext('2d',{willReadFrequently:true});
  c.setTransform(4,0,0,4,160,136);drawOriginal(c);
  const pixels=c.getImageData(0,0,320,144),d=pixels.data,remove=new Uint8Array(320*144);
  for(let y=0;y<76;y++)for(let x=0;x<320;x++){
   const at=(y*320+x)*4,r=d[at],g=d[at+1],b=d[at+2];
   const skin=r>70&&r>g*1.16&&r>b*1.25;
   const sleeve=variant==='helper'&&(x<112||x>208)&&b>60&&b>r*1.6&&b>g*1.2;
   if(d[at+3]>8&&(skin||sleeve))for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++)if(dx*dx+dy*dy<=25&&x+dx>=0&&x+dx<320&&y+dy>=0&&y+dy<76)remove[(y+dy)*320+x+dx]=1;
  }
  const original=new Uint8ClampedArray(d);
  for(let y=0;y<76;y++)for(let x=0;x<320;x++){
   const i=y*320+x;if(!remove[i])continue;
   if(x>=112&&x<=208&&y<56&&original[i*4+3]>8){
    let donor=-1;for(let step=1;step<64&&donor<0;step++)for(const nx of [x+step,x-step]){const n=y*320+nx;if(nx>=112&&nx<=208&&!remove[n]&&original[n*4+3]>200){donor=n;break;}}
    if(donor>=0){for(let channel=0;channel<3;channel++)d[i*4+channel]=original[donor*4+channel];continue;}
   }
   d[i*4+3]=0;
  }
  // Keep the connected pants/feet, discarding isolated old hand outlines.
  const keep=new Uint8Array(320*144),queue=new Int32Array(320*144);let read=0,write=0;
  for(let y=76;y<144;y++)for(let x=0;x<320;x++){const i=y*320+x;if(d[i*4+3]>8){keep[i]=1;queue[write++]=i;}}
  while(read<write){const i=queue[read++],x=i%320;for(const n of [x>0?i-1:-1,x<319?i+1:-1,i-320,i+320])if(n>=0&&n<keep.length&&!keep[n]&&d[n*4+3]>8){keep[n]=1;queue[write++]=n;}}
  for(let i=0;i<keep.length;i++)if(!keep[i])d[i*4+3]=0;
  c.putImageData(pixels,0,0);legs.set(id,cv);return cv;
 }

 function body(context,variant,direction,drawOriginal,key=0){
  // Profiles use whole carrying frames. Never splice a profile at the waist,
  // including while its new sheet is still loading.
  if(direction==='left'||direction==='right'){drawOriginal(context);return;}
  if(!people.complete||!people.naturalWidth){drawOriginal(context);return;}
  const top=-62,bottom=-34;
  context.save();context.beginPath();context.rect(-200,-200,400,top+200);context.clip();drawOriginal(context);context.restore();
  context.save();context.beginPath();context.rect(-200,bottom,400,200-bottom);context.clip();context.drawImage(lowerBody(variant,direction,key,drawOriginal),-40,-34,80,36);context.restore();
  context.save();context.beginPath();context.rect(-200,top,400,bottom-top);context.clip();torso(context,variant,direction);context.restore();
 }
 function anchor(a){
  const direction=a.pose?.direction||'down',side=direction==='left'||direction==='right';
  if(side){const s=sideFrame(a===S.helper2?'helper':a.sex,a.pose),sign=direction==='right'?-1:1;
   return {x:a.x+(s.f.palm.x-s.f.pivot[0])*s.scale*sign,y:a.y+(s.f.palm.y-s.f.pivot[1])*s.scale,side,direction};}
  const female=a.sex==='female',helper=a===S.helper2;
  const support=female?(side?47:direction==='up'?47:44):side?(helper?43:41):direction==='up'?41:39;
  return {x:a.x+(side?(direction==='left'?-20:20):0),y:a.y-support,side,direction};
 }
 function layout(a,items){
  const base=anchor(a),step=Math.min(11,69/Math.max(1,items.length-1));
  return items.map((item,index)=>({...item,x:base.x,y:base.y-index*step,width:base.side?36:40,rollHeight:19,index}));
 }
 function fabric(context,type,x,y,width=40,height=19,flip=false){
  const r=CARRY_ATLAS.rolls[type];if(!r||!rolls.complete||!rolls.naturalWidth)return;
  context.save();context.translate(x,y);if(flip)context.scale(-1,1);context.drawImage(rolls,...r,-width/2,-height,width,height);context.restore();
 }
 function load(context,a,items){
  for(const item of layout(a,items)){
   if(item.kind==="box"){const sprite=images[item.type];if(sprite?.naturalWidth)context.drawImage(sprite,item.x-18,item.y-31,36,32);continue;}
   const group=ProductCatalog.get(item.type)?.group;
   if(group){const sprite=images[item.kind==="roll"?group.kit:"item_"+item.type];if(sprite?.naturalWidth)context.drawImage(sprite,item.x-17,item.y-29,34,30);continue;}
   if(item.kind==='roll')fabric(context,item.type,item.x,item.y,item.width,item.rollHeight,a.pose?.direction==='left');
   else if(item.kind==='clothes'&&clothes.complete&&clothes.naturalWidth){const rect=CARRY_ATLAS.clothes[item.type];if(rect)context.drawImage(clothes,...rect,item.x-item.width/2,item.y-20,item.width,20);}
  }
 }

 function hands(context,a,variant){
  if(!people.complete||!people.naturalWidth)return;
  const direction=a.pose?.direction||'down',side=direction==='left'||direction==='right';
  if(direction==='up')return;
  if(side){
   const s=sideFrame(variant,a.pose);if(!s.image.complete||!s.image.naturalWidth)return;
   const px=(s.f.palm.x-s.f.pivot[0])*s.scale,py=(s.f.palm.y-s.f.pivot[1])*s.scale;
   context.save();context.translate(a.x,a.y);if(direction==='right')context.scale(-1,1);
   context.beginPath();context.rect(px-8,py-1,16,8);context.clip();sideBody(context,s);context.restore();return;
  }
  context.save();context.translate(a.x,a.y);if(direction==='right')context.scale(-1,1);
  // Only the fingertips at the support surface go over the bottom object.
  context.beginPath();
  const handY=variant==='female'?(side?-51:-48):side?(variant==='helper'?-46:-44):-42;
  if(side)context.rect(-33,handY,18,8);
  else{context.rect(-17,handY,14,8);context.rect(3,handY,14,8);}
  context.clip();torso(context,variant,direction);context.restore();
 }
 return {ready,body,load,hands,layout,fabric,drawSide,sideFrame,people,rolls,clothes,sidePeople};
})();
