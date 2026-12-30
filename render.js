'use strict';

const images={};
const customerAtlas=new Image();
customerAtlas.src=AssetURL('assets/v04/customer-directions.webp');

function loadSceneImages(){
 for(const [key,asset] of Object.entries(ASSET_MANIFEST)){
  if(key==='background')continue;
  const image=new Image();
  if(Ads.disabled&&key==='ad_video')continue;
  if(androidGame||GamePlatform.name==='crazygames')image.decoding='async';
  image.src=AssetURL(asset.src);
  images[key]=image;
 }
}

function img(key,x,y,w,h){const im=images[key],a=ASSET_MANIFEST[key];if(!im?.complete||!im.naturalWidth)return;const [sx,sy,sw,sh]=a.crop;const scale=Math.min(w/sw,h/sh),dw=sw*scale,dh=sh*scale;ctx.drawImage(im,sx,sy,sw,sh,x+(w-dw)/2,y+h-dh,dw,dh);}
function text(s,x,y,size=16,color='#56345d',maxWidth=0){ctx.font=`900 ${size}px system-ui`;if(maxWidth){const width=ctx.measureText(s).width;if(width>maxWidth)ctx.font=`900 ${size*maxWidth/width}px system-ui`;}ctx.fillStyle=color;ctx.textAlign='center';ctx.strokeStyle='#fff9e4';ctx.lineWidth=4;ctx.strokeText(s,x,y);ctx.fillText(s,x,y);}
function bubble(type,x,y,caption){ctx.save();ctx.fillStyle='#fffbe8';ctx.strokeStyle='#b65bd1';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x-29,y-45,58,49,16);ctx.fill();ctx.stroke();img('item_'+type,x-20,y-40,40,35);if(caption)text(caption,x,y+21,12);ctx.restore();}
function marker(n){
 const paid=S.paid[n.id]||0,t=performance.now()/1000;ctx.save();groundCorners(n.x,n.y,n.kind==='helper'||n.kind==='cashier'?'#476a8d':'#79472c');
 ctx.translate(n.x,n.y+Math.sin(t*3)*3);ctx.fillStyle='#fff1ba';ctx.strokeStyle='#e9a238';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(-72,-117,144,72,25);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(-10,-45);ctx.lineTo(0,-33);ctx.lineTo(10,-45);ctx.fill();ctx.stroke();text(I18n.money(Math.ceil(n.price-paid)),0,-84,24,'#754329');text(I18n.nodeLabel(n),0,-63,10,'#754329',130);
 ctx.fillStyle='#d8ead4';ctx.beginPath();ctx.roundRect(-50,-55,100,6,3);ctx.fill();ctx.fillStyle='#69c348';ctx.beginPath();ctx.roundRect(-50,-55,Math.max(.1,100*Math.min(1,paid/n.price)),6,3);ctx.fill();ctx.restore();
}

