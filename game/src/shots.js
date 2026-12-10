// Sunny Acres — shots.js: deterministic setups for the maker's screenshots.
// ?shot=start  Day 1, fresh tilled plots, farmer with hoe.
// ?shot=play   Day 9, crops at every stage, chickens fed, market day.
// ?shot=harvest Day 14, ripe pumpkins and tomatoes, basket full.
// ?shot=market Day 12, market open, upgrades bought, coins earned.
// Without ?shot the game starts normally on Day 1.
import { newWorld } from './world.js';

function tillAndPlant(world, col, row, crop, growth, watered) {
  const idx = row * 8 + col;
  const plot = world.plots[idx];
  if (!plot) return;
  plot.tilled = true;
  plot.crop = crop;
  plot.growth = growth;
  plot.watered = watered;
}

export function worldForShot(shot) {
  if (shot === 'start') {
    const w = newWorld(11);
    w.day = 1;
    tillAndPlant(w, 1, 0, 'carrot', 0, true);
    tillAndPlant(w, 2, 0, 'carrot', 0, false);
    tillAndPlant(w, 3, 0, 'tomato', 0.1, true);
    tillAndPlant(w, 1, 1, 'tomato', 0, false);
    w.plots[2 * 8 + 1].tilled = true;
    w.plots[2 * 8 + 2].tilled = true;
    w.cursor = { col: 2, row: 0 };
    w.tool = 'hoe';
    w.message = 'Day 1 — Spring. Till, plant, water, harvest!';
    return w;
  }
  if (shot === 'play') {
    const w = newWorld(22);
    w.day = 9;
    w.coins = 214;
    w.seeds = { carrot: 8, tomato: 6, pumpkin: 4, melon: 0 };
    w.harvest = { carrot: 3, tomato: 2, pumpkin: 0, melon: 0 };
    tillAndPlant(w, 0, 0, 'carrot', 0.1, true);
    tillAndPlant(w, 1, 0, 'carrot', 0.55, true);
    tillAndPlant(w, 2, 0, 'carrot', 1, true);
    tillAndPlant(w, 3, 0, 'tomato', 0.35, true);
    tillAndPlant(w, 4, 0, 'tomato', 0.8, false);
    tillAndPlant(w, 5, 0, 'tomato', 1, true);
    tillAndPlant(w, 0, 1, 'pumpkin', 0.2, true);
    tillAndPlant(w, 1, 1, 'pumpkin', 0.6, true);
    tillAndPlant(w, 2, 1, 'pumpkin', 1, true);
    tillAndPlant(w, 3, 1, 'carrot', 0.9, true);
    tillAndPlant(w, 4, 1, 'tomato', 0.5, true);
    tillAndPlant(w, 5, 1, 'carrot', 0.05, false);
    w.plots[2 * 8 + 0].tilled = true;
    w.plots[2 * 8 + 1].tilled = true;
    w.plots[2 * 8 + 2].tilled = true;
    w.plots[2 * 8 + 3].tilled = true;
    w.chickens[0].fed = true;
    w.chickens[1].eggs = 1;
    w.chickens[2].fed = true;
    w.cursor = { col: 5, row: 0 };
    w.tool = 'harvest';
    w.selectedCrop = 'tomato';
    w.message = 'Day 9 — Summer. Tomatoes are ripe! Harvest with the Sickle (4).';
    return w;
  }
  if (shot === 'harvest') {
    const w = newWorld(33);
    w.day = 14;
    w.coins = 486;
    w.seeds = { carrot: 4, tomato: 2, pumpkin: 6, melon: 0 };
    w.harvest = { carrot: 6, tomato: 5, pumpkin: 4, melon: 0 };
    w.eggs = 3;
    for (let c = 0; c < 6; c++) tillAndPlant(w, c, 0, 'pumpkin', 1, true);
    for (let c = 0; c < 6; c++) tillAndPlant(w, c, 1, 'tomato', 1, true);
    tillAndPlant(w, 0, 2, 'carrot', 1, true);
    tillAndPlant(w, 1, 2, 'carrot', 0.7, true);
    tillAndPlant(w, 2, 2, 'pumpkin', 0.4, true);
    tillAndPlant(w, 3, 2, 'tomato', 0.3, false);
    w.plots[3 * 8 + 0].tilled = true;
    w.plots[3 * 8 + 1].tilled = true;
    w.upgradesOwned = ['plots', 'hoe2'];
    for (let i = 0; i < 8; i++) w.plots.push({ tilled: i < 3, crop: i < 3 ? 'carrot' : null, growth: i < 3 ? 0.5 : 0, watered: true, dryDays: 0, withered: false });
    w.extraRows = 1;
    w.cursor = { col: 2, row: 0 };
    w.tool = 'harvest';
    w.message = 'Day 14 — Summer. A full harvest! Sell it all at the Market (M).';
    return w;
  }
  if (shot === 'market') {
    const w = newWorld(44);
    w.day = 12;
    w.coins = 742;
    w.seeds = { carrot: 10, tomato: 8, pumpkin: 5, melon: 2 };
    w.harvest = { carrot: 4, tomato: 6, pumpkin: 3, melon: 1 };
    w.eggs = 5;
    w.marketOpen = true;
    w.shopOpen = true;
    w.upgradesOwned = ['plots', 'hoe2', 'can2', 'melon'];
    for (let i = 0; i < 8; i++) w.plots.push({ tilled: true, crop: 'tomato', growth: 0.6, watered: true, dryDays: 0, withered: false });
    w.extraRows = 1;
    tillAndPlant(w, 0, 0, 'carrot', 0.4, true);
    tillAndPlant(w, 1, 0, 'tomato', 0.8, true);
    tillAndPlant(w, 2, 0, 'pumpkin', 1, true);
    tillAndPlant(w, 3, 0, 'pumpkin', 0.6, true);
    tillAndPlant(w, 4, 0, 'tomato', 1, true);
    tillAndPlant(w, 0, 1, 'carrot', 1, true);
    tillAndPlant(w, 1, 1, 'tomato', 0.5, true);
    tillAndPlant(w, 2, 1, 'melon', 0.35, true);
    w.chickens[0].eggs = 2;
    w.chickens[1].fed = true;
    w.cursor = { col: 4, row: 0 };
    w.tool = 'water';
    w.selectedCrop = 'melon';
    w.message = 'Day 12 — Market Day! Harvest sells for +25% today.';
    return w;
  }
  return null;
}
