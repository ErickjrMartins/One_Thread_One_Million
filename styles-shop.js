'use strict';
I18n.addTranslations({
 'Acessórios':['Accessories','Accessoires','Accessoires','配饰','アクセサリー','Accesorios'],
 'USAR':['WEAR','TRAGEN','PORTER','佩戴','装着','USAR'],
 'Saldo: {value}':['Balance: {value}','Guthaben: {value}','Solde : {value}','余额：{value}','残高：{value}','Saldo: {value}'],
 'Comprar {name} por {price}?':['Buy {name} for {price}?','{name} für {price} kaufen?','Acheter {name} pour {price} ?','花费{price}购买{name}？','{name}を{price}で購入しますか？','¿Comprar {name} por {price}?']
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
