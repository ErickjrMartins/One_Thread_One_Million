'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const moneyEl=document.getElementById('money'),hintEl=document.getElementById('hint'),overlay=document.getElementById('selectScreen');
const W=CONFIG.width,H=CONFIG.height;
let S=fresh(),last=performance.now(),keys=new Set(),joy={x:0,y:0},audioOn=true,audioCtx,paused=false,toastTimer=0;
let CW=innerWidth,CH=innerHeight,DPR=1,zoom=1.5;
const androidGame=!!window.FashionAndroid;
loadSceneImages();
const toneTimes=new Map();
function sound(freq=700,dur=.06){if(!audioOn||paused||suspended||document.hidden)return;
 const now=performance.now();if(now-(toneTimes.get(freq)??-Infinity)<90)return;toneTimes.set(freq,now);try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=freq;g.gain.setValueAtTime(.045,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur);o.connect(g).connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+dur);}catch{}}
let toastRecord=null;
function toast(message,params={}){toastRecord={message,params};const el=document.getElementById('toast');el.textContent=tr(message,params);el.style.opacity=message?1:0;toastTimer=3;}
function resize(){
 CW=innerWidth;CH=innerHeight;
 DPR=Math.min(2,devicePixelRatio||1);
 // Cap only the backing buffer. Camera and pointer coordinates stay in CSS pixels.
 if(androidGame||GamePlatform.name==='crazygames')DPR=Math.min(DPR,Math.sqrt(2560000/Math.max(1,CW*CH)));
 const w=Math.round(CW*DPR),h=Math.round(CH*DPR);
 if(canvas.width!==w)canvas.width=w;
 if(canvas.height!==h)canvas.height=h;
 ctx.setTransform(DPR,0,0,DPR,0,0);zoom=ViewZoom.effective();
}
window.addEventListener('resize',resize);resize();ViewZoom.bind(canvas);
let suspended=false;
function suspendGame(){
 suspended=true;GameAudio.pauseAll();stopInputs();last=performance.now();
 if(S.sex&&!Ads.busy)save();
}
function resumeGame(){
 suspended=false;last=performance.now();
}
document.addEventListener('freeze',suspendGame);
document.addEventListener('resume',resumeGame);
window.addEventListener('pagehide',suspendGame);
window.addEventListener('pageshow',resumeGame);
let nextHUD=0;
function update(dt){
 if(!S.sex||paused||suspended||Ads.busy||document.hidden)return;
 MissionSystem.start();
 S.playTime+=dt;
 Economy.updateCycle(S);
 const px=S.player.x,py=S.player.y;
 updatePlayer(dt);
 MissionSystem.walk(Math.hypot(S.player.x-px,S.player.y-py));
 updatePurchases(dt);
 Extras.update(dt);
 updateProduction(dt);
 ContractSystem.update(dt);
 updatePacking(dt);
 interactActor(S.player,dt);
 updateHelper(dt);
 Team.update(dt);
 updateCustomers(dt);
 updateDelivery(dt);
 CashFlow.update(dt);
 Ads.update(dt);
 updateEffects(dt);
 MissionSystem.sync();
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)document.getElementById('toast').style.opacity=0;}
 if(S.playTime>=nextHUD){nextHUD=S.playTime+.1;refreshHUD();}
}
function tick(now){
 if(suspended||document.hidden){last=now;requestAnimationFrame(tick);return;}
 const dt=now-last>500?0:Math.max(0,Math.min(.05,(now-last)/1000||0));last=now;if(!paused&&!suspended&&!document.hidden){ViewZoom.update(dt);zoom=ViewZoom.effective();Camera.update(dt);if(!Camera.active)update(dt);}GameAudio.update(dt);draw();Skins.preview(now);requestAnimationFrame(tick);}
