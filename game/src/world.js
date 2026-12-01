// Kebun Musim — the world: the 12 plots, the day counter, pests, and the night step
// that carries water and soil from one day to the next.

import { DRY_PER_NIGHT, GARDEN, START_COINS } from './config.js';
import { harvestValue, isReady, newPlant, overnight } from './plants.js';

/** A fresh world: empty beds, day 1, a few starter seeds in the pocket. */
export function newWorld() {
  const plots = [];
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) {
      plots.push({
        col, row,
        x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gapX),
        y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gapY),
        w: GARDEN.plotW, h: GARDEN.plotH,
        plant: null, moisture: 40,
      });
    }
  }
  return {
    day: 1,
    coins: START_COINS,
    harvests: 0,
    earned: 0,
    plots,
    messages: [],
    rngState: 1234567,
  };
}

/** Small deterministic RNG so a screenshot seed always grows the same garden. */
export function rng(world) {
  world.rngState = (world.rngState * 1664525 + 1013904223) >>> 0;
  return world.rngState / 4294967296;
}

/** The plot whose soil contains point (x, y), or null. */
export function plotAt(world, x, y) {
  for (const plot of world.plots) {
    if (x >= plot.x && x < plot.x + plot.w && y >= plot.y && y < plot.y + plot.h) return plot;
  }
  return null;
}

/** Plant a seed in an empty plot. Returns false when the plot is taken. */
export function plantSeed(world, plot, cropId) {
  if (plot === null || plot.plant !== null) return false;
  plot.plant = newPlant(cropId);
  plot.moisture = Math.max(plot.moisture, 30);
  return true;
}

/** Water a plot: the soil soaks it up and the plant counts as watered today. */
export function waterPlot(world, plot) {
  if (plot === null) return false;
  plot.moisture = Math.min(100, plot.moisture + 60);
  if (plot.plant !== null) plot.plant.wateredToday = true;
  return true;
}

/** Pick a ripe crop: coins and harvest count go up, the plot is empty again. */
export function harvestPlot(world, plot, seasonName) {
  if (plot === null || !isReady(plot.plant)) return 0;
  const value = harvestValue(plot.plant, seasonName);
  world.coins += value;
  world.earned += value;
  world.harvests += 1;
  plot.plant = null;
  plot.moisture = Math.max(plot.moisture - 10, 0);
  return value;
}

/** Pull a wilted plant out of its plot. */
export function clearPlot(world, plot) {
  if (plot === null || plot.plant === null || !plot.plant.wilted) return false;
  plot.plant = null;
  return true;
}

/** Squash the caterpillar on a plot, if one is eating there. */
export function squashPest(world, plot) {
  if (plot === null || plot.plant === null || !plot.plant.pest) return false;
  plot.plant.pest = false;
  return true;
}

/**
 * End the day: every plant grows (or wilts) overnight, the soil dries a little,
 * a caterpillar may wander in, and the day counter moves on. Returns the
 * morning report lines for the toast.
 */
export function endDay(world, seasonName) {
  const notes = [];
  for (const plot of world.plots) {
    plot.moisture = Math.max(0, plot.moisture - DRY_PER_NIGHT);
    if (plot.plant !== null) {
      const note = overnight(plot.plant, seasonName);
      if (note !== '') notes.push(note);
      if (plot.plant !== null && plot.plant.pest) {
        // A caterpillar left alone eats a whole growth stage overnight.
        plot.plant.stage = Math.max(0, plot.plant.stage - 1);
        notes.push('Ulat memakan tanamanmu!');
        plot.plant.pest = false;
      }
    }
  }
  world.day += 1;
  // A new pest wanders in on roughly one morning in three.
  if (rng(world) < 0.34) {
    const planted = world.plots.filter((p) => p.plant !== null && !p.plant.wilted);
    if (planted.length > 0) {
      const victim = planted[Math.floor(rng(world) * planted.length)];
      victim.plant.pest = true;
      notes.push(`Ulat muncul di bedeng ${victim.row + 1}-${victim.col + 1}! Klik untuk mengusir.`);
    }
  }
  world.messages = notes.slice(0, 4);
  return notes;
}
