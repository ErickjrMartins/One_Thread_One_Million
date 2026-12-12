'use strict';

// The camera and simulation share the same ground plane. Only the artwork rises above it.
const FactoryScene = (() => {
 const wallBase = 280;
 const shopStart = 1080;
 const floorColors = {
  factory: ['#e2efea', '#def0e8', '#e8f3ed', '#d9eae4'],
  shop: ['#f9dfb9', '#fae4c2', '#f5d8b1', '#fce8ca']
 };
 let backdrop, shadowSprite;

 function box(g, x, y, w, h, radius, color, stroke) {
  g.beginPath();
  g.roundRect(x, y, w, h, radius);
  g.fillStyle = color;
  g.fill();
  if (stroke) {
   g.strokeStyle = stroke;
   g.lineWidth = 2;
   g.stroke();
  }
 }

 function polygon(g, color, points) {
  g.beginPath();
  points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.closePath();
  g.fillStyle = color;
  g.fill();
 }

 function gradient(g, y, height, top, bottom) {
  const fill = g.createLinearGradient(0, y, 0, y + height);
  fill.addColorStop(0, top);
  fill.addColorStop(1, bottom);
  return fill;
 }

 function floor(g, start, end, colors, pitch, seam) {
  g.save();
  g.beginPath();
  g.rect(start, wallBase, end - start, H - wallBase);
  g.clip();
  g.fillStyle = seam;
  g.fillRect(start, wallBase, end - start, H - wallBase);
  for (let row = 0, y = wallBase; y < H; row++) {
   // Rows widen toward the foreground while keeping gameplay XY untouched.
   const depth = 47 + row * 3;
   const skew = depth * .19;
   for (let col = 0, x = start - (row % 2) * pitch / 2 - pitch; x < end + skew; col++, x += pitch) {
    const color = colors[(row * 3 + col * 7) % colors.length];
    polygon(g, color, [[x+1,y+1],[x+pitch-1,y+1],[x+pitch-1-skew,y+depth-1],[x+1-skew,y+depth-1]]);
    g.fillStyle = '#ffffff52';
    g.fillRect(x + 4, y + 2, pitch - 8, 1);
   }
   y += depth;
  }
  g.restore();
 }

 function windowFrame(g, x, width, curtain) {
  box(g, x - 9, 103, width + 18, 132, 15, '#45374d28');
  box(g, x, 96, width, 130, [26, 26, 9, 9], '#fff4d9', '#927d9c');
  const sky = gradient(g, 108, 103, '#87cde4', '#e1f3dd');
  box(g, x + 11, 108, width - 22, 103, [17, 17, 4, 4], sky);
  g.save();
  g.beginPath();
  g.roundRect(x + 11, 108, width - 22, 103, [17, 17, 4, 4]);
  g.clip();
  box(g, x + 29, 145, 58, 13, 7, '#ffffff9e');
  box(g, x + width - 90, 128, 54, 11, 6, '#ffffffad');
  polygon(g, '#ffffff44', [[x+15,181],[x+70,108],[x+101,108],[x+29,211],[x+15,211]]);
  polygon(g, curtain, [[x+11,108],[x+49,108],[x+31,170],[x+11,187]]);
  polygon(g, curtain, [[x+width-11,108],[x+width-48,108],[x+width-29,170],[x+width-11,187]]);
  g.restore();
  box(g, x + width / 2 - 3, 109, 6, 104, 3, '#fff4d9');
  box(g, x + 11, 164, width - 22, 5, 2, '#fff4d9');
  box(g, x - 6, 217, width + 12, 11, 4, '#f7cc9e', '#a98391');
 }

 function doorway(g) {
  const x = DOOR_ENTRY.x;
  box(g, x - 93, 107, 186, 180, [28, 28, 5, 5], '#62496346');
  box(g, x - 86, 100, 172, 183, [29, 29, 4, 4], '#fff0dc', '#98718a');
  box(g, x - 72, 114, 144, 166, [20, 20, 0, 0], gradient(g, 114, 166, '#5f819b', '#c6e6e0'));
  polygon(g, '#e5f2e680', [[x-22,280],[x+31,114],[x+58,116],[x+14,280]]);
  polygon(g, '#a87da2', [[x-72,124],[x-61,133],[x-61,280],[x-72,280]]);
  polygon(g, '#a87da2', [[x+72,124],[x+61,133],[x+61,280],[x+72,280]]);
  box(g, x - 81, 269, 162, 15, 4, '#eac6ac', '#af8793');
  box(g, x - 70, 292, 140, 49, 13, '#dc8e9f', '#ad6987');
  box(g, x - 62, 298, 124, 36, 10, '#edacb5');
  for (let rib = -49; rib <= 49; rib += 14) box(g, x + rib, 304, 4, 24, 2, '#f8c6c8');
 }

 function floorMat(g, x, y, width, height, rim, fill, stitch) {
  box(g, x - 2, y + 3, width + 4, height, 17, '#70526830');
  box(g, x, y, width, height, 17, rim);
  box(g, x + 6, y + 5, width - 12, height - 10, 12, fill);
  g.save();
  g.strokeStyle = stitch;
  g.lineWidth = 1.5;
  g.setLineDash([4, 4]);
  g.beginPath();
  g.roundRect(x + 13, y + 11, width - 26, height - 22, 8);
  g.stroke();
  g.restore();
 }

 function room(g) {
  floor(g, 0, shopStart, floorColors.factory, 104, '#c2ded3');
  floor(g, shopStart, W, floorColors.shop, 138, '#e7bf99');
  g.fillStyle = gradient(g, wallBase, 116, '#5b48662b', '#5b486600');
  g.fillRect(0, wallBase, W, 116);
  box(g, shopStart - 8, wallBase, 16, H - wallBase, 3, '#cfa47b');
  box(g, shopStart - 4, wallBase, 4, H - wallBase, 2, '#fff1cc');

  // Recessed rugs are decorative; the aisle and checkout geometry stay unchanged.
  floorMat(g, 1425, 418, 338, 40, '#bc8cbd', '#d3abd0', '#f5dded');
  floorMat(g, 880, 966, 158, 43, '#91b5ad', '#acd1bd', '#e5f5e9');
  box(g, 0, wallBase, 18, H - wallBase, 0, '#93b5af');
  box(g, W - 16, wallBase, 16, H - wallBase, 0, '#d0a285');
  box(g, 3, wallBase, 5, H - wallBase, 0, '#e3f1e7');
  box(g, W - 8, wallBase, 5, H - wallBase, 0, '#fbe5c8');

  const wall = gradient(g, 50, wallBase, '#e7dcf2', '#cbb8df');
  g.fillStyle = wall;
  g.fillRect(0, 0, W, wallBase);
  g.fillStyle = gradient(g, 183, 91, '#cdbadf', '#aa91c4');
  g.fillRect(0, 183, W, 91);
  g.fillStyle = '#b99ed0';
  for (let x = 32; x < W; x += 77) g.fillRect(x, 186, 3, 81);
  box(g, 0, 175, W, 12, 4, '#f4e4f6', '#ab92bf');
  box(g, 0, 264, W, 16, 4, '#9178ad');
  box(g, 0, 264, W, 6, 3, '#dbc6ea');
  box(g, 0, 0, W, 64, 0, '#a588bd');
  box(g, 0, 45, W, 24, 0, '#c2acd7');
  box(g, 0, 46, W, 5, 0, '#eddef2');
  box(g, 0, 70, W, 8, 0, '#8c71a43d');

  windowFrame(g, 148, 248, '#d99cc9');
  windowFrame(g, 694, 236, '#91c5bb');
  windowFrame(g, 1220, 184, '#f0b694');
  windowFrame(g, 1780, 185, '#e2a3b8');
  doorway(g);

  // The rounded partition terminates at the wall; the aisle stays walkable.
  polygon(g, '#f6e7fa', [[1048,73],[1083,73],[1103,90],[1067,90]]);
  polygon(g, '#d0b9e1', [[1048,73],[1067,90],[1067,283],[1048,244]]);
  box(g, 1067, 90, 36, 193, 4, '#ae94c7', '#9079ac');
  box(g, 1072, 94, 6, 180, 3, '#dec9e9');

  box(g, 467, 143, 159, 82, 12, '#8c729b48');
  box(g, 462, 135, 159, 82, 12, '#fff2db', '#a788a0');
  const swatches = ['#eea589', '#dab1db', '#9fd0b9', '#a2bfde'];
  swatches.forEach((color, i) => {
   const x = 478 + i * 32;
   box(g, x, 151, 23, 45, 5, color, '#967d9780');
   box(g, x + 4, 154, 13, 4, 2, '#ffffff8c');
  });
 }

 const rooms = new Map();
 function extension(g, area) {
  const green = !!area.buyers, accent = green ? '#159663' : '#2673cf';
  floor(g,0,W,green ? ['#ffe091','#ffca72'] : ['#ff9950','#ffa458','#ffa052','#ff994d'],142,green?'#f9ba65':'#f89148');
  box(g,0,0,W,281,0,gradient(g,0,280,'#c74045','#ff9080'));
  box(g,0,234,W,23,0,accent,'#903736');
  box(g,0,262,W,19,0,'#ffab26','#972f23');
  box(g,0,0,W,49,0,gradient(g,0,49,'#ffcc40','#f06b13'),'#952d2a');
  for(const sector of area.sectors){
   const cx=sector.center-area.bounds.x;
   const width=green && cx>1500 ? 218 : 400;
   const start=width===218 ? cx-280 : cx-200;
   box(g,start-12,82,width+24,149,35,'#ffac2c','#953131');
   windowFrame(g,start,width,accent);
   for(const slot of sector.slots){
    const sx=slot.floor.x-area.bounds.x, sy=slot.floor.y;
    g.save();
    g.globalAlpha=.82;
    g.setLineDash([18,10]);
    box(g,sx-95,sy-73,190,80,21,'#ffffff22','#fffad9');
    g.restore();
   }
  }
  for(const cx of [38,684,1364,W-38]){
   box(g,cx-42,26,84,264,24,'#7b22232b');
   box(g,cx-32,35,64,242,16,'#ff9271','#a5362b');
   box(g,cx-15,77,30,158,13,accent,'#ad4932');
   box(g,cx-10,81,6,136,3,'#ffffff69');
   for(const y of [27,246])box(g,cx-41,y,82,39,10,gradient(g,y,39,'#ffdc65','#ee7107'),'#99332b');
  }
  if(green){
   box(g,1680,75,260,205,[42,42,0,0],'#ffa922','#962f31');
   box(g,1694,89,232,191,[32,32,0,0],gradient(g,89,191,'#523443','#bb6b53'));
   floorMat(g,1680,280,260,50,'#165043',accent,'#ffe49c');
  }
  floorMat(g,80,898,W-160,120,'#913e33',accent,'#fff1ad');
  for(const x of [140,670,1350,1908]){
   const sign=x<1000?-1:1;
   for(const dx of [-14,14]){
    g.save();
    g.translate(x+dx,958);
    g.scale(sign,1);
    polygon(g,'#ffffff8a',[[-18,-22],[-4,-22],[16,0],[-4,22],[-18,22],[2,0]]);
    g.restore();
   }
  }
 }

 function drawExtensions(g,view){
  for(const area of WorldAreas.expansions){
   const x=area.bounds.x;
   if(x>view.right+50 || x+W<view.left || !S.areas[area.id].unlocked) continue;
   if(!rooms.has(area.id)){
    const layer=document.createElement('canvas');
    layer.width=W;layer.height=H;
    extension(layer.getContext('2d'),area);
    rooms.set(area.id,layer);
   }
   g.drawImage(rooms.get(area.id),x,0);
   for(const sector of area.sectors){
    box(g,sector.center-150,35,300,48,20,'#fff1cd','#a14229');
    const sx=sector.center;
    box(g,sx-135,808,270,44,19,'#80342438');
    box(g,sx-135,803,270,44,19,'#ffefc3','#b56531');
    text(tr(sector.title),sx,832,22,'#753c28',244);
    text(tr(sector.title),sector.center,67,24,'#80352d',272);
   }
  }
 }

 function gates(view,entries){
  for(const area of WorldAreas.expansions){
   const x=area.bounds.x, open=S.areas[area.id].passageOpen;
   if(x>view.right+40 || x<view.left-40 || x>WorldAreas.width(S))continue;
   const trim=area.buyers?'#188454':'#2859aa';
   function pillar(top,foot){
    entries.push({x,y:foot,width:76,height:foot-top,depth:foot,
     shadow:{x,y:foot,rx:40,ry:12,alpha:.7},draw(){
      box(ctx,x-23,top,52,foot-top,10,'#ac3f35','#77263b');
      box(ctx,x-17,top,36,foot-top-6,9,'#ff8761');
      box(ctx,x-13,top,8,foot-top-10,4,'#ffc380');
      box(ctx,x-23,foot-42,52,35,7,trim);
      box(ctx,x-25,foot-9,56,12,4,'#ffbe36','#98362f');
     }});
   }
   pillar(0,area.passage.top-10);
   pillar(area.passage.bottom-90,H);
   if(!open){
    box(ctx,x-23,850,24,210,5,'#7f3441');
    for(let y=856;y<1050;y+=24)box(ctx,x-22,y,22,18,3,'#ffbd32');
   }
  }
 }

 function draw(g, view) {
  drawExtensions(g,view);
  if(view.left>=W)return;
  if (!backdrop) {
   backdrop = document.createElement('canvas');
   backdrop.width = W;
   backdrop.height = H;
   room(backdrop.getContext('2d'));
  }
  const x = Math.max(0, Math.floor(view.left)), y = Math.max(0, Math.floor(view.top));
  const w = Math.min(W, Math.ceil(view.right)) - x;
  const h = Math.min(H, Math.ceil(view.bottom)) - y;
  g.drawImage(backdrop, x, y, w, h, x, y, w, h);
 }

 function shadow(g, x, y, rx, ry, alpha = 1) {
  if (!shadowSprite) {
   shadowSprite = document.createElement('canvas');
   shadowSprite.width = shadowSprite.height = 64;
   const surface = shadowSprite.getContext('2d');
   const fade = surface.createRadialGradient(32, 32, 4, 32, 32, 32);
   fade.addColorStop(0, '#382a4f65');
   fade.addColorStop(.52, '#382a4f40');
   fade.addColorStop(1, '#382a4f00');
   surface.fillStyle = fade;
   surface.fillRect(0, 0, 64, 64);
  }
  g.save();
  g.globalAlpha *= alpha;
  g.drawImage(shadowSprite, x - rx, y - ry, rx * 2, ry * 2);
  g.restore();
 }

 function machineMotion(g, b, line, duration) {
  if (line.rawUnits <= 0 || line.sewTick <= 0) return;
  const elapsed = line.sewTick;
  const x = b.x + b.w * .56, y = b.y + b.h * .58;
  const needle = Math.sin(elapsed * 35) * 2;
  g.save();
  g.lineWidth = 1.5;
  g.strokeStyle = '#fff2c9';
  g.beginPath();
  g.moveTo(x, y - 5 + needle);
  g.lineTo(x, y + needle);
  g.stroke();
  for (let i = 0; i < 3; i++) {
   const time = (elapsed * 1.8 + i / 3) % 1;
   g.globalAlpha = Math.sin(time * Math.PI) * .75 * Math.min(1, (duration - elapsed) * 8);
   box(g, x + (i - 1) * time * 24, y - time * 20, 3, 3, 1.5, i % 2 ? '#f79dbd' : '#fff6cd');
  }
  g.restore();
 }

 return { draw, gates, shadow, machineMotion };
})();
