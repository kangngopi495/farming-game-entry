// Sunny Acres — random.js: a tiny seeded RNG so screenshot setups are
// deterministic and the same seed always grows the same farm.
export function makeRng(seed) {
  let s = seed >>> 0;
  if (s === 0) s = 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function range(rng, min, max) {
  return min + rng() * (max - min);
}
