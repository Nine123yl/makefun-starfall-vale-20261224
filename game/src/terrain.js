// Terrain geometry and the valley's painted ground. The static ground is
// rendered once to an offscreen canvas; moving water and shadows stay live.

import {
  BRIDGES, BUILDINGS, LAKE, RIVER, ROADS, ROCKS, THORN_PATCHES, TREES, WORLD, ZONES,
  clamp, distanceToPolyline, ellipseValue, seededRandom,
} from "./world-data.js";

export const TERRAIN_SCALE = 0.5;

export function isOnBridge(x, y) {
  return BRIDGES.some((bridge) => {
    const dx = x - bridge.x;
    const dy = y - bridge.y;
    const cos = Math.cos(-bridge.angle);
    const sin = Math.sin(-bridge.angle);
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;
    return Math.abs(localX) <= bridge.w / 2 && Math.abs(localY) <= bridge.h / 2;
  });
}

export function isWater(x, y) {
  if (isOnBridge(x, y)) return false;
  if (Math.hypot(x - LAKE.x, y - LAKE.y) < 76) return false; // the shard island
  if (ellipseValue(x, y, LAKE) < 0.985) return true;
  return distanceToPolyline(x, y, RIVER) < 54;
}

export function roadDistance(x, y) {
  return Math.min(...ROADS.map((road) => distanceToPolyline(x, y, road.points) - road.width / 2));
}

export function isOnRoad(x, y) {
  return roadDistance(x, y) <= 8 || isOnBridge(x, y);
}

export function terrainAt(x, y) {
  if (isWater(x, y)) return "water";
  if (isOnRoad(x, y)) return "road";
  if (x > 2920 && y < 1280) return "highland";
  if (x < 1900 && y < 1780 && Math.hypot(x - 1250, y - 1050) < 820) return "forest";
  if (Math.hypot(x - 1010, y - 2700) < 560) return "marsh";
  if (Math.hypot(x - 2120, y - 2490) < 650) return "wheat";
  if (x > 2780 && y > 1180 && y < 2050) return "coast";
  return "meadow";
}

export function terrainSpeed(x, y, inVehicle) {
  const terrain = terrainAt(x, y);
  if (inVehicle) {
    if (terrain === "water") return 1.28;
    if (terrain === "road") return 1.42;
    if (terrain === "marsh") return 0.52;
    if (terrain === "forest" || terrain === "highland") return 0.68;
    return 0.88;
  }
  if (terrain === "road") return 1.16;
  if (terrain === "marsh") return 0.62;
  if (terrain === "forest") return 0.82;
  if (terrain === "highland") return 0.76;
  if (terrain === "wheat") return 0.9;
  return 1;
}

export function thornAt(x, y) {
  return THORN_PATCHES.find((patch) => Math.hypot(x - patch.x, y - patch.y) < patch.r) ?? null;
}

function circleHitsRect(x, y, radius, rect) {
  const nearestX = clamp(x, rect.x - rect.w / 2, rect.x + rect.w / 2);
  const nearestY = clamp(y, rect.y - rect.h / 2, rect.y + rect.h / 2);
  return Math.hypot(x - nearestX, y - nearestY) < radius;
}

export function collidesAt(x, y, radius, inVehicle = false) {
  if (x < WORLD.margin || y < WORLD.margin || x > WORLD.width - WORLD.margin || y > WORLD.height - WORLD.margin) return true;
  if (!inVehicle && isWater(x, y)) return true;
  for (const building of BUILDINGS) {
    const roundKinds = new Set(["windmill", "tower", "lighthouse", "summit"]);
    if (roundKinds.has(building.kind)) {
      if (Math.hypot(x - building.x, y - building.y) < radius + building.w * 0.34) return true;
    } else if (circleHitsRect(x, y, radius, building)) {
      return true;
    }
  }
  for (const tree of TREES) {
    if (Math.abs(tree.x - x) > 90 || Math.abs(tree.y - y) > 90) continue;
    if (Math.hypot(x - tree.x, y - tree.y) < radius + 15 * tree.scale) return true;
  }
  for (const rock of ROCKS) {
    if (Math.abs(rock.x - x) > 110 || Math.abs(rock.y - y) > 110) continue;
    if (Math.hypot(x - rock.x, y - rock.y) < radius + 24 * rock.scale) return true;
  }
  return false;
}

