'use strict';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const emptyBag=()=>({type:null,qty:0});
const actor=(sex,x,y)=>({sex,x,y,rolls:emptyBag(),clothes:emptyBag(),pose:{direction:'down',moving:false,distance:0},cooldown:0,cargo:[]});
const freshLine=()=>({stock:0,rawUnits:0,ready:0,shop:0,level:1,speedLevel:0,quantityLevel:0,displayLevel:0,sold:0,produced:0,collected:0,stockTick:0,wait:2,sewTick:0,created:{}});
function fresh(){return {version:17,sex:null,money:CONFIG.initialMoney,playTime:0,player:actor(null,735,430),helper:null,helper2:null,extraDisplays:{},extraOffer:null,extraSeen:[],extraNext:CONFIG.extraOfferFirst,cashier:null,counterCash:0,cashIncoming:[],cashOutgoing:[],cashCollection:null,cashSequence:1,delivery:null,deliveryNext:CONFIG.deliveryFirst,sellerSelectionPending:false,skills:{male:{speed:0,carry:0},female:{speed:0,carry:0},helper2:{speed:0,carry:0}},built:{},paid:{},revealed:{'skirt_rack':true},lines:Object.fromEntries(PRODUCTS.map(p=>[p.id,freshLine()])),customers:[],customerReturnAt:{},nextCustomerModel:0,customerTimer:0,nextId:1,served:0,adNext:CONFIG.adFirst,adPad:null,adNextKind:'speed',adCashBag:[],bootsRemaining:0,skinState:freshStyleState()};}
const NODES=[];
for(const [i,p] of PRODUCTS.entries()){
 for(const kind of ['rack','machine','display']){const b=p[kind];NODES.push({id:p.id+'_'+kind,type:p.id,kind,label:({rack:tr('ESTOQUE'),machine:tr('COSTURA'),display:tr('EXPOSITOR')})[kind]+' • '+p.name,price:CONFIG[kind+'Prices'][i],x:b.x+b.w/2,y:b.y+b.h+40});}
 if(i===0)NODES.push({id:'checkout',kind:'checkout',label:tr('BALCÃO'),price:CONFIG.checkoutPrice,x:CHECKOUT.x+CHECKOUT.w/2,y:CHECKOUT.y+CHECKOUT.h+45});
}
const isBuilt=(type,kind)=>!!S.built[type+'_'+kind];
const helpers=()=>[S.helper,S.helper2].filter(Boolean);
const actorSkills=a=>S.skills[a===S.helper2?'helper2':a.sex]||{speed:0,carry:0};
const capacity=a=>CONFIG.capacity[actorSkills(a).carry]||3;
const speed=a=>(helpers().includes(a)?CONFIG.helperSpeed:CONFIG.speed)[actorSkills(a).speed??0]*(a===S.player&&S.bootsRemaining>0?CONFIG.bootMultiplier:1);
const machineCapacity=id=>CONFIG.machineCapacity[S.lines[id].quantityLevel??0];
const machineSeconds=id=>CONFIG.machineSeconds[S.lines[id].speedLevel??0];
const point=(p,kind)=>{const b=p[kind];return {x:b.x+b.w/2,y:b.y+b.h+36};};
const clearBag=b=>{b.type=null;b.qty=0;if(b.counts)b.counts={};};
function migrate(old){
 if(old.version>=4&&old.lines&&old.player){
  const v=Object.assign(fresh(),old),legacy=old.version<13;
  v.skills=Object.fromEntries(['male','female','helper2'].map(key=>[key,{speed:Math.max(0,Math.min(3,(old.skills?.[key]?.speed??(legacy?1:0))-(legacy?1:0))),carry:Math.max(0,Math.min(3,(old.skills?.[key]?.carry??(legacy?1:0))-(legacy?1:0)))}]));
  for(const p of PRODUCTS){const before=old.lines[p.id]||{};v.lines[p.id]={...freshLine(),...before,speedLevel:Math.max(0,(before.speedLevel??(legacy?1:0))-(legacy?1:0)),quantityLevel:Math.max(0,(before.quantityLevel??(legacy?(before.level>=4?3:before.level>=2?2:1):0))-(legacy?1:0)),displayLevel:before.displayLevel??0};}
  for(const extra of Object.values(v.extraDisplays))extra.level??=0;
  if(legacy&&v.helper2)v.helper2.sex='male';
  if(legacy&&v.delivery?.mode==='wait')Object.assign(v.delivery,DELIVERY_WAIT);
  if(v.adPad?.kind==='cash')v.adPad.reward??=CONFIG.adReward;
  if(!v.helper2&&!(v.helper&&PRODUCTS.slice(0,3).every(p=>v.built[p.id+'_display'])))delete v.revealed.helper2;
  v.version=17;v.skinState=normalizeStyleState(v.skinState);v.counterCash=Math.max(0,Number(old.counterCash)||0);
  for(const a of [v.player,v.helper,v.helper2].filter(Boolean))normalizeCargo(a,CONFIG.capacity[v.skills[a===v.helper2?'helper2':a.sex].carry],v.lines);
  for(const c of v.customers){normalizeCustomer(c);if(old.version<9&&c.scanned>0)c.registerPlayed=true;if(legacy&&c.mode==='leave')c.exitWaypoint={...DOOR_FOYER};c.path=[];c.pathStamp=null;}
  for(const a of [v.player,v.helper,v.helper2].filter(Boolean)){a.path=[];a.pathStamp=null;}
  if(old.version<6){
   const waiting=v.customers.filter(c=>c.mode==='queue').sort((a,b)=>a.ticket-b.ticket);waiting.forEach((c,i)=>Object.assign(c,queueTarget(i)));
   if(v.cashier){v.cashier={...v.cashier,...cashierPosition(),variant:null};v.sellerSelectionPending=true;}
   if(!v.helper){delete v.revealed.helper;}
  }
  if(v.cashier)Object.assign(v.cashier,cashierPosition());
  if(v.delivery?.mode==='wait'&&!Number.isFinite(v.delivery.waitRemaining))v.delivery.waitRemaining=CONFIG.deliveryWait;
  if(v.adPad&&!v.adPad.kind)v.adPad.kind='cash';
  if(v.adPad&&!v.adPad.expiresAt)v.adPad.expiresAt=v.playTime+CONFIG.adLifetime;
  if(old.version<17){
   v.adNext=Math.min(Number.isFinite(v.adNext)?v.adNext:v.playTime+CONFIG.adFirst,v.playTime+CONFIG.adInterval);
   for(const h of [v.helper,v.helper2].filter(Boolean)){h.delivering=false;h.workTarget=null;}
   if(v.extraOffer){
    if(!PRODUCTS.every(p=>v.built[p.id+'_display'])){
     v.money+=v.paid[v.extraOffer.id]||0;delete v.paid[v.extraOffer.id];v.extraOffer=null;
    }else if(PRODUCTS.some(p=>p.id===v.extraOffer.type))v.extraOffer={...v.extraOffer,...Extras.node(v.extraOffer.type)};
   }
  }
  return v;}
 const v=fresh();v.sex=old.sex;v.player=actor(old.sex,735,430);v.money=Math.max(0,Number(old.money)||0);v.served=old.served||0;
 const ids=['skirt_rack','skirt_machine','skirt_display','checkout'];for(let i=0;i<Math.min(4,old.stage||0);i++)v.built[ids[i]]=true;
 for(let i=0;i<4;i++)if(old.paid?.[i])v.paid[ids[i]]=old.paid[i];
 Object.assign(v.lines.skirt,{stock:old.rolls||0,rawUnits:old.machineUnits||0,ready:old.sewn||0,shop:old.shop||0,level:old.level||1,quantityLevel:old.level>=4?2:old.level>=2?1:0,sold:old.served||0});
 if(old.heldRolls)v.player.rolls={type:'skirt',qty:old.heldRolls};if(old.heldSkirts)v.player.clothes={type:'skirt',qty:old.heldSkirts};
 for(const c of old.customers||[]){const taken=Math.max(0,(c.taken||0)-(c.scanned||0));if(taken)v.customers.push({id:v.nextId++,x:1730,y:480+120*v.customers.length,type:'skirt',want:taken,taken,scanned:0,mode:'queue',ticket:v.nextId++,wait:0,scan:0,pose:{direction:'up',moving:false,distance:0},path:[]});}
 const pending=NODES.find(n=>!v.built[n.id]);if(pending&&old.stage<4)v.revealed[pending.id]=true;
 normalizeCargo(v.player,CONFIG.capacity[v.skills[v.sex].carry],v.lines);
 for(const [i,c] of v.customers.entries()){normalizeCustomer(c);Object.assign(c,queueTarget(i));c.path=[];c.pathStamp=null;}
 return v;
}

