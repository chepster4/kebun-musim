// Kebun Musim — the game itself: state, the frame loop, and what every click and
// key does. A complete gardening game: plant, water, harvest, sell, watch the
// seasons turn, and keep the caterpillars off your crops.

import { CAN, CROPS, GARDEN, PANEL, POND, START_COINS } from './config.js';
import { addHarvest, buySeed, newInventory, seedCount, useSeed } from './inventory.js';
import { isMuted, soundCoin, soundDay, soundHarvest, soundPlant, soundSquash, soundWater, toggleMute } from './audio.js';
import { bindInput, KEY_STEP } from './input.js';
import { clearPlot, endDay, harvestPlot, newWorld, plantSeed, plotAt, squashPest, waterPlot } from './world.js';
import { isReady, stageName } from './plants.js';
import { newPlayer, refillAtPond, startWatering, stepPlayer, walkTo } from './player.js';
import { drawBackground, drawEffects, drawPlot, drawPond, drawPlayer } from './render.js';
import { drawBottomBar, drawCalendar, drawPanel, drawToast, drawTopBar } from './hud.js';
import { seasonOf } from './seasons.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed') || '1');

const state = {
  world: newWorld(),
  inventory: newInventory(),
  player: newPlayer(),
  selectedIndex: 0,
  selectedSeed: CROPS[0].id,
  hover: null,
  toast: null,
  toastAge: 99,
  fx: [],
  time: 0,
  over: false,
};

let panelHit = null;
let endDayHit = null;

if (shotName !== null) {
  // A staged screenshot: the scene is set up once, deterministically, and the
  // frame below draws it. No real play happens in shot mode.
  state.world.rngState = seedParam * 2654435761 >>> 0;
  stageShot(shotName, state, seedParam);
} else {
  state.toast = ['Selamat datang di Kebun Musim! Klik bedeng untuk menanam.', 'Siram tiap hari supaya tanaman tumbuh.'];
  state.toastAge = 0;
}

function showToast(lines) {
  state.toast = lines;
  state.toastAge = 0;
}

function spawnCoins(x, y, n) {
  for (let i = 0; i < n; i += 1) {
    state.fx.push({ kind: 'coin', x: x + (i - n / 2) * 18, y: y - 10, vy: -40 - i * 6, life: 1.2 });
  }
}

function spawnSparks(x, y, n) {
  for (let i = 0; i < n; i += 1) {
    state.fx.push({ kind: 'spark', x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 30, vy: -12, life: 0.8 });
  }
}

/** The smart action for a plot click: squash, clear, harvest, plant, or water. */
function actOnPlot(plot) {
  const player = state.player;
  const season = seasonOf(state.world.day);
  if (plot.plant !== null && plot.plant.pest) {
    if (squashPest(state.world, plot)) {
      soundSquash();
      showToast(['Ulat diusir! Tanamanmu aman.']);
    }
    return;
  }
  if (plot.plant !== null && plot.plant.wilted) {
    if (clearPlot(state.world, plot)) showToast(['Tanaman layu dicabut. Tanam yang sesuai musim!']);
    return;
  }
  if (plot.plant !== null && isReady(plot.plant)) {
    const cropId = plot.plant.cropId;
    const value = harvestPlot(state.world, plot, season.name);
    addHarvest(state.inventory, cropId);
    soundHarvest();
    soundCoin();
    spawnCoins(plot.x + plot.w / 2, plot.y + 20, 4);
    showToast([`Panen! +${value} koin.`]);
    return;
  }
  if (plot.plant === null) {
    const cropId = state.selectedSeed;
    if (seedCount(state.inventory, cropId) <= 0) {
      showToast([`Benih ${cropId} habis — beli dulu di panel kanan [B].`]);
      return;
    }
    if (useSeed(state.inventory, cropId) && plantSeed(state.world, plot, cropId)) {
      walkTo(player, plot.x + plot.w / 2, plot.y + plot.h + 30);
      soundPlant();
      spawnSparks(plot.x + plot.w / 2, plot.y + 40, 5);
    }
    return;
  }
  // A growing plant: water it.
  if (player.water < CAN.costPerWater) {
    showToast(['Air habis! Isi ulang di kolam [R].']);
    return;
  }
  walkTo(player, plot.x + plot.w / 2, plot.y + plot.h + 30);
  if (startWatering(player, plot)) {
    waterPlot(state.world, plot);
    soundWater();
  }
}

function doEndDay() {
  const season = seasonOf(state.world.day);
  const notes = endDay(state.world, season.name);
  soundDay();
  const lines = [`Hari ${state.world.day} dimulai — ${seasonOf(state.world.day).label}.`];
  for (const note of notes) lines.push(note);
  showToast(lines.slice(0, 4));
  // Seasonal weather effects for the new morning.
  const now = seasonOf(state.world.day);
  if (now.name === 'Gugur') {
    for (let i = 0; i < 10; i += 1) {
      state.fx.push({ kind: 'leaf', x: 100 + i * 110, y: 160 + (i % 3) * 40, vy: 14, rot: i, color: ['#d97b29', '#e8b93c', '#c25a2e'][i % 3], life: 6 });
    }
  } else if (now.name === 'Dingin') {
    for (let i = 0; i < 12; i += 1) {
      state.fx.push({ kind: 'snow', x: 80 + i * 100, y: 160 + (i % 4) * 30, vy: 10, rot: 0, color: '#ffffff', life: 6 });
    }
  }
}

