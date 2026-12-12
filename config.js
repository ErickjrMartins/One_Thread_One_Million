'use strict';
const CONFIG={width:2048,height:1153,initialMoney:550,rackPrices:[100,150,200,250,300],machinePrices:[180,220,260,300,340],displayPrices:[150,180,210,240,270],checkoutPrice:120,itemPrice:10,capacity:[3,5,8,11],speed:[150,205,270,335],helperSpeed:[110,165,225,285],speedPrice:[200,400,600],carryPrice:[200,400,600],machineCapacity:[3,5,8,11],machineSpeedPrices:[200,400,600],machineQuantityPrices:[200,400,600],machineSeconds:[2,1.5,1,.7],maxCustomers:3,customerSpeed:125,customerHeight:104,customerFrameDistance:30,customerWait:25,scanSeconds:.65,spawnSeconds:2.5,customerReturnSeconds:5,rollCapacity:4,machineUnits:9,payRate:90,nextLineSeconds:45,nextLineSales:5,equipmentDelay:8,helperPrice:150,helper2Price:250,adFirst:45,adInterval:50,adIntervalMin:40,adHold:1.6,adReward:40,adRareReward:100,adLifetime:10,cashierPrice:250,deliveryFirst:90,deliveryInterval:90,deliverySpeed:100,deliveryHandoff:.35,deliveryWait:40,extraOfferFirst:90,extraOfferLifetime:30,extraOfferInterval:300,adMinDistance:130,bootSeconds:90,bootMultiplier:1.5};
const PRODUCTS=[
 {id:'skirt',name:'SAIAS',color:'#f83e4d',rack:{x:575,y:190,w:130,h:160},machine:{x:870,y:195,w:160,h:160},display:{x:1520,y:520,w:160,h:160}},
 {id:'jeans',name:'CALÇAS',color:'#2597fa',rack:{x:110,y:310,w:130,h:160},machine:{x:360,y:310,w:160,h:160},display:{x:1195,y:830,w:160,h:160}},
 {id:'shirt',name:'BLUSAS',color:'#f6f0e5',rack:{x:85,y:600,w:130,h:160},machine:{x:340,y:600,w:160,h:160},display:{x:1225,y:520,w:160,h:160}},
 {id:'cap',name:'BONÉS',color:'#8ad329',rack:{x:540,y:465,w:130,h:160},machine:{x:780,y:475,w:160,h:160},display:{x:1550,y:830,w:160,h:160}},
 {id:'socks',name:'MEIAS',color:'#ffce20',rack:{x:450,y:875,w:130,h:160},machine:{x:655,y:875,w:160,h:160},display:{x:1250,y:300,w:160,h:160}}
];
PRODUCTS.forEach(p=>I18n.name(p));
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