function totalSold(){return PRODUCTS.reduce((n,p)=>n+S.lines[p.id].sold,0);}
function nextNode(){return NODES.find(n=>!S.built[n.id]);}
function revealAllowed(n){
 if(n.id==='checkout')return S.lines.skirt.shop>0;
 const index=PRODUCTS.findIndex(p=>p.id===n.type),l=S.lines[n.type];
 if(n.kind==='rack'){
  if(index===0)return true;
  const prev=PRODUCTS[index-1],last=S.lines[prev.id];return S.built.checkout&&isBuilt(prev.id,'display')&&last.sold>=CONFIG.nextLineSales&&S.playTime-(last.created.display||0)>=CONFIG.nextLineSeconds;
 }
 const delay=index===0?1.2:CONFIG.equipmentDelay;
 if(n.kind==='machine')return l.collected>0&&S.playTime-(l.created.rack||0)>=delay;
 return l.produced>0&&S.playTime-(l.created.machine||0)>=delay;
}
function progressionHint(){
 const n=nextNode();if(!n)return tr('Todas as linhas abertas! Produza, abasteça e atenda no balcão.');
 if(S.revealed[n.id])return tr('Disponível: {label}',{label:I18n.nodeLabel(n)});
 const index=PRODUCTS.findIndex(p=>p.id===n.type);
 if(n.kind==='rack'&&index>0){const prev=S.lines[PRODUCTS[index-1].id],sec=Math.max(0,Math.ceil(CONFIG.nextLineSeconds-(S.playTime-(prev.created.display||0))));return tr('Próxima linha: {sold}/{goal} vendas • {seconds}s',{sold:Math.min(prev.sold,CONFIG.nextLineSales),goal:CONFIG.nextLineSales,seconds:sec});} 
 if(n.kind==='machine')return tr('Pegue tecido e aguarde a liberação da máquina.');
 if(n.kind==='display')return tr('Produza a primeira peça para liberar o expositor.');
 return tr('Abasteça o expositor para liberar o balcão.');
}
function revealSpace(node){if(S.revealed[node.id])return;S.revealed[node.id]=true;Camera.show(node);toast('Novo espaço: {label}',{label:()=>I18n.nodeLabel(node)});burst(node.x,node.y,'#64f6a4');save();}
function helperAvailable(){return !!S.built.checkout&&PRODUCTS.filter(p=>isBuilt(p.id,'machine')&&isBuilt(p.id,'display')).length>=2;}
function helper2Available(){return !!S.helper&&PRODUCTS.slice(0,3).every(p=>isBuilt(p.id,'display'));}
function helper2Node(){return {id:'helper2',kind:'helper2',label:tr('AJUDANTE 2'),price:CONFIG.helper2Price,...HELPER2_PAD};}
function cashierAvailable(){return !!S.built.checkout&&PRODUCTS.filter(p=>isBuilt(p.id,'machine')).length>=3;}
function helperNode(){return {id:'helper',kind:'helper',label:tr('AJUDANTE'),price:CONFIG.helperPrice,...HELPER_PAD};}
function cashierNode(){return {id:'cashier',kind:'cashier',label:tr('ATENDENTE DO CAIXA'),price:CONFIG.cashierPrice,...CASHIER_PAD};}
function updatePurchases(dt){
 const n=nextNode();if(n&&!S.revealed[n.id]&&revealAllowed(n))revealSpace(n);
 if(n&&S.revealed[n.id]&&distance(S.player,n)<58)payNode(n,dt);
 if(!S.helper&&helperAvailable()){const node=helperNode();revealSpace(node);if(distance(S.player,node)<58)payNode(node,dt);}
 if(!S.helper2&&helper2Available()){const node=helper2Node();revealSpace(node);if(distance(S.player,node)<58)payNode(node,dt);}
 if(!S.cashier&&cashierAvailable()){const node=cashierNode();revealSpace(node);if(distance(S.player,node)<58)payNode(node,dt);}
}

