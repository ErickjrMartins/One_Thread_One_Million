'use strict';

const EmployeeRoles = {
 helper: {role: 'production', area: 'original', price: CONFIG.helperPrice, name:'Ajudante 1',salary:CONFIG.finance.wages.helper, speed: CONFIG.helperSpeed, capacity: CONFIG.capacity},
 helper2: {role: 'production', area: 'original', price: CONFIG.helper2Price, name:'Ajudante 2',salary:CONFIG.finance.wages.helper2, speed: CONFIG.helperSpeed, capacity: CONFIG.capacity},
 cashier: {role: 'checkout', area: 'original', price: CONFIG.cashierPrice, name:'Atendente',salary:CONFIG.finance.wages.cashier, speed: [0], capacity: [0]}
};

function employeeState(id, employee,state=S){
 const profile=EmployeeRoles[id];
 return {id,role:profile.role,area:profile.area,active:true,name:profile.name,salary:profile.salary,hiredAt:state.playTime,hiredMonth:state.finance.cycle.month,workFrom:state.playTime,worked:0,pending:0,graceUntil:null,nextDue:Finance.due(state),history:[],paymentStatus:'current',...employee};
}

const helpers=()=>[S.helper,S.helper2].filter(Boolean);

function helperAvailable(){return !!S.built.checkout&&PRODUCTS.filter(p=>isBuilt(p.id,'machine')&&isBuilt(p.id,'display')).length>=2;}
function helper2Available(){return !!S.helper&&PRODUCTS.slice(0,3).every(p=>isBuilt(p.id,'display'));}
function helper2Node(){return {id:'helper2',kind:'helper2',label:tr('AJUDANTE 2'),price:EmployeeRoles.helper2.price,...HELPER2_PAD};}
function cashierAvailable(){return !!S.built.checkout&&PRODUCTS.filter(p=>isBuilt(p.id,'machine')).length>=3;}
function helperNode(){return {id:'helper',kind:'helper',label:tr('AJUDANTE'),price:EmployeeRoles.helper.price,...HELPER_PAD};}
function cashierNode(){return {id:'cashier',kind:'cashier',label:tr('ATENDENTE DO CAIXA'),price:EmployeeRoles.cashier.price,...CASHIER_PAD};}

function helperNeed(a,p){
 const sites=displaySites(p),min=Math.min(...sites.map(displayStock)),total=sites.reduce((n,s)=>n+displayStock(s),0),other=helpers().filter(h=>h.active!==false&&h!==a&&h.taskType===p.id).length;
 return {p,min,total,score:(min===0?0:100)+min*10+other*28+(a.taskType===p.id?-4:0)+distance(a,point(p,'machine'))/500};
}
function updateHelper(dt){for(const a of helpers())if(a.active!==false)updateOneHelper(a,dt);}
function updateOneHelper(a,dt){
 syncClothes(a);syncRolls(a);
 const jobs=PRODUCTS.filter(p=>isBuilt(p.id,'machine')&&displaySites(p).some(s=>displayStock(s)<displayCapacity(s))).map(p=>helperNeed(a,p)).sort((u,v)=>u.score-v.score);
 const drops=jobs.flatMap(j=>displaySites(j.p).filter(s=>displayStock(s)<displayCapacity(s)&&garmentCount(a,j.p.id)>0).map(site=>({p:j.p,site}))).sort((u,v)=>displayStock(u.site)-displayStock(v.site)||distance(a,displayPoint(u.site))-distance(a,displayPoint(v.site)));
 const needed=jobs.filter(j=>garmentDemand(j.p.id)>0);
 // Fill a clothing batch before setting out. Once delivering, empty the batch
 // before gathering again. A partial batch is enough when no further stock fits.
 if(!a.clothes.qty)a.delivering=false;
 if(a.clothes.qty>=capacity(a)||(a.clothes.qty>0&&!needed.length))a.delivering=true;
 let target=null,kind=null,p=null,site=null,returning=false,returningRoll=false;
 const drop=d=>{p=d.p;site=d.site;kind='display';target=displayPoint(site);};
 const surplus=PRODUCTS.find(q=>garmentCount(a,q.id)>0&&displaySites(q).every(s=>displayStock(s)>=displayCapacity(s))&&S.lines[q.id].ready<machineCapacity(q.id));
 if(drops.length&&a.delivering)drop(drops[0]);
 else if(surplus){p=surplus;kind='machine';target=point(p,kind);returning=true;}
 else if(a.clothes.qty<capacity(a)){
  const job=needed.find(j=>S.lines[j.p.id].ready>0)||needed[0];if(job){p=job.p;a.taskType=p.id;const l=S.lines[p.id];
   if(l.ready>0&&garmentDemand(p.id)>0&&(carryCount(a)<capacity(a)||a.rolls.qty>0)){kind='machine';target=point(p,kind);}
   else if(a.rolls.qty){
    const feed=needed.find(j=>rollCount(a,j.p.id)>0&&S.lines[j.p.id].rawUnits+j.p.transport.rollUnits<=Object.values(j.p.recipe.capacity.input)[0]);
    if(feed){p=feed.p;const line=S.lines[p.id],canGather=distance(a,point(p,'rack'))<66&&a.taskType===p.id&&carryCount(a)<capacity(a)&&line.stock>0&&rollCount(a,p.id)<Math.ceil((Object.values(p.recipe.capacity.input)[0]-line.rawUnits)/p.transport.rollUnits);kind=canGather?'rack':'machine';target=point(p,kind);}
    else{p=PRODUCTS.find(q=>rollCount(a,q.id)>0);kind='rack';target=point(p,kind);returningRoll=true;}
   }else{kind=l.rawUnits>0?'machine':'rack';target=point(p,kind);}
  }else if(drops.length)drop(drops[0]);
 }
 if(!target&&a.rolls.qty){p=PRODUCTS.find(q=>rollCount(a,q.id)>0);kind='rack';target=point(p,kind);returningRoll=true;}
 if(target){a.workTarget={type:p.id,kind,siteId:site?.id,returning,returningRoll};navigate(a,target,dt,speed(a));interactActor(a,dt);}else{a.taskType=null;a.workTarget=null;setPose(a,0,0);}
}
