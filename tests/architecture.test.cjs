const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function loadGame(storage = new Map()) {
  const context = vm.createContext({
    I18n: {name() {}},
    InstallationFX:{active:new Map()},burst(){},toast(){},queueMicrotask,
    freshStyleState: () => ({}),
    normalizeStyleState: state => state,
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key)
    }
  });
  const run = source => vm.runInContext(source, context);
  const modules = [
    'config', 'world', 'catalog', 'events', 'economy','finance', 'equipment', 'production', 'packaging', 'contracts', 'inventory',
    'movement', 'employees','team', 'customers', 'player', 'extras', 'progression', 'missions', 'save', 'ads', 'delivery'
  ];
  for (const name of modules) {
    const file = path.join(__dirname, '..', name + '.js');
    vm.runInContext(fs.readFileSync(file, 'utf8'), context, {filename: file});
  }
  run("let S=fresh(); S.sex='male'; S.player.sex='male';");
  return {run, context};
}

test('original equipment registry shares coordinates with the map and progression', () => {
  const {run} = loadGame();
  assert.equal(run('ProductCatalog.size'), 11);
  assert.equal(run('EquipmentCatalog.size'), 34);
  assert.equal(run('NODES.length'), 16);
  assert.equal(run('NODES[3].id'), 'checkout');
  assert.equal(run("point(ProductCatalog.get('skirt'), 'rack').y"), 386);
  assert.equal(run("EquipmentCatalog.get('skirt_rack').floor.y"), 350);
  assert.equal(run("EquipmentCatalog.get('skirt_rack').collision.y"), 302);
  assert.equal(run('WorldAreas.containsWalkable(40, 280, S)'), true);
  assert.equal(run('WorldAreas.containsWalkable(39, 280, S)'), false);
  assert.equal(run("S.areas['advanced-production'].unlocked"), false);
  assert.equal(run("S.areas['commercial-distribution'].unlocked"), false);
  assert.equal(run("createOrders(BuyerProfiles.vip).length"), 0);
});

test('recipe rejects insufficient ingredients and full output without modifying either bin', () => {
  const {run} = loadGame();
  run(`
    const recipe = {inputs:{shirt:1,ink:2}, outputs:{printedShirt:1}, seconds:2,
                    capacity:{input:{shirt:2,ink:4}, output:{printedShirt:1}}};
    const input = {shirt:1,ink:2};
    const output = {printedShirt:1};
  `);
  assert.equal(run('RecipeSystem.complete(recipe,input,output,true)'), false);
  assert.equal(run('input.shirt'), 1);
  assert.equal(run('input.ink'), 2);
  run('output.printedShirt=0; input.ink=1;');
  assert.equal(run('RecipeSystem.complete(recipe,input,output,true)'), false);
  assert.equal(run('RecipeSystem.complete(recipe,input,input,true)'), false);
  run('input.ink=2;');
  assert.equal(run('RecipeSystem.complete(recipe,input,output,false)'), false);
  assert.equal(run('RecipeSystem.complete(recipe,input,output,true)'), true);
  assert.equal(run('RecipeSystem.complete(recipe,input,output,true)'), false);
  assert.equal(run('input.shirt + input.ink'), 0);
  assert.equal(run('output.printedShirt'), 1);
});

test('money and reward claims persist in the same snapshot after a repeat attempt', () => {
  const storage = new Map();
  let {run} = loadGame(storage);
  assert.equal(run("Economy.post(S,'equipment',-100,'rack')"), true);
  assert.equal(run("Economy.post(S,'equipment',-1000,'rack')"), false);
  assert.equal(run("Economy.claimReward('missionReward','production-1',20)"), true);
  assert.equal(run("Economy.claimReward('missionReward','production-1',20)"), false);
  assert.equal(run('save()'), true);
  ({run} = loadGame(storage));
  run('S=SaveSystem.load();');
  assert.equal(run('S.money'), 470);
  assert.equal(run("Economy.claimReward('missionReward','production-1',20)"), false);
  assert.equal(run('S.finance.recent.length'), 2);
});

test('active time cycle emits only once per elapsed interval and makes no charge', async () => {
  const {run} = loadGame();
  run(`
   const received=[];
   GameEvents.subscribe('financeCycle', event => received.push(event));
   S.finance.cycle.interval=10;
   S.playTime=29;
   Economy.updateCycle(S);
   Economy.updateCycle(S);
  `);
  await new Promise(resolve => queueMicrotask(resolve));
  assert.equal(run('received.length'), 1);
  assert.equal(run('received[0].cycles'), 2);
  assert.equal(run('received[0].through'), 20);
  assert.equal(run('received[0].time'), 29);
  assert.equal(run('S.money'), 550);
});

test('migration creates an exact version 17 backup and preserves pending balances', () => {
  const storage = new Map();
  let {run} = loadGame(storage);
  const raw = run(`
    const old=fresh();
    old.sex='female'; old.player.sex='female'; old.version=17;
    delete old.areas; delete old.finance;
    old.money=720; old.paid.skirt_rack=27; old.counterCash=20;
    old.cashOutgoing=[{id:1,amount:10,life:.3,duration:.44}];
    JSON.stringify(old);
  `);
  storage.set('fashionFactorySave01', raw);
  ({run} = loadGame(storage));
  run('S=SaveSystem.load();');
  assert.equal(storage.get('fashionFactorySave01.backup.v17'), raw);
  assert.equal(run('S.version'), 26);
  assert.equal(run('S.money'), 720);
  assert.equal(run('S.paid.skirt_rack'), 27);
  assert.equal(run('S.counterCash'), 20);
  assert.equal(run('S.cashOutgoing[0].amount'), 10);
  assert.equal(run('save()'), true);
  assert.equal(storage.get('fashionFactorySave01.backup.v17'), raw);
});

test('unknown future or unreadable saves are never replaced by autosave', () => {
  for (const raw of ['{broken', '{"version":99,"sex":"female","money":720}']) {
    const storage = new Map([['fashionFactorySave01', raw]]);
    const {run} = loadGame(storage);
    assert.equal(run('SaveSystem.load()'), null);
    assert.equal(run('save()'), false);
    assert.equal(storage.get('fashionFactorySave01'), raw);
  }
});

test('progressive purchases survive reload, unlock once and connect the three rooms', async () => {
 const {run,context}=loadGame();
 const events=[];
 Object.assign(context,{GameAudio:{payment(){}},Camera:{show(){}},stopInputs(){},sound(){},toast(){},
  Character:{direction(){}},record:e=>events.push(e.id)});
 run(`
  GameEvents.subscribe('areaUnlocked',record);
  const [first,second]=WorldAreas.expansions;
  Object.assign(S.player,first.marker);
  move(S.player,300,0);
 `);
 assert.equal(run('S.player.x<=2025 && !valid(2050,960)'),true);
 run('Object.assign(S.player,first.marker);updateExpansion(1)');
 assert.equal(run('S.money'),550);
 run('for(const n of NODES){S.built[n.id]=true;S.paid[n.id]=n.price}delete S.built.checkout');
 assert.equal(run('expansionAvailable(first)'),false);
 run('S.built.checkout=true;updateExpansion(2);save();S=SaveSystem.load()');
 assert.equal(run('S.money'),0);
 assert.equal(run('S.paid[first.id]'),550);
 assert.equal(run('expansionAvailable(second)'),false);
 run('S.money=12500;Object.assign(S.player,{x:1700});updateExpansion(1)');
 assert.equal(run('S.money'),12500);
 run('Object.assign(S.player,first.marker);updateExpansion(10)');
 assert.equal(run('expansionAvailable(second) && valid(2048,960) && !valid(2048,600) && !valid(4096,960)'),true);
 run('move(S.player,2048,0);updateExpansion(16);S=SaveSystem.load();updateExpansion(10)');
 assert.equal(run('S.money'),50);
 assert.equal(run("WorldAreas.expansions.every(a=>S.areas[a.id].ownership==='purchased' && S.areas[a.id].unlockEvent)"),true);
 assert.equal(run("S.finance.recent.filter(t=>t.type==='areaPurchase').reduce((n,t)=>n-t.amount,0)"),13000);
 assert.equal(run('findPath({x:1900,y:960},{x:5100,y:480}).at(-1)?.x'),5100);
 run('move(S.player,800,0);move(S.player,-2800,0)');
 assert.equal(run('Math.round(S.player.x)'),1938);
 await Promise.resolve();
 assert.deepEqual(events,['advanced-production','commercial-distribution']);
});

