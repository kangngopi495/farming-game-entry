// Sunny Acres — render.js: everything the player sees, drawn on one canvas.
// Warm palette, crops that read at a glance: sprout, leaves, buds, fruit.
import { CANVAS_H, CANVAS_W, CROPS, CROP_ORDER, DAYS_PER_SEASON, FIELD_X, FIELD_Y, GRID_COLS, GRID_ROWS, MARKET_DAY_EVERY, PLOT_H, PLOT_W, SEASON_COLORS, SEASONS, TOOLS, UPGRADES } from './config.js';
import { dayInSeason, isMarketDay, isMature, seasonOf, sellPrice, stageOf, totalPlots } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align, bold) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawBackground(ctx, world) {
  const season = seasonOf(world.day);
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  if (world.dayTime > 0.8) {
    sky.addColorStop(0, '#2c3e6b');
    sky.addColorStop(1, '#e8915a');
  } else {
    sky.addColorStop(0, '#aee2ff');
    sky.addColorStop(1, '#fff3c4');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Sun / moon.
  ctx.fillStyle = world.dayTime > 0.8 ? '#f5f0dc' : '#ffd94d';
  ctx.beginPath();
  ctx.arc(1005, 55, 28, 0, Math.PI * 2);
  ctx.fill();
  // Rolling hills and the farmhouse.
  ctx.fillStyle = season === 'Winter' ? '#dfe9ef' : '#7ec850';
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(320, 90, 700, 150);
  ctx.quadraticCurveTo(1000, 200, CANVAS_W, 140);
  ctx.lineTo(CANVAS_W, CANVAS_H);
  ctx.lineTo(0, CANVAS_H);
  ctx.closePath();
  ctx.fill();
  drawFarmhouse(ctx, 1080, 96);
  // Fence around the chicken yard.
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.strokeRect(780, 540, 200, 160);
  ctx.beginPath();
  ctx.moveTo(780, 590);
  ctx.lineTo(980, 590);
  ctx.moveTo(780, 640);
  ctx.lineTo(980, 640);
  ctx.stroke();
  text(ctx, 'CHICKEN YARD — click a chicken', 880, 522, 12, '#5a3a1a', 'center', true);
}

function drawFarmhouse(ctx, x, y) {
  ctx.fillStyle = '#c65a3c';
  ctx.fillRect(x, y, 120, 70);
  ctx.fillStyle = '#7a2e1d';
  ctx.beginPath();
  ctx.moveTo(x - 10, y);
  ctx.lineTo(x + 60, y - 34);
  ctx.lineTo(x + 130, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x + 16, y + 18, 22, 22);
  ctx.fillRect(x + 82, y + 18, 22, 22);
  ctx.fillStyle = '#5a2e16';
  ctx.fillRect(x + 50, y + 30, 20, 40);
}

function drawCrop(ctx, plot, cx, cy) {
  const crop = CROPS[plot.crop];
  const stage = stageOf(plot);
  if (stage === -1) {
    ctx.strokeStyle = '#6b5a44';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 8);
    ctx.lineTo(cx + 10, cy - 12);
    ctx.moveTo(cx + 10, cy + 8);
    ctx.lineTo(cx - 10, cy - 12);
    ctx.stroke();
    text(ctx, 'withered', cx, cy + 22, 10, '#6b5a44', 'center');
    return;
  }
  if (stage === 0) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 6);
    ctx.quadraticCurveTo(cx - 8, cy - 6, cx - 12, cy - 12);
    ctx.moveTo(cx, cy + 6);
    ctx.quadraticCurveTo(cx + 8, cy - 6, cx + 12, cy - 12);
    ctx.stroke();
  } else if (stage === 1) {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 4, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx - 8, cy + 4, 10, 6, -0.4, 0, Math.PI * 2);
    ctx.ellipse(cx + 8, cy + 4, 10, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 2) {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 6, 20, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8d6';
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy - 12, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 2, 22, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.color;
    if (plot.crop === 'carrot') {
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx - 6, cy + 2);
        ctx.lineTo(cx + dx + 6, cy + 2);
        ctx.lineTo(cx + dx, cy + 16);
        ctx.closePath();
        ctx.fill();
      }
    } else if (plot.crop === 'pumpkin' || plot.crop === 'melon') {
      ctx.beginPath();
      ctx.arc(cx - 8, cy + 6, 11, 0, Math.PI * 2);
      ctx.arc(cx + 9, cy + 8, 10, 0, Math.PI * 2);
      ctx.fill();
    } else {
      for (const [dx, dy] of [[-11, 4], [2, -2], [11, 6]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (isMature(plot)) {
      ctx.fillStyle = '#ffd94d';
      rr(ctx, cx - 25, cy - 30, 50, 15, 7);
      ctx.fill();
      text(ctx, 'READY', cx, cy - 22, 10, '#8a6d00', 'center', true);
    }
  }
}

function drawScarecrow(ctx) {
  // The old scarecrow guards the field's corner — it keeps crows off.
  const x = 762;
  const y = 470;
  ctx.strokeStyle = '#7a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y - 44);
  ctx.lineTo(x, y + 6);
  ctx.moveTo(x - 22, y - 28);
  ctx.lineTo(x + 22, y - 28);
  ctx.stroke();
  ctx.fillStyle = '#c65a3c';
  ctx.beginPath();
  ctx.arc(x, y - 52, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c33c';
  ctx.beginPath();
  ctx.ellipse(x, y - 60, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b6fd4';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 28);
  ctx.lineTo(x + 22, y - 28);
  ctx.lineTo(x + 12, y - 2);
  ctx.lineTo(x - 12, y - 2);
  ctx.closePath();
  ctx.fill();
  text(ctx, 'Scarecrow', x, y + 20, 10, '#3d2c14', 'center', true);
}

function drawField(ctx, world) {
  const rows = Math.ceil(totalPlots(world) / GRID_COLS);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const idx = r * GRID_COLS + c;
      const plot = world.plots[idx];
      if (!plot) continue;
      const x = FIELD_X + c * PLOT_W;
      const y = FIELD_Y + r * PLOT_H;
      ctx.fillStyle = plot.tilled ? (plot.watered ? '#5d3a1e' : '#7a4f27') : '#9ccb6a';
      rr(ctx, x + 3, y + 3, PLOT_W - 6, PLOT_H - 6, 8);
      ctx.fill();
      if (plot.tilled) {
        ctx.strokeStyle = 'rgba(0,0,0,0.25)';
        ctx.lineWidth = 2;
        for (let i = 1; i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(x + 8, y + i * 14);
          ctx.lineTo(x + PLOT_W - 8, y + i * 14);
          ctx.stroke();
        }
      }
      if (plot.crop) drawCrop(ctx, plot, x + PLOT_W / 2, y + PLOT_H / 2 + 4);
      if (world.cursor && world.cursor.col === c && world.cursor.row === r) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        rr(ctx, x + 2, y + 2, PLOT_W - 4, PLOT_H - 4, 8);
        ctx.stroke();
      }
    }
  }
  text(ctx, 'FIELD — click a plot to use your tool', FIELD_X + 4, FIELD_Y - 8, 12, '#3d2c14', 'left', true);
}

