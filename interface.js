'use strict';
function uiElement(tag,className,text){const e=document.createElement(tag);if(className)e.className=className;if(text!==undefined)e.textContent=text;return e;}
function panelOpen(id){if(!S.sex)return;paused=true;stopInputs();document.getElementById(id).classList.remove('hidden');}
function panelClose(id){document.getElementById(id).classList.add('hidden');paused=false;stopInputs();}
function upgradeRow({id,label,description,level,cost,locked,action,icon}){
 const row=uiElement('div','upgradeRow'),symbol=uiElement('span','upgradeSymbol',icon),body=uiElement('div','upgradeWords');
 body.append(uiElement('strong','',label),uiElement('span','upgradeDescription',description));
 const progress=uiElement('span','levelDots');progress.setAttribute('aria-label',tr('Nível {level} de 3',{level}));for(let i=1;i<=3;i++)progress.append(uiElement('i',i<=level?'filled':''));progress.append(uiElement('span','levelText',tr('Nível {level} / 3',{level})));body.append(progress);
 const button=uiElement('button','priceButton',level>=3?tr('Máximo'):I18n.money(cost));button.id=id;button.disabled=!!locked||level>=3||S.money<cost;button.title=locked?tr('Contrate o ajudante no cenário'):level>=3?tr('Melhoria completa'):tr('Comprar {label}',{label});button.onclick=action;
 row.append(symbol,body,button);return row;
}
function upgradeCard(title,src,subtitle,color){
 const card=uiElement('section','upgradeCard '+color),head=uiElement('div','upgradeHead'),portrait=uiElement('img','upgradePortrait');portrait.src=AssetURL(src);portrait.alt='';const label=uiElement('div');label.append(uiElement('h3','',title));if(subtitle)label.append(uiElement('p','',subtitle));head.append(portrait,label);card.append(head);return card;
}
function renderUpgrades(){
 const content=document.getElementById('upgradeContent'),scroll=content.scrollTop,focus=document.activeElement?.id;content.replaceChildren();document.getElementById('upgradeWallet').textContent=I18n.money(S.money);
 for(const key of [S.sex,S.sex==='male'?'female':'male','helper2']){
  const helper=key!==S.sex,skills=S.skills[key],locked=key==='helper2'?!S.helper2:helper&&!S.helper,portraitSex=key==='helper2'?'male':key,src=key==='helper2'?MotionSprites.portrait():portraitSex==='male'?'assets/characters/F1.webp':'assets/characters/BF5.webp',card=upgradeCard(helper?(key==='helper2'?tr('Ajudante 2'):tr('Ajudante 1')):tr('Você'),src,locked?tr('Disponível após contratar'):helper?tr('Seu parceiro na fábrica'):tr('Vamos deixar tudo mais rápido!'),helper?'cardGreen':'cardBlue');
  const sp=skills.speed,cp=skills.carry,speeds=helper?CONFIG.helperSpeed:CONFIG.speed;
  card.append(upgradeRow({id:'upgrade-'+key+'-speed',label:tr('Velocidade'),description:sp>=3?tr('Passos na velocidade máxima'):tr('Anda {percent}% mais rápido',{percent:Math.round((speeds[sp+1]/speeds[sp]-1)*100)}),level:sp,cost:CONFIG.speedPrice[sp],locked,action:()=>buySkill(key,'speed'),icon:'➜'}));
  card.append(upgradeRow({id:'upgrade-'+key+'-carry',label:tr('Capacidade de carga'),description:cp>=3?tr('Carrega até {n} itens',{n:CONFIG.capacity[cp]}):tr('{from} → {to} itens na pilha',{from:CONFIG.capacity[cp],to:CONFIG.capacity[cp+1]}),level:cp,cost:CONFIG.carryPrice[cp],locked,action:()=>buySkill(key,'carry'),icon:'▣'}));content.append(card);
 }
 for(const p of PRODUCTS)if(isBuilt(p.id,'machine')){
  const line=S.lines[p.id],speed=machineSettings(p.id,'speed'),quantity=machineSettings(p.id,'quantity'),sl=line.speedLevel,ql=line.quantityLevel,card=upgradeCard(tr('Máquina de costura'),ASSET_MANIFEST.sewing.src,p.name,'cardOrange'),number=n=>I18n.number(n,{maximumFractionDigits:1});
  card.append(upgradeRow({id:'upgrade-'+p.id+'-speed',label:tr('Velocidade'),description:sl>=3?tr('{n}s por peça',{n:number(speed.values[sl])}):tr('{from}s → {to}s por peça',{from:number(speed.values[sl]),to:number(speed.values[sl+1])}),level:sl,cost:speed.prices[sl],action:()=>upgradeMachine(p.id,'speed'),icon:'◷'}));
  card.append(upgradeRow({id:'upgrade-'+p.id+'-quantity',label:tr('Quantidade de produção'),description:ql>=3?tr('Guarda {n} peças prontas',{n:quantity.values[ql]}):tr('{from} → {to} peças prontas',{from:quantity.values[ql],to:quantity.values[ql+1]}),level:ql,cost:quantity.prices[ql],action:()=>upgradeMachine(p.id,'quantity'),icon:'▤'}));content.append(card);
 }
 for(const p of PRODUCTS)for(const site of displaySites(p)){
  const level=displayLevel(site),card=upgradeCard(site.extra?tr('Expositor extra'):tr('Expositor'),ASSET_MANIFEST['display_'+p.id].src,p.name,'cardTeal');
  card.append(upgradeRow({id:'upgrade-'+site.id+'-capacity',label:tr('Capacidade de peças'),description:level>=3?tr('Guarda {n} peças',{n:displayCapacity(site)}):tr('{from} → {to} peças',{from:displayCapacity(site),to:site.capacity[level+1]}),level,cost:site.upgrades.capacity.prices[level],action:()=>upgradeDisplay(site.id),icon:'▤'}));content.append(card);
 }
 workshopCards(content);
 packingCards(content);
 content.scrollTop=scroll;const active=document.getElementById(focus);if(active&&!active.disabled)active.focus({preventScroll:true});
}