test('v18 backup, blocked position recovery and original production',()=>{
 const storage=new Map(),{run}=loadGame(storage);
 const raw=run(`S.version=18;S.player.x=4500;S.player.y=900;S.paid.skirt_rack=70;JSON.stringify(S)`);
 storage.set('fashionFactorySave01',raw);
 run('S=SaveSystem.load();recoverPosition(S.player)');
 assert.equal(storage.get('fashionFactorySave01.backup.v18'),raw);
 assert.equal(run('S.player.x'),2025);
 assert.equal(run('S.paid.skirt_rack'),70);
 assert.equal(run('WorldAreas.width(S)'),2048);
 run('for(const n of NODES)S.built[n.id]=true;for(const l of Object.values(S.lines))l.rawUnits=9;updateProduction(10)');
 assert.ok(run('PRODUCTS.every(p=>S.lines[p.id].produced>0)'));
});

test('passages update NPC paths and reserved interactions are reachable',()=>{
 const {run,context}=loadGame();
 context.Character={direction(){}};
 run('const npc=actor("male",1900,960),target={x:5200,y:960};navigate(npc,target,.1,200)');
 assert.equal(run('npc.x'),1900);
 run(`for(const a of WorldAreas.expansions)Object.assign(S.areas[a.id],{unlocked:true,passageOpen:true});
      for(let i=0;i<200;i++)navigate(npc,target,.1,200)`);
 assert.ok(run('distance(npc,target)<5'));
 assert.ok(run('WorldAreas.expansions.every(a=>a.sectors.every(s=>s.slots.every(({interaction:p})=>valid(p.x,p.y))))'));
 assert.ok(run('WorldAreas.expansions.every(a=>!valid(a.bounds.x,810)&&!valid(a.bounds.x,1070))'));
});

test('16 paid original installations required, owned v19 areas survive missing prerequisites',()=>{
 const {run}=loadGame();
 run(`const area=WorldAreas.definitions[1]; Object.assign(S.player,area.marker);
 for(const n of NODES){S.built[n.id]=true;S.paid[n.id]=n.price}
 S.paid.checkout--;updateExpansion(1)`);
 assert.equal(run('originalProgress()'),15);
 assert.equal(run('S.money'),550);
 run('S.paid.checkout++;InstallationFX.active.set("checkout",{});updateExpansion(1)');
 assert.equal(run('S.money'),550);
 run('InstallationFX.active.clear();S.player.x=1700;updateExpansion(1)');
 assert.ok(run('expansionAvailable(area)&&S.revealed[area.id]&&!S.areas[area.id].unlocked'));
 run('S.version=19;S.built={};S.areas[area.id].unlocked=true;save();S=SaveSystem.load()');
 assert.ok(run('S.areas[area.id].passageOpen && S.money===550'));
});

function workshopGame(){
 const game=loadGame();
 Object.assign(game.context,{GameAudio:{payment(){},register(){}},sound(){},fly(){},renderUpgrades(){},
  I18n:{nodeLabel(){},money(){}},InstallationFX:{active:new Map(),start(){return true}}});
 game.run(`S.money=10000;payNode(workshopNodes[0],10);
 if(S.money!==10000)throw Error('locked');
 Object.assign(S.areas['advanced-production'],{unlocked:true,passageOpen:true});
 payNode(workshopNodes[1],10);payNode(workshopNodes[0],1);save();S=SaveSystem.load();
 if(S.paid.printer!==90||S.money!==9910)throw Error('sequence');
 for(const n of workshopNodes)payNode(n,20);
 function visit(id){Object.assign(S.player,EquipmentCatalog.get(id).interaction);interactWorkshop(S.player)}
 `);
 return game;
}

test('nine stations, one shirt per print, shared recipes, storage and save',()=>{
 const {run}=workshopGame();
 assert.equal(run('S.money'),5300);
 run(`addGarment(S.player,'shirt');visit('printer');updateProduction(1);save();S=SaveSystem.load();
 updateProduction(2);visit('printer');visit('print-display');updateProduction(5)`);
 assert.ok(run('S.lines.printed_shirt.shop===1 && S.lines.printed_shirt.produced===1 && !carryCount(S.player)'));
 run(`for(const g of Workshops.slice(1)){
  for(const [id] of g.products){
   visit(g.rack);visit(g.machine);S.lines[g.id].selection=id;
   updateProduction(1);S.lines[g.id].selection=g.id;save();S=SaveSystem.load();
   updateProduction(g.times[0]-1);visit(g.machine);visit(ProductCatalog.get(id).displayId);
  }
 }`);
 assert.ok(run('Workshops.every(g=>g.products.every(([id])=>S.lines[id].shop===1))'));
 assert.ok(run('S.bootsRemaining===0 && !carryCount(S.player)'));
 run('S.lines.sneakers.inputs={leather:1,soles:0};updateProduction(10)');
 assert.equal(run('S.lines.sneakers.inputs.leather'),1);
 run(`for(const k of ['speed','quantity','storage'])for(let i=0;i<3;i++)upgradeMachine('sneakers',k)`);
 assert.ok(run('machineCapacity("sneakers")===11 && machineSeconds("sneakers")===2 && S.lines.sneakers.storageLevel===3'));
 assert.ok(run('workshopNodes.every(n=>valid(n.x,n.y)&&!valid(n.x,n.y-60))'));
});

test('boost expires before a fresh active-time delay, including after reload',()=>{
 const {run,context}=loadGame();
 Object.assign(context,{keys:new Set(),joy:{x:0,y:0}});
 run(`S.built.checkout=true;S.bootsRemaining=90;S.adNext=0;Ads.visibleSpot=()=>({x:100,y:500});
 S.adPad={kind:'speed'};updatePlayer(45);Ads.update(1);save();S=SaveSystem.load()`);
 assert.ok(run('!S.adPad && speed(S.player)===225'));
 run('S.playTime=90;updatePlayer(45);Ads.update(1);save();S=SaveSystem.load()');
 assert.ok(run('!S.adPad && speed(S.player)===150 && S.bootsNext>=130 && S.bootsNext<=140'));
 run('S.playTime=S.bootsNext-.1;Ads.update(.1)');
 assert.ok(run('!S.adPad'));
 run('S.playTime+=.1;Ads.update(.1)');
 assert.equal(run('S.adPad.kind'),'speed');
});

test('catalog prices reach counter and online orders settle once',()=>{
 const {run,context}=workshopGame();
 const cash=[];
 Object.assign(context,{CashFlow:{sale(c,n){cash.push(n)},direct(n){cash.push(n)}}});
 run(`for(const g of Workshops)for(const [id] of g.products){
  S.lines[id].ready=1;S.lines[id].shop=1;
  scanCustomer(normalizeCustomer({orders:[{type:id,want:1,taken:1,scanned:0}]}));
 }
 const d={orders:createOrders(BuyerProfiles.online),y:200,x:100};
 completeDelivery(d);completeDelivery(d)`);
 assert.deepEqual(cash.slice(0,6),[25,40,35,20,45,50]);
 assert.equal(cash.length,7);
 assert.ok(run('d.orders.length && d.orders.every(o=>o.want===1)'));
});

