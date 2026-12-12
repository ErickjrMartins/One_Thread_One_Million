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
   ownership: 'operating',
   ownershipOptions: ['rental', 'purchase'],
   price: null,
   scene: 'factory-shop'
  },
  {
   id: 'advanced-production', bounds: null, walkable: null, entry: null, exit: null,
   initiallyUnlocked: false, ownership: 'locked', ownershipOptions: ['purchase'],
   price: null, scene: null
  },
  {
   id: 'commercial-distribution', bounds: null, walkable: null, entry: null, exit: null,
   initiallyUnlocked: false, ownership: 'locked', ownershipOptions: ['purchase'],
   price: null, scene: null
  }
 ],
 initialState() {
  return Object.fromEntries(this.definitions.map(area => [
   area.id, {unlocked: area.initiallyUnlocked, ownership: area.ownership}
  ]));
 },
 containsWalkable(x, y, state) {
  return this.definitions.some(area => {
   const b = area.walkable;
   return b && state.areas[area.id]?.unlocked && x >= b.left && x <= b.right && y >= b.top && y <= b.bottom;
  });
 },
 navigationKey(state) {
  return this.definitions.filter(area => state.areas[area.id]?.unlocked).map(area => area.id).join(',');
 }
};
