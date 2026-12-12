'use strict';

const BuyerProfiles = {
 customer: {enabled: true, wait: CONFIG.customerWait, minQuantity: 1, maxQuantity: 3, maxProducts: 3, multiOrderChance: .8, movement: 'shop', speed: CONFIG.customerSpeed, assets: 'customers', bonus: 0},
 online: {enabled: true, wait: CONFIG.deliveryWait, minQuantity: 1, maxQuantity: 3, maxProducts: 3, multiOrderChance: .8, movement: 'delivery', speed: CONFIG.deliverySpeed, assets: 'delivery', bonus: 0},
 vip: {enabled: false, movement: 'contract'},
 company: {enabled: false, movement: 'contract'},
 school: {enabled: false, movement: 'contract'},
 sportsTeam: {enabled: false, movement: 'contract'},
 apparelStore: {enabled: false, movement: 'contract'},
 distributor: {enabled: false, movement: 'contract'},
 international: {enabled: false, movement: 'contract'}
};

const queueTarget=i=>({x:CHECKOUT.x+28-i*104,y:CHECKOUT.y+75});
const cashierPosition=()=>({x:CHECKOUT.x+CHECKOUT.w+28,y:CHECKOUT.y+95});
const counterMoneyPoint=()=>({x:CHECKOUT.x+CHECKOUT.w*.56,y:CHECKOUT.y+CHECKOUT.h*.54});
function atCheckout(){return !!S.built.checkout&&S.player.x>=CHECKOUT.x+CHECKOUT.w+12&&S.player.x<=Math.min(2025,CHECKOUT.x+CHECKOUT.w+110)&&S.player.y>=CHECKOUT.y+25&&S.player.y<=CHECKOUT.y+CHECKOUT.h+40;}
function normalizeCustomer(c){
 if(!c.orders)c.orders=[{type:c.type,want:c.want||1,taken:c.taken||0,scanned:c.scanned||0}];
 c.model??=((c.id??0)%5+5)%5;c.registerPlayed??=false;c.orderIndex??=0;c.wait??=0;c.pick??=0;c.scan??=0;refreshCustomer(c);return c;
}
function refreshCustomer(c){c.want=c.orders.reduce((n,o)=>n+o.want,0);c.taken=c.orders.reduce((n,o)=>n+o.taken,0);c.scanned=c.orders.reduce((n,o)=>n+o.scanned,0);}
function orderSupply(product, profile){
 if(!isBuilt(product.id,'display'))return 0;
 if(!product.group)return Infinity;
 if(!isBuilt(product.id,'machine') || (product.group.rack && !isBuilt(product.id,'rack')))return 0;
 const line=S.lines[product.id];
 return profile===BuyerProfiles.online ? line.ready+garmentCount(S.player,product.id) : line.shop;
}
function createOrders(profile=BuyerProfiles.customer){
 if(!profile.enabled)return [];
 const products=[...ProductCatalog.values()].filter(p=>orderSupply(p,profile)>0).map(p=>p.id);
 const count=products.length===1?1:Math.random()<profile.multiOrderChance?Math.min(profile.maxProducts,products.length):1;
 const orders=[];
 while(orders.length<count&&products.length){
  const i=Math.floor(Math.random()*products.length),type=products.splice(i,1)[0];
  const want=profile.minQuantity+Math.floor(Math.random()*(profile.maxQuantity-profile.minQuantity+1));
  const available=orderSupply(ProductCatalog.get(type),profile);
  orders.push({type,want:Math.min(want,available),taken:0,scanned:0});
 }
 return orders;
}
function finishShopping(c){refreshCustomer(c);c.mode=c.taken?'queue':'leave';if(c.taken)c.ticket=S.nextId++;c.pathStamp=null;}
function scanCustomer(c){
 const order=c.orders.find(o=>o.scanned<o.taken);if(!order)return;
 order.scanned++;S.lines[order.type].sold++;const price=ProductCatalog.get(order.type).salePrice;
 CashFlow.sale(c,price);refreshCustomer(c);
 GameEvents.emit('productSold',{product:order.type,quantity:1,value:price,buyer:c.retailVIP?'retailVIP':'customer'});
 if(c.scanned===c.taken){finishRetailVIP(c);if(!c.registerPlayed){GameAudio.register();c.registerPlayed=true;}c.mode='leave';c.paid=true;c.exitWaypoint={...DOOR_FOYER};S.served++;c.pathStamp=null;}
 save();
}

