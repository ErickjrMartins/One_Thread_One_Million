'use strict';

const freshLine=()=>({stock:0,rawUnits:0,ready:0,shop:0,level:1,speedLevel:0,quantityLevel:0,displayLevel:0,sold:0,produced:0,collected:0,stockTick:0,wait:2,sewTick:0,created:{}});

const RecipeSystem = {
 // Inputs and outputs are separate bins. Inspect all materials and output space before consuming anything.
 complete(recipe, input, output, requirementsMet, limits = recipe.capacity.output) {
  if (!requirementsMet || input === output) return false;
  const ingredients = Object.entries(recipe.inputs);
  const products = Object.entries(recipe.outputs);
  if (ingredients.some(([id, quantity]) => !Number.isInteger(quantity) || quantity <= 0 || !(input[id] >= quantity))) return false;
  if (products.some(([id, quantity]) => !Number.isInteger(quantity) || quantity <= 0 || !((output[id] ?? 0) + quantity <= limits[id]))) return false;
  for (const [id, quantity] of ingredients) input[id] -= quantity;
  for (const [id, quantity] of products) output[id] = (output[id] ?? 0) + quantity;
  return true;
 }
};

function updateProduction(dt) {
 for (const p of PRODUCTS) {
  const line = S.lines[p.id];
  if (isBuilt(p.id, 'rack') && line.stock < p.stockCapacity) {
   if (line.wait > 0) line.wait = Math.max(0, line.wait - dt);
   else {
    line.stockTick += dt;
    while (line.stockTick >= 1 && line.stock < p.stockCapacity) {
     line.stock++;
     line.stockTick--;
    }
   }
  } else line.stockTick = 0;

  if (!isBuilt(p.id, 'machine') || line.rawUnits <= 0 || line.ready >= machineCapacity(p.id)) continue;
  line.sewTick += dt;
  const seconds = machineSeconds(p.id);
  if (line.sewTick < seconds) continue;

  const recipe = p.recipe, material = Object.keys(p.materials)[0];
  const input = {[material]: line.rawUnits}, output = {[p.id]: line.ready};
  const capacity = {[p.id]: machineCapacity(p.id)};
  while (line.sewTick >= seconds && RecipeSystem.complete(recipe, input, output, true, capacity)) {
   const quantity = recipe.outputs[p.id];
   line.sewTick -= seconds;
   line.rawUnits = input[material];
   line.ready = output[p.id];
   line.produced += quantity;
   GameEvents.emit('productProduced', {product: p.id, quantity, equipment: p.machineId});
  }
 }
}
