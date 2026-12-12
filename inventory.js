'use strict';

const emptyBag=()=>({type:null,qty:0});

const clearBag=b=>{b.type=null;b.qty=0;if(b.counts)b.counts={};};

// Clothing quantities are stored per product; the cargo array keeps collection order.
function garmentCounts(a){
 const bag=a.clothes;
 if(bag.counts)return Object.fromEntries(Object.entries(bag.counts).filter(([id,n])=>ProductCatalog.has(id)&&n>0));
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
function rollCounts(a){const b=a.rolls;return b.counts?Object.fromEntries(Object.entries(b.counts).filter(([id,n])=>ProductCatalog.has(id)&&n>0)):b.qty>0&&b.type?{[b.type]:b.qty}:{};}
function rollCount(a,type){return rollCounts(a)[type]||0;}
function syncRolls(a,counts=rollCounts(a)){a.rolls.counts=Object.fromEntries(Object.entries(counts).filter(([,n])=>n>0));a.rolls.qty=Object.values(a.rolls.counts).reduce((n,v)=>n+v,0);a.rolls.type=Object.keys(a.rolls.counts)[0]||null;}
function addRoll(a,type){const counts=rollCounts(a);counts[type]=(counts[type]||0)+1;syncRolls(a,counts);a.cargo.push({kind:'roll',type});}
function takeRoll(a,type){const counts=rollCounts(a);if(!counts[type])return false;a.cargo=cargoItems(a);counts[type]--;removeCargo(a,'roll',type);syncRolls(a,counts);return true;}
function garmentDemand(type){const p=ProductCatalog.get(type);return displaySites(p).reduce((n,site)=>n+displayCapacity(site)-displayStock(site),0)-helpers().reduce((n,h)=>n+garmentCount(h,type),0);}
function interactActor(a,dt){
 syncClothes(a);syncRolls(a);a.cargo=cargoItems(a);a.cooldown=(a.cooldown||0)-dt;if(a.cooldown>0)return;
 let best=null,dist=66;
 const consider=(p,kind,target,site=null)=>{if(a!==S.player&&a.workTarget&&(a.workTarget.type!==p.id||a.workTarget.kind!==kind||(site&&a.workTarget.siteId!==site.id)))return;const d=distance(a,target);if(d<dist&&d<(target.radius??66)){best={p,kind,site};dist=d;}};
 for(const p of PRODUCTS){for(const kind of ['rack','machine'])if(isBuilt(p.id,kind))consider(p,kind,point(p,kind));for(const site of displaySites(p))consider(p,'display',displayPoint(site),site);}
 if(!best)return;const {p,kind,site}=best,l=S.lines[p.id],cap=capacity(a);let changed=false;
 if(kind==='rack'&&a!==S.player&&a.workTarget?.returningRoll){if(takeRoll(a,p.id)){l.stock++;a.cooldown=.32;}return;}
 if(kind==='rack'&&carryCount(a)<cap&&l.stock>0){addRoll(a,p.id);l.stock--;l.collected++;changed=true;if(a===S.player)burst(p.rack.x+p.rack.w/2,p.rack.y+p.rack.h-24,p.color);}
 if(kind==='machine'){
  if(a!==S.player&&a.workTarget?.returning){if(garmentCount(a,p.id)>0&&l.ready<machineCapacity(p.id)){takeGarment(a,p.id);l.ready++;a.cooldown=.32;}return;}
  const material = Object.keys(p.materials)[0], units = p.transport.rollUnits;
  if(rollCount(a,p.id)>0&&l.rawUnits+units<=p.recipe.capacity.input[material]){takeRoll(a,p.id);l.rawUnits+=units;changed=true;}
  if(l.ready>0&&a.clothes.qty<cap&&(a===S.player||garmentDemand(p.id)>0)){
   if(carryCount(a)>=cap&&a.rolls.qty){const type=a.cargo.find(e=>e.kind==='roll').type;S.lines[type].stock++;takeRoll(a,type);}
   if(carryCount(a)<cap){addGarment(a,p.id);l.ready--;changed=true;if(a===S.player)fly('item',p.machine.x+p.machine.w*.65,p.machine.y+p.machine.h*.63,a.x,a.y-50,p.id);}
  }
 }
 if(kind==='display'&&garmentCount(a,p.id)>0&&displayStock(site)<displayCapacity(site)){takeGarment(a,p.id);setDisplayStock(site,displayStock(site)+1);changed=true;}
 if(changed){a.cooldown=.32;if(a===S.player)sound(560,.04);}
}
function returnRolls(a=S.player){if(!a.rolls.qty)return;for(const [type,n]of Object.entries(rollCounts(a)))S.lines[type].stock+=n;clearBag(a.rolls);a.cargo=cargoItems(a);toast('Rolos devolvidos aos seus estoques');save();}