test('full outputs hold ingredients and shared footwear shelf is capped',()=>{
 const {run}=workshopGame();
 run(`S.lines.sneakers.ready=3;S.lines.sneakers.inputs={leather:1,soles:1};
 updateProduction(10);S.lines.sandals.shop=3;addGarment(S.player,'dress_shoes');visit('shoe-display')`);
 assert.ok(run('S.lines.sneakers.inputs.soles===1 && S.lines.sneakers.ready===3'));
 assert.ok(run('garmentCount(S.player,"dress_shoes")===1 && S.lines.dress_shoes.shop===0'));
 run('S.lines.sandals.shop--;visit("shoe-display");save();S=SaveSystem.load()');
 assert.ok(run('S.lines.dress_shoes.shop===1 && S.lines.sandals.shop===2 && !carryCount(S.player)'));
});

test('cash ads remain available during boost, no speed pad can stack',()=>{
 const {run}=loadGame();
 run(`S.built.checkout=true;S.bootsRemaining=80;S.adNext=0;S.adNextKind='cash';
 Ads.visibleSpot=()=>({x:100,y:500});Ads.update(.1);const pad=S.adPad;Ads.update(.1)`);
 assert.ok(run('S.adPad===pad && pad.kind==="cash" && pad.reward>0'));
 run('S.playTime=51;Ads.update(.1);Ads.update(.1)');
 assert.ok(run('!S.adPad && S.adNextKind==="speed"'));
});

function packingGame(){
 const game=workshopGame();
 game.run(`
  S.money=20000;
  payNode(packingNodes[0],10);
  if(S.money!==20000)throw Error('closed area');
  Object.assign(S.areas[distribution.id],{unlocked:true,passageOpen:true});
  payNode(packingNodes[1],20);
  payNode(packingNodes[0],1);save();S=SaveSystem.load();
  if(S.money!==19910 || S.paid['empty-boxes']!==90)throw Error('partial');
  for(const n of packingNodes){payNode(n,20);payNode(n,20)}
  function at(n){Object.assign(S.player,{x:n.x,y:n.y})}
  function reload(){save();S=SaveSystem.load()}
  function batch(type='shirt'){S.packing.input={empty_box:1,[type]:5};updatePacking(4)}
 `);
 return game;
}

test('commercial purchases, navigation, refill limit and weighted load',()=>{
 const {run}=packingGame();
 assert.equal(run('S.money'),17000);
 assert.ok(run('packingNodes.every(n=>valid(n.x,n.y)&&!valid(n.x,n.y-60)&&findPath(distribution.entry,n).length)'));
 run('updatePacking(2.99)');
 assert.equal(run('S.packing.empty'),0);
 run('updatePacking(.01);at(packingNodes[0]);packTransfer();addRoll(S.player,"shirt");addGarment(S.player,"backpack");updatePacking(60);packTransfer(true);reload()');
 assert.ok(run('S.packing.empty===5 && S.player.emptyBoxes===1 && carryCount(S.player)===3'));
 assert.equal(run('cargoItems(S.player).length'),3);
});

test('mixed batch across reloads, pickup, storage and atomic unpacking',async()=>{
 const {run,context}=packingGame(),events=[];
 context.record=e=>events.push(e.type);
 run(`for(const key of ['packageProduced','packageStored','packageUnpacked'])GameEvents.subscribe(key,record);
 updatePacking(3);at(packingNodes[0]);packTransfer();at(packingNodes[1]);packTransfer();
 for(const id of ['skirt','shirt','printed_shirt','sneakers']){addGarment(S.player,id);packTransfer()}
 updatePacking(8)`);
 assert.equal(run('S.packing.elapsed'),0);
 run('addGarment(S.player,"backpack");packTransfer();updatePacking(2);reload();updatePacking(2)');
 assert.equal(run('S.packing.output[0].value'),135);
 run('at(packingOutput);packTransfer();addGarment(S.player,"cap");reload()');
 assert.ok(run('carryCount(S.player)===3 && S.player.packages[0].id==="box-1" && S.packing.output.length===0'));
 run('at(packingNodes[2]);storePackage("box-1");reload()');
 assert.ok(run('!storePackage("box-1") && collectPackage("box-1") && storePackage("box-1") && unpackPackage("box-1") && !unpackPackage("box-1")'));
 run('reload();takeReturn("empty_box");takeReturn("shirt")');
 assert.ok(run('!takeReturn("skirt") && S.player.emptyBoxes===1 && S.packing.returns.skirt===1 && packageCount(S.packing.returns)===4'));
 assert.equal(run('S.money'),17000);
 await Promise.resolve();
 assert.deepEqual(events,['packageProduced','packageStored','packageStored','packageUnpacked']);
});

test('full output, distinct IDs, full warehouse and all packing upgrades',()=>{
 const {run}=packingGame();
 run('batch();batch("sneakers");batch();batch("handbag");reload()');
 assert.ok(run('S.packing.output.length===3 && S.packing.elapsed===0 && S.packing.input.handbag===5'));
 run(`for(const n of packingNodes)for(const k of n.levels)for(let i=0;i<3;i++)upgradePacking(n,k);
 reload();updatePacking(1.5)`);
 assert.ok(run('S.packing.output.length===4 && new Set(S.packing.output.map(b=>b.id)).size===4'));
 assert.equal(run('S.money'),8000);
 assert.equal(run('["empty","output","seconds","stored"].map(packLimit).join()'),'16,11,1.5,20');
 run('S.packing.levels.stored=0;for(let i=0;i<3;i++)batch();S.skills.male.carry=3;at(packingOutput);for(let i=0;i<6;i++)packTransfer()');
 assert.equal(run('carryCount(S.player)'),10);
 run(`at(packingNodes[2]);for(const b of [...S.player.packages])storePackage(b.id);
 at(packingOutput);packTransfer();packTransfer();at(packingNodes[2]);storePackage("box-6")`);
 assert.ok(run('!storePackage("box-7")&&S.packing.stored.length===6&&S.player.packages[0].id==="box-7"'));
});

test('v20 migration retains stock, active recipe and expansions without inventing boxes',()=>{
 const {run}=packingGame();
 run(`S.version=20;delete S.packing;delete S.player.packages;delete S.player.emptyBoxes;
 S.lines.sneakers.job="sandals";S.lines.backpack.shop=2;reload()`);
 assert.ok(run('S.version===26 && S.lines.sneakers.job==="sandals" && S.lines.backpack.shop===2 && !S.player.packages.length && S.packing.empty===0 && S.areas[distribution.id].unlocked'));
});

test('recipe filter and two-slot cartons respect all four player capacities',()=>{
 const {run}=packingGame();
 run(`at(packingNodes[1]);S.packing.selection='shirt';addGarment(S.player,'sneakers');addGarment(S.player,'shirt');packTransfer();packTransfer()`);
 assert.ok(run('S.packing.input.shirt===1 && !S.packing.input.sneakers && garmentCount(S.player,"sneakers")===1'));
 for(const [level,total] of [1,2,4,5].entries()){
  run(`S.player=actor('male',packingOutput.x,packingOutput.y);S.skills.male.carry=${level};
   for(let i=0;i<6;i++){batch();packTransfer()}`);
  assert.equal(run('S.player.packages.length'),total);
  assert.equal(run('carryCount(S.player)'),2*total);
  run('S.packing.output=[]');
 }
});

function commerceGame(){
 const game=packingGame();
 Object.assign(game.context,{Character:{direction(){return 'down'}},CashFlow:{sale(){}}});
 game.run(`
  const api=ContractSystem;
  S.areas[distribution.id].ownership='purchased';
  for(const n of NODES){S.built[n.id]=true;S.paid[n.id]=n.price}
  function advance(seconds){
   for(let i=0;i<Math.round(seconds*10);i++){S.playTime+=.1;api.update(.1)}
  }
  function propose(profile){
   const c=api.offer(profile);
   if(!c)return;
   S.commerce.buyer={...api.visitor(profile,c.id),phase:'wait',x:packingNodes[3].x,y:packingNodes[3].y};
   at(packingNodes[3]);return c;
  }
  function accept(profile='corporate_buyer'){
   const c=propose(profile);if(!api.respond(c,true))throw Error('accept');return c;
  }
  function packNext(){
   const {need,size}=api.target();
   let left=size;S.packing.input={empty_box:1};
   for(const [id,n] of Object.entries(need)){
    if(n&&left){const take=Math.min(n,left);S.packing.input[id]=take;left-=take;}
   }
   updatePacking(4);
   at(packingOutput);packTransfer();at(packingNodes[2]);
   if(!storePackage(S.player.packages[0].id))throw Error('store');
  }
 `);
 return game;
}

