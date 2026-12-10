// Sunny Acres — config.js: every tunable number of the farm in one place.
// Crops trade time against money; seasons change what grows well.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;

export const GRID_COLS = 8;
export const GRID_ROWS = 5;
export const PLOT_W = 86;
export const PLOT_H = 62;
export const FIELD_X = 56;
export const FIELD_Y = 150;

// A day lasts 75 seconds of play; press End Day (N) to sleep early.
export const DAY_SECONDS = 75;
export const DAYS_PER_SEASON = 7;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_COLORS = {
  Spring: '#8fce6e',
  Summer: '#f2c14e',
  Autumn: '#e07b39',
  Winter: '#9fc6e8',
};

// crop: id, name, seed price, sell price, days to mature, stages, season bonus.
export const CROPS = {
  carrot: { name: 'Carrot', seed: 4, sell: 11, days: 2, color: '#e8722a', leaf: '#3f9e4d', bonus: 'Spring' },
  tomato: { name: 'Tomato', seed: 8, sell: 24, days: 3, color: '#d9382b', leaf: '#2f7d3a', bonus: 'Summer' },
  pumpkin: { name: 'Pumpkin', seed: 15, sell: 48, days: 5, color: '#ef7d1a', leaf: '#2e6b34', bonus: 'Autumn' },
  melon: { name: 'Golden Melon', seed: 30, sell: 110, days: 7, color: '#f7c948', leaf: '#1f6b3a', bonus: 'Summer' },
};
export const CROP_ORDER = ['carrot', 'tomato', 'pumpkin', 'melon'];

// Market days (every 4th day) pay 25% more for harvest; rain days water free.
export const MARKET_DAY_EVERY = 4;
export const MARKET_BONUS = 1.25;

export const TOOLS = [
  { id: 'hoe', key: '1', name: 'Hoe', hint: 'Till soil' },
  { id: 'seed', key: '2', name: 'Seeds', hint: 'Plant crop' },
  { id: 'water', key: '3', name: 'Watering Can', hint: 'Water plot' },
  { id: 'harvest', key: '4', name: 'Sickle', hint: 'Harvest crop' },
  { id: 'feed', key: '5', name: 'Feed', hint: 'Feed chickens' },
];

// Upgrades the player buys with coins: new land, better tools, more animals.
export const UPGRADES = [
  { id: 'plots', name: 'New Field Row', cost: 120, desc: '+8 plots of land' },
  { id: 'hoe2', name: 'Copper Hoe', cost: 90, desc: 'Till: whole row at once' },
  { id: 'can2', name: 'Big Watering Can', cost: 80, desc: 'Water: whole row at once' },
  { id: 'coop', name: 'Chicken Coop', cost: 150, desc: '+2 chickens, eggs every day' },
  { id: 'melon', name: 'Golden Melon Seeds', cost: 60, desc: 'Unlock Golden Melon crop' },
];

export const CHICKEN_PRICE = 0; // chickens come from the coop upgrade
export const EGG_SELL = 6;
export const START_COINS = 60;
export const START_SEEDS = { carrot: 6, tomato: 4, pumpkin: 2, melon: 0 };