export function moveWithCollision(entity, dx, dy, radius, inVehicle = false) {
  const startX = entity.x;
  const startY = entity.y;
  if (!collidesAt(entity.x + dx, entity.y, radius, inVehicle)) entity.x += dx;
  if (!collidesAt(entity.x, entity.y + dy, radius, inVehicle)) entity.y += dy;
  return Math.hypot(entity.x - startX, entity.y - startY);
}

function pathPolyline(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length - 1; i += 1) {
    const midX = (points[i][0] + points[i + 1][0]) / 2;
    const midY = (points[i][1] + points[i + 1][1]) / 2;
    ctx.quadraticCurveTo(points[i][0], points[i][1], midX, midY);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last[0], last[1]);
}

function paintGroundPatches(ctx) {
  const random = seededRandom(314159);
  const colors = ["rgba(255,225,145,0.055)", "rgba(44,91,52,0.075)", "rgba(151,184,92,0.085)", "rgba(103,126,70,0.065)"];
  for (let i = 0; i < 980; i += 1) {
    const x = random() * WORLD.width;
    const y = random() * WORLD.height;
    const rx = 34 + random() * 118;
    const ry = 18 + random() * 58;
    ctx.fillStyle = colors[Math.floor(random() * colors.length)];
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintZones(ctx) {
  for (const zone of ZONES) {
    const gradient = ctx.createRadialGradient(zone.x, zone.y, 40, zone.x, zone.y, Math.max(zone.rx, zone.ry));
    gradient.addColorStop(0, zone.color);
    gradient.addColorStop(0.72, `${zone.color}cc`);
    gradient.addColorStop(1, "rgba(127,174,86,0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(zone.x, zone.y, zone.rx, zone.ry, -0.08, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintFieldsAndMarsh(ctx) {
  ctx.save();
  ctx.translate(2075, 2475);
  ctx.rotate(-0.08);
  for (let row = -6; row <= 6; row += 1) {
    ctx.fillStyle = row % 2 ? "rgba(238,196,91,0.55)" : "rgba(174,132,53,0.42)";
    ctx.fillRect(-560, row * 52 - 22, 1120, 34);
  }
  ctx.strokeStyle = "rgba(105,76,35,0.35)";
  ctx.lineWidth = 3;
  for (let x = -560; x <= 560; x += 80) {
    ctx.beginPath(); ctx.moveTo(x, -330); ctx.lineTo(x + 35, 330); ctx.stroke();
  }
  ctx.restore();

  const random = seededRandom(2718);
  for (let i = 0; i < 46; i += 1) {
    const x = 520 + random() * 980;
    const y = 2480 + random() * 430;
    ctx.fillStyle = "rgba(78,132,125,0.42)";
    ctx.beginPath();
    ctx.ellipse(x, y, 42 + random() * 95, 16 + random() * 34, random(), 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintHighlands(ctx) {
  const random = seededRandom(1618);
  for (let i = 0; i < 85; i += 1) {
    const x = 2820 + random() * 1280;
    const y = 120 + random() * 1180;
    const w = 90 + random() * 210;
    const h = 45 + random() * 110;
    ctx.fillStyle = i % 3 ? "rgba(104,112,88,0.28)" : "rgba(139,139,112,0.30)";
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y + h / 2);
    ctx.lineTo(x - w * 0.18, y - h / 2);
    ctx.lineTo(x + w * 0.22, y - h * 0.22);
    ctx.lineTo(x + w / 2, y + h / 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(238,232,205,0.11)";
  ctx.lineWidth = 4;
  for (let ring = 0; ring < 5; ring += 1) {
    ctx.beginPath();
    ctx.ellipse(3565, 545, 190 + ring * 82, 112 + ring * 52, -0.16, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function paintRoads(ctx) {
  for (const road of ROADS) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    pathPolyline(ctx, road.points);
    ctx.strokeStyle = "rgba(92,70,45,0.72)";
    ctx.lineWidth = road.width + 18;
    ctx.stroke();
    pathPolyline(ctx, road.points);
    ctx.strokeStyle = "#c9a86f";
    ctx.lineWidth = road.width;
    ctx.stroke();
    pathPolyline(ctx, road.points);
    ctx.strokeStyle = "rgba(239,214,159,0.72)";
    ctx.lineWidth = road.width * 0.58;
    ctx.stroke();
    pathPolyline(ctx, road.points);
    ctx.strokeStyle = "rgba(112,82,48,0.42)";
    ctx.lineWidth = 4;
    ctx.setLineDash([26, 34]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function paintWater(ctx) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  pathPolyline(ctx, RIVER);
  ctx.strokeStyle = "#356f7d";
  ctx.lineWidth = 118;
  ctx.stroke();
  pathPolyline(ctx, RIVER);
  ctx.strokeStyle = "#4d9db0";
  ctx.lineWidth = 92;
  ctx.stroke();
  pathPolyline(ctx, RIVER);
  ctx.strokeStyle = "rgba(174,232,238,0.55)";
  ctx.lineWidth = 34;
  ctx.stroke();

  const lakeGradient = ctx.createRadialGradient(LAKE.x - 150, LAKE.y - 120, 60, LAKE.x, LAKE.y, LAKE.rx);
  lakeGradient.addColorStop(0, "#8fd3dc");
  lakeGradient.addColorStop(0.48, "#4d9db0");
  lakeGradient.addColorStop(1, "#2f6f83");
  ctx.fillStyle = "#d8bd83";
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx + 34, LAKE.ry + 28, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lakeGradient;
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, -0.04, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#7fae56";
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, 82, 58, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d8bd83";
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y + 8, 92, 62, -0.1, 0, Math.PI * 2);
  ctx.globalCompositeOperation = "destination-over";
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
}

function paintBridges(ctx) {
  for (const bridge of BRIDGES) {
    ctx.save();
    ctx.translate(bridge.x, bridge.y);
    ctx.rotate(bridge.angle);
    ctx.fillStyle = "rgba(45,35,25,0.28)";
    ctx.fillRect(-bridge.w / 2 + 8, -bridge.h / 2 + 12, bridge.w, bridge.h);
    ctx.fillStyle = "#8a6544";
    ctx.fillRect(-bridge.w / 2, -bridge.h / 2, bridge.w, bridge.h);
    ctx.fillStyle = "#b08255";
    for (let x = -bridge.w / 2 + 8; x < bridge.w / 2; x += 28) {
      ctx.fillRect(x, -bridge.h / 2 + 5, 18, bridge.h - 10);
    }
    ctx.fillStyle = "#5f412c";
    ctx.fillRect(-bridge.w / 2, -bridge.h / 2, bridge.w, 9);
    ctx.fillRect(-bridge.w / 2, bridge.h / 2 - 9, bridge.w, 9);
    ctx.restore();
  }
}

function paintVillageGround(ctx) {
  ctx.fillStyle = "rgba(216,189,131,0.78)";
  ctx.beginPath();
  ctx.ellipse(650, 2285, 390, 285, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(128,94,55,0.38)";
  ctx.lineWidth = 5;
  for (let ring = 1; ring <= 3; ring += 1) {
    ctx.beginPath();
    ctx.ellipse(650, 2285, ring * 105, ring * 72, -0.08, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(239,220,170,0.72)";
  ctx.beginPath();
  ctx.ellipse(790, 2115, 175, 132, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function createTerrainCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(WORLD.width * TERRAIN_SCALE);
  canvas.height = Math.ceil(WORLD.height * TERRAIN_SCALE);
  const ctx = canvas.getContext("2d");
  ctx.scale(TERRAIN_SCALE, TERRAIN_SCALE);
  const base = ctx.createLinearGradient(0, 0, WORLD.width, WORLD.height);
  base.addColorStop(0, "#6f9a55");
  base.addColorStop(0.48, "#7fae56");
  base.addColorStop(1, "#93a95c");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  paintZones(ctx);
  paintGroundPatches(ctx);
  paintFieldsAndMarsh(ctx);
  paintHighlands(ctx);
  paintVillageGround(ctx);
  paintRoads(ctx);
  paintWater(ctx);
  paintBridges(ctx);
  return canvas;
}

export function drawTerrain(ctx, terrainCanvas, camera) {
  const sourceX = camera.x * TERRAIN_SCALE;
  const sourceY = camera.y * TERRAIN_SCALE;
  const sourceW = camera.viewWidth * TERRAIN_SCALE;
  const sourceH = camera.viewHeight * TERRAIN_SCALE;
  ctx.drawImage(
    terrainCanvas,
    sourceX, sourceY, sourceW, sourceH,
    0, 0, camera.screenWidth, camera.screenHeight,
  );
}
