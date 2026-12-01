// Kebun Musim — the renderer: sky, grass, beds, plants at every stage, the pond,
// the gardener with their watering can, and the little effects (droplets, coins,
// falling leaves, snow). One job: turn the world into a picture.

import { GARDEN, POND, cropById, seasonAt } from './config.js';
import { isReady } from './plants.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Paint the seasonal sky and grass. */
export function drawBackground(ctx, day) {
  const season = seasonAt(day);
  const { width, height } = ctx.canvas;
  const sky = ctx.createLinearGradient(0, 0, 0, 150);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(1, '#fdf6e3');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, 150);
  ctx.fillStyle = season.ground;
  ctx.fillRect(0, 150, width, height - 150);
  // Soft grass tufts for texture.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 90; i += 1) {
    const x = (i * 137) % width;
    const y = 170 + ((i * 89) % 560);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 4, y - 8);
    ctx.moveTo(x + 6, y);
    ctx.lineTo(x + 10, y - 7);
    ctx.stroke();
  }
  // The sun, in the open sky right of the calendar strip.
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath();
  ctx.arc(1210, 108, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 61, 0.35)';
  ctx.beginPath();
  ctx.arc(1210, 108, 27, 0, Math.PI * 2);
  ctx.fill();
}

/** One bed: soil (darker when wet), furrows, and the plant that grows in it. */
export function drawPlot(ctx, plot, time) {
  const wet = plot.moisture > 50;
  ctx.fillStyle = wet ? '#5a3a22' : '#8a5a32';
  roundRect(ctx, plot.x, plot.y, plot.w, plot.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#4a2f18';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i += 1) {
    const y = plot.y + (plot.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(plot.x + 10, y);
    ctx.lineTo(plot.x + plot.w - 10, y);
    ctx.stroke();
  }
  // Moisture bar at the bed's foot.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  roundRect(ctx, plot.x + 10, plot.y + plot.h - 14, plot.w - 20, 7, 3);
  ctx.fill();
  ctx.fillStyle = plot.moisture > 50 ? '#2f9be8' : plot.moisture > 20 ? '#e8b93c' : '#c25a2e';
  roundRect(ctx, plot.x + 10, plot.y + plot.h - 14, (plot.w - 20) * (plot.moisture / 100), 7, 3);
  ctx.fill();
  if (plot.plant !== null) drawPlant(ctx, plot, time);
}

/** A plant at its stage, drawn from the crop's own shape and colour. */
export function drawPlant(ctx, plot, time) {
  const plant = plot.plant;
  const crop = cropById(plant.cropId);
  if (crop === null) return;
  const cx = plot.x + plot.w / 2;
  const baseY = plot.y + plot.h - 22;
  if (plant.wilted) {
    // A drooping brown plant, with a light pill so the label reads on dark soil.
    ctx.strokeStyle = '#6b4a1e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx - 16, baseY - 22, cx - 26, baseY - 8);
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + 14, baseY - 18, cx + 24, baseY - 4);
    ctx.stroke();
    ctx.fillStyle = '#8a6d3b';
    ctx.beginPath();
    ctx.ellipse(cx - 24, baseY - 8, 8, 4, -0.4, 0, Math.PI * 2);
    ctx.ellipse(cx + 22, baseY - 4, 8, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 251, 235, 0.95)';
    roundRect(ctx, cx - 78, plot.y + 4, 156, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#8a2a1e';
    ctx.font = '800 13px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LAYU — klik untuk cabut', cx, plot.y + 16);
    return;
  }
  const ready = isReady(plant);
  if (ready) {
    // A golden halo so ripe crops shout from the cover screenshot.
    const pulse = 1 + Math.sin(time * 3) * 0.08;
    ctx.fillStyle = 'rgba(255, 217, 61, 0.45)';
    ctx.beginPath();
    ctx.arc(cx, baseY - 26, 42 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }
  const s = plant.stage;
  const sway = Math.sin(time * 1.5 + plot.col) * 2;
  if (s === 0) {
    // Seeds: three dots in a little mound.
    ctx.fillStyle = '#3a2a18';
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 2, 34, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (s === 1) {
    // Sprout: two small leaves.
    drawStem(ctx, cx, baseY, 16, sway);
    drawLeaf(ctx, cx - 8, baseY - 14, -0.7, '#69b578');
    drawLeaf(ctx, cx + 8, baseY - 14, 0.7, '#69b578');
    return;
  }
  const height = s === 2 ? 34 : s === 3 ? 48 : 58;
  drawStem(ctx, cx, baseY, height, sway);
  drawLeaf(ctx, cx - 12, baseY - height * 0.5, -0.8, '#4e9a51');
  drawLeaf(ctx, cx + 12, baseY - height * 0.6, 0.8, '#4e9a51');
  if (s === 2) {
    drawLeaf(ctx, cx, baseY - height - 4, 0, '#69b578');
    return;
  }
  drawCropTop(ctx, crop, cx + sway, baseY - height, s, ready, time);
  if (ready) {
    ctx.fillStyle = '#4a3200';
    ctx.font = '800 13px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★ PANEN! ★', cx, plot.y + 16);
  }
}

function drawStem(ctx, x, y, height, sway) {
  ctx.strokeStyle = '#3e7d32';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + sway, y - height / 2, x + sway, y - height);
  ctx.stroke();
}

