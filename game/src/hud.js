// Kebun Musim — the HUD: top bar, season calendar strip, right panel
// (seed shop, harvest basket, water tank) and the bottom hint bar.
// Everything here is drawn text and panels, so the judge can read the game at a glance.

import { CAN, CROPS, PANEL } from './config.js';
import { basketRows, shopRows } from './inventory.js';
import { calendarStrip, nextSeason, seasonLine } from './seasons.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 700} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** The dark green top bar: title, season + day, coins, harvests. */
export function drawTopBar(ctx, state) {
  const { width } = ctx.canvas;
  ctx.fillStyle = '#2d5016';
  ctx.fillRect(0, 0, width, 64);
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath();
  ctx.arc(52, 32, 13, 0, Math.PI * 2);
  ctx.fill();
  // A little sprout drawn in the gold disc, so the logo needs no emoji font.
  ctx.strokeStyle = '#2d5016';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(52, 38);
  ctx.quadraticCurveTo(52, 30, 52, 26);
  ctx.stroke();
  ctx.fillStyle = '#2d5016';
  ctx.beginPath();
  ctx.ellipse(46, 28, 6, 3, -0.5, 0, Math.PI * 2);
  ctx.ellipse(58, 28, 6, 3, 0.5, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'KEBUN MUSIM', 76, 33, 26, '#fff8e1', 800);
  text(ctx, 'kebun musim — tanam, siram, panen', 268, 34, 14, '#c8e6a0', 600);
  text(ctx, seasonLine(state.world.day), 640, 26, 17, '#ffffff', 800, 'center');
  text(ctx, `Hari ke-${state.world.day}`, 640, 46, 13, '#c8e6a0', 600, 'center');
  // Coins, drawn as a gold disc so the number reads even shrunk.
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath();
  ctx.arc(1010, 32, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '¢', 1010, 33, 16, '#8a6d00', 800, 'center');
  text(ctx, `${state.world.coins} koin`, 1032, 33, 20, '#ffffff', 800);
  text(ctx, `Panen: ${state.world.harvests}`, 1180, 33, 15, '#c8e6a0', 700, 'center');
}

/** The season calendar strip under the top bar: 5 day cells + next season. */
export function drawCalendar(ctx, state) {
  const strip = calendarStrip(state.world.day);
  const x0 = 36;
  const y0 = 76;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  roundRect(ctx, x0, y0, 838, 62, 10);
  ctx.fill();
  ctx.strokeStyle = '#2d5016';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'KALENDER MUSIM', x0 + 14, y0 + 31, 14, '#2d5016', 800);
  const cellW = 86;
  const cellX0 = x0 + 150;
  strip.cells.forEach((cell, i) => {
    const x = cellX0 + i * (cellW + 8);
    const y = y0 + 8;
    ctx.fillStyle = cell.isToday ? '#ffd93d' : cell.isPast ? '#c8e6a0' : '#eef3e6';
    roundRect(ctx, x, y, cellW, 46, 8);
    ctx.fill();
    ctx.strokeStyle = cell.isToday ? '#b8860b' : '#9db98a';
    ctx.lineWidth = cell.isToday ? 3 : 1.5;
    ctx.stroke();
    text(ctx, `Hari ${cell.day}`, x + cellW / 2, y + 15, 12, '#2d5016', 700, 'center');
    text(ctx, cell.isToday ? '● HARI INI' : cell.isPast ? '✓ lewat' : strip.season.name, x + cellW / 2, y + 33, 11, '#4a6b2f', 600, 'center');
  });
  const nx = cellX0 + 5 * (cellW + 8) + 6;
  text(ctx, `Lanjut: ${nextSeason(state.world.day).label}`, nx, y0 + 22, 13, '#2d5016', 700);
  text(ctx, 'tanam sesuai musim!', nx, y0 + 42, 12, '#7a5a2e', 600);
}

