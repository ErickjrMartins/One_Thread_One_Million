'use strict';

function freshPacking(){
 return {empty:0,refill:0,input:{},selection:'',elapsed:0,sequence:1,
  output:[],stored:[],returns:{},levels:{empty:0,output:0,seconds:0,stored:0}};
}
function packLimit(key){
 return CONFIG.packaging[key][S.packing.levels[key]];
}
function nextPackingNode(){
 return S.areas[distribution.id].unlocked && packingNodes.find(n=>!S.built[n.id]);
}
function packInstalled(id){
 return isInstalled(EquipmentCatalog.get(id)) && !InstallationFX.active.has(id);
}
function packageCount(contents){
 return Object.values(contents).reduce((n,v)=>n+v,0);
}
function depositedGoods(){
 const {empty_box,...goods}=S.packing.input;
 return goods;
}
function canPack(){
 const p=S.packing;
 return p.input.empty_box===1 && packageCount(depositedGoods())===(ContractSystem.target()?.size??CONFIG.packaging.units) &&
  p.output.length<packLimit('output');
}
function updatePacking(dt){
 if(!S.areas[distribution.id].unlocked)return;
 const p=S.packing;
 if(packInstalled('empty-boxes') && p.empty<packLimit('empty')){
  p.refill+=dt;
  while(p.refill>=CONFIG.packaging.refill && p.empty<packLimit('empty')){
   p.refill-=CONFIG.packaging.refill;
   p.empty++;
  }
  if(p.empty===packLimit('empty'))p.refill=0;
 }
 if(!packInstalled('packing') || !canPack())return;
 p.elapsed+=dt;
 if(p.elapsed<packLimit('seconds'))return;
 const contents=depositedGoods();
 const target=ContractSystem.target();
 const value=Object.entries(contents).reduce((sum,[id,n])=>sum+ProductCatalog.get(id).salePrice*n,0);
 const recipe={inputs:{empty_box:1,...contents},outputs:{sealed_box:1}};
 const totals={sealed_box:p.output.length};
 if(!RecipeSystem.complete(recipe,p.input,totals,true,{sealed_box:packLimit('output')}))return;
 const box={id:'box-'+p.sequence++,contents,value,preparation:'sealed',dispatch:'output',contractId:null};
 if(target)box.destination=target.c.id;
 p.output.push(box);
 p.input={};p.elapsed=0;p.autoBatch=false;p.inputOrder=null;
 GameEvents.emit('packageProduced',{id:box.id,value,source:p.automated?"automation":"manual"});
 p.automated=false;
 save();
 burst(packingOutput.x,packingOutput.y-20,'#ffe662');
 sound(880,.13);
}
function nearPacking(id){
 const n=packingNodes.find(n=>n.id===id);
 return !!n && packInstalled(id) && distance(S.player,n)<n.radius;
}
function packTransfer(extra=false){
 const p=S.packing,a=S.player,space=capacity(a)-carryCount(a);
 if(nearPacking('empty-boxes') && p.empty>0 && space>=1 && (!a.emptyBoxes||extra)){
  p.empty--;a.emptyBoxes++;
 }else if(nearPacking('packing')){
  if(!p.input.empty_box && a.emptyBoxes){
   a.emptyBoxes--;p.input.empty_box=1;
  }else{
   const target=ContractSystem.target();
   if(packageCount(depositedGoods())>=(target?.size??CONFIG.packaging.units))return false;
   const id=Object.keys(garmentCounts(a)).find(id=>(!target||target.need[id]>(p.input[id]||0))&&ProductCatalog.has(id)&&(!p.selection||p.selection===id));
   if(!id||!takeGarment(a,id))return false;
   p.input[id]=(p.input[id]||0)+1;if(target)p.inputOrder=target.c.id;
  }
 }else if(packInstalled('packing') && distance(a,packingOutput)<packingOutput.radius && p.output.length && space>=2){
  movePackage(p.output,a.packages,p.output[0].id,'carried');
 }else return false;
 a.cooldown=.33;
 burst(a.x,a.y-44,'#ffd36a');sound(560,.04);
 save();
 return true;
}
function movePackage(from,to,id,status){
 const index=from.findIndex(b=>b.id===id && !b.contractId);
 if(index<0)return false;
 const [box]=from.splice(index,1);
 box.dispatch=status;
 to.push(box);
 return true;
}
function storePackage(id){
 const p=S.packing;
 if(!nearPacking('dispatch') || p.stored.length>=packLimit('stored') ||
    !movePackage(S.player.packages,p.stored,id,'available'))return false;
 const box=p.stored.find(b=>b.id===id);
 ContractSystem.reserve(ContractSystem.find(box.destination||S.commerce.priority),box);
 delete box.destination;
 save();
 GameEvents.emit('packageStored',{id,source:'manual'});
 return true;
}
function collectPackage(id){
 if(!nearPacking('dispatch') || carryCount(S.player)+2>capacity(S.player) ||
    !movePackage(S.packing.stored,S.player.packages,id,'carried'))return false;
 save();
 return true;
}
// A persistent returns tray allows even a three-slot player to unpack all six items atomically.
function unpackPackage(id){
 const p=S.packing;
 if(!nearPacking('dispatch'))return false;
 const index=p.stored.findIndex(b=>b.id===id && !b.contractId && b.dispatch==='available');
 if(index<0)return false;
 const {contents}=p.stored[index];
 if(packageCount(contents)<1||packageCount(contents)>CONFIG.packaging.units ||
    !Object.entries(contents).every(([key,n])=>ProductCatalog.has(key)&&Number.isInteger(n)&&n>0))return false;
 const tray={...p.returns};
 for(const [key,n] of Object.entries({...contents,empty_box:1}))tray[key]=(tray[key]||0)+n;
 p.stored.splice(index,1);p.returns=tray;
 save();
 GameEvents.emit('packageUnpacked',{id});
 return true;
}
function takeReturn(id){
 const a=S.player,tray=S.packing.returns;
 if(!nearPacking('dispatch') || !(tray[id]>0) || carryCount(a)>=capacity(a))return false;
 if(id==='empty_box')a.emptyBoxes++;
 else if(ProductCatalog.has(id))addGarment(a,id);
 else return false;
 if(!--tray[id])delete tray[id];
 save();
 return true;
}
function upgradePacking(node,key){
 if(!node.levels.includes(key)||!packInstalled(node.id))return false;
 const levels=S.packing.levels,cost=CONFIG.packaging.prices[levels[key]];
 if(!cost||!Economy.post(S,'upgrade',-cost,node.id+':'+key))return false;
 levels[key]++;
 save();
 GameEvents.emit('equipmentUpgraded',{id:node.id,kind:key,level:levels[key]});
 return true;
}
