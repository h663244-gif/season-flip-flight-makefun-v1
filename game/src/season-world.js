// Season definitions: every ring flips the world to the next season, and each
// season bends the flight physics in a different, readable way.
export const SEASONS = [
  {
    id: 'spring', name: 'SPRING', icon: '❀', verb: 'BLOSSOM RAIN',
    skyTop: '#3a7bd5', skyMid: '#7ec8f7', skyLow: '#ffe3f1', sun: '#fff3b0',
    far: '#8fb8d8', mid: '#5d9e7a', near: '#2e7d4f', ground: '#3fae62', groundDark: '#22703f',
    ocean: '#1b7fae', oceanLight: '#7fe3ff', accent: '#ff7eb6', ring: '#ff5fa2', particle: '#ffd7ea',
    physics: { drag: 0.82, lift: 0.0, gust: 0.0, slip: 1.0, label: 'rain drag — throttle up' },
  },
  {
    id: 'summer', name: 'SUMMER', icon: '☀', verb: 'STORM-LIGHT',
    skyTop: '#1b4f9c', skyMid: '#2e9be6', skyLow: '#c8f7ff', sun: '#fff7ae',
    far: '#6fa8c9', mid: '#3f8f5f', near: '#1f6b3a', ground: '#2fae4e', groundDark: '#176b31',
    ocean: '#0b6fa8', oceanLight: '#8ff2ff', accent: '#ffd23f', ring: '#ffb703', particle: '#fff3a0',
    physics: { drag: 1.0, lift: 0.55, gust: 0.0, slip: 1.0, label: 'thermals lift you' },
  },
  {
    id: 'autumn', name: 'AUTUMN', icon: '🍂', verb: 'EMBER FALL',
    skyTop: '#5b2a86', skyMid: '#e0653a', skyLow: '#ffd29d', sun: '#ffe8a3',
    far: '#a05a7a', mid: '#b85c2e', near: '#8a3b1c', ground: '#d97b2f', groundDark: '#9c4a16',
    ocean: '#2a5d8f', oceanLight: '#ffb37a', accent: '#ff8c42', ring: '#ff6b1a', particle: '#ffb37a',
    physics: { drag: 0.95, lift: 0.0, gust: 0.9, slip: 1.05, label: 'leaf-gusts shove you sideways' },
  },
  {
    id: 'winter', name: 'WINTER', icon: '❄', verb: 'ICE CROSSWIND',
    skyTop: '#274b8f', skyMid: '#7fb2e5', skyLow: '#eaf6ff', sun: '#ffffff',
    far: '#b9d4ee', mid: '#8fb6d9', near: '#5d86b3', ground: '#eef7ff', groundDark: '#b9d4ee',
    ocean: '#155e8a', oceanLight: '#cfeeff', accent: '#7fe3ff', ring: '#38c8ff', particle: '#ffffff',
    physics: { drag: 0.9, lift: -0.15, gust: 0.55, slip: 1.45, label: 'ice crosswind — slippery controls' },
  },
];
export const nextSeasonIndex = (i) => (i + 1) % SEASONS.length;

// Deterministic PRNG so routes, terrain and screenshot poses are reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function lerp(a, b, t) { return a + (b - a) * t; }
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mixHex(h1, h2, t) {
  const a = hexRgb(h1), b = hexRgb(h2);
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}
