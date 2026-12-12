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
 if(S.areas.original.pending && S.built.checkout)return tr('Quite o aluguel para investir.');
 const n=nextNode();
 if(!n){
  const pack=nextPackingNode();
  if(pack && S.player.x>=distribution.bounds.x)return tr("Disponível: {label}",{label:tr(pack.label)});
  const station=nextWorkshopNode();
  if(station)return tr('Disponível: {label}',{label:tr(station.label)});
  const area=WorldAreas.expansions.find(a=>!S.areas[a.id].unlocked);
  if(area && expansionAvailable(area))return '↘ '+tr(area.label);
  return tr('Todas as linhas abertas! Produza, abasteça e atenda no balcão.');
 }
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
 updateExpansion(dt);
 const pack=nextPackingNode();
 if(pack && distance(S.player,pack)<58)payNode(pack,dt);
 const station=nextWorkshopNode();
 if(station && distance(S.player,station)<58)payNode(station,dt);
 const n=nextNode();if(n&&!S.revealed[n.id]&&revealAllowed(n))revealSpace(n);
 if(n&&S.revealed[n.id]&&distance(S.player,n)<58)payNode(n,dt);
 if(!S.helper&&helperAvailable()){const node=helperNode();revealSpace(node);if(distance(S.player,node)<58)payNode(node,dt);}
 if(!S.helper2&&helper2Available()){const node=helper2Node();revealSpace(node);if(distance(S.player,node)<58)payNode(node,dt);}
 if(!S.cashier&&cashierAvailable()){const node=cashierNode();revealSpace(node);if(distance(S.player,node)<58)payNode(node,dt);}
}

function payNode(n,dt){
 if(n.kind==="packaging"&&nextPackingNode()?.id!==n.id)return;
 if(n.kind==="workshop"&&nextWorkshopNode()?.id!==n.id)return;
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
  if(!InstallationFX.start(n)){burst(n.x,n.y,'#5effa0');sound(900,.15);}
  GameEvents.emit(hire?'employeeHired':'equipmentBought',{id:n.id,product:n.type??null,price:n.price});
  toast('Comprado: {label}',{label:()=>I18n.nodeLabel(n)});save();
 }
}

function originalProgress(){
 return NODES.filter(n=>isInstalled(EquipmentCatalog.get(n.id)) &&
  S.paid[n.id]>=n.price && !InstallationFX.active.has(n.id)).length;
}
function nextWorkshopNode(){
 return S.areas['advanced-production'].unlocked && workshopNodes.find(n=>!S.built[n.id]);
}
function expansionAvailable(area) {
 return area === WorldAreas.definitions[1] ? originalProgress()===NODES.length : S.areas['advanced-production'].unlocked;
}

function updateExpansion(dt) {
 const area = WorldAreas.expansions.find(a => !S.areas[a.id].unlocked);
 if (!area || S.areas.original.pending || !expansionAvailable(area))return;
 if(area===WorldAreas.definitions[1] && !S.revealed[area.id]){
  S.revealed[area.id]=true;
  burst(S.player.x,S.player.y-70,'#ffdb53');
  toast('Disponível: {label}',{label:()=>tr(area.label)});
  save();
 }
 if(distance(S.player,area.marker)>=58)return;
 const paid = S.paid[area.id] || 0, remaining = area.price - paid;
 const amount = Math.min(remaining, S.money, CONFIG.expansions.rate * dt);
 if (remaining > 0) {
  if (amount <= 0 || !Economy.post(S, 'areaPurchase', -amount, area.id)) return;
  S.paid[area.id] = amount === remaining ? area.price : paid + amount;
  GameAudio.payment();
  if (remaining - amount > 1e-8) return;
  S.paid[area.id] = area.price;
 }
 Object.assign(S.areas[area.id], {unlocked:true, ownership:'purchased', passageOpen:true, unlockEvent:true});
 S.finance.stats.properties++;
 GameEvents.emit('areaUnlocked', {id:area.id, price:area.price});
 save();
 stopInputs();
 Camera.show({id:area.id, label:area.label, x:area.bounds.x+750, y:300});
 toast('Novo espaço: {label}', {label:()=>tr(area.label)});
 sound(900,.2);
}
