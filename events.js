'use strict';

const GameEvents = (() => {
 const subscribers = new Map();
 return {
  subscribe(type, listener) {
   const group = subscribers.get(type) ?? new Set();
   group.add(listener);
   subscribers.set(type, group);
   return () => {
    group.delete(listener);
    if (!group.size && subscribers.get(type) === group) subscribers.delete(type);
   };
  },
  emit(type, fields = {}) {
   const group = subscribers.get(type);
   if (!group?.size) return;
   const event = Object.freeze({...fields, type, time: S.playTime});
   // Listeners observe the completed simulation step and cannot interrupt it.
   for (const listener of [...group]) queueMicrotask(() => {
    if (group.has(listener)) listener(event);
   });
  }
 };
})();