test('arrival, proximity, refusal, expiry, installation gate and active clock',()=>{
 const {run}=commerceGame();
 run('delete S.built.reception; advance(70)');
 assert.ok(run('!S.commerce.buyer && !api.unlocked()'));
 run('S.built.reception=true;advance(59)');
 assert.ok(run('!S.commerce.buyer'));
 run('advance(17);const first=S.commerce.records[0]');
 assert.ok(run('first.status==="available" && !api.respond(first,true)'));
 run('at(S.commerce.buyer);api.respond(first,false);advance(121);advance(16);reload();advance(46)');
 assert.ok(run('first.status==="cancelled" && S.commerce.records[0].status==="expired" && S.money===17000'));
});

test('two active contracts, compatible existing cartons, exclusive reservation and release',()=>{
 const {run}=commerceGame();
 run(`const first=accept(),second=accept('vip_buyer');const product=first.items[0].id;
 batch(product);at(packingOutput);packTransfer();at(packingNodes[2]);api.prioritize(null);storePackage("box-1");
 api.prioritize(first)`);
 assert.ok(run('!propose("corporate_buyer") && first.boxes.length===1 && !api.reserve(second,S.packing.stored[0])'));
 assert.ok(run('!unpackPackage("box-1") && !collectPackage("box-1") && api.close(first) && S.packing.stored[0].dispatch==="available"'));
 run('api.prioritize(second);packNext();S.playTime=second.deadline-59;api.update(.1)');
 assert.ok(run('second.warned||second.status==="ready"'));
 run('S.playTime+=61;api.update(.1)');
 assert.ok(run('S.money===17000 && S.packing.stored.length===2 && (second.status==="ready"||S.commerce.stats.expired===1)'));
});

test('partial final carton, pickup resume, frozen prices and exactly one payment',async()=>{
 const {run,context}=commerceGame(),events=[];
 context.emitTest=e=>events.push(e.type);
 run(`for(const type of ['contractReady','contractCompleted','commercialRevenueReceived'])GameEvents.subscribe(type,emitTest);
 const profile=CONFIG.contracts.profiles.corporate_buyer;profile.min=profile.max=17;
 let c=accept();ProductCatalog.get(c.items[0].id).salePrice=100;
 for(let i=0;i<4;i++)packNext();
 at(packingNodes[1]);advance(12)`);
 assert.ok(run('c.status==="ready" && c.deadline===null && packageCount(S.packing.stored[3].contents)===2 && c.total===204'));
 run('at(S.commerce.courier);advance(.8);reload();c=api.find("C1")');
 assert.ok(run('c.delivered===5 && S.money===17000 && !api.close(c)'));
 run('advance(4);reload();c=api.find("C1");advance(10)');
 assert.ok(run('c.status==="completed" && S.money===17204 && S.commerce.stats.delivered===17 && !S.packing.stored.length && !api.handoff(c)'));
 assert.equal(run('S.finance.recent.filter(t=>t.type==="contract").length'),1);
 await Promise.resolve();
 assert.deepEqual(events,['contractReady','contractCompleted','commercialRevenueReceived']);
});

test('VIP retail waits for checkout and adds timely bonus only to the counter',()=>{
 const {run,context}=commerceGame(),cash=[];
 context.CashFlow={sale(c,n){cash.push(n)}};
 run(`S.lines.backpack.shop=3;updateRetailVIP();S.playTime+=180;updateRetailVIP();updateRetailVIP();
 const vip=S.customers[0];S.customerTimer=999;
 for(const o of vip.orders)o.taken=o.want;refreshCustomer(vip);
 Object.assign(vip,queueTarget(0),{ticket:1,mode:'queue'});updateCustomers(12)`);
 assert.ok(run('vip.retailVIP && S.customers.length===1 && !vip.scanned'));
 run('S.cashier={variant:"male"};updateCustomers(12);updateCustomers(.1)');
 assert.ok(run('vip.paid && S.money===17000 && S.commerce.stats.vip===1'));
 assert.equal(cash.length,run('vip.want+1'));
});

test('all profiles, pricing to cents, eligibility, proposal reload and no early bonus',()=>{
 const {run}=commerceGame();
 run(`for(const [key,p] of Object.entries(CONFIG.contracts.profiles)){
  const offer=propose(key);
  if(offer.count<p.min||offer.count>p.max||offer.count>30||offer.total!==offer.subtotal*(100+p.bonus)/100)throw Error(key);
  api.respond(offer,false)
 }
 for(const node of workshopNodes)delete S.built[node.id];
 const pending=propose('sports_representative');reload()`);
 assert.ok(run('!api.profiles().includes("vip_buyer") && pending.items.every(i=>["cap","socks"].includes(i.id))'));
 assert.ok(run('api.respond(api.find(pending.id),true) && S.money===17000'));
});

test('expired orders preserve goods and cancelled short boxes unpack without duplication',()=>{
 const {run}=commerceGame();
 run(`const p=CONFIG.contracts.profiles.corporate_buyer;p.min=p.max=16;
 const c=accept();packNext();S.playTime=c.deadline;api.update(.1);reload()`);
 assert.ok(run('S.commerce.stats.expired===1 && S.packing.stored[0].contractId===null && S.money===17000'));
 run(`const d=accept();while(api.target())packNext();const tail=d.boxes.at(-1);
 api.close(d);at(packingNodes[2]);unpackPackage(tail)`);
 assert.ok(run('packageCount(S.packing.returns)===2 && !unpackPackage(tail) && S.money===17000'));
});

test('retail VIP late service, no cashier, online order and contract remain independent',()=>{
 const {run,context}=commerceGame(),cash=[];
 context.CashFlow={sale(c,n){cash.push(n)},direct(n){cash.push(n)}};
 run(`const c=accept();S.lines.sneakers.shop=3;S.commerce.vipNext=0;updateRetailVIP();
 const v=S.customers[0];for(const o of v.orders)o.taken=o.want;refreshCustomer(v);
 Object.assign(v,queueTarget(0),{ticket:1,mode:'queue'});S.player.x=1980;S.player.y=480;
 S.customerTimer=999;S.playTime=v.bonusUntil+1;updateCustomers(12);
 const d={orders:[{type:'shirt',want:2}],x:100,y:100};completeDelivery(d);completeDelivery(d);`);
 assert.equal(cash.length,run('v.want+1'));
 assert.equal(cash.at(-1),20);
 assert.ok(run('v.paid && !c.paid && !S.commerce.stats.revenue'));
});

test('save 21 retains stored and carried boxes and starts the commercial clock only in play',()=>{
 const {run}=commerceGame();
 run(`batch();batch("handbag");at(packingOutput);packTransfer();at(packingNodes[2]);storePackage("box-1");
 at(packingOutput);packTransfer();S.version=21;delete S.commerce;reload()`);
 assert.ok(run('S.version===26 && S.commerce.next===null && !S.commerce.records.length && S.packing.stored[0].id==="box-1" && S.player.packages[0].contents.handbag===5'));
 run('advance(25);const next=S.commerce.next;reload()');
 assert.ok(run('S.commerce.next===next && !S.commerce.buyer'));
});

