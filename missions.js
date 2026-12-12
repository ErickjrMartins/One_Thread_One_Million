'use strict';

const commercialCredits=['clothingSale','premiumSale','vip','onlineOrder','contract'];
const GoalConfig={
 tiers:[100,400,1000],exclusive:100,monthly:25,bonus:200,
 chapters:[
  [['rack',1,30],['machine',1,50],['made',10,75],['display',1,50],['checkout',1,75],['sold',10,100]],
  [['helper',1,100],['helper2',1,150],['cashier',1,150],['lines',3,200],['sold',100,300],['original',16,500]],
  [['advanced',1,500],['printer',1,200],['prints',20,250],['shoe',1,300],['shoes',30,400],['bag',1,300],['bags',20,400],['workshop',9,750]],
  [['distribution',1,500],['packing',1,500],['boxes',10,300],['contracts',1,750],['contracts',5,1000],['vip',5,500]],
  [['months',1,100],['rent',1,100],['wages',5,300],['owner',1,1000],['expansions',2,1500],['revenue',100000,2500]]
 ],
 special:[['buyers',3,300],['premium',100,250],['shoeSales',50,200],['boxes',25,250],['vip',10,250],['profit',1,100],['settled',1,100]],
 medals:{
  made:[100,1000,10000],prints:[50,250,1000],shoes:[50,250,1000],bags:[50,250,1000],
  sold:[100,1000,10000],contracts:[5,25,100],delivery:[10,50,200],vip:[10,50,200],
  revenue:[10000,100000,1000000],wages:[5,20,50],profit:[5,20,50]
 },
 trophies:{sold:1,staff:1,original:16,areas:1,workshop:9,central:4,contracts:1,vip:1,owner:1,areasBoth:2,max:8,master:44}
};

function goal(section,metric,target,reward,group='',level=''){
 const id=[section,group,metric,target].join('.');
 return {section,metric,target,reward,group,level,id,progress:0,state:'locked'};
}
const AchievementSystem={
 create(){
  const list=[];
  for(const [key,targets] of Object.entries(GoalConfig.medals))
   targets.forEach((n,i)=>list.push(goal('awards',key,n,GoalConfig.tiers[i],i+1,['bronze','silver','gold'][i])));
  for(const [key,n] of Object.entries(GoalConfig.trophies))
   list.push(goal('awards',key,n,GoalConfig.exclusive,'unique'));
  return list;
 },
 update(data,stats,silent){
  let count=0;
  for(const item of data.awards){
   if(item.metric==='master')stats.master=count;
   MissionSystem.advance(item,stats[item.metric],true,silent);
   if(item.state==='done'||item.state==='claimed')count++;
  }
  data.unlocked=count;
 }
};

function goalStats(data){
 const f=S.finance,c=S.commerce.stats,lines=Object.values(S.lines);
 const installed=id=>isInstalled(EquipmentCatalog.get(id))&&!InstallationFX.active.has(id);
 const count=nodes=>nodes.filter(n=>installed(n.id)).length;
 const sum=(items,key)=>items.reduce((n,l)=>n+(l[key]||0),0);
 const family=(i,key='produced')=>sum(Workshops[i].products.map(([id])=>S.lines[id]),key);
 const staff=Finance.staff(S),paidMonths=new Set(staff.flatMap(e=>(e.history||[]).map(b=>b.month)));
 for(const b of f.bills)if(b.type==='salary')paidMonths.delete(b.month);
 const owner=Number(S.areas.original.ownership==='purchased');
 const areas=WorldAreas.expansions.filter(a=>S.areas[a.id].ownership==='purchased').length;
 const workshop=count(workshopNodes),central=count(packingNodes);
 const max=[...PRODUCTS,...Workshops].filter(p=>{
  const l=S.lines[p.id];
  return installed(p.machineId||p.machine)&&l.speedLevel>=3&&l.quantityLevel>=3&&(!p.products||l.storageLevel>=3);
 }).length;
 return {...data.counters,...teamStats(data,staff),seconds:Math.floor(S.playTime),rolls:sum(lines,'collected'),made:sum(lines,'produced'),sold:sum(lines,'sold'),
  rack:+installed('skirt_rack'),machine:+installed('skirt_machine'),display:+installed('skirt_display'),checkout:+installed('checkout'),
  lines:PRODUCTS.filter(p=>installed(p.id+'_display')).length,original:originalProgress(),
  helper:+!!S.helper,helper2:+!!S.helper2,cashier:+!!S.cashier,staff:staff.length,
  advanced:+S.areas['advanced-production'].unlocked,distribution:+S.areas[distribution.id].unlocked,
  printer:+installed('printer'),shoe:+installed('shoe-machine'),bag:+installed('bag-machine'),packing:+installed('packing'),
  prints:family(0),shoes:family(1),bags:family(2),premium:family(0)+family(1)+family(2),shoeSales:family(1,'sold'),
  workshop,central,areas,areasBoth:areas,expansions:+(workshop===9)+(central===4),max,
  boxes:S.packing.sequence-1,contracts:c.completed,vip:c.vip,buyers:data.buyers.length,
  months:f.stats.months,rent:+!!(owner||f.stats.rent),owner,wages:paidMonths.size,
  settled:+(f.stats.settled>0&&!f.bills.length)};
}

