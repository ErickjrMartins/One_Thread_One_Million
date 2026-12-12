'use strict';
const ACCESSORY_ITEMS=ACCESSORY_DATA.items;
ACCESSORY_ITEMS.forEach(item=>I18n.name(item));
const ACCESSORY_INDEX=new Map(ACCESSORY_ITEMS.map(item=>[item.id,item]));
function freshStyleState(){return {owned:['original'],equipped:{male:{head:null,beard:null,eyes:null},female:{head:null,beard:null,eyes:null}}};}
function normalizeStyleState(old){
 const state=freshStyleState();state.owned=[...new Set(['original',...(Array.isArray(old?.owned)?old.owned:[]).filter(id=>ACCESSORY_INDEX.has(id))])];
 for(const sex of ['male','female']){const before=old?.equipped?.[sex];if(typeof before==='string'){const item=ACCESSORY_INDEX.get(before);if(item){state.equipped[sex][item.slot]=item.id;if(!state.owned.includes(item.id))state.owned.push(item.id);}}else for(const slot of ['head','beard','eyes']){const item=ACCESSORY_INDEX.get(before?.[slot]);if(item?.slot===slot){state.equipped[sex][slot]=item.id;if(!state.owned.includes(item.id))state.owned.push(item.id);}}}
 return state;
}
const StyleAccessories=(()=>{
 const atlases=[],frames=new Map(),size=ACCESSORY_DATA.cellSize,padding=ACCESSORY_DATA.padding;
 const ready=Promise.all([1,2,3,4].map(page=>new Promise((resolve,reject)=>{
  const image=new Image();image.onload=()=>{const canvas=document.createElement('canvas');canvas.width=size*3;canvas.height=size*4;const context=canvas.getContext('2d');
   for(const item of ACCESSORY_ITEMS.filter(item=>item.sheet===page))for(const [column,view]of ['front','side','back'].entries()){
    const src=item.views[view],scale=Math.min((size-padding*2)/src.w,(size-padding*2)/src.h),w=src.w*scale,h=src.h*scale,x=column*size+(size-w)/2,y=item.row*size+(size-h)/2;
    context.drawImage(image,src.x,src.y,src.w,src.h,x,y,w,h);const wear=window.ACCESSORY_WEAR?.[item.id]?.[view]||{};frames.set(item.id+':'+view,{canvas,rect:{x,y,w,h},cell:{x:column*size,y:item.row*size,w:size,h:size},source:src,wear,foreground:makeForeground(image,src,wear)});
   }
   atlases[page-1]=canvas;resolve();};image.onerror=reject;image.src=AssetURL((window.ACCESSORY_ASSET_ROOT??'assets/v014/')+'accessories-'+page+'.webp');
 })));
 function getFrame(item,view){return frames.get(item.id+':'+view);}
 function makeForeground(image,src,wear){
  if(!wear.curve&&!wear.mouth&&!wear.onlyTop&&!wear.onlyLower&&!wear.patchSide&&!wear.beardSide&&!wear.cavity)return null;
  const canvas=document.createElement('canvas');canvas.width=src.w;canvas.height=src.h;const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;c.drawImage(image,src.x,src.y,src.w,src.h,0,0,w,h);
  if(wear.curve){const [left,middle,right]=wear.curve;c.globalCompositeOperation='destination-in';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,right*h);c.bezierCurveTo(w*.84,h*(right+middle)/2,w*.7,h*middle,w*.5,h*middle);c.bezierCurveTo(w*.3,h*middle,w*.16,h*(left+middle)/2,0,h*left);c.closePath();c.fill();}
  if(wear.onlyTop){c.globalCompositeOperation='destination-in';c.fillRect(0,0,w,h*wear.onlyTop);}
  if(wear.onlyLower){c.globalCompositeOperation='destination-in';c.fillRect(0,h*wear.onlyLower,w,h*(1-wear.onlyLower));}
  if(wear.patchSide){c.globalCompositeOperation='destination-in';c.beginPath();c.rect(0,0,w*.31,h);c.rect(0,h*.36,w,h*.64);c.fill();}
  // Keep the moustache and beard, excluding the detached fastening loop.
  if(wear.beardSide){c.globalCompositeOperation='destination-in';c.beginPath();c.moveTo(0,h*.12);c.lineTo(w*.31,h*.12);c.lineTo(w*.42,h*.025);c.bezierCurveTo(w*.50,0,w*.55,h*.08,w*.55,h*.14);c.bezierCurveTo(w*.55,h*.25,w*.60,h*.32,w*.64,h*.39);c.lineTo(w*.70,h*.54);c.lineTo(w*.67,h*.81);c.lineTo(w*.4,h);c.lineTo(0,h);c.closePath();c.fill();}
  c.globalCompositeOperation='destination-out';
  if(wear.cavity){const [x,y,rx,ry,angle=0]=wear.cavity;c.beginPath();c.ellipse(x*w,y*h,rx*w,ry*h,angle*Math.PI/180,0,Math.PI*2);c.fill();}
  if(wear.mouth){const [x,y,rx,ry]=wear.mouth;c.beginPath();c.ellipse(x*w,y*h,rx*w,ry*h,0,0,Math.PI*2);c.fill();}
  c.globalCompositeOperation='source-over';return canvas;
 }
 function plan(item,view,head,sex='male'){
  const frame=getFrame(item,view);if(!frame)return null;
  const wear={...frame.wear,...(sex==='female'?frame.wear.female:null)};if(wear.hide)return null;
  const anchor=wear.anchor||(view==='side'?item.sideAnchor:view==='back'?(item.backAnchor||item.anchor):item.anchor),ratio=frame.rect.h/frame.rect.w;
  let w=head.w*(wear.width||(view==='side'?(item.sideWidth||item.width):(view==='back'?(item.backWidth||item.width):item.width)));
  if(sex==='female'&&view!=='back'&&item.femaleWidth&&!wear.width)w*=item.femaleWidth;
  if(wear.helmet)w=Math.max(head.w*1.35,head.h*1.22/ratio);
  if(wear.height)w=head.h*wear.height/ratio;
  const mount=wear.mount??(view==='back'?(item.backMount??item.mount):sex==='female'?(item.femaleMount??item.mount):item.mount);
  const h=w*ratio*(wear.scaleY||1),mountY=head.y+head.h*mount,cx=head.x+head.w*(.5+(wear.offsetX||0));
  return {frame,x:cx-anchor[0]*w,y:mountY-anchor[1]*h,w,h,mountY,pivotX:cx,pivotY:mountY,anchor,angle:(wear.rotation||0)*Math.PI/180,wear,joinY:wear.join===undefined?null:head.y+head.h*wear.join};
 }
 function drawPlan(context,p,layer='front'){
  if(!p)return;const r=p.frame.rect;context.save();
  // A brim's lower rim passes behind the forehead. Clip in anatomical space,
  // so tilting the artwork cannot cut its outer tips or leave a ring on the face.
  if(layer==='front'&&p.joinY!==null){context.beginPath();context.rect(-250,-260,500,p.joinY+260);context.clip();}
  context.translate(p.pivotX,p.pivotY);context.rotate(p.angle);
  if((layer==='front'||p.wear.trimRear)&&p.frame.foreground)context.drawImage(p.frame.foreground,-p.anchor[0]*p.w,-p.anchor[1]*p.h,p.w,p.h);
  else context.drawImage(p.frame.canvas,r.x,r.y,r.w,r.h,-p.anchor[0]*p.w,-p.anchor[1]*p.h,p.w,p.h);
  context.restore();
 }
 function compose(context,sex,group,row,index,direction,box,dest,equipped,drawBody){
  if(!equipped||typeof equipped!=='object'){drawBody();return;}
  const headData=group==='female'?ACCESSORY_DATA.heads.female[row]?.[index]:ACCESSORY_DATA.heads[group]?.[index];
  if(!headData){drawBody();return;}
  const sx=dest.w/box.w,sy=dest.h/box.h,head={x:dest.x+(headData.x-box.x)*sx,y:dest.y+(headData.y-box.y)*sy,w:headData.w*sx,h:headData.h*sy},view=direction==='up'?'back':direction==='left'||direction==='right'?'side':'front';
  const hat=ACCESSORY_INDEX.get(equipped.head),hatPlan=hat?plan(hat,view,head,sex):null,facial=['beard','eyes'].map(slot=>ACCESSORY_INDEX.get(equipped[slot])).filter(Boolean).map(item=>plan(item,view,head,sex)).filter(Boolean);
  if(hatPlan)drawPlan(context,hatPlan,'rear');
  if(hatPlan?.wear.replaceHead){
   context.save();context.beginPath();context.rect(-250,-260,500,520);
   const left=head.x-head.w*.4,right=head.x+head.w*1.4,top=head.y-head.h*1.4,bottom=head.y+head.h*(hatPlan.wear.eraseTo??1);
   context.moveTo(left,top);context.lineTo(right,top);
   if(sex==='female'&&view!=='back'){
    // Remove loose hair beside the neck while retaining the body and neck centre.
    const extra=head.y+head.h*1.15;
    context.lineTo(right,extra);context.lineTo(head.x+head.w*.66,extra);context.lineTo(head.x+head.w*.66,bottom);
    if(view==='front'){context.lineTo(head.x+head.w*.27,bottom);context.lineTo(head.x+head.w*.27,extra);context.lineTo(left,extra);}else context.lineTo(left,bottom);
   }else{context.lineTo(right,bottom);context.lineTo(left,bottom);}
   context.closePath();context.clip('evenodd');drawBody();context.restore();
   drawPlan(context,hatPlan);return;
  }
  for(const face of facial)if(face.wear.rear!==false)drawPlan(context,face,'rear');
  drawBody();for(const face of facial)drawPlan(context,face);drawPlan(context,hatPlan);
 }
 function thumbnail(item,width=144,height=100){const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;canvas.className='accessoryThumb';canvas.setAttribute('aria-label',tr('{item} de frente',{item:item.name}));const context=canvas.getContext('2d'),frame=getFrame(item,'front');if(frame){const r=frame.rect,scale=Math.min((width-16)/r.w,(height-12)/r.h);context.drawImage(frame.canvas,r.x,r.y,r.w,r.h,(width-r.w*scale)/2,(height-r.h*scale)/2,r.w*scale,r.h*scale);}return canvas;}
 return {ready,atlases,frames,getFrame,plan,compose,thumbnail};
})();