test('unrelated and excess products cannot be reserved, VIP commercial deadline and price are independent',()=>{
 const {run}=commerceGame();
 run(`CONFIG.contracts.profiles.vip_buyer.max=7;const c=accept("vip_buyer");batch("skirt");at(packingOutput);packTransfer();at(packingNodes[2]);storePackage("box-1")`);
 assert.ok(run('!c.boxes.length && c.duration>=300 && c.duration<=480 && c.bonus===40 && S.commerce.stats.vip===0'));
 run(`const item=c.items.find(i=>i.qty<5);const box=S.packing.stored[0];box.contents={[item.id]:5}`);
 assert.ok(run('!api.reserve(c,box) && box.contractId===null'));
});

function financeGame(balance=5000){
 const game=loadGame();
 game.run(fs.readFileSync(path.join(__dirname,'..','cash.js'),'utf8'));
 Object.assign(game.context,{sound(){},floatLabel(){},GameAudio:{register(){}},
  counterBlocks:()=>[],Character:{direction(){}},I18n:{money:n=>String(n),number:n=>String(n)}});
 game.run(`
  S.money=${balance};S.built.checkout=true;
  function hire(id){
   S[id]=employeeState(id,id==='cashier'?{...cashierPosition(),variant:'male'}:actor('female',700,500));
  }
  function tickTo(t){S.playTime=t;Economy.updateCycle(S)}
  function reload(){save();S=SaveSystem.load()}
 `);
 return game;
}

test('commercial clock, wages for actual hires and a proportional first month',()=>{
 for(const n of [0,1,2,3]){
  const {run}=financeGame();
  run(`tickTo(450);['helper','helper2','cashier'].slice(0,${n}).forEach(hire);tickTo(780);reload();tickTo(870);reload()`);
  assert.equal(run('Finance.due(S)-S.playTime'),30);
  assert.equal(run('S.finance.cycle.warned.length'),2);
  run('tickTo(900);reload();tickTo(900)');
  assert.equal(run('S.money'),4750-[0,75,150,240][n]);
  assert.equal(run('S.finance.stats.rent'),250);
  assert.equal(run('S.finance.recent.filter(t=>t.type==="salary").length'),n);
 }
});

test('twelve full cycles, grace, suspension and oldest obligations first',()=>{
 const {run}=financeGame(0);
 run(`hire('helper');hire('cashier');tickTo(900);tickTo(1019);reload()`);
 assert.ok(run('S.helper.active && S.helper.pending===150 && S.cashier.pending===180 && S.areas.original.pending===250'));
 run('tickTo(1020);reload()');
 assert.ok(run('!S.helper.active && !S.cashier.active && !Finance.settle(S.finance.bills.map(b=>b.id))'));
 run('S.money=150;tickTo(1800)');
 assert.equal(run('S.money'),0);
 assert.equal(run('S.helper.pending'),20);
 assert.equal(run('S.cashier.pending'),204);
 assert.equal(run('S.areas.original.pending'),500);
 run('tickTo(2700);S.money=500;tickTo(3600)');
 assert.equal(run('S.finance.recent.map(t=>t.origin).join()'),'salary:helper:1,salary:cashier:1,salary:helper:2,salary:cashier:2,rent:original:1');
 assert.ok(run('S.helper.active&&S.cashier.active&&S.cashier.pending===0'));
 run('S.money=20000;for(let m=5;m<=12;m++){tickTo(900*m);reload()}');
 assert.equal(run('S.finance.reports.length'),12);
 assert.equal(run('S.finance.stats.months'),12);
 assert.equal(run('S.finance.stats.rent'),3000);
 assert.equal(run('S.finance.stats.salary'),330+44+8*330);
 assert.equal(run('S.finance.bills.length'),0);
 run('tickTo(11700)');
 assert.equal(run('S.finance.reports.at(-1).month'),2);
});

test('late rent restricts investment, individual and combined payments, original purchase once',()=>{
 const {run}=financeGame(0);
 run('hire("helper");tickTo(1020);S.money=16000');
 assert.ok(run('!Finance.buy()&&!Economy.post(S,"areaPurchase",-5,"advanced-production")&&!Economy.post(S,"upgrade",-1,"test")'));
 assert.ok(run('Finance.settle(["salary:helper:1"])&&S.helper.active&&!Finance.settle(["salary:helper:1"])'));
 assert.ok(run('Finance.settle(S.finance.bills.map(b=>b.id))&&Finance.buy()'));
 run('reload();tickTo(1800);reload()');
 assert.ok(run('!Finance.buy()&&S.areas.original.ownership==="purchased"&&S.areas.original.nextDue===null'));
 assert.equal(run('S.finance.stats.rent'),250);
 assert.equal(run('S.finance.stats.properties'),1);
 assert.equal(run('S.money'),450);
});

test('old save receives a fresh month with properties and staff, without retroactive charges',()=>{
 const {run}=financeGame(450);
 run(`S.version=22;S.playTime=80000;hire("helper");S.helper.paymentStatus=null;
 S.finance={sequence:1,recent:[],claims:{},cycle:{interval:null,lastAt:0}};
 for(const a of WorldAreas.expansions)S.areas[a.id].unlocked=true;
 reload();tickTo(80899)`);
 assert.equal(run('S.money'),450);
 assert.equal(run('S.finance.stats.properties'),2);
 run('tickTo(80900);reload()');
 assert.equal(run('S.money'),50);
 assert.equal(run('S.finance.stats.rent'),250);
 assert.equal(run('S.helper.history.length'),1);
});

test('monthly totals survive recent history eviction and failed delivery cannot create debt',()=>{
 const {run}=financeGame(0);
 run(`for(let i=0;i<600;i++)Economy.post(S,'contract',10,'C'+i);
 reload();tickTo(900);S.money=2;failDelivery({orders:[{type:'skirt',want:3}],x:0,y:0})`);
 assert.equal(run('S.finance.recent.length'),128);
 assert.equal(run('S.finance.reports[0].income'),6000);
 assert.equal(run('S.finance.reports[0].profit'),5750);
 assert.equal(run('S.money'),0);
 assert.equal(run('S.finance.current.expenses'),2);
});

test('suspended cashier permits manual service, VIP and regular cash only count after collection',()=>{
 const {run}=financeGame(0);
 run(`hire('cashier');S.customerTimer=999;S.counterCash=30;tickTo(1020);
 S.customers=[normalizeCustomer({id:2,mode:'queue',...queueTarget(0),ticket:1,pose:{},orders:[{type:'shirt',taken:1,want:1,scanned:0}]})];
 updateCustomers(1);CashFlow.sale({retailVIP:true,x:10,y:10},20);CashFlow.update(1)`);
 assert.ok(run('!S.customers[0].paid && S.counterCash===50 && S.money===0 && S.finance.stats.income===0'));
 run('Object.assign(S.player,{x:1980,y:480});updateCustomers(1);CashFlow.update(1);reload();for(let i=0;i<50;i++)CashFlow.update(.1)');
 assert.ok(run('S.money===60 && S.finance.current.categories.vip===20 && S.finance.current.categories.clothingSale===40'));
});

test('opening capital covers essential equipment even after a late start',()=>{
 const {run}=loadGame();
 run('S.playTime=900;Economy.updateCycle(S)');
 assert.ok(run('S.money===550 && S.areas.original.pending===250 && Economy.post(S,"equipment",-100,"skirt_rack")'));
});

test('no duplicate close, overdue, suspension, resumption or acquisition events on reload',async()=>{
 const {run,context}=financeGame(0),events=[];
 context.track=e=>events.push(e.type);
 run(`const eventTypes=['financeCycleCompleted','salaryPaid','salaryOverdue','employeeSuspended','employeeResumed','rentPaid','rentOverdue','propertyPurchased','financialReportGenerated'];
 eventTypes.forEach(name=>GameEvents.subscribe(name,track));
 hire('helper');tickTo(900);reload();tickTo(900);tickTo(1020);reload();tickTo(1020);
 S.money=15400;Finance.settle(S.finance.bills.map(b=>b.id));Finance.buy();reload();Finance.buy();`);
 await Promise.resolve();
 assert.equal(events.length,9);
 assert.equal(new Set(events).size,9);
 assert.equal(run('S.money'),0);
});