function payNode(n,dt){
 if(S.built[n.id]||(n.kind==='extraDisplay'&&(!S.extraOffer||S.extraOffer.id!==n.id||S.playTime>=S.extraOffer.expiresAt)))return;
 const payment=Math.min(S.money,Math.max(0,n.price-(S.paid[n.id]||0)),dt*CONFIG.payRate);if(payment<=0)return;
 GameAudio.payment();S.money-=payment;S.paid[n.id]=(S.paid[n.id]||0)+payment;
 if(Math.random()<dt*8)fly('cash',S.player.x,S.player.y-60,n.x,n.y);
 if(S.paid[n.id]+.001>=n.price){
  S.paid[n.id]=n.price;S.built[n.id]=true;
  if(n.kind==='helper'){S.helper=actor(S.sex==='male'?'female':'male',HELPER_PAD.x,HELPER_PAD.y);}
  else if(n.kind==='helper2'){S.helper2=actor('male',HELPER2_PAD.x,HELPER2_PAD.y);}
  else if(n.kind==='extraDisplay'){S.extraDisplays[n.type]={stock:0,level:0};Extras.finish();}
  else if(n.kind==='cashier'){S.cashier={...cashierPosition(),variant:null};S.sellerSelectionPending=true;openSellerChoice();}
  else if(n.type)S.lines[n.type].created[n.kind]=S.playTime;
  if(!InstallationFX.start(n)){burst(n.x,n.y,'#5effa0');sound(900,.15);}toast('Comprado: {label}',{label:()=>I18n.nodeLabel(n)});save();
 }
}
function updateProduction(dt){
 for(const p of PRODUCTS){const l=S.lines[p.id];
  if(isBuilt(p.id,'rack')&&l.stock<CONFIG.rollCapacity){if(l.wait>0)l.wait=Math.max(0,l.wait-dt);else{l.stockTick+=dt;while(l.stockTick>=1&&l.stock<CONFIG.rollCapacity){l.stock++;l.stockTick-=1;}}}else l.stockTick=0;
  if(isBuilt(p.id,'machine')&&l.rawUnits>0&&l.ready<machineCapacity(p.id)){l.sewTick+=dt;while(l.sewTick>=machineSeconds(p.id)&&l.rawUnits>0&&l.ready<machineCapacity(p.id)){l.sewTick-=machineSeconds(p.id);l.rawUnits--;l.ready++;l.produced++;}} 
 }
}
// Clothing quantities are stored per product; the cargo array keeps collection order.
function garmentCounts(a){
 const bag=a.clothes;
 if(bag.counts)return Object.fromEntries(Object.entries(bag.counts).filter(([id,n])=>PRODUCTS.some(p=>p.id===id)&&n>0));
 return bag.qty>0&&bag.type?{[bag.type]:bag.qty}:{};
}
function garmentCount(a,type){return garmentCounts(a)[type]||0;}
function syncClothes(a,counts=garmentCounts(a)){
 a.clothes.counts=Object.fromEntries(Object.entries(counts).filter(([,n])=>n>0));
 a.clothes.qty=Object.values(a.clothes.counts).reduce((n,v)=>n+v,0);
 // First type remains as a compatibility summary; collection no longer depends on it.
 a.clothes.type=Object.keys(a.clothes.counts)[0]||null;
}
function cargoItems(a){
 const wanted={};
 for(const [type,n]of Object.entries(rollCounts(a)))wanted['roll:'+type]=n;
 for(const [type,n]of Object.entries(garmentCounts(a)))wanted['clothes:'+type]=n;
 const list=[];
 for(const item of a.cargo||[]){const key=item.kind+':'+item.type;if(wanted[key]>0){list.push({kind:item.kind,type:item.type});wanted[key]--;}}
 for(const [key,n]of Object.entries(wanted)){const [kind,type]=key.split(':');for(let i=0;i<n;i++)list.push({kind,type});}
 return list;
}
function normalizeCargo(a,limit,lines){
 syncClothes(a);syncRolls(a);a.cargo=cargoItems(a);
 while(a.rolls.qty+a.clothes.qty>limit&&a.rolls.qty){const type=a.cargo.find(e=>e.kind==='roll').type;lines[type].stock++;takeRoll(a,type);}
 a.cargo=cargoItems(a);
}
function removeCargo(a,kind,type){const i=a.cargo.findIndex(e=>e.kind===kind&&(!type||e.type===type));if(i>=0)a.cargo.splice(i,1);}
function addGarment(a,type){const counts=garmentCounts(a);counts[type]=(counts[type]||0)+1;syncClothes(a,counts);a.cargo.push({kind:'clothes',type});}
function takeGarment(a,type){
 const counts=garmentCounts(a);if(!counts[type])return false;
 a.cargo=cargoItems(a);counts[type]--;removeCargo(a,'clothes',type);syncClothes(a,counts);return true;
}
function carryCount(a){return a.rolls.qty+a.clothes.qty;}
function rollCounts(a){const b=a.rolls;return b.counts?Object.fromEntries(Object.entries(b.counts).filter(([id,n])=>PRODUCTS.some(p=>p.id===id)&&n>0)):b.qty>0&&b.type?{[b.type]:b.qty}:{};}
function rollCount(a,type){return rollCounts(a)[type]||0;}
function syncRolls(a,counts=rollCounts(a)){a.rolls.counts=Object.fromEntries(Object.entries(counts).filter(([,n])=>n>0));a.rolls.qty=Object.values(a.rolls.counts).reduce((n,v)=>n+v,0);a.rolls.type=Object.keys(a.rolls.counts)[0]||null;}
function addRoll(a,type){const counts=rollCounts(a);counts[type]=(counts[type]||0)+1;syncRolls(a,counts);a.cargo.push({kind:'roll',type});}
function takeRoll(a,type){const counts=rollCounts(a);if(!counts[type])return false;a.cargo=cargoItems(a);counts[type]--;removeCargo(a,'roll',type);syncRolls(a,counts);return true;}
function garmentDemand(type){const p=PRODUCTS.find(p=>p.id===type);return displaySites(p).reduce((n,site)=>n+displayCapacity(site)-displayStock(site),0)-helpers().reduce((n,h)=>n+garmentCount(h,type),0);}
function interactActor(a,dt){
 syncClothes(a);syncRolls(a);a.cargo=cargoItems(a);a.cooldown=(a.cooldown||0)-dt;if(a.cooldown>0)return;
 let best=null,dist=66;
 const consider=(p,kind,target,site=null)=>{if(a!==S.player&&a.workTarget&&(a.workTarget.type!==p.id||a.workTarget.kind!==kind||(site&&a.workTarget.siteId!==site.id)))return;const d=distance(a,target);if(d<dist){best={p,kind,site};dist=d;}};
 for(const p of PRODUCTS){for(const kind of ['rack','machine'])if(isBuilt(p.id,kind))consider(p,kind,point(p,kind));for(const site of displaySites(p))consider(p,'display',displayPoint(site),site);}
 if(!best)return;const {p,kind,site}=best,l=S.lines[p.id],cap=capacity(a);let changed=false;
 if(kind==='rack'&&a!==S.player&&a.workTarget?.returningRoll){if(takeRoll(a,p.id)){l.stock++;a.cooldown=.32;}return;}
 if(kind==='rack'&&carryCount(a)<cap&&l.stock>0){addRoll(a,p.id);l.stock--;l.collected++;changed=true;if(a===S.player)burst(p.rack.x+p.rack.w/2,p.rack.y+p.rack.h-24,p.color);}
 if(kind==='machine'){
  if(a!==S.player&&a.workTarget?.returning){if(garmentCount(a,p.id)>0&&l.ready<machineCapacity(p.id)){takeGarment(a,p.id);l.ready++;a.cooldown=.32;}return;}
  if(rollCount(a,p.id)>0&&l.rawUnits+3<=CONFIG.machineUnits){takeRoll(a,p.id);l.rawUnits+=3;changed=true;}
  if(l.ready>0&&a.clothes.qty<cap&&(a===S.player||garmentDemand(p.id)>0)){
   if(carryCount(a)>=cap&&a.rolls.qty){const type=a.cargo.find(e=>e.kind==='roll').type;S.lines[type].stock++;takeRoll(a,type);}
   if(carryCount(a)<cap){addGarment(a,p.id);l.ready--;changed=true;if(a===S.player)fly('item',p.machine.x+p.machine.w*.65,p.machine.y+p.machine.h*.63,a.x,a.y-50,p.id);}
  }
 }
 if(kind==='display'&&garmentCount(a,p.id)>0&&displayStock(site)<displayCapacity(site)){takeGarment(a,p.id);setDisplayStock(site,displayStock(site)+1);changed=true;}
 if(changed){a.cooldown=.32;if(a===S.player)sound(560,.04);}
}
function returnRolls(a=S.player){if(!a.rolls.qty)return;for(const [type,n]of Object.entries(rollCounts(a)))S.lines[type].stock+=n;clearBag(a.rolls);a.cargo=cargoItems(a);toast('Rolos devolvidos aos seus estoques');save();}