function drawGoods(p,count,b=p.display){
 const area={x:b.x+16,y:b.y+48,w:b.w-32,h:b.h-62},rows=Math.max(1,Math.ceil(count/4)),cols=Math.min(4,Math.max(1,count)),iw=Math.min(53,area.w),ih=Math.min(64,area.h-(rows-1)*9),dx=cols>1?(area.w-iw)/(cols-1):0,dy=rows>1?(area.h-ih)/(rows-1):0;
 ctx.save();ctx.beginPath();ctx.rect(area.x,area.y,area.w,area.h);ctx.clip();
 for(let i=count-1;i>=0;i--)img(p.assets.item,area.x+(i%4)*dx,area.y+Math.floor(i/4)*dy,iw,ih);
 ctx.restore();const site=EquipmentCatalog.get(p.id+(b===EXTRA_DISPLAYS[p.id]?'_display_extra':'_display'));text(count+' / '+displayCapacity(site),b.x+b.w/2,b.y+b.h+17,11,'#754329');
}
function drawEquipment(p,kind){const {id,box:b,sprites}=equipmentFor(p,kind),l=S.lines[p.id];
 InstallationFX.draw(id,b,()=>{
 if(kind==='rack'){img(sprites.stockPrefix+Math.min(4,l.stock),b.x,b.y,b.w,b.h);if(l.stock>4)text('×'+l.stock,b.x+b.w/2,b.y+b.h+15,13);}
 if(kind==='machine'){img(sprites.body,b.x,b.y,b.w,b.h);if(l.ready<machineCapacity(p.id))FactoryScene.machineMotion(ctx,b,l,machineSeconds(p.id));for(let i=0;i<l.ready;i++)img(p.assets.item,b.x+78+(i%4)*12,b.y+76+Math.floor(i/4)*12,29,33);}
 if(kind==='display'){img(sprites.body,b.x,b.y,b.w,b.h);drawGoods(p,l.shop);}
 });
}
function drawActor(a){
 const items=cargoItems(a).slice(0,capacity(a)),carrying=items.length>0,variant=a===S.helper2?'helper':a.sex;
 if(carrying&&a.pose.direction==='up')CarryVisuals.load(ctx,a,items);
 if(a!==S.helper2||!MotionSprites.drawHelper(ctx,a))Character.draw(ctx,a.x,a.y,a.sex,carrying,a.pose,{boots:a===S.player&&S.bootsRemaining>0,accessories:S.skinState.equipped[a.sex]});
 if(carrying){if(a.pose.direction!=='up')CarryVisuals.load(ctx,a,items);CarryVisuals.hands(ctx,a,variant);}
}

function speechBox(x,y,w=58,h=51){
 ctx.save();ctx.fillStyle='#fffbe8';ctx.strokeStyle='#b65bd1';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x-w/2,y-h,w,h,15);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(x-10,y);ctx.lineTo(x-15,y+10);ctx.lineTo(x+2,y);ctx.fill();ctx.stroke();ctx.restore();
}
function drawRegisterIcon(x,y){
 const im=images.checkout,[sx,sy,sw,sh]=ASSET_MANIFEST.checkout.crop;
 if(im?.complete&&im.naturalWidth)ctx.drawImage(im,sx+sw*.43,sy,sw*.57,sh*.25,x-22,y-39,44,37);
}
function drawShoppingBag(x,y){img('shopping_bag',x-13,y-1,26,34);}