test('a paid bill has one transaction, grace counts as work and suspended time is excluded',()=>{
 const {run}=financeGame(0);
 run(`hire('helper');tickTo(900);tickTo(1300);S.money=900;
 Finance.settle(['salary:helper:1']);reload();tickTo(1800)`);
 assert.equal(run('S.helper.history.length'),2);
 assert.equal(run('S.helper.history[1].amount'),103.33);
 assert.equal(run('S.finance.stats.salary'),253.33);
 assert.equal(run('S.finance.stats.rent'),500);
});

test('old rent precedes new wages and salary payments are never partial',()=>{
 const {run}=financeGame(0);
 run("tickTo(900);hire('helper');S.money=300;tickTo(1800)");
 assert.equal(run('S.money'),50);
 assert.equal(run('S.helper.pending'),150);
 assert.equal(run('S.areas.original.history[0].month'),1);
 assert.equal(run('S.areas.original.pending'),250);
 assert.equal(run('Finance.settle(S.finance.bills.map(b=>b.id))'),false);
});

test('new goals are stable and attainable before any machine, no premature payment',()=>{
 const {run}=loadGame();
 run('save();const ids=S.goals.monthly.map(m=>m.id).join();S=SaveSystem.load()');
 assert.equal(run('S.goals.main.length'),38);
 assert.equal(run('S.goals.awards.length'),49);
 assert.equal(run('S.goals.monthly.length'),4);
 assert.ok(run("S.goals.monthly.every(r=>['rack','walk','seconds','visit','south'].includes(r.metric))"));
 assert.ok(run('ids===S.goals.monthly.map(m=>m.id).join()&&!MissionSystem.claim()&&S.money===550'));
 assert.ok(run('new Set(MissionSystem.all().map(r=>r.id)).size===MissionSystem.all().length'));
});

test('legacy 23 proves ownership, machines, paid sales and awards without granting cash',()=>{
 const {run}=loadGame();
 run(`S.version=23;S.areas.original.ownership='purchased';
 for(const n of NODES){S.built[n.id]=true;S.paid[n.id]=n.price}
 Object.assign(S.lines.skirt,{produced:10000,sold:1000});
 S.commerce.stats.completed=5;S.packing.sequence=11;
 S.finance.current.categories={clothingSale:10000,adReward:5000};
 S.counterCash=100;save();S=SaveSystem.load();MissionSystem.start();
 const main=k=>S.goals.main.find(r=>r.metric===k);
 const awards=k=>S.goals.awards.filter(a=>a.metric===k&&a.state==='done').length;`);
 assert.ok(run("['owner','rent','original','boxes','contracts'].every(k=>main(k).state==='done')"));
 assert.equal(run("awards('made')"),3);
 assert.equal(run("awards('sold')"),3);
 assert.equal(run("awards('revenue')"),1);
 assert.ok(run('S.goals.counters.revenue===10000&&S.money===550&&localStorage.getItem(SAVE_KEY+".backup.v23")'));
});

test('monthly bonus and all four completed rewards survive several renewals and claims',()=>{
 const {run}=loadGame();
 run(`MissionSystem.start();S.built.skirt_rack=true;S.paid.skirt_rack=100;
 S.player.x=300;S.playTime=65;MissionSystem.walk(550);MissionSystem.sync();
 const bonus=S.goals.bonus.id;const earned=S.goals.monthly.map(r=>r.id);
 const first=S.goals.main[0].id;`);
 assert.equal(run('S.goals.bonus.state'),'done');
 assert.ok(run('MissionSystem.claim(first)&&!MissionSystem.claim(first)'));
 run(`S.player.x=700;
 for(let i=1;i<=4;i++){
  S.playTime=900*i;Economy.updateCycle(S);S=SaveSystem.load();
  if(S.goals.month!==i+1||S.goals.monthly.length!==4)throw Error('month');
 }`);
 assert.ok(run('S.goals.expired.length>0&&S.goals.pending.some(r=>r.id===bonus)'));
 assert.ok(run('earned.every(id=>S.goals.pending.some(r=>r.id===id))'));
 assert.ok(run('MissionSystem.claim(bonus)&&MissionSystem.claim()'));
 run('const balance=S.money;S=SaveSystem.load()');
 assert.ok(run('!MissionSystem.claim(first)&&!MissionSystem.claim(bonus)&&!MissionSystem.claim()&&S.money===balance'));
 assert.ok(run('!S.goals.pending.length&&!S.goals.available'));
});

test('tiers, delivery IDs, buyer profiles and revenue ignore replay and inventory changes',()=>{
 const {run}=loadGame();
 run(`MissionSystem.start();S.lines.sandals.produced=49;S.lines.dress_shoes.produced=201;
 S.lines.handbag.produced=950;S.lines.backpack.produced=50;
 S.lines.printed_shirt.produced=50;
 S.commerce.records=[{id:'C1',profile:'corporate_buyer',paid:true,status:'completed',items:[],boxes:[]}];S.commerce.stats.completed=1;
 for(let i=0;i<2;i++){
 GameEvents.emit('contractCompleted',{id:'C1'});GameEvents.emit('productProduced',{quantity:300});
 GameEvents.emit('orderDelivered',{id:1});GameEvents.emit('packageUnpacked');
 }
 S.counterCash=700;Economy.post(S,'adReward',500,'video');Economy.post(S,'vip',45,'checkout');
 GameEvents.emit('revenueCollected',{id:2,amount:45,type:'vip'});save();S=SaveSystem.load();
 const tiers=k=>S.goals.awards.filter(a=>a.metric===k&&a.level&&a.state==='done').length;`);
 assert.ok(run("tiers('shoes')===2&&tiers('bags')===3&&tiers('prints')===1"));
 assert.ok(run('S.goals.counters.delivery===1&&S.goals.buyers.length===1&&S.goals.counters.revenue===45'));
 assert.ok(run("MissionSystem.claim()&&S.goals.counters.revenue===45"));
});

test('salary month must have a payroll and no unpaid wages, profits counted once',()=>{
 const {run}=financeGame(0);
 run(`MissionSystem.start();hire('helper');hire('cashier');S.money=150;tickTo(900);reload();
 const stats=()=>goalStats(S.goals);`);
 assert.equal(run('stats().wages'),0);
 run(`Economy.post(S,'onlineOrder',10000,'online');Finance.settle(S.finance.bills.map(b=>b.id));
 for(let i=2;i<=6;i++){Economy.post(S,'clothingSale',900,'checkout');tickTo(900*i);reload()}
 GameEvents.emit('financeCycleCompleted',{month:6,profit:900});MissionSystem.sync()`);
 assert.ok(run('stats().wages===6&&stats().profit===5'));
 assert.ok(run("['wages','profit'].every(k=>S.goals.awards.some(a=>a.metric===k&&a.state==='done'))"));
 assert.equal(run('stats().settled'),1);
});

test('failed storage rolls back the whole payout and permits retry',()=>{
 const {run}=loadGame();
 run(`MissionSystem.start();S.lines.skirt.produced=100;GameEvents.emit('productProduced');save();
 const write=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};`);
 assert.ok(run('!MissionSystem.claim()&&S.money===550&&S.goals.available===2&&!Object.keys(S.finance.claims).length'));
 assert.ok(run('localStorage.setItem=write;MissionSystem.claim()&&S.money===725'));
});

