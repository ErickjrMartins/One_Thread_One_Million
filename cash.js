'use strict';
const CashFlow={shownMoney:0,bounces:[0,0,0,0,0,0],popup:null,
 resetVisual(){this.shownMoney=S.money;this.bounces=[0,0,0,0,0,0];this.popup=null;},
 nextId(){return S.cashSequence++;},
 slotPosition(slot,amount=S.counterCash){
  const row=Math.floor(slot/2),col=slot%2,block=counterBlocks(amount).find(b=>b.row===row&&b.col===col);
  return {x:CHECKOUT.x+CHECKOUT.w*(.48-row*.10+col*.23),y:CHECKOUT.y+CHECKOUT.h*(.44+row*.14)-(block?.height||3)-7};
 },
 sale(customer,amount){
  const reserved=S.counterCash+S.cashIncoming.reduce((sum,n)=>sum+n.amount,0),slot=Math.ceil(reserved/CONFIG.cashUnit)%6;
  S.cashIncoming.push({id:this.nextId(),amount,slot,vip:!!customer.retailVIP,x:customer.x+14,y:customer.y-43,life:0,duration:.42});
 },
 direct(amount,source,type){
  S.cashOutgoing.push({id:this.nextId(),amount,type,x:source.x,y:source.y,life:0,duration:.54});GameAudio.register();
 },
 requestCollection(){
  if(!atCheckout()||S.counterCash<=0||S.cashCollection)return false;
  const packet=Math.max(CONFIG.cashUnit,Math.ceil(S.counterCash/(10*CONFIG.cashUnit))*CONFIG.cashUnit),packets=Math.ceil(S.counterCash/packet);
  S.cashCollection={remaining:S.counterCash,vip:S.counterVIP||0,packet,interval:Math.max(.06,Math.min(.09,.95/packets)),clock:0,slotCursor:(Math.ceil(S.counterCash/CONFIG.cashUnit)-1)%6};save();return true;
 },
 isCollecting(){return S.cashOutgoing.length>0||!!S.cashCollection;},
 update(dt){
  let dirty=false;
  for(let i=S.cashIncoming.length-1;i>=0;i--){const n=S.cashIncoming[i];n.life+=dt;if(n.life+1e-8>=n.duration){S.counterCash+=n.amount;if(n.vip)S.counterVIP=(S.counterVIP||0)+n.amount;this.bounces[n.slot]=.28;S.cashIncoming.splice(i,1);dirty=true;}}
  for(let i=S.cashOutgoing.length-1;i>=0;i--){const n=S.cashOutgoing[i];n.life+=dt;if(n.life+1e-8>=n.duration){if(n.vip)Economy.post(S,'vip',n.vip,'checkout');
    if(n.amount>(n.vip||0))Economy.post(S,n.type??'legacyCredit',n.amount-(n.vip||0),n.type==='onlineOrder'?'online':'checkout');
    S.cashOutgoing.splice(i,1);this.popup={amount:(this.popup?.amount||0)+n.amount,remaining:1.1};dirty=true;}}
  if(atCheckout()&&!S.cashCollection&&S.counterCash>0)this.requestCollection();
  const collection=S.cashCollection;
  if(collection){
   collection.clock+=dt;
   while(collection.clock>=collection.interval&&collection.remaining>0&&S.counterCash>0){
    collection.clock-=collection.interval;const amount=Math.min(collection.packet,collection.remaining,S.counterCash),available=counterBlocks().map(b=>b.row*2+b.col);
    let slot=collection.slotCursor??(Math.ceil(S.counterCash/CONFIG.cashUnit)-1)%6;
    for(let i=0;i<6&&!available.includes(slot);i++)slot=(slot+5)%6;
    const origin=this.slotPosition(slot);collection.slotCursor=(slot+5)%6;
    S.counterCash-=amount;collection.remaining-=amount;
    const vip=Math.min(collection.vip||0,amount);
    collection.vip=(collection.vip||0)-vip;S.counterVIP=(S.counterVIP||0)-vip;
    S.cashOutgoing.push({id:this.nextId(),amount,vip,type:'clothingSale',x:origin.x,y:origin.y,life:0,duration:.44+(S.cashSequence%3)*.035});dirty=true;
   }
   if(collection.remaining<=0||S.counterCash<=0){S.cashCollection=null;dirty=true;}
  }
  for(let i=0;i<6;i++)this.bounces[i]=Math.max(0,this.bounces[i]-dt);
  if(this.popup){this.popup.remaining-=dt;if(this.popup.remaining<=0)this.popup=null;}
  if(S.money<=this.shownMoney)this.shownMoney=S.money;
  else{this.shownMoney+=(S.money-this.shownMoney)*(1-Math.exp(-dt*20));if(S.money-this.shownMoney<.02)this.shownMoney=S.money;}
  if(dirty)save();
 },
 blockScale(slot){const time=this.bounces[slot];return time>0?1+Math.sin((1-time/.28)*Math.PI)*.12:1;},
 drawBundle(x,y,amount=CONFIG.cashUnit,angle=0,scale=1){
  const h=3+Math.min(5,Math.ceil(amount/CONFIG.cashUnit)-1);ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);ctx.strokeStyle='#315a18';ctx.lineWidth=1.4;
  ctx.fillStyle='#418e22';ctx.beginPath();ctx.moveTo(-13,1);ctx.lineTo(10,4);ctx.lineTo(10,4-h);ctx.lineTo(-13,1-h);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#2e731d';ctx.beginPath();ctx.moveTo(10,4);ctx.lineTo(15,-8);ctx.lineTo(15,-8-h);ctx.lineTo(10,4-h);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#7cc52e';ctx.beginPath();ctx.moveTo(-8,-12-h);ctx.lineTo(15,-8-h);ctx.lineTo(10,4-h);ctx.lineTo(-13,-h);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#d6ee85';ctx.beginPath();ctx.moveTo(-5,-8-h);ctx.lineTo(10,-6-h);ctx.lineTo(6,-h);ctx.lineTo(-8,-2-h);ctx.closePath();ctx.fill();ctx.fillStyle='#f3f7b1';ctx.fillRect(-1,-6-h,6,3);ctx.restore();
 },
 draw(){
  for(const n of S.cashIncoming){const t=Math.min(1,n.life/n.duration),u=1-(1-t)**2,p=this.slotPosition(n.slot,S.counterCash+n.amount),x=n.x+(p.x-n.x)*u,y=n.y+(p.y-n.y)*u-Math.sin(t*Math.PI)*24;
   this.drawBundle(x,y,n.amount,-.18*(1-t),.78+.22*t);
  }
  for(const n of S.cashOutgoing){const t=Math.min(1,n.life/n.duration),u=t*t,tx=S.player.x,ty=S.player.y-52,x=n.x+(tx-n.x)*u,y=n.y+(ty-n.y)*u-Math.sin(t*Math.PI)*32;
   ctx.save();ctx.globalAlpha=t>.84?(1-t)/.16:1;this.drawBundle(x,y,n.amount,Math.sin(t*Math.PI)*.22,.98-.35*t);ctx.restore();
  }
  if(this.popup){const rise=(1.1-this.popup.remaining)*20;ctx.save();ctx.globalAlpha=Math.min(1,this.popup.remaining*3);text('+ '+I18n.money(this.popup.amount),S.player.x,S.player.y-120-rise,19,'#15964c');ctx.restore();}
 }
};
