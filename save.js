'use strict';

const SAVE_VERSION=25;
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
   raw = localStorage.getItem(SAVE_KEY);
   if (raw === null) return null;
   old = JSON.parse(raw);
   if (!old || typeof old !== 'object' || Array.isArray(old)) throw new Error('Invalid save');
   if (old.version > SAVE_VERSION || ![null, 'male', 'female'].includes(old.sex)) {
    this.writable = false;
    return null;
   }
   if (!old.sex) return null;
   if (old.version !== SAVE_VERSION) {
    const backupKey = SAVE_KEY + '.backup.v' + (Number.isInteger(old.version) ? old.version : 'legacy');
    try {
     let key = backupKey, index = 1;
     for (let previous = localStorage.getItem(key); previous !== raw; previous = localStorage.getItem(key)) {
      if (previous === null) {
       localStorage.setItem(key, raw);
       break;
      }
      key = backupKey + '.' + (++index);
     }
    } catch {
     // Play remains available in memory when a backup cannot be stored.
     this.writable = false;
    }
   }
   return migrate(old);
  } catch {
   this.writable = false;
   return null;
  }
 },
 write(state) {
  if (!this.writable || !state.sex) return false;
  try {
   localStorage.setItem(SAVE_KEY, JSON.stringify(state));
   return true;
  } catch {
   return false;
  }
 },
 clear() {
  try {
   localStorage.removeItem(SAVE_KEY);
   this.writable = true;
  } catch {}
 }
};

function save() { if(S.sex&&S.version===SAVE_VERSION)MissionSystem.sync(); return SaveSystem.write(S); }