test('complete factory, tier thresholds and final trophy unlock once, with post-save events',async()=>{
 const {run,context}=loadGame(),events=[];
 context.observe=e=>events.push(e);
 run(`MissionSystem.start();
 for(const name of ['missionCompleted','achievementUnlocked','missionRewardClaimed','achievementRewardClaimed'])
  GameEvents.subscribe(name,observe);
 for(const a of Object.values(S.areas))Object.assign(a,{unlocked:true,ownership:'purchased'});
 for(const n of [...NODES,...workshopNodes,...packingNodes]){S.built[n.id]=true;S.paid[n.id]=n.price}
 for(const l of Object.values(S.lines))Object.assign(l,{produced:1000,sold:1000,speedLevel:3,quantityLevel:3,storageLevel:3});
 S.helper=employeeState('helper',actor('female',710,420));
 S.helper.history=Array.from({length:50},(_,i)=>({month:i+1}));
 Object.assign(S.commerce.stats,{completed:100,vip:200});
 Object.assign(S.goals.counters,{revenue:1000000,delivery:200,profit:50});
 GameEvents.emit('equipmentUpgraded');save();GameEvents.emit('installed');save();
 MissionSystem.claim();S=SaveSystem.load();MissionSystem.claim();`);
 await Promise.resolve();
 assert.equal(run('S.goals.unlocked'),45);
 for(const name of ['achievementUnlocked','achievementRewardClaimed']){
  const rows=events.filter(e=>e.type===name);
  assert.equal(rows.length,45);assert.equal(new Set(rows.map(r=>r.id)).size,45);
 }
 assert.ok(events.some(e=>e.type==='missionCompleted')&&events.some(e=>e.type==='missionRewardClaimed'));
});

test('monthly tasks rotate into advanced activities only with eligible stations',()=>{
 const {run}=loadGame();
 run(`for(const n of NODES){S.built[n.id]=true;S.paid[n.id]=n.price}
 MissionSystem.start();const keys=()=>S.goals.monthly.map(r=>r.metric);`);
 assert.ok(run("keys().every(k=>['rolls','sold','made','restock','cash'].includes(k))"));
 run(`for(const a of WorldAreas.expansions)Object.assign(S.areas[a.id],{unlocked:true,ownership:'purchased'});
 for(const n of [...workshopNodes,...packingNodes])S.built[n.id]=true;
 S.commerce.records.push({status:'ready',id:'C1'});S.playTime=900;Economy.updateCycle(S)`);
 assert.ok(run("keys().includes('premium')&&keys().includes('boxes')&&keys().includes('contracts')&&new Set(keys()).size===4"));
});

function teamGame(){
 const game=commerceGame();
 game.run(`S.money=40000;
 function simulateTeam(seconds){
  for(let i=0;i<seconds*10;i++){
   S.playTime+=.1;updateProduction(.1);updatePacking(.1);Team.update(.1);
   for(const id of teamIDs)if(S[id]&&!valid(S[id].x,S[id].y))throw Error('collision '+id);
  }
 }`);
 return game;
}

test('specialist unlock gates, instalments, pay once, fixed base rates and salary',()=>{
 const {run}=teamGame();
 run(`for(const id of teamIDs){
  const key={advanced_production_operator:'printer',advanced_restock_worker:'print-display',packing_worker:'packing',dispatch_worker:'dispatch'}[id];
  const area=S.areas[EmployeeRoles[id].area];area.ownership='locked';
  if(Team.pay(id,100))throw Error('locked');
  area.ownership='purchased';
  if(!Team.pay(id,100)||S[id])throw Error('partial');
 }
 reload();S.playTime=450;
 for(const id of teamIDs){
  if(!Team.pay(id,2000)||Team.pay(id,10))throw Error('hire');
  for(let i=0;i<4;i++)if(!Team.upgrade(id))throw Error('upgrade');
  if(Team.upgrade(id)||Team.capacity(S[id])!==15||Team.speed(S[id])!==1.6*EmployeeRoles[id].base)throw Error('level');
 }
 reload();`);
 assert.equal(run('S.money'),40000-5500-4*6300);
 assert.equal(run('Finance.forecast(S)'),825);
});

test('operator and restocker navigate, save cargo, honour shirt reserve and selected recipes',()=>{
 const {run}=teamGame();
 run(`Team.pay(operatorID,1000);Team.pay(restockID,1200);
 S.lines.shirt.ready=3;S.lines.sneakers.selection='sandals';S.lines.handbag.selection='backpack';
 simulateTeam(22);reload();simulateTeam(150)`);
 assert.ok(run('S.lines.shirt.ready===2&&S.lines.printed_shirt.shop===1'));
 assert.ok(run('S.lines.sandals.shop>0&&S.lines.backpack.shop>0&&!S.lines.sneakers.produced&&!S.lines.handbag.shop'));
 assert.ok(run("Team.room('sandals')>=0&&Team.room('backpack')>=0"));
});

test('contract logistics keep one physical carton through suspension and reload, no automatic handoff',()=>{
 const {run}=teamGame();
 run(`Team.pay(packerID,1500);Team.pay(dispatchID,1800);
 const c=accept();c.items=[{id:'skirt',qty:3,prepared:0}];c.count=3;
 S.lines.skirt.ready=3;S.lines.skirt.shop=3;const balance=S.money;
 for(let i=0;i<140&&!S[dispatchID].packages.length;i++)simulateTeam(1);
 if(S[dispatchID].packages.length!==1)throw Error(JSON.stringify(S[packerID].task));
 const boxID=S[dispatchID].packages[0].id;
 S[dispatchID].active=false;simulateTeam(1);reload();simulateTeam(5);
 if(ContractSystem.need(S.commerce.records[0]).skirt!==0||S[dispatchID].packages[0].id!==boxID)throw Error('lost');
 S[dispatchID].active=true;simulateTeam(20);`);
 assert.ok(run("S.packing.stored[0].id===boxID&&S.commerce.records[0].status==='ready'&&S.money===balance&&S.lines.skirt.ready===0"));
});

test('player can beat an automation lease, full display and idle packer preserve inventory',()=>{
 const {run}=teamGame();
 run(`Team.pay(restockID,1200);Team.pay(packerID,1500);S.lines.sneakers.ready=2;
 const worker=S[restockID];worker.task=Team.plan(worker);
 S.lines.sneakers.ready=0;simulateTeam(15);
 S.lines.sneakers.ready=3;S.lines.sandals.shop=8;simulateTeam(15)`);
 assert.ok(run('S.lines.sneakers.ready===3&&!worker.load&&!S.packing.input.empty_box&&!S[packerID].task'));
});

test('all equipment gates are enforced even on a purchased floor',()=>{
 const {run}=teamGame();
 run(`for(const n of [...workshopNodes,...packingNodes])delete S.built[n.id];
 for(const id of teamIDs)if(Team.pay(id,500))throw Error(id);
 S.built['shoe-machine']=true;S.built.packing=true;
 if(teamIDs.some(id=>Team.eligible(id)))throw Error('incomplete pair');
 for(const id of ['shoe-material','shoe-display','empty-boxes','dispatch'])S.built[id]=true;
 if(!teamIDs.every(id=>Team.eligible(id)))throw Error('missing unlock')`);
});

test('manual pause continues payroll, grace freezes cargo and payment resumes without hiring twice',()=>{
 const {run}=teamGame();
 run(`Team.pay(restockID,1200);S.lines.handbag.ready=3;
 for(let i=0;i<30&&!S[restockID].load;i++)simulateTeam(1);
 if(!S[restockID].load)throw Error('empty');
 S[restockID].paused=true;S.money=0;S.playTime=900;Finance.update(S);
 S.playTime=1020;Finance.update(S);reload();`);
 assert.ok(run('S[restockID].pending===250&&!S[restockID].active&&S[restockID].load.qty===3'));
 run(`S.money=500;Finance.settle(S.finance.bills.map(b=>b.id));S[restockID].paused=false;simulateTeam(20);reload()`);
 assert.ok(run('S.money===0&&S[restockID].active&&S.lines.handbag.shop===3&&!S[restockID].load'));
});

