const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function loadGame(storage = new Map()) {
  const context = vm.createContext({
    I18n: {name() {}},
    queueMicrotask,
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
    'config', 'world', 'catalog', 'events', 'economy', 'equipment', 'production', 'inventory',
    'movement', 'employees', 'customers', 'player', 'extras', 'save'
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
  assert.equal(run('ProductCatalog.size'), 5);
  assert.equal(run('EquipmentCatalog.size'), 21);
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
  assert.equal(run('S.version'), 18);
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