function solids(){
 const out=[];for(const p of PRODUCTS)for(const kind of ['rack','machine','display'])if(isBuilt(p.id,kind)){const b=p[kind];out.push({x:b.x,y:b.y+b.h-48,w:b.w,h:48});}
 for(const p of PRODUCTS)if(S.extraDisplays[p.id]){const b=EXTRA_DISPLAYS[p.id];out.push({x:b.x,y:b.y+b.h-48,w:b.w,h:48});}
 return out;
}
function checkoutPolygon(){return [[.68,.13],[.99,.18],[.99,.38],[.64,.94],[.17,1],[.01,.95],[.01,.75]].map(([x,y])=>({x:CHECKOUT.x+x*CHECKOUT.w,y:CHECKOUT.y+y*CHECKOUT.h}));}
function checkoutBlocked(x,y){
 if(!S.built.checkout)return false;const poly=checkoutPolygon();let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)inside=!inside;
  const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy)));
  if(Math.hypot(x-a.x-t*dx,y-a.y-t*dy)<14)return true;
 }return inside;
}
function valid(x,y){return x>=40&&x<=2025&&y>=280&&y<=1120&&!checkoutBlocked(x,y)&&!solids().some(b=>x>b.x-14+.001&&x<b.x+b.w+14-.001&&y>b.y-10+.001&&y<b.y+b.h+10-.001);}

