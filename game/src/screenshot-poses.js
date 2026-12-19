// Deterministic screenshot poses (?shot=cover|title|play|win): real game
// states frozen at the most readable instant. The cover is the genuine
// mid-flip moment — plane threading the ring exactly on the season boundary.
export const SHOT_POSES = {
  cover: {
    mode: 'play', time: 11.05, seasonFrom: 3, seasonTo: 2, flip: 0.5, // winter -> autumn
    plane: { x: 0, y: 0.08, bank: -0.20, pitch: 0.10, throttle: 0.78, heading: 128 },
    ring: { x: 0, y: 0.10, z: 0, season: 2, radiusPx: 238 },
    score: 12480, combo: 6, ringsDone: 7, ringsTotal: 12, fuel: 74, hull: 92,
  },
  title: {
    mode: 'title', time: 4.2, seasonFrom: 0, seasonTo: 1, flip: 0.68, // spring -> summer
    plane: { x: -0.34, y: -0.05, bank: 0.30, pitch: 0.06, throttle: 0.6, heading: 64 },
    ring: { x: 0.34, y: 0.18, z: 26, season: 1 },
    score: 0, combo: 0, ringsDone: 0, ringsTotal: 12, fuel: 90, hull: 100,
  },
  play: {
    mode: 'play', time: 21.7, seasonFrom: 1, seasonTo: 1, flip: null, // summer storm-light
    plane: { x: -0.18, y: -0.02, bank: 0.42, pitch: 0.14, throttle: 0.84, heading: 207 },
    ring: { x: 0.30, y: 0.22, z: 30, season: 2 },
    hazard: { x: -0.78, y: 0.42, z: 38, kind: 'storm' },
    score: 6850, combo: 4, ringsDone: 5, ringsTotal: 11, fuel: 58, hull: 76,
  },
  win: {
    mode: 'win', time: 8.9, seasonFrom: 2, seasonTo: 3, flip: 0.30, // autumn -> winter
    plane: { x: 0.05, y: -0.10, bank: -0.12, pitch: -0.08, throttle: 0.45, heading: 318 },
    ring: { x: 0.05, y: -0.02, z: 18, season: 3 },
    score: 18920, combo: 9, ringsDone: 12, ringsTotal: 12, fuel: 31, hull: 88,
  },
};
export function shotPoseFromUrl() {
  const name = new URLSearchParams(location.search).get('shot');
  return name && SHOT_POSES[name] ? { name, pose: SHOT_POSES[name] } : null;
}
