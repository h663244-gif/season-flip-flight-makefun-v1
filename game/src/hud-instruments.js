// Cockpit HUD: big ALT / SPD / HDG readouts up top, a lit instrument panel
// strip along the bottom with working gauges.
function panelBox(ctx, x, y, w, h, r = 14) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = 'rgba(8,18,34,0.82)'; ctx.fill();
  ctx.strokeStyle = 'rgba(140,210,255,0.55)'; ctx.lineWidth = 2; ctx.stroke();
}
export function drawTopHud(ctx, W, s) {
  ctx.save(); ctx.textBaseline = 'middle';
  panelBox(ctx, 18, 14, 560, 74);
  ctx.fillStyle = '#8fd8ff'; ctx.font = '700 17px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('ALT', 38, 36); ctx.fillText('SPD', 228, 36); ctx.fillText('HDG', 418, 36);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 40px system-ui, sans-serif';
  ctx.fillText(`${Math.round(s.altitude).toLocaleString('en-US')} ft`, 38, 68);
  ctx.fillText(`${Math.round(s.speed)} kt`, 228, 68);
  ctx.fillText(`${String(Math.round(s.heading) % 360).padStart(3, '0')}°`, 418, 68);
  panelBox(ctx, W - 392, 14, 374, 74);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffd23f'; ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText(s.score.toLocaleString('en-US'), W - 38, 44);
  ctx.fillStyle = '#cfe9ff'; ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText(`COMBO ×${s.combo}   RING ${s.ringsDone}/${s.ringsTotal}`, W - 38, 72);
  ctx.restore();
}
export function drawSeasonBanner(ctx, W, from, to, flip) {
  if (flip === null || flip === undefined) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const label = `${from.icon} ${from.name}  →  ${to.icon} ${to.name}`;
  ctx.font = '900 54px system-ui, sans-serif';
  const w = ctx.measureText(label).width + 64;
  panelBox(ctx, W / 2 - w / 2, 100, w, 76, 20);
  ctx.fillStyle = '#ffffff'; ctx.shadowColor = to.ring; ctx.shadowBlur = 18;
  ctx.fillText(label, W / 2, 130);
  ctx.shadowBlur = 0; ctx.fillStyle = to.accent; ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText(`SEASON FLIP! ${to.physics.label}`, W / 2, 162);
  ctx.restore();
}
function gauge(ctx, cx, cy, r, label, frac, text, color) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#0d1c30'; ctx.fill(); ctx.strokeStyle = '#9fd4ff'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 10;
    ctx.strokeStyle = i % 5 === 0 ? '#ffffff' : '#6f93b8'; ctx.lineWidth = i % 5 === 0 ? 3 : 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 9), cy + Math.sin(a) * (r - 9));
    ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2)); ctx.stroke();
  }
  const na = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(na) * (r - 13), cy + Math.sin(na) * (r - 13)); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#8fd8ff';
  ctx.fillText(label, cx, cy + r * 0.52);
  ctx.font = '800 17px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText(text, cx, cy + r * 0.80);
  ctx.restore();
}
function artificialHorizon(ctx, cx, cy, r, bank, pitch) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(cx, cy); ctx.rotate(-bank); ctx.translate(0, pitch * 26);
  ctx.fillStyle = '#2e9be6'; ctx.fillRect(-r * 1.6, -r * 1.6, r * 3.2, r * 1.6);
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-r * 1.6, 0, r * 3.2, r * 1.6);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-r * 1.6, 0); ctx.lineTo(r * 1.6, 0); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.strokeStyle = '#9fd4ff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 26, cy); ctx.lineTo(cx - 8, cy); ctx.lineTo(cx, cy + 7); ctx.lineTo(cx + 8, cy); ctx.lineTo(cx + 26, cy); ctx.stroke();
  ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#8fd8ff';
  ctx.fillStyle = '#ffffff'; ctx.fillText('ATTITUDE', cx, cy + r - 4);
  ctx.restore();
}
function bar(ctx, x, y, w, label, frac, color) {
  ctx.save(); ctx.font = '700 15px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#cfe9ff';
  ctx.fillText(label, x, y - 6);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.roundRect(x, y, w, 14, 7); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, Math.max(0, Math.min(1, frac)) * w, 14, 7); ctx.fill();
  ctx.restore();
}
export function drawInstrumentPanel(ctx, W, H, s) {
  const ph = 118, y0 = H - ph;
  ctx.save();
  const g = ctx.createLinearGradient(0, y0, 0, H);
  g.addColorStop(0, 'rgba(10,22,40,0.92)'); g.addColorStop(1, 'rgba(4,10,20,0.97)');
  ctx.fillStyle = g; ctx.fillRect(0, y0, W, ph);
  ctx.fillStyle = '#38c8ff'; ctx.fillRect(0, y0, W, 3);
  const cy = y0 + 56, r = 44;
  gauge(ctx, 96, cy, r, 'ALT ft', s.altitude / 12000, `${Math.round(s.altitude)}`, '#38c8ff');
  gauge(ctx, 228, cy, r, 'SPD kt', s.speed / 320, `${Math.round(s.speed)}`, '#ffd23f');
  artificialHorizon(ctx, 360, cy, r, s.bank, s.pitch);
  gauge(ctx, 492, cy, r, 'HDG °', (s.heading % 360) / 360, `${String(Math.round(s.heading) % 360).padStart(3, '0')}`, '#7CFC9A');
  bar(ctx, 580, y0 + 34, 300, `FUEL  ${Math.ceil(s.fuel)}s`, s.fuel / s.fuelMax, s.fuel < 12 ? '#ff5147' : '#ffb703');
  bar(ctx, 580, y0 + 78, 300, `HULL  ${Math.round(s.hull)}%`, s.hull / 100, s.hull < 35 ? '#ff5147' : '#30d158');
  bar(ctx, 930, y0 + 34, 300, `THROTTLE  ${Math.round(s.throttle * 100)}%`, s.throttle, '#38c8ff');
  ctx.font = '800 22px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = s.season.ring;
  ctx.fillText(`${s.season.icon} ${s.season.name} — ${s.season.verb}`, 930, y0 + 84);
  ctx.font = '600 16px system-ui, sans-serif'; ctx.fillStyle = '#9fc6e8';
  ctx.fillText(s.season.physics.label, 930, y0 + 106);
  ctx.restore();
}
export function drawCentreMessage(ctx, W, H, title, lines, accent) {
  ctx.save(); ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(4,12,24,0.46)'; ctx.fillRect(0, 0, W, H);
  ctx.font = '900 76px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.shadowColor = accent; ctx.shadowBlur = 26;
  ctx.fillText(title, W / 2, H * 0.34);
  ctx.shadowBlur = 0; ctx.font = '600 27px system-ui, sans-serif'; ctx.fillStyle = '#eaf6ff';
  lines.forEach((line, i) => ctx.fillText(line, W / 2, H * 0.34 + 58 + i * 40));
  ctx.restore();
}
