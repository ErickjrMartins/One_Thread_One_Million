'use strict';

function gameStorage(){return typeof GamePlatform==='undefined'?localStorage:GamePlatform.storage();}
const SAVE_VERSION=26;
const SAVE_KEY='fashionFactorySave01';
function fresh(){return {version:SAVE_VERSION,priorityMode:"balanced",commerce:freshCommerce(),packing:freshPacking(),areas:WorldAreas.initialState(),finance:Economy.initialState(),sex:null,money:CONFIG.initialMoney,playTime:0,player:actor(null,735,430),helper:null,helper2:null,extraDisplays:{},extraOffer:null,extraSeen:[],extraNext:CONFIG.extraOfferFirst,cashier:null,counterCash:0,cashIncoming:[],cashOutgoing:[],cashCollection:null,cashSequence:1,delivery:null,deliveryNext:CONFIG.deliveryFirst,sellerSelectionPending:false,skills:{male:{speed:0,carry:0},female:{speed:0,carry:0},helper2:{speed:0,carry:0}},built:{},paid:{},revealed:{'skirt_rack':true},bootsNext:0,lines:Object.fromEntries([...ProductCatalog.values()].map(p=>[p.id,freshLine()])),customers:[],customerReturnAt:{},nextCustomerModel:0,customerTimer:0,nextId:1,served:0,adNext:CONFIG.adFirst,adPad:null,adNextKind:'speed',adCashBag:[],bootsRemaining:0,skinState:freshStyleState()};}