function drawLeaf(ctx, x, y, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The fruit / flower / head that makes each crop recognisable at every stage. */
function drawCropTop(ctx, crop, x, y, stage, ready, time) {
  const big = stage >= 4;
  const r = big ? 13 : 8;
  if (crop.id === 'tomat') {
    for (const [dx, dy] of [[-14, 4], [12, -2], [0, 10]]) {
      ctx.fillStyle = ready ? '#e5484d' : '#c96a5e';
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.beginPath();
      ctx.arc(x + dx - 3, y + dy - 3, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'wortel') {
    for (const dx of [-12, 0, 12]) {
      ctx.fillStyle = '#f76b15';
      ctx.beginPath();
      ctx.moveTo(x + dx - 6, y + 2);
      ctx.lineTo(x + dx + 6, y + 2);
      ctx.lineTo(x + dx, y + 20);
      ctx.closePath();
      ctx.fill();
    }
  } else if (crop.id === 'bunga') {
    ctx.fillStyle = '#f5d90a';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + time * 0.2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 16, y + Math.sin(a) * 16, 9, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a12';
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'kubis') {
    ctx.fillStyle = '#8ec8a4';
    ctx.beginPath();
    ctx.arc(x, y + 4, r + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bfe3c9';
    ctx.beginPath();
    ctx.arc(x - 3, y + 1, r - 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'labu') {
    ctx.fillStyle = '#e8821e';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, r + 6, r + 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b85c0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x, y + 16);
    ctx.stroke();
  } else if (crop.id === 'cabai') {
    for (const [dx, dy, rot] of [[-12, 2, 0.5], [10, 6, -0.4], [0, 12, 0.1]]) {
      ctx.save();
      ctx.translate(x + dx, y + dy);
      ctx.rotate(rot);
      ctx.fillStyle = ready ? '#c22525' : '#a84a3a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  if (crop.id === 'bunga' && ready) {
    ctx.fillStyle = '#fff3a0';
    ctx.font = '700 11px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
  }
}

/** The pond, with ripples and a "press R" hint. */
export function drawPond(ctx, time) {
  ctx.fillStyle = '#7ec8e8';
  roundRect(ctx, POND.x, POND.y, POND.width, POND.height, 40);
  ctx.fill();
  ctx.strokeStyle = '#2f7fb8';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const yy = POND.y + 24 + i * 24;
    const off = Math.sin(time * 2 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(POND.x + 30 + off, yy);
    ctx.quadraticCurveTo(POND.x + 110, yy + 6, POND.x + 190 - off, yy);
    ctx.stroke();
  }
  ctx.fillStyle = '#123a5c';
  ctx.font = '800 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KOLAM — isi air [R]', POND.x + POND.width / 2, POND.y + POND.height - 12);
}

/** The gardener: straw hat, green overalls, boots, and the watering can in hand. */
export function drawPlayer(ctx, player, time) {
  const { x, y } = player;
  const bob = Math.sin(player.walkPhase) * 2;
  const moving = Math.abs(player.targetX - player.x) > 4 || Math.abs(player.targetY - player.y) > 4;
  // Drawn 1.3x so the gardener reads at a glance next to the beds.
  ctx.save();
  ctx.translate(x, y + 26);
  ctx.scale(1.3, 1.3);
  ctx.translate(-x, -(y + 26));
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + 26, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Boots.
  ctx.fillStyle = '#5a3a22';
  const step = moving ? Math.sin(player.walkPhase) * 5 : 0;
  ctx.fillRect(x - 12, y + 18 + step * 0.3, 10, 8);
  ctx.fillRect(x + 2, y + 18 - step * 0.3, 10, 8);
  // Overalls.
  ctx.fillStyle = '#3e7d32';
  roundRect(ctx, x - 13, y - 6 + bob * 0.3, 26, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd93d';
  ctx.fillRect(x - 13, y + 2 + bob * 0.3, 26, 4);
  // Head + straw hat.
  ctx.fillStyle = '#ffcf9e';
  ctx.beginPath();
  ctx.arc(x, y - 14 + bob * 0.3, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b93c';
  ctx.beginPath();
  ctx.ellipse(x, y - 20 + bob * 0.3, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 9, y - 30 + bob * 0.3, 18, 10);
  // The watering can, held out in front.
  const canX = x + 20 * player.facing;
  const canY = y + 2 + bob * 0.3;
  ctx.fillStyle = '#2f9be8';
  roundRect(ctx, canX - 10, canY - 8, 22, 16, 4);
  ctx.fill();
  ctx.strokeStyle = '#1d6fb0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(canX + 10, canY - 2);
  ctx.lineTo(canX + 22, canY - 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(canX - 10, canY - 6);
  ctx.quadraticCurveTo(canX - 18, canY - 12, canX - 12, canY - 14);
  ctx.stroke();
  ctx.restore();
  // Watering droplets arcing from the spout to the target plot, in world space.
  if (player.watering > 0 && player.waterTarget !== null) {
    const tx = player.waterTarget.x + player.waterTarget.w / 2;
    const ty = player.waterTarget.y + 30;
    const sx = canX + 22;
    const sy = canY - 10;
    for (let i = 0; i < 7; i += 1) {
      const t = ((time * 2 + i / 7) % 1);
      const dx = sx + (tx - sx) * t;
      const dy = sy + (ty - sy) * t + Math.sin(t * Math.PI) * -18;
      ctx.fillStyle = 'rgba(47, 155, 232, 0.9)';
      ctx.beginPath();
      ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(47, 155, 232, 0.5)';
    ctx.beginPath();
    ctx.ellipse(tx, ty + 18, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Floating effects: coin pops, leaves, snow — drawn over the garden. */
export function drawEffects(ctx, fx, time) {
  for (const p of fx) {
    if (p.kind === 'coin') {
      ctx.fillStyle = '#ffd93d';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#8a6d00';
      ctx.font = '800 11px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('¢', p.x, p.y + 4);
    } else if (p.kind === 'leaf') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot + time * 0.5);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (p.kind === 'snow') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = 'rgba(255, 217, 61, 0.9)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
