'use strict';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

const RECTANGULAR_EQUIPMENT=[...EquipmentCatalog.values()].filter(equipment=>!equipment.collision.polygon);
function checkoutPolygon() { return EquipmentCatalog.get('checkout').collision.polygon; }
function checkoutBlocked(x,y){
 if(!isInstalled(EquipmentCatalog.get('checkout')))return false;const poly=checkoutPolygon();let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)inside=!inside;
  const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy)));
  if(Math.hypot(x-a.x-t*dx,y-a.y-t*dy)<14)return true;
 }return inside;
}
function valid(x,y){return WorldAreas.containsWalkable(x,y,S)&&!checkoutBlocked(x,y)&&!RECTANGULAR_EQUIPMENT.some(e=>{
 const b=e.collision;
 return x>b.x-14+.001&&x<b.x+b.w+14-.001&&y>b.y-10+.001&&y<b.y+b.h+10-.001&&isInstalled(e);
});}

function move(a,dx,dy){
 if(!valid(a.x,a.y))recoverPosition(a);
 const start={x:a.x,y:a.y},steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/6));
 for(let i=0;i<steps;i++){if(valid(a.x+dx/steps,a.y))a.x+=dx/steps;if(valid(a.x,a.y+dy/steps))a.y+=dy/steps;}
 setPose(a,a.x-start.x,a.y-start.y);
}
function setPose(a,dx,dy){a.pose??={direction:'down',moving:false,distance:0};const d=Math.hypot(dx,dy);a.pose.moving=d>.01;if(d>.01){a.pose.distance+=d;a.pose.direction=Character.direction(a.pose.direction,dx,dy);}}
function pathClear(a,b){
 const length=distance(a,b),steps=Math.max(1,Math.ceil(length/5));
 for(let i=1;i<=steps;i++)if(!valid(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps))return false;return true;
}
// Eight-way A*, with diagonal corner checks and clear straight segments.
// Cache stationary routes only. Each actor consumes its own waypoint array.
const workerPaths=new Map();
function findPath(a,target){
 if(!teamIDs.includes(a.id)&&a!==S.helper&&a!==S.helper2&&!a.orders)return buildRoute(a,target);
 const key=[a.x,a.y,target.x,target.y,WorldAreas.navigationKey(S),Object.keys(S.built).sort().join(',')].join(':');
 if(workerPaths.has(key))return workerPaths.get(key).slice();
 const path=buildRoute(a,target);
 if(workerPaths.size>=384)workerPaths.clear();
 if(path.length)workerPaths.set(key,path.slice());
 return path;
}
function buildRoute(a,target){
 if(!valid(target.x,target.y))return [];
 const forward=a.x<target.x;
 const doors=WorldAreas.expansions.filter(room=>Math.min(a.x,target.x)<room.passage.left && Math.max(a.x,target.x)>room.passage.right);
 if(!doors.length)return localPath(a,target);
 const route=[];let from=a;
 if(!forward)doors.reverse();
 for(const room of doors){
  const near=forward?room.exit:room.entry,far=forward?room.entry:room.exit;
  const segment=localPath(from,near);
  if(!segment.length||!pathClear(near,far))return [];
  route.push(...segment,far);from=far;
 }
 const last=localPath(from,target);
 return last.length?route.concat(last):[];
}
function localPath(a,target){
 if(pathClear(a,target))return [{x:target.x,y:target.y}];
 const cell=28,key=(x,y)=>x+':'+y;
 const snap=p=>{
  const base={x:Math.round(p.x/cell),y:Math.round(p.y/cell)},points=[];
  for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){const n={x:base.x+dx,y:base.y+dy},q={x:n.x*cell,y:n.y*cell};if(valid(q.x,q.y)&&pathClear(q,p))points.push(n);}
  return points.sort((u,v)=>Math.hypot(u.x*cell-p.x,u.y*cell-p.y)-Math.hypot(v.x*cell-p.x,v.y*cell-p.y))[0]||base;
 },start=snap(a),end=snap(target);
 const h=p=>{const dx=Math.abs(p.x-end.x),dy=Math.abs(p.y-end.y);return Math.max(dx,dy)+(Math.SQRT2-1)*Math.min(dx,dy);};
 const open=[start],g=new Map([[key(start.x,start.y),0]]),parent=new Map(),closed=new Set();let final=null;
 for(let count=0;open.length&&count<4000;count++){
  open.sort((u,v)=>(g.get(key(u.x,u.y))+h(u))-(g.get(key(v.x,v.y))+h(v)));
  const c=open.shift(),k=key(c.x,c.y);if(closed.has(k))continue;closed.add(k);
  if(c.x===end.x&&c.y===end.y){final=c;break;}
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const n={x:c.x+dx,y:c.y+dy},nk=key(n.x,n.y);
   if(!valid(n.x*cell,n.y*cell))continue;
   if(dx&&dy&&(!valid((c.x+dx)*cell,c.y*cell)||!valid(c.x*cell,(c.y+dy)*cell)))continue;
   if(!pathClear({x:c.x*cell,y:c.y*cell},{x:n.x*cell,y:n.y*cell}))continue;
   const cost=g.get(k)+Math.hypot(dx,dy);if(cost<(g.get(nk)??Infinity)){g.set(nk,cost);parent.set(nk,c);open.push(n);}
  }
 }
 if(!final)return [];const path=[];let c=final;while(c&&(c.x!==start.x||c.y!==start.y)){path.push({x:c.x*cell,y:c.y*cell});c=parent.get(key(c.x,c.y));}path.reverse();if(pathClear(path.at(-1)||a,target))path.push(target);
 const smooth=[];let from=a,i=0;while(i<path.length){let j=path.length-1;while(j>i&&!pathClear(from,path[j]))j--;smooth.push(path[j]);from=path[j];i=j+1;}return smooth;
}

