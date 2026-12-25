// Screen-space interface: quest tracker, compass, maps, dialogue and menus.

import { BEACONS, LANDMARKS, LAKE, NPCS, RIVER, ROADS, STAR_SHARDS, WORLD, ZONES } from "./world-data.js";
import { ACHIEVEMENTS, journalSummary, weatherLabel } from "./journal.js";
import { beaconCount, formatElapsed, shardCount } from "./quests.js";

function panel(ctx, x, y, w, h, options = {}) {
  ctx.save();
  ctx.shadowColor = "rgba(20,28,24,0.38)";
  ctx.shadowBlur = options.blur ?? 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = options.fill ?? "rgba(34,43,36,0.82)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, options.radius ?? 18);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = options.stroke ?? "rgba(255,224,138,0.42)";
  ctx.lineWidth = options.lineWidth ?? 2;
  ctx.stroke();
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const previousAlign = ctx.textAlign;
  ctx.textAlign = "left";
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length >= maxLines) break;
    } else {
      line = trial;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  lines.forEach((item, index) => ctx.fillText(item, x, y + index * lineHeight));
  ctx.textAlign = previousAlign;
  return lines.length;
}

function drawButton(ctx, state, input, button) {
  const hovered = input.mouse.x >= button.x && input.mouse.x <= button.x + button.w &&
    input.mouse.y >= button.y && input.mouse.y <= button.y + button.h;
  state.buttons.push(button);
  ctx.save();
  ctx.shadowColor = "rgba(20,28,24,0.35)";
  ctx.shadowBlur = hovered ? 16 : 8;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = button.primary
    ? hovered ? "#f4c46f" : "#e9ad4f"
    : hovered ? "rgba(255,243,214,0.94)" : "rgba(255,243,214,0.82)";
  ctx.beginPath();
  ctx.roundRect(button.x, button.y, button.w, button.h, 14);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = button.primary ? "#8a5a24" : "rgba(91,64,48,0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#3d2b1f";
  ctx.font = "700 19px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
  ctx.restore();
  return hovered;
}

function drawShardIcon(ctx, x, y, size, filled = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? "#ffe08a" : "rgba(255,243,214,0.28)";
  ctx.strokeStyle = filled ? "#b5792e" : "rgba(255,243,214,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 ? size * 0.45 : size;
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawBeaconIcon(ctx, x, y, color, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = lit ? color : "rgba(255,243,214,0.30)";
  ctx.beginPath();
  ctx.moveTo(0, -15); ctx.lineTo(10, -3); ctx.lineTo(6, 14); ctx.lineTo(-6, 14); ctx.lineTo(-10, -3); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = lit ? "#fff3d6" : "rgba(255,243,214,0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawQuestTracker(ctx, state, objective) {
  panel(ctx, 22, 20, 372, 156, { fill: "rgba(34,43,36,0.86)" });
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("STARFALL VALE · BEACON QUEST", 42, 47);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 24px Georgia, serif";
  wrapText(ctx, objective.title, 42, 79, 292, 28, 1);
  ctx.fillStyle = "rgba(255,243,214,0.86)";
  ctx.font = "17px Georgia, serif";
  wrapText(ctx, objective.detail, 42, 106, 330, 21, 2);
  const target = objective.target;
  const dist = Math.round(Math.hypot(target.x - state.player.x, target.y - state.player.y) / 10);
  const angle = Math.atan2(target.y - state.player.y, target.x - state.player.x);
  ctx.save();
  ctx.translate(356, 58);
  ctx.rotate(angle);
  ctx.fillStyle = "#ffe08a";
  ctx.beginPath(); ctx.moveTo(17, 0); ctx.lineTo(-10, -9); ctx.lineTo(-5, 0); ctx.lineTo(-10, 9); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#ffe08a";
  ctx.font = "700 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(`${dist} m`, 356, 91);
  ctx.textAlign = "left";
  const weather = weatherLabel(state);
  ctx.fillStyle = "rgba(255,243,214,0.82)";
  ctx.font = "15px Georgia, serif";
  ctx.fillText(`${weather.icon} ${weather.label}`, 42, 160);
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 15px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText(`✦ ${state.achievements.length}/${ACHIEVEMENTS.length} honours · J journal`, 374, 160);
  ctx.textAlign = "left";
}

function drawCompass(ctx, state, objective, width) {
  const w = 390;
  const x = width / 2 - w / 2;
  panel(ctx, x, 20, w, 48, { fill: "rgba(34,43,36,0.72)", radius: 24 });
  const directions = [
    { label: "N", angle: -Math.PI / 2 }, { label: "E", angle: 0 },
    { label: "S", angle: Math.PI / 2 }, { label: "W", angle: Math.PI },
  ];
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const direction of directions) {
    let delta = direction.angle - state.player.angle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    const px = width / 2 + delta / Math.PI * (w / 2 - 28);
    const alpha = Math.max(0.25, 1 - Math.abs(delta) / Math.PI);
    ctx.fillStyle = `rgba(255,243,214,${alpha})`;
    ctx.font = direction.label === "N" ? "700 21px Georgia, serif" : "700 18px Georgia, serif";
    ctx.fillText(direction.label, px, 45);
  }
  const targetAngle = Math.atan2(objective.target.y - state.player.y, objective.target.x - state.player.x);
  let delta = targetAngle - state.player.angle;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  const markerX = width / 2 + delta / Math.PI * (w / 2 - 28);
  drawShardIcon(ctx, markerX, 30, 9, true);
  ctx.fillStyle = "#ffe08a";
  ctx.beginPath();
  ctx.moveTo(width / 2, 58); ctx.lineTo(width / 2 - 7, 70); ctx.lineTo(width / 2 + 7, 70); ctx.closePath(); ctx.fill();
}

