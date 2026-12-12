'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const moneyEl=document.getElementById('money'),hintEl=document.getElementById('hint'),overlay=document.getElementById('selectScreen');
const W=CONFIG.width,H=CONFIG.height,images={},effects=[];
const MAX_EFFECTS=96;
let S=fresh(),last=performance.now(),keys=new Set(),joy={x:0,y:0},audioOn=true,audioCtx,paused=false,toastTimer=0;
let CW=innerWidth,CH=innerHeight,DPR=1,zoom=1.5;
for(const [key,a]of Object.entries(ASSET_MANIFEST)){if(key==='background')continue;const im=new Image();im.src=AssetURL(a.src);images[key]=im;}
const customerAtlas=new Image();customerAtlas.src=AssetURL('assets/v04/customer-directions.webp');
const SAVE_KEY='fashionFactorySave01';
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch{}}
function cached(){try{return JSON.parse(localStorage.getItem(SAVE_KEY));}catch{return null;}}
function sound(freq=700,dur=.06){if(!audioOn||paused)return;try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=freq;g.gain.setValueAtTime(.045,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur);o.connect(g).connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+dur);}catch{}}
let toastRecord=null;
function toast(message,params={}){toastRecord={message,params};const el=document.getElementById('toast');el.textContent=tr(message,params);el.style.opacity=message?1:0;toastTimer=3;}
function resize(){DPR=Math.min(2,devicePixelRatio||1);CW=innerWidth;CH=innerHeight;canvas.width=Math.round(CW*DPR);canvas.height=Math.round(CH*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);zoom=ViewZoom.effective();}
window.addEventListener('resize',resize);resize();ViewZoom.bind(canvas);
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
 for(let i=count-1;i>=0;i--)img('item_'+p.id,area.x+(i%4)*dx,area.y+Math.floor(i/4)*dy,iw,ih);
 ctx.restore();const site={type:p.id,extra:b===EXTRA_DISPLAYS[p.id],box:b};text(count+' / '+displayCapacity(site),b.x+b.w/2,b.y+b.h+17,11,'#754329');
}
function drawEquipment(p,kind){const b=p[kind],l=S.lines[p.id];
 InstallationFX.draw(p.id+'_'+kind,b,()=>{
 if(kind==='rack'){img('roll_'+p.id+'_'+Math.min(4,l.stock),b.x,b.y,b.w,b.h);if(l.stock>4)text('×'+l.stock,b.x+b.w/2,b.y+b.h+15,13);}
 if(kind==='machine'){img('sewing',b.x,b.y,b.w,b.h);if(l.ready<machineCapacity(p.id))FactoryScene.machineMotion(ctx,b,l,machineSeconds(p.id));for(let i=0;i<l.ready;i++)img('item_'+p.id,b.x+78+(i%4)*12,b.y+76+Math.floor(i/4)*12,29,33);}
 if(kind==='display'){img('display_'+p.id,b.x,b.y,b.w,b.h);drawGoods(p,l.shop);}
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
 if(!CustomerSprites.draw(ctx,c)){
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
 const units=Math.ceil(Math.max(0,amount)/CONFIG.itemPrice),blocks=[];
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
 for (const p of PRODUCTS) {
  for (const kind of ['rack','machine','display']) {
   if (isBuilt(p.id,kind)) entries.push(SceneDepth.equipment(p.id+'_'+kind,p[kind],()=>drawEquipment(p,kind)));
  }
  const display = S.extraDisplays[p.id];
  if (display) {
   const box = EXTRA_DISPLAYS[p.id], id = p.id+'_display_extra';
   entries.push(SceneDepth.equipment(id,box,()=>InstallationFX.draw(id,box,()=>{
    img('display_'+p.id,box.x,box.y,box.w,box.h);
    drawGoods(p,display.stock,box);
   })));
  }
 }
 if (S.built.checkout) entries.push(SceneDepth.equipment('checkout',CHECKOUT,()=>InstallationFX.draw('checkout',CHECKOUT,()=>{
  img('checkout',CHECKOUT.x,CHECKOUT.y,CHECKOUT.w,CHECKOUT.h);
  drawCounterMoney();
 })));
 if (S.sex) entries.push(SceneDepth.actor(S.player,()=>drawActor(S.player)));
 for (const h of helpers()) entries.push(SceneDepth.actor(h,()=>drawActor(h)));
 if (S.cashier?.variant) entries.push(SceneDepth.actor(S.cashier,drawCashier));
 if (S.delivery) entries.push(SceneDepth.actor(S.delivery,drawDelivery,doorOpacity(S.delivery)));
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
 drawAdPad();
 SceneDepth.paint(ctx,sceneEntries(),view);

 for(const p of PRODUCTS)if(isBuilt(p.id,'machine')&&(!InstallationFX.active.has(p.id+'_machine')||InstallationFX.active.get(p.id+'_machine').time>=.84)){const b=p.machine,l=S.lines[p.id];bubble(p.id,b.x+b.w/2,b.y-9,tr('{ready}/{capacity} • tecido {raw}',{ready:l.ready,capacity:machineCapacity(p.id),raw:l.rawUnits}));}
 for(const c of S.customers) drawCustomerStatus(c);
 const head=S.customers.filter(c=>c.mode==='queue').sort((a,b)=>a.ticket-b.ticket)[0];if(head?.scan){ctx.fillStyle='#fff7da';ctx.fillRect(CHECKOUT.x+20,CHECKOUT.y-12,84,8);ctx.fillStyle='#4de293';ctx.fillRect(CHECKOUT.x+20,CHECKOUT.y-12,84*head.scan/CONFIG.scanSeconds,8);}
 CashFlow.draw();drawEffects();ctx.restore();
}
function update(dt){if(!S.sex||paused)return;S.playTime+=dt;S.bootsRemaining=Math.max(0,S.bootsRemaining-dt);const a=S.player,dx=joy.x+(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),dy=joy.y+(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0),length=Math.hypot(dx,dy);if(length>.1)move(a,dx/Math.max(1,length)*speed(a)*dt,dy/Math.max(1,length)*speed(a)*dt);else setPose(a,0,0);
 updatePurchases(dt);Extras.update(dt);updateProduction(dt);interactActor(a,dt);updateHelper(dt);updateCustomers(dt);updateDelivery(dt);CashFlow.update(dt);Ads.update(dt);updateEffects(dt);
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)document.getElementById('toast').style.opacity=0;}
 refreshHUD();
}
function tick(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!paused){ViewZoom.update(dt);zoom=ViewZoom.effective();Camera.update(dt);if(!Camera.active)update(dt);}GameAudio.update(dt);draw();Skins.preview(now);requestAnimationFrame(tick);}
function burst(x,y,color){for(let i=0;i<14&&effects.length<MAX_EFFECTS;i++){const a=i*7/14;effects.push({kind:'spark',x,y,vx:Math.cos(a)*80,vy:Math.sin(a)*60-40,color,life:0,duration:.65});}}
function fly(kind,x,y,tx,ty,type){
 if(effects.length<MAX_EFFECTS)effects.push({kind,x,y,tx,ty,type,life:0,duration:kind==='cash'?.55:.4});
}
function floatLabel(label,x,y,color){if(effects.length<MAX_EFFECTS)effects.push({kind:'label',label,x,y,color,life:0,duration:1.2});}
function updateEffects(dt){InstallationFX.update(dt);for(const e of effects)e.life+=dt;for(let i=effects.length-1;i>=0;i--)if(effects[i].life>=effects[i].duration)effects.splice(i,1);}
function drawEffects(){for(const e of effects){const t=e.life/e.duration;ctx.save();ctx.globalAlpha=1-t;if(e.kind==='cash'){const u=1-(1-t)**3;CashFlow.drawBundle(e.x+(e.tx-e.x)*u,e.y+(e.ty-e.y)*u-Math.sin(t*Math.PI)*30,CONFIG.itemPrice,Math.sin(t*Math.PI)*.12,.85);}else if(e.kind==='spark'){ctx.fillStyle=e.color;ctx.fillRect(e.x+e.vx*e.life,e.y+e.vy*e.life+60*e.life**2,5,5);}else if(e.kind==='item'){const u=1-(1-t)**3;img('item_'+e.type,e.x+(e.tx-e.x)*u-15,e.y+(e.ty-e.y)*u-20-Math.sin(t*Math.PI)*20,30,32);}else text(e.label,e.x,e.y-t*45,19,e.color);ctx.restore();}}

