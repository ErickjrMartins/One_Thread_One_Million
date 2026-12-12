'use strict';
const Camera = {
 active: null,
 queue: [],
 center: null,

 follow() {
  return { x: S.player.x, y: atCheckout() ? CHECKOUT.y + 135 : S.player.y };
 },
 bound(p) {
  const hx = Math.min(W / 2, CW / zoom / 2);
  const hy = Math.min(H / 2, CH / zoom / 2);
  return { x: Math.max(hx, Math.min(WorldAreas.width(S) - hx, p.x)), y: Math.max(hy, Math.min(H - hy, p.y)) };
 },
 mix(from, target, t) {
  return { x: from.x + (target.x - from.x) * t, y: from.y + (target.y - from.y) * t };
 },
 show(node) {
  if (this.active?.id === node.id || this.queue.some(n => n.id === node.id)) return;
  this.queue.push({...node});
  if (!this.active) this.start();
 },
 start() {
  const node = this.queue.shift();
  if (!node) return;
  const from = this.bound(this.center ?? this.follow());
  this.active = {...node, time: 0, from, target: this.bound({x: node.x, y: node.y - 45})};
  this.center = from;
 },
 update(dt) {
  const focus = this.bound(this.follow());
  if (!this.active) {
   this.center = this.bound(this.mix(this.center ?? focus, focus, 1 - Math.exp(-15 * dt)));
   return;
  }
  const a = this.active;
  a.time += dt;
  const ease = t => t * t * (3 - 2 * t);
  if (a.time < .65) this.center = this.mix(a.from, a.target, ease(a.time / .65));
  else if (a.time < 1.65) this.center = a.target;
  else if (a.time < 2.3) this.center = this.mix(a.target, focus, ease((a.time - 1.65) / .65));
  else {
   this.active = null;
   this.center = focus;
   this.start();
  }
  this.center = this.bound(this.center);
 },
 reset() {
  this.active = null;
  this.queue = [];
  this.center = null;
 }
};