let joyPointer=null;
const pad=document.getElementById('joystick'),stick=document.getElementById('stick');
function joystick(e){const b=pad.getBoundingClientRect(),x=e.clientX-(b.left+b.width/2),y=e.clientY-(b.top+b.height/2),l=Math.hypot(x,y)||1;joy.x=Math.min(1,l/50)*x/l;joy.y=Math.min(1,l/50)*y/l;stick.style.transform=`translate(${joy.x*35}px,${joy.y*35}px)`;}
function stopInputs(){joyPointer=null;keys.clear();joy={x:0,y:0};stick.style.transform='';}
window.addEventListener('keydown',e=>{if(e.target.closest?.('select,input,textarea'))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if(paused)return;keys.add(e.key.toLowerCase());if(e.key.toLowerCase()==='r')returnRolls();});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
pad.addEventListener('pointerdown',e=>{if(paused||joyPointer!==null)return;joyPointer=e.pointerId;pad.setPointerCapture(e.pointerId);joystick(e);});pad.addEventListener('pointermove',e=>{if(!paused&&joyPointer===e.pointerId&&pad.hasPointerCapture(e.pointerId))joystick(e);});for(const event of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(event,e=>{if(e.pointerId===joyPointer)stopInputs();});
window.addEventListener('blur',stopInputs);document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){stopInputs();save();}GameAudio.update(0);});
document.querySelectorAll('[data-sex]').forEach(el=>el.onclick=()=>Settings.allowNew(()=>{S=fresh();S.tutorial=true;nextHUD=0;Camera.reset();InstallationFX.reset();CashFlow.resetVisual();S.sex=el.dataset.sex;S.player.sex=S.sex;overlay.classList.add('hidden');save();toast(tips.move);refreshHUD();}));
document.getElementById('reset').onclick=()=>GamePlatform.confirm(tr('Apagar o progresso e reiniciar?'),ok=>{if(ok){S=fresh();Camera.reset();InstallationFX.reset();CashFlow.resetVisual();GameAudio.resetPlaylist();effects.length=0;SaveSystem.clear();overlay.classList.remove('hidden');stopInputs();refreshHUD();}});
function updateAudioButton(){const b=document.getElementById('sound');b.querySelector('.buttonIcon').textContent=audioOn?'🔊':'🔇';b.setAttribute('aria-label',audioOn?tr('Desativar música e efeitos'):tr('Ativar música e efeitos'));}
document.getElementById('sound').onclick=()=>{audioOn=!audioOn;GameAudio.setEnabled(audioOn);updateAudioButton();};
document.getElementById('returnRolls').onclick=()=>returnRolls();
document.getElementById('level').onclick=()=>{if(!S.sex)return;paused=true;stopInputs();renderUpgrades();document.getElementById('upgradeScreen').classList.remove('hidden');};
document.getElementById('closeUpgrades').onclick=()=>{document.getElementById('upgradeScreen').classList.add('hidden');paused=false;stopInputs();};
if(!Ads.disabled){document.getElementById('watchAd').onclick=()=>Ads.watch();document.getElementById('closeAd').onclick=()=>Ads.close();}
function openSellerChoice(){
 if(!S.cashier)return;paused=true;stopInputs();document.getElementById('sellerScreen').classList.remove('hidden');
}
document.querySelectorAll('[data-seller]').forEach(el=>el.onclick=()=>{
 if(!S.cashier)return;S.cashier.variant=el.dataset.seller;S.sellerSelectionPending=false;document.getElementById('sellerScreen').classList.add('hidden');paused=false;stopInputs();save();toast('Atendente escolhido!');
});
function restoreGame(loaded){
 if(!loaded)return;
 S=loaded;MissionSystem.start();MissionSystem.dirty=true;MissionSystem.sync(true);
 move(S.player,0,0);for(const h of helpers())move(h,0,0);
 overlay.classList.add('hidden');save();
 if(S.sellerSelectionPending)openSellerChoice();
}
restoreGame(SaveSystem.load());
bindExtraPanels();GameAudio.init();audioOn=GameAudio.enabled;updateAudioButton();CashFlow.resetVisual();
for(const name of ['pointerdown','keydown'])document.addEventListener(name,e=>{if(S.sex||e.target.closest?.('[data-sex]'))GameAudio.unlock();},{capture:true,passive:true});

setInterval(()=>{if(S.sex&&!paused&&!suspended&&!document.hidden&&!Ads.busy)save();},5000);Ads.init();GamePlatform.attach();Intro.start();requestAnimationFrame(tick);

function refreshHUD(){
 Settings.refresh();
 updateTradeButton();refreshWallet();GoalUI.refresh();
 refreshPackButton();
 const a=S.player;moneyEl.textContent=I18n.number(Math.round(CashFlow.shownMoney*100)/100,{maximumFractionDigits:2});
 hintEl.textContent=Camera.active?tr('Novo espaço: {label}',{label:I18n.nodeLabel(Camera.active)}):S.sex?progressionHint():tr('Use WASD / setas para andar');
 document.getElementById('inventory').textContent=tr('Carga {count}/{capacity} • {rolls} tecidos · {clothes} peças',{count:carryCount(a),capacity:capacity(a),rolls:a.rolls.qty,clothes:a.clothes.qty});
 document.getElementById('returnRolls').disabled=!a.rolls.qty;document.getElementById('boostTimer').hidden=S.bootsRemaining<=0;
 document.getElementById('boostSeconds').textContent=tr('{n}s',{n:Math.ceil(S.bootsRemaining)});
}
I18n.onChange=()=>{
 Settings.labels();
 GoalUI.button.title=goalLabel('title');
 if(!GoalUI.panel.classList.contains("hidden"))GoalUI.draw();
 if(!bank.classList.contains("hidden"))renderBank();
 if(!document.getElementById("tradeScreen").classList.contains("hidden"))renderTrade();
 if(!document.getElementById("packScreen").classList.contains("hidden"))renderPacking();
 updateAudioButton();refreshHUD();
 if(!document.getElementById('upgradeScreen').classList.contains('hidden'))renderUpgrades();
 if(!document.getElementById('skinScreen').classList.contains('hidden'))Skins.render();
 if(!Ads.disabled&&!document.getElementById('adScreen').classList.contains('hidden'))Ads.refreshText();
 if(toastRecord&&toastTimer>0)document.getElementById('toast').textContent=tr(toastRecord.message,toastRecord.params);
 draw();
};Settings.labels();refreshHUD();
