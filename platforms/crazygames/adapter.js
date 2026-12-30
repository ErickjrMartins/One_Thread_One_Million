'use strict';
// Basic Launch, without the SDK. Keep platform events isolated from the simulation.
const GamePlatform=(()=>{
 let store,temporary=false;
 try{
  store=window.localStorage;
  store.getItem('fashionFactorySave01');
 }catch{
  temporary=true;
  store=Object.create(null);
  Object.defineProperties(store,{
   getItem:{value:key=>store[key]??null},
   setItem:{value:(key,value)=>{store[key]=String(value);}},
   removeItem:{value:key=>{delete store[key];}}
  });
 }
 function confirm(message,done){
  if(document.querySelector('dialog[open]'))return;
  const wasPaused=paused;
  paused=true;stopInputs();GameAudio.pauseAll();
  const modal=uiElement('dialog','modal cgConfirm');
  const label=uiElement('p','',message);label.id='decisionText';
  modal.setAttribute('aria-labelledby',label.id);
  const no=uiElement('button','',tr('Cancelar')),yes=uiElement('button','','OK');
  no.onclick=()=>modal.close('cancel');yes.onclick=()=>modal.close('ok');
  modal.append(label,no,yes);
  modal.onclose=()=>{
   modal.remove();paused=wasPaused;last=performance.now();stopInputs();
   done(modal.returnValue==='ok');
  };
  document.body.append(modal);modal.showModal();
 }
 function attach(){
  I18n.addTranslations({'Sessão temporária. Exporte a partida antes de sair.':[
   'Temporary session. Export your progress before leaving.',
   'Temporäre Sitzung. Vor dem Verlassen den Spielstand exportieren.',
   'Session temporaire. Exportez votre partie avant de quitter.',
   '临时会话。离开前请导出进度。','一時セッションです。終了前に進行状況を出力してください。',
   'Sesión temporal. Exporta la partida antes de salir.'
  ]});
  if(temporary){
   I18n.addTranslations({'Substituir a partida nesta sessão temporária?':[
    'Replace the game in this temporary session?', 'Spiel in dieser temporären Sitzung ersetzen?',
    'Remplacer la partie dans cette session temporaire ?', '要替换此临时会话中的游戏吗？',
    'この一時セッションのゲームを置き換えますか？', '¿Reemplazar la partida en esta sesión temporal?'
   ]});
   const note=uiElement('small','cgStorage',tr('Sessão temporária. Exporte a partida antes de sair.'));
   document.querySelector('#selectScreen .modal').append(note);
   document.getElementById('preferences').addEventListener('click',()=>{
    document.getElementById('settingsBody').prepend(note.cloneNode(true));
   });
  }
  function activate(){
   if(!document.hidden&&suspended)resumeGame();
  }
  window.addEventListener('blur',suspendGame);
  window.addEventListener('focus',activate);
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden)suspendGame();else if(document.hasFocus())activate();
  });
  for(const event of ['pointerdown','touchend','keydown'])document.addEventListener(event,()=>{
   activate();
   if(audioOn&&['interrupted','suspended'].includes(audioCtx?.state))audioCtx.resume().catch(()=>{});
  },{capture:true,passive:true});
  document.addEventListener('keydown',event=>{
   if(document.querySelector('dialog[open]'))event.stopImmediatePropagation();
  },true);
 }
 return {name:'crazygames',temporary,attach,confirm,storage:()=>store,failure:message=>toast(message)};
})();
