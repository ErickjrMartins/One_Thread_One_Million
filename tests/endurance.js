// Disposable Chromium profile only. Call startEndurance(), then runMonth() eight times.
function startEndurance(){
 Intro.finish();document.querySelector('[data-sex]').click();audioOn=false;paused=true;
 let seed=909;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
 for(const area of WorldAreas.expansions)Object.assign(S.areas[area.id],{ownership:'purchased',unlocked:true,passageOpen:true});
 for(const n of [...NODES,...workshopNodes,...packingNodes]){S.built[n.id]=true;S.paid[n.id]=n.price;}
 for(const p of PRODUCTS)Object.assign(S.lines[p.id],{stock:4,shop:8,ready:3,rawUnits:9});
 S.money=25000;
 S.helper=employeeState('helper',actor('female',700,500));
 S.helper2=employeeState('helper2',actor('male',1000,1020));
 S.cashier=employeeState('cashier',{...cashierPosition(),variant:'male'});
 for(const id of teamIDs)Team.pay(id,2000);
 Object.assign(S.player,{x:1980,y:490});
 S.revealed.helper=S.revealed.helper2=S.revealed.cashier=true;
 MissionSystem.dirty=true;MissionSystem.sync(true);
}
function runMonth(){
 const until=Finance.due(S);let peak=0,steps=0;
 paused=false;
 while(S.playTime<until){
  if(++steps>19000||paused)throw Error('simulation stopped '+S.playTime);
  if(Camera.active)Camera.update(2.4);
  update(.05);
  peak=Math.max(peak,S.customers.length);
  if(steps%100===0){
   if(S.money<0||effects.length>96||peak>5)throw Error('limit');
   for(const l of Object.values(S.lines))if(Math.min(l.ready,l.shop,l.stock,l.rawUnits)<0)throw Error('stock');
   for(const id of teamIDs)if(!valid(S[id].x,S[id].y))throw Error(id);
  }
 }
 paused=true;save();
 SaveBackup.validate(S);
 const before=S.money;S=SaveSystem.load();
 if(!S||S.money!==before)throw Error('reload');
 draw();
 return {time:S.playTime,month:S.goals.month,served:S.served,peak,vip:S.commerce.stats.vip,
  records:S.commerce.records.length,ledger:S.finance.ledger.length,bytes:localStorage.getItem(SAVE_KEY).length,
  pending:S.finance.bills.length,money:S.money,income:S.finance.reports[0].income,cost:S.finance.reports[0].expenses};
}
