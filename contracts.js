'use strict';

function freshCommerce(){
 return {sequence:1,records:[],priority:null,buyer:null,courier:null,next:null,vipNext:null,
  stats:{completed:0,expired:0,delivered:0,revenue:0,vip:0}};
}

function tradeMoney(value){
 return Number.isInteger(value)?I18n.money(value):'R$ '+I18n.number(value,{minimumFractionDigits:2,maximumFractionDigits:2});
}
const ContractSystem={
 unlocked(){
  const area=S.areas[distribution.id];
  return area.unlocked && area.ownership==='purchased' && packingNodes.every(n=>packInstalled(n.id));
 },
 active(c){return ['accepted','production'].includes(c.status);},
 ready(c){return ['ready','pickup'].includes(c.status);},
 find(id){return S.commerce.records.find(c=>c.id===id);},
 pending(){return S.commerce.records.filter(c=>this.active(c)||this.ready(c));},
 eligible(id){
  const p=ProductCatalog.get(id);
  if(!p||!isBuilt(id,'machine')||!isBuilt(id,'display'))return false;
  return id==='printed_shirt'?this.eligible('shirt'):isBuilt(id,'rack');
 },
 profiles(){
  return Object.keys(CONFIG.contracts.profiles).filter(k=>CONFIG.contracts.profiles[k].types.some(id=>this.eligible(id)));
 },
 deadline(items,profile){
  const cfg=CONFIG.contracts,count=items.reduce((n,i)=>n+i.qty,0);
  const base=count<=15?cfg.small:count<=25?cfg.medium:cfg.large;
  const pace=CONFIG.speed[actorSkills(S.player).speed],load=capacity(S.player);
  const work=items.reduce((sum,i)=>{
   const p=ProductCatalog.get(i.id),key=p.group?.id||p.id;
   const seconds=machineSeconds(key)+(i.id==='printed_shirt'?machineSeconds('shirt'):0);
   const distanceToPacker=distance(equipmentFor(p,'machine').interaction,packingNodes[1]);
   const trips=Math.ceil(i.qty/Math.min(load,machineCapacity(key)));
   return sum+i.qty*seconds+trips*2*distanceToPacker/pace;
  },0);
  const boxes=Math.ceil(count/CONFIG.packaging.units);
  const estimate=Math.ceil(work+boxes*(packLimit('seconds')+2*distance(packingOutput,packingNodes[2])/pace)+45);
  return profile==='vip_buyer'?Math.min(cfg.medium,Math.max(base,estimate)):Math.max(base,estimate);
 },
 offer(profile){
  const s=S.commerce,cfg=CONFIG.contracts,p=cfg.profiles[profile];
  if(!this.unlocked()||!p||this.pending().length>=cfg.max||s.records.some(c=>c.status==='available'))return;
  const pool=p.types.filter(id=>this.eligible(id));
  if(!pool.length)return;
  const capacityScore=Math.max(...pool.map(id=>machineCapacity(ProductCatalog.get(id).group?.id||id)));
  const progress=s.stats.completed+S.packing.levels.output+S.packing.levels.seconds+
   Math.floor((capacityScore-3)/2)+Math.floor(pool.length/3);
  const max=Math.min(p.max,packLimit('stored')*CONFIG.packaging.units,p.min+progress*3+2);
  const count=p.min+Math.floor(Math.random()*(max-p.min+1));
  const variety=Math.min(pool.length,2+Math.floor(progress/3),count);
  const items=[];
  for(let i=0;i<variety;i++){
   const id=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
   items.push({id,qty:Math.floor(count/variety)+(i<count%variety?1:0),price:ProductCatalog.get(id).salePrice,prepared:0});
  }
  const subtotal=items.reduce((sum,i)=>sum+i.price*i.qty,0),id='C'+s.sequence++;
  const c={id,profile,name:p.name,items,count,subtotal,bonus:p.bonus,total:Math.round(subtotal*(100+p.bonus))/100,
   duration:this.deadline(items,profile),expires:S.playTime+cfg.offer,status:'available',
   boxes:[],delivered:0,paymentId:'contract:'+id};
  s.records.unshift(c);
  s.next=S.playTime+cfg.interval;
  return c;
 },
 respond(c,accept){
  const s=S.commerce,b=s.buyer;
  if(!this.unlocked()||c.status!=='available'||b?.id!==c.id||b.phase!=='wait'||
   S.playTime>=c.expires||distance(S.player,b)>125||this.find(c.id)!==c)return false;
  if(accept){
   if(this.pending().length>=CONFIG.contracts.max)return false;
   c.status='accepted';c.deadline=S.playTime+c.duration;
   if(!s.priority)this.prioritize(c);
  }else c.status='cancelled';
  b.phase='leave';
  save();
  GameEvents.emit(accept?'contractAccepted':'contractRejected',{id:c.id});
  return true;
 },
 // Count earmarked output and carried cartons for packing, but only stored cartons for readiness.
 need(c){
  const needed=Object.fromEntries(c.items.map(i=>[i.id,i.qty-i.prepared]));
  for(const box of [...S.packing.output,...S.player.packages,...(S.dispatch_worker?.packages||[])]){
   if(box.destination===c.id)for(const [id,n] of Object.entries(box.contents))needed[id]-=n;
  }
  return needed;
 },
 target(){
  const c=this.find(S.commerce.priority);
  if(!c||!this.active(c))return null;
  const need=this.need(c),goods=depositedGoods();
  if(!packageCount(need)||Object.entries(goods).some(([id,n])=>!(need[id]>=n)))return null;
  return {c,need,size:Math.min(packageCount(need),CONFIG.packaging.units)};
 },
 releaseInputs(id){
  const p=S.packing;
  if(!id||p.inputOrder!==id)return;
  for(const [k,n] of Object.entries(depositedGoods())){
   p.returns[k]=(p.returns[k]||0)+n;delete p.input[k];
  }
  p.elapsed=0;p.inputOrder=null;p.automated=false;
 },
 prioritize(c){
  if(c&&(!this.active(c)||this.find(c.id)!==c))return false;
  if(S.commerce.priority!==c?.id)this.releaseInputs(S.commerce.priority);
  S.commerce.priority=c?.id||null;
  S.packing.autoBatch=false;
  S.packing.selection='';
  if(c)for(const box of S.packing.stored)this.reserve(c,box);
  return true;
 },
 reserve(c,box){
  if(!c||!this.active(c)||this.find(c.id)!==c||!S.packing.stored.includes(box)||
     box.contractId||box.dispatch!=='available'||box.preparation!=='sealed')return false;
  const need=this.need(c),size=packageCount(box.contents);
  const units=CONFIG.packaging.units;
  // A short final carton can reach storage first if the player carries several at once.
  if((size!==units && size!==packageCount(need)%units)||size<=0||
    !Object.entries(box.contents).every(([id,n])=>Number.isInteger(n)&&n>0&&need[id]>=n))return false;
  box.contractId=c.id;box.dispatch='reserved';c.boxes.push(box.id);
  for(const i of c.items)i.prepared+=box.contents[i.id]||0;
  c.status='production';
  if(c.items.every(i=>i.prepared===i.qty)){
   c.status='ready';c.deadline=null;
   this.releaseInputs(c.id);
  if(S.commerce.priority===c.id)S.commerce.priority=null;
   toast('Retirada disponível · {id}',{id:c.id});
   GameEvents.emit('contractReady',{id:c.id});
  }
  return true;
 },
 release(c){
  if(!this.active(c)||this.find(c.id)!==c)return false;
  for(const box of S.packing.stored)if(box.contractId===c.id){
   box.contractId=null;box.dispatch='available';
  }
  c.boxes=[];
  for(const item of c.items)item.prepared=0;
  this.releaseInputs(c.id);
  if(S.commerce.priority===c.id)S.commerce.priority=null;
  return true;
 },
 close(c,expired=false){
  const s=S.commerce;
  if(this.find(c.id)!==c||(!this.active(c)&&c.status!=='ready'&&!(expired&&c.status==='available')))return false;
  if(expired&&c.status==='ready')return false;
  const accepted=c.status!=='available';
  for(const box of [...S.packing.stored,...S.packing.output,...S.player.packages,...(S.dispatch_worker?.packages||[])]){
   if(box.contractId===c.id){box.contractId=null;box.dispatch='available';}
   if(box.destination===c.id)delete box.destination;
  }
  for(const b of [s.buyer,s.courier])if(b?.id===c.id)b.phase='leave';
  this.releaseInputs(c.id);
  if(s.priority===c.id)s.priority=null;
  c.boxes=[];c.status=expired?'expired':'cancelled';
  if(expired){
   if(accepted)s.stats.expired++;
   toast('Prazo encerrado · {id}',{id:c.id});
   GameEvents.emit('contractExpired',{id:c.id});
  }
  save();return true;
 },
 handoff(c){
  const s=S.commerce,b=s.courier,stock=S.packing.stored;
  if(!b||b.id!==c.id||b.phase!=='wait'||distance(S.player,b)>95||!this.ready(c)||this.find(c.id)!==c)return false;
  const index=stock.findIndex(box=>box.id===c.boxes[0]&&box.contractId===c.id);
  if(index<0)return false;
  const qty=packageCount(stock[index].contents),last=c.boxes.length===1;
  if(last&&(c.delivered+qty!==c.count||!Economy.post(S,'contract',c.total,c.id,{claim:c.paymentId})))return false;
  stock.splice(index,1);c.boxes.shift();c.delivered+=qty;s.stats.delivered+=qty;
  c.status=last?'completed':'pickup';
  if(last){
   c.paid=true;b.phase='leave';s.stats.completed++;s.stats.revenue+=c.total;
   GameEvents.emit('contractCompleted',{id:c.id,quantity:c.delivered});
  }
  save();
  burst(b.x,b.y-40,'#ffd241');
  if(last){
   GameEvents.emit('commercialRevenueReceived',{id:c.id,value:c.total,paymentId:c.paymentId});
   toast('Contrato pago · {sum}',{sum:tradeMoney(c.total)});
   sound(900,.15);
  }
  return true;
 },
 visitor(profile,id=null){
  return {...distribution.buyers.entry,profile,id,phase:'walk',pose:{direction:'down',moving:false,distance:0},tick:0};
 },
 walk(key,dt){
  const s=S.commerce,b=s[key],pickup=key==='courier',cfg=CONFIG.contracts;
  if(!b)return;
  const target=pickup?distribution.buyers.pickup:packingNodes[3];
  if(b.phase==='leave'){
   if(navigate(b,distribution.buyers.exit,dt,cfg.walk))s[key]=null;
  }else if(b.phase==='walk'){
   if(!navigate(b,{x:target.x+68,y:target.y},dt,cfg.walk))return;
   b.phase='wait';b.pose.direction='down';b.pose.moving=false;
   if(!pickup){
    const c=this.offer(b.profile);
    if(!c){b.phase='leave';return;}
    b.id=c.id;
    toast('Proposta no balcão');
    GameEvents.emit('contractOffered',{id:c.id});
   }
   save();
  }else if(pickup){
   b.tick=distance(S.player,b)<=95?b.tick+dt:0;
   if(b.tick>=cfg.handoff){b.tick=0;this.handoff(this.find(b.id));}
  }
 },
 update(dt){
  if(!this.unlocked())return;
  const s=S.commerce,cfg=CONFIG.contracts;
  s.next??=S.playTime+cfg.first;
  for(const c of s.records){
   if(c.status==='available'&&S.playTime>=c.expires)this.close(c,true);
   if(!this.active(c))continue;
   if(S.playTime>=c.deadline)this.close(c,true);
   else if(!c.warned&&c.deadline-S.playTime<=60){c.warned=true;toast('Último minuto · {id}',{id:c.id});}
  }
  const pending=this.pending();
  if(!s.buyer&&S.playTime>=s.next&&pending.length<cfg.max){
   const pool=this.profiles();
   if(pool.length)s.buyer=this.visitor(pool[Math.floor(Math.random()*pool.length)]);
  }
  if(!s.courier){
   const c=pending.reverse().find(c=>this.ready(c));
   if(c)s.courier=this.visitor(c.profile,c.id);
  }
  this.walk('buyer',dt);this.walk('courier',dt);
 }
};
