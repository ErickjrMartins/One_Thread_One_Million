'use strict';
// Full-cell source rectangles keep every frame isolated. Foot pivots remove sheet drift.
const CustomerSprites=(()=>{
 const atlas=window.CLIENTES_ATLAS;
 const images=atlas.clients.map(client=>{const image=new Image();image.src=AssetURL('assets/clients/'+client.image);return image;});
 const rows={down:0,left:1,right:2,up:3};
 function sample(customer){
  const index=customer.model??(((customer.id%atlas.clients.length)+atlas.clients.length)%atlas.clients.length);
  const client=atlas.clients[index],pose=customer.pose||{direction:'down',moving:false,distance:0};
  const row=rows[pose.direction]??0,frame=pose.moving?Math.floor((pose.distance||0)/CONFIG.customerFrameDistance)%atlas.columns:1;
  return {index,client,frame:client.frames[row*atlas.columns+frame],scale:CONFIG.customerHeight/client.referenceHeight};
 }
 function draw(context,customer){
  const state=sample(customer),image=images[state.index];if(!image.complete||!image.naturalWidth)return false;
  const frame=state.frame,r=frame.rect,scale=state.scale;
  context.save();context.translate(customer.x,customer.y);
  context.fillStyle='#0002';context.beginPath();context.ellipse(0,2,22,7,0,0,Math.PI*2);context.fill();
  context.drawImage(image,r.x,r.y,r.w,r.h,-frame.pivotPixels.x*scale,-frame.pivotPixels.y*scale,r.w*scale,r.h*scale);
  context.restore();return true;
 }
 return {draw,sample,images,atlas};
})();
