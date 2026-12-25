// World rendering: camera, terrain, route, depth-sorted landmarks and life.

import {
  BEACONS, BUILDINGS, FLOWERS, GRASS_TUFTS, LAMPS, LANDMARKS, LAKE, RIVER, ROCKS,
  SIGNS, SPRINGS, STAR_SHARDS, THORN_PATCHES, TREES, WORLD, clamp, seededRandom,
} from "./world-data.js";
import { drawTerrain, isWater } from "./terrain.js";
import {
  drawAnimal, drawBeacon, drawBuilding, drawLamp, drawParticles, drawRock, drawSailCart,
  drawSign, drawSpring, drawStarShard, drawThornPatch, drawTraveler, drawTree, drawVillager, drawWisp,
} from "./render-sprites.js";

export function createCamera(canvas) {
  const zoom = Math.min(canvas.width / 1760, canvas.height / 990);
  return {
    x: 0, y: 0, zoom,
    screenWidth: canvas.width,
    screenHeight: canvas.height,
    viewWidth: canvas.width / zoom,
    viewHeight: canvas.height / zoom,
  };
}

export function updateCamera(camera, state, dt, snap = false) {
  const lookAhead = state.driving ? 105 : 62;
  const targetX = clamp(
    state.player.x + Math.cos(state.player.angle) * lookAhead - camera.viewWidth / 2,
    0, Math.max(0, WORLD.width - camera.viewWidth),
  );
  const targetY = clamp(
    state.player.y + Math.sin(state.player.angle) * lookAhead * 0.62 - camera.viewHeight / 2,
    0, Math.max(0, WORLD.height - camera.viewHeight),
  );
  if (snap || dt <= 0) {
    camera.x = targetX;
    camera.y = targetY;
  } else {
    const blend = 1 - Math.pow(0.0015, dt);
    camera.x += (targetX - camera.x) * blend;
    camera.y += (targetY - camera.y) * blend;
  }
  return camera;
}

export function worldToScreen(camera, x, y) {
  return { x: (x - camera.x) * camera.zoom, y: (y - camera.y) * camera.zoom };
}

export function screenToWorld(camera, x, y) {
  return { x: camera.x + x / camera.zoom, y: camera.y + y / camera.zoom };
}

function visible(camera, x, y, margin = 190) {
  return x > camera.x - margin && x < camera.x + camera.viewWidth + margin &&
    y > camera.y - margin && y < camera.y + camera.viewHeight + margin;
}