function drawCustomer(c){ctx.save();ctx.globalAlpha*=doorOpacity(c);drawCustomerContents(c);ctx.restore();}
function drawCustomerContents(c){
 const pose=c.pose||{direction:'down',moving:false,distance:0};let direction=pose.direction==='up'?2:pose.direction==='left'||pose.direction==='right'?1:0;
 if(c.retailVIP)drawCommercialVisitor(c);
 else if(!CustomerSprites.draw(ctx,c)){
  const f=CUSTOMER_FRAMES[(c.model??c.id%5)*3+direction],h=CONFIG.customerHeight,w=f.w/f.h*h;
  ctx.save();ctx.translate(c.x,c.y);if(pose.direction==='left')ctx.scale(-1,1);if(customerAtlas.complete&&customerAtlas.naturalWidth)ctx.drawImage(customerAtlas,f.x,f.y,f.w,f.h,-w/2,-h,w,h);ctx.restore();
 }
 if(c.mode==='leave'&&c.paid)drawShoppingBag(c.x+23,c.y-35);
 if(c.mode==='shop'){
  c.orders.filter(o=>o.taken>o.scanned).forEach((o,i)=>img('item_'+o.type,c.x+14,c.y-42-i*9,27,31));
 }
}
function drawCustomerStatus(c){
 if(c.mode==='enter')return;
 ctx.save();
 ctx.globalAlpha*=doorOpacity(c);
 if(c.mode==='leave'){
  speechBox(c.x+56,c.y-125,49,43);text(c.paid?'😊':'😕',c.x+56,c.y-135,27);ctx.restore();return;
 }
 if(c.mode==='queue'){
  speechBox(c.x+88,c.y-116);drawRegisterIcon(c.x+88,c.y-119);ctx.restore();return;
 }
 const orders=c.orders||[{type:c.type,want:c.want,taken:c.taken,scanned:c.scanned}];
 const bx=c.x,width=orders.length*43+14,by=c.y-126;speechBox(bx,by,width,54);
 orders.forEach((o,i)=>{const x=bx-width/2+8+i*43;img('item_'+o.type,x,by-48,31,31);text('×'+Math.max(0,o.want-o.taken),x+16,by-5,11,o.taken>=o.want?'#188d59':'#653e71');});
 ctx.restore();
}
function drawCashier(){
 if(!S.cashier?.variant)return;const a=S.cashier;
 ctx.save();ctx.translate(a.x,a.y);if(a.variant==='male')ctx.scale(-1,1);img('seller_'+a.variant,-31,-106,62,106);ctx.restore();
}
function counterBlocks(amount=S.counterCash){
 const units=Math.ceil(Math.max(0,amount)/CONFIG.cashUnit),blocks=[];
 for(let i=0;i<6;i++){const count=Math.floor(units/6)+(i<units%6?1:0);if(!count)continue;
  blocks.push({row:Math.floor(i/2),col:i%2,count,height:3+Math.min(40,Math.sqrt(count-1)*5)});
 }return blocks;
}
function drawCounterMoney(){
 // Six fixed slots: the table stays tidy while the blocks grow upwards.
 for(const block of counterBlocks()){
  const {row,col,height}=block,x=CHECKOUT.x+CHECKOUT.w*(.48-row*.10+col*.23),y=CHECKOUT.y+CHECKOUT.h*(.44+row*.14),w=24;
  ctx.save();ctx.translate(x,y);const bounce=CashFlow.blockScale(row*2+col);ctx.scale(1+(bounce-1)*.35,bounce);ctx.lineWidth=1.5;ctx.strokeStyle='#315a18';
  ctx.fillStyle='#3f8b21';ctx.beginPath();ctx.moveTo(-w/2-4,0);ctx.lineTo(w/2-4,3);ctx.lineTo(w/2-4,3-height);ctx.lineTo(-w/2-4,-height);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#32731c';ctx.beginPath();ctx.moveTo(w/2-4,3);ctx.lineTo(w/2+1,-10);ctx.lineTo(w/2+1,-10-height);ctx.lineTo(w/2-4,3-height);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle='#86b951';ctx.lineWidth=1;for(let h=3;h<height;h+=3){ctx.beginPath();ctx.moveTo(-w/2-3,-h);ctx.lineTo(w/2-4,3-h);ctx.stroke();}
  ctx.fillStyle='#7bc52c';ctx.strokeStyle='#365d14';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(-w/2,-13-height);ctx.lineTo(w/2+1,-10-height);ctx.lineTo(w/2-4,3-height);ctx.lineTo(-w/2-4,-height);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#cced75';ctx.beginPath();ctx.moveTo(-7,-9-height);ctx.lineTo(8,-7-height);ctx.lineTo(5,-1-height);ctx.lineTo(-9,-3-height);ctx.closePath();ctx.fill();
  ctx.fillStyle='#f4f8a9';ctx.beginPath();ctx.moveTo(-4,-7-height);ctx.lineTo(4,-6-height);ctx.lineTo(2,-3-height);ctx.lineTo(-5,-4-height);ctx.closePath();ctx.fill();ctx.restore();
 }
}

function drawDelivery(){
 const d=S.delivery;if(!d)return;ctx.save();ctx.globalAlpha*=doorOpacity(d);
 if(!MotionSprites.drawDelivery(ctx,d))img(d.mode==='leave'?'delivery_back':'delivery_front',d.x-34,d.y-112,68,112);
 if(d.mode==='wait'){
  const width=Math.max(140,d.orders.length*43+20),by=d.y-126;speechBox(d.x,by,width,68);text(tr('ONLINE · {seconds}s',{seconds:Math.ceil(d.waitRemaining??CONFIG.deliveryWait)}),d.x,by-50,12,(d.waitRemaining??40)<=10?'#d83737':'#956718');
  d.orders.forEach((o,i)=>{const x=d.x-d.orders.length*43/2+5+i*43;img('item_'+o.type,x,by-43,31,29);text('×'+Math.max(0,o.want-o.delivered),x+16,by-3,11);});
 }
 ctx.restore();
}

