'use strict';

// Only in the isolated .preview app. No payments, receipts or production SKUs.
window.ShopLab = (() => {
 I18n.addTranslations({
  'Simulação sem cobrança':['Simulation • no charge','Simulation ohne Kosten','Simulation sans frais','模拟测试，不收费','テスト・課金なし','Simulación sin cobro'],
  'Moedas':['Coins','Münzen','Pièces','金币','コイン','Monedas'],
  'Remover anúncios obrigatórios':['Remove forced ads','Pflichtwerbung entfernen','Retirer les pubs imposées','移除强制广告','強制広告を削除','Quitar anuncios obligatorios'],
  'Anúncios obrigatórios removidos':['Forced ads removed','Pflichtwerbung entfernt','Pubs imposées retirées','强制广告已移除','強制広告を削除済み','Anuncios obligatorios eliminados'],
  'Anúncio de teste':['Test ad','Testanzeige','Annonce test','测试广告','テスト広告','Anuncio de prueba'],
  'Teste indisponível':['Test unavailable','Test nicht verfügbar','Test indisponible','测试不可用','テスト利用不可','Prueba no disponible'],
  'Catálogo':['Catalog','Katalog','Catalogue','目录','カタログ','Catálogo']
 });
 const credits = new Map([['coins_100',100],['cash_500',500]]);
 const entitlement = 'fashionFactoryLab.remove_ads';
 const removed = () => localStorage.getItem(entitlement)==='1';
 const sdk = window.GoogleLab;
 let pending, sequence=0;
 function complete(id,ok){
  if(!pending||pending.id!==id)return;
  const {resolve,timer}=pending;
  pending=null;clearTimeout(timer);resolve(ok===true);
 }
 function test(format){
  if(pending||(['banner','interstitial'].includes(format)&&removed()))return Promise.resolve(false);
  if(!sdk)return Promise.resolve(false);
  return new Promise(resolve=>{
   const id=++sequence;
   pending={id,resolve,timer:setTimeout(()=>complete(id,false),90000)};
   try{sdk.test(format,id);}catch{complete(id,false);}
  });
 }
 // The simulation stores the claim and credit together, before changing live state.
 function deliver({product,token,state}){
  if(state!=='PURCHASED'||!S.sex||!/^lab-[a-z0-9-]{1,80}$/.test(token))return false;
  if(product==='remove_ads'){
   try{localStorage.setItem(entitlement,'1');return removed();}catch{return false;}
  }
  if(!credits.has(product))return false;
  const next={...S,finance:JSON.parse(JSON.stringify(S.finance))};
  if(!Economy.post(next,'virtualCash',credits.get(product),product,{claim:'lab:'+token}))return false;
  if(!SaveSystem.write(next))return false;
  S.money=next.money;S.finance=next.finance;
  refreshHUD();
  return true;
 }
 const panel=document.querySelector('#coinScreen .coinModal');
 const controls=uiElement('div','backups');
 Object.assign(controls.style,{display:'flex',flexWrap:'wrap',justifyContent:'center',gap:'8px'});
 const status=uiElement('p');
 panel.querySelector('.coinIllustration').remove();
 panel.querySelector('h3').remove();
 panel.querySelector('p').remove();
 panel.querySelector('.panelKicker').remove();
 panel.append(controls,status);
 panel.style.maxHeight='88dvh';panel.style.overflowY='auto';
 function button(label,action){
  const b=uiElement('button','',label);b.onclick=action;controls.append(b);
 }
 function render(){
  controls.replaceChildren();
  status.textContent='';
  panel.querySelector('h2').textContent=tr('Simulação sem cobrança');
  for(const [product,label] of [['coins_100','Moedas'],['cash_500','Dinheiro virtual'],['remove_ads','Remover anúncios obrigatórios']]){
   if(product==='remove_ads'&&removed())continue;
   const title=tr(label)+(credits.has(product)?' +'+credits.get(product):'');
   button(title,()=>{
    if(!confirm(tr('Simulação sem cobrança')+' · '+title+'?'))return;
    const token='lab-'+Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
    const ok=deliver({product,token,state:'PURCHASED'});
    render();status.textContent=ok?'✓ '+title:tr('Teste indisponível');
   });
  }
  if(removed())status.textContent=tr('Anúncios obrigatórios removidos');
  else for(const kind of ['banner','interstitial']){
   button(tr('Anúncio de teste')+' · '+kind,async()=>{
    if(sdk){status.textContent=await test(kind)?'✓':tr('Teste indisponível');return;}
    if(kind==='banner')status.textContent='▧ '+tr('Anúncio de teste')+' ▧';
    else alert(tr('Anúncio de teste'));
   });
  }
  if(sdk)button(tr('Catálogo'),async()=>{status.textContent=await test('catalog')?'✓':tr('Teste indisponível');});
 }
 document.getElementById('buyMoney').addEventListener('click',render);
 if(sdk){Ads.ready=true;Ads.rewardedProvider=()=>test('rewarded');}
 render();
 return {deliver,complete,test};
})();