function move(a,dx,dy){
 if(!valid(a.x,a.y)){for(let r=16;r<180;r+=16){let found=false;for(let i=0;i<16;i++){const x=a.x+Math.cos(i*Math.PI/8)*r,y=a.y+Math.sin(i*Math.PI/8)*r;if(valid(x,y)){a.x=x;a.y=y;found=true;break;}}if(found)break;}}
 const start={x:a.x,y:a.y},steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/6));
 for(let i=0;i<steps;i++){if(valid(a.x+dx/steps,a.y))a.x+=dx/steps;if(valid(a.x,a.y+dy/steps))a.y+=dy/steps;}
 setPose(a,a.x-start.x,a.y-start.y);
}
function setPose(a,dx,dy){a.pose??={direction:'down',moving:false,distance:0};const d=Math.hypot(dx,dy);a.pose.moving=d>.01;if(d>.01){a.pose.distance+=d;a.pose.direction=Character.direction(a.pose.direction,dx,dy);}}
function pathClear(a,b){
 const length=distance(a,b),steps=Math.max(1,Math.ceil(length/5));
 for(let i=1;i<=steps;i++)if(!valid(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps))return false;return true;
}
// Eight-way A*, with diagonal corner checks and clear straight segments.
function findPath(a,target){
 const cell=28,cols=74,key=(x,y)=>y*cols+x;
 const snap=p=>{
  const base={x:Math.round(p.x/cell),y:Math.round(p.y/cell)},points=[];
  for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){const n={x:base.x+dx,y:base.y+dy},q={x:n.x*cell,y:n.y*cell};if(valid(q.x,q.y)&&pathClear(q,p))points.push(n);}
  return points.sort((u,v)=>Math.hypot(u.x*cell-p.x,u.y*cell-p.y)-Math.hypot(v.x*cell-p.x,v.y*cell-p.y))[0]||base;
 },start=snap(a),end=snap(target);
 const h=p=>{const dx=Math.abs(p.x-end.x),dy=Math.abs(p.y-end.y);return Math.max(dx,dy)+(Math.SQRT2-1)*Math.min(dx,dy);};
 const open=[start],g=new Map([[key(start.x,start.y),0]]),parent=new Map(),closed=new Set();let final=null;
 for(let count=0;open.length&&count<4000;count++){
  open.sort((u,v)=>(g.get(key(u.x,u.y))+h(u))-(g.get(key(v.x,v.y))+h(v)));
  const c=open.shift(),k=key(c.x,c.y);if(closed.has(k))continue;closed.add(k);
  if(c.x===end.x&&c.y===end.y){final=c;break;}
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const n={x:c.x+dx,y:c.y+dy},nk=key(n.x,n.y);
   if(n.x<0||n.x>=cols||n.y<10||n.y>40||!valid(n.x*cell,n.y*cell))continue;
   if(dx&&dy&&(!valid((c.x+dx)*cell,c.y*cell)||!valid(c.x*cell,(c.y+dy)*cell)))continue;
   if(!pathClear({x:c.x*cell,y:c.y*cell},{x:n.x*cell,y:n.y*cell}))continue;
   const cost=g.get(k)+Math.hypot(dx,dy);if(cost<(g.get(nk)??Infinity)){g.set(nk,cost);parent.set(nk,c);open.push(n);}
  }
 }
 if(!final)return [];const path=[];let c=final;while(c&&(c.x!==start.x||c.y!==start.y)){path.push({x:c.x*cell,y:c.y*cell});c=parent.get(key(c.x,c.y));}path.reverse();if(pathClear(path.at(-1)||a,target))path.push(target);
 const smooth=[];let from=a,i=0;while(i<path.length){let j=path.length-1;while(j>i&&!pathClear(from,path[j]))j--;smooth.push(path[j]);from=path[j];i=j+1;}return smooth;
}

