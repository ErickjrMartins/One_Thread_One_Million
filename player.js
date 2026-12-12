'use strict';

const actor=(sex,x,y)=>({sex,x,y,emptyBoxes:0,packages:[],rolls:emptyBag(),clothes:emptyBag(),pose:{direction:'down',moving:false,distance:0},cooldown:0,cargo:[]});

const actorSkills=a=>S.skills[a===S.helper2?'helper2':a.sex]||{speed:0,carry:0};
const capacity=a=>(EmployeeRoles[a.id]?.capacity??CONFIG.capacity)[actorSkills(a).carry]||3;
const speed=a=>(EmployeeRoles[a.id]?.speed??(helpers().includes(a)?CONFIG.helperSpeed:CONFIG.speed))[actorSkills(a).speed??0]*(a===S.player&&S.bootsRemaining>0?CONFIG.bootMultiplier:1);

function buySkill(sex,kind){
 if((sex==='helper2'&&!S.helper2)||(sex!==S.sex&&sex!=='helper2'&&!S.helper)){toast('Contrate o ajudante primeiro');return false;}
 const stat=S.skills[sex],level=stat[kind];if(level>=3)return false;const cost=(kind==='speed'?CONFIG.speedPrice:CONFIG.carryPrice)[level];if(!Economy.post(S,'upgrade',-cost,sex+':'+kind)){toast('Dinheiro insuficiente');return false;}stat[kind]++;save();renderUpgrades();return true;
}

function updatePlayer(dt) {
 const boosted=S.bootsRemaining>0;
 S.bootsRemaining=Math.max(0,S.bootsRemaining-dt);
 if(boosted&&!S.bootsRemaining)Ads.endBoost();
 const a=S.player;
 const dx=joy.x+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 const dy=joy.y+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
 const length=Math.hypot(dx,dy);
 if(length>.1)move(a,dx/Math.max(1,length)*speed(a)*dt,dy/Math.max(1,length)*speed(a)*dt);
 else setPose(a,0,0);
}
