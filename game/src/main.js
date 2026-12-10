// Sunny Acres — main.js: the game loop. Wires the canvas, the clock, the
// mouse and the keyboard together, and ends the day when daylight runs out.
import { CANVAS_H, CANVAS_W, DAY_SECONDS } from './config.js';
import { handleClick, handleKey } from './input.js';
import { drawWorld } from './render.js';
import { worldForShot } from './shots.js';
import { SOUNDS } from './audio.js';
import { endDay, newWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '7');
let world = shot ? worldForShot(shot) || newWorld(seed) : newWorld(seed);
world.cursor = world.cursor || null;

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (CANVAS_W / rect.width),
    y: (event.clientY - rect.top) * (CANVAS_H / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  const col = Math.floor((p.x - 56) / 86);
  const row = Math.floor((p.y - 150) / 62);
  world.cursor = col >= 0 && col < 8 && row >= 0 && row < 6 ? { col, row } : null;
});

canvas.addEventListener('click', (event) => {
  const p = canvasPoint(event);
  const before = world.message;
  handleClick(world, p.x, p.y);
  if (world.message !== before) {
    if (world.tool === 'hoe') SOUNDS.till();
    else if (world.tool === 'seed') SOUNDS.plant();
    else if (world.tool === 'water') SOUNDS.water();
    else if (world.tool === 'harvest') SOUNDS.harvest();
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  const beforeDay = world.day;
  handleKey(world, event.key);
  if (world.day !== beforeDay) SOUNDS.sleep();
  else if (event.key.toLowerCase() === 's') SOUNDS.coin();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  world.dayTime += dt / DAY_SECONDS;
  world.messageTime += dt;
  if (world.dayTime >= 1) {
    endDay(world);
    SOUNDS.sleep();
  }
  // Chickens wander.
  for (const ch of world.chickens) {
    ch.x += ch.dir * dt * 12;
    if (ch.x < 800 || ch.x > 980) ch.dir *= -1;
    ch.peck += dt;
  }
  drawWorld(ctx, world);
  requestAnimationFrame(frame);
}

drawWorld(ctx, world);
requestAnimationFrame(frame);
