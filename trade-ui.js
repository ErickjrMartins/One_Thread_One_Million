'use strict';
const tradeOpen=document.getElementById('tradeOpen');
const tradeStates={available:'Disponível',accepted:'Aceito',production:'Em produção',ready:'Pronto para retirada',
 pickup:'Em retirada',completed:'Concluído',expired:'Expirado',cancelled:'Cancelado'};
const tradeTabs=['Propostas','Contratos ativos','Prontos para retirada','Histórico'];
let tradeTab=0;
function tradeGroup(c){
 return c.status==='available'?0:ContractSystem.active(c)?1:ContractSystem.ready(c)?2:3;
}
function tradeClock(seconds){
 const n=Math.max(0,Math.ceil(seconds));
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
}
function updateTradeButton(){
 tradeOpen.hidden=!S.sex||!ContractSystem.unlocked();
 if(tradeOpen.hidden)return;
 const s=S.commerce,offer=s.records.find(c=>c.status==='available');
 const active=ContractSystem.pending(),deadlines=active.filter(c=>c.deadline).map(c=>c.deadline);
 const clock=offer?'! '+tradeClock(offer.expires-S.playTime):deadlines.length?tradeClock(Math.min(...deadlines)-S.playTime):'';
 const label=clock+(active.some(c=>ContractSystem.ready(c))?' 📦':'');
 if(tradeOpen.textContent!==label)tradeOpen.textContent=label;
 tradeOpen.setAttribute('aria-label',tr('Contratos'));
}
tradeOpen.onclick=()=>{
 if(paused||!ContractSystem.unlocked())return;
 const group=[0,2,1].find(i=>S.commerce.records.some(c=>tradeGroup(c)===i));
 tradeTab=group??0;panelOpen('tradeScreen');renderTrade();
};
document.getElementById('tradeClose').onclick=()=>panelClose('tradeScreen');
function renderTrade(){
 const s=S.commerce,api=ContractSystem,tabs=document.getElementById('tradeTabs'),cards=document.getElementById('tradeCards');
 document.getElementById('tradeTitle').textContent=tr('Contratos')+' · '+s.stats.completed+' ✓';
 tabs.replaceChildren();cards.replaceChildren();
 tradeTabs.forEach((label,i)=>{
  const button=uiElement('button','',tr(label)+' ('+s.records.filter(c=>tradeGroup(c)===i).length+')');
  button.setAttribute('aria-selected',String(tradeTab===i));
  button.onclick=()=>{tradeTab=i;renderTrade();};tabs.append(button);
 });
 function progress(done,total){
  const bar=uiElement('progress');bar.max=total;bar.value=done;return bar;
 }
 function picture(key){
  const img=uiElement('img');img.src=AssetURL(ASSET_MANIFEST[key].src);img.alt='';return img;
 }
 for(const c of s.records.filter(c=>tradeGroup(c)===tradeTab)){
  const card=uiElement('article'),head=uiElement('div','tradeHead'),info=uiElement('div');
  const role=CONFIG.contracts.profiles[c.profile].role;
  info.append(uiElement('strong','',tr(c.name)),uiElement('small','',tr(role)+' · '+c.id));
  const seconds=tradeTab===0?c.expires-S.playTime:tradeTab===1?c.deadline-S.playTime:null;
  info.append(uiElement('div','',tr(tradeStates[c.status])+(seconds===null?'':' · '+tradeClock(seconds))));
  head.append(picture(c.profile+'_front'),info);card.append(head);
  let done=0;
  for(const item of c.items){
   const p=ProductCatalog.get(item.id),row=uiElement('div','tradeLine');
   row.append(picture(p.assets.item),uiElement('span','',p.name+' · '+I18n.money(item.price)),
    uiElement('b','',item.prepared+'/'+item.qty),progress(item.prepared,item.qty));
   done+=item.prepared;card.append(row);
  }
  card.append(progress(tradeTab===2?c.delivered:done,c.count));
  const summary=uiElement('div','tradeTotal');
  summary.append(uiElement('div','',tr('Caixas')+' × '+Math.ceil(c.count/CONFIG.packaging.units)+' · '+tr('Prazo')+' '+tradeClock(c.duration)),
   uiElement('strong','',I18n.money(c.subtotal)+' + '+c.bonus+'% ('+tradeMoney(c.total-c.subtotal)+') = '+tradeMoney(c.total)));
  card.append(summary);
  const actions=uiElement('div','tradeActions');
  function action(label,fn,positive=false){
   const button=uiElement('button',positive?'positive':'',tr(label));
   button.onclick=()=>{if(fn()){save();renderTrade();refreshHUD();}};
   actions.append(button);return button;
  }
  if(tradeTab===0){
   if(s.buyer?.id===c.id && distance(S.player,s.buyer)<=125){
    action('Aceitar',()=>{if(!api.respond(c,true))return false;tradeTab=1;return true;},true);
    action('Recusar',()=>api.respond(c,false));
   }else actions.append(uiElement('span','',tr('Aproxime-se do balcão comercial')));
  }
  if(tradeTab===1){
   const current=s.priority===c.id;
   action(current?'Remover prioridade':'Priorizar embalagem',()=>api.prioritize(current?null:c),true);
   if(current)action('Reservar caixas',()=>api.prioritize(c));
   if(c.boxes.length)action('Liberar caixas',()=>api.release(c));
  }
  if(tradeTab===2)actions.append(uiElement('span','',tr('Expedição')+' · '+c.delivered+'/'+c.count));
  if(tradeTab===1||c.status==='ready'){
   action('Cancelar',()=>{GamePlatform.confirm(tr('Cancelar contrato?'),ok=>{
    if(ok&&api.close(c)){save();renderTrade();refreshHUD();}
   });});
  }
  card.append(actions);cards.append(card);
 }
 if(!cards.children.length)cards.append(uiElement('article','',tr('Nenhum contrato nesta aba')));
 cards.scrollTop=0;
}
