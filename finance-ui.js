'use strict';

const wallet=document.getElementById('wallet'),bank=document.getElementById('bank');
const bankTabs=['Resumo','Funcionários','Propriedades','Histórico','Pendências'];
let bankTab=0;
function refreshWallet(){
 wallet.hidden=!S.sex;
 if(!S.sex)return;
 const f=S.finance,late=f.bills.length>0;
 const label=(late?'⚠ ':'')+tr('Mês')+' '+f.cycle.month+'\n'+tradeClock(Finance.due(S)-S.playTime);
 const clock=document.getElementById('monthTime');
 if(clock.textContent!==label)clock.textContent=label;
 wallet.classList.toggle('late',late);
 wallet.title=tr('Finanças');
}
wallet.onclick=()=>{
 if(paused||!S.sex)return;
 bankTab=0;panelOpen('bank');renderBank();
};
document.getElementById('bankClose').onclick=()=>panelClose('bank');
function renderBank(){
 const f=S.finance,home=S.areas.original,body=document.getElementById('bankBody');
 const tabs=document.getElementById('bankTabs'),monthly=tr('Mês')+' '+f.cycle.month;
 const money=n=>tradeMoney(cents(n));
 const due=tradeClock(Finance.due(S)-S.playTime);
 const pending=Finance.total(f.bills);
 const free=S.money-Finance.reserve(S)+1e-8;
 document.getElementById('bankTitle').textContent=tr('Finanças')+' · '+monthly;
 tabs.replaceChildren();body.replaceChildren();
 function button(parent,label,action,disabled=false){
  const btn=uiElement('button','pay',tr(label));
  btn.disabled=disabled;btn.onclick=action;parent.append(btn);return btn;
 }
 bankTabs.forEach((name,i)=>{
  const tab=button(tabs,name,()=>{bankTab=i;renderBank();});
  tab.className='';tab.setAttribute('aria-selected',String(bankTab===i));
  if(i===4&&pending)tab.textContent+=' ('+f.bills.length+')';
 });
 function card(title,icon='',cls=''){
  const el=uiElement('article',cls);
  if(title)el.append(uiElement('h3','',icon+' '+tr(title)));
  body.append(el);return el;
 }
 function row(parent,label,value,cls=''){
  const r=uiElement('div','bankRow');
  r.append(uiElement('span','',tr(label)),uiElement('b',cls,value));parent.append(r);
 }
 function results(el,period){
  row(el,'Entradas',money(period.income),'good');
  row(el,'Despesas',money(period.expenses),'bad');
  row(el,'Lucro',money(period.profit),period.profit<0?'bad':'good');
 }
 function pay(parent,bills,label){
  button(parent,label,()=>{
   if(Finance.settle(bills.map(b=>b.id))){renderBank();refreshHUD();}
  },free<Finance.total(bills));
 }
 if(bankTab===0){
  const top=card('','','balance');
  row(top,'Saldo disponível',money(S.money));
  row(top,'No balcão',money(S.counterCash));
  results(card('Resumo','💰'),f.current);
  const next=card('Próximo vencimento','⏱');
  row(next,'Prazo',due);
  row(next,'Previsão',money(Finance.forecast(S)));
  row(next,'Pendências',money(pending),pending?'bad':'good');
  if(home.pending)next.append(uiElement('small','',tr('Quite o aluguel para investir.')));
  if(Finance.reserve(S))row(next,'Reserva para abrir a loja',money(Finance.reserve(S)));
 }
 if(bankTab===1){
  renderTeam({body,card,row,button,money,pay,due});

  for(const e of Finance.staff(S).filter(e=>!teamIDs.includes(e.id))){
   const el=card(e.name,'👤');
   row(el,e.role==='checkout'?'Atendimento':'Produção',tr(e.active?'Em atividade':'Suspenso'),e.active?'good':'bad');
   row(el,'Salário',money(e.salary));
   row(el,'Próximo vencimento',money(Finance.salary(S,e))+' · '+due);
   row(el,'Pagamento',e.pending?tr('Em atraso')+' · '+money(e.pending):tr('Em dia'),e.pending?'bad':'good');
   if(e.graceUntil&&e.active)row(el,'Tolerância',tradeClock(e.graceUntil-S.playTime));
   if(e.pending)pay(el,f.bills.filter(b=>b.owner===e.id),'Regularizar');
  }
 }
 if(bankTab===2){
  const price=CONFIG.finance.purchase,owned=home.ownership==='purchased';
  const el=card('Fábrica original','🏠');
  row(el,'Situação',tr(owned?'Adquirida':'Alugada'),owned?'good':'');
  row(el,'Saldo disponível',money(S.money));
  row(el,'Aluguel',money(owned?0:home.rent));
  row(el,'Aluguel pago',money(home.totalPaid));
  row(el,'Compra da fábrica',money(price));
  row(el,'Economia por mês',money(home.rent),'good');
  if(home.pending)row(el,'Pendências',money(home.pending),'bad');
  if(!owned){
   const buy=button(el,'Comprar fábrica',()=>{
    buy.disabled=true;
    const confirm=button(el,'Confirmar',()=>{
     if(!Finance.buy())return;
     panelClose('bank');refreshHUD();sound(960,.2);
     burst(S.player.x,S.player.y-55,'#ffd52e');
     for(let i=0;i<12;i++)effects.push({kind:'coin',x:S.player.x,y:S.player.y-40,vx:(i-5.5)*23,life:0,duration:1+i*.035});
    });
    confirm.textContent+=' · '+money(price);
    button(el,'Cancelar',renderBank);
   },home.pending>0||S.money<price);
  }
  for(const area of WorldAreas.expansions){
   const acquired=S.areas[area.id].unlocked;
   row(card(area.label,acquired?'🏠':'🔒'),'Situação',tr(acquired?'Adquirida':'Bloqueada'),acquired?'good':'');
  }
 }
 if(bankTab===3){
  const el=card('Relatórios mensais','📊');
  for(const report of f.reports){
   const detail=uiElement('details');
   detail.append(uiElement('summary','',tr('Mês')+' '+report.month+' · '+tr('Lucro')+' '+money(report.profit)));
   for(const [key,value] of Object.entries(report.categories))row(detail,TRANSACTION_TYPES[key],money(value));
   results(detail,report);el.append(detail);
  }
  if(!f.reports.length)el.append(uiElement('small','',tr('Sem registros')));
  const list=card('Movimentações','📒');
  for(const entry of [...f.ledger].reverse()){
   const who=entry.type==='salary'?S[entry.origin.split(':')[1]]?.name:null;
   row(list,TRANSACTION_TYPES[entry.type],money(entry.amount),entry.amount<0?'bad':'good');
   list.append(uiElement('small','',tr('Mês')+' '+entry.month+' · '+tr(entry.amount<0?'Despesas':'Entradas')+(who?' · '+tr(who):'')));
  }
 }
 if(bankTab===4){
  const el=card('Pendências','⚠');
  row(el,'Saldo disponível',money(S.money));
  row(el,'Pendências',money(pending),pending?'bad':'good');
  if(Finance.reserve(S))row(el,'Reserva para abrir a loja',money(Finance.reserve(S)));
  if(pending)pay(el,f.bills,'Pagar tudo');
  for(const bill of f.bills){
   const line=card(bill.type==='rent'?'Aluguel':S[bill.owner].name);
   row(line,'Mês',String(bill.month));
   row(line,TRANSACTION_TYPES[bill.type],money(bill.amount));
   pay(line,[bill],'Pagar');
  }
 }
 body.scrollTop=0;
}
