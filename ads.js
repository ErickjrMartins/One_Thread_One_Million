'use strict';
const Ads={ready:false,busy:false,token:0,progress:0,
 interval(){return CONFIG.adIntervalMin+Math.random()*(CONFIG.adInterval-CONFIG.adIntervalMin);},
 schedule(){S.adNext=S.playTime+this.interval();},
 endBoost(){S.bootsNext=S.playTime+this.interval();if(S.adPad?.kind==="speed")S.adPad=null;save();},
 async init(){
  if(location.protocol==='file:'||new URLSearchParams(location.search).get('poki')!=='1')return;
  try{if(!window.PokiSDK)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://game-cdn.poki.com/scripts/v2/poki-sdk.js';s.onload=resolve;s.onerror=reject;document.head.append(s);});await PokiSDK.init();PokiSDK.gameLoadingFinished();this.ready=true;if(S.sex&&!paused)PokiSDK.gameplayStart();}catch{this.ready=false;}
 },
 visibleSpot(){
  const center=Camera.bound(Camera.follow()),halfW=CW/zoom/2,halfH=CH/zoom/2;
  const rect={left:center.x-halfW+78,right:center.x+halfW-78,top:center.y-halfH+120/zoom+75,bottom:center.y+halfH-72/zoom-30};
  const offset=Math.random()*Math.PI*2,candidates=[];
  for(const radius of [190,240,150,290])for(let i=0;i<24;i++){
   const a=offset+i*Math.PI/12,p={x:S.player.x+Math.cos(a)*radius,y:S.player.y+Math.sin(a)*radius};
   if(p.x<rect.left||p.x>rect.right||p.y<rect.top||p.y>rect.bottom||distance(p,S.player)<CONFIG.adMinDistance)continue;
   if(!valid(p.x,p.y)||!valid(p.x-60,p.y)||!valid(p.x+60,p.y)||!valid(p.x,p.y-35)||!valid(p.x,p.y+35))continue;
   const screen={x:(p.x-center.x)*zoom+CW/2,y:(p.y-center.y)*zoom+CH/2};
   if(screen.x<190&&screen.y>CH-210&&matchMedia('(pointer:coarse)').matches)continue;
   const people=[S.player,S.helper,S.helper2,S.cashier,S.delivery,...S.customers].filter(Boolean);
   if(people.some(a=>p.x+74>a.x-34&&p.x-74<a.x+34&&p.y+36>a.y-130&&p.y-95<a.y+16))continue;
   const next=nextNode();if(next&&S.revealed[next.id]&&distance(p,next)<130)continue;
   if(S.delivery&&distance(p,S.delivery)<85)continue;
   if(S.extraOffer&&distance(p,S.extraOffer)<130)continue;
   candidates.push(p);
  }
  return candidates[0]||null;
 },
 update(dt){
  if(!S.built.checkout)return;
  const blocked=S.bootsRemaining>0||S.playTime<S.bootsNext;
  if(blocked&&S.adPad?.kind==="speed")S.adPad=null;
  if(blocked&&!S.adPad&&S.adNextKind==="speed")return;
  if(!S.adPad&&S.playTime>=S.adNext){
   const spot=this.visibleSpot();if(!spot){S.adNext=S.playTime+3;return;}
   const kind=S.adNextKind||'speed';S.adPad={...spot,kind,reward:kind==='cash'?this.cashReward():0,progress:0,expiresAt:S.playTime+CONFIG.adLifetime};
   S.adNextKind=S.adPad.kind==='speed'?'cash':'speed';this.schedule();save();
  }
  if(!S.adPad)return;const pad=S.adPad;if(S.playTime>=pad.expiresAt){S.adPad=null;save();return;}
  pad.progress=distance(S.player,pad)<52?pad.progress+dt:0;
  if(pad.progress>=CONFIG.adHold){S.adPad=null;this.schedule();save();this.open(pad.kind,pad.reward);}
 },
 cashReward(){
  if(!S.adCashBag.length){S.adCashBag=[CONFIG.adRareReward,...Array(9).fill(CONFIG.adReward)];for(let i=S.adCashBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[S.adCashBag[i],S.adCashBag[j]]=[S.adCashBag[j],S.adCashBag[i]];}}
  return S.adCashBag.shift();
 },
 open(kind='cash',amount=CONFIG.adReward){
  if(this.busy)return;this.offerKind=kind;this.offerReward=amount===CONFIG.adRareReward?CONFIG.adRareReward:CONFIG.adReward;
  stopInputs();paused=true;
  const el=document.getElementById('adScreen');el.classList.remove('hidden','watching');el.classList.toggle('rareReward',kind==='cash'&&this.offerReward===CONFIG.adRareReward);document.getElementById('videoProgress').classList.add('hidden');this.setProgress(0);
  document.getElementById('adRewardArt').src=AssetURL(kind==='speed'?'assets/v013/boot-pair.webp':'assets/v013/ad-video-3d.webp');
  document.getElementById('watchAd').disabled=false;this.remaining=5;this.refreshText();
  clearTimeout(this.offerTimer);this.offerTimer=setTimeout(()=>{if(!this.busy)this.close();},CONFIG.adLifetime*1000);
 },
 refreshText(){
  const speed=this.offerKind==='speed';
  document.getElementById('adBadge').textContent=speed?tr('TURBO · 90s'):I18n.money(this.offerReward);
  document.getElementById('adTitle').textContent=speed?tr('Bota turbo!'):tr('Vídeo com recompensa');
  document.getElementById('closeAd').textContent=tr(this.busy?'Cancelar':'Agora não');
  document.getElementById('watchAd').textContent=tr(this.busy?(this.ready?'Abrindo vídeo…':'Assistindo…'):(this.ready?'▶ Assistir até o final':'▶ Testar vídeo completo'));
  document.getElementById('videoProgressLabel').textContent=tr(this.ready?'Abrindo o vídeo…':'Vídeo de teste · 5 segundos');
  const reward=speed?tr('Bota turbo: +50% de velocidade por 90 segundos, para o jogador.'):tr('Receba {money}.',{money:I18n.money(this.offerReward)});
  document.getElementById('adMessage').textContent=this.busy&&!this.ready?tr('SIMULAÇÃO LOCAL — {seconds} s (sem publicidade real)',{seconds:this.remaining}):tr(this.ready?'Conclua o vídeo para ganhar.':'Na versão local, você pode testar um vídeo simulado de 5 segundos.')+' '+reward+' '+tr('Oferta válida por 10 segundos.');
 },
 setProgress(value){this.progress=value;const percent=Math.round(Math.max(0,Math.min(1,value))*100);document.getElementById('videoProgressFill').style.width=percent+'%';document.querySelector('.videoProgressTrack').setAttribute('aria-valuenow',String(percent));},
 close(){clearTimeout(this.offerTimer);this.token++;this.busy=false;this.progress=0;document.getElementById('adScreen').classList.add('hidden');document.getElementById('adScreen').classList.remove('watching');paused=false;stopInputs();},
 async watch(){
  if(this.busy)return;clearTimeout(this.offerTimer);this.busy=true;const token=++this.token;let success=false;
  document.getElementById('watchAd').disabled=true;document.getElementById('adScreen').classList.add('watching');document.getElementById('videoProgress').classList.remove('hidden');this.setProgress(0);this.remaining=5;this.refreshText();
  try{
   if(this.ready){GameAudio.pauseAll();PokiSDK.gameplayStop();if(audioCtx)await audioCtx.suspend();success=await PokiSDK.rewardedBreak(()=>{});}
   else{for(let i=0;i<5;i++){if(token!==this.token)return;this.setProgress(i/5);this.remaining=5-i;this.refreshText();await new Promise(r=>setTimeout(r,1000));}this.setProgress(1);success=true;}
  }catch{success=false;}
  finally{if(this.ready){if(audioCtx)await audioCtx.resume();PokiSDK.gameplayStart();}}
  if(token!==this.token)return;
  if(success){if(this.offerKind==='speed'){S.bootsRemaining=CONFIG.bootSeconds;toast('Bota turbo ativada por 90 segundos!');}else{Economy.post(S,'adReward',this.offerReward,'rewardedVideo');toast('Recompensa: + {money}',{money:()=>I18n.money(this.offerReward)});}save();}
  else toast('Vídeo indisponível ou não concluído. Nenhuma recompensa.');
  this.close();
 }
};