function initialGoals(){
 const f=S.finance,periods=[...f.reports,f.current];
 // Use only supported receipts. The ledger and reports overlap.
 const received=type=>Math.max(f.recent.reduce((n,t)=>n+(t.type===type?t.amount:0),0),type==='contract'?S.commerce.stats.revenue:0,
  periods.reduce((n,p)=>n+(p.categories[type]||0),0),
  f.ledger.reduce((n,t)=>n+(t.type===type?t.amount:0),0));
 const counters={revenue:cents(commercialCredits.reduce((n,k)=>n+received(k),0)),
  profit:Math.max(+(f.stats.bestProfit>0),f.reports.filter(p=>p.profit>0).length),
  delivery:Math.max(...[f.recent,f.ledger].map(list=>list.filter(t=>t.type==='onlineOrder').length)),restock:0,walk:0,cash:0};
 return {counters,buyers:[...new Set(S.commerce.records.filter(c=>c.paid).map(c=>c.profile))],
  main:GoalConfig.chapters.flatMap((rows,i)=>rows.map(row=>goal('main',...row,i+1))),
  special:GoalConfig.special.map(row=>goal('special',...row)),awards:AchievementSystem.create(),
  monthly:[],pending:[],month:0,lastDelivery:0,lastCredit:f.sequence-1,lastClose:f.cycle.month-1};
}

