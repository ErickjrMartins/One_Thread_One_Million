// Run in a disposable browser profile. Use the same movement, prices, interactions and timers as play.
function openingRun(seed){
 Intro.finish();document.querySelector('[data-sex]').click();audioOn=false;paused=false;
 const random=Math.random;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
 function walk(point,done){
  const end=S.playTime+75;
  while(!done()){
   if(S.playTime>end||paused)throw Error([S.playTime,S.money,S.player.x,S.player.y,point.x,point.y,JSON.stringify(S.built),S.lines.skirt.shop]);
   if(Camera.active){Camera.update(2.4);continue;}
   navigate(S.player,point,.05,150);update(.05);
  }
 }
 try{
  walk(NODES[0],()=>S.player.rolls.qty===3);
  walk(NODES[1],()=>S.player.clothes.qty===3);
  walk(NODES[2],()=>S.lines.skirt.shop>0);
  walk(NODES[3],()=>S.built.checkout);
  walk({x:1980,y:490},()=>S.finance.stats.income>0);
  return [S.playTime,S.money,S.lines.skirt.sold];
 }finally{paused=true;Math.random=random;}
}