function migrateLegacy(old){
 if(old.version>=4&&old.lines&&old.player){
  const v=Object.assign(fresh(),old),legacy=old.version<13;
  v.skills=Object.fromEntries(['male','female','helper2'].map(key=>[key,{speed:Math.max(0,Math.min(3,(old.skills?.[key]?.speed??(legacy?1:0))-(legacy?1:0))),carry:Math.max(0,Math.min(3,(old.skills?.[key]?.carry??(legacy?1:0))-(legacy?1:0)))}]));
  for(const p of PRODUCTS){const before=old.lines[p.id]||{};v.lines[p.id]={...freshLine(),...before,speedLevel:Math.max(0,(before.speedLevel??(legacy?1:0))-(legacy?1:0)),quantityLevel:Math.max(0,(before.quantityLevel??(legacy?(before.level>=4?3:before.level>=2?2:1):0))-(legacy?1:0)),displayLevel:before.displayLevel??0};}
  for(const extra of Object.values(v.extraDisplays))extra.level??=0;
  if(legacy&&v.helper2)v.helper2.sex='male';
  if(legacy&&v.delivery?.mode==='wait')Object.assign(v.delivery,DELIVERY_WAIT);
  if(v.adPad?.kind==='cash')v.adPad.reward??=CONFIG.adReward;
  if(!v.helper2&&!(v.helper&&PRODUCTS.slice(0,3).every(p=>v.built[p.id+'_display'])))delete v.revealed.helper2;
  v.skinState=normalizeStyleState(v.skinState);v.counterCash=Math.max(0,Number(old.counterCash)||0);
  for(const a of [v.player,v.helper,v.helper2].filter(Boolean))normalizeCargo(a,CONFIG.capacity[v.skills[a===v.helper2?'helper2':a.sex].carry],v.lines);
  for(const c of v.customers){normalizeCustomer(c);if(old.version<9&&c.scanned>0)c.registerPlayed=true;if(legacy&&c.mode==='leave')c.exitWaypoint={...DOOR_FOYER};c.path=[];c.pathStamp=null;}
  for(const a of [v.player,v.helper,v.helper2].filter(Boolean)){a.path=[];a.pathStamp=null;}
  if(old.version<6){
   const waiting=v.customers.filter(c=>c.mode==='queue').sort((a,b)=>a.ticket-b.ticket);waiting.forEach((c,i)=>Object.assign(c,queueTarget(i)));
   if(v.cashier){v.cashier={...v.cashier,...cashierPosition(),variant:null};v.sellerSelectionPending=true;}
   if(!v.helper){delete v.revealed.helper;}
  }
  if(v.cashier)Object.assign(v.cashier,cashierPosition());
  if(v.delivery?.mode==='wait'&&!Number.isFinite(v.delivery.waitRemaining))v.delivery.waitRemaining=CONFIG.deliveryWait;
  if(v.adPad&&!v.adPad.kind)v.adPad.kind='cash';
  if(v.adPad&&!v.adPad.expiresAt)v.adPad.expiresAt=v.playTime+CONFIG.adLifetime;
  if(old.version<17){
   v.adNext=Math.min(Number.isFinite(v.adNext)?v.adNext:v.playTime+CONFIG.adFirst,v.playTime+CONFIG.adInterval);
   for(const h of [v.helper,v.helper2].filter(Boolean)){h.delivering=false;h.workTarget=null;}
   if(v.extraOffer){
    if(!PRODUCTS.every(p=>v.built[p.id+'_display'])){
     v.money+=v.paid[v.extraOffer.id]||0;delete v.paid[v.extraOffer.id];v.extraOffer=null;
    }else if(PRODUCTS.some(p=>p.id===v.extraOffer.type))v.extraOffer={...v.extraOffer,...Extras.node(v.extraOffer.type)};
   }
  }
  return v;}
 const v=fresh();v.sex=old.sex;v.player=actor(old.sex,735,430);v.money=Math.max(0,Number(old.money)||0);v.served=old.served||0;
 const ids=['skirt_rack','skirt_machine','skirt_display','checkout'];for(let i=0;i<Math.min(4,old.stage||0);i++)v.built[ids[i]]=true;
 for(let i=0;i<4;i++)if(old.paid?.[i])v.paid[ids[i]]=old.paid[i];
 Object.assign(v.lines.skirt,{stock:old.rolls||0,rawUnits:old.machineUnits||0,ready:old.sewn||0,shop:old.shop||0,level:old.level||1,quantityLevel:old.level>=4?2:old.level>=2?1:0,sold:old.served||0});
 if(old.heldRolls)v.player.rolls={type:'skirt',qty:old.heldRolls};if(old.heldSkirts)v.player.clothes={type:'skirt',qty:old.heldSkirts};
 for(const c of old.customers||[]){const taken=Math.max(0,(c.taken||0)-(c.scanned||0));if(taken)v.customers.push({id:v.nextId++,x:1730,y:480+120*v.customers.length,type:'skirt',want:taken,taken,scanned:0,mode:'queue',ticket:v.nextId++,wait:0,scan:0,pose:{direction:'up',moving:false,distance:0},path:[]});}
 const pending=NODES.find(n=>!v.built[n.id]);if(pending&&old.stage<4)v.revealed[pending.id]=true;
 normalizeCargo(v.player,CONFIG.capacity[v.skills[v.sex].carry],v.lines);
 for(const [i,c] of v.customers.entries()){normalizeCustomer(c);Object.assign(c,queueTarget(i));c.path=[];c.pathStamp=null;}
 return v;
}

function migrate(old) {
 const state = migrateLegacy(old);
 for(const visitor of [state.commerce.buyer,state.commerce.courier])if(visitor){visitor.path=[];visitor.pathStamp=null;}
 state.player.emptyBoxes??=0;state.player.packages??=[];
 for(const p of ProductCatalog.values())state.lines[p.id]??=freshLine();
 if(old.version<20)for(const n of NODES)if(state.built[n.id] && state.paid[n.id]==null)state.paid[n.id]=n.price;
 state.version = SAVE_VERSION;
 const defaultAreas = WorldAreas.initialState();
 state.areas = {...defaultAreas, ...state.areas};
 for (const id of Object.keys(defaultAreas)) state.areas[id] = {...defaultAreas[id], ...state.areas[id]};
 const previous=old.version<23;
 const owned=state.areas.original.ownership==='purchased';
 if(previous)state.areas.original=defaultAreas.original;
 if(owned)state.areas.original.ownership='purchased';
 state.money=Math.max(0,state.money);
 let accessible = true;
 for (const area of WorldAreas.expansions) {
  accessible = accessible && old.version >= 19 && state.areas[area.id].unlocked === true;
  state.areas[area.id] = accessible ? {unlocked:true, ownership:"purchased", passageOpen:true, unlockEvent:true} : defaultAreas[area.id];
  const paid = old.version >= 19 ? state.paid[area.id] : 0;
  state.paid[area.id] = accessible ? area.price : Number.isFinite(paid) ? Math.max(0, Math.min(area.price, paid)) : 0;
 }
 const initialFinance = Economy.initialState();
 const finance = state.finance ?? initialFinance;
 state.finance = {
  sequence: Number.isSafeInteger(finance.sequence) && finance.sequence > 0 ? finance.sequence : initialFinance.sequence,
  recent: Array.isArray(finance.recent) ? finance.recent.slice(-Economy.historyLimit) : [],
  claims: finance.claims && typeof finance.claims === 'object' && !Array.isArray(finance.claims) ? finance.claims : {},
  ...Finance.restore(state,finance,previous)
 };
 for (const id of Object.keys(EmployeeRoles)) {
  if (state[id]) state[id] = employeeState(id, state[id],state);
  if(previous && state[id])Object.assign(state[id],{active:true,paymentStatus:'current',hiredAt:state.playTime,
   workFrom:state.playTime,salary:EmployeeRoles[id].salary,nextDue:Finance.due(state)});
 }
 Team.restore(state);
 return state;
}

