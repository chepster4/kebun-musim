// Kebun Musim — shared constants: canvas, garden layout, crops, seasons.
// One job: the numbers every other module reads. No game logic lives here.

export const VIEW = { width: 1280, height: 800 };

// Garden beds: 4 columns x 3 rows of plots, the hero of the screen.
export const GARDEN = { x: 36, y: 150, cols: 4, rows: 3, plotW: 196, plotH: 128, gapX: 18, gapY: 16 };

// Right-hand panel: seed shop, harvest basket, water tank.
export const PANEL = { x: 936, y: 150, width: 308, height: 560 };

// The pond where the watering can is refilled, bottom-left of the garden.
export const POND = { x: 60, y: 640, width: 220, height: 96 };

// Watering can: capacity and what one watering does to a plot.
export const CAN = { capacity: 100, costPerWater: 25, moisturePerWater: 60 };

// A plot dries a little every night; a crop only grows on a day it was watered.
export const DRY_PER_NIGHT = 15;
export const GROWTH_PER_WATERED_DAY = 1;

// Crops: each pays off on its own schedule and likes its own seasons.
// id, name, days to mature, seed price, sell price, seasons it loves, colour, bonus season.
export const CROPS = [
  { id: 'tomat',    name: 'Tomat Ceria',    days: 2, cost: 5,  sell: 12, seasons: ['Semi', 'Panas'],          color: '#e5484d', bonus: null },
  { id: 'wortel',   name: 'Wortel Jingga',  days: 3, cost: 8,  sell: 20, seasons: ['Semi', 'Panas', 'Gugur'], color: '#f76b15', bonus: null },
  { id: 'bunga',    name: 'Bunga Matahari', days: 3, cost: 10, sell: 25, seasons: ['Semi', 'Panas'],          color: '#f5d90a', bonus: 'Panas' },
  { id: 'kubis',    name: 'Kubis Salju',    days: 3, cost: 12, sell: 30, seasons: ['Dingin', 'Gugur'],        color: '#8ec8a4', bonus: 'Dingin' },
  { id: 'labu',     name: 'Labu Raksasa',   days: 4, cost: 15, sell: 45, seasons: ['Panas', 'Gugur'],         color: '#e8821e', bonus: 'Gugur' },
  { id: 'cabai',    name: 'Cabai Api',      days: 5, cost: 25, sell: 80, seasons: ['Panas'],                 color: '#c22525', bonus: 'Panas' },
];

// Seasons run 5 days each, then the year turns over.
export const SEASONS = [
  { name: 'Semi',   days: 5, sky: '#bfe8c9', ground: '#7fb069', leaf: '#69b578', label: 'Musim Semi' },
  { name: 'Panas',  days: 5, sky: '#ffe9a8', ground: '#a8b545', leaf: '#e8b93c', label: 'Musim Panas' },
  { name: 'Gugur',  days: 5, sky: '#f6c89f', ground: '#b07a45', leaf: '#d97b29', label: 'Musim Gugur' },
  { name: 'Dingin', days: 5, sky: '#d7e6f2', ground: '#cdd9dd', leaf: '#9fc3d8', label: 'Musim Dingin' },
];

export const DAYS_PER_SEASON = 5;
export const START_COINS = 40;
export const START_SEEDS = { tomat: 3, wortel: 2, bunga: 2, kubis: 0, labu: 0, cabai: 0 };

// Growth stages: 0 seed, 1 sprout, 2 growing, 3 almost ripe, 4 ready to harvest.
export const STAGES = ['benih', 'kecambah', 'tumbuh', 'hampir panen', 'SIAP PANEN'];
export const MAX_STAGE = 4;

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function seasonAt(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