function mapPoint(rect, x, y) {
  return {
    x: rect.x + (x / WORLD.width) * rect.w,
    y: rect.y + (y / WORLD.height) * rect.h,
  };
}

function drawMapBase(ctx, rect, state, objective, detailed) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, detailed ? 22 : 14);
  ctx.clip();
  const gradient = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.w, rect.y + rect.h);
  gradient.addColorStop(0, "#6f9a55");
  gradient.addColorStop(0.55, "#86ad5d");
  gradient.addColorStop(1, "#a9a06d");
  ctx.fillStyle = gradient;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  for (const zone of ZONES) {
    const point = mapPoint(rect, zone.x, zone.y);
    ctx.fillStyle = `${zone.color}66`;
    ctx.beginPath();
    ctx.ellipse(point.x, point.y, zone.rx / WORLD.width * rect.w, zone.ry / WORLD.height * rect.h, -0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const road of ROADS) {
    ctx.strokeStyle = "rgba(92,70,45,0.78)";
    ctx.lineWidth = detailed ? 7 : 4;
    ctx.beginPath();
    road.points.forEach(([x, y], index) => {
      const point = mapPoint(rect, x, y);
      if (index === 0) ctx.moveTo(point.x, point.y); else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();
    ctx.strokeStyle = "#e3c58d";
    ctx.lineWidth = detailed ? 4 : 2.4;
    ctx.stroke();
  }
  ctx.strokeStyle = "#4d9db0";
  ctx.lineWidth = detailed ? 13 : 7;
  ctx.beginPath();
  RIVER.forEach(([x, y], index) => {
    const point = mapPoint(rect, x, y);
    if (index === 0) ctx.moveTo(point.x, point.y); else ctx.lineTo(point.x, point.y);
  });
  ctx.stroke();
  const lake = mapPoint(rect, LAKE.x, LAKE.y);
  ctx.fillStyle = "#4d9db0";
  ctx.beginPath();
  ctx.ellipse(lake.x, lake.y, LAKE.rx / WORLD.width * rect.w, LAKE.ry / WORLD.height * rect.h, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7fae56";
  ctx.beginPath(); ctx.ellipse(lake.x, lake.y, detailed ? 18 : 9, detailed ? 13 : 7, 0, 0, Math.PI * 2); ctx.fill();

  if (objective?.route?.length) {
    ctx.strokeStyle = "#ffe08a";
    ctx.lineWidth = detailed ? 5 : 3;
    ctx.setLineDash([2, detailed ? 11 : 7]);
    ctx.lineCap = "round";
    ctx.beginPath();
    objective.route.forEach((routePoint, index) => {
      const point = mapPoint(rect, routePoint.x, routePoint.y);
      if (index === 0) ctx.moveTo(point.x, point.y); else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }

  for (const shard of STAR_SHARDS) {
    if (state.collectedShards.includes(shard.id)) continue;
    const point = mapPoint(rect, shard.x, shard.y);
    drawShardIcon(ctx, point.x, point.y, detailed ? 8 : 5, true);
  }
  for (const beacon of BEACONS) {
    const point = mapPoint(rect, beacon.x, beacon.y);
    drawBeaconIcon(ctx, point.x, point.y, beacon.color, state.litBeacons.includes(beacon.id));
  }
  for (const place of LANDMARKS) {
    const point = mapPoint(rect, place.x, place.y);
    const discovered = state.discovered.includes(place.id);
    ctx.fillStyle = discovered ? "#fff3d6" : "rgba(255,243,214,0.58)";
    ctx.strokeStyle = "rgba(61,43,31,0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(point.x, point.y, detailed ? 6 : 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (detailed) {
      const labelOffsets = {
        emberwick: [-42, -22], "home-shrine": [36, -28], market: [-36, 24],
        sunwheel: [0, -16], "mirror-lake": [0, -18], "lantern-coast": [0, -20],
        skyroot: [0, -18], "veil-falls": [-6, -18],
      };
      const [offsetX, offsetY] = labelOffsets[place.id] ?? [0, -13];
      ctx.font = "700 16px Georgia, serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(34,43,36,0.72)";
      ctx.strokeText(place.shortName, point.x + offsetX, point.y + offsetY);
      ctx.fillStyle = discovered ? "#fff3d6" : "rgba(255,243,214,0.78)";
      ctx.fillText(place.shortName, point.x + offsetX, point.y + offsetY);
    }
  }
  const vehicle = mapPoint(rect, state.vehicle.x, state.vehicle.y);
  ctx.save();
  ctx.translate(vehicle.x, vehicle.y);
  ctx.rotate(state.vehicle.angle);
  ctx.fillStyle = "#f7ead0";
  ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(12, 8); ctx.lineTo(-12, 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#6b4630"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  const player = mapPoint(rect, state.player.x, state.player.y);
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(state.player.angle);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#315d63";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(-10, -9); ctx.lineTo(-5, 0); ctx.lineTo(-10, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  const target = mapPoint(rect, objective.target.x, objective.target.y);
  ctx.strokeStyle = "#ffe08a";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(target.x, target.y, detailed ? 17 : 11, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = "rgba(255,224,138,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(rect.x, rect.y, rect.w, rect.h, detailed ? 22 : 14); ctx.stroke();
}

function drawMinimap(ctx, state, objective, width) {
  const rect = { x: width - 252, y: 20, w: 230, h: 164 };
  panel(ctx, rect.x - 8, rect.y - 8, rect.w + 16, rect.h + 42, { fill: "rgba(34,43,36,0.84)" });
  drawMapBase(ctx, rect, state, objective, false);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("STARFALL VALE", rect.x + 2, rect.y + rect.h + 25);
  ctx.fillStyle = "rgba(255,243,214,0.78)";
  ctx.font = "14px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText("M · full map", rect.x + rect.w - 2, rect.y + rect.h + 25);
  ctx.textAlign = "left";
  // Compass rose pinned to the minimap's north-east corner.
  const cx = rect.x + rect.w - 24;
  const cy = rect.y + 26;
  ctx.save();
  ctx.fillStyle = "rgba(34,43,36,0.78)";
  ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,224,138,0.8)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#ffe08a";
  ctx.beginPath(); ctx.moveTo(cx, cy - 14); ctx.lineTo(cx + 5, cy + 3); ctx.lineTo(cx, cy); ctx.lineTo(cx - 5, cy + 3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,243,214,0.85)";
  ctx.beginPath(); ctx.moveTo(cx, cy + 13); ctx.lineTo(cx + 4, cy + 2); ctx.lineTo(cx - 4, cy + 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 11px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("N", cx, cy - 22 + 4);
  ctx.restore();
  ctx.textAlign = "left";
}

function drawVitals(ctx, state, height) {
  const x = 22;
  const y = height - 118;
  panel(ctx, x, y, 330, 96, { fill: "rgba(34,43,36,0.80)" });
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 16px Georgia, serif";
  ctx.fillText("Lantern health", x + 18, y + 28);
  ctx.fillStyle = "rgba(255,243,214,0.22)";
  ctx.beginPath(); ctx.roundRect(x + 18, y + 38, 190, 13, 7); ctx.fill();
  ctx.fillStyle = state.health > 32 ? "#7fb069" : "#e86a5e";
  ctx.beginPath(); ctx.roundRect(x + 18, y + 38, 190 * Math.max(0, state.health) / 100, 13, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,243,214,0.22)";
  ctx.beginPath(); ctx.roundRect(x + 18, y + 61, 190, 10, 5); ctx.fill();
  ctx.fillStyle = "#7fe7ff";
  ctx.beginPath(); ctx.roundRect(x + 18, y + 61, 190 * Math.max(0, state.stamina) / 100, 10, 5); ctx.fill();
  drawShardIcon(ctx, x + 240, y + 34, 15, true);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 20px Georgia, serif";
  ctx.fillText(`${shardCount(state)}/12`, x + 262, y + 41);
  BEACONS.forEach((beacon, index) => {
    drawBeaconIcon(ctx, x + 238 + index * 34, y + 70, beacon.color, state.litBeacons.includes(beacon.id));
  });
  ctx.fillStyle = "rgba(255,243,214,0.66)";
  ctx.font = "12px Georgia, serif";
  ctx.fillText("stamina", x + 18, y + 88);
}

function drawContextPrompt(ctx, state, width, height) {
  if (!state.prompt) return;
  ctx.font = "700 19px Georgia, serif";
  const textWidth = ctx.measureText(state.prompt).width;
  const w = Math.min(width - 80, textWidth + 54);
  const x = width / 2 - w / 2;
  const y = height - 76;
  panel(ctx, x, y, w, 50, { fill: "rgba(45,38,58,0.86)", radius: 25 });
  ctx.fillStyle = "#fff3d6";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(state.prompt, width / 2, y + 26);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function drawToast(ctx, state, width) {
  if (!state.toast || state.toastTimer <= 0) return;
  const alpha = Math.min(1, state.toastTimer / 0.45);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = "700 19px Georgia, serif";
  const w = Math.min(width - 100, ctx.measureText(state.toast).width + 56);
  panel(ctx, width / 2 - w / 2, 82, w, 48, { fill: "rgba(91,58,28,0.90)", radius: 24 });
  ctx.fillStyle = "#fff3d6";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(state.toast, width / 2, 107);
  ctx.restore();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function drawFooterHints(ctx, state, width, height) {
  const phase = state.dusk < 0.28 ? "Golden hour" : state.dusk < 0.68 ? "Amber dusk" : "Starlit evening";
  const weather = weatherLabel(state);
  const text = `${phase} · ${weather.icon} ${weather.label} · ${formatElapsed(state.elapsed)} · WASD move · E talk · F sail-cart · Space lantern · M map · J journal`;
  ctx.font = "15px Georgia, serif";
  const w = ctx.measureText(text).width + 36;
  panel(ctx, width - w - 22, height - 58, w, 38, { fill: "rgba(34,43,36,0.70)", radius: 19, blur: 8 });
  ctx.fillStyle = "rgba(255,243,214,0.88)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width - w / 2 - 22, height - 38);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function drawAchievementToast(ctx, state, width, height) {
  const toast = state.achievementToast;
  if (!toast) return;
  const alpha = Math.min(1, toast.timer / 0.5, (4.6 - toast.timer) / 0.35 + 0.2);
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  const w = 430;
  const x = width / 2 - w / 2;
  const y = height - 196;
  panel(ctx, x, y, w, 78, { fill: "rgba(63,44,24,0.94)", stroke: "rgba(255,224,138,0.95)", lineWidth: 2.5, radius: 20, blur: 26 });
  drawShardIcon(ctx, x + 44, y + 39, 21, true);
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 14px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("HONOUR EARNED", x + 82, y + 30);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 23px Georgia, serif";
  ctx.fillText(`${toast.icon} ${toast.title}`, x + 82, y + 58);
  ctx.restore();
  ctx.textAlign = "left";
}

export function drawHud(ctx, state, objective, input) {
  const { width, height } = ctx.canvas;
  if (!state.mapOpen) {
    drawQuestTracker(ctx, state, objective);
    drawCompass(ctx, state, objective, width);
    drawMinimap(ctx, state, objective, width);
    drawVitals(ctx, state, height);
    if (state.shot !== "cover") drawFooterHints(ctx, state, width, height);
  }
  drawToast(ctx, state, width);
  drawAchievementToast(ctx, state, width, height);
  drawContextPrompt(ctx, state, width, height);
  if (input.touch.active) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,243,214,0.72)";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(input.touch.startX, input.touch.startY, 58, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(255,224,138,0.9)";
    ctx.beginPath();
    ctx.arc(input.touch.startX + input.touch.vectorX * 42, input.touch.startY + input.touch.vectorY * 42, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawFullMap(ctx, state, objective, input) {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = "rgba(20,28,24,0.58)";
  ctx.fillRect(0, 0, width, height);
  const panelW = Math.min(width - 72, 1060);
  const panelH = Math.min(height - 62, 650);
  const x = width / 2 - panelW / 2;
  const y = height / 2 - panelH / 2;
  panel(ctx, x, y, panelW, panelH, { fill: "rgba(43,52,42,0.96)", radius: 26, blur: 28 });
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 17px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("THE VALLEY OF THREE LIGHTS", x + 34, y + 42);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 36px Georgia, serif";
  ctx.fillText("Starfall Vale", x + 34, y + 82);
  ctx.font = "18px Georgia, serif";
  ctx.fillStyle = "rgba(255,243,214,0.86)";
  ctx.fillText(objective.title, x + 34, y + 112);
  const sideW = 292;
  const rect = { x: x + 34, y: y + 132, w: panelW - 68 - sideW - 22, h: panelH - 206 };
  drawMapBase(ctx, rect, state, objective, true);
  drawMapSidebar(ctx, state, objective, x + panelW - 34 - sideW, y + 132, sideW, panelH - 206);
  ctx.fillStyle = "rgba(255,243,214,0.88)";
  ctx.font = "16px Georgia, serif";
  ctx.fillText("Gold dashes: your route   ★ star shard   ◆ beacon   ▲ sail-cart   white arrow: you", x + 34, y + panelH - 34);
  drawButton(ctx, state, input, {
    id: "close-map", label: "Close map · M", x: x + panelW - 204, y: y + 34, w: 170, h: 46,
  });
}

function progressRow(ctx, x, y, w, label, value, total, color) {
  ctx.fillStyle = "rgba(255,243,214,0.9)";
  ctx.font = "16px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText(label, x, y);
  ctx.fillStyle = "#ffe08a";
  ctx.font = "700 16px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText(`${value}/${total}`, x + w, y);
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255,243,214,0.20)";
  ctx.beginPath(); ctx.roundRect(x, y + 8, w, 9, 5); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x, y + 8, w * Math.min(1, value / total), 9, 5); ctx.fill();
}

function drawMapSidebar(ctx, state, objective, x, y, w, h) {
  panel(ctx, x, y, w, h, { fill: "rgba(34,43,36,0.88)", radius: 20 });
  const summary = journalSummary(state);
  const weather = weatherLabel(state);
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("TRAVELLER'S JOURNAL", x + 22, y + 32);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 20px Georgia, serif";
  wrapText(ctx, objective.title, x + 22, y + 60, w - 44, 24, 1);
  ctx.fillStyle = "rgba(255,243,214,0.85)";
  ctx.font = "15px Georgia, serif";
  ctx.fillText(`${weather.icon} ${weather.label}`, x + 22, y + 88);
  let rowY = y + 120;
  progressRow(ctx, x + 22, rowY, w - 44, "★ Star shards", summary.shardsFound, summary.shardsTotal, "#ffe08a"); rowY += 44;
  progressRow(ctx, x + 22, rowY, w - 44, "◆ Beacons lit", beaconCount(state), 3, "#7fe7ff"); rowY += 44;
  progressRow(ctx, x + 22, rowY, w - 44, "⌖ Landmarks found", summary.landmarksFound, summary.landmarksTotal, "#a9d18e"); rowY += 44;
  progressRow(ctx, x + 22, rowY, w - 44, "♥ Villagers met", summary.villagersMet, summary.villagersTotal, "#ff8fab"); rowY += 44;
  progressRow(ctx, x + 22, rowY, w - 44, "✦ Honours earned", summary.honoursEarned, summary.honoursTotal, "#d9a7ff"); rowY += 50;
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 14px Georgia, serif";
  ctx.fillText("LATEST HONOURS", x + 22, rowY);
  rowY += 26;
  const earned = ACHIEVEMENTS.filter((a) => state.achievements.includes(a.id)).slice(-2);
  ctx.font = "16px Georgia, serif";
  if (!earned.length) {
    ctx.fillStyle = "rgba(255,243,214,0.7)";
    ctx.fillText("None yet — the road is young.", x + 22, rowY);
    rowY += 26;
  }
  for (const honour of earned) {
    ctx.fillStyle = "#ffe08a";
    ctx.fillText(honour.icon, x + 22, rowY);
    ctx.fillStyle = "#fff3d6";
    ctx.fillText(honour.title, x + 48, rowY);
    rowY += 26;
  }
  ctx.fillStyle = "rgba(255,243,214,0.72)";
  ctx.font = "15px Georgia, serif";
  ctx.fillText("Press J for the full journal", x + 22, y + h - 18);
}

export function drawJournal(ctx, state, input) {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = "rgba(20,28,24,0.60)";
  ctx.fillRect(0, 0, width, height);
  const panelW = Math.min(width - 72, 1080);
  const panelH = Math.min(height - 56, 664);
  const x = width / 2 - panelW / 2;
  const y = height / 2 - panelH / 2;
  panel(ctx, x, y, panelW, panelH, { fill: "rgba(43,52,42,0.97)", radius: 26, blur: 28 });
  const summary = journalSummary(state);
  const weather = weatherLabel(state);
  ctx.textAlign = "left";
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 16px Georgia, serif";
  ctx.fillText("THE ROAD SO FAR", x + 36, y + 44);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 38px Georgia, serif";
  ctx.fillText("Traveller's Journal", x + 36, y + 86);
  ctx.font = "17px Georgia, serif";
  ctx.fillStyle = "rgba(255,243,214,0.88)";
  ctx.fillText(
    `${weather.icon} ${weather.label} · ★ ${summary.shardsFound}/${summary.shardsTotal} shards · ◆ ${beaconCount(state)}/3 beacons · ${formatElapsed(state.elapsed)} on the road`,
    x + 36, y + 116,
  );
  drawButton(ctx, state, input, {
    id: "close-journal", label: "Close journal · J", x: x + panelW - 226, y: y + 36, w: 190, h: 46,
  });

  const colW = (panelW - 72 - 36) / 3;
  const colY = y + 152;
  // Column 1: landmarks
  let ly = colY;
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillText(`⌖ LANDMARKS ${summary.landmarksFound}/${summary.landmarksTotal}`, x + 36, ly);
  ly += 30;
  ctx.font = "16px Georgia, serif";
  for (const place of LANDMARKS) {
    const found = state.discovered.includes(place.id);
    ctx.fillStyle = found ? "#a9d18e" : "rgba(255,243,214,0.4)";
    ctx.fillText(found ? "✓" : "·", x + 40, ly);
    ctx.fillStyle = found ? "#fff3d6" : "rgba(255,243,214,0.45)";
    ctx.fillText(found ? place.name : "Undiscovered", x + 64, ly);
    ly += 25;
  }
  // Column 2: shards + villagers
  const col2X = x + 36 + colW + 18;
  let sy = colY;
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillText(`★ STAR SHARDS ${summary.shardsFound}/${summary.shardsTotal}`, col2X, sy);
  sy += 12;
  STAR_SHARDS.forEach((shard, index) => {
    const got = state.collectedShards.includes(shard.id);
    drawShardIcon(ctx, col2X + 18 + (index % 6) * 40, sy + 18 + Math.floor(index / 6) * 42, 15, got);
  });
  sy += 108;
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillText(`♥ VILLAGERS ${summary.villagersMet}/${summary.villagersTotal}`, col2X, sy);
  sy += 30;
  ctx.font = "16px Georgia, serif";
  for (const npc of NPCS) {
    const met = state.talkedTo.includes(npc.id);
    ctx.fillStyle = met ? "#ff8fab" : "rgba(255,243,214,0.4)";
    ctx.fillText(met ? "✓" : "·", col2X + 4, sy);
    ctx.fillStyle = met ? "#fff3d6" : "rgba(255,243,214,0.45)";
    ctx.fillText(met ? `${npc.name} — ${npc.role}` : "Someone you have not met", col2X + 28, sy);
    sy += 25;
  }
  // Column 3: honours
  const col3X = x + 36 + (colW + 18) * 2;
  let hy = colY;
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillText(`✦ HONOURS ${summary.honoursEarned}/${summary.honoursTotal}`, col3X, hy);
  hy += 32;
  for (const honour of ACHIEVEMENTS) {
    const got = state.achievements.includes(honour.id);
    ctx.fillStyle = got ? "#ffe08a" : "rgba(255,243,214,0.35)";
    ctx.font = "700 17px Georgia, serif";
    ctx.fillText(honour.icon, col3X + 2, hy);
    ctx.fillStyle = got ? "#fff3d6" : "rgba(255,243,214,0.5)";
    ctx.font = "700 16px Georgia, serif";
    ctx.fillText(honour.title, col3X + 28, hy);
    ctx.fillStyle = got ? "rgba(255,243,214,0.78)" : "rgba(255,243,214,0.42)";
    ctx.font = "14px Georgia, serif";
    wrapText(ctx, honour.detail, col3X + 28, hy + 19, colW - 34, 17, 1);
    hy += 44;
  }
  ctx.fillStyle = "rgba(255,243,214,0.72)";
  ctx.font = "15px Georgia, serif";
  ctx.fillText("Weather turns on its own wheel: clear sky, rain of light motes, vale mist. Motes mend stamina; mist slows the wisps.", x + 36, y + panelH - 24);
}

// Title treatment for the deterministic cover scene.
export function drawCoverTitle(ctx, state) {
  const { width, height } = ctx.canvas;
  ctx.save();
  const shade = ctx.createLinearGradient(0, height - 240, 0, height);
  shade.addColorStop(0, "rgba(20,28,24,0)");
  shade.addColorStop(1, "rgba(20,28,24,0.62)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, height - 240, width, 240);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillText("A N   O P E N - W O R L D   B E A C O N   Q U E S T", width / 2, height - 128);
  ctx.shadowColor = "rgba(20,28,24,0.75)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 84px Georgia, serif";
  ctx.fillText("Starfall Vale", width / 2, height - 52);
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(255,224,138,0.9)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 300, height - 34);
  ctx.lineTo(width / 2 - 26, height - 34);
  ctx.moveTo(width / 2 + 26, height - 34);
  ctx.lineTo(width / 2 + 300, height - 34);
  ctx.stroke();
  drawShardIcon(ctx, width / 2, height - 34, 13, true);
  ctx.restore();
  ctx.textAlign = "left";
}

export function drawDialogue(ctx, state, input) {
  if (!state.dialogue) return;
  const { width, height } = ctx.canvas;
  const w = Math.min(760, width - 90);
  const x = width / 2 - w / 2;
  const y = height - 218;
  panel(ctx, x, y, w, 142, { fill: "rgba(45,38,58,0.94)", radius: 22, blur: 24 });
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 24px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText(state.dialogue.name, x + 30, y + 42);
  const nameWidth = ctx.measureText(state.dialogue.name).width;
  ctx.fillStyle = "rgba(255,243,214,0.72)";
  ctx.font = "16px Georgia, serif";
  ctx.fillText(state.dialogue.role, x + 48 + nameWidth, y + 42);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "21px Georgia, serif";
  wrapText(ctx, state.dialogue.lines[state.dialogue.index], x + 30, y + 82, w - 60, 27, 2);
  drawButton(ctx, state, input, {
    id: "dialogue-next",
    label: state.dialogue.index >= state.dialogue.lines.length - 1 ? "Farewell · E" : "Continue · E",
    x: x + w - 196, y: y + 88, w: 166, h: 40, primary: true,
  });
}

export function drawStartScreen(ctx, state, input) {
  const { width, height } = ctx.canvas;
  const gradient = ctx.createLinearGradient(0, 0, width * 0.72, 0);
  gradient.addColorStop(0, "rgba(20,32,28,0.88)");
  gradient.addColorStop(0.58, "rgba(20,32,28,0.66)");
  gradient.addColorStop(1, "rgba(20,32,28,0.05)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  const x = Math.max(42, width * 0.055);
  const y = Math.max(42, height * 0.09);
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 18px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("AN OPEN-WORLD BEACON QUEST", x, y);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 76px Georgia, serif";
  ctx.fillText("Starfall", x, y + 78);
  ctx.fillText("Vale", x, y + 150);
  ctx.font = "22px Georgia, serif";
  ctx.fillStyle = "rgba(255,243,214,0.92)";
  wrapText(
    ctx,
    "Cross a living valley on foot and by sail-cart. Gather fallen star shards, wake three beacons, and bring the light home before the wisps dim your lantern.",
    x, y + 198, Math.min(520, width * 0.44), 31, 4,
  );
  const controls = [
    ["WASD / arrows", "walk and steer"],
    ["Mouse click", "set a travel route"],
    ["E / F", "talk · enter sail-cart"],
    ["Space / M", "lantern pulse · map"],
    ["J / Tab", "traveller's journal & honours"],
    ["Shift / P", "sprint · pause"],
  ];
  let controlY = y + 330;
  ctx.font = "17px Georgia, serif";
  for (const [key, action] of controls) {
    ctx.fillStyle = "#ffe08a";
    ctx.font = "700 17px Georgia, serif";
    ctx.fillText(key, x, controlY);
    ctx.fillStyle = "rgba(255,243,214,0.86)";
    ctx.font = "17px Georgia, serif";
    ctx.fillText(action, x + 150, controlY);
    controlY += 27;
  }
  drawButton(ctx, state, input, {
    id: "start", label: "Begin the journey", x, y: height - 112, w: 238, h: 58, primary: true,
  });
  if (state.hasSave) {
    drawButton(ctx, state, input, {
      id: "continue", label: "Continue saved quest", x: x + 256, y: height - 112, w: 246, h: 58,
    });
  }
  if (state.bestTime) {
    ctx.fillStyle = "rgba(255,243,214,0.82)";
    ctx.font = "16px Georgia, serif";
    ctx.fillText(`Best homecoming: ${formatElapsed(state.bestTime)}`, x, height - 28);
  }
}

export function drawPauseScreen(ctx, state, input) {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = "rgba(20,28,24,0.62)";
  ctx.fillRect(0, 0, width, height);
  const w = 520;
  const h = 430;
  const x = width / 2 - w / 2;
  const y = height / 2 - h / 2;
  panel(ctx, x, y, w, h, { fill: "rgba(43,52,42,0.97)", radius: 26, blur: 28 });
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("THE VALLEY WAITS", width / 2, y + 54);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 48px Georgia, serif";
  ctx.fillText("Paused", width / 2, y + 108);
  ctx.font = "19px Georgia, serif";
  ctx.fillStyle = "rgba(255,243,214,0.88)";
  wrapText(ctx, `${shardCount(state)}/12 shards · ${beaconCount(state)}/3 beacons · ${state.achievements.length}/${ACHIEVEMENTS.length} honours · ${formatElapsed(state.elapsed)} on the road`, x + 60, y + 150, w - 120, 27, 2);
  ctx.textAlign = "center";
  drawButton(ctx, state, input, { id: "resume", label: "Resume journey", x: width / 2 - 150, y: y + 205, w: 300, h: 54, primary: true });
  drawButton(ctx, state, input, { id: "restart", label: "Restart quest", x: width / 2 - 150, y: y + 273, w: 300, h: 54 });
  drawButton(ctx, state, input, {
    id: "mute", label: state.muted ? "Sound: off" : "Sound: on",
    x: width / 2 - 150, y: y + 341, w: 300, h: 54,
  });
  ctx.textAlign = "left";
}

export function drawWinScreen(ctx, state, input) {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = "rgba(24,28,54,0.48)";
  ctx.fillRect(0, 0, width, height);
  const w = 650;
  const h = 470;
  const x = width / 2 - w / 2;
  const y = height / 2 - h / 2;
  panel(ctx, x, y, w, h, { fill: "rgba(45,38,58,0.94)", radius: 28, blur: 30 });
  ctx.textAlign = "center";
  ctx.fillStyle = "#f4c46f";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillText("ALL THREE BEACONS ANSWER", width / 2, y + 58);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 54px Georgia, serif";
  ctx.fillText("The Vale is lit", width / 2, y + 120);
  ctx.font = "21px Georgia, serif";
  ctx.fillStyle = "rgba(255,243,214,0.92)";
  wrapText(
    ctx,
    "From Sunwheel to Lantern Coast to Skyroot, the road home shines through the dusk. Emberwick can sleep beneath a friendly sky.",
    x + 70, y + 168, w - 140, 30, 3,
  );
  const stats = [
    [`${shardCount(state)}/12`, "star shards"],
    [`${beaconCount(state)}/3`, "beacons"],
    [formatElapsed(state.elapsed), "journey time"],
    [`${Math.round(state.health)}`, "lantern health"],
  ];
  stats.forEach(([value, label], index) => {
    const sx = x + 92 + index * 132;
    ctx.fillStyle = "#ffe08a";
    ctx.font = "700 34px Georgia, serif";
    ctx.fillText(value, sx, y + 300);
    ctx.fillStyle = "rgba(255,243,214,0.78)";
    ctx.font = "15px Georgia, serif";
    ctx.fillText(label, sx, y + 328);
  });
  if (state.bestTime) {
    ctx.fillStyle = "rgba(255,243,214,0.82)";
    ctx.font = "16px Georgia, serif";
    ctx.fillText(`Best homecoming: ${formatElapsed(state.bestTime)}`, width / 2, y + 362);
  }
  drawButton(ctx, state, input, {
    id: "play-again", label: "Walk the vale again", x: width / 2 - 160, y: y + 388, w: 320, h: 56, primary: true,
  });
  ctx.textAlign = "left";
}

export function drawRespawnScreen(ctx, state) {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = "rgba(24,20,42,0.66)";
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = "center";
  ctx.fillStyle = "#b8a7ff";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillText("THE WISPS SCATTER YOUR LIGHT", width / 2, height / 2 - 54);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 52px Georgia, serif";
  ctx.fillText("Your lantern relights…", width / 2, height / 2 + 8);
  ctx.font = "20px Georgia, serif";
  ctx.fillStyle = "rgba(255,243,214,0.88)";
  ctx.fillText(`You wake at ${state.respawn.label}. The road remembers you.`, width / 2, height / 2 + 52);
  ctx.textAlign = "left";
}