function navigate(a,target,dt,velocity){
 if(!valid(a.x,a.y))move(a,0,0);
 if(distance(a,target)<5){setPose(a,0,0);return true;}
 const stamp=Math.round(target.x)+':'+Math.round(target.y)+':'+Object.keys(S.built).length+':'+WorldAreas.navigationKey(S);
 if(a.pathStamp!==stamp||!a.path?.length){a.path=findPath(a,target);a.pathStamp=stamp;}
 const before={x:a.x,y:a.y};let budget=velocity*dt;
 while(a.path?.length&&budget>0){const t=a.path[0],d=distance(a,t);if(d<.05){a.path.shift();continue;}const n=Math.min(d,budget);move(a,(t.x-a.x)/d*n,(t.y-a.y)/d*n);budget-=n;if(distance(a,t)<1)a.path.shift();else break;}
 if(distance(a,before)<.1&&distance(a,target)>8){a.path=[];a.pathStamp=null;}
 setPose(a,a.x-before.x,a.y-before.y);return distance(a,target)<5;
}

// Project onto each open rectangle first, then search around obstructed projections.
function recoverPosition(actor) {
 const origin={x:Number.isFinite(actor.x)?actor.x:735,y:Number.isFinite(actor.y)?actor.y:430};
 let best=null, limit=Infinity;
 function consider(x,y){
  const d=Math.hypot(x-origin.x,y-origin.y);
  if(d<limit && valid(x,y)){best={x,y};limit=d;}
 }
 for(const area of WorldAreas.definitions){
  if(!S.areas[area.id].unlocked)continue;
  for(const b of [area.walkable,area.passage].filter(Boolean)){
   const x=Math.max(b.left,Math.min(b.right,origin.x)),y=Math.max(b.top,Math.min(b.bottom,origin.y));
   consider(x,y);
   if(valid(x,y))continue;
   for(let r=1;r<=240 && r<limit;r++){
    for(let i=-r;i<=r;i++){
     consider(x+i,y-r);consider(x+i,y+r);consider(x-r,y+i);consider(x+r,y+i);
    }
   }
  }
 }
 Object.assign(actor,best||{x:735,y:430});
}
