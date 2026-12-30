'use strict';
// Offline QA only. This file is never copied into the CrazyGames submission.
const CashPreview=(()=>{
 const packs=[
  {sku:'cash_1000',amount:1000,centavos:499},
  {sku:'cash_2000',amount:2000,centavos:799},
  {sku:'cash_5000',amount:5000,centavos:999}
 ];
 I18n.addTranslations({
  'Teste sem cobrança':['Test • no charge','Test ohne Kosten','Test sans frais','测试免费','課金なしのテスト','Prueba sin cobro'],
  'Simular {amount} por {price}?':['Simulate {amount} for {price}?','{amount} für {price} simulieren?','Simuler {amount} pour {price} ?','模拟以{price}购买{amount}？','{amount}を{price}でテストしますか？','¿Simular {amount} por {price}?']
 });
 function simulate(sku,receipt){
  const pack=packs.find(row=>row.sku===sku);
  if(!pack||!S.sex||!receipt)return false;
  const next={...S,finance:JSON.parse(JSON.stringify(S.finance))};
  if(!Economy.post(next,'virtualCash',pack.amount,sku,{claim:'test:'+receipt})||!SaveSystem.write(next))return false;
  S.money=next.money;S.finance=next.finance;refreshHUD();
  return true;
 }
 const button=document.getElementById('buyMoney'),panel=document.querySelector('#coinScreen .coinModal');
 const heading=panel.querySelector('h2'),tag=panel.querySelector('.panelKicker');
 const list=uiElement('div','cashPackages'),status=uiElement('p','panelNote');
 panel.replaceChildren(panel.querySelector('header'),list,status);
 panel.style.maxHeight='90vh';panel.style.overflowY='auto';
 Object.assign(list.style,{display:'grid',gap:'10px',marginTop:'16px'});
 function render(){
  tag.textContent=tr('Teste sem cobrança');heading.textContent=tr('Loja de dinheiro');
  button.title=heading.textContent;button.setAttribute('aria-label',heading.textContent);
  list.replaceChildren();status.textContent=tr('Saldo: {value}',{value:I18n.money(S.money)});
  for(const pack of packs){
   const price='R$ '+(pack.centavos/100).toFixed(2).replace('.',','),amount=I18n.number(pack.amount);
   const choice=uiElement('button','');
   Object.assign(choice.style,{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'20px',padding:'10px 18px'});
   choice.append(uiElement('strong','','💵 '+amount),uiElement('span','',price));
   choice.onclick=()=>{
    if(!confirm(tr('Teste sem cobrança')+' · '+tr('Simular {amount} por {price}?',{amount,price})))return;
    const receipt=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
    if(simulate(pack.sku,receipt))render();else status.textContent=tr(tips.storage);
   };
   list.append(choice);
  }
 }
 button.addEventListener('click',render);render();
 return {simulate};
})();