function groundCorners(x,y,color='#79472c',scale=1){
 for(const sx of [-1,1])for(const sy of [-1,1]){
  ctx.save();ctx.translate(x,y);ctx.scale(sx*scale,sy*scale);ctx.lineCap='round';ctx.lineJoin='round';
  for(const [width,stroke] of [[12,color],[7,'#fff2c9']]){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(41,33);ctx.lineTo(54,33);ctx.quadraticCurveTo(68,33,68,21);ctx.lineTo(68,12);ctx.stroke();}ctx.restore();
 }
}
function adPadScale(){return .70+.06*Math.sin(S.playTime*4.5);}
function drawAdStars(p){
 const t=S.playTime;ctx.save();const glow=ctx.createRadialGradient(p.x,p.y-70,4,p.x,p.y-70,50);glow.addColorStop(0,'#ffe65caa');glow.addColorStop(1,'#ffe65c00');ctx.fillStyle=glow;ctx.fillRect(p.x-55,p.y-125,110,110);
 for(let i=0;i<6;i++){const angle=t*.6+i*Math.PI/3,x=p.x+Math.cos(angle)*41,y=p.y-70+Math.sin(angle)*34,size=4+(Math.sin(t*4+i)*.5+.5)*4;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle='#fff58a';ctx.strokeStyle='#eab03b';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-size);ctx.lineTo(size*.27,-size*.27);ctx.lineTo(size,0);ctx.lineTo(size*.27,size*.27);ctx.lineTo(0,size);ctx.lineTo(-size*.27,size*.27);ctx.lineTo(-size,0);ctx.lineTo(-size*.27,-size*.27);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}ctx.restore();
}
function drawAdPad(){
 const p=S.adPad;if(!p)return;ctx.save();groundCorners(p.x,p.y,'#b36a30',adPadScale());
 if(p.kind==='cash'&&p.reward===CONFIG.adRareReward)drawAdStars(p);
 img('ad_video',p.x-28,p.y-98,56,56);
 if(p.kind==='speed')img('speed_boot',p.x-25,p.y-36,50,50);else text('+ '+I18n.money(p.reward??CONFIG.adReward),p.x,p.y+3,17,'#754329');
 ctx.strokeStyle='#55b6ed';ctx.lineWidth=5;ctx.beginPath();ctx.arc(p.x,p.y-68,34,-Math.PI/2,-Math.PI/2+Math.PI*2*p.progress/CONFIG.adHold);ctx.stroke();
 text(p.kind==='speed'?tr('TURBO · 90s'):tr('VÍDEO'),p.x,p.y+33,12,'#754329');text(tr('{n}s',{n:Math.max(0,Math.ceil(p.expiresAt-S.playTime))}),p.x+62,p.y-8,12,'#754329');ctx.restore();
}