const MissionSystem={
 dirty:false,
 start(){
  if(S.goals)return;
  const data=S.goals=initialGoals();
  appendTeamGoals(data);
  this.renew(data,goalStats(data));
  this.dirty=true;this.sync(true);
 },
 walk(distance){
  const c=S.goals.counters;
  c.walk+=distance;
  if(this.second!==Math.floor(S.playTime)){
   this.second=Math.floor(S.playTime);this.dirty=true;
  }
 },
 observe(type,event){
  if(!S.sex||/^(achievement|mission)/.test(type))return;
  if(!S.goals){this.start();if(type!=="orderDelivered"&&type!=="restocked")return;}
  const d=S.goals,c=d.counters;
  this.dirty=true;
  if(type==='orderDelivered'&&event.id>d.lastDelivery){
   d.lastDelivery=event.id;c.delivery++;
  }
  if(type==="restocked")c.restock+=event.quantity||1;
  if(type==="productProduced"&&event.source==="automation"&&ProductCatalog.get(event.product)?.group)c.autoProduction=1;
  if(type==="packageStored"&&event.worker===dispatchID)c.logistics=(c.logistics||0)+1;
  if(type==='revenueCollected'&&event.id>d.lastCredit){
   d.lastCredit=event.id;c.revenue=cents(c.revenue+event.amount);
   if(['clothingSale','premiumSale','vip'].includes(event.type))c.cash=cents(c.cash+event.amount);
  }
  if(type==='contractCompleted'){
   const profile=ContractSystem.find(event.id)?.profile;
   if(profile&&!d.buyers.includes(profile))d.buyers.push(profile);
  }
  if(type==='financeCycleCompleted'&&event.month>d.lastClose){
   d.lastClose=event.month;if(event.profit>0)c.profit++;
   this.sync();
  }
 },
 renew(d,s){
  const prior=d.monthly;
  for(const row of prior){
   if(row.state==='done')d.pending.push(row);
   else if(row.state!=='claimed')row.state='expired';
  }
  if(d.bonus?.state==='done')d.pending.push(d.bonus);
  d.expired=prior.filter(r=>r.state==='expired');
  d.month=S.finance.cycle.month;
  const pool=[];
  const scale=1+Math.min(2,s.lines+Finance.staff(S).filter(e=>e.active).length+S.lines.skirt.quantityLevel);
  const add=(key,n)=>pool.push([key,n]);
  if(s.rack)add('rolls',scale);
  if(s.machine&&s.display&&s.checkout){
   add('made',5*scale);add('sold',3*scale);add('restock',3*scale);add('cash',20*scale);
   if(S.delivery?.mode==='wait'&&S.delivery.waitRemaining>25&&S.delivery.orders.every(o=>garmentCount(S.player,o.type)>=o.want-o.delivered))add('delivery',1);
   if(s.advanced&&Workshops.some(g=>ContractSystem.eligible(g.id)))add('premium',scale);
   if(s.distribution&&s.central===4){
    if(S.packing.output.length<packLimit('output')||S.packing.stored.length<packLimit('stored'))add('boxes',1);
    if(S.commerce.records.some(c=>ContractSystem.ready(c)))add('contracts',1);
   }
  }
  // Prefer activities absent last month and reduce targets after a slow month.
  const last=key=>prior.find(r=>r.metric===key);
  const rotated=pool.splice(0,d.month%Math.max(1,pool.length));
  pool.push(...rotated);
  pool.sort(([a],[b])=>+!!last(a)-+!!last(b));
  if(pool.length<4){
   if(!s.rack&&S.money>=NODES[0].price-(S.paid.skirt_rack||0))add('rack',1);
   add('walk',500);add('seconds',60);
   add(d.month%2?'visit':'south',1);add(d.month%2?'south':'visit',1);
  }
  d.monthly=pool.slice(0,4).map(([key,n])=>{
   if(last(key)?.state==='expired')n=Math.max(1,Math.ceil(n/2));
   return {...goal('monthly',key,n,GoalConfig.monthly,d.month),base:s[key]||0,deadline:Finance.due(S),state:'active'};
  });
  d.bonus=goal('monthly','bonus',4,GoalConfig.bonus,d.month);
  if(prior.length&&typeof GoalUI!=='undefined')GoalUI.notify();
 },
 advance(row,value,allowed,silent){
  if(['done','claimed'].includes(row.state))return;
  row.progress=Math.min(row.target,Math.max(row.progress,Math.floor(value||0)));
  if(row.progress<row.target){
   if(row.section==='awards'){row.state='locked';return;}
   row.state=!allowed?'locked':row.progress?'active':'available';return;
  }
  row.state='done';
  if(silent)return;
  GameEvents.emit(row.section==='awards'?'achievementUnlocked':'missionCompleted',{id:row.id});
  if(typeof GoalUI!=='undefined')GoalUI.notify(row);
 },
 sync(silent=false){
  if(!S.goals)return this.start();
  if(!this.dirty)return;
  this.dirty=false;
  const d=S.goals,s=goalStats(d);
  const requires={...Object.fromEntries(teamIDs.map(id=>[id,Team.eligible(id)])),training:teamIDs.some(id=>S[id]),lines:s.checkout,original:s.checkout,expansions:s.advanced,helper:helperAvailable(),helper2:helper2Available(),cashier:cashierAvailable(),
   advanced:s.original===16,machine:s.rack,made:s.machine,display:s.machine,checkout:s.display,sold:s.checkout,
   printer:s.advanced,prints:s.printer,shoe:s.advanced,shoes:s.shoe,bag:s.advanced,bags:s.bag,
   workshop:s.advanced,distribution:s.advanced,packing:s.distribution,boxes:s.packing,contracts:s.central===4,
   buyers:s.central===4,premium:s.printer||s.shoe||s.bag,shoeSales:s.shoe,vip:s.printer||s.shoe||s.bag,
   wages:s.staff,settled:S.finance.bills.length||s.settled};
  for(const row of [...d.main,...d.special])this.advance(row,s[row.metric],requires[row.metric]??true,silent);
  AchievementSystem.update(d,s,silent);
  s.visit=+(S.player.x<400);s.south=+(S.player.y>800);
  for(const r of d.monthly)this.advance(r,s[r.metric]-r.base,true,silent);
  this.advance(d.bonus,d.monthly.filter(r=>['done','claimed'].includes(r.state)).length,true,silent);
  if(d.month!==S.finance.cycle.month)this.renew(d,s);
  d.available=this.all().filter(r=>r.state==='done').length;
 },
 all(){
  const d=S.goals;
  return [...d.main,...d.special,...d.monthly,d.bonus,...d.pending,...d.awards];
 },
 claim(id){
  const rows=this.all().filter(r=>r.state==='done'&&(id===undefined||id===r.id));
  if(!rows.length||!SaveSystem.writable)return false;
  const before=JSON.stringify(S);
  for(const r of rows){
   const kind=r.section==='awards'?'achievement':'mission';
   if(!Economy.claimReward(kind+'Reward',r.id,r.reward)){S=JSON.parse(before);return false;}
   r.state='claimed';
  }
  S.goals.pending=S.goals.pending.filter(r=>r.state==='done');
  S.goals.available-=rows.length;
  if(!save()){S=JSON.parse(before);return false;}
  for(const r of rows)GameEvents.emit(r.section==='awards'?'achievementRewardClaimed':'missionRewardClaimed',{id:r.id,amount:r.reward});
  return true;
 }
};
