'use strict';
function completeDelivery(d){
 if(d.failed)return;
 if(d.paid){d.mode='leave';return;}
 const amount=d.orders.reduce((sum,o)=>sum+o.want*ProductCatalog.get(o.type).salePrice,0);
 d.paid=true;d.mode='leave';d.reachedFoyer=false;d.pathStamp=null;
 for(const o of d.orders)S.lines[o.type].sold+=o.want;
 CashFlow.direct(amount,{x:d.x,y:d.y-60},'onlineOrder');
 S.deliverySequence=(S.deliverySequence||0)+1;
 GameEvents.emit('orderDelivered',{id:S.deliverySequence,value:amount,quantity:d.orders.reduce((n,o)=>n+o.want,0)});S.deliveryNext=S.playTime+CONFIG.deliveryInterval;
 toast('Pedido virtual entregue: + {money}',{money:()=>I18n.money(amount)});save();
}
function failDelivery(d){
 if(d.paid||d.failed)return;
 const amount=d.orders.reduce((sum,o)=>sum+o.want*ProductCatalog.get(o.type).salePrice,0);
 d.failed=true;d.penalty=Math.min(S.money,amount);d.waitRemaining=0;d.mode='leave';d.reachedFoyer=false;d.pathStamp=null;
 Economy.post(S,'deliveryPenalty',-d.penalty,'online');S.deliveryNext=S.playTime+CONFIG.deliveryInterval;
 floatLabel('− '+I18n.money(d.penalty),d.x,d.y-110,'#d13535');toast('Prazo da loja online esgotado: − {money}',{money:()=>I18n.money(d.penalty)});save();
}
function updateDelivery(dt){
 if(!S.built.checkout)return;
 if(!S.delivery&&S.playTime>=S.deliveryNext&&PRODUCTS.some(p=>isBuilt(p.id,'display'))){
  S.delivery={...DOOR_ENTRY,mode:'approach',reachedFoyer:false,orders:createOrders(BuyerProfiles.online).map(o=>({type:o.type,want:o.want,delivered:0})),paid:false,tick:0,path:[]};
  S.deliveryNext=S.playTime+CONFIG.deliveryInterval;Camera.show({id:'delivery_'+S.playTime,x:S.delivery.x,y:S.delivery.y+25,label:tr('ENTREGADOR DA LOJA VIRTUAL')});toast('O entregador da loja virtual está chegando!');save();
 }
 const d=S.delivery;if(!d)return;
  if(d.mode==='approach'){const target=d.reachedFoyer?DELIVERY_WAIT:DOOR_FOYER;if(navigate(d,target,dt,BuyerProfiles.online.speed)){if(!d.reachedFoyer){d.reachedFoyer=true;d.pathStamp=null;}else{d.mode='wait';d.idleTime=0;d.waitRemaining=BuyerProfiles.online.wait;setPose(d,0,0);d.pathStamp=null;save();}}}
 else if(d.mode==='wait'){
  if(d.orders.every(o=>o.delivered>=o.want)){completeDelivery(d);return;}
  d.idleTime=(d.idleTime||0)+dt;setPose(d,0,0);d.waitRemaining=Math.max(0,(d.waitRemaining??BuyerProfiles.online.wait)-dt);
  if(d.waitRemaining<=0){failDelivery(d);return;}
  d.tick=Math.max(0,d.tick-dt);const a=S.player;
  if(distance(a,d)<62&&a.clothes.qty>0&&d.tick<=0){
   const o=d.orders.find(o=>garmentCount(a,o.type)>0&&o.delivered<o.want);
   if(o){takeGarment(a,o.type);o.delivered++;d.tick=CONFIG.deliveryHandoff;
    fly('item',a.x,a.y-45,d.x,d.y-40,o.type);
    if(d.orders.every(o=>o.delivered>=o.want))completeDelivery(d);else save();
   }
  }
 }else if(d.mode==='leave'){if(!d.reachedFoyer){if(navigate(d,DOOR_FOYER,dt,BuyerProfiles.online.speed)){d.reachedFoyer=true;d.pathStamp=null;}}else if(navigate(d,DOOR_ENTRY,dt,BuyerProfiles.online.speed)){S.delivery=null;save();}}
}