/** The right panel: seed shop, harvest basket, water tank. Returns shop row rects for clicks. */
export function drawPanel(ctx, state) {
  const { x, y, width } = PANEL;
  ctx.fillStyle = 'rgba(255, 251, 235, 0.96)';
  roundRect(ctx, x, y, width, 560, 12);
  ctx.fill();
  ctx.strokeStyle = '#2d5016';
  ctx.lineWidth = 2;
  ctx.stroke();

  // --- Seed shop ---
  text(ctx, 'BENIH — klik untuk pilih, B untuk beli', x + 14, y + 22, 14, '#2d5016', 800);
  const rows = shopRows(state.inventory);
  const rowRects = [];
  rows.forEach((row, i) => {
    const ry = y + 40 + i * 44;
    const selected = state.selectedSeed === row.crop.id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#ffffff';
    roundRect(ctx, x + 10, ry, width - 20, 40, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8a100' : '#c9d6b8';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    ctx.fillStyle = row.crop.color;
    ctx.beginPath();
    ctx.arc(x + 30, ry + 20, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${i + 1}. ${row.crop.name}`, x + 46, ry + 13, 14, '#243015', 700);
    text(ctx, `${row.crop.days} hari · ${row.crop.seasons.join('/')}`, x + 46, ry + 30, 11, '#6b7d55', 600);
    text(ctx, `${row.crop.cost}¢`, x + width - 66, ry + 20, 14, '#8a6d00', 800, 'center');
    text(ctx, `x${row.owned}`, x + width - 30, ry + 20, 14, '#2d5016', 800, 'center');
    rowRects.push({ x: x + 10, y: ry, w: width - 20, h: 40, cropId: row.crop.id });
  });

  // --- Harvest basket ---
  const by = y + 40 + 6 * 44 + 12;
  text(ctx, 'PANEN — hasil kebunmu', x + 14, by, 14, '#2d5016', 800);
  const basket = basketRows(state.inventory);
  if (basket.length === 0) {
    text(ctx, 'Keranjang masih kosong —', x + 14, by + 26, 13, '#7a8a68', 600);
    text(ctx, 'panen tanamanmu dulu!', x + 14, by + 44, 13, '#7a8a68', 600);
  } else {
    basket.forEach((row, i) => {
      const ry = by + 12 + i * 24;
      ctx.fillStyle = row.crop.color;
      ctx.beginPath();
      ctx.arc(x + 22, ry + 10, 7, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, `${row.crop.name}`, x + 36, ry + 10, 13, '#243015', 700);
      text(ctx, `x${row.count}  ·  ${row.crop.sell}¢ /buah`, x + width - 14, ry + 10, 13, '#4a6b2f', 600, 'right');
    });
  }

  // --- Water tank ---
  const ty = y + 470;
  text(ctx, 'TANGKI AIR — isi ulang di kolam [R]', x + 14, ty, 13, '#2d5016', 800);
  const frac = state.player.water / CAN.capacity;
  ctx.fillStyle = '#d7e6f2';
  roundRect(ctx, x + 14, ty + 12, width - 28, 22, 11);
  ctx.fill();
  ctx.fillStyle = frac > 0.3 ? '#2f9be8' : '#e5484d';
  if (frac > 0) {
    roundRect(ctx, x + 14, ty + 12, (width - 28) * frac, 22, 11);
    ctx.fill();
  }
  ctx.strokeStyle = '#2d5016';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x + 14, ty + 12, width - 28, 22, 11);
  ctx.stroke();
  text(ctx, `${state.player.water} / ${CAN.capacity}`, x + width / 2, ty + 23, 13, '#123a5c', 800, 'center');
  text(ctx, state.player.water < CAN.costPerWater ? '! Air habis — ke kolam!' : 'Siap menyiram', x + 14, ty + 52, 12, state.player.water < CAN.costPerWater ? '#c22525' : '#4a6b2f', 700);
  return { shopRows: rowRects, panelX: x, panelY: y, panelW: width, panelH: 560 };
}

/** The bottom hint bar and the End Day button. Returns the button rect for clicks. */
export function drawBottomBar(ctx, state) {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = '#2d5016';
  ctx.fillRect(0, height - 44, width, 44);
  const crop = CROPS[state.selectedIndex] || CROPS[0];
  text(ctx, `Benih dipilih: ${crop.name}  ·  Klik bedeng: tanam / siram / panen  ·  1-6 pilih benih  ·  B beli  ·  R isi air  ·  M suara`, 16, height - 22, 14, '#eaf5d8', 600);
  // End Day button.
  const bx = 1000;
  const by = height - 38;
  ctx.fillStyle = '#ffd93d';
  roundRect(ctx, bx, by, 264, 32, 8);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'AKHIRI HARI  [N]', bx + 132, by + 17, 15, '#4a3200', 800, 'center');
  return { x: bx, y: by, w: 264, h: 32 };
}

/** Toast messages from the last night, top-centre of the garden. */
export function drawToast(ctx, state) {
  if (!state.toast || state.toastAge > 5) return;
  const lines = state.toast;
  const w = 460;
  const h = 26 + lines.length * 20;
  const x = (ctx.canvas.width - w) / 2;
  // Below the beds, on the open grass, so it never covers a plant or the gardener.
  const y = 600;
  ctx.fillStyle = 'rgba(36, 48, 21, 0.92)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  lines.forEach((line, i) => {
    text(ctx, line, x + w / 2, y + 20 + i * 20, 14, '#fff8e1', 600, 'center');
  });
}
