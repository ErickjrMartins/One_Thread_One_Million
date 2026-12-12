'use strict';
function displaySites(p){
 const out=[];if(isBuilt(p.id,'display'))out.push({id:p.id+'_display',type:p.id,box:p.display,extra:false});
 if(S.extraDisplays[p.id])out.push({id:p.id+'_display_extra',type:p.id,box:EXTRA_DISPLAYS[p.id],extra:true});return out;
}
function displayPoint(site){const b=site.box;return {x:b.x+b.w/2,y:b.y+b.h+36};}
function displayStock(site){return site.extra?S.extraDisplays[site.type].stock:S.lines[site.type].shop;}
function setDisplayStock(site,n){if(site.extra)S.extraDisplays[site.type].stock=n;else S.lines[site.type].shop=n;}
function displayLevel(site){return site.extra?(S.extraDisplays[site.type].level??0):(S.lines[site.type].displayLevel??0);}
function displayCapacity(site){return CONFIG.displayCapacity[displayLevel(site)];}
function upgradeDisplay(id){const site=PRODUCTS.flatMap(displaySites).find(s=>s.id===id);if(!site)return false;const level=displayLevel(site);if(level>=3)return false;const cost=CONFIG.displayUpgradePrices[level];if(S.money<cost)return false;S.money-=cost;if(site.extra)S.extraDisplays[site.type].level=level+1;else S.lines[site.type].displayLevel=level+1;save();renderUpgrades();return true;}
function chooseDisplay(a,p){return displaySites(p).sort((u,v)=>(displayStock(v)>0)-(displayStock(u)>0)||distance(a,displayPoint(u))-distance(a,displayPoint(v)))[0];}
const Extras={
 unlocked(){return PRODUCTS.every(p=>isBuilt(p.id,'display'));},
 node(type){const p=PRODUCTS.find(p=>p.id===type),box=EXTRA_DISPLAYS[type];return {id:type+'_display_extra',kind:'extraDisplay',type,label:'EXPOSITOR EXTRA • '+p.name,price:CONFIG.displayPrices[PRODUCTS.indexOf(p)],box,...displayPoint({box})};},
 finish(){S.extraOffer=null;S.extraNext=S.playTime+CONFIG.extraOfferInterval;},
 update(dt){
  if(S.extraOffer){
   const offer=S.extraOffer;
   if(S.playTime>=offer.expiresAt){
    const refund=S.paid[offer.id]||0;S.money+=refund;delete S.paid[offer.id];this.finish();toast(refund?'Oferta encerrada. Pagamento parcial devolvido.':'A oferta de expositor extra terminou.');save();
   }else if(distance(S.player,offer)<58)payNode(offer,dt);
   return;
  }
  if(!S.built.checkout||!this.unlocked()||S.playTime<S.extraNext)return;
  const eligible=PRODUCTS.filter(p=>isBuilt(p.id,'display')&&!S.extraDisplays[p.id]);if(!eligible.length)return;
  const unseen=eligible.filter(p=>!S.extraSeen.includes(p.id)),p=(unseen.length?unseen:eligible)[0];
  if(!unseen.length)S.extraSeen=S.extraSeen.filter(id=>S.extraDisplays[id]);
  S.extraSeen.push(p.id);S.extraOffer={...this.node(p.id),expiresAt:S.playTime+CONFIG.extraOfferLifetime};
  Camera.show(S.extraOffer);toast('Expositor extra de {product}: oferta de 30 segundos!',{product:()=>p.name});save();
 }
};
