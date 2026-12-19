// The hero aircraft, drawn from a chase camera: swept wings, glass canopy,
// season-coloured tail and wingtip trail ribbons.
export function drawTrailRibbons(ctx, x, y, s, bank, seasonFrom, seasonTo, time) {
  ctx.save(); ctx.lineCap = 'round';
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = i === 1 ? seasonTo.ring : seasonFrom.ring;
      ctx.globalAlpha = 0.75 - i * 0.2; ctx.lineWidth = (7 - i * 2) * s;
      ctx.beginPath();
      const tipX = x + side * 168 * s * Math.cos(bank), tipY = y + side * 168 * s * Math.sin(bank) + 6 * s;
      ctx.moveTo(tipX, tipY);
      ctx.bezierCurveTo(tipX + side * 30 * s, tipY + 70 * s,
        x + side * (120 + Math.sin(time * 3 + i) * 26) * s, y + 150 * s,
        x + side * (70 + Math.sin(time * 2.2 + i * 1.7) * 34) * s, y + 235 * s);
      ctx.stroke();
    }
  });
  ctx.restore();
}
export function drawPlane(ctx, x, y, s, bank, pitch, season, time) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(bank); ctx.scale(s, s * (1 - Math.abs(pitch) * 0.12));
  const body = ctx.createLinearGradient(0, -70, 0, 60);
  body.addColorStop(0, '#ffffff'); body.addColorStop(0.5, '#dfe9f5'); body.addColorStop(1, '#9fb4cc');
  // main wings with season tips + aileron lines
  [-1, 1].forEach((side) => {
    const wg = ctx.createLinearGradient(0, 0, side * 190, 0);
    wg.addColorStop(0, '#e8f0fa'); wg.addColorStop(0.78, '#b9cadd'); wg.addColorStop(1, season.ring);
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(side * 18, -6); ctx.lineTo(side * 186, 16); ctx.lineTo(side * 190, 30);
    ctx.lineTo(side * 60, 34); ctx.lineTo(side * 18, 30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,60,90,0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(side * 70, 22); ctx.lineTo(side * 182, 27); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side * 120, 12); ctx.lineTo(side * 124, 31); ctx.stroke();
    // engine nacelle + spinning prop blur
    ctx.fillStyle = '#33465e';
    ctx.beginPath(); ctx.ellipse(side * 86, 8, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.30; ctx.fillStyle = '#eaf4ff';
    ctx.beginPath(); ctx.ellipse(side * 86, 2, 34, 30, time * 9 % Math.PI, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(side * 86, 4, 5, 0, Math.PI * 2); ctx.fill();
    // nav light
    ctx.fillStyle = side < 0 ? '#ff3b30' : '#30d158';
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = Math.sin(time * 6) > 0 ? 16 : 3;
    ctx.beginPath(); ctx.arc(side * 188, 24, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  });
  // tailplane + vertical fin with season emblem
  ctx.fillStyle = '#c7d6e8';
  ctx.beginPath(); ctx.moveTo(-64, 52); ctx.lineTo(64, 52); ctx.lineTo(52, 66); ctx.lineTo(-52, 66); ctx.closePath(); ctx.fill();
  const fin = ctx.createLinearGradient(0, -64, 0, 58);
  fin.addColorStop(0, season.ring); fin.addColorStop(1, season.accent);
  ctx.fillStyle = fin;
  ctx.beginPath(); ctx.moveTo(-10, 58); ctx.lineTo(-9, -76); ctx.quadraticCurveTo(0, -94, 11, -78);
  ctx.lineTo(15, 58); ctx.closePath(); ctx.fill();
  ctx.font = '19px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(season.icon, 3, -62);
  // fuselage
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, 8, 34, 58, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(40,60,90,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  // cheatline stripe + windows row
  ctx.fillStyle = season.ring; ctx.fillRect(-33, 26, 66, 8);
  ctx.fillStyle = '#173a5e';
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * 13, 18, 4.4, 0, Math.PI * 2); ctx.fill(); }
  // glass canopy with sky reflection
  const glass = ctx.createLinearGradient(-20, -52, 22, -6);
  glass.addColorStop(0, '#bfe9ff'); glass.addColorStop(0.45, '#2e7fc2'); glass.addColorStop(1, '#123a63');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.ellipse(0, -26, 21, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(-8, -40, 6, 13, -0.5, 0, Math.PI * 2); ctx.fill();
  // exhaust shimmer + gear
  ctx.fillStyle = '#5a6b80';
  [-14, 14].forEach((dx) => { ctx.fillRect(dx - 3, 58, 6, 12); ctx.beginPath(); ctx.arc(dx, 74, 7, 0, Math.PI * 2); ctx.fillStyle = '#22282f'; ctx.fill(); ctx.fillStyle = '#5a6b80'; });
  ctx.restore();
}