function navigate(a,target,dt,velocity){
 if(!valid(a.x,a.y))move(a,0,0);
 if(distance(a,target)<5){setPose(a,0,0);return true;}
 const stamp=Math.round(target.x)+':'+Math.round(target.y)+':'+Object.keys(S.built).length;
 if(a.pathStamp!==stamp||!a.path?.length){a.path=findPath(a,target);a.pathStamp=stamp;}
 const before={x:a.x,y:a.y};let budget=velocity*dt;
 while(a.path?.length&&budget>0){const t=a.path[0],d=distance(a,t);if(d<.05){a.path.shift();continue;}const n=Math.min(d,budget);move(a,(t.x-a.x)/d*n,(t.y-a.y)/d*n);budget-=n;if(distance(a,t)<1)a.path.shift();else break;}
 if(distance(a,before)<.1&&distance(a,target)>8){a.path=[];a.pathStamp=null;}
 setPose(a,a.x-before.x,a.y-before.y);return distance(a,target)<5;
}
function helperNeed(a,p){
 const sites=displaySites(p),min=Math.min(...sites.map(displayStock)),total=sites.reduce((n,s)=>n+displayStock(s),0),other=helpers().filter(h=>h!==a&&h.taskType===p.id).length;
 return {p,min,total,score:(min===0?0:100)+min*10+other*28+(a.taskType===p.id?-4:0)+distance(a,point(p,'machine'))/500};
}
function updateHelper(dt){for(const a of helpers())updateOneHelper(a,dt);}
function updateOneHelper(a,dt){
 syncClothes(a);syncRolls(a);
 const jobs=PRODUCTS.filter(p=>isBuilt(p.id,'machine')&&displaySites(p).some(s=>displayStock(s)<displayCapacity(s))).map(p=>helperNeed(a,p)).sort((u,v)=>u.score-v.score);
 const drops=jobs.flatMap(j=>displaySites(j.p).filter(s=>displayStock(s)<displayCapacity(s)&&garmentCount(a,j.p.id)>0).map(site=>({p:j.p,site}))).sort((u,v)=>displayStock(u.site)-displayStock(v.site)||distance(a,displayPoint(u.site))-distance(a,displayPoint(v.site)));
 const needed=jobs.filter(j=>garmentDemand(j.p.id)>0);
 // Fill a clothing batch before setting out. Once delivering, empty the batch
 // before gathering again. A partial batch is enough when no further stock fits.
 if(!a.clothes.qty)a.delivering=false;
 if(a.clothes.qty>=capacity(a)||(a.clothes.qty>0&&!needed.length))a.delivering=true;
 let target=null,kind=null,p=null,site=null,returning=false,returningRoll=false;
 const drop=d=>{p=d.p;site=d.site;kind='display';target=displayPoint(site);};
 const surplus=PRODUCTS.find(q=>garmentCount(a,q.id)>0&&displaySites(q).every(s=>displayStock(s)>=displayCapacity(s))&&S.lines[q.id].ready<machineCapacity(q.id));
 if(drops.length&&a.delivering)drop(drops[0]);
 else if(surplus){p=surplus;kind='machine';target=point(p,kind);returning=true;}
 else if(a.clothes.qty<capacity(a)){
  const job=needed.find(j=>S.lines[j.p.id].ready>0)||needed[0];if(job){p=job.p;a.taskType=p.id;const l=S.lines[p.id];
   if(l.ready>0&&garmentDemand(p.id)>0&&(carryCount(a)<capacity(a)||a.rolls.qty>0)){kind='machine';target=point(p,kind);}
   else if(a.rolls.qty){
    const feed=needed.find(j=>rollCount(a,j.p.id)>0&&S.lines[j.p.id].rawUnits+3<=CONFIG.machineUnits);
    if(feed){p=feed.p;const line=S.lines[p.id],canGather=distance(a,point(p,'rack'))<66&&a.taskType===p.id&&carryCount(a)<capacity(a)&&line.stock>0&&rollCount(a,p.id)<Math.ceil((CONFIG.machineUnits-line.rawUnits)/3);kind=canGather?'rack':'machine';target=point(p,kind);}
    else{p=PRODUCTS.find(q=>rollCount(a,q.id)>0);kind='rack';target=point(p,kind);returningRoll=true;}
   }else{kind=l.rawUnits>0?'machine':'rack';target=point(p,kind);}
  }else if(drops.length)drop(drops[0]);
 }
 if(!target&&a.rolls.qty){p=PRODUCTS.find(q=>rollCount(a,q.id)>0);kind='rack';target=point(p,kind);returningRoll=true;}
 if(target){a.workTarget={type:p.id,kind,siteId:site?.id,returning,returningRoll};navigate(a,target,dt,speed(a));interactActor(a,dt);}else{a.taskType=null;a.workTarget=null;setPose(a,0,0);}
}

