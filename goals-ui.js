'use strict';
const GoalUI={
 panel:document.getElementById('goalScreen'),button:document.getElementById('goalOpen'),
 section:'main',filter:'all',queue:[],
 category(key){
  if(['sold','vip','delivery','shoeSales','cash','checkout','restock'].includes(key))return 'sales';
  if(['contracts','buyers','packing','central','boxes'].includes(key))return 'trade';
  if(['revenue','profit','wages','rent','owner','months','settled','staff','helper','helper2','cashier'].includes(key))return 'finance';
  return ['original','workshop','advanced','distribution','areas','areasBoth','expansions','master'].includes(key)?'areasTab':'production';
 },
 icon(row){
  const img=uiElement('img');
  const key=row?.metric;
  let name={sales:'sales_medal',trade:'dispatch_trophy',finance:'finance_gold',production:'production_trophy',areasTab:'factory_trophy'}[this.category(key)];
  if(teamIDs.includes(key)||['training','allStaff','fullTeam','automation'].includes(key))name='employee_badge';
  else if(row?.level)name='finance_'+row.level;
  else if(key==='vip')name='vip_star';
  else if(['helper','helper2','cashier','staff'].includes(key))name='employee_badge';
  else if(['months','seconds','new'].includes(key))name='calendar_badge';
  else if(key==='bonus')name='reward_gift';
  else if(!row)name='mission_clipboard';
  img.src=AssetURL('assets/goals/'+name+'.png');img.alt='';
  return img;
 },
 refresh(){
  if(this.button.hidden===!!S.sex)this.button.hidden=!S.sex;
  this.button.classList.toggle('ready',!!S.goals?.available);
 },
 notify(row){
  this.queue.push({row,state:S});
  if(this.queue.length===1)this.next();
 },
 next(){
  const el=document.getElementById('goalNotice');
  if(!this.queue.length){el.hidden=true;return;}
  const {row,state}=this.queue[0];
  if(state===S){
   el.replaceChildren(this.icon(row||{metric:'new'}),uiElement('b','',row?this.label(row)+' · '+tradeMoney(row.reward):goalLabel('new')));
   el.hidden=false;sound(row?.level?920:730,.075);
   if(row?.section==='awards')el.animate([{transform:'translateY(8px) scale(.9)'},{transform:'translateY(0)'}],260);
  }
  setTimeout(()=>{this.queue.shift();this.next();},1900);
 },
 label(r){return r.level?goalLabel('a_'+r.metric)+' · '+goalLabel(r.level):goalLabel(r.metric);},
 action(name,fn,active=false){
  const el=uiElement('button',active?'selected':'',goalLabel(name));
  el.onclick=fn;return el;
 },
 redeem(id){
  const scroll=document.getElementById('goalList').scrollTop;
  if(!MissionSystem.claim(id)){document.getElementById('goalStatus').textContent=goalLabel('error');return;}
  this.draw();this.refresh();document.getElementById('goalList').scrollTop=scroll;
 },
 card(r){
  const card=uiElement('article',r.state);
  const info=uiElement('div');
  const desc=r.level?goalLabel(r.metric):r.section==='main'?r.group+' · '+goalLabel(r.group):
   r.section==='monthly'?tr('Mês')+' '+r.group+(r.deadline&&r.state!=='done'&&r.state!=='claimed'?' · '+tradeClock(r.deadline-S.playTime):''):goalLabel(this.category(r.metric));
  const progress=uiElement('progress');progress.max=r.target;progress.value=r.progress;
  info.append(uiElement('small','',desc),uiElement('strong','',this.label(r)),progress,
   uiElement('span','',I18n.number(r.progress)+' / '+I18n.number(r.target)));
  const pay=uiElement('aside');
  pay.append(uiElement('b','',tradeMoney(r.reward)));
  if(r.state==='done')pay.append(this.action('claim',()=>this.redeem(r.id)));
  else if(['claimed','locked'].includes(r.state))pay.append(uiElement('small','',goalLabel(r.state)));
  const badge=uiElement('div','goalBadge');
  badge.append(this.icon(r));
  if(r.level)badge.append(this.icon({metric:r.metric}));
  card.append(badge,info,pay);return card;
 },
 draw(){
  const book=document.getElementById('goalBook'),d=S.goals;
  const header=uiElement('header'),close=uiElement('button','','×');
  close.onclick=()=>panelClose('goalScreen');
  header.append(this.icon(),uiElement('strong','',goalLabel('title')),close);
  const tabs=uiElement('nav');
  for(const key of ['main','monthly','special','awards'])
   tabs.append(this.action(key,()=>{this.section=key;this.draw();},key===this.section));
  book.replaceChildren(header,tabs);
  let rows=d[this.section];
  if(this.section==='main')rows=rows.filter(r=>r.state!=='locked'||r.group<=2||S.areas['advanced-production'].unlocked);
  if(this.section==='monthly')rows=[...rows,d.bonus,...d.pending];
  if(this.section==='special')rows=rows.filter(r=>r.state!=='locked');
  if(this.section==='awards'){
   const filters=uiElement('nav','filters');
   for(const key of ['all','production','sales','trade','finance','areasTab','done'])
    filters.append(this.action(key,()=>{this.filter=key;this.draw();},key===this.filter));
   book.append(filters);
   rows=rows.filter(r=>this.filter==='all'||(this.filter==='done'?['done','claimed'].includes(r.state):this.category(r.metric)===this.filter));
  }
  const list=uiElement('div');list.id='goalList';
  if(!rows.length)list.append(uiElement('p','',goalLabel('empty')));
  for(const row of rows)list.append(this.card(row));
  const footer=uiElement('footer'),status=uiElement('b','',d.unlocked+' / '+d.awards.length);
  status.id='goalStatus';
  const claim=this.action('claimAll',()=>this.redeem());
  claim.disabled=!d.available;claim.textContent+=' ('+d.available+')';
  footer.append(this.icon({metric:'areas'}),status,claim);
  book.append(list,footer);
 }
};
GoalUI.button.append(GoalUI.icon());
GoalUI.button.title=goalLabel('title');
GoalUI.button.onclick=()=>{
 if(paused||!S.sex||Ads.busy)return;
 panelOpen('goalScreen');GoalUI.draw();
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!GoalUI.panel.classList.contains('hidden'))panelClose('goalScreen');
});