const SaveSystem = {
 writable: true,
 load() {
  let raw, old;
  try {
   raw = gameStorage().getItem(SAVE_KEY);
   if (raw === null) return null;
   old = JSON.parse(raw);
   if (!old || typeof old !== 'object' || Array.isArray(old)) throw new Error('Invalid save');
   if (old.version > SAVE_VERSION || ![null, 'male', 'female'].includes(old.sex)) {
    this.writable = false;
    return null;
   }
   if (!old.sex || (old.version==null && !Number.isInteger(old.stage))) {
    this.writable=false;
    return null;
   }
   if (old.version !== SAVE_VERSION) {
    const backupKey = SAVE_KEY + '.backup.v' + (Number.isInteger(old.version) ? old.version : 'legacy');
    try {
     let key = backupKey, index = 1;
     for (let previous = gameStorage().getItem(key); previous !== raw; previous = gameStorage().getItem(key)) {
      if (previous === null) {
       gameStorage().setItem(key, raw);
       break;
      }
      key = backupKey + '.' + (++index);
     }
    } catch {
     // Play remains available in memory when a backup cannot be stored.
     this.writable = false;
    }
   }
   if(old.version>=17)SaveBackup.validate(old);
   else SaveBackup.inspect(old);
   const restored=migrate(old);
   if(old.version>=17)SaveBackup.validate(restored);
   return restored;
  } catch {
   this.writable = false;
   return null;
  }
 },
 write(state) {
  if (!this.writable || !state.sex) return false;
  try {
   gameStorage().setItem(SAVE_KEY, JSON.stringify(state));
   return true;
  } catch {
   return false;
  }
 },
 clear() {
  try {
   gameStorage().removeItem(SAVE_KEY);
   this.writable = true;
  } catch {}
 }
};

function save() { if(S.sex&&S.version===SAVE_VERSION)MissionSystem.sync(); return SaveSystem.write(S); }

