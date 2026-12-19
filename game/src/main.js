// Season-Flip Flight: every ring you fly through FLIPS the season — and the
// new season's weather bends your flight physics until the next ring.
import { SEASONS, nextSeasonIndex, clamp, mulberry32 } from './season-world.js';
import { CATALOG } from './route-catalog.js';
import { createPlaneState, stepPlane, planeInstruments, ringPassed } from './flight-physics.js';
import { drawWorld, drawSeasonRing } from './terrain-render.js';
import { drawPlane, drawTrailRibbons } from './plane-render.js';
import { drawTopHud, drawSeasonBanner, drawInstrumentPanel, drawCentreMessage } from './hud-instruments.js';
import { FlightAudio } from './audio-synth.js';
import { FlightInput } from './input-controls.js';
import { shotPoseFromUrl } from './screenshot-poses.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const audio = new FlightAudio();
const shot = shotPoseFromUrl();

const game = {
  mode: 'title', time: 0, chain: 0, routeIndex: 0, route: null,
  plane: createPlaneState(), season: 0, seasonFrom: 0, flip: null, flipT: 0,
  ring: null, ringQueue: [], hazard: null, landing: false,
  score: 0, combo: 0, bestCombo: 0, ringsDone: 0, fuel: 90, fuelMax: 90, hull: 100,
  crashT: 0, message: '', messageT: 0, paused: false, help: false, muted: false,
  seed: 20261219, poseRingPx: null,
};
function startRoute(chain, hop) {
  const route = CATALOG.chains[chain].routes[hop % 60];
  game.route = route; game.chain = chain; game.routeIndex = hop;
  game.plane = createPlaneState();
  game.season = route.startSeason; game.seasonFrom = route.startSeason; game.flip = null;
  game.ringQueue = route.rings.map((r) => ({ ...r }));
  game.ringsDone = 0; game.combo = 0; game.bestCombo = 0;
  game.fuelMax = route.parSeconds + 45; game.fuel = game.fuelMax;
  game.hull = 100; game.landing = false; game.crashT = 0;
  game.seed = route.seed;
  spawnNextRing();
  game.mode = 'play';
  showMessage(`${route.name} — ${CATALOG.chains[chain].name}, hop ${route.hop}/60`);
}
function spawnNextRing() {
  const next = game.ringQueue.shift();
  if (!next) { // final approach: landing gate over the runway island
    game.landing = true;
    game.ring = { x: 0.05, y: -0.34, z: 120, kind: { radius: 0.42, score: 1500, name: 'Landing Gate' }, season: game.season };
    showMessage('FINAL APPROACH — thread the landing gate over the runway!');
    return;
  }
  game.ring = { ...next, z: 120, season: next.kind.season };
  const rand = mulberry32(game.seed + game.ringsDone * 131);
  game.hazard = rand() < 0.55
    ? { x: (rand() * 2 - 1) * 0.75, y: (rand() * 2 - 1) * 0.5, z: 150, kind: rand() < 0.5 ? 'storm' : 'peak' }
    : null;
}
function showMessage(text) { game.message = text; game.messageT = 3.2; }
function flipSeason() {
  game.seasonFrom = game.season;
  game.season = nextSeasonIndex(game.season);
  game.flip = 0; game.flipT = 0;
}
function onRingResult(passed) {
  if (game.landing) {
    if (passed) { game.score += 1500 + Math.round(game.fuel) * 20 + game.hull * 10; game.mode = 'win'; audio.fanfare(); }
    else { game.hull -= 25; showMessage('MISSED THE RUNWAY — go around!'); game.ring.z = 120; if (game.hull <= 0) game.mode = 'lose'; }
    return;
  }
  if (passed) {
    game.combo += 1; game.bestCombo = Math.max(game.bestCombo, game.combo);
    game.score += game.ring.kind.score * game.combo;
    game.ringsDone += 1;
    flipSeason();
    audio.ringChime(game.season, game.combo);
    showMessage(`${game.ring.kind.name} +${game.ring.kind.score * game.combo} — ${SEASONS[game.season].name}!`);
  } else {
    game.combo = 0; game.fuel = Math.max(0, game.fuel - 4);
    audio.miss(); showMessage('RING MISSED — season holds, combo lost');
  }
  spawnNextRing();
}
function crash(why) {
  if (game.crashT > 0) return;
  game.hull -= 34; game.combo = 0; game.crashT = 1.4;
  audio.crash(); showMessage(why);
  if (game.hull <= 0) { game.mode = 'lose'; }
}
function update(dt) {
  game.time += dt;
  if (game.messageT > 0) game.messageT -= dt;
  if (game.flip !== null) {
    game.flipT += dt / 1.7; game.flip = clamp(game.flipT, 0, 1);
    if (game.flipT >= 1) game.flip = null;
  }
  if (game.mode !== 'play' || game.paused) { audio.setEngine(0, false); return; }
  const steer = input.steer();
  if (game.crashT > 0) {
    game.crashT -= dt;
    game.plane.bank = Math.sin(game.time * 14) * 0.9;
    if (game.crashT <= 0) { game.plane = createPlaneState(); showMessage('Respawned — hull patched, keep flying!'); }
    return;
  }
  stepPlane(game.plane, steer, input.mouse, game.season, game.time, dt);
  audio.setEngine(game.plane.throttle, true);
  game.fuel -= dt * (0.75 + game.plane.throttle * 0.55);
  if (game.fuel <= 0) { game.fuel = 0; game.mode = 'lose'; audio.crash(); return; }
  const closing = dt * (26 + game.plane.throttle * 30) * SEASONS[game.season].physics.drag;
  if (game.ring) {
    game.ring.z -= closing;
    if (game.ring.z <= 0) onRingResult(ringPassed(game.plane, game.ring));
  }
  if (game.hazard) {
    game.hazard.z -= closing;
    if (game.hazard.z <= 0) {
      if (Math.hypot(game.plane.x - game.hazard.x, game.plane.y - game.hazard.y) < 0.30) {
        crash(game.hazard.kind === 'storm' ? 'STORM CELL STRIKE!' : 'CLIPPED A MOUNTAIN PEAK!');
      }
      game.hazard = null;
    }
  }
}
function project(obj) {
  const persp = 26 / (obj.z + 26);
  return {
    x: W / 2 + (obj.x - game.plane.x * 0.55) * W * 0.46 * persp,
    y: H * 0.44 - (obj.y - game.plane.y * 0.4) * H * 0.46 * persp,
    r: (obj.kind ? obj.kind.radius : 0.3) * H * 0.95 * persp, persp,
  };
}
function drawHazard(h) {
  const p = project(h), r = 120 * p.persp + 8;
  ctx.save(); ctx.translate(p.x, p.y);
  if (h.kind === 'storm') {
    ctx.fillStyle = 'rgba(38,44,66,0.92)';
    [[0, 0, 1], [-0.7, 0.18, 0.72], [0.7, 0.16, 0.78], [0, -0.4, 0.8]].forEach(([dx, dy, s]) => {
      ctx.beginPath(); ctx.ellipse(dx * r, dy * r, r * s, r * 0.55 * s, 0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#ffe14d';
    ctx.beginPath(); ctx.moveTo(0.08 * r, 0.25 * r); ctx.lineTo(-0.22 * r, 0.95 * r); ctx.lineTo(0.02 * r, 0.95 * r);
    ctx.lineTo(-0.14 * r, 1.5 * r); ctx.lineTo(0.34 * r, 0.72 * r); ctx.lineTo(0.1 * r, 0.72 * r); ctx.closePath(); ctx.fill();
  } else {
    const g = ctx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, '#eaf6ff'); g.addColorStop(0.35, '#7d94b3'); g.addColorStop(1, '#3d5470');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-r, r); ctx.lineTo(0, -r * 1.15); ctx.lineTo(r, r); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 0.5); ctx.lineTo(0, -r * 1.15); ctx.lineTo(r * 0.3, -r * 0.5);
    ctx.lineTo(r * 0.1, -r * 0.62); ctx.lineTo(0, -r * 0.48); ctx.lineTo(-r * 0.12, -r * 0.64); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function drawTitle() {
  ctx.save(); ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(6,24,52,0.58)';
  ctx.beginPath(); ctx.roundRect(96, 52, W - 192, 252, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(160,220,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(6,24,52,0.72)';
  ctx.beginPath(); ctx.roundRect(230, H - 224, W - 460, 84, 20); ctx.fill(); ctx.stroke();
  ctx.font = '900 84px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(10,40,90,0.8)'; ctx.shadowBlur = 22;
  ctx.fillText('SEASON-FLIP FLIGHT', W / 2, 138);
  ctx.shadowBlur = 0;
  ctx.font = '800 34px system-ui, sans-serif'; ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Every ring you fly through FLIPS the season!', W / 2, 192);
  ctx.font = '700 25px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText('720 sky routes · 48 season rings · 60 island hops · 12 island chains', W / 2, 238);
  ctx.font = '600 23px system-ui, sans-serif'; ctx.fillStyle = '#eaf6ff';
  ctx.fillText('❀ spring rain drag   ☀ summer thermals lift   🍂 autumn gusts shove   ❄ winter ice slips', W / 2, 278);
  ctx.font = '800 28px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText(`◀  ${CATALOG.chains[game.chain].name}  ▶   —   ENTER to take off`, W / 2, H - 186);
  ctx.font = '600 21px system-ui, sans-serif'; ctx.fillStyle = '#d7ecff';
  ctx.fillText('Arrows / mouse steer · W/S throttle · P pause · H help · M mute', W / 2, H - 150);
  ctx.restore();
}
function render() {
  const seasonTo = game.flip !== null ? game.season : game.seasonFrom;
  drawWorld(ctx, W, H, {
    seasonFrom: game.flip !== null ? game.seasonFrom : game.season,
    seasonTo, flip: game.flip, time: game.time,
    planeX: game.plane.x, seed: game.seed,
  });
  if (game.hazard && game.mode === 'play') drawHazard(game.hazard);
  if (game.ring && game.mode !== 'title' || (game.ring && shot)) {
    const p = project(game.ring);
    drawSeasonRing(ctx, p.x, p.y, game.poseRingPx || Math.max(16, p.r),
      SEASONS[game.ring.season ?? game.season], game.time, clamp(p.persp * 1.6, 0.35, 1));
    // guide arrow toward the ring
    if (game.mode === 'play' && !shot) {
      ctx.save(); ctx.fillStyle = '#ffffff'; ctx.font = '800 22px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`▼ ${Math.max(0, Math.round(game.ring.z * 9))} m`, p.x, p.y - Math.max(16, p.r) - 16); ctx.restore();
    }
  }
  const px = W / 2 + game.plane.x * W * 0.30, py = H * 0.47 - game.plane.y * H * 0.26;
  drawTrailRibbons(ctx, px, py, 1.05, game.plane.bank, SEASONS[game.seasonFrom], SEASONS[game.season], game.time);
  drawPlane(ctx, px, py, 1.05, game.plane.bank, game.plane.pitch, SEASONS[game.season], game.time);
  const inst = planeInstruments(game.plane, game.season);
  if (game.mode !== 'title') {
    drawTopHud(ctx, W, {
      ...inst, score: game.score, combo: game.combo,
      ringsDone: game.ringsDone, ringsTotal: game.route ? game.route.ringCount : 12,
    });
    drawInstrumentPanel(ctx, W, H, {
      ...inst, fuel: game.fuel, fuelMax: game.fuelMax, hull: game.hull,
      throttle: game.plane.throttle, bank: game.plane.bank, pitch: game.plane.pitch,
      season: SEASONS[game.season],
    });
  }
  if (game.mode === 'play') drawSeasonBanner(ctx, W, SEASONS[game.seasonFrom], SEASONS[game.season], game.flip);
  if (game.messageT > 0 && game.mode === 'play' && !shot) {
    ctx.save(); ctx.textAlign = 'center'; ctx.font = '800 27px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(0,20,50,0.9)'; ctx.shadowBlur = 10;
    ctx.fillText(game.message, W / 2, H - 146); ctx.restore();
  }
  if (game.mode === 'title') {
    drawTitle();
    drawInstrumentPanel(ctx, W, H, {
      ...inst, fuel: game.fuel, fuelMax: game.fuelMax, hull: game.hull,
      throttle: game.plane.throttle, bank: game.plane.bank, pitch: game.plane.pitch,
      season: SEASONS[game.season],
    });
  }
  if (game.mode === 'win') drawCentreMessage(ctx, W, H, '🏆 ROUTE COMPLETE!', [
    `${game.route ? game.route.name : 'Blossom Reach'} — landed through all four seasons`,
    `Score ${game.score.toLocaleString('en-US')} · best combo ×${game.bestCombo} · hull ${Math.round(game.hull)}%`,
    'ENTER — next island hop', '720 sky routes · 48 season rings · 60 island hops',
  ], '#ffb703');
  if (game.mode === 'lose') drawCentreMessage(ctx, W, H, '💥 FLIGHT OVER', [
    game.fuel <= 0 ? 'Out of fuel over the archipelago…' : 'The airframe gave up…',
    `Score ${game.score.toLocaleString('en-US')} · rings ${game.ringsDone} · best combo ×${game.bestCombo}`,
    'ENTER — fly this route again',
  ], '#ff5147');
  if (game.paused) drawCentreMessage(ctx, W, H, '⏸ PAUSED', ['P — resume'], '#38c8ff');
  if (game.help) drawCentreMessage(ctx, W, H, 'HOW TO FLY', [
    'Thread each glowing ring: the season FLIPS and physics change',
    '❀ rain drag · ☀ thermals lift · 🍂 gusts shove · ❄ ice slips',
    'Dodge storm cells and peaks. Finish at the runway landing gate.',
    'Arrows/mouse steer · W/S throttle · P pause · M mute · H close',
  ], '#7CFC9A');
}
function applyShotPose(pose) {
  game.mode = pose.mode; game.time = pose.time;
  game.seasonFrom = pose.seasonFrom; game.season = pose.seasonTo; game.flip = pose.flip;
  Object.assign(game.plane, pose.plane);
  game.score = pose.score; game.combo = pose.combo; game.bestCombo = pose.combo;
  game.ringsDone = pose.ringsDone; game.fuel = pose.fuel; game.fuelMax = 90; game.hull = pose.hull;
  game.route = { ringCount: pose.ringsTotal, name: 'Petalhaven → Embercrest' };
  game.ring = { x: pose.ring.x, y: pose.ring.y, z: pose.ring.z, season: pose.ring.season, kind: { radius: 0.36, score: 200, name: 'Ring' } };
  game.poseRingPx = pose.ring.radiusPx || null;
  game.hazard = pose.hazard || null;
  if (pose.hazard) game.hazard = { ...pose.hazard };
}
const input = new FlightInput(canvas, (key) => {
  audio.ensure();
  if (key === 'm' || key === 'M') { game.muted = audio.toggleMute(); showMessage(game.muted ? 'Sound off' : 'Sound on'); }
  if (key === 'p' || key === 'P') game.paused = !game.paused;
  if (key === 'h' || key === 'H') game.help = !game.help;
  if (game.mode === 'title') {
    if (key === 'ArrowLeft') game.chain = (game.chain + 11) % 12;
    if (key === 'ArrowRight') game.chain = (game.chain + 1) % 12;
    if (key === 'Enter') startRoute(game.chain, 0);
  } else if (game.mode === 'win' && key === 'Enter') startRoute(game.chain, game.routeIndex + 1);
  else if (game.mode === 'lose' && key === 'Enter') startRoute(game.chain, game.routeIndex);
});
// Test hooks: let automated playtests drive the real game logic.
window.__seasonFlip = { game, startRoute, update, CATALOG };
if (shot) { applyShotPose(shot.pose); render(); }
else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt); render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