const Skins={sex:null,direction:'down',walking:true,filter:'all',
 init(){
  document.querySelectorAll('[data-style-sex]').forEach(b=>b.onclick=()=>{this.sex=b.dataset.styleSex;this.render();});
  document.querySelectorAll('[data-style-direction]').forEach(b=>b.onclick=()=>{this.direction=b.dataset.styleDirection;this.refreshControls();});
  document.querySelectorAll('[data-style-filter]').forEach(b=>b.onclick=()=>{this.filter=b.dataset.styleFilter;this.render();});
  document.getElementById('styleWalk').onchange=e=>{this.walking=e.target.checked;};
  document.getElementById('styleOriginal').onclick=()=>this.clear();
 },
 open(){if(!S.sex)return;this.sex=S.sex;this.direction='down';S.skinState=normalizeStyleState(S.skinState);this.render();panelOpen('skinScreen');StyleAccessories.ready.then(()=>{if(!document.getElementById('skinScreen').classList.contains('hidden'))this.render();});},
 equip(id,sex=this.sex||S.sex){
  const item=ACCESSORY_INDEX.get(id);if(!item||!['male','female'].includes(sex))return false;
  const info=document.querySelector('#skinScreen .freeNotice');
  const apply=()=>{
   if(!StyleShop.equip(S,sex,id)){info.textContent=tr(tips.storage);return false;}
   this.render();refreshHUD();return true;
  };
  if(!S.skinState.owned.includes(id)){
   const cost=StyleShop.price(id);
   if(S.money<cost){info.textContent=tr('Faltam {sum}',{sum:I18n.number(cost-S.money)});return false;}
   return GamePlatform.confirm(tr('Comprar {name} por {price} com dinheiro do jogo?',{name:item.name,price:I18n.number(cost)}),ok=>{if(ok)apply();});
  }
  return apply();
 },
 clear(){const sex=this.sex||S.sex;S.skinState.equipped[sex]={head:null,beard:null,eyes:null};save();this.render();},
 refreshControls(){
  document.querySelectorAll('[data-style-sex]').forEach(b=>{const active=b.dataset.styleSex===this.sex;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  document.querySelectorAll('[data-style-direction]').forEach(b=>{const active=b.dataset.styleDirection===this.direction;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  document.querySelectorAll('[data-style-filter]').forEach(b=>b.classList.toggle('active',b.dataset.styleFilter===this.filter));
  const equipped=Object.values(S.skinState.equipped[this.sex||S.sex]||{}).map(id=>ACCESSORY_INDEX.get(id)?.name).filter(Boolean);document.getElementById('styleEquipped').textContent=equipped.length?equipped.join(' · '):tr('Visual original');
 },
 render(){
  this.sex||=S.sex;const list=document.getElementById('skinContent'),scroll=list.scrollTop;list.replaceChildren();
  for(const item of ACCESSORY_ITEMS){if(this.filter==='head'&&item.slot!=='head'||this.filter==='face'&&item.slot==='head')continue;
   const selected=S.skinState.equipped[this.sex][item.slot]===item.id,owned=S.skinState.owned.includes(item.id),card=uiElement('button','skinCard'+(selected?' selected':''));card.id='accessory-'+item.id;card.setAttribute('aria-pressed',String(selected));
   const price=I18n.number(StyleShop.price(item.id));
   const badge=selected?tr('✓ USANDO'):owned?tr('USAR'):price;
   card.append(StyleAccessories.thumbnail(item),uiElement('strong','',item.name),uiElement('span','skinFreeBadge',badge));
   card.title=selected?tr('Retirar {item}',{item:item.name}):owned?tr('USAR'):tr('Comprar {name} por {price} com dinheiro do jogo?',{name:item.name,price});
   card.onclick=()=>this.equip(item.id);list.append(card);
  }
  document.querySelector('#skinScreen .freeNotice').textContent=tr('Dinheiro do jogo: {value}',{value:I18n.number(S.money)});
  list.scrollTop=scroll;this.refreshControls();
 },
 preview(now){
  if(document.getElementById('skinScreen').classList.contains('hidden')||!this.sex)return;
  const canvas=document.getElementById('styleAvatar'),context=canvas.getContext('2d');context.clearRect(0,0,canvas.width,canvas.height);
  const glow=context.createRadialGradient(180,220,10,180,220,170);glow.addColorStop(0,'#fff9cadd');glow.addColorStop(1,'#fff9ca00');context.fillStyle=glow;context.fillRect(0,0,360,420);
  context.save();context.translate(180,384);context.scale(2.65,2.65);Character.draw(context,0,0,this.sex,false,{direction:this.direction,moving:this.walking,distance:this.walking?now*.16:0},{boots:this.sex===S.sex&&S.bootsRemaining>0,accessories:S.skinState.equipped[this.sex]});context.restore();
 }
};

function bindExtraPanels(){
 Skins.init();document.getElementById('skins').onclick=()=>Skins.open();document.getElementById('closeSkins').onclick=()=>panelClose('skinScreen');
 const buy=document.getElementById('buyMoney');
 if(buy){buy.onclick=()=>panelOpen('coinScreen');document.getElementById('closeCoins').onclick=()=>panelClose('coinScreen');}
 document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;for(const id of ['upgradeScreen','skinScreen','coinScreen'])if(document.getElementById(id)?.classList.contains('hidden')===false){panelClose(id);break;}});
}

function workshopCards(content){
 for(const node of workshopNodes){
  const site=EquipmentCatalog.get(node.id);
  if(!isInstalled(site)||site.kind==='rack')continue;
  const g=site.group,line=S.lines[g.id];
  const card=upgradeCard(tr(site.label),ASSET_MANIFEST[site.sprites.body].src,
   tr(site.kind==='machine'?'Produção avançada':'Expositor'),'cardTeal');
  if(site.kind==='machine'){
   if(g.products.length>1){
    const label=uiElement('label','',tr('Próxima receita')+' ');
    const select=uiElement('select');
    for(const [id] of g.products)select.add(new Option(ProductCatalog.get(id).name,id));
    select.value=line.selection||g.id;
    select.onchange=()=>{line.selection=select.value;save();};
    label.append(select);card.append(label);
   }
   for(const [kind,title] of [['speed','Velocidade'],['quantity','Quantidade de produção'],['storage','Entrada']]){
    const settings=site.upgrades[kind], level=line[settings.key];
    const value=i=>I18n.number(settings.values[i],{maximumFractionDigits:1})+(kind==='speed'?' s':'');
    card.append(upgradeRow({id:site.id+'-'+kind,label:tr(title),level,icon:'✦',
     description:value(level)+(level<3?' → '+value(level+1):''),cost:settings.prices[level],
     action:()=>upgradeMachine(g.id,kind)}));
   }
  }else{
   const level=displayLevel(site);
   card.append(upgradeRow({id:site.id+'-capacity',label:tr('Capacidade de peças'),level,icon:'▤',
    description:tr('Guarda {n} peças',{n:displayCapacity(site)}),cost:site.upgrades.capacity.prices[level],
    action:()=>upgradeDisplay(site.id)}));
  }
  content.append(card);
 }
}

function packingCards(content){
 for(const n of packingNodes){
  if(!packInstalled(n.id)||!n.levels.length)continue;
  const sprite=ASSET_MANIFEST[EquipmentCatalog.get(n.id).sprites.body];
  const card=upgradeCard(tr(n.label),sprite.src,tr('Expedição'),'cardTeal');
  for(const key of n.levels){
   const level=S.packing.levels[key],values=CONFIG.packaging[key];
   const format=i=>I18n.number(values[i],{maximumFractionDigits:1})+(key==='seconds'?' s':'');
   card.append(upgradeRow({id:n.id+'-'+key,level,icon:key==='seconds'?'◷':'▣',
    label:tr(key==='seconds'?'Velocidade':'Capacidade'),cost:CONFIG.packaging.prices[level],
    description:format(level)+(level<3?' → '+format(level+1):''),
    action:()=>{if(upgradePacking(n,key))renderUpgrades();}}));
  }
  content.append(card);
 }
}
const packOpen=document.getElementById('packOpen');
function inRecipeRange(){
 return packInstalled('packing') && distance(S.player,packingNodes[1])<175;
}
function refreshPackButton(){
 const area=packingNodes.find(n=>nearPacking(n.id)) || (inRecipeRange()?packingNodes[1]:null);
 const visible=S.sex && (area||S.player.packages.length||S.player.emptyBoxes||
  (packInstalled('packing')&&distance(S.player,packingOutput)<65));
 packOpen.hidden=!visible;
 if(visible)packOpen.textContent='📦 '+tr(area?.label||'Caixas');
}
packOpen.onclick=()=>{
 if(paused||!S.sex)return;
 panelOpen('packScreen');renderPacking();
};
document.getElementById('packClose').onclick=()=>panelClose('packScreen');

function renderPacking(){
 const p=S.packing,a=S.player,list=document.getElementById('packList');
 const store=nearPacking('dispatch'),counter=nearPacking('reception');
 const space=capacity(a)-carryCount(a);
 const name=id=>id==='empty_box'?tr('Caixa vazia'):ProductCatalog.get(id).name;
 const summary=items=>Object.entries(items).map(([id,n])=>n+' × '+name(id)).join(' · ');
 document.getElementById('packTitle').textContent=tr(counter?'Balcão comercial':store?'Expedição':'Caixas');
 const scroll=list.scrollTop;list.replaceChildren();
 function row(title,detail='',sprite){
  const r=uiElement('article');
  if(sprite){
   const picture=uiElement('img');picture.src=AssetURL(ASSET_MANIFEST[sprite].src);picture.alt='';r.append(picture);
  }
  r.append(uiElement('strong','',title),uiElement('div','',detail));list.append(r);return r;
 }
 function button(r,title,action,disabled=false){
  const btn=uiElement('button','',tr(title));btn.disabled=disabled;
  btn.onclick=()=>{
   if(action()){burst(a.x,a.y-40,'#ffe792');renderPacking();refreshHUD();}
  };
  r.append(btn);return btn;
 }
 function boxRow(box){
  return row('#'+box.id+' · '+I18n.money(box.value),summary(box.contents),'sealed_box');
 }
 if(store||counter){
  const totals={};let value=0;
  for(const box of p.stored){
   value+=box.value;
   for(const [id,n] of Object.entries(box.contents))totals[id]=(totals[id]||0)+n;
  }
  row(tr('Caixas')+' '+p.stored.length+'/'+packLimit('stored')+' · '+tr('Vagas')+' '+(packLimit('stored')-p.stored.length),
   tr('Valor estimado')+' '+I18n.money(value)+' · '+(summary(totals)||'—'));
 }
 if(inRecipeRange()){
  const r=row(tr('Embaladora')+' · '+(p.input.empty_box||0)+'/1 📦 · '+packageCount(depositedGoods())+"/"+(ContractSystem.target()?.size??CONFIG.packaging.units),
   summary(depositedGoods()));
  const select=uiElement('select');
  select.setAttribute('aria-label',tr('Próxima receita'));
  select.add(new Option(tr('Produtos mistos'),''));
  for(const [id,product] of ProductCatalog){
   const option=new Option(product.name,id);
   option.disabled=Object.keys(depositedGoods()).some(key=>key!==id);
   select.add(option);
  }
  select.value=p.selection;
  select.disabled=!!p.elapsed;
  select.onchange=()=>{
   if(select.value && Object.keys(depositedGoods()).some(id=>id!==select.value))return renderPacking();
   p.selection=select.value;p.autoBatch=!!select.value;save();
  };
  r.append(select);
  if(S.commerce.priority)r.append(uiElement("strong","", "📋 "+S.commerce.priority));
  for(const box of p.output)boxRow(box);
 }
 if(!counter){
  const carried=row(tr('Carga atual')+' '+carryCount(a)+'/'+capacity(a),tr('Caixas vazias')+' × '+a.emptyBoxes);
  if(nearPacking("empty-boxes"))button(carried,"Retirar",()=>packTransfer(true),!p.empty||!space);
  if(a.emptyBoxes && store)button(carried,'Guardar',()=>{
   p.returns.empty_box=(p.returns.empty_box||0)+a.emptyBoxes;a.emptyBoxes=0;save();return true;
  });
  for(const box of a.packages){
   const r=boxRow(box);
   if(store)button(r,'Guardar',()=>storePackage(box.id),p.stored.length>=packLimit('stored'));
  }
 }
 if(store||counter)for(const box of p.stored){
  const r=boxRow(box);
  if(box.contractId){r.append(uiElement("strong","", "🔒 "+box.contractId));continue;}
  if(store){
   button(r,'Retirar',()=>collectPackage(box.id),space<2);
   const unpack=button(r,'Desempacotar',()=>unpackPackage(box.id));
   unpack.className='unpack';
   unpack.onclick=()=>{
    unpack.disabled=true;
    button(r,'Confirmar',()=>unpackPackage(box.id));
   };
  }
 }
 if(store&&packageCount(p.returns)){
  row(tr('Devoluções'),summary(p.returns));
  for(const id of Object.keys(p.returns))button(list,name(id),()=>takeReturn(id),space<1);
 }
 list.scrollTop=scroll;
}
