// Sunny Acres — input.js: mouse + keyboard. Click a plot to use the
// selected tool on it; click a chicken to feed or collect; keys 1-5 pick
// tools, Q/W/E/R pick the seed crop, N ends the day, M opens the market.
// Right panel (x 1000-1240): seed rows y 190+i*34, Sell All y 340-374,
// upgrade rows y 430+i*44, End Day y 700-744. Chicken yard: x 780-990.
import { CROP_ORDER, CROPS, FIELD_X, FIELD_Y, GRID_COLS, GRID_ROWS, PLOT_H, PLOT_W, UPGRADES } from './config.js';
import { buySeeds, buyUpgrade, endDay, isMature, plotAt, sellAllHarvest, totalPlots } from './world.js';

export function plotFromPoint(world, x, y) {
  const col = Math.floor((x - FIELD_X) / PLOT_W);
  const row = Math.floor((y - FIELD_Y) / PLOT_H);
  if (col < 0 || row < 0 || col >= GRID_COLS) return null;
  const rows = Math.ceil(totalPlots(world) / GRID_COLS);
  if (row >= rows) return null;
  const plot = plotAt(world, col, row);
  if (!plot) return null;
  return { plot, col, row };
}

function applyToolToPlot(world, plot) {
  if (world.tool === 'hoe') {
    if (!plot.tilled) {
      plot.tilled = true;
      plot.withered = false;
      world.message = 'Tilled! Now plant seeds (2).';
    } else {
      world.message = 'Already tilled — plant a seed here.';
    }
  } else if (world.tool === 'seed') {
    if (!plot.tilled) {
      world.message = 'Till the soil first (Hoe, 1).';
    } else if (plot.crop) {
      world.message = 'Something already grows here.';
    } else if (world.seeds[world.selectedCrop] <= 0) {
      world.message = `Out of ${CROPS[world.selectedCrop].name} seeds — buy more at the Market (M).`;
    } else {
      plot.crop = world.selectedCrop;
      plot.growth = 0;
      plot.watered = false;
      plot.dryDays = 0;
      world.seeds[world.selectedCrop] -= 1;
      world.message = `Planted ${CROPS[world.selectedCrop].name}. Water it (3)!`;
    }
  } else if (world.tool === 'water') {
    if (!plot.crop) {
      world.message = 'Nothing planted here to water.';
    } else if (plot.withered) {
      world.message = 'Withered! Till again to clear it.';
      plot.crop = null;
      plot.tilled = false;
    } else {
      plot.watered = true;
      world.message = 'Watered! It will grow overnight.';
    }
  } else if (world.tool === 'harvest') {
    if (isMature(plot)) {
      world.harvest[plot.crop] += 1;
      world.harvestedToday += 1;
      world.message = `Harvested a ${CROPS[plot.crop].name}! Sell it at the Market (M).`;
      // Harvest Rush: the 3rd harvest of the day pays a 10-coin bonus.
      if (world.harvestedToday === 3) {
        world.coins += 10;
        world.message = 'Harvest Rush! 3 crops today — bonus +10 coins!';
      }
      plot.crop = null;
      plot.growth = 0;
      plot.tilled = true;
      plot.watered = false;
    } else if (plot.crop) {
      world.message = 'Not ripe yet — wait for it to grow.';
    } else {
      world.message = 'Nothing to harvest here.';
    }
  }
  world.messageTime = 0;
}

function applyToolRow(world, row) {
  for (let c = 0; c < GRID_COLS; c++) {
    const p = plotAt(world, c, row);
    if (p) applyToolToPlot(world, p);
  }
}

export function handleClick(world, x, y) {
  // Right panel buttons first (only when the market/shop is open).
  if (world.marketOpen && x >= 1000 && x <= 1240) {
    if (y >= 340 && y <= 374) {
      sellAllHarvest(world);
      return;
    }
    for (let i = 0; i < CROP_ORDER.length; i++) {
      const by = 190 + i * 34;
      if (x >= 1120 && y >= by && y <= by + 26) {
        buySeeds(world, CROP_ORDER[i], 5);
        return;
      }
    }
    for (let i = 0; i < UPGRADES.length; i++) {
      const by = 430 + i * 44;
      if (y >= by && y <= by + 36) {
        buyUpgrade(world, UPGRADES[i].id);
        return;
      }
    }
  }
  // End Day button.
  if (x >= 1000 && x <= 1240 && y >= 700 && y <= 744) {
    endDay(world);
    return;
  }
  // Chickens: click to feed (tool 5) or collect an egg.
  for (const ch of world.chickens) {
    if (Math.abs(x - ch.x) < 34 && Math.abs(y - ch.y) < 30) {
      if (ch.eggs > 0) {
        world.eggs += ch.eggs;
        world.message = `Collected ${ch.eggs} egg${ch.eggs > 1 ? 's' : ''} from a chicken!`;
        ch.eggs = 0;
      } else if (!ch.fed) {
        ch.fed = true;
        world.message = 'Chicken fed! It will lay an egg by tomorrow.';
      } else {
        world.message = 'Already fed — it will lay an egg by tomorrow.';
      }
      world.messageTime = 0;
      return;
    }
  }
  const hit = plotFromPoint(world, x, y);
  if (hit) {
    const rowTool = (world.tool === 'hoe' && world.upgradesOwned.includes('hoe2'))
      || (world.tool === 'water' && world.upgradesOwned.includes('can2'));
    if (rowTool) applyToolRow(world, hit.row);
    else applyToolToPlot(world, hit.plot);
  }
}

export function handleKey(world, key) {
  const k = key.toLowerCase();
  if (k >= '1' && k <= '5') {
    world.tool = ['hoe', 'seed', 'water', 'harvest', 'feed'][Number(k) - 1];
    world.message = `Tool: ${world.tool}.`;
    world.messageTime = 0;
  } else if (k === 'q' || k === 'w' || k === 'e' || k === 'r') {
    const idx = ['q', 'w', 'e', 'r'].indexOf(k);
    const crop = CROP_ORDER[idx];
    if (crop === 'melon' && !world.upgradesOwned.includes('melon')) {
      world.message = 'Golden Melon is locked — buy its seeds in the Shop (U).';
    } else {
      world.selectedCrop = crop;
      world.tool = 'seed';
      world.message = `Seeds: ${CROPS[crop].name} (${CROPS[crop].days} days, sells ${CROPS[crop].sell}).`;
    }
    world.messageTime = 0;
  } else if (k === 'n' || k === ' ') {
    endDay(world);
  } else if (k === 'm') {
    world.marketOpen = !world.marketOpen;
    world.shopOpen = world.marketOpen;
    world.message = world.marketOpen ? 'Market open — sell harvest, buy seeds.' : 'Market closed.';
    world.messageTime = 0;
  } else if (k === 'u') {
    world.shopOpen = !world.shopOpen;
    world.marketOpen = world.shopOpen;
    world.message = world.shopOpen ? 'Shop open — upgrades and seeds.' : 'Shop closed.';
    world.messageTime = 0;
  } else if (k === 's') {
    sellAllHarvest(world);
  }
}