function drawFarmer(ctx, world) {
  const cx = world.cursor
    ? FIELD_X + world.cursor.col * PLOT_W + PLOT_W / 2
    : FIELD_X + 40;
  const cy = world.cursor
    ? FIELD_Y + world.cursor.row * PLOT_H + PLOT_H - 6
    : FIELD_Y + GRID_ROWS * PLOT_H - 6;
  // Farmer: straw hat, blue overalls, holding the selected tool.
  ctx.fillStyle = '#3b6fd4';
  rr(ctx, cx - 13, cy - 34, 26, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#f2c29b';
  ctx.beginPath();
  ctx.arc(cx, cy - 44, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c33c';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 52, 19, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 8, cy - 62, 16, 10);
  ctx.strokeStyle = '#7a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + 13, cy - 30);
  ctx.lineTo(cx + 30, cy - 52);
  ctx.stroke();
  if (world.tool === 'hoe') {
    ctx.strokeStyle = '#9aa0a6';
    ctx.beginPath();
    ctx.moveTo(cx + 30, cy - 52);
    ctx.lineTo(cx + 38, cy - 44);
    ctx.stroke();
  } else if (world.tool === 'water') {
    ctx.fillStyle = '#4aa3df';
    rr(ctx, cx + 26, cy - 52, 16, 12, 3);
    ctx.fill();
    ctx.fillStyle = '#7cc4f2';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(cx + 46 + i * 3, cy - 38 + i * 4, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (world.tool === 'seed') {
    ctx.fillStyle = CROPS[world.selectedCrop].color;
    ctx.beginPath();
    ctx.arc(cx + 32, cy - 50, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (world.tool === 'harvest') {
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx + 32, cy - 48, 9, Math.PI * 0.9, Math.PI * 1.9);
    ctx.stroke();
  }
}

function drawChicken(ctx, ch) {
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(ch.x, ch.y, 16, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ch.x + 13 * ch.dir, ch.y - 10, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8543f';
  ctx.beginPath();
  ctx.arc(ch.x + 13 * ch.dir, ch.y - 17, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a007';
  ctx.beginPath();
  ctx.moveTo(ch.x + 20 * ch.dir, ch.y - 10);
  ctx.lineTo(ch.x + 26 * ch.dir, ch.y - 7);
  ctx.lineTo(ch.x + 20 * ch.dir, ch.y - 6);
  ctx.closePath();
  ctx.fill();
  if (ch.eggs > 0) {
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath();
    ctx.ellipse(ch.x - 20, ch.y + 8, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    const labelY = ch.y < 590 ? ch.y + 26 : ch.y - 28;
    text(ctx, `${ch.eggs} egg${ch.eggs > 1 ? 's' : ''}!`, ch.x, labelY, 11, '#8a6d00', 'center', true);
  }
  if (ch.fed) text(ctx, 'fed ♥', ch.x, ch.y - 28, 11, '#c0392b', 'center', true);
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = 'rgba(60,40,10,0.85)';
  ctx.fillRect(0, 0, CANVAS_W, 56);
  text(ctx, '☀ SUNNY ACRES', 20, 28, 24, '#ffe9a8', 'left', true);
  const season = seasonOf(world.day);
  text(ctx, `Day ${world.day}  •  ${season} ${dayInSeason(world.day)}/${DAYS_PER_SEASON}`, 330, 28, 20, '#ffffff', 'left', true);
  text(ctx, `🪙 ${world.coins} coins`, 640, 28, 20, '#ffd94d', 'left', true);
  if (isMarketDay(world.day)) text(ctx, '★ MARKET DAY +25% ★', 820, 28, 18, '#ffd94d', 'left', true);
  if (world.rain) text(ctx, '🌧 Rain — crops watered free', 820, 28, 18, '#9fc6e8', 'left', true);
  // Day progress bar.
  ctx.fillStyle = '#3d2c14';
  ctx.fillRect(1060, 20, 180, 14);
  ctx.fillStyle = SEASON_COLORS[season];
  ctx.fillRect(1060, 20, 180 * Math.min(1, world.dayTime), 14);
  text(ctx, 'daylight', 1150, 46, 10, '#ffffff', 'center');
}

function drawCalendar(ctx, world) {
  text(ctx, 'CALENDAR — 28-day year, market every 4th day', 56, 66, 13, '#3d2c14', 'left', true);
  for (let d = 1; d <= 28; d++) {
    const x = 56 + (d - 1) * 25;
    const season = SEASONS[Math.floor((d - 1) / DAYS_PER_SEASON) % 4];
    ctx.fillStyle = SEASON_COLORS[season];
    rr(ctx, x, 78, 22, 22, 4);
    ctx.fill();
    if (d === world.day) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      rr(ctx, x - 1, 77, 24, 24, 4);
      ctx.stroke();
    }
    text(ctx, String(d), x + 11, 89, 11, '#3d2c14', 'center', true);
    if (d % MARKET_DAY_EVERY === 0) text(ctx, '★', x + 11, 72, 9, '#8a6d00', 'center', true);
  }
  text(ctx, 'Seasons change what grows fast!', 780, 89, 12, '#3d2c14', 'left');
}

function drawToolbelt(ctx, world) {
  text(ctx, 'TOOLS — click or press 1-5', 56, 540, 13, '#3d2c14', 'left', true);
  TOOLS.forEach((tool, i) => {
    const x = 56 + i * 132;
    const selected = world.tool === tool.id;
    ctx.fillStyle = selected ? '#ffd94d' : '#fff8e0';
    rr(ctx, x, 552, 124, 52, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#8a6d00' : '#c9a86a';
    ctx.lineWidth = selected ? 3 : 1;
    rr(ctx, x, 552, 124, 52, 8);
    ctx.stroke();
    text(ctx, `${tool.key} · ${tool.name}`, x + 62, 570, 14, '#3d2c14', 'center', true);
    text(ctx, tool.hint, x + 62, 590, 11, '#7a5a2b', 'center');
  });
  text(ctx, `Seeds: Q Carrot · W Tomato · E Pumpkin · R Golden Melon (now: ${CROPS[world.selectedCrop].name})`, 56, 626, 13, '#3d2c14', 'left', true);
}

function drawInventory(ctx, world) {
  text(ctx, 'INVENTORY', 56, 656, 13, '#3d2c14', 'left', true);
  let x = 56;
  for (const id of CROP_ORDER) {
    ctx.fillStyle = '#fff8e0';
    rr(ctx, x, 668, 150, 44, 8);
    ctx.fill();
    ctx.fillStyle = CROPS[id].color;
    ctx.beginPath();
    ctx.arc(x + 18, 690, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${CROPS[id].name}`, x + 34, 682, 13, '#3d2c14', 'left', true);
    text(ctx, `seeds ${world.seeds[id]} · harv ${world.harvest[id]} · ${sellPrice(world, id)}c`, x + 34, 700, 10, '#7a5a2b', 'left');
    x += 158;
  }
  ctx.fillStyle = '#fff8e0';
  rr(ctx, x, 668, 110, 44, 8);
  ctx.fill();
  text(ctx, `🥚 eggs ${world.eggs}`, x + 55, 690, 13, '#3d2c14', 'center', true);
  text(ctx, 'N End Day · M Market · S Sell all', 56, 736, 13, '#3d2c14', 'left', true);
}

function drawMarketPanel(ctx, world) {
  ctx.fillStyle = 'rgba(255,248,224,0.95)';
  rr(ctx, 1000, 150, 240, 530, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  rr(ctx, 1000, 150, 240, 530, 10);
  ctx.stroke();
  text(ctx, 'MARKET & SHOP', 1120, 172, 16, '#3d2c14', 'center', true);
  if (!world.marketOpen) {
    text(ctx, 'Press M to open the', 1120, 210, 14, '#7a5a2b', 'center');
    text(ctx, 'market: sell harvest,', 1120, 230, 14, '#7a5a2b', 'center');
    text(ctx, 'buy seeds & upgrades.', 1120, 250, 14, '#7a5a2b', 'center');
    text(ctx, 'Upgrades', 1120, 300, 14, '#3d2c14', 'center', true);
    UPGRADES.forEach((up, i) => {
      const owned = world.upgradesOwned.includes(up.id);
      text(ctx, `${owned ? '✓' : '○'} ${up.name} — ${up.cost}c`, 1016, 326 + i * 30, 12, owned ? '#2f7d3a' : '#3d2c14', 'left');
      text(ctx, up.desc, 1016, 342 + i * 30, 10, '#7a5a2b', 'left');
    });
    text(ctx, 'Goal: grow, sell, upgrade —', 1120, 496, 12, '#7a5a2b', 'center');
    text(ctx, 'reach 1,000 coins to win', 1120, 514, 12, '#7a5a2b', 'center');
    text(ctx, 'the season!', 1120, 532, 12, '#7a5a2b', 'center');
  } else {
    text(ctx, 'Buy seeds (pack of 5)', 1016, 196, 12, '#3d2c14', 'left', true);
    CROP_ORDER.forEach((id, i) => {
      const y = 200 + i * 34;
      text(ctx, CROPS[id].name, 1016, y + 13, 13, '#3d2c14', 'left');
      ctx.fillStyle = '#ffd94d';
      rr(ctx, 1120, y, 104, 26, 6);
      ctx.fill();
      text(ctx, `BUY 5 · ${CROPS[id].seed * 5}c`, 1172, y + 13, 11, '#3d2c14', 'center', true);
    });
    ctx.fillStyle = '#2f7d3a';
    rr(ctx, 1000, 340, 240, 34, 8);
    ctx.fill();
    text(ctx, 'SELL ALL HARVEST', 1120, 357, 14, '#fff', 'center', true);
    text(ctx, `Sold today: ${world.soldToday}c · Harvested: ${world.harvestedToday}`, 1120, 392, 11, '#7a5a2b', 'center');
    text(ctx, 'Upgrades — click to buy', 1016, 420, 12, '#3d2c14', 'left', true);
    UPGRADES.forEach((up, i) => {
      const y = 430 + i * 44;
      const owned = world.upgradesOwned.includes(up.id);
      ctx.fillStyle = owned ? '#d9ead3' : '#fff';
      rr(ctx, 1000, y, 240, 36, 6);
      ctx.fill();
      text(ctx, `${owned ? '✓ OWNED' : `${up.cost}c`} ${up.name}`, 1010, y + 12, 12, '#3d2c14', 'left', true);
      text(ctx, up.desc, 1010, y + 27, 10, '#7a5a2b', 'left');
    });
  }
  ctx.fillStyle = '#2f7d3a';
  rr(ctx, 1000, 700, 240, 44, 8);
  ctx.fill();
  text(ctx, '🌙 END DAY (N)', 1120, 722, 16, '#fff', 'center', true);
}

function drawMessage(ctx, world) {
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  rr(ctx, 56, 106, 688, 24, 6);
  ctx.fill();
  text(ctx, world.message, 66, 118, 13, '#3d2c14', 'left');
}

function drawRain(ctx, world) {
  if (!world.rain) return;
  ctx.strokeStyle = 'rgba(120,160,220,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = (i * 97) % CANVAS_W;
    const y = (i * 61 + world.dayTime * 200) % CANVAS_H;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
    ctx.stroke();
  }
}

export function drawWorld(ctx, world) {
  drawBackground(ctx, world);
  drawTopBar(ctx, world);
  drawCalendar(ctx, world);
  drawMessage(ctx, world);
  drawField(ctx, world);
  drawScarecrow(ctx);
  drawFarmer(ctx, world);
  for (const ch of world.chickens) drawChicken(ctx, ch);
  drawToolbelt(ctx, world);
  drawInventory(ctx, world);
  drawMarketPanel(ctx, world);
  drawRain(ctx, world);
  if (world.coins >= 1000) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    text(ctx, '🏆 SEASON CHAMPION! 1,000 coins!', CANVAS_W / 2, 360, 44, '#ffd94d', 'center', true);
    text(ctx, `You did it on Day ${world.day} — press N to keep farming.`, CANVAS_W / 2, 410, 20, '#fff', 'center');
  }
}
