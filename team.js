'use strict';

const teamIDs=Object.keys(CONFIG.team.roles);
const [operatorID,restockID,packerID,dispatchID]=teamIDs;
for(const [id,[name,person,price,salary,base,area,x]] of Object.entries(CONFIG.team.roles)){
 const room=WorldAreas.definitions[area];
 EmployeeRoles[id]={id,role:id,area:room.id,name,person,price,salary,base,x:room.bounds.x+x,y:1010};
}

const Team={
 restore(state){
  for(const id of teamIDs){
   const e=state[id];if(!e)continue;
   e.path=[];e.pathStamp=null;e.retry=0;
   if(e.load){
    const t=e.load;
    if(!EquipmentCatalog.has(t.from)||!EquipmentCatalog.has(t.to)){
     if(t.kind==='box'){state.packing.output.push(...e.packages);e.packages=[];}
     else if(t.kind==='feed'&&t.key!=='shirt')state.lines[t.key].stock+=t.qty;
     else state.packing.returns[t.key]=(state.packing.returns[t.key]||0)+t.qty;
     e.task=e.load=null;
    }else e.task={...t,owner:id,phase:'carry'};
   }
   else e.task=null;
  }
  if(state.goals)appendTeamGoals(state.goals);
 },
 eligible(id){
  const area=S.areas[EmployeeRoles[id].area];
  if(!area.unlocked||area.ownership!=='purchased')return false;
  if(id===operatorID)return Workshops.some(g=>packInstalled(g.machine)&&packInstalled(g.rack||'shirt_machine'));
  if(id===restockID)return Workshops.some(g=>g.products.some(p=>packInstalled(p[3])));
  return packInstalled('packing')&&packInstalled(id===packerID?'empty-boxes':'dispatch');
 },
 pay(id,amount){
  if(!teamIDs.includes(id)||S[id]||!this.eligible(id)||!Number.isFinite(amount))return false;
  const r=EmployeeRoles[id],paid=S.paid[id]||0,n=Math.min(amount,r.price-paid,S.money);
  if(n<=0||!Economy.post(S,'hiring',-n,id))return false;
  S.paid[id]=Math.min(r.price,paid+n);
  if(S.paid[id]>=r.price){
   S[id]=employeeState(id,{...actor(null,r.x,r.y),level:1,paused:false,cursor:0,activity:'idle'});
   GameEvents.emit('employeeHired',{id,price:r.price,source:'manual'});
   save();
  }
  return true;
 },
 upgrade(id){
  const e=S[id],cost=CONFIG.team.prices[e?.level-1];
  if(!teamIDs.includes(id)||!cost||!Economy.post(S,'upgrade',-cost,id))return false;
  e.level++;GameEvents.emit('employeeUpgraded',{id,level:e.level,source:'manual'});save();return true;
 },
 capacity(e){return CONFIG.team.capacities[e.level-1];},
 speed(e){return EmployeeRoles[e.id].base*CONFIG.team.rates[e.level-1];},
 target(){
  if(S.commerce.priority)return ContractSystem.target();
  const p=S.packing;
  return p.autoBatch&&p.selection?{need:{[p.selection]:CONFIG.packaging.units},size:CONFIG.packaging.units}:null;
 },
 room(key){
  const display=equipmentFor(ProductCatalog.get(key),'display');
  if(!display||!packInstalled(display.id))return 0;
  return displayCapacity(display)-display.group.products.reduce((n,[id,,,site])=>n+(site===display.id?S.lines[id].shop:0),0);
 },
 // A lease protects a pickup from colleagues. Manual transfers always take precedence.
 free(key,e){
  let n=S.lines[key].ready;
  for(const id of teamIDs){
   const t=S[id]?.task;
   if(S[id]!==e&&t?.phase==='fetch'&&t.key===key&&t.from===ProductCatalog.get(key).machineId)n-=t.qty;
  }
  return Math.max(0,n);
 },
 limit(e,t,pickup){
  const p=S.packing,key=t.key,l=S.lines[key],cap=this.capacity(e);
  if(!packInstalled(t.from)||!packInstalled(t.to))return 0;
  if(t.kind==='box')return Math.min(Math.floor(cap/2),packLimit('stored')-p.stored.length,pickup?p.output.length:Infinity);
  if(t.kind==='empty')return this.target()&&!p.input.empty_box&&(!pickup||p.empty)?1:0;
  if(t.kind==='feed'){
   const group=EquipmentCatalog.get(t.to).group,line=S.lines[group.id];
   const space=Math.min(...Object.keys(group.inputs).map(k=>CONFIG.workshop.storage[line.storageLevel]-(line.inputs[k]||0)));
   const raw=group.rack?line.stock:this.free(key,e)-Math.max(0,CONFIG.team.shirtReserve-l.shop);
   return Math.min(cap,space,pickup?raw:Infinity);
  }
  const target=this.target(),need=(target?.need[key]||0)-(p.input[key]||0);
  const minimum=Math.max(0,CONFIG.team.retailReserve[S.priorityMode]-l.shop);
  if(t.kind==='stock'){
   const held=need>0?Math.min(need,Math.max(0,l.ready-minimum)):0;
   return Math.min(cap,this.room(key),pickup?this.free(key,e)-held:Infinity);
  }
  if(p.selection&&p.selection!==key)return 0;
  if(!target||t.order!==(target.c?.id||p.selection)||need<=0||!p.input.empty_box)return 0;
  const reserve=isBuilt(key,'display')?minimum:0;
  return Math.min(cap,need,target.size-packageCount(depositedGoods()),pickup?this.free(key,e)-reserve:Infinity);
 },
 plan(e){
  const options=[],p=S.packing;
  function add(kind,key,from,to,rank=0,order=null){
   const t={kind,key,from,to,rank,order,owner:e.id,phase:'fetch',expires:S.playTime+CONFIG.team.lease};
   t.qty=Team.limit(e,t,true);
   if(t.qty>0)options.push(t);
  }
  if(e.id===operatorID){
   for(const g of Workshops){
    const recipe=S.lines[g.id].selection||g.id;
    add('feed',g.rack?g.id:'shirt',g.rack||'shirt_machine',g.machine,
     S.priorityMode==='commercial'&&this.target()?.need[recipe]?1:0);
   }
  }else if(e.id===restockID){
   for(const g of Workshops)for(const [id,,,site] of g.products)add('stock',id,g.machine,site,!S.lines[id].shop?1:0);
  }else if(e.id===packerID){
   const target=this.target();
   if(!target||p.output.length>=packLimit('output'))return null;
   if(!p.input.empty_box)add('empty','empty_box','empty-boxes','packing');
   else for(const key of Object.keys(target.need))add('goods',key,ProductCatalog.get(key).machineId,'packing',0,target.c?.id||p.selection);
  }else add('box','sealed_box','packing','dispatch');
  if(!options.length)return null;
  const cycle=options.slice(e.cursor%options.length).concat(options.slice(0,e.cursor%options.length));
  const chosen=e.cursor%3===2?cycle[0]:cycle.sort((a,b)=>b.rank-a.rank)[0];
  e.cursor++;return chosen;
 },
 pickup(e,t){
  const n=Math.min(t.qty,this.limit(e,t,true));
  if(!(n>0))return false;
  const p=S.packing;
  if(t.kind==='box'){
   for(const box of p.output.slice(0,n))movePackage(p.output,e.packages,box.id,'carried');
   if(!e.packages.length)return false;
  }else if(t.kind==='empty')p.empty--;
  else if(t.kind==='feed'&&t.key!=='shirt')S.lines[t.key].stock-=n;
  else S.lines[t.key].ready-=n;
  e.load={...t,qty:n,phase:'carry'};delete e.load.expires;
  e.task={...e.load};
  return true;
 },
 deposit(e,t){
  const p=S.packing,k=t.key;
  let n=Math.min(t.qty,this.limit(e,t,false));
  if(t.kind==='goods'&&!(n>0)){
   // An order may have changed while crossing the factory. Use the existing returns tray.
   p.returns[k]=(p.returns[k]||0)+t.qty;
   e.load=null;return true;
  }
  if(t.kind==='empty'&&!(n>0)){
   p.returns.empty_box=(p.returns.empty_box||0)+1;e.load=null;return true;
  }
  if(!(n>0))return false;
  if(t.kind==='box'){
   for(const box of e.packages.slice(0,n)){
    if(!movePackage(e.packages,p.stored,box.id,'available'))return false;
    ContractSystem.reserve(ContractSystem.find(box.destination||S.commerce.priority),box);
    delete box.destination;
    GameEvents.emit('packageStored',{id:box.id,source:'automation',worker:e.id});
   }
  }else if(t.kind==='feed'){
   const g=EquipmentCatalog.get(t.to).group,line=S.lines[g.id];
   for(const [key,v] of Object.entries(g.inputs))line.inputs[key]=(line.inputs[key]||0)+v*n;
   line.automaticInputs=(line.automaticInputs||0)+n;
  }else if(t.kind==='stock'){
   S.lines[k].shop+=n;
   GameEvents.emit('restocked',{source:'automation',worker:e.id,quantity:n,product:k});
  }else{
   p.input[k]=(p.input[k]||0)+n;p.automated=true;
   if(t.kind==='goods')p.inputOrder=S.commerce.priority;
  }
  GameEvents.emit('workerTransferred',{source:'automation',worker:e.id,kind:t.kind,key:k,quantity:n});
  t.qty-=n;e.load=t.qty?{...t}:null;return !e.load;
 },
 release(e){
  e.task=null;e.path=[];e.pathStamp=null;setPose(e,0,0);
 },
 step(e,dt){
  if(!e.active||e.paused){
   if(e.task)this.release(e);
   e.activity=e.active?'paused':'suspended';return;
  }
  if(e.retry>S.playTime)return;
  if(!e.task)e.task=e.load?{...e.load}:this.plan(e);
  const t=e.task;
  if(!t){e.activity='idle';e.retry=S.playTime+.6;return;}
  const fetch=t.phase==='fetch';
  if(fetch&&S.playTime>=t.expires){this.release(e);return;}
  const site=EquipmentCatalog.get(fetch?t.from:t.to);
  const point=fetch&&t.kind==='box'?packingOutput:site.interaction;
  e.activity=fetch?'fetch':'carry';
  if(!e.path?.length&&e.routeAfter>S.playTime)return;
  if(!navigate(e,point,dt,this.speed(e))){
   if(!e.path?.length){this.release(e);e.routeAfter=e.retry=S.playTime+1;}
   return;
  }
  e.retry=S.playTime+.35;e.action=S.playTime;e.activity=t.kind;
  if(fetch){
   if(!this.pickup(e,t))this.release(e);
  }else if(this.deposit(e,t))this.release(e);
  else e.activity='waiting';
 },
 update(dt){
  for(const id of teamIDs){
   const r=EmployeeRoles[id];
   if(S[id])this.step(S[id],dt);
   else if(distance(S.player,r)<54&&this.eligible(id)){
    if(S.hiringConsent==='skip:'+id)continue;
    if(S.areas.original.pending)continue;
    if(S.hiringConsent!==id){
     if(typeof offerTeamHire==='function')offerTeamHire(r);
    }else this.pay(id,dt*CONFIG.payRate);
   }else if(S.hiringConsent===id||S.hiringConsent==="skip:"+id){S.hiringConsent=null;save();}
  }
 }
};

const teamGoals=[...teamIDs.map(id=>[id,1,150]),['training',1,100],['allStaff',7,400]];
function appendTeamGoals(d){
 for(const [k,n,value] of teamGoals)if(!d.main.some(r=>r.metric===k))d.main.push(goal('main',k,n,value,6));
 for(const [k,n] of Object.entries({fullTeam:7,autoProduction:1,logistics:10,automation:4}))
  if(!d.awards.some(r=>r.metric===k))d.awards.push(goal('awards',k,n,GoalConfig.exclusive,'unique'));
}
function teamStats(data,staff){
 const workers=teamIDs.map(id=>S[id]).filter(Boolean);
 return {...Object.fromEntries(teamIDs.map(id=>[id,+!!S[id]])),training:+workers.some(e=>e.level>1),
  allStaff:staff.length,fullTeam:staff.length,automation:workers.filter(e=>e.level===5).length,
  autoProduction:data.counters.autoProduction||0,logistics:data.counters.logistics||0};
}
