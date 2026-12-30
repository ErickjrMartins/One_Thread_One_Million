'use strict';
I18n.addTranslations({
 'Acessórios':['Accessories','Accessoires','Accessoires','配饰','アクセサリー','Accesorios'],
 'USAR':['WEAR','TRAGEN','PORTER','佩戴','装着','USAR'],
 'Dinheiro do jogo: {value}':['In-game cash: {value}','Spielgeld: {value}','Argent du jeu : {value}','游戏币：{value}','ゲーム内通貨：{value}','Dinero del juego: {value}'],
 'Comprar {name} por {price} com dinheiro do jogo?':['Buy {name} for {price} using in-game cash?','{name} für {price} mit Spielgeld kaufen?','Acheter {name} pour {price} avec l’argent du jeu ?','使用 {price} 游戏币购买{name}？','ゲーム内通貨 {price} で{name}を購入しますか？','¿Comprar {name} por {price} con dinero del juego?']
});

const StyleShop=(()=>{
 const premium=new Set(['palha_faixa','bone_vermelho','coroa_real','tiara_real','pirata']);
 const price=id=>premium.has(id)?1500:1000;
 function equip(state,sex,id){
  const item=ACCESSORY_INDEX.get(id);
  if(!item||!state.sex||!['male','female'].includes(sex))return false;
  const skinState=normalizeStyleState(state.skinState);
  const owned=skinState.owned.includes(id);
  const next={...state,skinState};
  if(!owned){
   next.finance=JSON.parse(JSON.stringify(state.finance));
   if(!Economy.post(next,'accessory',-price(id),id))return false;
   skinState.owned.push(id);
  }
  const slots=skinState.equipped[sex];
  slots[item.slot]=slots[item.slot]===id?null:id;
  if(!SaveSystem.write(next))return false;
  state.skinState=skinState;state.finance=next.finance;state.money=next.money;
  return true;
 }
 return {price,equip};
})();