function drawLabel(ctx, x, y, text, options = {}) {
  ctx.save();
  ctx.font = `${options.weight ?? 700} ${options.size ?? 19}px Georgia, serif`;
  const width = ctx.measureText(text).width + 24;
  const height = (options.size ?? 19) + 15;
  ctx.fillStyle = options.background ?? "rgba(34,43,36,0.72)";
  ctx.beginPath();
  ctx.roundRect(x - width / 2, y - height / 2, width, height, height / 2);
  ctx.fill();
  ctx.strokeStyle = options.border ?? "rgba(255,224,138,0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = options.color ?? "#fff3d6";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

function drawRoute(ctx, objective, time) {
  if (!objective?.route?.length) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(88,58,28,0.42)";
  ctx.lineWidth = 11;
  ctx.setLineDash([3, 22]);
  ctx.lineDashOffset = -time * 42;
  ctx.beginPath();
  objective.route.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,224,138,0.95)";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.setLineDash([]);
  const target = objective.target;
  const pulse = 1 + Math.sin(time * 3.4) * 0.12;
  ctx.strokeStyle = "rgba(255,224,138,0.95)";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(target.x, target.y + 24, 58 * pulse, 21 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
  const beam = ctx.createLinearGradient(target.x, target.y, target.x, target.y - 330);
  beam.addColorStop(0, "rgba(255,224,138,0.42)");
  beam.addColorStop(1, "rgba(255,224,138,0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(target.x - 17, target.y);
  ctx.lineTo(target.x - 42, target.y - 330);
  ctx.lineTo(target.x + 42, target.y - 330);
  ctx.lineTo(target.x + 17, target.y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffe08a";
  ctx.beginPath();
  ctx.moveTo(target.x, target.y - 112 + Math.sin(time * 3) * 7);
  ctx.lineTo(target.x + 17, target.y - 82 + Math.sin(time * 3) * 7);
  ctx.lineTo(target.x, target.y - 52 + Math.sin(time * 3) * 7);
  ctx.lineTo(target.x - 17, target.y - 82 + Math.sin(time * 3) * 7);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawTravelMarker(ctx, marker, time) {
  if (!marker) return;
  const pulse = 1 + Math.sin(time * 5) * 0.16;
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(marker.x, marker.y, 34 * pulse, 15 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(127,231,255,0.9)";
  ctx.beginPath(); ctx.ellipse(marker.x, marker.y, 20 * pulse, 9 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(marker.x, marker.y - 24 + Math.sin(time * 5) * 4, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawWaterLife(ctx, camera, time, state) {
  ctx.save();
  ctx.strokeStyle = "rgba(235,252,255,0.58)";
  ctx.lineCap = "round";
  for (let i = 0; i < 42; i += 1) {
    const angle = i * 2.399 + Math.sin(time * 0.18 + i) * 0.08;
    const radius = 0.18 + ((i * 37) % 71) / 92;
    const x = LAKE.x + Math.cos(angle) * LAKE.rx * radius;
    const y = LAKE.y + Math.sin(angle) * LAKE.ry * radius + Math.sin(time * 1.4 + i) * 4;
    if (!visible(camera, x, y, 80)) continue;
    const length = 24 + (i % 5) * 9;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - length / 2, y);
    ctx.quadraticCurveTo(x, y - 6, x + length / 2, y);
    ctx.stroke();
  }
  // Mirror Lake earns its name: a glitter path of dusk light and the
  // shimmering reflections of the island shard and any lit beacon.
  if (visible(camera, LAKE.x, LAKE.y, 620)) {
    const glitter = seededRandom(424242);
    for (let i = 0; i < 90; i += 1) {
      const t = glitter();
      const spread = 26 + t * 190;
      const x = LAKE.x - 330 + t * 660 + (glitter() - 0.5) * spread;
      const y = LAKE.y - 210 + t * 420 + Math.sin(time * 1.7 + i * 1.3) * 5;
      const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(time * 2.2 + i * 2.7));
      ctx.fillStyle = `rgba(255,214,140,${(0.16 + state.dusk * 0.4) * twinkle})`;
      const w = 14 + glitter() * 30;
      ctx.beginPath(); ctx.ellipse(x, y, w, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    }
    const reflections = [
      { x: LAKE.x, y: LAKE.y + 66, color: "255,224,138", strength: 0.5 },
      ...BEACONS.filter((b) => state.litBeacons.includes(b.id))
        .map((b) => ({ x: b.x, y: LAKE.y - LAKE.ry + 96, color: b.id === "lantern" ? "127,231,255" : "255,207,110", strength: 0.42 })),
    ];
    for (const reflection of reflections) {
      for (let i = 0; i < 16; i += 1) {
        const wobble = Math.sin(time * 2.6 + i * 1.9) * (4 + i * 0.8);
        const width = 46 - i * 2.1;
        if (width <= 4) break;
        ctx.fillStyle = `rgba(${reflection.color},${reflection.strength * (1 - i / 16)})`;
        ctx.beginPath();
        ctx.ellipse(reflection.x + wobble, reflection.y + i * 13, width, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // The tiny shard island: a lone pine, ring stones and wildflowers.
    ctx.fillStyle = "rgba(61,43,31,0.35)";
    ctx.beginPath(); ctx.ellipse(LAKE.x + 8, LAKE.y + 34, 62, 17, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 7; i += 1) {
      const a = i / 7 * Math.PI * 2 + 0.4;
      ctx.fillStyle = "#8b9185";
      ctx.beginPath();
      ctx.ellipse(LAKE.x + Math.cos(a) * 52, LAKE.y + Math.sin(a) * 30, 10, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#5d4030"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(LAKE.x - 16, LAKE.y + 22); ctx.lineTo(LAKE.x - 13, LAKE.y - 26); ctx.stroke();
    for (let layer = 0; layer < 3; layer += 1) {
      const width = 62 - layer * 15;
      const baseY = LAKE.y - 8 - layer * 24;
      ctx.fillStyle = ["#2f654a", "#3d7a52", "#579653"][layer];
      ctx.beginPath();
      ctx.moveTo(LAKE.x - 13 - width / 2, baseY);
      ctx.quadraticCurveTo(LAKE.x - 13, baseY - 14, LAKE.x - 13 + width / 2, baseY);
      ctx.lineTo(LAKE.x - 13, baseY - 44);
      ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 9; i += 1) {
      ctx.fillStyle = ["#ff8fab", "#ffe08a", "#ffffff"][i % 3];
      ctx.beginPath();
      ctx.arc(LAKE.x - 40 + (i * 23) % 84, LAKE.y + 8 + (i * 13) % 26, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Soft shoreline foam breathing against the sand.
    ctx.strokeStyle = "rgba(240,252,255,0.35)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx * 0.985 + Math.sin(time * 0.9) * 4, LAKE.ry * 0.985 + Math.sin(time * 0.9) * 3, -0.04, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < RIVER.length - 1; i += 1) {
    const [ax, ay] = RIVER[i];
    const [bx, by] = RIVER[i + 1];
    for (let step = 0; step < 3; step += 1) {
      const t = ((step / 3 + time * 0.035 + i * 0.13) % 1);
      const x = ax + (bx - ax) * t + Math.sin(time * 2 + i + step) * 16;
      const y = ay + (by - ay) * t;
      if (!visible(camera, x, y, 70)) continue;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.quadraticCurveTo(x, y - 7, x + 20, y); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawGroundDetail(ctx, camera, time) {
  for (const tuft of GRASS_TUFTS) {
    if (!visible(camera, tuft.x, tuft.y, 45)) continue;
    const sway = Math.sin(time * 1.8 + tuft.x * 0.02) * 3;
    ctx.strokeStyle = "rgba(53,105,58,0.72)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (let blade = -1; blade <= 1; blade += 1) {
      ctx.beginPath();
      ctx.moveTo(tuft.x + blade * 5, tuft.y);
      ctx.quadraticCurveTo(
        tuft.x + blade * 7 + tuft.lean * 4,
        tuft.y - 13 * tuft.scale,
        tuft.x + blade * 10 + sway,
        tuft.y - 24 * tuft.scale,
      );
      ctx.stroke();
    }
  }
  for (const flower of FLOWERS) {
    if (!visible(camera, flower.x, flower.y, 40)) continue;
    ctx.fillStyle = flower.color;
    for (let petal = 0; petal < 5; petal += 1) {
      const angle = petal / 5 * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(flower.x + Math.cos(angle) * 3.4 * flower.scale, flower.y + Math.sin(angle) * 2.8 * flower.scale, 2.9 * flower.scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#fff3d6";
    ctx.beginPath(); ctx.arc(flower.x, flower.y, 2.1 * flower.scale, 0, Math.PI * 2); ctx.fill();
  }
}

function drawMountainBackdrop(ctx, camera, dusk = 0.3) {
  const peaks = [
    [250, 210, 520, 330], [760, 150, 620, 390], [1320, 190, 560, 350],
    [2920, 230, 650, 420], [3520, 170, 760, 500], [4050, 300, 620, 430],
  ];
  for (const [x, y, w, h] of peaks) {
    if (!visible(camera, x, y, 520)) continue;
    ctx.fillStyle = "rgba(91,105,104,0.72)";
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y + h / 2);
    ctx.lineTo(x - w * 0.16, y - h / 2);
    ctx.lineTo(x + w * 0.08, y - h * 0.22);
    ctx.lineTo(x + w * 0.28, y - h * 0.42);
    ctx.lineTo(x + w / 2, y + h / 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(245,240,228,0.88)";
    ctx.beginPath();
    ctx.moveTo(x - w * 0.16, y - h / 2);
    ctx.lineTo(x - w * 0.04, y - h * 0.28);
    ctx.lineTo(x + w * 0.08, y - h * 0.22);
    ctx.lineTo(x + w * 0.02, y - h * 0.36);
    ctx.closePath(); ctx.fill();
    // Atmospheric perspective: a haze veil so the peaks sit far behind
    // the playable valley instead of on top of it.
    const haze = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
    haze.addColorStop(0, `rgba(214,222,235,${0.10 + dusk * 0.22})`);
    haze.addColorStop(1, `rgba(214,222,235,${0.34 + dusk * 0.3})`);
    ctx.fillStyle = haze;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y + h / 2);
    ctx.lineTo(x - w * 0.16, y - h / 2);
    ctx.lineTo(x + w * 0.08, y - h * 0.22);
    ctx.lineTo(x + w * 0.28, y - h * 0.42);
    ctx.lineTo(x + w / 2, y + h / 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,205,140,0.20)";
    ctx.beginPath();
    ctx.moveTo(x - w * 0.16, y - h / 2);
    ctx.lineTo(x + w * 0.28, y - h * 0.42);
    ctx.lineTo(x + w / 2, y + h / 2);
    ctx.lineTo(x + w * 0.08, y + h / 2);
    ctx.closePath(); ctx.fill();
  }
}

function drawWaterfall(ctx, time) {
  const x = 3260;
  const y = 735;
  ctx.fillStyle = "#6f756f";
  ctx.beginPath();
  ctx.moveTo(x - 150, y + 105); ctx.lineTo(x - 105, y - 165); ctx.lineTo(x + 95, y - 190); ctx.lineTo(x + 155, y + 105); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8b9185";
  ctx.beginPath();
  ctx.moveTo(x - 105, y - 165); ctx.lineTo(x + 20, y - 190); ctx.lineTo(x + 45, y + 105); ctx.lineTo(x - 70, y + 105); ctx.closePath(); ctx.fill();
  const gradient = ctx.createLinearGradient(x, y - 165, x, y + 105);
  gradient.addColorStop(0, "rgba(220,250,255,0.94)");
  gradient.addColorStop(1, "rgba(127,231,255,0.58)");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(x - 42, y - 168);
  ctx.quadraticCurveTo(x - 28, y, x - 48, y + 105);
  ctx.lineTo(x + 52, y + 105);
  ctx.quadraticCurveTo(x + 34, y, x + 42, y - 168);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.82)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 7; i += 1) {
    const offset = -34 + i * 12;
    const phase = (time * 0.75 + i * 0.17) % 1;
    ctx.beginPath();
    ctx.moveTo(x + offset, y - 150 + phase * 190);
    ctx.lineTo(x + offset + Math.sin(time * 3 + i) * 4, y - 92 + phase * 190);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(190,242,248,0.72)";
  ctx.beginPath(); ctx.ellipse(x, y + 118, 128, 38, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 16; i += 1) {
    const phase = (time * 0.8 + i / 16) % 1;
    ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - phase)})`;
    ctx.beginPath();
    ctx.arc(x - 70 + (i * 37) % 140, y + 92 - phase * 54, 5 + phase * 13, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCloudShadows(ctx, camera, time) {
  ctx.save();
  ctx.fillStyle = "rgba(43,67,58,0.13)";
  for (let i = 0; i < 9; i += 1) {
    const x = ((i * 613 + time * 24) % (WORLD.width + 700)) - 350;
    const y = 260 + ((i * 397) % 2450) + Math.sin(time * 0.12 + i) * 36;
    if (!visible(camera, x, y, 420)) continue;
    ctx.beginPath();
    ctx.ellipse(x, y, 300, 92, -0.12, 0, Math.PI * 2);
    ctx.ellipse(x + 150, y + 28, 220, 74, -0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWeatherVeil(ctx, state, camera) {
  const { weather, time, dusk } = state;
  const mistStrength = (weather.kind === "mist" ? weather.blend : 0) + dusk * 0.16;
  if (mistStrength > 0.03) {
    ctx.save();
    for (let i = 0; i < 12; i += 1) {
      const drift = (time * (14 + i * 2.4) + i * 733) % (WORLD.width + 900);
      const x = drift - 450;
      const y = 240 + ((i * 461) % 2520) + Math.sin(time * 0.16 + i * 1.8) * 44;
      if (!visible(camera, x, y, 560)) continue;
      const band = ctx.createRadialGradient(x, y, 30, x, y, 460);
      band.addColorStop(0, `rgba(226,234,242,${0.30 * mistStrength})`);
      band.addColorStop(1, "rgba(226,234,242,0)");
      ctx.fillStyle = band;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, 0.30);
      ctx.beginPath(); ctx.arc(0, 0, 460, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  if (weather.kind === "motes") {
    // A slow rain of light motes across the whole view.
    const random = seededRandom(777001);
    ctx.save();
    for (let i = 0; i < 110; i += 1) {
      const fall = (random() + time * (0.028 + random() * 0.02)) % 1;
      const x = camera.x + random() * camera.viewWidth + Math.sin(time * 0.9 + i * 2.1) * 22;
      const y = camera.y + fall * camera.viewHeight;
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * 2.4 + i * 1.7));
      ctx.fillStyle = `rgba(255,233,176,${0.75 * weather.blend * twinkle})`;
      ctx.beginPath(); ctx.arc(x, y, 2.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

function drawAmbientCreatures(ctx, state, camera) {
  const { living, time, dusk } = state;
  for (const butterfly of living.butterflies) {
    if (!visible(camera, butterfly.x, butterfly.y, 60)) continue;
    const flap = Math.sin(time * 13 + butterfly.phase) * 0.75;
    ctx.save();
    ctx.translate(butterfly.x, butterfly.y - 28 + Math.sin(time * 2.4 + butterfly.phase) * 7);
    ctx.fillStyle = butterfly.color;
    ctx.beginPath(); ctx.ellipse(-5.5, 0, 7, 3.5 + Math.abs(flap) * 3.5, -0.55, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5.5, 0, 7, 3.5 + Math.abs(flap) * 3.5, 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3d3348";
    ctx.beginPath(); ctx.ellipse(0, 0, 2.2, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = "rgba(45,55,64,0.78)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (const bird of living.birds) {
    if (!visible(camera, bird.x, bird.y, 80)) continue;
    const flap = Math.sin(time * 8 + bird.phase) * 8 * bird.scale;
    ctx.beginPath();
    ctx.moveTo(bird.x - 18 * bird.scale, bird.y + flap);
    ctx.quadraticCurveTo(bird.x - 5 * bird.scale, bird.y - 7 * bird.scale, bird.x, bird.y);
    ctx.quadraticCurveTo(bird.x + 6 * bird.scale, bird.y - 7 * bird.scale, bird.x + 19 * bird.scale, bird.y + flap);
    ctx.stroke();
  }
  if (dusk > 0.18) {
    const random = seededRandom(99173);
    for (let i = 0; i < 70; i += 1) {
      const baseX = state.player.x + (random() - 0.5) * 1250;
      const baseY = state.player.y + (random() - 0.5) * 820;
      const x = baseX + Math.sin(time * 0.8 + i * 1.7) * 26;
      const y = baseY + Math.cos(time * 1.1 + i) * 18;
      if (!visible(camera, x, y, 30)) continue;
      const alpha = dusk * (0.35 + 0.65 * Math.abs(Math.sin(time * 1.8 + i)));
      const halo = ctx.createRadialGradient(x, y, 0, x, y, 17);
      halo.addColorStop(0, `rgba(255,238,170,${alpha * 0.85})`);
      halo.addColorStop(1, "rgba(255,238,170,0)");
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,246,200,${alpha})`;
      ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawDepthSortedWorld(ctx, state, camera) {
  const items = [];
  const add = (y, draw) => items.push({ y, draw });
  for (const patch of THORN_PATCHES) if (visible(camera, patch.x, patch.y, 180)) add(patch.y - 30, () => drawThornPatch(ctx, patch, state.time));
  for (const spring of SPRINGS) if (visible(camera, spring.x, spring.y, 150)) add(spring.y - 24, () => drawSpring(ctx, spring, state.time));
  for (const tree of TREES) if (visible(camera, tree.x, tree.y, 180)) add(tree.y, () => drawTree(ctx, tree, state.time));
  for (const rock of ROCKS) if (visible(camera, rock.x, rock.y, 150)) add(rock.y, () => drawRock(ctx, rock));
  for (const building of BUILDINGS) {
    if (visible(camera, building.x, building.y, 330)) {
      add(building.y + building.h / 2, () => drawBuilding(ctx, building, state.time, state));
    }
  }
  for (const beacon of BEACONS) {
    if (visible(camera, beacon.x, beacon.y, 360)) {
      add(beacon.y + 44, () => drawBeacon(ctx, beacon, state.time, state.litBeacons.includes(beacon.id)));
    }
  }
  for (const shard of STAR_SHARDS) {
    if (!state.collectedShards.includes(shard.id) && visible(camera, shard.x, shard.y, 130)) {
      add(shard.y, () => drawStarShard(ctx, shard, state.time));
    }
  }
  for (const sign of SIGNS) if (visible(camera, sign.x, sign.y, 130)) add(sign.y, () => drawSign(ctx, sign));
  for (const lamp of LAMPS) if (visible(camera, lamp.x, lamp.y, 150)) add(lamp.y, () => drawLamp(ctx, lamp, state.time, state.dusk));
  for (const animal of state.living.animals) if (visible(camera, animal.x, animal.y, 150)) add(animal.y + 16, () => drawAnimal(ctx, animal, state.time));
  for (const npc of state.living.npcs) if (visible(camera, npc.x, npc.y, 150)) add(npc.y + 18, () => drawVillager(ctx, npc));
  for (const wisp of state.living.wisps) if (visible(camera, wisp.x, wisp.y, 170)) add(wisp.y + 18, () => drawWisp(ctx, wisp, state.time));
  if (visible(camera, state.vehicle.x, state.vehicle.y, 230)) {
    add(state.vehicle.y + 30, () => drawSailCart(ctx, state.vehicle, state.time, state.driving, isWater(state.vehicle.x, state.vehicle.y)));
  }
  if (!state.driving) add(state.player.y + 20, () => drawTraveler(ctx, state.player));
  items.sort((a, b) => a.y - b.y);
  for (const item of items) item.draw();
}

function drawWorldLabels(ctx, state, camera, objective) {
  const labelOffsets = {
    emberwick: -132, "home-shrine": -158, sunwheel: -238, pinewatch: -205,
    "mirror-lake": -92, "lantern-coast": -238, wheatmere: -132, "old-vel": -150,
    "veil-falls": -205, skyroot: -208, reedmarsh: -92, market: 104,
  };
  const underHud = (x, y) => {
    const screen = worldToScreen(camera, x, y);
    return (screen.x < 415 && screen.y < 168) ||
      (screen.x > camera.screenWidth - 385 && screen.y < 248) ||
      (screen.x > camera.screenWidth / 2 - 220 && screen.x < camera.screenWidth / 2 + 220 && screen.y < 82);
  };
  for (const place of LANDMARKS) {
    const dist = Math.hypot(place.x - state.player.x, place.y - state.player.y);
    const labelY = place.y + (labelOffsets[place.id] ?? -150);
    if (dist > 760 || !visible(camera, place.x, place.y, 240) || underHud(place.x, labelY)) continue;
    if (place.id === "market" && dist > 430) continue;
    const isObjective = objective?.target?.label === place.name || objective?.target?.name === place.name;
    if (isObjective) continue;
    drawLabel(ctx, place.x, labelY, place.name, {
      size: 20,
      background: "rgba(34,43,36,0.68)",
    });
  }
  for (const npc of state.living.npcs) {
    if (objective?.target?.label === npc.name) continue;
    if (Math.hypot(npc.x - state.player.x, npc.y - state.player.y) > 360 || underHud(npc.x, npc.y - 104)) continue;
    drawLabel(ctx, npc.x, npc.y - 104, npc.name, { size: 17, background: "rgba(45,38,58,0.72)" });
  }
  if (objective?.target?.label && !underHud(objective.target.x, objective.target.y - 150)) {
    drawLabel(ctx, objective.target.x, objective.target.y - 150, objective.target.label, {
      size: 21, background: "rgba(91,58,28,0.84)", border: "rgba(255,224,138,0.9)",
    });
  }
}

// The sky above the valley: stars come out as dusk deepens, a crescent moon
// climbs, and on starlit evenings aurora ribbons ripple over the highlands.
function drawDuskSky(ctx, state, camera) {
  const { dusk, time } = state;
  const w = camera.screenWidth;
  const h = camera.screenHeight;
  if (dusk > 0.34) {
    const random = seededRandom(20261225);
    ctx.save();
    for (let i = 0; i < 170; i += 1) {
      const x = random() * w;
      const y = Math.pow(random(), 1.7) * h * 0.62;
      const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * (0.8 + random()) + i));
      const alpha = Math.min(1, (dusk - 0.34) * 2.4) * twinkle * (1 - y / (h * 0.72));
      if (alpha <= 0.02) continue;
      ctx.fillStyle = `rgba(255,250,230,${alpha})`;
      const r = i % 17 === 0 ? 2.6 : 1.5;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      if (i % 17 === 0) {
        ctx.strokeStyle = `rgba(255,250,230,${alpha * 0.55})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y);
        ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  if (dusk > 0.42) {
    const moonX = w * 0.745;
    const moonY = 118 - (dusk - 0.42) * 60;
    const moonAlpha = Math.min(1, (dusk - 0.42) * 2.6);
    ctx.save();
    ctx.globalAlpha = moonAlpha;
    const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 92);
    halo.addColorStop(0, "rgba(240,246,255,0.5)");
    halo.addColorStop(1, "rgba(240,246,255,0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(moonX, moonY, 92, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f6efdc";
    ctx.beginPath(); ctx.arc(moonX, moonY, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(58,64,104,0.55)";
    ctx.beginPath(); ctx.arc(moonX + 17, moonY - 9, 25, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (dusk > 0.6) {
    const strength = Math.min(1, (dusk - 0.6) * 3);
    ctx.save();
    for (let band = 0; band < 3; band += 1) {
      const baseY = 58 + band * 42;
      const colors = ["127,231,200", "150,190,255", "217,167,255"];
      ctx.beginPath();
      for (let x = -40; x <= w + 40; x += 40) {
        const y = baseY + Math.sin(x * 0.004 + time * 0.35 + band * 1.7) * 30
          + Math.sin(x * 0.011 - time * 0.22 + band) * 13;
        if (x === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (let x = w + 40; x >= -40; x -= 40) {
        const y = baseY + 74 + band * 16 + Math.sin(x * 0.004 + time * 0.35 + band * 1.7) * 30;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      const ribbon = ctx.createLinearGradient(0, baseY - 30, 0, baseY + 110);
      ribbon.addColorStop(0, `rgba(${colors[band]},${0.32 * strength})`);
      ribbon.addColorStop(1, `rgba(${colors[band]},0)`);
      ctx.fillStyle = ribbon;
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawWorld(ctx, state, terrainCanvas, objective) {
  const camera = state.camera;
  ctx.save();
  ctx.fillStyle = "#7fae56";
  ctx.fillRect(0, 0, camera.screenWidth, camera.screenHeight);
  drawTerrain(ctx, terrainCanvas, camera);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);
  drawMountainBackdrop(ctx, camera, state.dusk);
  drawWaterLife(ctx, camera, state.time, state);
  drawGroundDetail(ctx, camera, state.time);
  if (visible(camera, 3260, 735, 420)) drawWaterfall(ctx, state.time);
  drawRoute(ctx, objective, state.time);
  drawTravelMarker(ctx, state.travelMarker, state.time);
  drawDepthSortedWorld(ctx, state, camera);
  drawParticles(ctx, state.living.particles);
  if (state.lanternPulse > 0) {
    const progress = 1 - state.lanternPulse / 0.55;
    ctx.strokeStyle = `rgba(255,224,138,${0.85 * (1 - progress)})`;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(state.player.x, state.player.y, 35 + progress * 150, 18 + progress * 78, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawWorldLabels(ctx, state, camera, objective);
  drawCloudShadows(ctx, camera, state.time);
  drawAmbientCreatures(ctx, state, camera);
  drawWeatherVeil(ctx, state, camera);
  ctx.restore();

  drawDuskSky(ctx, state, camera);
  const warm = ctx.createLinearGradient(0, 0, camera.screenWidth, camera.screenHeight);
  warm.addColorStop(0, `rgba(255,190,92,${0.10 + state.dusk * 0.08})`);
  warm.addColorStop(0.55, "rgba(255,190,92,0)");
  warm.addColorStop(1, `rgba(44,52,110,${state.dusk * 0.30})`);
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, camera.screenWidth, camera.screenHeight);
  const vignette = ctx.createRadialGradient(
    camera.screenWidth / 2, camera.screenHeight / 2, camera.screenHeight * 0.34,
    camera.screenWidth / 2, camera.screenHeight / 2, camera.screenHeight * 0.82,
  );
  vignette.addColorStop(0, "rgba(20,28,24,0)");
  vignette.addColorStop(1, `rgba(16,20,34,${0.34 + state.dusk * 0.16})`);
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, camera.screenWidth, camera.screenHeight);
}
