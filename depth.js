'use strict';

const SceneDepth = {
 equipment(id, box, draw, floor = {x: box.x + box.w / 2, y: box.y + box.h}) {
  const {x,y} = floor;
  return { x, y, depth: y, width: box.w, height: box.h, draw,
   shadow: { x, y: y - 7, rx: box.w * .57, ry: 20, alpha: InstallationFX.groundShadow(id) }
  };
 },
 actor(a, draw, opacity = 1) {
  return { x: a.x, y: a.y, depth: actorDepth(a), width: 112, height: 125, draw,
   shadow: { x: a.x, y: a.y + 2, rx: 26, ry: 10, alpha: opacity }
  };
 },
 visible(entry, view) {
  return entry.x + entry.width / 2 >= view.left && entry.x - entry.width / 2 <= view.right &&
   entry.y + 25 >= view.top && entry.y - entry.height <= view.bottom;
 },
 paint(context, entries, view) {
  const visible = entries.filter(entry => this.visible(entry, view));
  for (const {shadow} of visible) {
   if (shadow.alpha > 0) FactoryScene.shadow(context, shadow.x, shadow.y, shadow.rx, shadow.ry, shadow.alpha);
  }
  visible.sort((a, b) => a.depth - b.depth);
  for (const entry of visible) entry.draw();
 }
};
