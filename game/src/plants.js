// Kebun Musim — one planted crop: its growth, water, wilting and harvest value.
// A plot holds at most one plant; this module knows how that plant lives and dies.

import { CROPS, MAX_STAGE, cropById } from './config.js';

/** A fresh plant of `cropId`, just put in the soil. */
export function newPlant(cropId) {
  return { cropId, stage: 0, progress: 0, wateredToday: false, wilted: false, pest: false };
}

/** True when the plant is ready to pick. */
export function isReady(plant) {
  return plant !== null && plant.stage >= MAX_STAGE && !plant.wilted;
}

/** True when the crop likes the season it is growing in. */
export function likesSeason(cropId, seasonName) {
  const crop = cropById(cropId);
  return crop !== null && crop.seasons.includes(seasonName);
}

/** Coins one harvest pays. A bonus-season harvest pays double. */
export function harvestValue(plant, seasonName) {
  const crop = cropById(plant.cropId);
  if (crop === null) return 0;
  return crop.bonus === seasonName ? crop.sell * 2 : crop.sell;
}

/**
 * Overnight step for one plant. Returns a short note of what happened, or ''.
 * A watered plant grows one step; a plant out of season wilts and dies by morning;
 * a dry plant simply waits, its progress kept for tomorrow.
 */
export function overnight(plant, seasonName) {
  if (plant === null) return '';
  const crop = cropById(plant.cropId);
  if (crop === null) return '';
  if (!likesSeason(plant.cropId, seasonName)) {
    plant.wilted = true;
    return `${crop.name} layu di musim ${seasonName}!`;
  }
  if (plant.wateredToday && plant.stage < MAX_STAGE) {
    // One watered day earns 1/days of the crop's life: a 2-day tomato ripens in
    // two watered days, a 5-day chili in five. Stage is the visible quarter.
    plant.progress = Math.min(1, plant.progress + 1 / crop.days);
    plant.stage = Math.min(MAX_STAGE, Math.floor(plant.progress * MAX_STAGE));
    plant.wateredToday = false;
    return plant.stage >= MAX_STAGE ? `${crop.name} siap panen!` : '';
  }
  plant.wateredToday = false;
  return '';
}

/** Water a plant: marks it watered for today. Returns false when there is nothing to water. */
export function waterPlant(plant) {
  if (plant === null || plant.wilted) return false;
  plant.wateredToday = true;
  return true;
}

/** The stage name a plot shows, for the tooltip and the HUD. */
export function stageName(plant) {
  if (plant === null) return 'kosong';
  if (plant.wilted) return 'layu';
  if (plant.pest) return 'ada ulat!';
  return ['benih', 'kecambah', 'tumbuh', 'hampir panen', 'SIAP PANEN'][plant.stage];
}

/** All crop ids, in shop order. */
export function cropIds() {
  return CROPS.map((c) => c.id);
}
