'use strict';

const cents=value=>Math.round((value+Number.EPSILON)*100)/100;
const Finance={
 period(month){
  return {month,income:0,expenses:0,profit:0,categories:{}};
 },
 initial(start=0){
  return {
   cycle:{interval:CONFIG.finance.interval,lastAt:start,month:1,warned:[]},
   current:this.period(1),reports:[],bills:[],ledger:[],
   stats:{salary:0,rent:0,income:0,expenses:0,bestProfit:null,months:0,properties:0,settled:0}
  };
 },
 restore(state,old,previous){
  const data=this.initial(state.playTime);
  if(!previous)for(const key of Object.keys(data))data[key]=old[key]??data[key];
  else data.stats.properties=WorldAreas.definitions.filter(a=>state.areas[a.id].ownership==='purchased').length;
  const home=state.areas.original;
  home.nextDue=home.ownership==='purchased'?null:data.cycle.lastAt+data.cycle.interval;
  return data;
 },
 due(state){return state.finance.cycle.lastAt+state.finance.cycle.interval;},
 staff(state){return Object.keys(EmployeeRoles).map(id=>state[id]).filter(Boolean);},
 restricted(type,origin){
  return ['areaPurchase','upgrade','hiring','factoryPurchase'].includes(type) ||
   (type==='equipment'&&!NODES.slice(0,4).some(n=>n.id===origin));
 },
 // The first four purchases provide the only guaranteed route to sales.
 reserve(state){
  if(state.built.checkout)return 0;
  return NODES.slice(0,4).reduce((total,n)=>total+(state.built[n.id]?0:Math.max(0,n.price-(state.paid[n.id]||0))),0);
 },
 record(state,type,amount,origin){
  const f=state.finance,m=f.current,key=amount>0?'income':'expenses';
  m[key]+=Math.abs(amount);
  f.stats[key]+=Math.abs(amount);
  m.profit=m.income-m.expenses;
  m.categories[type]=(m.categories[type]||0)+amount;
  if(type==='salary'||type==='rent')f.stats[type]=cents(f.stats[type]-amount);
  if(type==='factoryPurchase')f.stats.properties++;
  const last=f.ledger.at(-1);
  if(last && last.month===m.month && last.type===type && last.origin===origin && ['equipment','hiring','areaPurchase'].includes(type)){
   last.amount+=amount;last.time=state.playTime;
  }else f.ledger.push({month:m.month,type,amount,origin,time:state.playTime});
  if(f.ledger.length>400)f.ledger.shift();
 },
 work(e,until){
  const end=Math.min(until,e.graceUntil??Infinity);
  return e.worked+(e.active?Math.max(0,end-e.workFrom):0);
 },
 salary(state,e){
  return cents(e.salary*this.work(e,this.due(state))/state.finance.cycle.interval);
 },
 forecast(state){
  const home=state.areas.original;
  return cents(this.staff(state).reduce((sum,e)=>sum+this.salary(state,e),home.ownership==='purchased'?0:home.rent));
 },
 total(bills){return cents(bills.reduce((sum,b)=>sum+b.amount,0));},
 notify(message,params={}){
  if(typeof toast==='function')toast(message,params);
 },
 suspend(state,until){
  let changed=false;
  for(const e of this.staff(state)){
   if(!e.active||!e.pending||e.graceUntil==null||until<e.graceUntil)continue;
   e.worked=this.work(e,until);e.active=false;
   if(teamIDs.includes(e.id))Team.release(e);
   if(e.pose)e.pose.moving=false;
   GameEvents.emit('employeeSuspended',{id:e.id});
   changed=true;
  }
  return changed;
 },
 charge(state,type,owner,amount,due){
  if(!amount)return;
  const f=state.finance,month=f.cycle.month;
  const bill={id:type+':'+owner.id+':'+month,type,owner:owner.id,month,amount,due};
  owner.pending=cents(owner.pending+amount);
  f.bills.push(bill);
 },
 pay(state,bill,at){
  const f=state.finance,index=f.bills.indexOf(bill);
  if(index<0 || state.money-this.reserve(state)+1e-8<bill.amount)return false;
  const owner=bill.type==='rent'?state.areas.original:state[bill.owner];
  if(!owner||!Economy.post(state,bill.type,-bill.amount,bill.id))return false;
  f.bills.splice(index,1);
  owner.pending=cents(owner.pending-bill.amount);
  owner.history.push({...bill,paidAt:at,transaction:f.sequence-1});
  if(bill.overdue)f.stats.settled++;
  if(bill.type==='rent')owner.totalPaid=cents(owner.totalPaid+bill.amount);
  else if(!owner.pending){
   owner.graceUntil=null;owner.paymentStatus='current';
   if(!owner.active){
    owner.active=true;owner.workFrom=at;
    GameEvents.emit('employeeResumed',{id:owner.id});
   }
  }
  GameEvents.emit(bill.type+'Paid',{id:bill.id,owner:owner.id,amount:bill.amount});
  return true;
 },
 settle(ids){
  const bills=S.finance.bills.filter(b=>ids.includes(b.id));
  if(!bills.length||bills.length!==ids.length||this.total(bills)>S.money-this.reserve(S)+1e-8)return false;
  for(const bill of bills)if(!this.pay(S,bill,S.playTime))return false;
  save();this.notify('Pagamento realizado');return true;
 },
 buy(){
  const home=S.areas.original,price=CONFIG.finance.purchase;
  if(home.ownership==='purchased'||home.pending||!Economy.post(S,'factoryPurchase',-price,home.id))return false;
  Object.assign(home,{ownership:'purchased',nextDue:null,purchasedAt:S.playTime,purchasePrice:price});
  GameEvents.emit('propertyPurchased',{id:home.id,price});save();
  this.notify('A fábrica é sua!');
  return true;
 },
 close(state){
  const f=state.finance,clock=f.cycle,due=this.due(state),home=state.areas.original;
  this.suspend(state,due);
  const old=f.bills.slice().sort((a,b)=>Number(a.type==='rent')-Number(b.type==='rent')||a.due-b.due);
  for(const e of this.staff(state)){
   this.charge(state,'salary',e,this.salary(state,e),due);
   e.worked=0;e.workFrom=due;e.nextDue=due+clock.interval;
  }
  if(home.ownership!=='purchased'){
   this.charge(state,'rent',home,home.rent,due);
   home.nextDue=due+clock.interval;
  }
  const fresh=f.bills.slice(old.length);
  let paid=0,wages=0,total=0;
  for(const bill of [...old,...fresh]){
   if(this.pay(state,bill,due)){
    total+=bill.amount;
    if(bill.type==='salary'){paid++;wages+=bill.amount;}
   }else if(!bill.overdue){
    bill.overdue=true;
    if(bill.type==='salary'){
     const e=state[bill.owner];e.paymentStatus='overdue';
     e.graceUntil??=due+CONFIG.finance.grace;
    }
    GameEvents.emit(bill.type+'Overdue',{...bill});
   }
  }
  const report=f.current;
  report.profit=cents(report.profit);
  f.stats.bestProfit=Math.max(f.stats.bestProfit??-Infinity,report.profit);
  f.stats.months++;f.reports.unshift(report);
  if(f.reports.length>CONFIG.finance.reports)f.reports.pop();
  clock.lastAt=due;clock.month++;clock.warned=[];
  f.current=this.period(clock.month);
  GameEvents.emit('financeCycleCompleted',{month:report.month,profit:report.profit});
  GameEvents.emit('financialReportGenerated',{month:report.month});
  if(typeof sound==='function')sound(390,.08);
  if(total && typeof floatLabel==='function')floatLabel('− '+tradeMoney(cents(total)),state.player.x,state.player.y-105,'#b43144');
  this.notify('Mês {month} · Salários pagos {count} · {sum} · Pendências {pending}',{
   month:report.month,count:paid,sum:()=>tradeMoney(cents(wages)),pending:f.bills.length
  });
 },
 update(state){
  if(!state.sex)return;
  const clock=state.finance.cycle;
  if(!Number.isFinite(clock.interval)||clock.interval<=0)return;
  let cycles=0;
  while(state.playTime>=this.due(state)){
   this.close(state);cycles++;
  }
  if(cycles)GameEvents.emit('financeCycle',{cycles,through:clock.lastAt});
  let dirty=this.suspend(state,state.playTime)||cycles>0;
  const left=this.due(state)-state.playTime;
  for(const threshold of CONFIG.finance.warnings){
   if(left<=threshold && threshold<clock.interval && !clock.warned.includes(threshold)){
    clock.warned.push(threshold);dirty=true;
    this.notify('Vencimento em {time}',{time:()=>tradeClock(threshold)});
   }
  }
  if(dirty)save();
 }
};