// A corruption check for portable local files. It is not an authentication secret.
const SaveBackup={
 limit:4*1024*1024,
 checksum(raw){
  let hash=2166136261;
  for(let i=0;i<raw.length;i++)hash=Math.imul(hash^raw.charCodeAt(i),16777619);
  return (hash>>>0).toString(16).padStart(8,'0');
 },
 encode(state){
  const data=JSON.stringify(state);
  return JSON.stringify({format:'FashionFactory/1',checksum:this.checksum(data),data});
 },
 check(ok){if(!ok)throw Error('Invalid Fashion Factory save');},
 inspect(value,depth=0){
  this.check(depth<36);
  if(typeof value==='number')this.check(Number.isFinite(value)&&Math.abs(value)<=Number.MAX_SAFE_INTEGER);
  if(value&&typeof value==='object')for(const [key,v] of Object.entries(value)){
   this.check(!['__proto__','prototype','constructor'].includes(key));this.inspect(v,depth+1);
  }
 },
 parse(raw){
  this.check(typeof raw==='string'&&raw.length<=this.limit);
  const file=JSON.parse(raw);
  this.check(file?.format==='FashionFactory/1'&&typeof file.data==='string'&&this.checksum(file.data)===file.checksum);
  const state=JSON.parse(file.data);
  this.check(state.version>=17&&state.version<=SAVE_VERSION&&['male','female'].includes(state.sex));
  this.validate(state);
  const result=migrate(state);
  this.validate(result);
  return result;
 },
 validate(v){
  this.inspect(v);
  const check=this.check,amount=n=>Number.isFinite(n)&&n>=0;
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  const record=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
  check(Number.isInteger(v.version)&&amount(v.money)&&amount(v.playTime)&&record(v.player)&&record(v.lines));
  check(record(v.paid)&&record(v.built)&&record(v.revealed)&&Array.isArray(v.customers));
  check(record(v.skills)&&record(v.extraDisplays)&&record(v.customerReturnAt)&&Array.isArray(v.adCashBag));
  for(const stat of Object.values(v.skills))check(count(stat.speed)&&stat.speed<=3&&count(stat.carry)&&stat.carry<=3);
  check(v.customers.length<64&&Array.isArray(v.extraSeen));
  if(v.version>=19)check(WorldAreas.definitions.every(a=>record(v.areas?.[a.id])));
  if(v.version>=25)check(Object.hasOwn(CONFIG.team.retailReserve,v.priorityMode));
  for(const id of Object.keys(EmployeeRoles)){
   const employee=v[id];if(!employee)continue;
   if(v.version>=23)check(employee.id===id&&amount(employee.salary)&&Array.isArray(employee.history)&&amount(employee.pending));
   if(teamIDs.includes(id)){
    check(Array.isArray(employee.packages));
    for(const task of [employee.task,employee.load].filter(Boolean)){
     check(EquipmentCatalog.has(task.from)&&EquipmentCatalog.has(task.to)&&count(task.qty)&&task.qty>0&&task.qty<=15);
     check(task.owner===id&&['feed','stock','box','goods','empty'].includes(task.kind));
     check(task.kind==='box'?task.key==='sealed_box':task.kind==='empty'?task.key==='empty_box':ProductCatalog.has(task.key));
    }
   }
  }
  check(Object.values(v.paid).every(amount)&&PRODUCTS.every(p=>record(v.lines[p.id])));
  for(const [key,l] of Object.entries(v.lines)){
   check(ProductCatalog.has(key)&&record(l));
   if(v.version>=20)check(record(l.inputs));
   if(PRODUCTS.some(p=>p.id===key))check(record(l.created));
   for(const k of ['stock','ready','rawUnits','shop','produced','sold','collected'])check(count(l[k]??0));
   for(const k of ['stock','shop','ready','rawUnits'])check((l[k]??0)<1000);
   for(const k of ['speedLevel','quantityLevel','storageLevel','displayLevel'])check(count(l[k]??0)&&(l[k]??0)<=3);
   if(l.inputs)check(Object.values(l.inputs).every(count));
   for(const id of [l.selection,l.job])if(id)check(Workshops.some(g=>g.id===key&&g.products.some(p=>p[0]===id)));
  }
  for(const a of [v.player,v.helper,v.helper2,...teamIDs.map(k=>v[k])].filter(Boolean)){
   check(count(a.emptyBoxes??0)&&(a.emptyBoxes??0)<=15&&Array.isArray(a.cargo||[]));
   check(Number.isFinite(a.x)&&Number.isFinite(a.y)&&record(a.pose));
   for(const bag of [a.clothes,a.rolls]){
    check(record(bag)&&count(bag.qty)&&bag.qty<=100);
    for(const [id,n] of Object.entries(bag.counts||{}))check(ProductCatalog.has(id)&&count(n)&&n<=100);
   }
   if(teamIDs.includes(a.id))check(count(a.level)&&a.level>=1&&a.level<=5);
  }
  for(const c of [...v.customers,v.delivery].filter(Boolean)){
   check(Number.isFinite(c.x)&&Number.isFinite(c.y)&&Array.isArray(c.orders));
   for(const o of c.orders)check(ProductCatalog.has(o.type)&&count(o.want));
  }
  check(amount(v.counterCash)&&v.counterCash<1000000000&&Array.isArray(v.cashIncoming)&&Array.isArray(v.cashOutgoing));
  for(const t of [...v.cashIncoming,...v.cashOutgoing])check(amount(t.amount)&&amount(t.life)&&t.duration>0);
  if(v.cashCollection)check(v.cashCollection.interval>=.01&&v.cashCollection.packet>=1&&amount(v.cashCollection.clock)&&v.cashCollection.clock<=2&&amount(v.cashCollection.remaining));
  if(v.version>=23){
   const f=v.finance;
   check(f?.cycle?.interval===CONFIG.finance.interval&&amount(f.cycle.lastAt)&&f.cycle.lastAt<=v.playTime&&v.playTime-f.cycle.lastAt<90000);
   check(record(f.stats)&&record(f.claims)&&record(f.current?.categories)&&Array.isArray(f.cycle.warned));
   for(const list of [f.reports,f.bills,f.recent,f.ledger])check(Array.isArray(list));
   check(new Set(f.bills.map(b=>b.id)).size===f.bills.length);
   for(const b of f.bills)check(amount(b.amount)&&(b.type==='rent'?b.owner==='original':b.type==='salary'&&Object.hasOwn(EmployeeRoles,b.owner)&&v[b.owner]));
  }
  if(v.version>=21){
   const p=v.packing,ids=new Set();
   check(count(p?.empty)&&amount(p.elapsed)&&(!p.selection||ProductCatalog.has(p.selection)));
   check(record(p?.input)&&record(p.returns)&&record(p.levels)&&count(p.sequence));
   check(Object.values(p.levels).every(n=>count(n)&&n<=3));
   for(const goods of [p.input,p.returns])for(const [k,n] of Object.entries(goods))check((k==='empty_box'||ProductCatalog.has(k))&&count(n));
   for(const list of [p.stored,p.output,v.player.packages,v.dispatch_worker?.packages||[]]){
    check(Array.isArray(list));
    for(const box of list){
     check(typeof box.id==='string'&&!ids.has(box.id)&&record(box.contents));ids.add(box.id);
     check(packageCount(box.contents)>0&&packageCount(box.contents)<=CONFIG.packaging.units);
     for(const [k,n] of Object.entries(box.contents))check(ProductCatalog.has(k)&&count(n));
    }
   }
  }
  if(v.version>=22){
   const records=v.commerce?.records;
   check(Array.isArray(records)&&record(v.commerce.stats)&&new Set(records.map(c=>c.id)).size===records.length);
   for(const c of records){
    check(typeof c.id==='string'&&Object.hasOwn(CONFIG.contracts.profiles,c.profile)&&Array.isArray(c.items)&&Array.isArray(c.boxes));
    check(['available','accepted','production','ready','pickup','completed','expired','cancelled'].includes(c.status));
    for(const item of c.items)check(ProductCatalog.has(item.id)&&count(item.qty)&&count(item.prepared));
   }
  }
  if(v.goals){
   const d=v.goals,ids=new Set();
   check(record(d.counters)&&Array.isArray(d.buyers)&&d.monthly.length===4);
   for(const row of [...d.main,...d.awards,...d.special,...d.monthly,d.bonus,...d.pending]){
    check(typeof row.id==='string'&&!ids.has(row.id)&&count(row.reward)&&row.reward<=2500&&count(row.progress)&&row.target>0);
    check(['main','special','monthly','awards'].includes(row.section)&&['locked','available','active','done','claimed'].includes(row.state));
    check(row.id===[row.section,row.group,row.metric,row.target].join('.')&&row.progress<=row.target);
    if(row.state==='done'||row.state==='claimed')check(row.progress===row.target);
    const claim=(row.section==='awards'?'achievementReward:':'missionReward:')+row.id;
    check((row.state==='claimed')===Object.hasOwn(v.finance.claims,claim));
    ids.add(row.id);
   }
  }
 },
 preserve(raw){
  if(raw==null)return;
  let i=0,key;
  do{key=SAVE_KEY+'.beforeImport.'+(++i);}while(gameStorage().getItem(key)!==null);
  gameStorage().setItem(key,raw);
  return key;
 },
 replace(state){
  this.validate(state);
  this.preserve(gameStorage().getItem(SAVE_KEY));
  gameStorage().setItem(SAVE_KEY,JSON.stringify(state));
  SaveSystem.writable=true;
 }
};
