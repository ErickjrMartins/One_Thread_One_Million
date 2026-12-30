'use strict';
// The rear collar sits behind the leg; the front rim sits in front of it.
// All fitting is in the character's own coordinates, independent of camera zoom.
const BlueBoots=(()=>{
 const image=new Image(),columns={down:0,up:1,left:2,right:3},foreground=new Map(),fits=new Map(),profileBodies=new Map();
 const ready=new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=AssetURL('assets/v013/boot-views.webp');});
 const scratch=document.createElement('canvas');scratch.width=512;scratch.height=480;
 const reader=scratch.getContext('2d',{willReadFrequently:true});
 const shapes={down:{cx:.50,cy:.10,inner:.64},up:{cx:.50,cy:.10,inner:.65},left:{cx:.66,cy:.10,inner:.46},right:{cx:.34,cy:.10,inner:.46}};
 function opening(context,view){
  context.beginPath();
  if(view==='left'||view==='right'){
   if(view==='right'){context.translate(1,0);context.scale(-1,1);}
   context.moveTo(.43,0);context.lineTo(.92,0);context.lineTo(.92,.075);context.bezierCurveTo(.85,.155,.65,.19,.47,.16);context.bezierCurveTo(.41,.135,.40,.07,.43,0);
  }else{
   context.moveTo(.15,0);context.lineTo(.85,0);context.lineTo(.85,.075);context.bezierCurveTo(.82,.15,.65,.185,.50,.185);context.bezierCurveTo(.33,.185,.18,.15,.15,.075);context.closePath();
  }
 }
 function front(view){
  if(foreground.has(view))return foreground.get(view);
  const r=GEAR_DATA.art['boot-views.webp'].rects[columns[view]],cv=document.createElement('canvas');cv.width=r[2];cv.height=r[3];
  const c=cv.getContext('2d');c.drawImage(image,...r,0,0,cv.width,cv.height);c.save();c.scale(cv.width,cv.height);c.globalCompositeOperation='destination-out';opening(c,view);
  c.fill();c.restore();foreground.set(view,cv);return cv;
 }
 function segments(pixels,y,left,right){
  const yy=Math.round(440+y*4),from=Math.max(0,Math.floor(256+left*4)),to=Math.min(511,Math.ceil(256+right*4));
  if(yy<1||yy>=479)return [];const runs=[];let start=-1;
  for(let x=from;x<=to+1;x++){
   let solid=0;
   if(x<=to)for(let dy=-1;dy<=1;dy++){const i=((yy+dy)*512+x)*4,r=pixels[i],g=pixels[i+1],b=pixels[i+2];if(pixels[i+3]>160&&!(r>85&&r>g*1.20&&r>b*1.4))solid++;}
   if(solid>=2&&start<0)start=x;
   if(solid<2&&start>=0){if(x-start>=5)runs.push({left:(start-256)/4,right:(x-256)/4,x:((start+x)/2-256)/4,width:(x-start)/4});start=-1;}
  }
  return runs;
 }
 // Collar anchors follow the ankle and the tilt of the raised foot.
 // Coordinates are local to the normalized character, so they also follow
 // right-facing mirrors and camera scaling without sliding over the leg.
 const profiles={
  side:[[[ -3,-17,0],[9,-16,0]],[[-10,-18,24],[14,-18,-25]],[[-3,-17,0],[16,-20,-55]],[[-3,-17,0],[7,-17,0]],[[-11,-18,24],[15,-18,-25]],[[-4,-17,0],[15,-20,-58]]],
  carry_side_male:[[[-10,-19,22],[10,-21,-28]],[[-5,-18,0],[1,-21,-35]],[[-10,-19,22],[10,-21,-28]],[[-3,-18,0],[0,-21,-35]],[[-2.5,-18,0],[6,-18,0]]],
 };
 // Local ankle pivots in the 106-unit female rig. The sheet includes overlapping
 // heels and stray pixels on the row boundary. Never detect ankles from shoe colour.
 const ankles={
  down:[
   [[-4.5,-17],[3.3,-18]], [[-4.5,-17],[2.8,-17.5]], [[-4,-16],[3,-19]],
   [[-3.8,-17],[4,-20]], [[-3.6,-18],[3.6,-17]], [[-4,-19],[3.2,-16]],
   [[-4.8,-21],[3.1,-17]]
  ],
  up:[
   [[-4,-21],[4,-18]], [[-4,-20],[4,-17]], [[-3,-18.5],[4.5,-17]],
   [[-3.5,-18],[4,-21]], [[-3.6,-18],[4.2,-22]], [[-4,-17],[3.2,-18.5]],
   [[-4.5,-21],[3.5,-18]]
  ],
  left:[
   [[-10,-17],[2,-16]], [[-15,-18,21],[5,-16]], [[-13,-17],[8,-17,-21]],
   [[-7,-16],[3,-19,-48]], [[-8,-18,-18],[1,-16]], [[-14,-18,22],[8,-17,-22]],
   [[-10,-16],[7,-19,-48]], [[-2,-16],[0,-20,-38]]
  ],
  cargo:[
   [[-10,-17,20],[11,-18,-25]], [[-4,-16],[4,-19,-40]],
   [[-10,-17,20],[13,-18,-23]], [[-3,-16],[4,-19,-40]], [[-5,-17],[6,-16]]
  ]
 };
 function femalePlan(group,index,view){
  const points=ankles[group==='carry_side_female'?'cargo':view][index];
  const shape=shapes[view],r=GEAR_DATA.art['boot-views.webp'].rects[columns[view]];
  const width=view==='left'?16.6:11.5,height=width*r[3]/r[2];
  const ox=width*shape.cx,oy=height*shape.cy;
  return points.map(([x,y,angle=0],order)=>({
   x:x-ox,y:y-oy,width,height,order,rotation:angle*Math.PI/180,pivot:{x,y,ox,oy},
   cuff:{x,y,width:width*shape.inner},mirror:view==='up'&&order===0,
   foot:{bottom:y+height-oy,left:x-ox,width,height}
  })).sort((a,b)=>a.pivot.y-b.pivot.y);
 }
 function drawFemale(context,items,view,draw){
  // Clip each trouser leg to its own collar, including when one foot is lifted.
  const [a,b]=items.map(i=>i.pivot).sort((l,r)=>l.x-r.x),split=(a.x+b.x)/2;
  context.save();context.beginPath();
  context.rect(-80,-130,80+split,131+a.y);context.rect(split,-130,80-split,131+b.y);
  context.clip();draw(context);context.restore();
  for(const item of items){
   boot(context,item,view);
   const p=item.pivot;
   context.save();context.translate(p.x,p.y);context.rotate(item.rotation);
   context.beginPath();context.roundRect(-3.1,-2.3,6.2,4.5,1.5);
   context.fillStyle='#263647';context.fill();context.restore();
   boot(context,item,view,true);
  }
 }
 function plan(group,row,index,view,box,dest,draw){
  const key=[draw.bootFitKey||'normal',group,row,index,view,box.x,box.y,box.w,box.h,dest.x,dest.y,dest.w,dest.h].join(':');if(fits.has(key))return fits.get(key);
  if(group==='female'||group==='carry_side_female'){const items=femalePlan(group,index,view);fits.set(key,items);return items;}
  const raw=GEAR_DATA.feet[group]?.[index];if(!raw)return [];
  const sx=dest.w/box.w,sy=dest.h/box.h,side=view==='left'||view==='right',shape=shapes[view],r=GEAR_DATA.art['boot-views.webp'].rects[columns[view]],aspect=r[3]/r[2];let pixels=null;
  try{reader.setTransform(1,0,0,1,0,0);reader.clearRect(0,0,512,480);reader.setTransform(4,0,0,4,256,440);draw(reader);pixels=reader.getImageData(0,0,512,480).data;}catch{}
  const items=raw.map((f,order)=>{
   const foot={left:dest.x+(f.left-box.x)*sx,width:f.width*sx,bottom:dest.y+(f.bottom-box.y)*sy,height:(f.height||f.width)*sy};
   const expected=foot.left+foot.width*(side?(view==='left'?.73:.27):.5),min=side?15:10.3,max=side?21:14.7;
   // Choose a collar height that intersects the real ankle in this exact
   // frame. A fixed-point iteration can jump between two crossing legs.
   let fit=null;
   for(let width=min;width<=max+.01;width+=.25){
    const y=foot.bottom-width*aspect*(1-shape.cy),choices=pixels?segments(pixels,y,side?-42:foot.left,side?42:foot.left+foot.width):[];
    for(const calf of choices){
     const score=Math.abs(width-calf.width/shape.inner*1.04)+Math.abs(calf.x-expected)*2.5;
     if(!fit||score<fit.score)fit={width,calf,score};
    }
   }
   const width=fit?.width||Math.max(min,Math.min(max,foot.width+1)),calf=fit?.calf||{x:expected,width:width*shape.inner};
   const height=width*aspect,cuffY=foot.bottom-height*(1-shape.cy);
   return {x:calf.x-width*shape.cx,y:foot.bottom-height,width,height,cuff:{x:calf.x,y:cuffY,width:calf.width},foot,order,mirror:view==='up'&&order===0};
  });
  if(side){
   const anchors=profiles[group]?.[index];
   if(anchors){items.length=0;for(let n=0;n<anchors.length;n++){
    const [cx,cy,degrees]=anchors[n],width=17,height=width*aspect,rotation=degrees*Math.PI/180;
    // The opening centre is the pivot; the boot swings with the ankle.
    const ox=width*shape.cx,oy=height*shape.cy;
    items.push({x:cx-ox,y:cy-oy,width,height,rotation,pivot:{x:cx,y:cy,ox,oy},cuff:{x:cx,y:cy,width:width*shape.inner},foot:{left:cx-12,width:25,bottom:cy+21,height:28},order:n});
   }}
  }
  items.sort((a,b)=>a.foot.bottom-b.foot.bottom||a.foot.left-b.foot.left);fits.set(key,items);return items;
 }
 function boot(context,item,view,frontOnly=false){
  const r=GEAR_DATA.art['boot-views.webp'].rects[columns[view]],im=frontOnly?front(view):image;
  context.save();context.translate(item.x,item.y);if(item.pivot){context.translate(item.pivot.ox,item.pivot.oy);context.rotate(item.rotation);context.translate(-item.pivot.ox,-item.pivot.oy);}if(item.mirror){context.translate(item.width,0);context.scale(-1,1);}
  if(frontOnly)context.drawImage(im,0,0,im.width,im.height,0,0,item.width,item.height);
  else context.drawImage(im,...r,0,0,item.width,item.height);context.restore();
 }
 function drawBody(context,group,row,index,view,box,dest,draw){
  if(!image.complete||!image.naturalWidth){draw(context);return;}
  const items=plan(group,row,index,view,box,dest,draw);if(!items.length){draw(context);return;}
  if(group==='female'||group==='carry_side_female')return drawFemale(context,items,view,draw);
  for(const item of items)boot(context,item,view);
  context.save();context.beginPath();context.rect(-250,-250,500,500);
  const holes=items.map(item=>{const f=item.foot,cut=Math.max(f.height,Math.min(item.height*.85,18));return {left:Math.min(f.left,item.x)-2,right:Math.max(f.left+f.width,item.x+item.width)+2,top:f.bottom-cut,bottom:f.bottom+2};});
  // Profile shoes are masked below the ankle in its own tilted coordinates.
  // This removes the old heel without shaving a horizontal strip out of pants.
  if(items.some(i=>i.pivot)){
   context.restore();
   const key=[group,row,index,view].join(':');let body=profileBodies.get(key);
   if(!body){
    reader.setTransform(1,0,0,1,0,0);reader.clearRect(0,0,512,480);reader.setTransform(4,0,0,4,256,440);draw(reader);
    reader.save();reader.globalCompositeOperation='destination-out';
    for(const item of items){const q=item.pivot;reader.save();reader.translate(q.x,q.y);reader.rotate(item.rotation);reader.fillRect(-14,0,28,40);reader.restore();}
    reader.restore();
    // Drop detached fragments of the previous shoe (including sheet-edge
    // fragments), retaining the connected body and trouser silhouette.
    const pixels=reader.getImageData(0,0,512,480),d=pixels.data,seen=new Uint8Array(512*480),queue=new Int32Array(512*480);let biggest=[];
    for(let seed=0;seed<seen.length;seed++)if(!seen[seed]&&d[seed*4+3]>8){
     let read=0,write=1;queue[0]=seed;seen[seed]=1;
     while(read<write){const at=queue[read++],x=at%512;for(const n of [x>0?at-1:-1,x<511?at+1:-1,at-512,at+512])if(n>=0&&n<seen.length&&!seen[n]&&d[n*4+3]>8){seen[n]=1;queue[write++]=n;}}
     if(write>biggest.length)biggest=queue.slice(0,write);
    }
    const keep=new Uint8Array(seen.length);for(const at of biggest)keep[at]=1;
    for(let at=0;at<keep.length;at++)if(!keep[at])d[at*4+3]=0;
    reader.putImageData(pixels,0,0);body=document.createElement('canvas');body.width=512;body.height=480;body.getContext('2d').drawImage(scratch,0,0);profileBodies.set(key,body);
   }
   context.drawImage(body,0,0,512,480,-64,-110,128,120);
  }else{
  // Disjoint strips form the union, so overlapping feet cannot cancel a mask.
  const xs=[...new Set(holes.flatMap(r=>[r.left,r.right]))].sort((a,b)=>a-b);
  for(let i=0;i<xs.length-1;i++){
   const left=xs[i],right=xs[i+1],ranges=holes.filter(r=>r.left<=left&&r.right>=right).sort((a,b)=>a.top-b.top);let start=null,end=null;
   for(const r of ranges){if(start===null){start=r.top;end=r.bottom;}else if(r.top<=end)end=Math.max(end,r.bottom);else{context.rect(left,start,right-left,end-start);start=r.top;end=r.bottom;}}
   if(start!==null)context.rect(left,start,right-left,end-start);
  }
  context.clip('evenodd');draw(context);context.restore();
  }
  // Restore the actual trouser leg inside each collar even when the old shoe
  // mask or the other moving foot overlaps this area.
  for(const item of items){
   const original=context.getTransform();context.save();context.translate(item.x,item.y);
   if(item.pivot){context.translate(item.pivot.ox,item.pivot.oy);context.rotate(item.rotation);context.translate(-item.pivot.ox,-item.pivot.oy);}
   if(item.mirror){context.translate(item.width,0);context.scale(-1,1);}
   context.scale(item.width,item.height);opening(context,view);context.clip();context.setTransform(original);draw(context);context.restore();boot(context,item,view,true);
  }
 }
 return {ready,image,drawBody,plan,front};
})();