function actorDepth(a){
 if(!S.built.checkout)return a.y;
 const q=CHECKOUT;if(a.y<q.y+20||a.y>q.y+q.h+50||a.x<q.x||a.x>q.x+q.w+120)return a.y;
 const poly=checkoutPolygon(),edges=[];
 for(let i=0;i<poly.length;i++){const u=poly[i],v=poly[(i+1)%poly.length];if((u.y<=a.y&&v.y>a.y)||(v.y<=a.y&&u.y>a.y))edges.push(u.x+(a.y-u.y)*(v.x-u.x)/(v.y-u.y));}
 const rightEdge=edges.length?Math.max(...edges):q.x+q.w;
 // The staff aisle is beside the angled counter, regardless of its bottom Y.
 return a.x>rightEdge?Math.max(a.y,q.y+q.h+1+(a.y-q.y)*.001):a.y;
}
function sceneEntries() {
 const entries = [];
 for (const equipment of EquipmentCatalog.values()) {
  if (!isInstalled(equipment)) continue;
  const {id, box, kind, type, sprites} = equipment;
  const product = ProductCatalog.get(type);
  let paint;
  if(kind==="packaging")paint=()=>InstallationFX.draw(id,box,()=>drawPackingSite(equipment));
  else if(equipment.group)paint=()=>InstallationFX.draw(id,box,()=>drawWorkshop(equipment));
  else if (kind === 'checkout') {
   paint = () => InstallationFX.draw(id,box,()=>{
    img(sprites.body,box.x,box.y,box.w,box.h);
    drawCounterMoney();
   });
  } else if (equipment.extra) {
   paint = () => InstallationFX.draw(id,box,()=>{
    img(sprites.body,box.x,box.y,box.w,box.h);
    drawGoods(product,S.extraDisplays[type].stock,box);
   });
  } else paint = () => drawEquipment(product,kind);
  entries.push(SceneDepth.equipment(id,box,paint,equipment.floor));
 }
 if (S.sex) entries.push(SceneDepth.actor(S.player,()=>drawActor(S.player)));
 for (const h of helpers()) entries.push(SceneDepth.actor(h,()=>drawActor(h)));
 for(const id of teamIDs)if(S[id])entries.push(SceneDepth.actor(S[id],()=>drawTeam(S[id])));
 if (S.cashier?.variant) entries.push(SceneDepth.actor(S.cashier,drawCashier));
 if (S.delivery) entries.push(SceneDepth.actor(S.delivery,drawDelivery,doorOpacity(S.delivery)));
 for(const b of [S.commerce.buyer,S.commerce.courier])if(b)entries.push(SceneDepth.actor(b,()=>drawCommercialVisitor(b)));
 for (const c of S.customers) entries.push(SceneDepth.actor(c,()=>drawCustomer(c),doorOpacity(c)));
 return entries;
}

function draw(){
 ctx.clearRect(0,0,CW,CH);
 ctx.save();
 zoom=ViewZoom.effective();
 const center=Camera.bound(Camera.center??Camera.follow());
 const hx=CW/zoom/2,hy=CH/zoom/2;
 const view={left:center.x-hx,top:center.y-hy,right:center.x+hx,bottom:center.y+hy};
 ctx.translate(CW/2,CH/2);
 ctx.scale(zoom,zoom);
 ctx.translate(-center.x,-center.y);
 FactoryScene.draw(ctx,view);

 const node=nextNode();if(node&&S.revealed[node.id])marker(node);
 if(!S.helper&&S.revealed.helper)marker(helperNode());
 if(!S.helper2&&helper2Available()&&S.revealed.helper2)marker(helper2Node());
 if(S.extraOffer){marker(S.extraOffer);text(tr('OFERTA · {seconds}s',{seconds:Math.ceil(S.extraOffer.expiresAt-S.playTime)}),S.extraOffer.x,S.extraOffer.y+56,14,'#c54f32');}
 if(!S.cashier&&S.revealed.cashier)marker(cashierNode());
 drawExpansionMarker(view);
 if(packInstalled("packing")&&view.right>packingOutput.x-45&&view.left<packingOutput.x+45){
  const {x,y}=packingOutput;groundCorners(x,y,"#11674d",.56);
  if(S.packing.output.length)img("sealed_box",x-22,y-37,44,42);
  else text("↓",x,y+6,22);
 }
 if(!Ads.disabled)drawAdPad();
 for(const n of workshopNodes){
  const site=EquipmentCatalog.get(n.id),p=site.pickup;
  if(!p||!isInstalled(site)||p.x<view.left-50||p.x>view.right+50)continue;
  groundCorners(p.x,p.y,"#136048",.52);
  const product=site.group.products.find(([id])=>S.lines[id].ready);
  if(product)img("item_"+product[0],p.x-20,p.y-32,40,40);
  else text("↓",p.x,p.y+7,22,"#136048");
 }
 const entries=sceneEntries();
 FactoryScene.gates(view,entries);
 SceneDepth.paint(ctx,entries,view);


 for(const p of PRODUCTS)if(isBuilt(p.id,'machine')&&(!InstallationFX.active.has(p.machineId)||InstallationFX.active.get(p.machineId).time>=.84)){const b=p.machine,l=S.lines[p.id];bubble(p.id,b.x+b.w/2,b.y-9,tr('{ready}/{capacity} • tecido {raw}',{ready:l.ready,capacity:machineCapacity(p.id),raw:l.rawUnits}));}
 for(const a of [ ...helpers(),S.cashier,...teamIDs.map(id=>S[id])])if(a?.active===false){
  ctx.save();ctx.translate(a.x,a.y-125);
  ctx.fillStyle='#c84038';ctx.strokeStyle='#ffec93';ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fill();ctx.stroke();
  text('!',0,7,19,'#8f243b');ctx.restore();
 }
 for(const c of S.customers) drawCustomerStatus(c);
 const head=S.customers.filter(c=>c.mode==='queue').sort((a,b)=>a.ticket-b.ticket)[0];if(head?.scan){ctx.fillStyle='#fff7da';ctx.fillRect(CHECKOUT.x+20,CHECKOUT.y-12,84,8);ctx.fillStyle='#4de293';ctx.fillRect(CHECKOUT.x+20,CHECKOUT.y-12,84*head.scan/CONFIG.scanSeconds,8);}
 CashFlow.draw();drawEffects();ctx.restore();
 drawExpansionCelebration();
}

