'use strict';
const CONFIG={width:2048,height:1153,initialMoney:550,checkoutPrice:120,cashUnit:10,capacity:[3,5,8,11],speed:[150,205,270,335],helperSpeed:[110,165,225,285],speedPrice:[200,400,600],carryPrice:[200,400,600],machineCapacity:[3,5,8,11],machineSpeedPrices:[200,400,600],machineQuantityPrices:[200,400,600],machineSeconds:[2,1.5,1,.7],maxCustomers:3,customerSpeed:125,customerHeight:104,customerFrameDistance:30,customerWait:25,scanSeconds:.65,spawnSeconds:2.5,customerReturnSeconds:5,rollCapacity:4,machineUnits:9,payRate:90,nextLineSeconds:45,nextLineSales:5,equipmentDelay:8,helperPrice:150,helper2Price:250,adFirst:45,adInterval:50,adIntervalMin:40,adHold:1.6,adReward:40,adRareReward:100,adLifetime:10,cashierPrice:250,deliveryFirst:90,deliveryInterval:90,deliverySpeed:100,deliveryHandoff:.35,deliveryWait:40,extraOfferFirst:90,extraOfferLifetime:30,extraOfferInterval:300,adMinDistance:130,bootSeconds:90,bootMultiplier:1.5};
const CHECKOUT={x:1800,y:360,w:124,h:203};
const HELPER_PAD={x:1045,y:770};


const CASHIER_PAD={x:1870,y:650};

const DELIVERY_ENTRY={x:1630,y:285};
const DELIVERY_WAIT={x:1760,y:390};

const AUDIO_CONFIG={musicVolume:.28,registerVolume:.65,countVolume:.75,puffVolume:.9,crossfadeSeconds:4,music:['assets/audio/02_Atelie_ao_Sol.mp3','assets/audio/03_Janelas_Abertas.mp3','assets/audio/04_Fim_de_Tarde.mp3'],register:'assets/audio/register.mp3',count:'assets/audio/counting.mp3',puff:'assets/audio/puff-certo.mp3'};

// Accessory catalog and head anchors are defined in assets/v014/accessory-data.js.

const HELPER2_PAD={x:1000,y:1020};
// Pairs stay on the tiled floor, with clear interaction points and aisles.
const EXTRA_DISPLAYS={skirt:{x:1725,y:575,w:145,h:150},jeans:{x:1375,y:830,w:145,h:150},shirt:{x:1395,y:520,w:110,h:145},cap:{x:1725,y:790,w:145,h:140},socks:{x:1460,y:300,w:135,h:150}};

const DOOR_ENTRY={x:1630,y:285},DOOR_FOYER={x:1630,y:390};
CONFIG.displayCapacity=[8,11,14,17];CONFIG.displayUpgradePrices=[200,400,600];
CONFIG.expansions = {production: 5000, commercial: 8000, rate: 500};
CONFIG.workshop = {
 stock:4, refill:1, storage:[3,5,8,11], storagePrices:[200,400,600],
 // Installation order, slot, role, product family, price and label.
 order:[
  ['printer','machine','printed_shirt',650,'Prensa'],
  ['print-display','display','printed_shirt',300,'Estampadas'],
  ['shoe-material','rack','sneakers',350,'Couro e solas'],
  ['shoe-machine','machine','sneakers',900,'Calçados'],
  ['shoe-display','display','sneakers',400,'Expositor de calçados'],
  ['bag-material','rack','handbag',400,'Tecido resistente'],
  ['bag-machine','machine','handbag',1000,'Bolsas e mochilas'],
  ['bag-display','display','handbag',350,'Bolsas'],
  ['backpack-display','display','backpack',350,'Mochilas']
 ]
};

CONFIG.packaging={
 order:[
  ['empty-boxes','empty_box_rack','Caixas vazias',400,['empty']],
  ['packing','packing_machine','Embaladora',1200,['output','seconds']],
  ['dispatch','dispatch_rack','Expedição',600,['stored']],
  ['reception','commercial_counter','Balcão comercial',800,[]]
 ],
 empty:[5,8,12,16],output:[3,5,8,11],seconds:[4,3,2,1.5],stored:[6,10,15,20],
 prices:[350,700,1200],refill:3,units:5
};

CONFIG.contracts={
 first:60, interval:120, offer:45, max:2, small:300, medium:480, large:720,
 vipInterval:180, vipWindow:120, vipBonus:25, handoff:.65, walk:135,
 profiles:{
  corporate_buyer:{name:'Grupo Horizonte',role:'Representante empresarial',min:15,max:30,bonus:20,
   types:['shirt','jeans','skirt','cap','socks']},
  boutique_owner:{name:'Moda Aurora',role:'Lojista de moda',min:20,max:40,bonus:25,
   types:['handbag','backpack','printed_shirt','skirt','jeans','shirt']},
  sports_representative:{name:'Equipe Veloz',role:'Representante esportivo',min:20,max:40,bonus:30,
   types:['cap','socks','printed_shirt','sneakers','sandals','dress_shoes']},
  vip_buyer:{name:'Maison Estrela',role:'Compradora VIP',min:5,max:15,bonus:40,
   types:['handbag','backpack','printed_shirt','sneakers','dress_shoes','sandals']}
 }
};

CONFIG.finance={
 interval:900,grace:120,warnings:[120,30],reports:12,rent:250,purchase:15000,
 wages:{helper:150,helper2:150,cashier:180}
};

CONFIG.team={
 capacities:[3,5,8,11,15],rates:[1,1.15,1.30,1.45,1.60],prices:[500,1000,1800,3000],
 shirtReserve:2,retailReserve:{retail:3,balanced:2,commercial:1},lease:100,
 roles:{
  advanced_production_operator:['Operadora de produção','Lia',1000,250,155,1,420],
  advanced_restock_worker:['Repositor de produtos','Caio',1200,250,160,1,1170],
  packing_worker:['Embaladora','Bia',1500,300,170,2,410],
  dispatch_worker:['Expedidor','Davi',1800,350,165,2,1150]
 }
};
CONFIG.demand={original:4,advanced:4,complete:4,vip:1};
