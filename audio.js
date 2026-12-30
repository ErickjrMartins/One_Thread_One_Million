'use strict';
const GameAudio={
 enabled:true,unlocked:false,ready:false,music:[],registerPool:[],puffPool:[],countAudio:null,current:0,track:0,fade:null,duck:1,paymentRemaining:0,
 init(){
  if(this.ready)return;this.ready=true;
  try{this.enabled=GamePlatform.storage().getItem('fashionFactoryAudio01')!=='muted';}catch{}
  this.music=[0,1].map(i=>{const a=new Audio(AssetURL(AUDIO_CONFIG.music[i]));a.preload='auto';a.volume=0;a.addEventListener('ended',()=>this.onEnded(i));return a;});
  this.registerPool=Array.from({length:3},()=>{const a=new Audio(AssetURL(AUDIO_CONFIG.register));a.preload='auto';a.volume=AUDIO_CONFIG.registerVolume;return a;});
  this.puffPool=Array.from({length:2},()=>{const a=new Audio(AssetURL(AUDIO_CONFIG.puff));a.preload='auto';a.volume=AUDIO_CONFIG.puffVolume;return a;});
  this.countAudio=new Audio(AssetURL(AUDIO_CONFIG.count));this.countAudio.preload='auto';this.countAudio.loop=true;this.countAudio.volume=0;
 },
 allowed(){return this.enabled&&this.unlocked&&!suspended&&!document.hidden&&!paused&&!!S.sex;},
 safePlay(a){
  if(!a||!a.paused||a._starting)return;a._starting=true;
  try{const p=a.play();if(p?.then)p.then(()=>{a._starting=false;}).catch(()=>{a._starting=false;});else a._starting=false;}catch{a._starting=false;}
 },
 unlock(){
  this.init();this.unlocked=true;
  if(this.allowed()){const a=this.music[this.current];a.volume=AUDIO_CONFIG.musicVolume;this.safePlay(a);}
 },
 setEnabled(enabled){
  this.enabled=enabled;try{GamePlatform.storage().setItem('fashionFactoryAudio01',enabled?'enabled':'muted');}catch{}
  if(enabled)this.unlock();else this.pauseAll();this.update(0);
 },
 pauseAll(){for(const a of [...this.music,...this.registerPool,...this.puffPool,this.countAudio].filter(Boolean))a.pause();},
 puff(){
  if(!this.allowed())return;
  this.paymentRemaining=0;this.countAudio.pause();this.countAudio.volume=0;this.duck=.4;
  for(const music of this.music)music.volume*=.4;
  const a=this.puffPool.find(a=>a.paused||a.ended)||this.puffPool[0];
  a.pause();try{a.currentTime=0;}catch{}a.volume=AUDIO_CONFIG.puffVolume;this.safePlay(a);
 },
 payment(){this.paymentRemaining=.14;},
 register(){
  if(!this.allowed())return;
  let a=this.registerPool.find(a=>a.paused||a.ended);if(!a)a=this.registerPool[0];
  a.pause();try{a.currentTime=0;}catch{}a.volume=AUDIO_CONFIG.registerVolume;this.safePlay(a);
 },
 beginFade(){
  if(this.fade)return;const from=this.current,to=1-from,a=this.music[from],b=this.music[to],next=(this.track+1)%AUDIO_CONFIG.music.length;
  const src=new URL(AssetURL(AUDIO_CONFIG.music[next]),document.baseURI).href;
  if(b.src!==src){b.src=AssetURL(AUDIO_CONFIG.music[next]);b.load();}
  try{b.currentTime=0;}catch{}b.volume=0;
  this.fade={from,to,next,start:a.currentTime,duration:Math.max(.1,Math.min(AUDIO_CONFIG.crossfadeSeconds,a.duration-a.currentTime||AUDIO_CONFIG.crossfadeSeconds)),started:false};
  this.safePlay(b);
 },
 finishFade(){
  if(!this.fade)return;const f=this.fade,old=this.music[f.from];old.pause();
  this.current=f.to;this.track=f.next;this.fade=null;
  // Preload the following song while the current one plays.
  old.src=AssetURL(AUDIO_CONFIG.music[(this.track+1)%AUDIO_CONFIG.music.length]);old.load();old.volume=0;
 },
 onEnded(index){
  if(index!==this.current)return;
  if(this.fade){this.finishFade();return;}
  this.beginFade();if(this.fade)this.finishFade();
 },
 update(dt){
  if(!this.ready)return;this.paymentRemaining=Math.max(0,this.paymentRemaining-dt);
  if(!this.allowed()){if(!this.quiet)this.pauseAll();this.quiet=true;return;}this.quiet=false;
  const active=this.music[this.current];this.safePlay(active);
  if(!this.fade&&Number.isFinite(active.duration)&&active.duration-active.currentTime<=AUDIO_CONFIG.crossfadeSeconds)this.beginFade();
  const counting=((typeof CashFlow!=='undefined'&&CashFlow.isCollecting())||this.paymentRemaining>0)&&!Camera.active;
  const sounding=[...this.registerPool,...this.puffPool].some(a=>!a.paused&&!a.ended);
  const targetDuck=(counting||sounding)? .70:1;
  this.duck+=(targetDuck-this.duck)*(1-Math.exp(-dt*7));
  const base=AUDIO_CONFIG.musicVolume*this.duck;
  if(this.fade){
   const f=this.fade,a=this.music[f.from],b=this.music[f.to];this.safePlay(b);
   // Start the fade only once the incoming track is actually playing.
   if(!f.started&&!b.paused){f.started=true;f.start=a.currentTime;f.duration=Math.max(.1,Math.min(AUDIO_CONFIG.crossfadeSeconds,a.duration-a.currentTime||AUDIO_CONFIG.crossfadeSeconds));}
   const t=f.started?Math.min(1,Math.max(0,(a.currentTime-f.start)/f.duration)):0;
   a.volume=base*Math.cos(t*Math.PI/2);b.volume=base*Math.sin(t*Math.PI/2);
   if(t>=1)this.finishFade();
  }else active.volume=base;
  const target=counting?AUDIO_CONFIG.countVolume:0;
  if(counting)this.safePlay(this.countAudio);
  this.countAudio.volume+=(target-this.countAudio.volume)*(1-Math.exp(-dt*24));
  if(!counting&&this.countAudio.volume<.005){this.countAudio.pause();this.countAudio.volume=0;try{this.countAudio.currentTime=0;}catch{}}
 },
 resetPlaylist(){
  this.pauseAll();this.current=0;this.track=0;this.fade=null;
  this.music.forEach((a,i)=>{a.src=AssetURL(AUDIO_CONFIG.music[i]);a.load();a.volume=0;});
 }
};