const effects=[];
const MAX_EFFECTS=96;

function burst(x,y,color){for(let i=0;i<14&&effects.length<MAX_EFFECTS;i++){const a=i*7/14;effects.push({kind:'spark',x,y,vx:Math.cos(a)*80,vy:Math.sin(a)*60-40,color,life:0,duration:.65});}}
function fly(kind,x,y,tx,ty,type){
 if(effects.length<MAX_EFFECTS)effects.push({kind,x,y,tx,ty,type,life:0,duration:kind==='cash'?.55:.4});
}
function floatLabel(label,x,y,color){if(effects.length<MAX_EFFECTS)effects.push({kind:'label',label,x,y,color,life:0,duration:1.2});}
function updateEffects(dt){InstallationFX.update(dt);for(const e of effects)e.life+=dt;for(let i=effects.length-1;i>=0;i--)if(effects[i].life>=effects[i].duration)effects.splice(i,1);}
function drawEffects(){for(const e of effects){const t=e.life/e.duration;ctx.save();ctx.globalAlpha=1-t;if(e.kind==='coin'){
  ctx.translate(e.x+e.vx*t,e.y-110*Math.sin(t*Math.PI)-45*t);
  ctx.fillStyle='#ffbd21';ctx.strokeStyle='#ad580c';ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(0,0,3+6*Math.abs(Math.cos(9*t)),10,0,0,2*Math.PI);ctx.fill();ctx.stroke();
  text('$',0,4,11,'#a65312');
 }else if(e.kind==='cash'){const u=1-(1-t)**3;CashFlow.drawBundle(e.x+(e.tx-e.x)*u,e.y+(e.ty-e.y)*u-Math.sin(t*Math.PI)*30,CONFIG.cashUnit,Math.sin(t*Math.PI)*.12,.85);}else if(e.kind==='spark'){ctx.fillStyle=e.color;ctx.fillRect(e.x+e.vx*e.life,e.y+e.vy*e.life+60*e.life**2,5,5);}else if(e.kind==='item'){const u=1-(1-t)**3;img('item_'+e.type,e.x+(e.tx-e.x)*u-15,e.y+(e.ty-e.y)*u-20-Math.sin(t*Math.PI)*20,30,32);}else text(e.label,e.x,e.y-t*45,19,e.color);ctx.restore();}}

