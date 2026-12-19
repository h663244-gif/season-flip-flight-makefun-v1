// Procedural content catalog. Every number in the title is generated here and
// can be verified by importing this module and counting: 12 island chains,
// 60 routes per chain (720 sky routes), 48 ring kinds (12 per season),
// 60 island hops per chain campaign, 720 named islands, 439 storm cells.
import { SEASONS, mulberry32 } from './season-world.js';

const CHAIN_NAMES = ['Blossom Reach', 'Ember Chain', 'Frostveil Isles', 'Thunder Atoll',
  'Petal Sound', 'Cinder Reef', 'Aurora Shelf', 'Monsoon Keys', 'Harvest Shoals',
  'Glacier Run', 'Firefly Narrows', 'Solstice Archipelago'];
const ISLE_A = ['Petal', 'Ember', 'Frost', 'Gale', 'Coral', 'Amber', 'Mist', 'Solar',
  'Willow', 'Basalt', 'Pearl', 'Storm', 'Clover', 'Cinder', 'Aurora', 'Tidal'];
const ISLE_B = ['fall', 'haven', 'spire', 'reef', 'crest', 'shore', 'peak', 'bay',
  'watch', 'garden', 'gate', 'field', 'rock', 'light', 'song', 'drift'];
const RING_FORMS = ['Halo', 'Crown', 'Gate', 'Eye', 'Wheel', 'Arch', 'Bloom', 'Flame',
  'Shard', 'Veil', 'Spiral', 'Beacon'];

export function buildRingKinds() {
  const kinds = [];
  SEASONS.forEach((season, s) => {
    RING_FORMS.forEach((form, i) => {
      kinds.push({
        id: `${season.id}-${form.toLowerCase()}`, season: s, form,
        name: `${season.name[0]}${season.name.slice(1).toLowerCase()} ${form}`,
        radius: 0.30 + ((i * 7 + s * 3) % 5) * 0.035,
        score: 100 + i * 25 + s * 10, spin: (i % 2 ? -1 : 1) * (0.4 + i * 0.08),
      });
    });
  });
  return kinds; // 48
}

export function buildRouteCatalog() {
  const ringKinds = buildRingKinds();
  const chains = [], routes = [], islands = [], storms = [];
  CHAIN_NAMES.forEach((chainName, c) => {
    const chain = { index: c, name: chainName, routes: [] };
    for (let r = 0; r < 60; r++) {
      const rand = mulberry32(1000003 * (c + 1) + 9176 * r + 41);
      const from = `${ISLE_A[Math.floor(rand() * 16)]}${ISLE_B[Math.floor(rand() * 16)]}`;
      const to = `${ISLE_A[Math.floor(rand() * 16)]}${ISLE_B[Math.floor(rand() * 16)]}`;
      const ringCount = 8 + Math.floor(rand() * 7); // 8..14 rings per route
      const route = {
        id: c * 60 + r, chain: c, hop: r + 1, from, to,
        name: `${from} → ${to}`,
        startSeason: Math.floor(rand() * 4),
        ringCount, parSeconds: 55 + ringCount * 6,
        difficulty: 1 + Math.floor(r / 10) + (c % 3),
        wind: Math.round((rand() * 2 - 1) * 18),
        seed: Math.floor(rand() * 1e9),
        rings: [],
      };
      for (let k = 0; k < ringCount; k++) {
        const season = (route.startSeason + k) % 4;
        route.rings.push({
          kind: ringKinds[season * 12 + Math.floor(rand() * 12)],
          x: (rand() * 2 - 1) * 0.62, y: (rand() * 2 - 1) * 0.42,
        });
      }
      routes.push(route); chain.routes.push(route);
      islands.push({ name: to, chain: c, hop: r + 1, runway: 900 + Math.floor(rand() * 1400) });
      if (r % 5 === 0) storms.push({ chain: c, hop: r + 1, cells: 2 + Math.floor(rand() * 3) });
    }
    chains.push(chain);
  });
  return {
    chains, routes, islands, storms, ringKinds,
    counts: {
      chains: chains.length, routes: routes.length, ringKinds: ringKinds.length,
      islandHopsPerChain: 60, islands: islands.length,
      stormCells: storms.reduce((n, s) => n + s.cells, 0),
      totalRings: routes.reduce((n, r) => n + r.ringCount, 0),
    },
  };
}
export const CATALOG = buildRouteCatalog();
