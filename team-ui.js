'use strict';
const teamStrings={};
for(const line of `
6|Equipe especializada|Specialist team|Fachkräfte|Équipe spécialisée|专业团队|専門チーム|Equipo especializado
advanced_production_operator|Operadora de produção|Production operator|Maschinenführerin|Opératrice de production|生产操作员|生産担当|Operaria de producción
advanced_restock_worker|Repositor de produtos|Stock clerk|Warenauffüller|Employé de rayon|补货员|品出し担当|Reponedor
packing_worker|Embaladora|Packer|Verpackerin|Emballeuse|包装员|梱包担当|Empaquetadora
dispatch_worker|Expedidor|Dispatcher|Versandmitarbeiter|Agent d’expédition|发货员|発送担当|Expedidor
training|Melhorar um especialista|Upgrade a specialist|Fachkraft verbessern|Améliorer un spécialiste|升级专业员工|専門職を強化|Mejorar un especialista
allStaff|Contratar os sete funcionários|Hire all seven employees|Alle sieben einstellen|Recruter les sept employés|雇用七名员工|7人を雇用|Contratar a los siete
fullTeam|Equipe completa|Full team|Vollständiges Team|Équipe complète|完整团队|全員集合|Equipo completo
autoProduction|Produção automatizada|Automated production|Automatische Produktion|Production automatisée|自动生产|自動生産|Producción automatizada
logistics|Especialista em logística|Logistics expert|Logistikprofi|Expert en logistique|物流专家|物流の達人|Experto en logística
automation|Mestre da automação|Automation master|Automatisierungsprofi|Maître de l’automatisation|自动化大师|自動化の達人|Maestro de automatización
retail|Priorizar loja|Shop first|Laden zuerst|Priorité boutique|商店优先|店舗優先|Priorizar tienda
commercial|Priorizar contratos|Contracts first|Verträge zuerst|Priorité contrats|合同优先|契約優先|Priorizar contratos
balanced|Distribuição equilibrada|Balanced distribution|Ausgewogen|Répartition équilibrée|均衡分配|均等配分|Distribución equilibrada
hire|Contratar|Hire|Einstellen|Recruter|雇用|雇用|Contratar
pause|Pausar com salário|Pause with pay|Bezahlt pausieren|Pause rémunérée|带薪暂停|有給で停止|Pausar con sueldo
resume|Retomar trabalho|Resume work|Weiterarbeiten|Reprendre|复工|仕事を再開|Reanudar
paused|Pausa remunerada|Paid break|Bezahlte Pause|Pause rémunérée|带薪休息|有給休憩|Pausa pagada
suspended|Suspenso|Suspended|Suspendiert|Suspendu|停工|休職|Suspendido
level|Nível|Level|Stufe|Niveau|等级|レベル|Nivel
capacity|Capacidade|Capacity|Kapazität|Capacité|容量|容量|Capacidad
speed|Velocidade|Speed|Tempo|Vitesse|速度|速度|Velocidad
upgrade|Melhorar|Upgrade|Verbessern|Améliorer|升级|強化|Mejorar
idle|Aguardando tarefa|Awaiting task|Wartet auf Aufgabe|En attente|等待任务|待機中|Esperando tarea
fetch|Buscando materiais|Fetching supplies|Material holen|Collecte|取货中|集荷中|Recogiendo
carry|Transportando|Carrying|Transportiert|Transport|搬运中|運搬中|Transportando
feed|Abastecendo máquina|Feeding machine|Maschine beladen|Alimentation machine|添加原料|材料補充中|Abasteciendo máquina
stock|Repondo expositor|Restocking display|Regal auffüllen|Réassort|补货中|品出し中|Reponiendo
goods|Separando produtos|Sorting goods|Waren sortieren|Tri des produits|分拣中|仕分け中|Separando productos
empty|Buscando caixa vazia|Fetching empty box|Leerkarton holen|Collecte de carton|取空箱|空箱を運搬|Buscando caja
box|Armazenando caixas|Storing boxes|Kartons lagern|Stockage|存箱中|箱を保管|Almacenando cajas
waiting|Aguardando espaço|Waiting for space|Wartet auf Platz|En attente de place|等待空间|空き待ち|Esperando espacio
confirm|Contratar por proximidade?|Hire by proximity?|In der Nähe einstellen?|Recruter à proximité ?|靠近雇用？|近づいて雇用しますか？|¿Contratar por proximidad?
`.trim().split('\n')){
 const [id,pt,...texts]=line.split('|');
 teamStrings[id]=pt;
 if(!GoalText[id])GoalText[id]=pt;
 if(!LANGUAGE_DATA[pt])I18n.addTranslations({[pt]:texts});
}
const teamText=key=>tr(teamStrings[key]);
function offerTeamHire(r){
 GamePlatform.confirm(teamText('confirm')+'\n'+tr(r.name)+' · '+tradeMoney(r.price)+'\n'+tr('Salário')+' · '+tradeMoney(r.salary)+' / '+tr('Mês'),ok=>{
  S.hiringConsent=ok?r.id:'skip:'+r.id;stopInputs();last=performance.now();
 });
}
function renderTeam({body,card,row,button,money,pay,due}){
 if(!S.areas["advanced-production"].unlocked&&!teamIDs.some(id=>S[id])){if(!Finance.staff(S).length)card("Nenhum funcionário","👥");return;}
 const top=card(teamStrings[6],'⚙');
 const select=uiElement('select');
 for(const key of ['balanced','retail','commercial'])select.add(new Option(teamText(key),key));
 select.value=S.priorityMode;select.onchange=()=>{S.priorityMode=select.value;save();};top.append(select);
 const redraw=fn=>()=>{const scroll=body.scrollTop;fn();save();renderBank();body.scrollTop=scroll;refreshHUD();};
 for(const id of teamIDs){
  if(!S[id]&&!S.areas[EmployeeRoles[id].area].unlocked)continue;
  const e=S[id],r=EmployeeRoles[id],el=card(r.name);
  const portrait=uiElement('img');portrait.src=teamSprites[id].down.src;el.prepend(portrait);
  el.append(uiElement('small','',r.person+' · '+goalLabel(r.area===distribution.id?'4':'3')));
  row(el,'Salário',money(r.salary)+' / '+tr('Mês'));
  if(!e){
   const left=r.price-(S.paid[id]||0);
   row(el,'Contratação',money(r.price-left)+' / '+money(r.price));
   button(el,Team.eligible(id)?teamStrings.hire:GoalText.locked,redraw(()=>Team.pay(id,left)),
    !Team.eligible(id)||S.money<left||!!S.areas.original.pending);
   continue;
  }
  row(el,teamStrings.level,e.level+' / 5');
  row(el,teamStrings.capacity,Team.capacity(e));
  row(el,teamStrings.speed,Math.round(CONFIG.team.rates[e.level-1]*100)+'%');
  row(el,'Pagamento',e.pending?tr('Em atraso')+' · '+money(e.pending):tr('Em dia'),e.pending?'bad':'good');
  row(el,'Próximo vencimento',money(Finance.salary(S,e))+' · '+due);
  if(e.graceUntil&&e.active)row(el,'Tolerância',tradeClock(e.graceUntil-S.playTime));
  if(e.pending)pay(el,S.finance.bills.filter(b=>b.owner===id),'Regularizar');
  const task=e.task||e.load;
  const label=task?(ProductCatalog.get(task.key)?.name||'📦')+' × '+task.qty:'';
  row(el,teamStrings[!e.active?'suspended':e.paused?'paused':e.activity],label);
  button(el,teamStrings[e.paused?'resume':'pause'],redraw(()=>{e.paused=!e.paused;Team.release(e);}),!e.active);
  const cost=CONFIG.team.prices[e.level-1];
  if(cost)button(el,teamStrings.upgrade,redraw(()=>Team.upgrade(id)),S.money<cost||!!S.areas.original.pending).textContent+=' · '+money(cost);
 }
}
const teamSprites={};
for(const id of teamIDs){
 teamSprites[id]={};
 for(const [key,view] of Object.entries({up:'back',down:'front',left:'left',right:'right'})){
  const image=new Image();image.src=AssetURL('assets/team/'+id+'_'+view+'.png');teamSprites[id][key]=image;
 }
}