function compactMarker(node,point,label,locked,view){
 const {x,y}=point;
 if(x>view.right+90||x<view.left-90||y<view.top-40||y>view.bottom+210)return;
 const paid=S.paid[node.id]||0,near=distance(S.player,point)<150;
 const color=locked?'#84372d':'#136048';
 groundCorners(x,y,color,.85);
 ctx.save();
 const ceiling=view.top+(CW<640?142:88)/zoom;
 const top=Math.max(y-(near?191:126),ceiling);
 if(top>y-90){
  // Keep the label beside the pad when the HUD leaves too little vertical space.
  const side=x+194<view.right?1:-1;
  ctx.translate(x+side*110,y-64);
 }else ctx.translate(x,top+Math.sin(S.playTime*3)*2);
 ctx.fillStyle='#fff6d8';ctx.strokeStyle=color;ctx.lineWidth=2;
 ctx.beginPath();ctx.roundRect(-81,0,162,65,15);ctx.fill();ctx.stroke();
 text(label,0,20,15,color,148);
 const remaining=I18n.money(Math.ceil(node.price-paid));
 const line=locked?"🔒 "+locked:remaining;
 text(line,0,43,17,color,144);
 ctx.fillStyle='#ebcfb0';ctx.fillRect(-65,51,130,6);
 ctx.fillStyle='#3bbb6a';ctx.fillRect(-65,51,130*paid/node.price,6);
 ctx.restore();
}
function drawExpansionMarker(view){
 for(const id of teamIDs)if(!S[id]&&Team.eligible(id)){const r=EmployeeRoles[id];compactMarker(r,r,"👤 "+tr(r.name),S.areas.original.pending?tr("Aluguel"):false,view);}
 const rentLock=S.areas.original.pending?tr("Aluguel"):false;
 const pack=nextPackingNode();
 if(pack)compactMarker(pack,pack,tr(pack.label),rentLock,view);
 const a=WorldAreas.expansions.find(a=>!S.areas[a.id].unlocked);
 if(a){
  const ready=expansionAvailable(a);
  compactMarker(a,a.marker,tr(a.buyers?'Distribuição':'Produção avançada'),ready?rentLock:originalProgress()+'/16',view);
 }
 const n=nextWorkshopNode();
 if(n)compactMarker(n,n,tr(n.label),rentLock,view);
}

function drawWorkshop(site){
 const {box:b,group:g,floor:f}=site,line=S.lines[g.id];
 const working=site.kind==='machine'&&line.job;
 const lift=working?Math.sin(S.playTime*16)*2:0;
 img(site.sprites.body,b.x,b.y+lift,b.w,b.h);
 if(site.kind==='machine'){
  const id=line.job||line.selection||g.id;
  const raw=line.inputs[Object.keys(g.inputs)[0]]||0;
  bubble(id,f.x,b.y-4,raw+' → '+workshopTotal(g,'ready')+'/'+machineCapacity(g.id));
  if(working){
   ctx.fillStyle='#682942';ctx.fillRect(f.x-48,b.y+21,96,7);
   ctx.fillStyle='#74ffb6';ctx.fillRect(f.x-48,b.y+21,96*Math.min(1,line.sewTick/machineSeconds(g.id)),7);
  }
  return;
 }
 const items=[];
 if(site.kind==='rack')items.push(...Array(line.stock).fill(g.kit));
 else for(const [id,,,display] of g.products)if(display===site.id)items.push(...Array(S.lines[id].shop).fill('item_'+id));
 const cols=items.length>6?4:3;
 const rows=Math.ceil(items.length/cols);
 items.forEach((key,i)=>img(key,f.x-58+(i%cols)*116/cols,f.y-51-Math.floor(i/cols)*(rows>2?26:32),116/cols,rows>2?27:32));
 text(items.length+'/'+(site.kind==='rack'?CONFIG.workshop.stock:displayCapacity(site)),f.x,f.y+14,14);
}

function drawExpansionCelebration(){
 const active=Camera.active;
 if(!active || !WorldAreas.expansions.some(a=>a.id===active.id))return;
 const t=active.time;
 ctx.save();
 ctx.globalAlpha=Math.min(1,t*3,Math.max(0,(2.3-t)*3));
 for(let i=0;i<70;i++){
  ctx.fillStyle=['#ffd630','#ff5860','#4deebf','#4588ff'][i%4];
  ctx.fillRect((i*173+Math.sin(t*5+i)*30+CW)%CW,CH*(t*.68-(i%13)/17),8,12);
 }
 text(tr(active.label),CW/2,CH*.42,34,'#953538',CW*.86);
 ctx.restore();
}