test('manual packing instruction runs once, priority swap preserves prepared goods',()=>{
 const {run}=teamGame();
 run(`Team.pay(packerID,1500);Team.pay(dispatchID,1800);
 S.packing.selection='skirt';S.packing.autoBatch=true;
 S.lines.skirt.shop=4;S.lines.skirt.ready=10;S.lines.skirt.quantityLevel=3;
 simulateTeam(220);`);
 assert.ok(run('S.packing.stored.length===1&&S.lines.skirt.ready===5&&!S.packing.autoBatch'));
 run(`const first=accept(),second=accept('boutique_owner');
 api.prioritize(first);S.packing.inputOrder=first.id;S.packing.input={empty_box:1,shirt:2};
 api.prioritize(second);S.priorityMode='commercial';reload()`);
 assert.ok(run("S.packing.returns.shirt===2&&!S.packing.input.shirt&&S.commerce.priority===second.id&&S.priorityMode==='commercial'"));
});

test('save 24 keeps original claims, six new missions and four new trophies survive repeated migration',()=>{
 const {run}=teamGame();
 run(`MissionSystem.dirty=true;MissionSystem.sync();const gift=S.goals.main[0].id;MissionSystem.claim(gift);
 S.goals.main=S.goals.main.slice(0,32);S.goals.awards=S.goals.awards.slice(0,45);
 S.version=24;delete S.priorityMode;reload();reload();`);
 assert.ok(run('S.version===26&&S.goals.main.length===38&&S.goals.awards.length===49&&!MissionSystem.claim(gift)'));
 run(`for(const id of teamIDs)Team.pay(id,2000);Team.upgrade(packerID);reload()`);
 assert.ok(run('S.goals.main.slice(32,37).every(r=>r.state==="done")'));
});

test('no increased customer limit without active cashier, full store earns fourth slot',()=>{
 const {run}=teamGame();
 assert.equal(run('commonLimit()'),3);
 assert.equal(run('S.cashier=employeeState("cashier",{variant:"male"});commonLimit()'),4);
 assert.equal(run('S.cashier.active=false;commonLimit()'),3);
});

test('portable backup rejects impossible inventory, damaged data, unsafe keys and future versions',()=>{
 const {run}=teamGame();
 run(`save();const portable=SaveBackup.encode(S);const clone=SaveBackup.parse(portable)`);
 assert.ok(run('clone.money===S.money&&clone.version===26'));
 for(const change of ['v.version=100','v.lines.skirt.shop=-1','v.finance.cycle.interval=0',
  'v.finance.cycle.interval=.001','v.money=null','v.lines.sneakers.job="shirt"',
  'v.packing.output=[{id:"x",contents:{cap:1}},{id:"x",contents:{cap:1}}]',
  'v.cashCollection={remaining:2,packet:0,interval:0}','v.player.constructor="bad"']){
  assert.throws(()=>run(`{const v=JSON.parse(JSON.stringify(S));${change};SaveBackup.parse(SaveBackup.encode(v))}`));
 }
 assert.throws(()=>run("SaveBackup.parse(portable.replace('male','female'))"));
});

test('restore preserves the previous raw save and cannot replay a reward or duplicate counter packets',()=>{
 const {run}=financeGame();
 run(`MissionSystem.start();S.lines.skirt.produced=100;GameEvents.emit("productProduced");save();
 const previous=localStorage.getItem(SAVE_KEY);MissionSystem.claim();
 const paid=S.money;S.cashOutgoing=[{id:1,amount:30,type:'clothingSale',life:.15,duration:.5}];
 const file=SaveBackup.encode(S);localStorage.setItem(SAVE_KEY,previous);
 SaveBackup.replace(SaveBackup.parse(file));S=SaveSystem.load();CashFlow.update(.4);reload();CashFlow.update(.6)`);
 assert.ok(run("localStorage.getItem(SAVE_KEY+'.beforeImport.1')===previous&&S.money===paid+30&&!MissionSystem.claim()"));
});

test('all eleven recipes reach their correct display, customer, physical counter and ledger',()=>{
 const {run,context}=teamGame();
 run(fs.readFileSync(path.join(__dirname,'..','cash.js'),'utf8'));
 Object.assign(context,{counterBlocks:()=>[],floatLabel(){}});
 run(`let revenue=0;const initialMoney=S.money;
 for(const p of ProductCatalog.values()){
  const g=p.group,key=g?.id||p.id;
  const l=S.lines[p.id],base=S.lines[key];
  function visitSite(site){at(site.interaction);S.player.cooldown=0;interactActor(S.player,.4)}
  if(p.id==='printed_shirt'){
   const before=S.lines.shirt.ready;
   S.lines.shirt.rawUnits=1;updateProduction(2);
   visitSite(EquipmentCatalog.get('shirt_machine'));
   if(S.lines.shirt.ready!==before||garmentCount(S.player,'shirt')!==1)throw Error('shirt needed');
  }else{
   const rack=equipmentFor(p,'rack');base.stock=1;visitSite(rack);
   if(!rollCount(S.player,key))throw Error('rack '+p.id);
  }
  if(g)base.selection=p.id;
  visitSite(equipmentFor(p,'machine'));
  const duration=machineSeconds(key);
  updateProduction(duration);
  if(l.ready!==1)throw Error('machine '+p.id);
  if(g){at(equipmentFor(p,'machine').pickup);interactWorkshop(S.player);}
  else visitSite(equipmentFor(p,'machine'));
  visitSite(equipmentFor(p,'display'));
  if(l.shop!==1)throw Error('display '+p.id);
  const c=normalizeCustomer({id:S.nextId++,model:1,orders:[{type:p.id,want:1,taken:0,scanned:0}],mode:'shop',path:[],pose:{},...equipmentFor(p,'display').interaction});
  S.customers=[c];S.customerTimer=999;S.commerce.vipNext=999;
  for(let i=0;i<20&&c.mode==='shop';i++)updateCustomers(.1);
  if(l.shop!==0||c.taken!==1)throw Error('shop '+p.id);
  Object.assign(c,queueTarget(0));updateCustomers(.8);
  if(c.scanned)throw Error('unattended');
  at({x:1980,y:490});updateCustomers(.8);at({x:800,y:420});CashFlow.update(.6);
  if(S.money!==initialMoney+revenue||S.counterCash!==p.salePrice)throw Error('cash '+p.id);
  at({x:1980,y:490});for(let i=0;i<30;i++)CashFlow.update(.1);
  revenue+=p.salePrice;
  if(S.money!==initialMoney+revenue)throw Error('ledger '+p.id);
  S.customers=[];base.rawUnits=0;base.sewTick=0;
 }`);
 assert.equal(run('revenue'),265);
});

test('wardrobe charges once across characters and protects owned items and failed saves',()=>{
 const {run,context}=loadGame();
 context.I18n.addTranslations=()=>{};
 run("const ACCESSORY_INDEX=new Map(['palha_faixa','bone_vermelho','coroa_real','tiara_real','pirata','cowboy'].map(id=>[id,{slot:'head'}])); normalizeStyleState=x=>JSON.parse(JSON.stringify(x)); S.skinState={owned:['cowboy'],equipped:{male:{},female:{}}};");
 run(fs.readFileSync(path.join(__dirname,'..','styles-shop.js'),'utf8'));
 assert.ok(run("['palha_faixa','bone_vermelho','coroa_real','tiara_real','pirata'].every(id=>StyleShop.price(id)===1500)&&StyleShop.price('cowboy')===1000"));
 assert.ok(run("StyleShop.equip(S,'female','cowboy') && S.money===550 && !StyleShop.equip(S,'male','pirata')"));
 assert.ok(run("S.money=1500; SaveSystem.writable=false; !StyleShop.equip(S,'male','pirata') && S.money===1500 && !S.skinState.owned.includes('pirata')"));
 assert.ok(run("SaveSystem.writable=true;StyleShop.equip(S,'male','pirata') && S.money===0 && StyleShop.equip(S,'female','pirata') && S.finance.recent.length===1"));
 assert.ok(run("S=SaveSystem.load(); S.money===0 && S.skinState.equipped.female.head==='pirata' && StyleShop.equip(S,'male','pirata')"));
});
