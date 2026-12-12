'use strict';

const PRODUCTS=[
 {id:'skirt',prices:{rack:100,machine:180,display:150},name:'SAIAS',color:'#f83e4d',rack:{x:575,y:190,w:130,h:160},machine:{x:870,y:195,w:160,h:160},display:{x:1520,y:520,w:160,h:160}},
 {id:'jeans',prices:{rack:150,machine:220,display:180},name:'CALÇAS',color:'#2597fa',rack:{x:110,y:310,w:130,h:160},machine:{x:360,y:310,w:160,h:160},display:{x:1195,y:830,w:160,h:160}},
 {id:'shirt',prices:{rack:200,machine:260,display:210},name:'BLUSAS',color:'#f6f0e5',rack:{x:85,y:600,w:130,h:160},machine:{x:340,y:600,w:160,h:160},display:{x:1225,y:520,w:160,h:160}},
 {id:'cap',prices:{rack:250,machine:300,display:240},name:'BONÉS',color:'#8ad329',rack:{x:540,y:465,w:130,h:160},machine:{x:780,y:475,w:160,h:160},display:{x:1550,y:830,w:160,h:160}},
 {id:'socks',prices:{rack:300,machine:340,display:270},name:'MEIAS',color:'#ffce20',rack:{x:450,y:875,w:130,h:160},machine:{x:655,y:875,w:160,h:160},display:{x:1250,y:300,w:160,h:160}}
];

const ProductCatalog = new Map();
for (const [index, product] of PRODUCTS.entries()) {
 const id = product.id;
 if (ProductCatalog.has(id)) throw new Error('Duplicate product: ' + id);
 const material = 'fabric:' + id, area = product.area ?? 'original';
 const machineId = product.machineId ?? id + '_machine';
 const recipe = product.recipe ?? {
  id: 'sewing:' + id,
  inputs: {[material]: 1},
  outputs: {[id]: 1},
  seconds: CONFIG.machineSeconds[0],
  capacity: {input: {[material]: CONFIG.machineUnits}, output: {[id]: CONFIG.machineCapacity[0]}},
  requirements: [area, machineId]
 };
 Object.assign(product, {
  category: product.category ?? 'clothing',
  materials: product.materials ?? recipe.inputs,
  machineId,
  recipe,
  salePrice: product.salePrice ?? 10,
  stockCapacity: product.stockCapacity ?? CONFIG.rollCapacity,
  displayCapacity: product.displayCapacity ?? CONFIG.displayCapacity,
  area,
  unlock: product.unlock ?? {
   previousProduct: PRODUCTS[index - 1]?.id ?? null,
   sales: CONFIG.nextLineSales,
   seconds: CONFIG.nextLineSeconds,
   equipmentDelay: index === 0 ? 1.2 : CONFIG.equipmentDelay
  },
  assets: {item: 'item_' + id, display: 'display_' + id, rolls: 'roll_' + id + '_', ...product.assets},
  transport: {rollUnits: 3, slotsPerRoll: 1, slotsPerProduct: 1, ...product.transport},
  commercialOrders: product.commercialOrders ?? true
 });
 I18n.name(product);
 ProductCatalog.set(id, product);
}

const WorkshopMaterials = {leather:'Couro',soles:'Solados',canvas:'Tecido resistente'};
const Workshops = [
 {id:'printed_shirt', machine:'printer', inputs:{shirt:1}, times:[3,2.5,2,1.5],
  products:[['printed_shirt','Blusa estampada',25,'print-display']]},
 {id:'sneakers', machine:'shoe-machine', rack:'shoe-material', kit:'shoe-kit',
  inputs:{leather:1,soles:1}, times:[4,3,2.5,2],
  products:[['sneakers','Tênis',40,'shoe-display'],['dress_shoes','Sapatos',35,'shoe-display'],['sandals','Chinelos',20,'shoe-display']]},
 {id:'handbag', machine:'bag-machine', rack:'bag-material', kit:'strong-fabric',
  inputs:{canvas:1}, times:[5,4,3,2.5],
  products:[['handbag','Bolsa',45,'bag-display'],['backpack','Mochila',50,'backpack-display']]}
];
for(const group of Workshops){
 for(const [id,name,salePrice,displayId] of group.products){
  const p={id,name,salePrice,displayId,group,area:'advanced-production',machineId:group.machine,
   assets:{item:'item_'+id,display:displayId},materials:group.inputs,
   recipe:{id:'make:'+id,inputs:group.inputs,outputs:{[id]:1},seconds:group.times[0],
    requirements:['advanced-production',group.machine],capacity:{output:{[id]:3}}}};
  I18n.name(p);
  ProductCatalog.set(id,p);
 }
}

const PackageMaterials={empty_box:{slots:1,kind:'material'},sealed_box:{slots:2,kind:'package'}};
