// Living things: villagers with routines, grazing animals, shadow wisps,
// birds, butterflies, fireflies and short-lived celebration particles.

import { ANIMAL_HOMES, NPCS, WISP_HOMES, clamp, seededRandom } from "./world-data.js";
import { moveWithCollision } from "./terrain.js";

export function createLivingWorld(seed = 20261224) {
  const random = seededRandom(seed);
  return {
    npcs: NPCS.map((npc, index) => ({
      ...npc,
      targetX: npc.x,
      targetY: npc.y,
      wait: index * 0.7,
      angle: random() * Math.PI * 2,
      walkCycle: random() * 8,
      moving: false,
    })),
    animals: ANIMAL_HOMES.map((animal, index) => ({
      ...animal,
      homeX: animal.x,
      homeY: animal.y,
      targetX: animal.x,
      targetY: animal.y,
      wait: index * 0.9,
      angle: random() * Math.PI * 2,
      graze: random() * 4,
      moving: false,
    })),
    wisps: WISP_HOMES.map((home, index) => ({
      ...home,
      homeX: home.x,
      homeY: home.y,
      angle: index * 1.7,
      dispersed: 0,
      touchCooldown: 0,
      phase: index * 1.31,
    })),
    birds: Array.from({ length: 18 }, (_, index) => ({
      x: 300 + random() * 3600,
      y: 180 + random() * 1100,
      speed: 34 + random() * 42,
      phase: index * 0.83,
      scale: 0.75 + random() * 0.65,
    })),
    butterflies: Array.from({ length: 26 }, (_, index) => ({
      x: 350 + random() * 3500,
      y: 350 + random() * 2300,
      phase: index * 1.17,
      color: ["#ffb3c7", "#ffe08a", "#b8a7ff", "#9be7ff"][index % 4],
    })),
    particles: [],
    random,
  };
}

function wanderToward(entity, dt, speed, radius, homeRadius) {
  const dx = entity.targetX - entity.x;
  const dy = entity.targetY - entity.y;
  const dist = Math.hypot(dx, dy);
  entity.moving = false;
  if (entity.wait > 0) {
    entity.wait -= dt;
    return;
  }
  if (dist < 8) {
    entity.wait = 1.2 + Math.random() * 2.8;
    const angle = Math.random() * Math.PI * 2;
    const range = Math.random() * homeRadius;
    entity.targetX = entity.homeX + Math.cos(angle) * range;
    entity.targetY = entity.homeY + Math.sin(angle) * range * 0.72;
    return;
  }
  entity.angle = Math.atan2(dy, dx);
  const step = Math.min(dist, speed * dt);
  const moved = moveWithCollision(entity, Math.cos(entity.angle) * step, Math.sin(entity.angle) * step, radius, false);
  entity.moving = moved > 0.05;
  entity.walkCycle = (entity.walkCycle ?? 0) + dt * (entity.moving ? 8 : 1.5);
  if (!entity.moving) entity.wait = 0.8;
}

export function updateVillagers(living, dt, player) {
  for (const npc of living.npcs) {
    const nearPlayer = Math.hypot(npc.x - player.x, npc.y - player.y) < 130;
    if (nearPlayer) {
      npc.moving = false;
      npc.angle = Math.atan2(player.y - npc.y, player.x - npc.x);
      npc.walkCycle += dt * 1.4;
    } else {
      wanderToward(npc, dt, 42, 20, npc.wander);
    }
  }
}

export function updateAnimals(living, dt) {
  for (const animal of living.animals) {
    animal.graze += dt;
    wanderToward(animal, dt, animal.kind === "fox" ? 58 : 34, 22, animal.kind === "deer" ? 190 : 130);
  }
}

export function updateWisps(living, dt, state, onTouch) {
  for (const wisp of living.wisps) {
    wisp.touchCooldown = Math.max(0, wisp.touchCooldown - dt);
    if (wisp.dispersed > 0) {
      wisp.dispersed -= dt;
      if (wisp.dispersed <= 0) {
        wisp.x = wisp.homeX;
        wisp.y = wisp.homeY;
      }
      continue;
    }
    const dx = state.player.x - wisp.x;
    const dy = state.player.y - wisp.y;
    const dist = Math.hypot(dx, dy);
    const lanternRepels = state.lanternPulse > 0 && dist < 190;
    let vx = Math.cos(state.time * 0.7 + wisp.phase) * 18;
    let vy = Math.sin(state.time * 0.9 + wisp.phase) * 14;
    if (dist < 310 && state.mode === "playing") {
      const direction = lanternRepels ? -1 : 1;
      // Vale mist hides your lantern-light: wisps hunt at half pace.
      const mistFactor = state.weather?.kind === "mist" && !lanternRepels ? 0.5 : 1;
      const speed = (lanternRepels ? 230 : dist < 120 ? 118 : 82) * mistFactor;
      vx += (dx / Math.max(dist, 1)) * speed * direction;
      vy += (dy / Math.max(dist, 1)) * speed * direction;
    } else {
      vx += (wisp.homeX - wisp.x) * 0.08;
      vy += (wisp.homeY - wisp.y) * 0.08;
    }
    wisp.x = clamp(wisp.x + vx * dt, 90, 4110);
    wisp.y = clamp(wisp.y + vy * dt, 90, 2910);
    wisp.angle = Math.atan2(vy, vx);
    if (dist < 48 && wisp.touchCooldown <= 0 && state.mode === "playing" && !state.driving) {
      wisp.touchCooldown = 1.25;
      onTouch(wisp);
    }
  }
}

export function updateAmbientLife(living, dt, time) {
  for (const bird of living.birds) {
    bird.x += bird.speed * dt;
    bird.y += Math.sin(time * 0.7 + bird.phase) * 9 * dt;
    if (bird.x > 4350) {
      bird.x = -120;
      bird.y = 160 + Math.random() * 1150;
    }
  }
  for (const butterfly of living.butterflies) {
    butterfly.x += Math.cos(time * 0.9 + butterfly.phase) * 18 * dt;
    butterfly.y += Math.sin(time * 1.3 + butterfly.phase * 2) * 15 * dt;
  }
}

export function spawnParticles(living, x, y, options = {}) {
  const count = options.count ?? 26;
  const colors = options.colors ?? ["#ffe08a", "#fff6cf", "#ffb86b"];
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.35;
    const speed = (options.speed ?? 115) * (0.35 + Math.random() * 0.85);
    living.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (options.lift ?? 55),
      life: 0,
      maxLife: (options.life ?? 1.15) * (0.65 + Math.random() * 0.7),
      size: (options.size ?? 4.5) * (0.55 + Math.random()),
      color: colors[i % colors.length],
      gravity: options.gravity ?? 72,
      shape: options.shape ?? "spark",
    });
  }
}

export function updateParticles(living, dt) {
  for (const particle of living.particles) {
    particle.life += dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += particle.gravity * dt;
    particle.vx *= Math.pow(0.18, dt);
  }
  living.particles = living.particles.filter((particle) => particle.life < particle.maxLife);
}

export function disperseWispsNear(living, x, y, radius) {
  let dispersed = 0;
  for (const wisp of living.wisps) {
    if (wisp.dispersed <= 0 && Math.hypot(wisp.x - x, wisp.y - y) < radius) {
      wisp.dispersed = 18;
      dispersed += 1;
      spawnParticles(living, wisp.x, wisp.y, {
        count: 18, colors: ["#b8a7ff", "#7fe7ff", "#ffffff"], speed: 92, lift: 35, shape: "mote",
      });
    }
  }
  return dispersed;
}
