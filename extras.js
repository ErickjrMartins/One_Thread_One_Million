'use strict';
function displaySites(p) {
 if(p.group)return isBuilt(p.id,"display")?[{...equipmentFor(p,"display"),type:p.id}]:[];
 return [EquipmentCatalog.get(p.id + '_display'), EquipmentCatalog.get(p.id + '_display_extra')]
  .filter(site => site && isInstalled(site));
}
function displayPoint(site) { return site.interaction; }
function displayStock(site){return site.extra?S.extraDisplays[site.type].stock:S.lines[site.type].shop;}
function setDisplayStock(site,n){if(site.extra)S.extraDisplays[site.type].stock=n;else S.lines[site.type].shop=n;}
function displayLevel(site){return site.extra?(S.extraDisplays[site.type].level??0):(S.lines[site.type].displayLevel??0);}
function displayCapacity(site) { return site.capacity[displayLevel(site)]; }
function upgradeDisplay(id) {
 const site = EquipmentCatalog.get(id);
 if (!site || !['display', 'extraDisplay'].includes(site.kind) || !isInstalled(site)) return false;
 const level = displayLevel(site), costs = site.upgrades.capacity.prices;
 if (level >= costs.length || !Economy.post(S, 'upgrade', -costs[level], id)) return false;
 if (site.extra) S.extraDisplays[site.type].level = level + 1;
 else S.lines[site.type].displayLevel = level + 1;
 GameEvents.emit('equipmentUpgraded', {id, kind: 'capacity', level: level + 1});
 save();
 renderUpgrades();
 return true;
}
function chooseDisplay(a,p){return displaySites(p).sort((u,v)=>(displayStock(v)>0)-(displayStock(u)>0)||distance(a,displayPoint(u))-distance(a,displayPoint(v)))[0];}
const Extras={
 unlocked(){return PRODUCTS.every(p=>isBuilt(p.id,'display'));},
 node(type){
  const site=EquipmentCatalog.get(type+'_display_extra');
  return {id:site.id,kind:site.kind,type,price:site.price,box:site.box,...displayPoint(site)};
 },
 finish(){S.extraOffer=null;S.extraNext=S.playTime+CONFIG.extraOfferInterval;},
 update(dt){
  if(S.extraOffer){
   const offer=S.extraOffer;
   if(S.playTime>=offer.expiresAt){
    const refund=S.paid[offer.id]||0;if(refund)Economy.post(S,'refund',refund,offer.id);delete S.paid[offer.id];this.finish();toast(refund?'Oferta encerrada. Pagamento parcial devolvido.':'A oferta de expositor extra terminou.');save();
   }else if(distance(S.player,offer)<58)payNode(offer,dt);
   return;
  }
  if(!S.built.checkout||!this.unlocked()||S.playTime<S.extraNext)return;
  const eligible=PRODUCTS.filter(p=>isBuilt(p.id,'display')&&EquipmentCatalog.has(p.id+'_display_extra')&&!S.extraDisplays[p.id]);if(!eligible.length)return;
  const unseen=eligible.filter(p=>!S.extraSeen.includes(p.id)),p=(unseen.length?unseen:eligible)[0];
  if(!unseen.length)S.extraSeen=S.extraSeen.filter(id=>S.extraDisplays[id]);
  S.extraSeen.push(p.id);S.extraOffer={...this.node(p.id),expiresAt:S.playTime+CONFIG.extraOfferLifetime};
  Camera.show(S.extraOffer);toast('Expositor extra de {product}: oferta de 30 segundos!',{product:()=>p.name});save();
 }
};
