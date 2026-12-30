'use strict';

// Each description is an identifier resolved through I18n when displayed.
const TRANSACTION_TYPES = {
 clothingSale: 'Venda de roupas', legacyCredit: 'Crédito pendente', onlineOrder: 'Pedido virtual',
 deliveryPenalty: 'Prazo da loja online esgotado', adReward: 'Recompensa de vídeo',
 accessory: 'Acessórios', virtualCash: 'Dinheiro virtual', premiumSale: 'Venda de produto premium', contract: 'Contrato comercial', vip: 'Compra VIP',
 missionReward: 'Recompensa de missão', achievementReward: 'Recompensa de conquista',
 equipment: 'Compra de equipamento', upgrade: 'Melhoria', hiring: 'Contratação',
 refund: 'Reembolso', salary: 'Salário', rent: 'Aluguel', factoryPurchase: 'Compra da fábrica',
 areaPurchase: 'Compra de área'
};

const Economy = {
 historyLimit: 128,
 initialState() {
  return {sequence: 1, recent: [], claims: {}, ...Finance.initial()};
 },
 post(state, type, amount, origin, {claim = null} = {}) {
  if (!Object.hasOwn(TRANSACTION_TYPES, type) || !Number.isFinite(amount) || amount === 0) return false;
  const finance = state.finance;
  if (claim !== null && (typeof claim !== 'string' || !claim || amount < 0 || Object.hasOwn(finance.claims, claim))) return false;
  if(amount<0 && state.areas.original.pending>0 && Finance.restricted(type,origin))return false;
  const raw = state.money + amount;
  const balance = Math.abs(raw)<1e-8 ? 0 : raw;
  if (!Number.isFinite(balance) || (balance < 0)) return false;
  if (claim !== null) Object.defineProperty(finance.claims, claim, {value: true, enumerable: true});
  const recent = finance.recent;
  Finance.record(state,type,amount,origin);
  recent.push({month:finance.cycle.month,id: finance.sequence++, type, amount, origin, time: state.playTime, description: TRANSACTION_TYPES[type], claim});
  if (recent.length > this.historyLimit) recent.shift();
  state.money = balance;
  if(state===S && amount>0 && commercialCredits.includes(type))GameEvents.emit("revenueCollected",{id:finance.sequence-1,amount,type});
  return true;
 },
 // A caller must save after recording the complete action and its award.
 claimReward(type, id, amount) {
  if (typeof id !== 'string' || !id || !['missionReward', 'achievementReward'].includes(type)) return false;
  return this.post(S, type, amount, id, {claim: type + ':' + id});
 },
 updateCycle(state) {
  Finance.update(state);
 }
};