function drawTeam(e){
 const face=e.pose.direction,im=teamSprites[e.id][face];
 if(!im?.naturalWidth)return;
 const side=face==='right'?1:face==='left'?-1:0;
 const step=e.pose.moving?Math.sin(e.pose.distance/11):0;
 const bend=Math.max(0,1-(S.playTime-(e.action??-1))/.35);
 const h=106,w=h*im.naturalWidth/im.naturalHeight,hip=.76;
 const lift=Math.abs(step)*2+Math.sin(S.playTime*2.6)*.55-bend*5;
 ctx.save();ctx.translate(e.x,e.y);
 function cargo(){
  const t=e.load;if(!t)return;
  const sprite=t.kind==='box'||t.kind==='empty'?t.key:t.kind==='feed'&&t.key!=='shirt'?ProductCatalog.get(t.key).group.kit:'item_'+t.key;
  for(let j=0;j<Math.min(t.qty,3);j++)img(sprite,side*18-17,-64-lift-j*7,34,30);
 }
 if(face==='up')cargo();
 // Pivot each leg at the hip, lift the trailing foot and keep the planted foot at ground level.
 const y=-h*(1-hip)-lift;
 for(const sign of [-1,1]){
  ctx.save();ctx.translate(0,y);
  ctx.rotate(step*sign*(side ? .34 : .09));
  const x=sign===1 ? .5 : 0;
  ctx.drawImage(im,x*im.width,hip*im.height,im.width/2,(1-hip)*im.height,
   (x-.5)*w,-1,w/2,1-y-Math.max(0,sign*step)*5);
  ctx.restore();
 }
 ctx.translate(0,y);ctx.rotate(step*.025+side*bend*.18);
 ctx.drawImage(im,0,0,im.width,im.height*hip,-w/2,-h*hip,w,h*hip+1);
 ctx.restore();
 if(face!=='up'&&e.load){
  ctx.save();ctx.translate(e.x,e.y);cargo();
  ctx.fillStyle=e.id===restockID?'#ad633c':'#f3b583';ctx.strokeStyle='#753d31';ctx.lineWidth=1.3;
  for(const sign of side?[side]:[-1,1]){
   ctx.beginPath();ctx.ellipse(sign*(side?14:15),-41-lift,4,5,sign*.6,0,Math.PI*2);
   ctx.fill();ctx.stroke();
  }
  ctx.restore();
 }
}