const pad=document.getElementById('joystick'),stick=document.getElementById('stick');
function joystick(e){const b=pad.getBoundingClientRect(),x=e.clientX-(b.left+b.width/2),y=e.clientY-(b.top+b.height/2),l=Math.hypot(x,y)||1;joy.x=Math.min(1,l/50)*x/l;joy.y=Math.min(1,l/50)*y/l;stick.style.transform=`translate(${joy.x*35}px,${joy.y*35}px)`;}
function stopInputs(){keys.clear();joy={x:0,y:0};stick.style.transform='';}
window.addEventListener('keydown',e=>{if(e.target.closest?.('select,input,textarea'))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if(paused)return;keys.add(e.key.toLowerCase());if(e.key.toLowerCase()==='r')returnRolls();});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
pad.addEventListener('pointerdown',e=>{if(paused)return;pad.setPointerCapture(e.pointerId);joystick(e);});pad.addEventListener('pointermove',e=>{if(!paused&&pad.hasPointerCapture(e.pointerId))joystick(e);});for(const event of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(event,stopInputs);
window.addEventListener('blur',stopInputs);document.addEventListener('visibilitychange',()=>{if(document.hidden){stopInputs();save();}GameAudio.update(0);});
document.querySelectorAll('[data-sex]').forEach(el=>el.onclick=()=>{S=fresh();Camera.reset();InstallationFX.reset();CashFlow.resetVisual();S.sex=el.dataset.sex;S.player.sex=S.sex;overlay.classList.add('hidden');save();toast('Aproxime-se da marcação do estoque de saias!');});
document.getElementById('reset').onclick=()=>{if(confirm(tr('Apagar o progresso e reiniciar?'))){S=fresh();Camera.reset();InstallationFX.reset();CashFlow.resetVisual();GameAudio.resetPlaylist();effects.length=0;localStorage.removeItem(SAVE_KEY);overlay.classList.remove('hidden');stopInputs();}};
function updateAudioButton(){const b=document.getElementById('sound');b.querySelector('.buttonIcon').textContent=audioOn?'🔊':'🔇';b.setAttribute('aria-label',audioOn?tr('Desativar música e efeitos'):tr('Ativar música e efeitos'));}
document.getElementById('sound').onclick=()=>{audioOn=!audioOn;GameAudio.setEnabled(audioOn);updateAudioButton();};
document.getElementById('returnRolls').onclick=()=>returnRolls();
document.getElementById('level').onclick=()=>{if(!S.sex)return;paused=true;stopInputs();renderUpgrades();document.getElementById('upgradeScreen').classList.remove('hidden');};
document.getElementById('closeUpgrades').onclick=()=>{document.getElementById('upgradeScreen').classList.add('hidden');paused=false;stopInputs();};
document.getElementById('watchAd').onclick=()=>Ads.watch();document.getElementById('closeAd').onclick=()=>Ads.close();
function openSellerChoice(){
 if(!S.cashier)return;paused=true;stopInputs();document.getElementById('sellerScreen').classList.remove('hidden');
}
document.querySelectorAll('[data-seller]').forEach(el=>el.onclick=()=>{
 if(!S.cashier)return;S.cashier.variant=el.dataset.seller;S.sellerSelectionPending=false;document.getElementById('sellerScreen').classList.add('hidden');paused=false;stopInputs();save();toast('Atendente escolhido!');
});
const old=cached();if(old?.sex){S=migrate(old);move(S.player,0,0);for(const h of helpers())move(h,0,0);overlay.classList.add('hidden');save();if(S.sellerSelectionPending)openSellerChoice();}
bindExtraPanels();GameAudio.init();audioOn=GameAudio.enabled;updateAudioButton();CashFlow.resetVisual();
for(const name of ['pointerdown','keydown'])document.addEventListener(name,e=>{if(S.sex||e.target.closest?.('[data-sex]'))GameAudio.unlock();},{capture:true,passive:true});
setInterval(()=>{if(S.sex&&!Ads.busy)save();},5000);Ads.init();Intro.start();requestAnimationFrame(tick);

function refreshHUD(){
 const a=S.player;moneyEl.textContent=I18n.number(Math.floor(CashFlow.shownMoney));
 hintEl.textContent=Camera.active?tr('Novo espaço: {label}',{label:I18n.nodeLabel(Camera.active)}):S.sex?progressionHint():tr('Use WASD / setas para andar');
 document.getElementById('inventory').textContent=tr('Carga {count}/{capacity} • {rolls} tecidos · {clothes} peças',{count:carryCount(a),capacity:capacity(a),rolls:a.rolls.qty,clothes:a.clothes.qty});
 document.getElementById('returnRolls').disabled=!a.rolls.qty;document.getElementById('boostTimer').hidden=S.bootsRemaining<=0;
 document.getElementById('boostSeconds').textContent=tr('{n}s',{n:Math.ceil(S.bootsRemaining)});
}
I18n.onChange=()=>{
 updateAudioButton();refreshHUD();
 if(!document.getElementById('upgradeScreen').classList.contains('hidden'))renderUpgrades();
 if(!document.getElementById('skinScreen').classList.contains('hidden'))Skins.render();
 if(!document.getElementById('adScreen').classList.contains('hidden'))Ads.refreshText();
 if(toastRecord&&toastTimer>0)document.getElementById('toast').textContent=tr(toastRecord.message,toastRecord.params);
 draw();
};refreshHUD();
