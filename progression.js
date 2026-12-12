'use strict';

function nextNode(){return NODES.find(n=>!S.built[n.id]);}
function revealAllowed(n){
 if(n.kind==='checkout')return S.lines[PRODUCTS[0].id].shop>0;
 const product=ProductCatalog.get(n.type), rule=product.unlock, line=S.lines[n.type];
 if(n.kind==='rack'){
  if(!rule.previousProduct)return true;
  const previous=S.lines[rule.previousProduct];
  return S.built.checkout&&isBuilt(rule.previousProduct,'display')&&previous.sold>=rule.sales&&
   S.playTime-(previous.created.display||0)>=rule.seconds;
 }
 if(n.kind==='machine')return line.collected>0&&S.playTime-(line.created.rack||0)>=rule.equipmentDelay;
 return line.produced>0&&S.playTime-(line.created.machine||0)>=rule.equipmentDelay;
}
function progressionHint(){
 const n=nextNode();if(!n)return tr('Todas as linhas abertas! Produza, abasteça e atenda no balcão.');
 if(S.revealed[n.id])return tr('Disponível: {label}',{label:I18n.nodeLabel(n)});
 const rule=ProductCatalog.get(n.type)?.unlock;
 if(n.kind==='rack'&&rule.previousProduct){
  const previous=S.lines[rule.previousProduct], seconds=Math.max(0,Math.ceil(rule.seconds-(S.playTime-(previous.created.display||0))));
  return tr('Próxima linha: {sold}/{goal} vendas • {seconds}s',{sold:Math.min(previous.sold,rule.sales),goal:rule.sales,seconds});
 }
 if(n.kind==='machine')return tr('Pegue tecido e aguarde a liberação da máquina.');
 if(n.kind==='display')return tr('Produza a primeira peça para liberar o expositor.');
 return tr('Abasteça o expositor para liberar o balcão.');
}
function revealSpace(node){if(S.revealed[node.id])return;S.revealed[node.id]=true;Camera.show(node);toast('Novo espaço: {label}',{label:()=>I18n.nodeLabel(node)});burst(node.x,node.y,'#64f6a4');save();}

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
 const hire=Object.hasOwn(EmployeeRoles,n.id);
 if(!Economy.post(S,hire?'hiring':'equipment',-payment,n.id))return;
 GameAudio.payment();S.paid[n.id]=(S.paid[n.id]||0)+payment;
 if(Math.random()<dt*8)fly('cash',S.player.x,S.player.y-60,n.x,n.y);
 if(S.paid[n.id]+.001>=n.price){
  S.paid[n.id]=n.price;S.built[n.id]=true;
  if(n.kind==='helper'){S.helper=employeeState(n.id,actor(S.sex==='male'?'female':'male',HELPER_PAD.x,HELPER_PAD.y));}
  else if(n.kind==='helper2'){S.helper2=employeeState(n.id,actor('male',HELPER2_PAD.x,HELPER2_PAD.y));}
  else if(n.kind==='extraDisplay'){S.extraDisplays[n.type]={stock:0,level:0};Extras.finish();}
  else if(n.kind==='cashier'){S.cashier=employeeState(n.id,{...cashierPosition(),variant:null});S.sellerSelectionPending=true;openSellerChoice();}
  else if(n.type)S.lines[n.type].created[n.kind]=S.playTime;
  GameEvents.emit(hire?'employeeHired':'equipmentBought',{id:n.id,product:n.type??null,price:n.price});
  if(!InstallationFX.start(n)){burst(n.x,n.y,'#5effa0');sound(900,.15);}toast('Comprado: {label}',{label:()=>I18n.nodeLabel(n)});save();
 }
}
