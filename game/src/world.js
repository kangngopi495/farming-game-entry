// Sunny Acres — world.js: the farm state. Plots, crops, chickens, the
// player's coins and seeds, the day/season calendar, and the day loop.
import { CANVAS_W, CHICKEN_PRICE, CROPS, CROP_ORDER, DAYS_PER_SEASON, EGG_SELL, GRID_COLS, GRID_ROWS, MARKET_BONUS, MARKET_DAY_EVERY, SEASONS, START_COINS, START_SEEDS, UPGRADES } from './config.js';
import { makeRng, range } from './random.js';

export function newPlot() {
  return { tilled: false, crop: null, growth: 0, watered: false, dryDays: 0, withered: false };
}

export function newChicken(id, rng) {
  return {
    id,
    x: range(rng, 800, 970),
    y: range(rng, 560, 690),
    dir: rng() > 0.5 ? 1 : -1,
    fed: false,
    eggs: 0,
    peck: 0,
  };
}

export function newWorld(seed) {
  const rng = makeRng(seed);
  const plots = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) plots.push(newPlot());
  }
  return {
    seed,
    day: 1,
    dayTime: 0, // seconds into the current day
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { carrot: 0, tomato: 0, pumpkin: 0, melon: 0 },
    eggs: 0,
    plots,
    extraRows: 0,
    chickens: [newChicken(0, rng), newChicken(1, rng), newChicken(2, rng)],
    upgradesOwned: [],
    selectedCrop: 'carrot',
    tool: 'hoe',
    message: 'Welcome to Sunny Acres! Till a plot with the Hoe (1).',
    messageTime: 0,
    soldToday: 0,
    harvestedToday: 0,
    rain: false,
    marketOpen: false,
    shopOpen: false,
    log: ['Day 1 — Spring. The soil is waiting.'],
  };
}

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % 4];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function isMarketDay(day) {
  return day % MARKET_DAY_EVERY === 0;
}

export function seasonIndex(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % 4;
}

// Growth: a watered crop grows one stage-step per day; its bonus season
// grows twice as fast, winter halves growth. Dry plots stall and wither
// after two dry days in a row.
export function growthPerDay(world, plot) {
  if (!plot.crop || plot.withered) return 0;
  const crop = CROPS[plot.crop];
  let rate = plot.watered ? 1 : 0;
  if (seasonOf(world.day) === crop.bonus) rate *= 2;
  if (seasonOf(world.day) === 'Winter') rate *= 0.5;
  if (world.rain) rate += 0.5;
  return rate / crop.days;
}

export function isMature(plot) {
  return plot.crop !== null && !plot.withered && plot.growth >= 1;
}

export function stageOf(plot) {
  if (!plot.crop) return 0;
  if (plot.withered) return -1;
  if (plot.growth >= 1) return 3;
  if (plot.growth >= 0.66) return 2;
  if (plot.growth >= 0.3) return 1;
  return 0;
}

export function sellPrice(world, cropId) {
  const base = CROPS[cropId].sell;
  return isMarketDay(world.day) ? Math.round(base * MARKET_BONUS) : base;
}

export function plotAt(world, col, row) {
  const cols = GRID_COLS;
  const idx = row * cols + col;
  return idx < world.plots.length ? world.plots[idx] : null;
}

export function totalPlots(world) {
  return GRID_ROWS * GRID_COLS + world.extraRows * GRID_COLS;
}

export function endDay(world) {
  const rng = makeRng(world.seed + world.day * 97);
  world.rain = rng() < 0.18;
  for (const plot of world.plots) {
    if (!plot.crop || plot.withered) continue;
    if (world.rain) plot.watered = true;
    const g = growthPerDay(world, plot);
    if (g > 0) {
      plot.growth = Math.min(1, plot.growth + g);
      plot.dryDays = 0;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= 2) plot.withered = true;
    }
    plot.watered = false;
  }
  for (const ch of world.chickens) {
    if (ch.fed) {
      ch.eggs += 1;
      world.eggs += 1;
      ch.fed = false;
    }
    ch.x += (rng() - 0.5) * 30;
    ch.x = Math.max(800, Math.min(980, ch.x));
  }
  world.day += 1;
  world.dayTime = 0;
  world.soldToday = 0;
  world.harvestedToday = 0;
  const season = seasonOf(world.day);
  world.log.push(`Day ${world.day} — ${season}${world.rain ? ' (rain! crops watered free)' : ''}.`);
  if (world.log.length > 6) world.log.shift();
  world.message = world.rain
    ? `Day ${world.day}: rain watered every crop for free!`
    : `Day ${world.day} — ${season}. Water your crops!`;
  world.messageTime = 0;
}

export function sellAllHarvest(world) {
  let earned = 0;
  for (const id of CROP_ORDER) {
    earned += world.harvest[id] * sellPrice(world, id);
    world.harvest[id] = 0;
  }
  earned += world.eggs * EGG_SELL;
  world.eggs = 0;
  world.coins += earned;
  world.soldToday += earned;
  world.message = earned > 0
    ? `Sold everything for ${earned} coins!${isMarketDay(world.day) ? ' Market day bonus!' : ''}`
    : 'Nothing to sell yet — harvest a ripe crop first.';
  world.messageTime = 0;
  return earned;
}

export function buyUpgrade(world, upgradeId) {
  const up = UPGRADES.find((u) => u.id === upgradeId);
  if (!up || world.upgradesOwned.includes(upgradeId)) return false;
  if (world.coins < up.cost) {
    world.message = `Not enough coins for ${up.name} (${up.cost}). Sell harvest first!`;
    world.messageTime = 0;
    return false;
  }
  world.coins -= up.cost;
  world.upgradesOwned.push(upgradeId);
  if (upgradeId === 'plots') {
    for (let i = 0; i < GRID_COLS; i++) world.plots.push(newPlot());
    world.extraRows += 1;
  }
  if (upgradeId === 'coop') {
    const rng = makeRng(world.seed + world.day);
    world.chickens.push(newChicken(world.chickens.length, rng));
    world.chickens.push(newChicken(world.chickens.length + 1, rng));
  }
  world.message = `Bought ${up.name}! ${up.desc}.`;
  world.messageTime = 0;
  return true;
}

export function buySeeds(world, cropId, n) {
  const cost = CROPS[cropId].seed * n;
  if (world.coins < cost) {
    world.message = `Not enough coins for ${n} ${CROPS[cropId].name} seeds.`;
    world.messageTime = 0;
    return false;
  }
  world.coins -= cost;
  world.seeds[cropId] += n;
  world.message = `Bought ${n} ${CROPS[cropId].name} seeds for ${cost} coins.`;
  world.messageTime = 0;
  return true;
}