bindInput(canvas, {
  onMove(dir) {
    const p = state.player;
    const dx = dir === 'left' ? -KEY_STEP : dir === 'right' ? KEY_STEP : 0;
    const dy = dir === 'up' ? -KEY_STEP : dir === 'down' ? KEY_STEP : 0;
    walkTo(p, p.targetX + dx, p.targetY + dy);
  },
  onSelectSeed(index) {
    if (index >= 0 && index < CROPS.length) {
      state.selectedIndex = index;
      state.selectedSeed = CROPS[index].id;
    }
  },
  onBuy() {
    const cropId = state.selectedSeed;
    const coins = buySeed(state.inventory, cropId, state.world.coins);
    if (coins >= 0) {
      state.world.coins = coins;
      soundCoin();
      showToast([`Beli 1 benih ${cropId}.`]);
    } else {
      showToast(['Koin tidak cukup! Panen dulu.']);
    }
  },
  onRefill() {
    walkTo(state.player, POND.x + POND.width / 2, POND.y + POND.height + 10);
    if (refillAtPond(state.player)) {
      soundWater();
      showToast(['Tangki air penuh!']);
    } else {
      showToast(['Berjalan ke kolam dulu…']);
    }
  },
  onMute() {
    toggleMute();
    showToast([isMuted() ? 'Suara mati.' : 'Suara hidup.']);
  },
  onAction() {
    // Space: water the plot nearest the gardener.
    let best = null;
    let bestDist = Infinity;
    for (const plot of state.world.plots) {
      const d = Math.hypot(plot.x + plot.w / 2 - state.player.x, plot.y + plot.h / 2 - state.player.y);
      if (d < bestDist) { bestDist = d; best = plot; }
    }
    if (best !== null) actOnPlot(best);
  },
  onEndDay() {
    doEndDay();
  },
  onClick(x, y) {
    if (endDayHit !== null && x >= endDayHit.x && x < endDayHit.x + endDayHit.w && y >= endDayHit.y && y < endDayHit.y + endDayHit.h) {
      doEndDay();
      return;
    }
    if (panelHit !== null) {
      for (const row of panelHit.shopRows) {
        if (x >= row.x && x < row.x + row.w && y >= row.y && y < row.y + row.h) {
          state.selectedSeed = row.cropId;
          state.selectedIndex = CROPS.findIndex((c) => c.id === row.cropId);
          return;
        }
      }
    }
    if (x >= POND.x && x < POND.x + POND.width && y >= POND.y && y < POND.y + POND.height) {
      walkTo(state.player, POND.x + POND.width / 2, POND.y + POND.height + 10);
      if (refillAtPond(state.player)) {
        soundWater();
        showToast(['Tangki air penuh!']);
      }
      return;
    }
    const plot = plotAt(state.world, x, y);
    if (plot !== null) {
      actOnPlot(plot);
      return;
    }
    walkTo(state.player, x, y);
  },
  onHover(x, y) {
    state.hover = { x, y };
  },
});

/** One frame: advance the gardener and effects, then draw everything. */
function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  state.time += dt;
  state.toastAge += dt;
  stepPlayer(state.player, dt);
  for (const p of state.fx) {
    p.y += (p.vy || 0) * dt;
    p.life -= dt;
  }
  state.fx = state.fx.filter((p) => p.life > 0);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground(ctx, state.world.day);
  for (const plot of state.world.plots) drawPlot(ctx, plot, state.time);
  drawPond(ctx, state.time);
  drawPlayer(ctx, state.player, state.time);
  drawEffects(ctx, state.fx, state.time);
  drawCalendar(ctx, state);
  drawTopBar(ctx, state);
  panelHit = drawPanel(ctx, state);
  endDayHit = drawBottomBar(ctx, state);
  drawToast(ctx, state);

  // Hover tooltip over a plot.
  if (state.hover !== null) {
    const plot = plotAt(state.world, state.hover.x, state.hover.y);
    if (plot !== null && plot.plant !== null) {
      const label = `${plot.plant.cropId} — ${stageName(plot.plant)} · tanah ${Math.round(plot.moisture)}%`;
      ctx.fillStyle = 'rgba(36, 48, 21, 0.92)';
      const w = ctx.measureText(label).width + 20;
      ctx.fillRect(state.hover.x + 12, state.hover.y - 14, w, 24);
      ctx.fillStyle = '#fff8e1';
      ctx.font = '600 13px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, state.hover.x + 22, state.hover.y - 2);
    }
  }
  if (shotName === null) requestAnimationFrame(frame);
}

// In shot mode draw one frozen frame at a fixed time so the screenshot is stable.
if (shotName !== null) {
  state.time = 1.6;
  frame(1600);
  frame.last = 1600;
} else {
  requestAnimationFrame(frame);
}