function drawPackingSite(site){
 const p=S.packing,{box:b,floor:f,id}=site;
 const working=id==='packing'&&p.elapsed>0;
 img(site.sprites.body,b.x,b.y+(working?Math.sin(p.elapsed*20)*2:0),b.w,b.h);
 if(id==='reception'){
  text('📦 '+p.stored.length+'/'+packLimit('stored'),f.x,f.y-28,15);return;
 }
 if(id==='packing'){
  const ratio=Math.min(1,p.elapsed/packLimit('seconds'));
  if(p.input.empty_box){
   const size=36-6*Math.sin(ratio*Math.PI);
   img(ratio>.78?'sealed_box':'empty_box',f.x-size/2,f.y-54-size,size,size);
  }
  if(working){
   ctx.fillStyle='#744238';ctx.fillRect(f.x-55,b.y-5,110,8);
   ctx.fillStyle='#74ed94';ctx.fillRect(f.x-55,b.y-5,110*ratio,8);
  }
  text((p.input.empty_box||0)+' 📦  ·  '+packageCount(depositedGoods())+"/"+(ContractSystem.target()?.size??CONFIG.packaging.units)+
   '  →  '+p.output.length+'/'+packLimit('output'),f.x,f.y+16,15);
  return;
 }
 const raw=id==='empty-boxes',count=raw?p.empty:p.stored.length;
 const max=packLimit(raw?'empty':'stored'),cols=Math.ceil(max/3);
 const width=Math.min(36,100/cols);
 for(let i=0;i<count;i++){
  const x=f.x+(i%cols-cols/2)*width,y=f.y-16-Math.floor(i/cols)*(raw?40:32);
  img(raw?'empty_box':'sealed_box',x,y-29,width,29);
 }
 text(count+'/'+max,f.x,f.y+16,16);
}

// Each view has its own pose. Legs pivot independently from the hem, with a planted support foot.
function drawCommercialVisitor(b){
 const pose=b.pose,side=['left','right'].includes(pose.direction);
 const view=side?pose.direction:pose.direction==='up'?'back':'front';
 const sprite=images[b.profile+'_'+view];
 if(!sprite?.naturalWidth)return;
 const h=CONFIG.customerHeight,w=sprite.naturalWidth*h/sprite.naturalHeight;
 const phase=pose.distance*Math.PI/32,step=pose.moving?Math.sin(phase):0;
 const hem=b.profile==='vip_buyer'?.87:b.profile==='boutique_owner'?.76:.72;
 const leg=h*(1-hem),source=sprite.naturalHeight*hem;
 ctx.save();ctx.translate(b.x,b.y);
 if(!pose.moving)ctx.drawImage(sprite,-w/2,-h,w,h);
 else{
  for(const sign of [-1,1]){
   const swing=step*sign;
   ctx.save();
   ctx.translate(sign*w*.1,-leg);
   ctx.rotate(swing*(side?.38:.07));
   ctx.scale(1,1-Math.max(0,swing)*.17);
   ctx.drawImage(sprite,sign<0?0:sprite.naturalWidth/2,source,sprite.naturalWidth/2,sprite.naturalHeight-source,
    sign<0?-w*.4:-w*.1,0,w/2,leg);
   ctx.restore();
  }
  // Keep the hip joint anchored while the shoulders counter the stride.
  const lift=Math.abs(step)*1.8;
  ctx.save();ctx.translate(0,-leg);ctx.rotate(-step*(side ? .032 : .018));
  ctx.drawImage(sprite,0,0,sprite.naturalWidth,source+2,-w/2,-h*hem-lift,w,h*hem+2);
  ctx.restore();
 }
 if(b.profile==='vip_buyer')text('★',-w*.56,-h+8,22,'#eda405');
 if(b.phase==='wait'){
  if(b===S.commerce.courier)img('sealed_box',-13,-h-33,26,26);
  else text('!',0,-h-6,24,'#c6452f');
 }
 if(b.retailVIP&&b.mode!=='leave')text(Math.max(0,Math.ceil(b.bonusUntil-S.playTime))+'s',54,-87,12,'#976517');
 ctx.restore();
}
