// Kebun Musim — the inventory: seed packets in the pocket, the harvest basket,
// and the little shop where seeds are bought with coins.

import { CROPS, START_SEEDS, cropById } from './config.js';

/** A fresh inventory: starter seeds, an empty basket, no coins spent yet. */
export function newInventory() {
  const seeds = {};
  for (const crop of CROPS) seeds[crop.id] = START_SEEDS[crop.id] ?? 0;
  return { seeds, basket: {}, spent: 0 };
}

/** How many packets of `cropId` the player holds. */
export function seedCount(inv, cropId) {
  return inv.seeds[cropId] ?? 0;
}

/** Buy one packet of `cropId` for `coins`. Returns the new coin total, or -1 when broke. */
export function buySeed(inv, cropId, coins) {
  const crop = cropById(cropId);
  if (crop === null || coins < crop.cost) return -1;
  inv.seeds[cropId] = (inv.seeds[cropId] ?? 0) + 1;
  inv.spent += crop.cost;
  return coins - crop.cost;
}

/** Take one packet out of the pocket to plant. Returns false when none are left. */
export function useSeed(inv, cropId) {
  if ((inv.seeds[cropId] ?? 0) <= 0) return false;
  inv.seeds[cropId] -= 1;
  return true;
}

/** Drop a harvested crop into the basket. */
export function addHarvest(inv, cropId) {
  inv.basket[cropId] = (inv.basket[cropId] ?? 0) + 1;
}

/** Total crops sitting in the basket. */
export function basketTotal(inv) {
  return Object.values(inv.basket).reduce((sum, n) => sum + n, 0);
}

/** Basket rows for the HUD: name, count and sell price, richest first. */
export function basketRows(inv) {
  return Object.entries(inv.basket)
    .map(([id, count]) => ({ crop: cropById(id), count }))
    .filter((row) => row.crop !== null)
    .sort((a, b) => b.crop.sell - a.crop.sell);
}

/** Shop rows for the HUD: every crop with its price and the pocket count. */
export function shopRows(inv) {
  return CROPS.map((crop) => ({ crop, owned: inv.seeds[crop.id] ?? 0 }));
}
