'use strict';
Object.assign(ASSET_MANIFEST,{
 background:{src:'assets/v013/background-open.webp',crop:GEAR_DATA.art['background-open.webp'].crop},
 speed_boot:{src:'assets/v013/boot-pair.webp',crop:GEAR_DATA.art['boot-pair.webp'].crop},
 ad_video:{src:'assets/v013/ad-video-3d.webp',crop:GEAR_DATA.art['ad-video-3d.webp'].crop}
});
const MotionSprites=(()=>{
 const groups={},pending=[];
 for(const [key,items]of Object.entries(MOTION_DATA)){
  groups[key]=items.map(item=>{const frame={name:item.name,box:item.box,canvas:null};const image=new Image();
   const promise=new Promise((resolve,reject)=>{image.onload=()=>{
    try{const canvas=document.createElement('canvas');canvas.width=item.box.w;canvas.height=item.box.h;const context=canvas.getContext('2d',{willReadFrequently:true});context.drawImage(image,item.box.x,item.box.y,item.box.w,item.box.h,0,0,canvas.width,canvas.height);const pixels=context.getImageData(0,0,canvas.width,canvas.height),d=pixels.data;
     for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],dominance=g-Math.max(r,b);if(g>25&&g>r*1.15&&g>b*1.2){d[i+3]=Math.round(d[i+3]*Math.max(0,Math.min(1,(35-dominance)/15)));d[i+1]=Math.min(g,Math.max(r,b)+8);}}
     context.putImageData(pixels,0,0);frame.canvas=canvas;
     const skin=(x,y)=>{const pos=((y-item.box.y)*canvas.width+x-item.box.x)*4;return `rgb(${d[pos]},${d[pos+1]},${d[pos+2]})`;};frame.skinLeft=skin(196,247);frame.skinRight=skin(338,247);resolve(frame);
    }catch(e){reject(e);}image.src='';};image.onerror=reject;image.src=item.src;});pending.push(promise);return frame;});
 }
 const ready=Promise.all(pending);
 function helperFrame(a){const pose=a.pose||{direction:'down',moving:false,distance:0},group=pose.direction==='up'?'helperBack':pose.direction==='left'||pose.direction==='right'?'helperSide':'helperFront',list=groups[group],index=pose.moving?Math.floor(pose.distance/26)%list.length:group==='helperFront'?2:0;return {frame:list[index],flip:pose.direction==='right',group,index};}
 function deliveryFrame(d){const group=d.mode==='leave'?'deliveryBack':'deliveryFront',list=groups[group],index=d.mode==='wait'?2:d.pose?.moving?Math.floor(d.pose.distance/24)%list.length:2;return {frame:list[index],group,index};}
 function draw(context,a,frame,{flip=false,breathing=false,blink=false,carrying=false}={}){
  if(!frame.canvas)return false;const height=104,scale=height/frame.box.h,width=frame.box.w*scale;
  context.save();context.translate(a.x,a.y);context.fillStyle='#0002';context.beginPath();context.ellipse(0,2,20,7,0,0,Math.PI*2);context.fill();if(flip)context.scale(-1,1);if(breathing)context.scale(1,1+Math.sin((a.idleTime||0)*2.2)*.011);
  const originalBody=(target=context)=>target.drawImage(frame.canvas,-width/2,-height,width,height);
  if(carrying)CarryVisuals.body(context,'helper',a.pose?.direction,originalBody,frame.name);else originalBody();
  if(blink){context.save();context.translate(-width/2,-height);context.scale(scale,scale);for(const [x,y,skin]of [[226,214,frame.skinLeft],[314,212,frame.skinRight]]){const cx=x-frame.box.x,cy=y-frame.box.y;context.fillStyle=skin;context.beginPath();context.ellipse(cx,cy,27,26,0,0,Math.PI*2);context.fill();context.strokeStyle='#4b3427';context.lineWidth=4;context.lineCap='round';context.beginPath();context.moveTo(cx-19,cy+1);context.quadraticCurveTo(cx,cy+8,cx+19,cy+1);context.stroke();}context.restore();}
  context.restore();return true;
 }
 function drawHelper(context,a){if(carryCount(a)>0&&['left','right'].includes(a.pose?.direction)&&CarryVisuals.drawSide(context,a.x,a.y,'helper',a.pose))return true;const s=helperFrame(a);return draw(context,a,s.frame,{flip:s.flip,carrying:carryCount(a)>0});}
 function drawDelivery(context,a){const s=deliveryFrame(a),phase=(a.idleTime||0)%4.8;return draw(context,a,s.frame,{breathing:a.mode==='wait',blink:a.mode==='wait'&&phase>=3.3&&phase<3.45});}
 let portraitURL=null;function portrait(){return groups.helperFront[2].canvas?(portraitURL??=groups.helperFront[2].canvas.toDataURL()):'assets/characters/F1.webp';}
 return {groups,ready,helperFrame,deliveryFrame,drawHelper,drawDelivery,portrait};
})();
function doorOpacity(a){return a.mode==='enter'||a.mode==='approach'||a.mode==='leave'?Math.max(0,Math.min(1,(a.y-285)/50)):1;}
