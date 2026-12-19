// Scene painting: layered sky, sun, clouds, mountain ranges, ocean, islands
// with a runway, and the season-flip wave that repaints the world diagonally.
import { SEASONS, mulberry32, clamp, lerp } from './season-world.js';

function ridgePoints(rand, W, baseY, amp, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([W * i / n, baseY - rand() * amp - Math.sin(i * 1.7) * amp * 0.25]);
  return pts;
}
function fillRidge(ctx, pts, W, bottom, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-20, bottom);
  pts.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.lineTo(W + 20, bottom); ctx.closePath(); ctx.fill();
}
function snowCaps(ctx, pts, color) {
  ctx.fillStyle = color;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    if (y < pts[i - 1][1] && y < pts[i + 1][1]) {
      ctx.beginPath(); ctx.moveTo(x - 26, y + 30); ctx.lineTo(x, y); ctx.lineTo(x + 26, y + 30);
      ctx.lineTo(x + 9, y + 20); ctx.lineTo(x, y + 30); ctx.lineTo(x - 11, y + 19);
      ctx.closePath(); ctx.fill();
    }
  }
}
function drawCloud(ctx, x, y, s, alpha, tint) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = tint;
  [[0, 0, 46], [-38, 8, 32], [40, 9, 34], [-14, -14, 30], [18, -12, 27]].forEach(([dx, dy, r]) => {
    ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, r * s, r * 0.52 * s, 0, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}
function drawTree(ctx, x, y, s, season) {
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(x - 2 * s, y - 10 * s, 4 * s, 10 * s);
  const cols = { spring: '#ff9ec4', summer: '#1f8a44', autumn: '#e05a1a', winter: '#2e6b7a' };
  ctx.fillStyle = cols[season.id];
  [[0, -22, 13], [-9, -14, 9], [9, -14, 9]].forEach(([dx, dy, r]) => {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  });
}
function drawIsland(ctx, x, y, w, season, rand, withRunway) {
  const h = w * 0.20;
  // sandy rim + grassy dome
  ctx.fillStyle = season.id === 'winter' ? '#ffffff' : '#f2d492';
  ctx.beginPath(); ctx.ellipse(x, y, w / 2, h * 0.55, 0, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createLinearGradient(x, y - h, x, y + h * 0.4);
  g.addColorStop(0, season.ground); g.addColorStop(1, season.groundDark);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y - h * 0.18, w * 0.46, h * 0.62, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(x + w * 0.46, y + h * 0.1); ctx.lineTo(x - w * 0.46, y + h * 0.1); ctx.closePath(); ctx.fill();
  for (let i = 0; i < Math.floor(w / 46); i++) {
    const tx = x - w * 0.4 + rand() * w * 0.8;
    if (withRunway && Math.abs(tx - x) < w * 0.30) continue;
    drawTree(ctx, tx, y - h * 0.28 - rand() * h * 0.3, 0.7 + rand() * 0.8, season);
  }
  if (withRunway) drawRunway(ctx, x, y - h * 0.30, w * 0.62, h * 0.52);
}
export function drawRunway(ctx, x, y, w, h) {
  ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, -0.16, 1, 0, 0);
  ctx.fillStyle = '#2b2f36'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = '#f5f7fa';
  for (let i = 0; i < 6; i++) ctx.fillRect(-w / 2 + 8 + i * (w - 16) / 6, -2.5, (w - 16) / 12, 5);
  for (let i = 0; i < 4; i++) { ctx.fillRect(-w / 2 + 4, -h / 2 + 5 + i * h / 4, 16, 4); ctx.fillRect(w / 2 - 20, -h / 2 + 5 + i * h / 4, 16, 4); }
  ctx.fillStyle = '#ffd23f';
  for (let i = 0; i <= 8; i++) { const lx = -w / 2 + i * w / 8; ctx.beginPath(); ctx.arc(lx, -h / 2 - 3, 3, 0, Math.PI * 2); ctx.arc(lx, h / 2 + 3, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function drawSeasonScene(ctx, W, H, season, view) {
  const rand = mulberry32(view.seed);
  const horizon = H * 0.64;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, season.skyTop); sky.addColorStop(0.55, season.skyMid); sky.addColorStop(1, season.skyLow);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizon + 2);
  // sun with halo + rays
  const sx = W * 0.80, sy = H * 0.19;
  const halo = ctx.createRadialGradient(sx, sy, 8, sx, sy, 190);
  halo.addColorStop(0, season.sun); halo.addColorStop(0.25, season.sun + 'cc'); halo.addColorStop(1, season.sun + '00');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(sx, sy, 190, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(sx, sy, 42, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = season.sun + '88'; ctx.lineWidth = 5;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + view.time * 0.03;
    ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 54, sy + Math.sin(a) * 54);
    ctx.lineTo(sx + Math.cos(a) * 76, sy + Math.sin(a) * 76); ctx.stroke();
  }
  // birds
  ctx.strokeStyle = 'rgba(20,30,50,0.75)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = W * (0.10 + i * 0.045) + Math.sin(view.time * 0.7 + i) * 8, by = H * (0.14 + (i % 3) * 0.035);
    const flap = Math.sin(view.time * 6 + i * 1.3) * 5;
    ctx.beginPath(); ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx, by - 5, bx, by);
    ctx.quadraticCurveTo(bx, by - 5, bx + 11, by + flap); ctx.stroke();
  }
  // parallax clouds
  for (let i = 0; i < 9; i++) {
    const cx = ((rand() * W + view.time * (6 + i * 2) + view.planeX * -30 * (i % 3 + 1)) % (W + 260)) - 130;
    drawCloud(ctx, cx, H * (0.08 + rand() * 0.30), 0.7 + rand() * 1.1, 0.55 + rand() * 0.4,
      season.id === 'autumn' ? '#ffd9c4' : '#ffffff');
  }
  // mountain ranges
  const far = ridgePoints(mulberry32(view.seed + 7), W, horizon - H * 0.10, H * 0.20, 11);
  fillRidge(ctx, far, W, horizon + 4, season.far);
  const mid = ridgePoints(mulberry32(view.seed + 13), W, horizon - H * 0.015, H * 0.17, 9);
  const mg = ctx.createLinearGradient(0, horizon - H * 0.22, 0, horizon);
  mg.addColorStop(0, season.mid); mg.addColorStop(1, season.near);
  fillRidge(ctx, mid, W, horizon + 4, mg);
  snowCaps(ctx, mid, season.id === 'winter' ? '#ffffff' : 'rgba(255,255,255,0.85)');
  // ocean
  const oc = ctx.createLinearGradient(0, horizon, 0, H);
  oc.addColorStop(0, season.oceanLight); oc.addColorStop(0.18, season.ocean); oc.addColorStop(1, '#0a3d63');
  ctx.fillStyle = oc; ctx.fillRect(0, horizon, W, H - horizon);
  // sun reflection column + sparkles
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = season.sun;
  for (let i = 0; i < 26; i++) {
    const yy = horizon + 8 + i * (H - horizon) / 26;
    const ww = 26 + i * 5 + Math.sin(view.time * 3 + i * 2.1) * 14;
    ctx.fillRect(sx - ww / 2, yy, ww, 3);
  }
  ctx.restore();
  const spark = mulberry32(view.seed + 29);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 70; i++) {
    const x = spark() * W, y = horizon + 6 + spark() * (H - horizon - 16), len = 10 + spark() * 30;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  // islands (deterministic layout; runway island right of centre)
  const isl = mulberry32(view.seed + 43);
  drawIsland(ctx, W * 0.16, horizon + H * 0.10, W * 0.30, season, isl, false);
  drawIsland(ctx, W * 0.86, horizon + H * 0.065, W * 0.26, season, isl, false);
  drawIsland(ctx, W * 0.55, horizon + H * 0.185, W * 0.44, season, isl, true);
  drawIsland(ctx, W * 0.05, horizon + H * 0.24, W * 0.24, season, isl, false);
  // season particles drifting through the air
  drawSeasonParticles(ctx, W, H, season, view.time);
}
export function drawSeasonParticles(ctx, W, H, season, time) {
  const rand = mulberry32(season.id.length * 977 + 5);
  ctx.save();
  for (let i = 0; i < 90; i++) {
    const fall = season.id === 'summer' ? Math.sin(time * 1.4 + i) * 16 : ((time * (26 + (i % 5) * 9) + rand() * H) % (H + 30)) - 15;
    const x = (rand() * W + Math.sin(time * 1.8 + i * 2.4) * 22 + W) % W;
    const y = season.id === 'summer' ? rand() * H * 0.7 + fall : fall;
    ctx.fillStyle = season.particle; ctx.globalAlpha = 0.55 + (i % 4) * 0.12;
    ctx.save(); ctx.translate(x, y); ctx.rotate(time * 2 + i);
    if (season.id === 'autumn') ctx.fillRect(-5, -2.5, 10, 5);
    else if (season.id === 'spring') { ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.4, 0, 0, Math.PI * 2); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(0, 0, season.id === 'winter' ? 3.2 : 2.6, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
}
// Full world: single season, or mid-flip with a diagonal wave repainting it.
export function drawWorld(ctx, W, H, view) {
  const from = SEASONS[view.seasonFrom];
  drawSeasonScene(ctx, W, H, from, view);
  if (view.flip === null || view.flip === undefined) return;
  const to = SEASONS[view.seasonTo];
  const t = clamp(view.flip, 0, 1);
  // boundary line: passes through screen centre at t=0.5, tilted for drama
  const topX = lerp(W * 1.25, -W * 0.45, t), botX = lerp(W * 1.55, -W * 0.15, t);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(topX, -10); ctx.lineTo(W + 10, -10); ctx.lineTo(W + 10, H + 10); ctx.lineTo(botX, H + 10);
  ctx.closePath(); ctx.clip();
  drawSeasonScene(ctx, W, H, to, view);
  ctx.restore();
  // glowing wave front + sparks
  ctx.save();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.shadowColor = to.ring; ctx.shadowBlur = 34;
  ctx.beginPath(); ctx.moveTo(topX, -10); ctx.lineTo(botX, H + 10); ctx.stroke();
  ctx.strokeStyle = to.ring; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(topX + 9, -10); ctx.lineTo(botX + 9, H + 10); ctx.stroke();
  ctx.shadowBlur = 0;
  const rand = mulberry32(777);
  for (let i = 0; i < 46; i++) {
    const f = rand(), x = lerp(topX, botX, f) + (rand() - 0.5) * 64, y = f * H;
    ctx.fillStyle = i % 2 ? to.particle : from.particle; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.arc(x, y, 2 + rand() * 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
// The giant season ring the plane must thread.
export function drawSeasonRing(ctx, x, y, r, season, time, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.shadowColor = season.ring; ctx.shadowBlur = r * 0.34;
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, season.ring); g.addColorStop(1, season.accent);
  ctx.strokeStyle = g; ctx.lineWidth = Math.max(6, r * 0.13);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = Math.max(2, r * 0.035);
  ctx.beginPath(); ctx.arc(x, y, r * 0.90, 0, Math.PI * 2); ctx.stroke();
  // rotating season icons around the rim + inward chevrons
  ctx.font = `${Math.min(38, Math.max(14, r * 0.30))}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < 6; i++) {
    const a = time * 0.9 + i * Math.PI / 3;
    ctx.fillText(season.icon, x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4, cx = x + Math.cos(a) * r * 0.72, cy = y + Math.sin(a) * r * 0.72;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a + Math.PI);
    ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-7, -8); ctx.lineTo(-7, 8); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
