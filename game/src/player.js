// Kebun Musim — the gardener: where they stand, where they walk, and the
// watering can in their hand (how full it is, and the droplets it throws).

import { CAN, POND } from './config.js';

/** A fresh gardener, standing by the first bed with a full can. */
export function newPlayer() {
  return {
    x: 120, y: 560,
    targetX: 120, targetY: 560,
    speed: 420,
    water: CAN.capacity,
    watering: 0,          // seconds left of the watering animation
    waterTarget: null,    // plot being watered, while the animation runs
    facing: 1,            // 1 right, -1 left
    walkPhase: 0,
  };
}

/** Point the gardener at (x, y); they walk there at their speed. */
export function walkTo(player, x, y) {
  player.targetX = Math.max(20, Math.min(920, x));
  player.targetY = Math.max(150, Math.min(740, y));
  if (player.targetX < player.x - 4) player.facing = -1;
  else if (player.targetX > player.x + 4) player.facing = 1;
}

/** One frame of walking. Returns true while still moving. */
export function stepPlayer(player, dt) {
  const dx = player.targetX - player.x;
  const dy = player.targetY - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) {
    player.x = player.targetX;
    player.y = player.targetY;
    return false;
  }
  const move = Math.min(dist, player.speed * dt);
  player.x += (dx / dist) * move;
  player.y += (dy / dist) * move;
  player.walkPhase += dt * 10;
  if (player.watering > 0) player.watering = Math.max(0, player.watering - dt);
  return true;
}

/** Start watering `plot` (needs water in the can). Returns false when the can is dry. */
export function startWatering(player, plot) {
  if (player.water < CAN.costPerWater) return false;
  player.water -= CAN.costPerWater;
  player.watering = 0.55;
  player.waterTarget = plot;
  return true;
}

/** True while the watering animation is playing. */
export function isWatering(player) {
  return player.watering > 0;
}

/** Refill the can at the pond. Only works when the gardener stands by the pond. */
export function refillAtPond(player) {
  if (player.x < POND.x - 40 || player.x > POND.x + POND.width + 40) return false;
  if (player.y < POND.y - 60 || player.y > POND.y + POND.height + 60) return false;
  player.water = CAN.capacity;
  return true;
}

/** Water left in the can, as a 0..1 fraction for the tank gauge. */
export function waterFraction(player) {
  return player.water / CAN.capacity;
}
