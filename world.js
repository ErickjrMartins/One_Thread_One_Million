'use strict';

const WorldAreas = {
 definitions: [
  {
   id: 'original',
   bounds: {x: 0, y: 0, w: CONFIG.width, h: CONFIG.height},
   walkable: {left: 40, right: 2025, top: 280, bottom: 1120},
   entry: DOOR_ENTRY,
   exit: DOOR_ENTRY,
   foyer: DOOR_FOYER,
   initiallyUnlocked: true,
   ownership: 'rented',
   ownershipOptions: ['rental', 'purchase'],
   price: CONFIG.finance.purchase,
   scene: 'factory-shop'
  },
  expansion(1, 'advanced-production', 'Centro de produção avançada', CONFIG.expansions.production,
   'Instale as 5 linhas e o caixa', [
    ['Estampagem','shirt-input','printer','print-output','print-display'],
    ['Calçados','shoe-material','shoe-machine','shoe-stock','shoe-display'],
    ['Bolsas e mochilas','bag-material','bag-machine','bag-display','backpack-display']
   ]),
  expansion(2, 'commercial-distribution', 'Centro comercial e distribuição', CONFIG.expansions.commercial,
   'Compre o centro de produção avançada', [
    ['Embalagem','empty-boxes','packing','packed-boxes'],
    ['Atendimento','reception','contracts','external','vip'],
    ['Expedição','dispatch']
   ])
 ],
 get expansions() { return this.definitions.slice(1); },
 width(state) {
  return CONFIG.width * (1 + this.expansions.filter(a => state.areas[a.id].unlocked).length);
 },
 initialState() {
  const areas=Object.fromEntries(this.definitions.map(area => [
   area.id, {unlocked: area.initiallyUnlocked, ownership: area.ownership, passageOpen: area.initiallyUnlocked, unlockEvent: false}
  ]));
  Object.assign(areas.original,{id:'original',rent:CONFIG.finance.rent,nextDue:CONFIG.finance.interval,pending:0,totalPaid:0,history:[]});
  return areas;
 },
 containsWalkable(x, y, state) {
  return this.definitions.some(area => {
   const b = area.walkable;
   if (!state.areas[area.id]?.unlocked) return false;
   const gate = area.passage;
   if (gate && state.areas[area.id].passageOpen && x >= gate.left && x <= gate.right &&
       y >= gate.top && y <= gate.bottom) return true;
   return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom;
  });
 },
 navigationKey(state) {
  return this.definitions.filter(area => state.areas[area.id]?.unlocked).map(area => area.id).join(',');
 }
};

// Coordinates are world units. Reserved footprints stay passable until installation.
function expansion(index, id, label, price, condition, groups) {
 const w = CONFIG.width, x = index * w;
 const sectors = groups.map(([title, ...ids], i) => {
  const center = x + 344 + i * 680;
  const slots = ids.map((key, j) => {
   const cx = center + (j % 2 ? 135 : -135), cy = 475 + Math.floor(j / 2) * 270;
   return {id:key, floor:{x:cx,y:cy}, box:{x:cx-95,y:cy-150,w:190,h:150},
    interaction:{x:cx,y:cy+46,radius:58}};
  });
  return {title, center, slots};
 });
 const passage = {left:x-23,right:x+40,top:870,bottom:1050};
 return {
  id, label, price, condition, sectors, passage, scene:id,
  bounds:{x,y:0,w,h:CONFIG.height}, walkable:{left:x+40,right:x+w-23,top:280,bottom:1120},
  collisions:[{...passage,bottom:passage.top,top:280},{...passage,top:passage.bottom,bottom:1120}],
  corridor:{left:x+40,right:x+w-23,top:840,bottom:1080},
  entry:{x:x+65,y:960}, exit:{x:x-65,y:960}, marker:{x:x-158,y:1000},
  initiallyUnlocked:false, ownership:'locked', ownershipOptions:['purchase'],
  buyers:index===2 ? {
   entry:{x:x+1750,y:290}, wait:{x:x+1720,y:625}, service:{x:x+1290,y:790},
   vip:{x:x+1160,y:791}, pickup:{x:x+1569,y:521}, exit:{x:x+1870,y:290}
  } : null
 };
}