function commonLimit(){
 if(!S.cashier?.active||!S.cashier.variant||originalProgress()<16)return CONFIG.maxCustomers;
 if(workshopNodes.every(n=>packInstalled(n.id)))return CONFIG.demand.complete;
 return Team.eligible(restockID)?CONFIG.demand.advanced:CONFIG.demand.original;
}
function updateCustomers(dt){
 if(!S.built.checkout)return;S.customerTimer-=dt;updateRetailVIP();
 if(S.customerTimer<=0&&S.customers.filter(c=>!c.retailVIP).length<commonLimit()&&PRODUCTS.some(p=>isBuilt(p.id,'display'))){
  const active=new Set(S.customers.map(c=>c.model??c.id%5));let model=null;
  for(let i=0;i<5;i++){const candidate=(S.nextCustomerModel+i)%5;if(!active.has(candidate)&&(S.customerReturnAt[candidate]||0)<=S.playTime){model=candidate;break;}}
  if(model!==null){const orders=createOrders();S.customers.push(normalizeCustomer({id:S.nextId++,model,...DOOR_ENTRY,orders,mode:'enter',path:[],pose:{direction:'down',moving:false,distance:0}}));S.nextCustomerModel=(model+1)%5;S.customerTimer=CONFIG.spawnSeconds;}
 }

 const queue=S.customers.filter(c=>c.mode==='queue').sort((a,b)=>a.ticket-b.ticket);
 for(const c of S.customers){normalizeCustomer(c);
  if(c.mode==='enter'){if(navigate(c,DOOR_FOYER,dt,BuyerProfiles.customer.speed)){c.mode='shop';c.pathStamp=null;}}else if(c.mode==='shop'){
   const order=c.orders[c.orderIndex];if(!order){finishShopping(c);continue;}
   const p=ProductCatalog.get(order.type),site=chooseDisplay(c,p),t={...displayPoint(site)};t.x+=(c.id%3-1)*24;
   if(navigate(c,t,dt,BuyerProfiles.customer.speed)){c.wait+=dt;c.pick+=dt;
    if(displayStock(site)>0&&c.pick>=.4&&order.taken<order.want){setDisplayStock(site,displayStock(site)-1);order.taken++;c.pick=0;c.wait=0;refreshCustomer(c);}
    if(order.taken>=order.want||c.wait>=BuyerProfiles.customer.wait){c.orderIndex++;c.wait=0;c.pick=0;c.pathStamp=null;if(c.orderIndex>=c.orders.length)finishShopping(c);}
   }
  }else if(c.mode==='queue'){
   const i=queue.indexOf(c);if(i<0)continue;const arrived=navigate(c,queueTarget(i),dt,BuyerProfiles.customer.speed);if(arrived){c.pose.direction='right';c.pose.moving=false;}
   if(i===0&&arrived&&((S.cashier?.variant&&S.cashier.active!==false)||atCheckout())){c.scan+=dt;while(c.scan>=CONFIG.scanSeconds&&c.scanned<c.taken){c.scan-=CONFIG.scanSeconds;scanCustomer(c);}}
  }else if(c.mode==='leave'){
   if(c.exitWaypoint){if(navigate(c,c.exitWaypoint,dt,BuyerProfiles.customer.speed)){c.exitWaypoint=null;c.pathStamp=null;}}
   else if(!c.reachedFoyer){if(navigate(c,DOOR_FOYER,dt,BuyerProfiles.customer.speed)){c.reachedFoyer=true;c.pathStamp=null;}}
   else if(navigate(c,DOOR_ENTRY,dt,BuyerProfiles.customer.speed)){c.mode='gone';S.customerReturnAt[c.model]=S.playTime+CONFIG.customerReturnSeconds;save();}
  }
 }
 S.customers=S.customers.filter(c=>c.mode!=='gone');
}

// Retail visits share the original queue and counter. Their bonus is pending counter cash.
function updateRetailVIP(){
 const s=S.commerce,cfg=CONFIG.contracts;
 if(s.vipNext==null){
  if(Workshops.some(g=>g.products.some(([id])=>ContractSystem.eligible(id))))s.vipNext=S.playTime+cfg.vipInterval;
  return;
 }
 if(S.playTime<s.vipNext||S.customers.length>=commonLimit()+(S.cashier?.active?CONFIG.demand.vip:0)||S.customers.some(c=>c.retailVIP))return;
 const options=[...ProductCatalog.values()].filter(p=>orderSupply(p,BuyerProfiles.customer)>0);
 const premium=options.filter(p=>p.group).sort((a,b)=>b.salePrice-a.salePrice);
 if(!premium.length)return;
 const picks=[...premium,...options.filter(p=>!p.group)].slice(0,3);
 const orders=picks.map(p=>({type:p.id,want:Math.min(4,orderSupply(p,BuyerProfiles.customer)),taken:0,scanned:0}));
 S.customers.push(normalizeCustomer({id:S.nextId++,model:5,profile:'vip_buyer',retailVIP:true,
  bonusUntil:S.playTime+cfg.vipWindow,...DOOR_ENTRY,orders,mode:'enter',path:[],
  pose:{direction:'down',moving:false,distance:0}}));
 s.vipNext=S.playTime+cfg.vipInterval;
 save();
}
function finishRetailVIP(c){
 if(!c.retailVIP||c.vipServed)return;
 c.vipServed=true;
 S.commerce.stats.vip++;
 const value=c.orders.reduce((sum,o)=>sum+o.scanned*ProductCatalog.get(o.type).salePrice,0);
 const bonus=c.scanned===c.want && S.playTime<=c.bonusUntil?Math.round(value*CONFIG.contracts.vipBonus/100):0;
 if(bonus)CashFlow.sale(c,bonus);
 GameEvents.emit('vipCustomerServed',{id:c.id,bonus});
}
