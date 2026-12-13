// Run in a disposable browser context after loading index.html with a fresh profile.
function measureFactory(mode,limit=4){
 let seed=18;
 const originalRandom=Math.random;
 Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
 InstallationFX.reset();S=fresh();S.sex=S.player.sex='male';S.money=10000;
 const install=nodes=>{for(const n of nodes){S.built[n.id]=true;S.paid[n.id]=n.price;}};
 const open=i=>Object.assign(S.areas[WorldAreas.definitions[i].id],{ownership:'purchased',unlocked:true,passageOpen:true});
 const at=target=>Object.assign(S.player,{x:target.x,y:target.y});
 const checkout={x:1980,y:490};
 const duration={A:90,one:900,two:900,owned:900,B:900,C:900,stages:900,D:900,E:900,F:720}[mode];
 const initial=mode==='A',commercial=mode==='D',failure=mode==='F';
 const demand=CONFIG.demand;
 const saved={...demand};
 Object.assign(demand,{original:limit,advanced:limit,complete:limit});
 let readyAt=0,peak=0,completed=0,contract,deadline,elapsed=0;
 function tick(){
  InstallationFX.update(.1);elapsed+=.1;S.playTime=elapsed;Finance.update(S);
  updateProduction(.1);updatePacking(.1);updateHelper(.1);Team.update(.1);
  if(!commercial)updateCustomers(.1);
  else ContractSystem.update(.1);
  CashFlow.update(.1);MissionSystem.sync();
  peak=Math.max(peak,S.customers.length);
 }
 try{
  if(initial){
   S.money=550;MissionSystem.start();
   for(const n of NODES.slice(0,4)){
    const pointNow=n.kind==='checkout'?checkout:point(PRODUCTS[0],n.kind);
    const path=findPath(S.player,pointNow);
    if(!path.length)throw Error(n.id);
    while(!navigate(S.player,pointNow,.1,150)&&elapsed<80)tick();
    if(n.kind==='checkout')at(n);
    S.revealed[n.id]=true;
    while(!S.built[n.id]&&elapsed<80){payNode(n,.1);tick();}
    for(let j=0;j<60;j++){tick();interactActor(S.player,.1);}
   }
  }else{
   install(NODES);
   if(mode==='stages')open(1);
   if(['C','D','E'].includes(mode)){open(1);install(workshopNodes);}
   if(commercial||mode==='E'){open(2);install(packingNodes);}
   for(const p of PRODUCTS)Object.assign(S.lines[p.id],{stock:4,rawUnits:9,shop:8,ready:3});
   if(!commercial){
    S.helper=employeeState('helper',actor('female',710,500));
    if(mode!=="one")S.helper2=employeeState('helper2',actor('male',1000,1020));
    if(!["one","two"].includes(mode))S.cashier=employeeState('cashier',{...cashierPosition(),variant:'male'});
   }
   if(mode==='owned')S.areas.original.ownership='purchased';
   MissionSystem.start();
   for(const id of teamIDs)if(Team.eligible(id))Team.pay(id,2000);
   S.finance.current=Finance.period(1);S.money=10000;
   if(failure){
    S.money=0;S.playTime=900;Finance.update(S);S.playTime=1020;Finance.update(S);
    elapsed=1020;
   }
   if(commercial){
    contract=ContractSystem.offer('corporate_buyer');
    S.commerce.buyer={...ContractSystem.visitor(contract.profile,contract.id),...packingNodes[3],id:contract.id,phase:'wait'};
    at(packingNodes[3]);ContractSystem.respond(contract,true);deadline=contract.duration;
    for(const item of contract.items)S.lines[item.id].quantityLevel=3;
   }
  }
  if(!commercial)at(checkout);
  const start=elapsed;
  let stage=0;
  while(elapsed-start<duration){
   if(mode==='stages'&&stage<workshopNodes.length&&elapsed>=stage*75){
    const n=workshopNodes[stage++];
    if(!Economy.post(S,'equipment',-n.price,n.id))throw Error(n.id);
    install([n]);
    for(const id of teamIDs)if(!S[id]&&Team.eligible(id))Team.pay(id,2000);
   }
   tick();
   if(commercial){
    if(ContractSystem.ready(contract)){
     readyAt||=elapsed;
     navigate(S.player,distribution.buyers.pickup,.1,150);
    }
    if(contract.paid||contract.status==='expired'){completed=S.commerce.stats.completed;break;}
   }
   if(failure&&S.finance.bills.length){
    for(const bill of [...S.finance.bills])if(S.money>=bill.amount)Finance.settle([bill.id]);
    if(!S.finance.bills.length)break;
   }
  }
  const f=S.finance,m=f.reports[0]&&!failure?f.reports[0]:f.current;
  return {mode,time:Math.round(elapsed),income:m.income,expenses:m.expenses,profit:m.profit,peak,served:S.served,
   pending:f.bills.length,completed,deadline,readyAt,qty:contract?.count,stock:contract?.items,advanced:Workshops.map(g=>workshopTotal(g,'sold'))};
 }finally{Math.random=originalRandom;Object.assign(demand,saved);}
}
