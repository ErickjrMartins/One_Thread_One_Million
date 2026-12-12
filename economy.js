'use strict';

// Each description is an identifier resolved through I18n when displayed.
const TRANSACTION_TYPES = {
 clothingSale: 'Venda de roupas', legacyCredit: 'Crédito pendente', onlineOrder: 'Pedido virtual',
 deliveryPenalty: 'Prazo da loja online esgotado', adReward: 'Recompensa de vídeo',
 premiumSale: 'Venda de produto premium', contract: 'Contrato comercial', vip: 'Compra VIP',
 missionReward: 'Recompensa de missão', achievementReward: 'Recompensa de conquista',
 equipment: 'Compra de equipamento', upgrade: 'Melhoria', hiring: 'Contratação',
 refund: 'Reembolso', salary: 'Salário', rent: 'Aluguel', factoryPurchase: 'Compra da fábrica',
 areaPurchase: 'Compra de área'
};

const Economy = {
 historyLimit: 128,
 initialState() {
  return {sequence: 1, recent: [], claims: {}, cycle: {interval: null, lastAt: 0}};
 },
 post(state, type, amount, origin, {allowDebt = false, claim = null} = {}) {
  if (!Object.hasOwn(TRANSACTION_TYPES, type) || !Number.isFinite(amount) || amount === 0) return false;
  const finance = state.finance;
  if (claim !== null && (typeof claim !== 'string' || !claim || amount < 0 || Object.hasOwn(finance.claims, claim))) return false;
  const balance = state.money + amount;
  if (!Number.isFinite(balance) || (amount < 0 && !allowDebt && balance < 0)) return false;
  if (claim !== null) Object.defineProperty(finance.claims, claim, {value: true, enumerable: true});
  const recent = finance.recent;
  recent.push({id: finance.sequence++, type, amount, origin, time: state.playTime, description: TRANSACTION_TYPES[type], claim});
  if (recent.length > this.historyLimit) recent.shift();
  state.money = balance;
  return true;
 },
 // A caller must save after recording the complete action and its award.
 claimReward(type, id, amount) {
  if (typeof id !== 'string' || !id || !['missionReward', 'achievementReward'].includes(type)) return false;
  return this.post(S, type, amount, id, {claim: type + ':' + id});
 },
 updateCycle(state) {
  const cycle = state.finance.cycle;
  if (!(Number.isFinite(cycle.interval) && cycle.interval > 0)) return;
  const elapsed = Math.floor((state.playTime - cycle.lastAt) / cycle.interval);
  if (elapsed < 1) return;
  cycle.lastAt += elapsed * cycle.interval;
  GameEvents.emit('financeCycle', {cycles: elapsed, through: cycle.lastAt});
 }
};
