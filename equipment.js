'use strict';

const EquipmentCatalog = new Map();
const NODES = [];

function defineEquipment({id, kind, type = null, area = 'original', box, price, extra = false, capacity = null,
                         upgrades = {}, sprites, recipe = null, collision = null, animation = 'installation'}) {
 if (EquipmentCatalog.has(id)) throw new Error('Duplicate equipment: ' + id);
 const floor = {x: box.x + box.w / 2, y: box.y + box.h};
 const equipment = {
  id, kind, type, area, box, price, extra, floor, capacity, upgrades, sprites, animation,
  recipes: recipe ? [recipe.id] : [],
  collision: collision ?? {x: box.x, y: floor.y - 48, w: box.w, h: 48},
  interaction: {x: floor.x, y: floor.y + 36, radius: 66}
 };
 EquipmentCatalog.set(id, equipment);
 return equipment;
}

for (const [index, p] of PRODUCTS.entries()) {
 const shared = {type: p.id, area: p.area};
 const rack = defineEquipment({
  ...shared, id: p.id + '_rack', kind: 'rack', box: p.rack, price: p.prices.rack,
  capacity: p.stockCapacity, sprites: {stockPrefix: p.assets.rolls}
 });
 const machine = defineEquipment({
  ...shared, id: p.machineId, kind: 'machine', box: p.machine, price: p.prices.machine,
  capacity: CONFIG.machineCapacity, recipe: p.recipe, sprites: {body: 'sewing'},
  upgrades: {
   speed: {values: [p.recipe.seconds, ...CONFIG.machineSeconds.slice(1)], prices: CONFIG.machineSpeedPrices, key: 'speedLevel'},
   quantity: {values: CONFIG.machineCapacity, prices: CONFIG.machineQuantityPrices, key: 'quantityLevel'}
  },
  animation: 'sewing'
 });
 const display = defineEquipment({
  ...shared, id: p.id + '_display', kind: 'display', box: p.display, price: p.prices.display,
  capacity: p.displayCapacity, upgrades: {capacity: {prices: CONFIG.displayUpgradePrices}}, sprites: {body: p.assets.display}
 });
 for (const equipment of [rack, machine, display]) {
  NODES.push({...equipment.floor, y: equipment.floor.y + 40, box: equipment.box, id: equipment.id,
   kind: equipment.kind, type: equipment.type, price: equipment.price});
 }
 if (EXTRA_DISPLAYS[p.id]) {
  defineEquipment({...shared, id: p.id + '_display_extra', kind: 'extraDisplay', extra: true,
   box: EXTRA_DISPLAYS[p.id], price: display.price, capacity: display.capacity,
   upgrades: display.upgrades, sprites: display.sprites});
 }
 if (index === 0) {
  const polygon = [[.68,.13],[.99,.18],[.99,.38],[.64,.94],[.17,1],[.01,.95],[.01,.75]]
   .map(([x,y]) => ({x: CHECKOUT.x + x * CHECKOUT.w, y: CHECKOUT.y + y * CHECKOUT.h}));
  const checkout = defineEquipment({id: 'checkout', kind: 'checkout', box: CHECKOUT,
   price: CONFIG.checkoutPrice, sprites: {body: 'checkout'}, collision: {polygon}});
  NODES.push({id: checkout.id, kind: checkout.kind, box: checkout.box, price: checkout.price,
   ...checkout.floor, y: checkout.floor.y + 45});
 }
}

function equipmentFor(product, kind) {
 if(product.group)return EquipmentCatalog.get(kind==="display"?product.displayId:kind==="rack"?product.group.rack:product.machineId);
 return EquipmentCatalog.get(kind === 'machine' ? product.machineId : product.id + '_' + kind);
}
function isBuilt(type, kind) {
 const product = ProductCatalog.get(type), equipment = product && equipmentFor(product, kind);
 return !!equipment && isInstalled(equipment);
}
function isInstalled(equipment, state = S) {
 if (!state.areas[equipment.area]?.unlocked) return false;
 return equipment.extra ? !!state.extraDisplays[equipment.type] : !!state.built[equipment.id];
}
function point(p, kind) {
 return equipmentFor(p, kind).interaction;
}
function machineSettings(id, kind) {
 return equipmentFor(ProductCatalog.get(id), 'machine').upgrades[kind];
}
function machineCapacity(id) {
 const settings = machineSettings(id, 'quantity');
 return settings.values[S.lines[id][settings.key] ?? 0];
}
function machineSeconds(id) {
 const settings = machineSettings(id, 'speed');
 return settings.values[S.lines[id][settings.key] ?? 0];
}
function upgradeMachine(id, kind = 'quantity') {
 const line = S.lines[id], settings = machineSettings(id, kind);
 const level = line[settings.key];
 if (!isBuilt(id, 'machine') || level >= settings.prices.length) return false;
 if (!Economy.post(S, 'upgrade', -settings.prices[level], equipmentFor(ProductCatalog.get(id), 'machine').id + ':' + kind)) {
  toast('Dinheiro insuficiente');
  return false;
 }
 line[settings.key]++;
 if (kind === 'quantity') line.level = [1, 3, 5, 6][line.quantityLevel];
 GameEvents.emit('equipmentUpgraded', {id: ProductCatalog.get(id).machineId, kind, level: line[settings.key]});
 save();
 renderUpgrades();
 return true;
}

const workshopSlots=WorldAreas.definitions[1].sectors.flatMap(s=>s.slots);
const workshopNodes=CONFIG.workshop.order.map(([id,kind,type,price,label])=>{
 const slot=workshopSlots.find(s=>s.id===id),group=ProductCatalog.get(type).group;
 const equipment=defineEquipment({id,kind,type,price,box:slot.box,area:'advanced-production',
  capacity:CONFIG.workshop.storage,sprites:{body:kind==='rack'?'material-rack':id},
  upgrades:{
   speed:{values:group.times,prices:CONFIG.machineSpeedPrices,key:'speedLevel'},
   quantity:{values:CONFIG.machineCapacity,prices:CONFIG.machineQuantityPrices,key:'quantityLevel'},
   storage:{values:CONFIG.workshop.storage,prices:CONFIG.workshop.storagePrices,key:'storageLevel'},
   capacity:{prices:CONFIG.displayUpgradePrices}
  }});
 equipment.interaction=slot.interaction;
 if(kind==="machine")equipment.pickup={x:slot.interaction.x+110,y:slot.interaction.y,radius:48};
 equipment.group=group;
 equipment.label=label;
 return {...slot.interaction,id,label,kind:'workshop',price,box:slot.box};
});

const distribution=WorldAreas.definitions.find(area=>area.id==='commercial-distribution');
const packingNodes=CONFIG.packaging.order.map(([id,body,label,price,levels])=>{
 const slot=distribution.sectors.flatMap(s=>s.slots).find(s=>s.id===id);
 const site=defineEquipment({id,kind:'packaging',area:distribution.id,box:slot.box,price,sprites:{body}});
 site.interaction=slot.interaction;
 return {id,kind:site.kind,label,price,levels,box:slot.box,...site.interaction};
});
const packingOutput={x:packingNodes[1].x+112,y:packingNodes[1].y,radius:48};
distribution.workPoints={
 packer:packingNodes[1],dispatcher:packingNodes[2],restocker:packingNodes[0],output:packingOutput
};
