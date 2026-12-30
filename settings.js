'use strict';
const tips={};
for(const line of `
title|Ajuda e configurações|Help & settings|Hilfe und Einstellungen|Aide et paramètres|帮助与设置|ヘルプと設定|Ayuda y ajustes
export|Exportar progresso|Export progress|Spielstand exportieren|Exporter la partie|导出进度|セーブを出力|Exportar progreso
import|Importar backup|Import backup|Sicherung laden|Importer une sauvegarde|导入备份|バックアップを読み込む|Importar respaldo
restore|Restaurar cópia anterior|Restore previous copy|Vorige Kopie laden|Restaurer la copie précédente|恢复先前备份|前のコピーを復元|Restaurar copia anterior
confirm|Substituir a partida? Uma cópia ficará neste navegador.|Replace this game? A copy will remain in this browser.|Spiel ersetzen? Eine Kopie bleibt im Browser.|Remplacer la partie ? Une copie restera dans le navigateur.|替换进度？浏览器将保留副本。|上書きしますか？ブラウザーにコピーが残ります。|¿Reemplazar la partida? Se guardará una copia en el navegador.
invalid|Arquivo inválido ou incompatível.|Invalid or incompatible file.|Ungültige oder inkompatible Datei.|Fichier non valide ou incompatible.|文件无效或不兼容。|無効または非対応のファイルです。|Archivo no válido o incompatible.
blocked|Não foi possível carregar a partida. Importe uma cópia ou confirme antes de recomeçar.|Unable to load. Import a copy or confirm before restarting.|Laden fehlgeschlagen. Kopie laden oder Neustart bestätigen.|Chargement impossible. Importez une copie ou confirmez le redémarrage.|加载失败。请导入副本或确认重开。|読み込めません。コピーを復元するか再開を確認してください。|Error al cargar. Importa una copia o confirma el reinicio.
storage|Falha ao salvar. Verifique o espaço livre.|Save failed. Check free space.|Speichern fehlgeschlagen. Speicherplatz prüfen.|Échec de sauvegarde. Vérifiez l’espace libre.|保存失败，请检查空间。|保存できません。空き容量を確認してください。|No se pudo guardar. Comprueba el espacio.
move|Use WASD, setas ou joystick. Fique no marcador para pagar.|Use WASD, arrows or joystick. Stand on a marker to pay.|WASD, Pfeile oder Joystick. Zum Bezahlen auf der Markierung bleiben.|WASD, flèches ou joystick. Restez sur un repère pour payer.|用 WASD、方向键或摇杆移动，在标记处停留付款。|WASD・矢印・スティックで移動し、印の上で支払います。|Usa WASD, flechas o palanca. Quédate en la marca para pagar.
make|Pegue tecido no estoque, leve à máquina e reponha o expositor.|Take fabric to the machine, then restock the display.|Stoff zur Maschine bringen, dann das Regal auffüllen.|Apportez le tissu à la machine puis remplissez le présentoir.|取布送到机器，再补充货架。|布を機械に運び、商品を棚に補充します。|Lleva tela a la máquina y repón el expositor.
sell|Atenda atrás do caixa. Volte para recolher o dinheiro.|Serve behind the counter. Return to collect cash.|Hinter der Kasse bedienen und Geld abholen.|Servez derrière la caisse et revenez encaisser.|在收银台后服务并回来收钱。|レジの後ろで接客し、代金を回収します。|Atiende detrás de la caja y vuelve a recoger el dinero.
goals|Abra a prancheta para resgatar missões.|Open the clipboard to claim rewards.|Belohnungen am Klemmbrett abholen.|Ouvrez le bloc pour obtenir les récompenses.|打开任务板领取奖励。|ボードから報酬を受け取ります。|Abre el tablero para cobrar recompensas.
finance|Carteira • pague salários e aluguel a cada 15 min. Comprar a fábrica encerra o aluguel.|Wallet • wages and rent every 15 min. Buying ends rent.|Brieftasche • Löhne und Miete alle 15 Min. Kauf beendet Miete.|Portefeuille • salaires et loyer toutes les 15 min. Achetez pour arrêter le loyer.|钱包每15分钟支付工资和租金，买厂后免租。|15分ごとに給与と家賃を支払います。工場購入で家賃が終了します。|Cartera • salarios y alquiler cada 15 min. Comprar elimina el alquiler.
staff|Contrate no marcador. Gerencie a equipe na carteira.|Hire on a marker. Manage staff in the wallet.|An Markierungen einstellen. Team in der Brieftasche verwalten.|Recrutez sur les repères. Gérez l’équipe dans le portefeuille.|在标记处招聘，在钱包管理员工。|印で雇用し、財布で管理します。|Contrata en la marca y gestiona en la cartera.
print|Leve blusas prontas à prensa.|Bring finished shirts to the press.|Fertige Shirts zur Presse bringen.|Apportez les hauts à la presse.|把成衣送到印花机。|シャツをプレス機に運びます。|Lleva blusas terminadas a la prensa.
shoe|Calçados • leve couro e solas. Troque a receita em Melhorias.|Footwear • use leather and soles. Select recipes in Upgrades.|Schuhe • Leder und Sohlen. Rezept unter Verbesserungen wählen.|Chaussures • cuir et semelles. Recette dans Améliorations.|鞋类需皮革和鞋底，在升级中选配方。|靴には革と靴底が必要です。強化でレシピを選択。|Calzado • cuero y suelas. Cambia la receta en Mejoras.
bag|Use tecido resistente para bolsas ou mochilas.|Use sturdy fabric for bags or backpacks.|Festen Stoff für Taschen oder Rucksäcke verwenden.|Utilisez du tissu résistant pour les sacs.|用耐用布制作包或背包。|丈夫な布でバッグやリュックを作ります。|Usa tela resistente para bolsos o mochilas.
pack|Leve caixa vazia e produtos à embaladora. Guarde a caixa na expedição.|Bring an empty box and goods to packing. Store it at dispatch.|Karton und Ware zur Packmaschine, dann zum Versand bringen.|Apportez carton et produits à l’emballeuse puis à l’expédition.|送空箱和产品到包装机，再入发货库。|空箱と商品を包装機へ運び、発送棚に置きます。|Lleva caja y productos a la embaladora y guarda la caja en expedición.
trade|Aceite no balcão comercial. Entregue pessoalmente na retirada.|Accept at reception. Deliver in person at pickup.|Am Empfang annehmen und persönlich übergeben.|Acceptez au comptoir et livrez en personne.|在柜台接单，亲自交货。|受付で受注し、直接引き渡します。|Acepta en recepción y entrega en persona.
`.trim().split('\n')){
 const [id,pt,...values]=line.split('|');tips[id]=pt;I18n.addTranslations({[pt]:values});
}
const Settings={
 panel:document.getElementById('settings'),
 labels(){
  for(const id of ['settingsTitle','startSettings'])document.getElementById(id).textContent=tr(tips.title);
  preferences.title=tr(tips.title);
  if(!SaveSystem.writable)startSettings.textContent+=' · '+tr(tips.blocked);
 },
 refresh(){preferences.hidden=!S.sex;},
 allowNew(start){
  if(SaveSystem.writable)return start();
  GamePlatform.confirm(tr(tips.confirm),ok=>{
   if(!ok)return;
   try{SaveBackup.preserve(GamePlatform.storage().getItem(SAVE_KEY));SaveSystem.writable=true;}
   catch{GamePlatform.failure(tr(tips.storage));return;}
   start();
  });
 },
 available(){
  const list=['move','make','sell','goals'];
  if(S.built.checkout)list.push('finance');
  if(S.helper||helperAvailable())list.push('staff');
  for(const [node,key] of [['printer','print'],['shoe-machine','shoe'],['bag-machine','bag'],['packing','pack'],['reception','trade']])
   if(S.built[node])list.push(key);
  return list;
 },
 open(){
  if(paused||Ads.busy)return;
  stopInputs();paused=true;this.panel.classList.remove('hidden');
  const body=document.getElementById('settingsBody');
  body.replaceChildren();
  const bar=uiElement('div','backups');body.append(bar);
  const status=uiElement('p','',SaveSystem.writable?'':tr(tips.blocked));body.append(status);
  function button(key,fn){
   const el=uiElement('button','',tr(tips[key]));el.onclick=fn;bar.append(el);
  }
  function restore(read){
   let next;
   try{next=read();}catch{status.textContent=tr(tips.invalid);return;}
   const prompt=GamePlatform.temporary?'Substituir a partida nesta sessão temporária?':tips.confirm;
   GamePlatform.confirm(tr(prompt),ok=>{
    if(!ok)return;
    try{
     if(S.sex&&!save())throw Error();
     SaveBackup.replace(next);
    }catch{status.textContent=tr(tips.storage);return;}
    if(!GamePlatform.temporary){S.sex=null;location.reload();return;}
    // A reload would discard both the imported state and its in-memory backup.
    Settings.close();effects.length=0;InstallationFX.reset();CashFlow.resetVisual();
    restoreGame(next);Camera.reset();refreshHUD();
   });
  }
  if(S.sex)button('export',()=>{
   if(window.FashionAndroid?.exportSave){window.FashionAndroid.exportSave(SaveBackup.encode(S));return;}
   const a=document.createElement('a');a.download='FashionFactory-'+S.finance.cycle.month+'.json';
   a.href=URL.createObjectURL(new Blob([SaveBackup.encode(S)],{type:'application/json'}));
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  });
  const input=uiElement('input');input.type='file';input.accept='.json,application/json';input.hidden=true;bar.append(input);
  button('import',()=>{input.value='';input.click();});
  input.onchange=async()=>{
   const file=input.files[0];if(!file)return;
   try{
    if(file.size>SaveBackup.limit)throw Error();
    const raw=await file.text();
    if(!this.panel.classList.contains('hidden')&&input.isConnected)restore(()=>SaveBackup.parse(raw));
   }catch{status.textContent=tr(tips.invalid);}
  };
  try{
   const prefix=SAVE_KEY+'.beforeImport.';
   const previous=Object.keys(GamePlatform.storage()).filter(k=>k.startsWith(prefix)).sort((a,b)=>Number(b.slice(prefix.length))-Number(a.slice(prefix.length)));
   for(const key of previous){
    const raw=GamePlatform.storage().getItem(key);
    try{SaveBackup.parse(SaveBackup.encode(JSON.parse(raw)));}catch{continue;}
    button('restore',()=>restore(()=>SaveBackup.parse(SaveBackup.encode(JSON.parse(raw)))));break;
   }
  }catch{status.textContent=tr(tips.storage);}
  for(const id of this.available())body.append(uiElement('p','',tr(tips[id])));
  body.append(uiElement('small','',window.FashionAndroid?.version ? 'One Thread One Million v'+window.FashionAndroid.version() : 'Fashion Factory v0.19.0 · Release Candidate'));
 },
 close(){this.panel.classList.add('hidden');paused=false;stopInputs();last=performance.now();}
};
const preferences=document.getElementById('preferences'),startSettings=document.getElementById('startSettings');
startSettings.onclick=preferences.onclick=()=>Settings.open();
document.getElementById('settingsClose').onclick=()=>Settings.close();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!Settings.panel.classList.contains('hidden'))Settings.close();});
GameEvents.subscribe('equipmentBought',({id})=>{
 const name={skirt_rack:'make',checkout:'sell',printer:'print','shoe-machine':'shoe','bag-machine':'bag',packing:'pack',reception:'trade'}[id];
 if(S.tutorial&&name){
  toast(tips[name]);
  if(id==='checkout')S.firstPayrollTip=true;
 }
});
GameEvents.subscribe('employeeHired',()=>{if(S.tutorial)toast(tips.finance);});
GameEvents.subscribe('productSold',()=>{
 if(S.firstPayrollTip){S.firstPayrollTip=false;toast(tips.staff);}
});
GameEvents.subscribe('missionCompleted',()=>{
 if(S.tutorial&&!S.seenGoals){S.seenGoals=true;toast(tips.goals);}
});
