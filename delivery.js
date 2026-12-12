'use strict';
function completeDelivery(d){
 if(d.failed)return;
 if(d.paid){d.mode='leave';return;}
 const amount=d.orders.reduce((sum,o)=>sum+o.want*CONFIG.itemPrice,0);
 d.paid=true;d.mode='leave';d.reachedFoyer=false;d.pathStamp=null;
 for(const o of d.orders)S.lines[o.type].sold+=o.want;
 CashFlow.direct(amount,{x:d.x,y:d.y-60});S.deliveryNext=S.playTime+CONFIG.deliveryInterval;
 toast('Pedido virtual entregue: + {money}',{money:()=>I18n.money(amount)});save();
}
function failDelivery(d){
 if(d.paid||d.failed)return;
 const amount=d.orders.reduce((sum,o)=>sum+o.want*CONFIG.itemPrice,0);
 d.failed=true;d.penalty=amount;d.waitRemaining=0;d.mode='leave';d.reachedFoyer=false;d.pathStamp=null;
 S.money-=amount;S.deliveryNext=S.playTime+CONFIG.deliveryInterval;
 floatLabel('− '+I18n.money(amount),d.x,d.y-110,'#d13535');toast('Prazo da loja online esgotado: − {money}',{money:()=>I18n.money(amount)});save();
}
function updateDelivery(dt){
 if(!S.built.checkout)return;
 if(!S.delivery&&S.playTime>=S.deliveryNext&&PRODUCTS.some(p=>isBuilt(p.id,'display'))){
  S.delivery={...DOOR_ENTRY,mode:'approach',reachedFoyer:false,orders:createOrders().map(o=>({type:o.type,want:o.want,delivered:0})),paid:false,tick:0,path:[]};
  S.deliveryNext=S.playTime+CONFIG.deliveryInterval;Camera.show({id:'delivery_'+S.playTime,x:S.delivery.x,y:S.delivery.y+25,label:tr('ENTREGADOR DA LOJA VIRTUAL')});toast('O entregador da loja virtual está chegando!');save();
 }
 const d=S.delivery;if(!d)return;
  if(d.mode==='approach'){const target=d.reachedFoyer?DELIVERY_WAIT:DOOR_FOYER;if(navigate(d,target,dt,CONFIG.deliverySpeed)){if(!d.reachedFoyer){d.reachedFoyer=true;d.pathStamp=null;}else{d.mode='wait';d.idleTime=0;d.waitRemaining=CONFIG.deliveryWait;setPose(d,0,0);d.pathStamp=null;save();}}}
 else if(d.mode==='wait'){
  if(d.orders.every(o=>o.delivered>=o.want)){completeDelivery(d);return;}
  d.idleTime=(d.idleTime||0)+dt;setPose(d,0,0);d.waitRemaining=Math.max(0,(d.waitRemaining??CONFIG.deliveryWait)-dt);
  if(d.waitRemaining<=0){failDelivery(d);return;}
  d.tick=Math.max(0,d.tick-dt);const a=S.player;
  if(distance(a,d)<62&&a.clothes.qty>0&&d.tick<=0){
   const o=d.orders.find(o=>garmentCount(a,o.type)>0&&o.delivered<o.want);
   if(o){takeGarment(a,o.type);o.delivered++;d.tick=CONFIG.deliveryHandoff;
    effects.push({kind:'item',type:o.type,x:a.x,y:a.y-45,tx:d.x,ty:d.y-40,life:0,duration:.4});
    if(d.orders.every(o=>o.delivered>=o.want))completeDelivery(d);else save();
   }
  }
 }else if(d.mode==='leave'){if(!d.reachedFoyer){if(navigate(d,DOOR_FOYER,dt,CONFIG.deliverySpeed)){d.reachedFoyer=true;d.pathStamp=null;}}else if(navigate(d,DOOR_ENTRY,dt,CONFIG.deliverySpeed)){S.delivery=null;save();}}
}