const queueTarget=i=>({x:CHECKOUT.x+28-i*104,y:CHECKOUT.y+75});
const cashierPosition=()=>({x:CHECKOUT.x+CHECKOUT.w+28,y:CHECKOUT.y+95});
const counterMoneyPoint=()=>({x:CHECKOUT.x+CHECKOUT.w*.56,y:CHECKOUT.y+CHECKOUT.h*.54});
function atCheckout(){return !!S.built.checkout&&S.player.x>=CHECKOUT.x+CHECKOUT.w+12&&S.player.x<=Math.min(2025,CHECKOUT.x+CHECKOUT.w+110)&&S.player.y>=CHECKOUT.y+25&&S.player.y<=CHECKOUT.y+CHECKOUT.h+40;}
function normalizeCustomer(c){
 if(!c.orders)c.orders=[{type:c.type,want:c.want||1,taken:c.taken||0,scanned:c.scanned||0}];
 c.model??=((c.id??0)%5+5)%5;c.registerPlayed??=false;c.orderIndex??=0;c.wait??=0;c.pick??=0;c.scan??=0;refreshCustomer(c);return c;
}
function refreshCustomer(c){c.want=c.orders.reduce((n,o)=>n+o.want,0);c.taken=c.orders.reduce((n,o)=>n+o.taken,0);c.scanned=c.orders.reduce((n,o)=>n+o.scanned,0);}
function createOrders(){
 const products=PRODUCTS.filter(p=>isBuilt(p.id,'display')).map(p=>p.id);
 // Most shoppers request several available clothing types, without repeating a type.
 const count=products.length===1?1:Math.random()<.8?Math.min(3,products.length):1;
 const orders=[];while(orders.length<count){const i=Math.floor(Math.random()*products.length),type=products.splice(i,1)[0];orders.push({type,want:1+Math.floor(Math.random()*3),taken:0,scanned:0});}return orders;
}
function finishShopping(c){refreshCustomer(c);c.mode=c.taken?'queue':'leave';if(c.taken)c.ticket=S.nextId++;c.pathStamp=null;}
function scanCustomer(c){
 const order=c.orders.find(o=>o.scanned<o.taken);if(!order)return;
 order.scanned++;S.lines[order.type].sold++;CashFlow.sale(c,CONFIG.itemPrice);refreshCustomer(c);
 if(c.scanned===c.taken){if(!c.registerPlayed){GameAudio.register();c.registerPlayed=true;}c.mode='leave';c.paid=true;c.exitWaypoint={...DOOR_FOYER};S.served++;c.pathStamp=null;}
 save();
}
function collectCounterCash(){return CashFlow.requestCollection();}

