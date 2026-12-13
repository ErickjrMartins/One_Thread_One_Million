// Accelerated scripted route. Run after start-route.js in a fresh browser profile.
function runRoute(){
 openingRun(3);paused=false;
 let seed=303,checkpoint=0;
 const random=Math.random,report={};
 Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
 const cash={x:1980,y:490};
 function travel(target,limit,done){
  const end=S.playTime+limit;
  while(S.playTime<end&&!done()){
   if(Camera.active){Camera.update(2.4);continue;}
   if(paused){
    if(S.sellerSelectionPending)document.querySelector('[data-seller]').click();
    else if(!document.getElementById('adScreen').classList.contains('hidden'))Ads.close();
    else throw Error('pause');
   }
   navigate(S.player,target,.1,speed(S.player));update(.1);
   if(S.goals.available&&S.playTime>checkpoint){MissionSystem.claim();checkpoint=S.playTime+5;}
  }
 }
 function shop(p){
  const l=S.lines[p.id];
  if(!S.built[p.id+'_rack'])return;
  if(!S.built[p.machineId]&&l.collected){returnRolls();return;}
  if(!l.rawUnits&&!l.ready&&!S.player.clothes.qty){
   if(S.player.rolls.qty&&!rollCount(S.player,p.id))returnRolls();
   travel(point(p,'rack'),18,()=>carryCount(S.player)>=capacity(S.player));
  }
  if(S.built[p.machineId]&&!S.player.clothes.qty)travel(point(p,'machine'),22,()=>S.player.clothes.qty>=3);
  for(const item of PRODUCTS)if(S.built[item.id+'_display']&&garmentCount(S.player,item.id))
   travel(point(item,'display'),20,()=>!garmentCount(S.player,item.id));
 }
 try{
  for(let i=0;i<400&&S.playTime<19800;i++){
   const n=nextNode();
   if(!S.helper&&helperAvailable()&&S.money<150){shop(PRODUCTS[i%2]);travel(cash,18,()=>false);continue;}
   if(n&&S.revealed[n.id]&&S.money>0&&!(n.id==='shirt_rack'&&!S.helper))travel(n,25,()=>S.built[n.id]||S.money===0);
   if(!S.helper&&helperAvailable()&&S.money>=150)travel(helperNode(),30,()=>!!S.helper);
   if(!S.helper2&&helper2Available()&&S.money>=250)travel(helper2Node(),30,()=>!!S.helper2);
   if(!S.cashier&&cashierAvailable()&&S.money>=250)travel(cashierNode(),30,()=>!!S.cashier);
   if(!S.helper||n&&n.kind!=='rack'&&n.type&&!S.revealed[n.id])shop(n?.type&&S.built[n.type+'_rack']?ProductCatalog.get(n.type):PRODUCTS[0]);
   if(!S.helper&&S.money<100&&S.built.jeans_display)shop(PRODUCTS[i%2]);
   if(n?.kind==='rack'&&S.built.checkout){
    const prev=ProductCatalog.get(ProductCatalog.get(n.type).unlock.previousProduct);
    if(prev&&S.lines[prev.id].sold<5)shop(prev);
   }
   if(!nextNode()&&originalProgress()===16){
    report.store??=Math.round(S.playTime);
    const area=WorldAreas.expansions.find(a=>!S.areas[a.id].unlocked);
    if(area&&S.money>=area.price){
     travel(area.marker,70,()=>S.areas[area.id].unlocked);
     if(S.areas[area.id].unlocked)report[area.id]=Math.round(S.playTime);
    }
    if(!area&&Finance.buy()){report.property=Math.round(S.playTime);break;}
   }
   travel(cash,n?24:90,()=>false);
  }
  return {...report,seconds:S.playTime,money:S.money,next:nextNode()?.id,staff:Finance.staff(S).length,served:S.served,
   sold:PRODUCTS.map(p=>S.lines[p.id].sold),pending:S.finance.bills.length};
 }finally{Math.random=random;paused=true;}
}
