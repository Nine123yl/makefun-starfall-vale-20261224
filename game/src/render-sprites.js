// Procedural sprites for Starfall Vale. Every building, creature and prop is
// drawn with Canvas paths, so the game needs no image assets or network.

export function softShadow(ctx, x, y, rx, ry, alpha = 0.24) {
  ctx.save();
  ctx.fillStyle = `rgba(31,45,34,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.18, y + ry * 0.35, rx, ry, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function roundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function windowGlow(ctx, x, y, w = 18, h = 24) {
  const halo = ctx.createRadialGradient(x, y, 2, x, y, 44);
  halo.addColorStop(0, "rgba(255,205,110,0.42)");
  halo.addColorStop(1, "rgba(255,205,110,0)");
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(x, y, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5b4030";
  roundedRect(ctx, x - w / 2, y - h / 2, w, h, 4);
  ctx.fill();
  ctx.fillStyle = "#ffd98a";
  roundedRect(ctx, x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, 3);
  ctx.fill();
  ctx.strokeStyle = "rgba(91,64,48,0.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2 + 3); ctx.lineTo(x, y + h / 2 - 3);
  ctx.moveTo(x - w / 2 + 3, y); ctx.lineTo(x + w / 2 - 3, y);
  ctx.stroke();
}

export function drawTree(ctx, tree, time) {
  const sway = Math.sin(time * 0.9 + tree.x * 0.01 + tree.y * 0.013) * 2.2;
  softShadow(ctx, tree.x, tree.y + 8, 38 * tree.scale, 13 * tree.scale, 0.2);
  ctx.strokeStyle = "#5d4030";
  ctx.lineCap = "round";
  ctx.lineWidth = 10 * tree.scale;
  ctx.beginPath();
  ctx.moveTo(tree.x, tree.y + 8);
  ctx.quadraticCurveTo(tree.x + sway * 0.3, tree.y - 28 * tree.scale, tree.x + sway, tree.y - 52 * tree.scale);
  ctx.stroke();
  if (tree.kind === "pine") {
    const greens = ["#244f3d", "#2f654a", "#3d7a52"];
    for (let layer = 0; layer < 4; layer += 1) {
      const width = (74 - layer * 13) * tree.scale;
      const baseY = tree.y - (28 + layer * 27) * tree.scale;
      const topY = baseY - 58 * tree.scale;
      ctx.fillStyle = greens[layer % greens.length];
      ctx.beginPath();
      ctx.moveTo(tree.x + sway - width / 2, baseY);
      ctx.quadraticCurveTo(tree.x + sway, baseY - 18 * tree.scale, tree.x + sway + width / 2, baseY);
      ctx.lineTo(tree.x + sway, topY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,220,150,0.35)";
    ctx.beginPath();
    ctx.arc(tree.x + sway + 13 * tree.scale, tree.y - 112 * tree.scale, 5 * tree.scale, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const warm = tree.hue > 0.82;
    const colors = warm ? ["#a86432", "#c47b3a", "#e0a24f"] : ["#3f7a45", "#579653", "#79ad5b"];
    const blobs = [[-28, -72, 38], [24, -78, 42], [0, -108, 48], [-8, -58, 40]];
    blobs.forEach(([dx, dy, r], index) => {
      ctx.fillStyle = colors[index % colors.length];
      ctx.beginPath();
      ctx.arc(tree.x + sway + dx * tree.scale, tree.y + dy * tree.scale, r * tree.scale, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "rgba(255,238,170,0.28)";
    ctx.beginPath();
    ctx.arc(tree.x + sway - 18 * tree.scale, tree.y - 112 * tree.scale, 24 * tree.scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawRock(ctx, rock) {
  softShadow(ctx, rock.x, rock.y + 8, 34 * rock.scale, 11 * rock.scale, 0.22);
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.angle * 0.12);
  ctx.scale(rock.scale, rock.scale);
  ctx.fillStyle = "#7c8278";
  ctx.beginPath();
  ctx.moveTo(-38, 12); ctx.lineTo(-24, -22); ctx.lineTo(4, -38); ctx.lineTo(34, -16); ctx.lineTo(42, 14); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#9aa08f";
  ctx.beginPath();
  ctx.moveTo(-24, -22); ctx.lineTo(4, -38); ctx.lineTo(18, -8); ctx.lineTo(-8, 8); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(70,76,70,0.45)";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(18, -8); ctx.lineTo(42, 14); ctx.stroke();
  ctx.restore();
}

function drawHouseLike(ctx, building, time) {
  const { x, y, w, h } = building;
  // Long golden-hour shadow raking away from the low sun.
  ctx.save();
  ctx.fillStyle = "rgba(52,52,66,0.20)";
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y + h / 2);
  ctx.lineTo(x + w / 2, y + h / 2);
  ctx.lineTo(x + w / 2 + 86, y + h / 2 + 44);
  ctx.lineTo(x - w / 2 + 60, y + h / 2 + 40);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  softShadow(ctx, x, y + h / 2, w * 0.58, 24, 0.26);
  ctx.fillStyle = building.wall;
  roundedRect(ctx, x - w / 2, y - h / 2, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = "rgba(61,43,31,0.45)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "rgba(120,82,52,0.18)";
  ctx.fillRect(x - w / 2, y + h / 2 - 18, w, 18);
  ctx.fillStyle = building.roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 18, y - h / 2 + 8);
  ctx.lineTo(x, y - h / 2 - 58);
  ctx.lineTo(x + w / 2 + 18, y - h / 2 + 8);
  ctx.lineTo(x + w / 2 - 8, y - h / 2 + 24);
  ctx.lineTo(x - w / 2 + 8, y - h / 2 + 24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(61,43,31,0.5)";
  ctx.lineWidth = 3;
  ctx.stroke();
  // Sunlit ridge line along the roof peak.
  ctx.strokeStyle = "rgba(255,220,160,0.75)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 14, y - h / 2 + 6);
  ctx.lineTo(x, y - h / 2 - 56);
  ctx.stroke();
  ctx.strokeStyle = "rgba(80,45,32,0.35)";
  ctx.lineWidth = 4;
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * w / 7, y - h / 2 - 42 + Math.abs(i) * 8);
    ctx.lineTo(x + i * w / 6, y - h / 2 + 18);
    ctx.stroke();
  }
  ctx.fillStyle = "#6b4630";
  roundedRect(ctx, x - 18, y + 8, 36, h / 2 - 4, 7);
  ctx.fill();
  ctx.fillStyle = "#ffd98a";
  ctx.beginPath(); ctx.arc(x + 10, y + 34, 3.5, 0, Math.PI * 2); ctx.fill();
  windowGlow(ctx, x - w * 0.31, y + 2);
  windowGlow(ctx, x + w * 0.31, y + 2);
  if (building.kind === "market") {
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = i % 2 ? "#f2d492" : "#b6533f";
      ctx.beginPath();
      const left = x - w / 2 - 8 + i * (w + 16) / 6;
      ctx.moveTo(left, y - 8);
      ctx.lineTo(left + (w + 16) / 6, y - 8);
      ctx.lineTo(left + (w + 16) / 6 - 8, y + 22);
      ctx.lineTo(left + 8, y + 22);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#7a4a2d";
    ctx.fillRect(x - w / 2 + 12, y + 28, w - 24, 12);
    for (let i = 0; i < 9; i += 1) {
      ctx.fillStyle = ["#e86a5e", "#f4c46f", "#7fb069"][i % 3];
      ctx.beginPath(); ctx.arc(x - w / 2 + 28 + i * (w - 56) / 8, y + 24, 8, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (building.kind === "barn") {
    ctx.strokeStyle = "rgba(255,240,210,0.65)";
    ctx.lineWidth = 5;
    ctx.strokeRect(x - 42, y - 2, 84, 58);
    ctx.beginPath(); ctx.moveTo(x - 42, y - 2); ctx.lineTo(x + 42, y + 56); ctx.moveTo(x + 42, y - 2); ctx.lineTo(x - 42, y + 56); ctx.stroke();
  }
  if (building.kind === "dock") {
    ctx.fillStyle = "#7a5638";
    for (let i = 0; i < 7; i += 1) ctx.fillRect(x - 105 + i * 30, y + h / 2 + 4, 20, 72);
    ctx.fillStyle = "#5f412c";
    ctx.fillRect(x - 112, y + h / 2 + 66, 224, 12);
  }
  const smokePhase = (time * 0.16 + x * 0.001) % 1;
  ctx.fillStyle = `rgba(245,240,228,${0.34 * (1 - smokePhase)})`;
  ctx.beginPath();
  ctx.arc(x + w * 0.28 + smokePhase * 22, y - h / 2 - 58 - smokePhase * 42, 10 + smokePhase * 17, 0, Math.PI * 2);
  ctx.fill();
}

function drawShrine(ctx, building, time, litCount) {
  const { x, y } = building;
  softShadow(ctx, x, y + 58, 92, 24, 0.28);
  ctx.fillStyle = "#b9ac8f";
  ctx.beginPath(); ctx.ellipse(x, y + 48, 98, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d8cda9";
  ctx.beginPath(); ctx.ellipse(x, y + 38, 82, 28, 0, 0, Math.PI * 2); ctx.fill();
  for (const dx of [-62, 62]) {
    ctx.fillStyle = "#e9e2c9";
    roundedRect(ctx, x + dx - 13, y - 58, 26, 112, 7); ctx.fill();
    ctx.fillStyle = "#315d63";
    ctx.fillRect(x + dx - 18, y - 68, 36, 14);
  }
  ctx.fillStyle = building.roof;
  ctx.beginPath();
  ctx.moveTo(x - 102, y - 58); ctx.lineTo(x, y - 122); ctx.lineTo(x + 102, y - 58); ctx.lineTo(x + 76, y - 42); ctx.lineTo(x - 76, y - 42); ctx.closePath(); ctx.fill();
  const flame = 1 + Math.sin(time * 7) * 0.12;
  const glow = ctx.createRadialGradient(x, y + 4, 4, x, y + 4, 86 + litCount * 18);
  glow.addColorStop(0, "rgba(255,214,120,0.72)");
  glow.addColorStop(1, "rgba(255,160,70,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y + 4, 86 + litCount * 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6b4630";
  roundedRect(ctx, x - 34, y + 20, 68, 22, 8); ctx.fill();
  ctx.fillStyle = "#ff9f43";
  ctx.beginPath();
  ctx.moveTo(x, y - 42 * flame);
  ctx.quadraticCurveTo(x + 27, y - 2, x + 12, y + 24);
  ctx.quadraticCurveTo(x, y + 34, x - 12, y + 24);
  ctx.quadraticCurveTo(x - 27, y - 2, x, y - 42 * flame);
  ctx.fill();
  ctx.fillStyle = "#ffe8a3";
  ctx.beginPath(); ctx.ellipse(x, y + 8, 11, 22 * flame, 0, 0, Math.PI * 2); ctx.fill();
}

function drawWindmill(ctx, building, time) {
  const { x, y } = building;
  softShadow(ctx, x, y + 76, 82, 24, 0.28);
  ctx.fillStyle = building.wall;
  ctx.beginPath();
  ctx.moveTo(x - 58, y + 78); ctx.lineTo(x - 38, y - 92); ctx.lineTo(x + 38, y - 92); ctx.lineTo(x + 58, y + 78); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(140,96,58,0.22)";
  ctx.beginPath(); ctx.moveTo(x, y - 92); ctx.lineTo(x + 38, y - 92); ctx.lineTo(x + 58, y + 78); ctx.lineTo(x, y + 78); ctx.closePath(); ctx.fill();
  ctx.fillStyle = building.roof;
  ctx.beginPath(); ctx.moveTo(x - 58, y - 88); ctx.lineTo(x, y - 142); ctx.lineTo(x + 58, y - 88); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6b4630";
  roundedRect(ctx, x - 18, y + 28, 36, 50, 8); ctx.fill();
  windowGlow(ctx, x, y - 28, 22, 30);
  const hubY = y - 104;
  ctx.save();
  ctx.translate(x, hubY);
  ctx.rotate(time * 0.42);
  for (let i = 0; i < 4; i += 1) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = "#f4e3ba";
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(18, -28); ctx.lineTo(34, -118); ctx.lineTo(4, -132); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#7a5638"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(8, -132); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "#5f412c";
  ctx.beginPath(); ctx.arc(x, hubY, 13, 0, Math.PI * 2); ctx.fill();
}

function drawTower(ctx, building, time) {
  const { x, y } = building;
  softShadow(ctx, x, y + 82, 76, 23, 0.3);
  ctx.fillStyle = building.wall;
  ctx.beginPath();
  ctx.moveTo(x - 54, y + 82); ctx.lineTo(x - 44, y - 96); ctx.lineTo(x + 44, y - 96); ctx.lineTo(x + 54, y + 82); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(96,84,68,0.35)"; ctx.lineWidth = 3;
  for (let row = -70; row < 80; row += 28) { ctx.beginPath(); ctx.moveTo(x - 50, y + row); ctx.lineTo(x + 50, y + row); ctx.stroke(); }
  ctx.fillStyle = building.roof;
  for (let i = -2; i <= 2; i += 1) ctx.fillRect(x + i * 24 - 10, y - 122, 20, 30);
  ctx.fillRect(x - 62, y - 100, 124, 18);
  ctx.fillStyle = "#6b4630"; roundedRect(ctx, x - 17, y + 34, 34, 48, 7); ctx.fill();
  windowGlow(ctx, x, y - 42, 24, 34);
  ctx.strokeStyle = "#5f412c"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y - 122); ctx.lineTo(x, y - 178); ctx.stroke();
  ctx.fillStyle = "#3f7a5d";
  ctx.beginPath();
  ctx.moveTo(x, y - 178);
  ctx.quadraticCurveTo(x + 42, y - 168 + Math.sin(time * 4) * 4, x + 58, y - 150);
  ctx.quadraticCurveTo(x + 30, y - 140, x, y - 146);
  ctx.closePath(); ctx.fill();
}

function drawLighthouse(ctx, building, time, lit) {
  const { x, y } = building;
  softShadow(ctx, x, y + 92, 88, 25, 0.3);
  ctx.fillStyle = "#8b8f83";
  ctx.beginPath(); ctx.ellipse(x, y + 88, 104, 34, 0, 0, Math.PI * 2); ctx.fill();
  for (let band = 0; band < 5; band += 1) {
    const bottomY = y + 88 - band * 38;
    const topY = bottomY - 38;
    const bottomW = 58 - band * 5;
    const topW = 53 - band * 5;
    ctx.fillStyle = band % 2 ? "#a74336" : "#f2e7cf";
    ctx.beginPath();
    ctx.moveTo(x - bottomW, bottomY); ctx.lineTo(x - topW, topY); ctx.lineTo(x + topW, topY); ctx.lineTo(x + bottomW, bottomY); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#405a68";
  ctx.fillRect(x - 48, y - 128, 96, 18);
  ctx.fillStyle = lit ? "#bffcff" : "#ffe2a8";
  roundedRect(ctx, x - 30, y - 166, 60, 42, 8); ctx.fill();
  ctx.strokeStyle = "#405a68"; ctx.lineWidth = 5; ctx.strokeRect(x - 30, y - 166, 60, 42);
  ctx.fillStyle = "#a74336";
  ctx.beginPath(); ctx.moveTo(x - 48, y - 164); ctx.lineTo(x, y - 204); ctx.lineTo(x + 48, y - 164); ctx.closePath(); ctx.fill();
  if (lit) {
    const angle = Math.sin(time * 0.55) * 0.42;
    const gradient = ctx.createLinearGradient(x, y - 145, x + Math.cos(angle) * 520, y - 145 + Math.sin(angle) * 520);
    gradient.addColorStop(0, "rgba(190,252,255,0.42)");
    gradient.addColorStop(1, "rgba(190,252,255,0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(x, y - 145);
    ctx.lineTo(x + Math.cos(angle - 0.11) * 540, y - 145 + Math.sin(angle - 0.11) * 540);
    ctx.lineTo(x + Math.cos(angle + 0.11) * 540, y - 145 + Math.sin(angle + 0.11) * 540);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#6b4630"; roundedRect(ctx, x - 17, y + 42, 34, 46, 7); ctx.fill();
}

function drawRuins(ctx, building) {
  const { x, y } = building;
  softShadow(ctx, x, y + 72, 124, 28, 0.25);
  ctx.fillStyle = "#a99d83";
  ctx.beginPath(); ctx.ellipse(x, y + 58, 132, 42, 0, 0, Math.PI * 2); ctx.fill();
  for (const [dx, height] of [[-92, 118], [-42, 72], [42, 142], [92, 88]]) {
    ctx.fillStyle = "#c4b99d";
    roundedRect(ctx, x + dx - 17, y + 58 - height, 34, height, 5); ctx.fill();
    ctx.fillStyle = "rgba(96,84,68,0.35)";
    ctx.fillRect(x + dx - 17, y + 58 - height, 34, 10);
  }
  ctx.strokeStyle = "#c4b99d"; ctx.lineWidth = 24; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(x, y - 28, 92, Math.PI * 1.05, Math.PI * 1.72); ctx.stroke();
  ctx.strokeStyle = "#4f7a4d"; ctx.lineWidth = 5;
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 105 + i * 34, y + 58);
    ctx.quadraticCurveTo(x - 92 + i * 30, y - 8, x - 108 + i * 36, y - 48 - (i % 3) * 18);
    ctx.stroke();
  }
}

function drawSummit(ctx, building, time) {
  const { x, y } = building;
  softShadow(ctx, x, y + 70, 104, 28, 0.3);
  ctx.fillStyle = "#8b8f83";
  ctx.beginPath(); ctx.ellipse(x, y + 54, 122, 44, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#b9b29b";
  ctx.beginPath(); ctx.ellipse(x, y + 42, 98, 34, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 8; i += 1) {
    const angle = i / 8 * Math.PI * 2;
    const sx = x + Math.cos(angle) * 82;
    const sy = y + 38 + Math.sin(angle) * 30;
    ctx.fillStyle = "#777d78";
    ctx.beginPath();
    ctx.moveTo(sx - 13, sy + 12); ctx.lineTo(sx - 7, sy - 34 - (i % 3) * 8); ctx.lineTo(sx + 12, sy - 24); ctx.lineTo(sx + 15, sy + 12); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = `rgba(217,167,255,${0.35 + Math.sin(time * 2.4) * 0.12})`;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x, y + 42, 76, 27, 0, 0, Math.PI * 2); ctx.stroke();
}

export function drawBuilding(ctx, building, time, state) {
  if (building.kind === "shrine") drawShrine(ctx, building, time, state.litBeacons.length);
  else if (building.kind === "windmill") drawWindmill(ctx, building, time);
  else if (building.kind === "tower") drawTower(ctx, building, time);
  else if (building.kind === "lighthouse") drawLighthouse(ctx, building, time, state.litBeacons.includes("lantern"));
  else if (building.kind === "ruins") drawRuins(ctx, building);
  else if (building.kind === "summit") drawSummit(ctx, building, time);
  else drawHouseLike(ctx, building, time);
}

export function drawBeacon(ctx, beacon, time, lit) {
  const bob = Math.sin(time * 2.2 + beacon.x * 0.01) * 4;
  softShadow(ctx, beacon.x, beacon.y + 42, 48, 15, 0.28);
  ctx.fillStyle = "#6f756f";
  ctx.beginPath();
  ctx.moveTo(beacon.x - 34, beacon.y + 42); ctx.lineTo(beacon.x - 18, beacon.y - 48); ctx.lineTo(beacon.x + 18, beacon.y - 48); ctx.lineTo(beacon.x + 34, beacon.y + 42); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#9aa08f";
  ctx.beginPath();
  ctx.moveTo(beacon.x, beacon.y - 48); ctx.lineTo(beacon.x + 18, beacon.y - 48); ctx.lineTo(beacon.x + 34, beacon.y + 42); ctx.lineTo(beacon.x, beacon.y + 42); ctx.closePath(); ctx.fill();
  if (lit) {
    const beam = ctx.createLinearGradient(beacon.x, beacon.y - 82, beacon.x, beacon.y - 520);
    beam.addColorStop(0, `${beacon.color}99`);
    beam.addColorStop(1, `${beacon.color}00`);
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(beacon.x - 15, beacon.y - 78);
    ctx.lineTo(beacon.x - 58, beacon.y - 520);
    ctx.lineTo(beacon.x + 58, beacon.y - 520);
    ctx.lineTo(beacon.x + 15, beacon.y - 78);
    ctx.closePath(); ctx.fill();
    const glow = ctx.createRadialGradient(beacon.x, beacon.y - 82, 4, beacon.x, beacon.y - 82, 118);
    glow.addColorStop(0, `${beacon.color}cc`);
    glow.addColorStop(1, `${beacon.color}00`);
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(beacon.x, beacon.y - 82, 118, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.translate(beacon.x, beacon.y - 82 + bob);
  ctx.rotate(Math.sin(time * 1.4) * 0.12);
  ctx.fillStyle = lit ? beacon.color : "#8fa3a8";
  ctx.beginPath();
  ctx.moveTo(0, -38); ctx.lineTo(24, -8); ctx.lineTo(12, 34); ctx.lineTo(-12, 34); ctx.lineTo(-24, -8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(12, -6); ctx.lineTo(0, 28); ctx.lineTo(-12, -6); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = lit ? beacon.color : "rgba(230,225,205,0.55)";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(beacon.x, beacon.y + 42, 58 + Math.sin(time * 2.6) * 4, 19, 0, 0, Math.PI * 2); ctx.stroke();
}

export function drawStarShard(ctx, shard, time) {
  const bob = Math.sin(time * 2.6 + shard.x * 0.017) * 7;
  const glow = ctx.createRadialGradient(shard.x, shard.y - 28 + bob, 2, shard.x, shard.y - 28 + bob, 58);
  glow.addColorStop(0, "rgba(255,224,138,0.85)");
  glow.addColorStop(1, "rgba(255,190,92,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(shard.x, shard.y - 28 + bob, 58, 0, Math.PI * 2); ctx.fill();
  softShadow(ctx, shard.x, shard.y + 8, 24, 8, 0.2);
  ctx.save();
  ctx.translate(shard.x, shard.y - 28 + bob);
  ctx.rotate(Math.sin(time * 1.8 + shard.y) * 0.22);
  ctx.fillStyle = "#ffe08a";
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 ? 11 : 27;
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff7d6";
  ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawSign(ctx, sign) {
  softShadow(ctx, sign.x, sign.y + 18, 30, 9, 0.22);
  ctx.fillStyle = "#5f412c";
  ctx.fillRect(sign.x - 5, sign.y - 28, 10, 48);
  ctx.fillStyle = "#a97a4d";
  roundedRect(ctx, sign.x - 42, sign.y - 62, 84, 38, 6); ctx.fill();
  ctx.strokeStyle = "#6b4630"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#3d2b1f";
  ctx.font = "700 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(sign.title.split(" ")[0], sign.x, sign.y - 38);
}

export function drawLamp(ctx, lamp, time, dusk) {
  softShadow(ctx, lamp.x, lamp.y + 16, 22, 7, 0.2);
  ctx.strokeStyle = "#4a3a2c"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(lamp.x, lamp.y + 16); ctx.lineTo(lamp.x, lamp.y - 48); ctx.quadraticCurveTo(lamp.x, lamp.y - 62, lamp.x + 18, lamp.y - 58); ctx.stroke();
  const flicker = 0.82 + Math.sin(time * 9 + lamp.phase) * 0.12;
  if (dusk > 0.08) {
    const glow = ctx.createRadialGradient(lamp.x + 20, lamp.y - 48, 2, lamp.x + 20, lamp.y - 48, 72 * dusk);
    glow.addColorStop(0, `rgba(255,205,110,${0.55 * dusk * flicker})`);
    glow.addColorStop(1, "rgba(255,180,80,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lamp.x + 20, lamp.y - 48, 72 * dusk, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#3d2b1f";
  roundedRect(ctx, lamp.x + 10, lamp.y - 62, 20, 28, 5); ctx.fill();
  ctx.fillStyle = "#ffd98a";
  roundedRect(ctx, lamp.x + 14, lamp.y - 57, 12, 18, 3); ctx.fill();
}

export function drawSpring(ctx, spring, time) {
  ctx.fillStyle = "rgba(127,231,255,0.5)";
  ctx.beginPath(); ctx.ellipse(spring.x, spring.y, 58, 30, -0.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.72)"; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    const phase = (time * 0.45 + i / 3) % 1;
    ctx.globalAlpha = 1 - phase;
    ctx.beginPath(); ctx.ellipse(spring.x, spring.y, 18 + phase * 42, 8 + phase * 20, -0.1, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#9be7ff";
  ctx.font = "700 22px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("+", spring.x, spring.y - 34 + Math.sin(time * 2.4) * 3);
}

export function drawThornPatch(ctx, patch, time) {
  ctx.fillStyle = "rgba(74,54,78,0.36)";
  ctx.beginPath(); ctx.ellipse(patch.x, patch.y, patch.r, patch.r * 0.58, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#4a3550"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (let i = 0; i < 22; i += 1) {
    const angle = i * 2.399;
    const radius = patch.r * (0.25 + (i % 7) / 9);
    const x = patch.x + Math.cos(angle) * radius;
    const y = patch.y + Math.sin(angle) * radius * 0.55;
    const sway = Math.sin(time * 1.7 + i) * 3;
    ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.quadraticCurveTo(x + sway, y - 18, x + 14 + sway, y - 34); ctx.stroke();
    ctx.fillStyle = "#c77da8";
    ctx.beginPath(); ctx.arc(x + 14 + sway, y - 34, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPersonBody(ctx, person, palette, isPlayer = false) {
  const moving = person.moving;
  const bob = moving ? Math.abs(Math.sin(person.walkCycle)) * 4 : Math.sin(person.walkCycle) * 1.2;
  const facing = Math.cos(person.angle) < -0.18 ? -1 : 1;
  const bodyScale = isPlayer ? 1.46 : 1.14;
  softShadow(ctx, person.x, person.y + 18 * bodyScale / 1.14, 27 * bodyScale / 1.14, 10, 0.3);
  if (isPlayer) {
    // Warm lantern-light pool on the ground around the hero.
    const pool = ctx.createRadialGradient(person.x, person.y + 6, 6, person.x, person.y + 6, 118);
    pool.addColorStop(0, "rgba(255,214,130,0.34)");
    pool.addColorStop(1, "rgba(255,214,130,0)");
    ctx.fillStyle = pool;
    ctx.beginPath(); ctx.ellipse(person.x, person.y + 10, 118, 52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,224,138,0.95)";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(person.x, person.y + 30, 46, 17, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(person.x, person.y + 30, 56, 21, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.save();
  ctx.translate(person.x, person.y - bob);
  ctx.scale(facing * bodyScale, bodyScale);
  const legSwing = moving ? Math.sin(person.walkCycle) * 13 : 3;
  ctx.strokeStyle = "#3d3348"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(-8 + legSwing, 27); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, 8); ctx.lineTo(9 - legSwing, 27); ctx.stroke();
  ctx.fillStyle = palette.cloak;
  ctx.beginPath();
  ctx.moveTo(-22, 18);
  ctx.quadraticCurveTo(-25, -24, -9, -42);
  ctx.quadraticCurveTo(8, -50, 20, -34);
  ctx.quadraticCurveTo(27, -4, 20, 20);
  ctx.quadraticCurveTo(0, 29, -22, 18);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(24,32,40,0.65)";
  ctx.lineWidth = 3.4;
  ctx.stroke();
  // Cloak fold shading so the silhouette reads at a glance.
  ctx.strokeStyle = "rgba(0,0,0,0.20)";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-8, -36); ctx.quadraticCurveTo(-12, -6, -9, 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, -38); ctx.quadraticCurveTo(13, -8, 10, 20); ctx.stroke();
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.moveTo(-18, 14); ctx.quadraticCurveTo(0, 24, 19, 13); ctx.lineTo(16, 24); ctx.quadraticCurveTo(0, 32, -15, 24); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = palette.cloak; ctx.lineWidth = 10;
  const armSwing = moving ? Math.sin(person.walkCycle) * 9 : 2;
  ctx.beginPath(); ctx.moveTo(14, -24); ctx.lineTo(28, -2 + armSwing); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, -24); ctx.lineTo(-25, -3 - armSwing); ctx.stroke();
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath(); ctx.arc(28, -1 + armSwing, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-25, -2 - armSwing, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f0c39a";
  ctx.beginPath(); ctx.arc(2, -48, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = palette.hood;
  ctx.beginPath();
  ctx.arc(0, -52, 21, Math.PI * 0.95, Math.PI * 2.08);
  ctx.quadraticCurveTo(20, -34, 8, -30);
  ctx.quadraticCurveTo(-12, -34, -19, -42);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2d2438";
  ctx.beginPath(); ctx.arc(9, -48, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(90,45,40,0.7)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(8, -41, 5, 0.15, Math.PI * 0.72); ctx.stroke();
  if (isPlayer) {
    ctx.fillStyle = "#8a5a35";
    roundedRect(ctx, -31, -30, 19, 34, 7); ctx.fill();
    ctx.fillStyle = "#f4c46f"; ctx.fillRect(-27, -22, 11, 5);
    ctx.strokeStyle = "#5f412c"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(28, -1 + armSwing); ctx.lineTo(38, 8 + armSwing); ctx.stroke();
    const glow = ctx.createRadialGradient(40, 17 + armSwing, 2, 40, 17 + armSwing, 78);
    glow.addColorStop(0, "rgba(255,226,150,0.85)");
    glow.addColorStop(0.4, "rgba(255,205,110,0.38)");
    glow.addColorStop(1, "rgba(255,190,92,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(40, 17 + armSwing, 78, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3d2b1f"; roundedRect(ctx, 30, 3 + armSwing, 20, 27, 5); ctx.fill();
    ctx.strokeStyle = "#ffe08a"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#ffe08a"; roundedRect(ctx, 35, 9 + armSwing, 10, 15, 2); ctx.fill();
    ctx.fillStyle = "#fff7d6"; ctx.beginPath(); ctx.arc(40, 16 + armSwing, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ff8fab"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-8, -34); ctx.quadraticCurveTo(-30, -26 + Math.sin(person.walkCycle * 0.7) * 5, -38, -12); ctx.stroke();
  }
  ctx.restore();
}

export function drawTraveler(ctx, player) {
  drawPersonBody(ctx, player, { cloak: "#3e7f88", hood: "#2e646e", accent: "#f4c46f" }, true);
}

export function drawVillager(ctx, npc) {
  drawPersonBody(ctx, npc, { cloak: npc.color, hood: npc.color, accent: npc.accent }, false);
}

export function drawAnimal(ctx, animal, time) {
  const facing = Math.cos(animal.angle) < 0 ? -1 : 1;
  const grazeDip = animal.moving ? 0 : Math.max(0, Math.sin(animal.graze * 1.7)) * 9;
  softShadow(ctx, animal.x, animal.y + 16, 34, 11, 0.22);
  ctx.save();
  ctx.translate(animal.x, animal.y);
  ctx.scale(facing, 1);
  ctx.strokeStyle = animal.kind === "sheep" ? "#6b5a4a" : "#5d4632";
  ctx.lineWidth = 6; ctx.lineCap = "round";
  const step = animal.moving ? Math.sin(time * 9 + animal.x) * 7 : 0;
  for (const [lx, phase] of [[-18, 0], [-7, 1], [15, 1], [25, 0]]) {
    ctx.beginPath(); ctx.moveTo(lx, 8); ctx.lineTo(lx + (phase ? step : -step), 27); ctx.stroke();
  }
  if (animal.kind === "sheep") {
    ctx.fillStyle = "#f2ead8";
    for (const [dx, dy, r] of [[-22, -8, 20], [0, -16, 25], [22, -7, 20], [4, 2, 24]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#6b5a4a";
    ctx.beginPath(); ctx.ellipse(39, -4 + grazeDip, 14, 10, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2d2438"; ctx.beginPath(); ctx.arc(45, -7 + grazeDip, 2.5, 0, Math.PI * 2); ctx.fill();
  } else if (animal.kind === "deer") {
    ctx.fillStyle = "#a9744f";
    ctx.beginPath(); ctx.ellipse(0, -5, 38, 21, -0.05, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#a9744f"; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(28, -14); ctx.quadraticCurveTo(43, -34, 52, -42 + grazeDip); ctx.stroke();
    ctx.fillStyle = "#bd865c";
    ctx.beginPath(); ctx.ellipse(58, -42 + grazeDip, 16, 10, 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e8d3a8"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(50, -50 + grazeDip); ctx.lineTo(42, -72 + grazeDip); ctx.moveTo(46, -62 + grazeDip); ctx.lineTo(32, -68 + grazeDip); ctx.stroke();
    ctx.fillStyle = "#fff3d6";
    for (const [dx, dy] of [[-18, -12], [2, -4], [16, -16]]) { ctx.beginPath(); ctx.arc(dx, dy, 4, 0, Math.PI * 2); ctx.fill(); }
  } else {
    ctx.fillStyle = "#c96f35";
    ctx.beginPath(); ctx.ellipse(0, -4, 34, 17, -0.04, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(24, -14); ctx.lineTo(52, -22 + grazeDip); ctx.lineTo(38, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f4e3ba";
    ctx.beginPath(); ctx.moveTo(-28, -8); ctx.quadraticCurveTo(-62, -24, -70, 2); ctx.quadraticCurveTo(-48, 16, -26, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8a4a28";
    ctx.beginPath(); ctx.moveTo(30, -18); ctx.lineTo(36, -38); ctx.lineTo(44, -18); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawSailCart(ctx, vehicle, time, driving, inWater) {
  const bob = inWater ? Math.sin(time * 2.4 + vehicle.x * 0.01) * 3 : 0;
  softShadow(ctx, vehicle.x, vehicle.y + 28, 66, 18, inWater ? 0.16 : 0.28);
  if (inWater) {
    ctx.strokeStyle = "rgba(220,250,255,0.55)"; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i += 1) {
      const phase = (time * 0.55 + i / 3) % 1;
      ctx.globalAlpha = 1 - phase;
      ctx.beginPath(); ctx.ellipse(vehicle.x, vehicle.y + 24, 48 + phase * 58, 13 + phase * 18, vehicle.angle, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.translate(vehicle.x, vehicle.y + bob);
  ctx.rotate(vehicle.angle);
  ctx.scale(1.34, 1.34);
  ctx.fillStyle = "#6b4630";
  ctx.beginPath();
  ctx.moveTo(-62, 18); ctx.quadraticCurveTo(-48, 42, 0, 46); ctx.quadraticCurveTo(54, 42, 70, 10); ctx.lineTo(52, -8); ctx.lineTo(-48, -8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(40,28,20,0.7)"; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.fillStyle = "#a97a4d";
  ctx.beginPath();
  ctx.moveTo(-52, 8); ctx.lineTo(58, 8); ctx.lineTo(42, 28); ctx.quadraticCurveTo(0, 38, -38, 28); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#5f412c"; ctx.lineWidth = 5;
  for (let x = -42; x <= 42; x += 21) { ctx.beginPath(); ctx.moveTo(x, 9); ctx.lineTo(x - 5, 31); ctx.stroke(); }
  if (!inWater) {
    for (const wx of [-38, 38]) {
      ctx.fillStyle = "#3d2b1f"; ctx.beginPath(); ctx.arc(wx, 42, 17, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#d8bd83"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(wx - 13, 42); ctx.lineTo(wx + 13, 42); ctx.moveTo(wx, 29); ctx.lineTo(wx, 55); ctx.stroke();
    }
  }
  ctx.strokeStyle = "#5f412c"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-4, 12); ctx.lineTo(-4, -112); ctx.stroke();
  const sailBillow = Math.sin(time * 2.1) * 7;
  ctx.fillStyle = "#f7ead0";
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.quadraticCurveTo(58 + sailBillow, -76, 48, -18);
  ctx.quadraticCurveTo(24, -30, 0, -24);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(107,70,48,0.65)"; ctx.lineWidth = 3; ctx.stroke();
  // Sail seams catching the dusk.
  ctx.strokeStyle = "rgba(183,140,92,0.5)"; ctx.lineWidth = 2;
  for (const t of [0.3, 0.55, 0.8]) {
    ctx.beginPath();
    ctx.moveTo(2, -108 + t * 84);
    ctx.quadraticCurveTo(30 + sailBillow * t, -92 + t * 72, 46 - t * 6, -24 - (1 - t) * 8);
    ctx.stroke();
  }
  ctx.fillStyle = "#b6533f";
  ctx.beginPath();
  ctx.moveTo(0, -108); ctx.quadraticCurveTo(34 + sailBillow * 0.5, -88, 42, -58); ctx.quadraticCurveTo(20, -66, 0, -62); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd98a";
  ctx.beginPath();
  ctx.moveTo(0, -112); ctx.lineTo(38, -104 + Math.sin(time * 5) * 3); ctx.lineTo(0, -94); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#315d63";
  roundedRect(ctx, -48, -22, 34, 30, 7); ctx.fill();
  ctx.fillStyle = "#f4c46f"; ctx.fillRect(-43, -14, 24, 5);
  if (driving) {
    ctx.fillStyle = "#3e7f88";
    ctx.beginPath(); ctx.ellipse(-24, -24, 19, 27, 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(24,32,40,0.6)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#f0c39a"; ctx.beginPath(); ctx.arc(-22, -55, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2e646e";
    ctx.beginPath(); ctx.arc(-24, -59, 18, Math.PI, Math.PI * 2); ctx.quadraticCurveTo(-4, -42, -18, -39); ctx.quadraticCurveTo(-36, -43, -41, -52); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#3e7f88"; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-12, -32); ctx.lineTo(12, -14); ctx.stroke();
  }
  const glow = ctx.createRadialGradient(58, -2, 2, 58, -2, 44);
  glow.addColorStop(0, "rgba(255,220,140,0.68)");
  glow.addColorStop(1, "rgba(255,190,92,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(58, -2, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3d2b1f"; roundedRect(ctx, 50, -14, 16, 22, 4); ctx.fill();
  ctx.fillStyle = "#ffe08a"; roundedRect(ctx, 54, -9, 8, 12, 2); ctx.fill();
  ctx.restore();
}

export function drawWisp(ctx, wisp, time) {
  if (wisp.dispersed > 0) return;
  const bob = Math.sin(time * 3.1 + wisp.phase) * 8;
  const glow = ctx.createRadialGradient(wisp.x, wisp.y - 28 + bob, 2, wisp.x, wisp.y - 28 + bob, 62);
  glow.addColorStop(0, "rgba(150,120,255,0.48)");
  glow.addColorStop(1, "rgba(90,60,180,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(wisp.x, wisp.y - 28 + bob, 62, 0, Math.PI * 2); ctx.fill();
  softShadow(ctx, wisp.x, wisp.y + 16, 28, 9, 0.24);
  ctx.save();
  ctx.translate(wisp.x, wisp.y - 28 + bob);
  ctx.fillStyle = "rgba(45,36,72,0.92)";
  ctx.beginPath();
  ctx.moveTo(-25, 22);
  ctx.quadraticCurveTo(-34, -18, -12, -38);
  ctx.quadraticCurveTo(8, -54, 24, -30);
  ctx.quadraticCurveTo(34, 2, 20, 24);
  ctx.lineTo(10, 12); ctx.lineTo(0, 28); ctx.lineTo(-11, 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#bffcff";
  ctx.beginPath(); ctx.arc(-8, -18, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(10, -18, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(191,252,255,0.8)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(1, -4, 8, 0.15, Math.PI - 0.15); ctx.stroke();
  ctx.restore();
}

export function drawParticles(ctx, particles) {
  for (const particle of particles) {
    const alpha = Math.max(0, 1 - particle.life / particle.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = particle.color;
    ctx.translate(particle.x, particle.y);
    if (particle.shape === "star") {
      ctx.rotate(particle.life * 4);
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const radius = i % 2 ? particle.size * 0.45 : particle.size;
        const angle = -Math.PI / 2 + i * Math.PI / 5;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(0, 0, particle.size * (0.55 + alpha * 0.45), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