function updateCustomers(dt){
 if(!S.built.checkout)return;S.customerTimer-=dt;
 if(S.customers.length<CONFIG.maxCustomers&&S.customerTimer<=0&&PRODUCTS.some(p=>isBuilt(p.id,'display'))){
  const active=new Set(S.customers.map(c=>c.model??c.id%5));let model=null;
  for(let i=0;i<5;i++){const candidate=(S.nextCustomerModel+i)%5;if(!active.has(candidate)&&(S.customerReturnAt[candidate]||0)<=S.playTime){model=candidate;break;}}
  if(model!==null){const orders=createOrders();S.customers.push(normalizeCustomer({id:S.nextId++,model,...DOOR_ENTRY,orders,mode:'enter',path:[],pose:{direction:'down',moving:false,distance:0}}));S.nextCustomerModel=(model+1)%5;S.customerTimer=CONFIG.spawnSeconds;}
 }

 const queue=S.customers.filter(c=>c.mode==='queue').sort((a,b)=>a.ticket-b.ticket);
 for(const c of S.customers){normalizeCustomer(c);
  if(c.mode==='enter'){if(navigate(c,DOOR_FOYER,dt,CONFIG.customerSpeed)){c.mode='shop';c.pathStamp=null;}}else if(c.mode==='shop'){
   const order=c.orders[c.orderIndex];if(!order){finishShopping(c);continue;}
   const p=PRODUCTS.find(p=>p.id===order.type),site=chooseDisplay(c,p),t=displayPoint(site);t.x+=(c.id%3-1)*24;
   if(navigate(c,t,dt,CONFIG.customerSpeed)){c.wait+=dt;c.pick+=dt;
    if(displayStock(site)>0&&c.pick>=.4&&order.taken<order.want){setDisplayStock(site,displayStock(site)-1);order.taken++;c.pick=0;c.wait=0;refreshCustomer(c);}
    if(order.taken>=order.want||c.wait>=CONFIG.customerWait){c.orderIndex++;c.wait=0;c.pick=0;c.pathStamp=null;if(c.orderIndex>=c.orders.length)finishShopping(c);}
   }
  }else if(c.mode==='queue'){
   const i=queue.indexOf(c);if(i<0)continue;const arrived=navigate(c,queueTarget(i),dt,CONFIG.customerSpeed);if(arrived){c.pose.direction='right';c.pose.moving=false;}
   if(i===0&&arrived&&(S.cashier?.variant||atCheckout())){c.scan+=dt;while(c.scan>=CONFIG.scanSeconds&&c.scanned<c.taken){c.scan-=CONFIG.scanSeconds;scanCustomer(c);}}
  }else if(c.mode==='leave'){
   if(c.exitWaypoint){if(navigate(c,c.exitWaypoint,dt,CONFIG.customerSpeed)){c.exitWaypoint=null;c.pathStamp=null;}}
   else if(!c.reachedFoyer){if(navigate(c,DOOR_FOYER,dt,CONFIG.customerSpeed)){c.reachedFoyer=true;c.pathStamp=null;}}
   else if(navigate(c,DOOR_ENTRY,dt,CONFIG.customerSpeed)){c.mode='gone';S.customerReturnAt[c.model]=S.playTime+CONFIG.customerReturnSeconds;save();}
  }
 }
 S.customers=S.customers.filter(c=>c.mode!=='gone');
}

function buySkill(sex,kind){
 if((sex==='helper2'&&!S.helper2)||(sex!==S.sex&&sex!=='helper2'&&!S.helper)){toast('Contrate o ajudante primeiro');return false;}
 const stat=S.skills[sex],level=stat[kind];if(level>=3)return false;const cost=(kind==='speed'?CONFIG.speedPrice:CONFIG.carryPrice)[level];if(S.money<cost){toast('Dinheiro insuficiente');return false;}S.money-=cost;stat[kind]++;save();renderUpgrades();return true;
}
function upgradeMachine(id,kind='quantity'){
 const l=S.lines[id],key=kind==='speed'?'speedLevel':'quantityLevel',prices=kind==='speed'?CONFIG.machineSpeedPrices:CONFIG.machineQuantityPrices;
 if(!isBuilt(id,'machine')||l[key]>=3)return false;const cost=prices[l[key]];if(S.money<cost){toast('Dinheiro insuficiente');return false;}
 S.money-=cost;l[key]++;if(kind==='quantity')l.level=[1,3,5,6][l.quantityLevel];save();renderUpgrades();return true;
}
