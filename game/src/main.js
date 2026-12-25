// Starfall Vale: game state, movement, interactions and the main loop.

import { ValleyAudio } from "./audio.js";
import {
  createLivingWorld, disperseWispsNear, spawnParticles, updateAmbientLife, updateAnimals,
  updateParticles, updateVillagers, updateWisps,
} from "./entities.js";
import { InputController } from "./input.js";
import {
  BEACONS, LANDMARKS, PLAYER_SPAWN, SIGNS, SPRINGS, STAR_SHARDS, VEHICLE_SPAWN, clamp,
} from "./world-data.js";
import { createTerrainCanvas, isWater, moveWithCollision, terrainAt, terrainSpeed, thornAt } from "./terrain.js";
import {
  beaconReadiness, currentObjective, discoverNearbyLandmark, lightBeacon, refreshQuestStage,
} from "./quests.js";
import { createCamera, drawWorld, screenToWorld, updateCamera } from "./render-world.js";
import {
  drawCoverTitle, drawDialogue, drawFullMap, drawHud, drawJournal, drawPauseScreen,
  drawRespawnScreen, drawStartScreen, drawWinScreen,
} from "./render-ui.js";
import { checkAchievements, createWeather, updateWeather } from "./journal.js";

const canvas = document.querySelector("#game-canvas");
const statusElement = document.querySelector("#screen-reader-status");
const ctx = canvas.getContext("2d");
const terrainCanvas = createTerrainCanvas();
const audio = new ValleyAudio();
const SAVE_KEY = "starfall-vale-save-v1";
const BEST_KEY = "starfall-vale-best-v1";
const query = new URLSearchParams(window.location.search);
const shotName = query.get("shot");

let state;
let lastTimestamp = performance.now();
let saveTimer = 0;

function readStoredNumber(key) {
  try {
    const value = Number(window.localStorage.getItem(key));
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function hasStoredSave() {
  try {
    return Boolean(window.localStorage.getItem(SAVE_KEY));
  } catch {
    return false;
  }
}

function createState() {
  return {
    mode: "start",
    mapOpen: false,
    journalOpen: false,
    weather: createWeather(),
    achievements: [],
    achievementToast: null,
    stats: { wispsDispersed: 0, sailedLake: false, springsUsed: 0 },
    time: 0,
    elapsed: 0,
    stage: 0,
    collectedShards: [],
    litBeacons: [],
    talkedTo: [],
    discovered: ["emberwick", "market"],
    player: {
      x: PLAYER_SPAWN.x, y: PLAYER_SPAWN.y, vx: 0, vy: 0,
      angle: -0.65, walkCycle: 0, moving: false,
    },
    vehicle: { ...VEHICLE_SPAWN, vx: 0, vy: 0 },
    driving: false,
    health: 100,
    stamina: 100,
    dusk: 0.24,
    toast: "",
    toastTimer: 0,
    prompt: "",
    dialogue: null,
    travelMarker: null,
    mouseSteering: false,
    lanternPulse: 0,
    pulseCooldown: 0,
    hurtCooldown: 0,
    thornTimer: 0,
    respawn: { x: PLAYER_SPAWN.x, y: PLAYER_SPAWN.y, label: "Emberwick Village" },
    respawnTimer: 0,
    buttons: [],
    living: createLivingWorld(),
    camera: createCamera(canvas),
    muted: false,
    hasSave: hasStoredSave(),
    bestTime: readStoredNumber(BEST_KEY),
    shot: shotName,
    shotFrozen: Boolean(shotName),
    stuckTimer: 0,
  };
}

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  if (state) {
    const oldCenterX = state.camera.x + state.camera.viewWidth / 2;
    const oldCenterY = state.camera.y + state.camera.viewHeight / 2;
    state.camera = createCamera(canvas);
    state.camera.x = oldCenterX - state.camera.viewWidth / 2;
    state.camera.y = oldCenterY - state.camera.viewHeight / 2;
    updateCamera(state.camera, state, 0, true);
  }
}

const input = new InputController(canvas, () => {
  audio.unlock();
  if (state) state.shotFrozen = false;
});

function showToast(message, seconds = 3.4) {
  state.toast = message;
  state.toastTimer = seconds;
  statusElement.textContent = message;
}

function celebrateAchievements() {
  const fresh = checkAchievements(state);
  if (!fresh.length) return;
  const first = fresh[0];
  state.achievementToast = { title: first.title, detail: first.detail, icon: first.icon, timer: 4.6 };
  statusElement.textContent = `Honour earned: ${first.title}. ${first.detail}`;
  spawnParticles(state.living, state.player.x, state.player.y - 70, {
    count: 40, colors: ["#ffe08a", "#ffffff", "#7fe7ff"], speed: 130, lift: 120, life: 1.5, size: 6, shape: "star",
  });
  audio.collect();
  saveProgress();
}

function saveProgress() {
  if (state.shot || state.mode === "start" || state.mode === "win") return;
  const snapshot = {
    stage: state.stage,
    collectedShards: state.collectedShards,
    litBeacons: state.litBeacons,
    talkedTo: state.talkedTo,
    discovered: state.discovered,
    player: { x: state.player.x, y: state.player.y, angle: state.player.angle },
    vehicle: { x: state.vehicle.x, y: state.vehicle.y, angle: state.vehicle.angle },
    driving: state.driving,
    health: state.health,
    stamina: state.stamina,
    elapsed: state.elapsed,
    respawn: state.respawn,
    achievements: state.achievements,
    stats: state.stats,
    weatherKind: state.weather.kind,
  };
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
    state.hasSave = true;
  } catch {
    // A private browsing context may refuse storage; the quest still plays.
  }
}

function loadProgress() {
  try {
    const snapshot = JSON.parse(window.localStorage.getItem(SAVE_KEY));
    if (!snapshot || typeof snapshot !== "object") return false;
    state.stage = clamp(Number(snapshot.stage) || 0, 0, 8);
    state.collectedShards = Array.isArray(snapshot.collectedShards) ? snapshot.collectedShards : [];
    state.litBeacons = Array.isArray(snapshot.litBeacons) ? snapshot.litBeacons : [];
    state.talkedTo = Array.isArray(snapshot.talkedTo) ? snapshot.talkedTo : [];
    state.discovered = Array.isArray(snapshot.discovered) ? snapshot.discovered : ["emberwick"];
    Object.assign(state.player, snapshot.player ?? {});
    Object.assign(state.vehicle, snapshot.vehicle ?? {});
    state.driving = Boolean(snapshot.driving);
    state.health = clamp(Number(snapshot.health) || 100, 1, 100);
    state.stamina = clamp(Number(snapshot.stamina) || 100, 0, 100);
    state.elapsed = Math.max(0, Number(snapshot.elapsed) || 0);
    if (snapshot.respawn) state.respawn = snapshot.respawn;
    state.achievements = Array.isArray(snapshot.achievements) ? snapshot.achievements : [];
    if (snapshot.stats && typeof snapshot.stats === "object") Object.assign(state.stats, snapshot.stats);
    if (["clear", "motes", "mist"].includes(snapshot.weatherKind)) state.weather.kind = snapshot.weatherKind;
    return true;
  } catch {
    return false;
  }
}

function resetGame(mode = "playing") {
  const bestTime = state?.bestTime ?? readStoredNumber(BEST_KEY);
  const hasSave = state?.hasSave ?? hasStoredSave();
  state = createState();
  state.bestTime = bestTime;
  state.hasSave = hasSave;
  state.mode = mode;
  state.shotFrozen = false;
  updateCamera(state.camera, state, 0, true);
  statusElement.textContent = "Starfall Vale. Meet Mira in Emberwick Village.";
}

function beginJourney(continueSaved = false) {
  const loaded = continueSaved ? loadProgress() : false;
  state.mode = "playing";
  state.mapOpen = false;
  state.journalOpen = false;
  state.dialogue = null;
  updateCamera(state.camera, state, 0, true);
  showToast(loaded ? "Your saved road unfolds again." : "Meet Mira beside the village green.", 3.6);
  audio.click();
  saveProgress();
}

function applyShotState(name) {
  if (!name) return;
  state.mode = "playing";
  state.shotFrozen = true;
  if (name === "cover") {
    // Hero large in the foreground on Beacon Road: Emberwick and the shrine
    // to the left, the lit Sunwheel pillar above, Mirror Lake opening to the
    // right and the gold route running on toward the Lantern Beacon.
    state.stage = 4;
    state.collectedShards = ["shard-meadow", "shard-market", "shard-marsh", "shard-forest", "shard-bridge", "shard-lake"];
    state.litBeacons = ["sunwheel"];
    state.discovered = ["emberwick", "market", "home-shrine", "sunwheel", "mirror-lake", "pinewatch", "reedmarsh", "wheatmere"];
    state.talkedTo = ["mira", "bram", "noor", "sella"];
    state.achievements = ["first-light", "shard-seeker", "cartographer", "friend"];
    state.stats.sailedLake = true;
    state.weather.kind = "motes"; state.weather.blend = 1;
    state.player.x = 1240; state.player.y = 1980; state.player.angle = -0.3;
    state.vehicle.x = 1445; state.vehicle.y = 2105; state.vehicle.angle = -0.36;
    state.time = 18.4; state.elapsed = 486; state.dusk = 0.52;
    state.health = 92; state.stamina = 76;
  } else if (name === "map") {
    state.stage = 4;
    state.collectedShards = ["shard-meadow", "shard-market", "shard-marsh", "shard-forest", "shard-bridge", "shard-lake"];
    state.litBeacons = ["sunwheel"];
    state.discovered = LANDMARKS.map((place) => place.id);
    state.player.x = 1685; state.player.y = 1635; state.player.angle = -0.12;
    state.vehicle.x = 1835; state.vehicle.y = 1785; state.vehicle.angle = -0.1;
    state.talkedTo = ["mira", "bram", "noor", "sella", "pip"];
    state.achievements = ["first-light", "shard-seeker", "cartographer", "wanderer", "friend", "lake-sailor"];
    state.stats.sailedLake = true;
    state.stats.wispsDispersed = 3;
    state.weather.kind = "clear"; state.weather.blend = 1;
    state.time = 24.2; state.elapsed = 438; state.dusk = 0.46;
    state.mapOpen = true;
  } else if (name === "vehicle") {
    state.stage = 4;
    state.collectedShards = ["shard-meadow", "shard-market", "shard-marsh", "shard-forest", "shard-bridge", "shard-lake"];
    state.litBeacons = ["sunwheel"];
    state.discovered = ["emberwick", "home-shrine", "sunwheel", "pinewatch", "mirror-lake", "lantern-coast", "wheatmere"];
    state.talkedTo = ["mira", "bram", "noor", "sella"];
    state.achievements = ["first-light", "shard-seeker", "cartographer", "friend", "lake-sailor"];
    state.stats.sailedLake = true;
    state.weather.kind = "motes"; state.weather.blend = 1;
    state.player.x = 2085; state.player.y = 1745; state.player.angle = -0.14;
    state.vehicle.x = 2085; state.vehicle.y = 1745; state.vehicle.angle = -0.14;
    state.driving = true;
    state.time = 31.6; state.elapsed = 512; state.dusk = 0.58;
    state.health = 88; state.stamina = 82;
    showToast("✦ Sailing Mirror Lake toward the Lantern Beacon.", 99);
  } else if (name === "beacon") {
    state.stage = 7;
    state.collectedShards = [
      "shard-meadow", "shard-market", "shard-marsh", "shard-forest", "shard-ruins",
      "shard-bridge", "shard-lake", "shard-wheat", "shard-falls",
    ];
    state.litBeacons = ["sunwheel", "lantern", "skyroot"];
    state.discovered = LANDMARKS.map((place) => place.id);
    state.talkedTo = ["mira", "bram", "noor", "sella", "tam", "pip"];
    state.achievements = ["first-light", "three-lights", "shard-seeker", "cartographer", "wanderer", "friend", "lake-sailor"];
    state.stats.sailedLake = true;
    state.stats.wispsDispersed = 4;
    state.weather.kind = "clear"; state.weather.blend = 1;
    state.player.x = 3725; state.player.y = 725; state.player.angle = -1.95;
    state.vehicle.x = 3470; state.vehicle.y = 800; state.vehicle.angle = -0.72;
    state.time = 42.8; state.elapsed = 786; state.dusk = 0.86;
    state.health = 84; state.stamina = 68;
    for (let i = 0; i < 72; i += 1) {
      const angle = i * 2.399;
      const radius = 24 + (i % 13) * 9;
      state.living.particles.push({
        x: 3565 + Math.cos(angle) * radius,
        y: 455 + Math.sin(angle) * radius * 0.62 - (i % 7) * 13,
        vx: Math.cos(angle) * 18, vy: -34 - (i % 5) * 9,
        life: (i % 10) / 18, maxLife: 1.6,
        size: 3 + (i % 4), color: ["#d9a7ff", "#ffe08a", "#ffffff"][i % 3],
        gravity: -8, shape: i % 4 ? "spark" : "star",
      });
    }
  } else if (name === "win") {
    state.mode = "win";
    state.stage = 8;
    state.collectedShards = STAR_SHARDS.map((shard) => shard.id);
    state.litBeacons = BEACONS.map((beacon) => beacon.id);
    state.player.x = 790; state.player.y = 2195; state.player.angle = -Math.PI / 2;
    state.time = 51; state.elapsed = 842; state.dusk = 0.86;
  } else {
    state.mode = "start";
    state.player.x = 690; state.player.y = 2245; state.player.angle = -0.65;
    state.time = 8; state.dusk = 0.26;
  }
  updateCamera(state.camera, state, 0, true);
}

function nearestInteractable() {
  const candidates = [];
  for (const npc of state.living.npcs) {
    const dist = Math.hypot(npc.x - state.player.x, npc.y - state.player.y);
    if (dist < 105) candidates.push({ kind: "npc", target: npc, dist, prompt: `E · Talk to ${npc.name}` });
  }
  for (const sign of SIGNS) {
    const dist = Math.hypot(sign.x - state.player.x, sign.y - state.player.y);
    if (dist < 92) candidates.push({ kind: "sign", target: sign, dist, prompt: `E · Read ${sign.title}` });
  }
  for (const beacon of BEACONS) {
    const dist = Math.hypot(beacon.x - state.player.x, beacon.y - state.player.y);
    if (dist < 118) {
      candidates.push({
        kind: "beacon", target: beacon, dist,
        prompt: state.litBeacons.includes(beacon.id) ? `${beacon.name} is shining` : `E · Light ${beacon.name}`,
      });
    }
  }
  const shrineDist = Math.hypot(790 - state.player.x, 2115 - state.player.y);
  if (shrineDist < 132) {
    candidates.push({
      kind: "shrine", target: { x: 790, y: 2115 }, dist: shrineDist,
      prompt: state.stage === 7 ? "E · Bring the light home" : "E · Rest at Hearth Shrine",
    });
  }
  for (const spring of SPRINGS) {
    const dist = Math.hypot(spring.x - state.player.x, spring.y - state.player.y);
    if (dist < 92) candidates.push({ kind: "spring", target: spring, dist, prompt: `E · Drink from ${spring.name}` });
  }
  candidates.sort((a, b) => a.dist - b.dist);
  return candidates[0] ?? null;
}

function updatePrompt() {
  if (state.mode !== "playing" || state.mapOpen || state.journalOpen || state.dialogue) {
    state.prompt = "";
    return;
  }
  const vehicleDist = Math.hypot(state.vehicle.x - state.player.x, state.vehicle.y - state.player.y);
  if (state.driving) {
    state.prompt = isWater(state.vehicle.x, state.vehicle.y)
      ? "Sail-cart · steer with WASD or click · reach shore to step out with F"
      : "Sail-cart · F step out · roads and water are fastest";
    return;
  }
  const interactable = nearestInteractable();
  if (vehicleDist < 112 && (!interactable || vehicleDist < interactable.dist)) {
    state.prompt = "F · Climb into the sail-cart";
  } else {
    state.prompt = interactable?.prompt ?? "";
  }
}

function openDialogue(name, role, lines, onClose = null) {
  state.dialogue = { name, role, lines, index: 0, onClose };
  state.travelMarker = null;
}

function advanceDialogue() {
  if (!state.dialogue) return;
  audio.click();
  if (state.dialogue.index < state.dialogue.lines.length - 1) {
    state.dialogue.index += 1;
    return;
  }
  const onClose = state.dialogue.onClose;
  state.dialogue = null;
  onClose?.();
}

function interact() {
  const found = nearestInteractable();
  if (!found) return;
  if (found.kind === "npc") {
    const npc = found.target;
    openDialogue(npc.name, npc.role, npc.lines, () => {
      if (!state.talkedTo.includes(npc.id)) state.talkedTo.push(npc.id);
      if (npc.id === "mira" && state.stage === 0) {
        state.stage = 1;
        refreshQuestStage(state);
        showToast("Quest updated: gather three star shards.", 4);
      }
      if (npc.id === "noor") state.health = Math.min(100, state.health + 18);
      celebrateAchievements();
      saveProgress();
    });
  } else if (found.kind === "sign") {
    openDialogue(found.target.title, "Weathered signpost", [found.target.text]);
  } else if (found.kind === "beacon") {
    const beacon = found.target;
    const readiness = beaconReadiness(state, beacon);
    if (!readiness.ok) {
      showToast(readiness.reason, 4.2);
      audio.click();
      return;
    }
    lightBeacon(state, beacon);
    spawnParticles(state.living, beacon.x, beacon.y - 82, {
      count: 86, colors: [beacon.color, "#ffe08a", "#ffffff"], speed: 190, lift: 130, life: 1.8, size: 6, shape: "star",
    });
    showToast(`${beacon.name} wakes in a ring of light.`, 4.6);
    audio.beacon();
    celebrateAchievements();
    saveProgress();
  } else if (found.kind === "shrine") {
    if (state.stage === 7) {
      winQuest();
    } else {
      state.health = Math.min(100, state.health + 35);
      state.stamina = 100;
      openDialogue("Hearth Shrine", "A warm stone hearth", [
        "The flame leans toward the unlit roads, patient as a held breath.",
        "Your lantern feels steadier. Health and stamina restored.",
      ]);
      spawnParticles(state.living, 790, 2075, { count: 34, colors: ["#ffd98a", "#ff9f43", "#ffffff"], speed: 95, lift: 90 });
    }
  } else if (found.kind === "spring") {
    state.health = Math.min(100, state.health + 42);
    state.stats.springsUsed += 1;
    showToast(`${found.target.name} restores your lantern health.`, 3.4);
    spawnParticles(state.living, found.target.x, found.target.y - 18, {
      count: 36, colors: ["#9be7ff", "#ffffff", "#7fe7ff"], speed: 82, lift: 105, shape: "mote",
    });
    audio.collect();
  }
}

function toggleVehicle() {
  if (state.driving) {
    const exitX = state.vehicle.x + Math.cos(state.vehicle.angle + Math.PI / 2) * 72;
    const exitY = state.vehicle.y + Math.sin(state.vehicle.angle + Math.PI / 2) * 72;
    if (isWater(exitX, exitY) || isWater(state.vehicle.x, state.vehicle.y)) {
      showToast("Find a shore or dock before stepping out.", 3.2);
      return;
    }
    state.driving = false;
    state.player.x = exitX;
    state.player.y = exitY;
    state.player.vx = 0;
    state.player.vy = 0;
    showToast("You step down from the sail-cart.", 2.4);
  } else {
    const dist = Math.hypot(state.vehicle.x - state.player.x, state.vehicle.y - state.player.y);
    if (dist > 118) return;
    state.driving = true;
    state.player.x = state.vehicle.x;
    state.player.y = state.vehicle.y;
    state.player.angle = state.vehicle.angle;
    state.travelMarker = null;
    showToast("Sail up. Roads and Mirror Lake are yours.", 3.2);
    audio.splash();
  }
  audio.click();
  saveProgress();
}

function lanternPulse() {
  if (state.pulseCooldown > 0 || state.driving) return;
  state.lanternPulse = 0.55;
  state.pulseCooldown = 2.1;
  const dispersed = disperseWispsNear(state.living, state.player.x, state.player.y, 185);
  state.stats.wispsDispersed += dispersed;
  if (dispersed) celebrateAchievements();
  spawnParticles(state.living, state.player.x, state.player.y - 24, {
    count: 42, colors: ["#ffe08a", "#fff6cf", "#7fe7ff"], speed: 155, lift: 45, life: 0.9, shape: "star",
  });
  showToast(dispersed ? `Lantern pulse disperses ${dispersed} wisp${dispersed === 1 ? "" : "s"}.` : "Your lantern flares against the dusk.", 2.5);
  audio.pulse();
}

function damagePlayer(amount, sourceX, sourceY, message) {
  if (state.hurtCooldown > 0 || state.mode !== "playing") return;
  state.health -= amount;
  state.hurtCooldown = 0.85;
  const angle = Math.atan2(state.player.y - sourceY, state.player.x - sourceX);
  state.player.vx += Math.cos(angle) * 210;
  state.player.vy += Math.sin(angle) * 210;
  spawnParticles(state.living, state.player.x, state.player.y - 28, {
    count: 24, colors: ["#b8a7ff", "#ff8fab", "#ffffff"], speed: 115, lift: 60,
  });
  showToast(message, 3.2);
  audio.hurt();
  if (state.health <= 0) {
    state.health = 0;
    state.mode = "respawn";
    state.respawnTimer = 2.4;
    state.elapsed += 30;
    state.driving = false;
    state.travelMarker = null;
  }
}

function finishRespawn() {
  state.player.x = state.respawn.x;
  state.player.y = state.respawn.y;
  state.player.vx = 0;
  state.player.vy = 0;
  state.health = 100;
  state.stamina = 100;
  state.mode = "playing";
  updateCamera(state.camera, state, 0, true);
  showToast(`You wake at ${state.respawn.label}.`, 3.4);
  saveProgress();
}

function winQuest() {
  state.stage = 8;
  state.mode = "win";
  state.travelMarker = null;
  spawnParticles(state.living, 790, 2055, {
    count: 130, colors: ["#ffe08a", "#7fe7ff", "#d9a7ff", "#ffffff"], speed: 230, lift: 180, life: 2.4, size: 7, shape: "star",
  });
  if (!state.bestTime || state.elapsed < state.bestTime) {
    state.bestTime = state.elapsed;
    try { window.localStorage.setItem(BEST_KEY, String(state.bestTime)); } catch { /* storage is optional */ }
  }
  try { window.localStorage.removeItem(SAVE_KEY); } catch { /* storage is optional */ }
  state.hasSave = false;
  celebrateAchievements();
  audio.win();
  statusElement.textContent = "You lit all three beacons and brought the light home.";
}

function collectNearbyShards() {
  for (const shard of STAR_SHARDS) {
    if (state.collectedShards.includes(shard.id)) continue;
    if (Math.hypot(shard.x - state.player.x, shard.y - state.player.y) > 54) continue;
    state.collectedShards.push(shard.id);
    const before = state.stage;
    refreshQuestStage(state);
    spawnParticles(state.living, shard.x, shard.y - 28, {
      count: 46, colors: ["#ffe08a", "#fff6cf", "#ffb86b"], speed: 150, lift: 105, life: 1.35, size: 6, shape: "star",
    });
    showToast(
      state.stage > before
        ? `Star shard ${state.collectedShards.length}/12 — a beacon is ready.`
        : `Star shard ${state.collectedShards.length}/12 gathered.`,
      3.6,
    );
    audio.collect();
    celebrateAchievements();
    saveProgress();
  }
}

function updateMovement(dt) {
  const vector = input.movementVector();
  let desiredX = vector.x;
  let desiredY = vector.y;
  let magnitude = vector.magnitude;
  if (magnitude < 0.08 && state.travelMarker) {
    const dx = state.travelMarker.x - state.player.x;
    const dy = state.travelMarker.y - state.player.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 34) {
      state.travelMarker = null;
    } else {
      desiredX = dx / dist;
      desiredY = dy / dist;
      magnitude = clamp(dist / 180, 0.35, 1);
    }
  } else if (magnitude >= 0.08) {
    state.travelMarker = null;
  }

  const sprinting = input.isDown("ShiftLeft", "ShiftRight") && state.stamina > 1 && magnitude > 0.1;
  if (sprinting && !state.driving) state.stamina = Math.max(0, state.stamina - dt * 24);
  else {
    const moteMending = state.weather.kind === "motes" ? 2.1 : 1;
    state.stamina = Math.min(100, state.stamina + dt * (magnitude > 0.1 ? 9 : 18) * moteMending);
  }

  const terrain = terrainAt(state.player.x, state.player.y);
  const thorn = thornAt(state.player.x, state.player.y);
  const baseSpeed = state.driving ? 405 : sprinting ? 348 : 238;
  const speed = baseSpeed * terrainSpeed(state.player.x, state.player.y, state.driving) * (thorn && !state.driving ? 0.58 : 1);
  const targetVx = desiredX * speed * magnitude;
  const targetVy = desiredY * speed * magnitude;
  const response = state.driving ? 2.7 : 8.5;
  const blend = 1 - Math.pow(0.001, dt * response / 4);
  state.player.vx += (targetVx - state.player.vx) * blend;
  state.player.vy += (targetVy - state.player.vy) * blend;
  if (Math.abs(state.player.vx) < 1 && magnitude < 0.05) state.player.vx = 0;
  if (Math.abs(state.player.vy) < 1 && magnitude < 0.05) state.player.vy = 0;

  const beforeX = state.player.x;
  const beforeY = state.player.y;
  const moved = moveWithCollision(
    state.player,
    state.player.vx * dt,
    state.player.vy * dt,
    state.driving ? 36 : 22,
    state.driving,
  );
  state.player.moving = moved > 0.12;
  if (state.player.moving) {
    const targetAngle = Math.atan2(state.player.y - beforeY, state.player.x - beforeX);
    let delta = targetAngle - state.player.angle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    state.player.angle += delta * Math.min(1, dt * (state.driving ? 5 : 11));
    state.player.walkCycle += dt * (state.driving ? 3 : sprinting ? 12 : 9);
  } else {
    state.player.walkCycle += dt * 1.6;
  }

  if (state.travelMarker && magnitude > 0.1 && moved < 0.08) {
    state.stuckTimer += dt;
    if (state.stuckTimer > 0.85) {
      state.travelMarker = null;
      state.stuckTimer = 0;
      showToast("The way is blocked here — choose another route.", 2.8);
    }
  } else {
    state.stuckTimer = 0;
  }

  if (state.driving) {
    state.vehicle.x = state.player.x;
    state.vehicle.y = state.player.y;
    state.vehicle.angle = state.player.angle;
    if (terrain === "water" && state.player.moving) {
      if (!state.stats.sailedLake) { state.stats.sailedLake = true; celebrateAchievements(); }
      if (Math.random() < dt * 5) audio.splash();
    }
  }

  if (thorn && !state.driving) {
    state.thornTimer += dt;
    if (state.thornTimer > 0.9) {
      state.thornTimer = 0;
      damagePlayer(6, thorn.x, thorn.y, "Thornbriars snag your cloak and dim the lantern.");
    }
  } else {
    state.thornTimer = 0;
  }
}

function handleButton(id) {
  audio.unlock();
  if (id === "start") beginJourney(false);
  else if (id === "continue") beginJourney(true);
  else if (id === "resume") { state.mode = "playing"; audio.click(); }
  else if (id === "restart" || id === "play-again") resetGame("playing");
  else if (id === "close-map") { state.mapOpen = false; audio.click(); }
  else if (id === "close-journal") { state.journalOpen = false; audio.click(); }
  else if (id === "dialogue-next") advanceDialogue();
  else if (id === "mute") {
    state.muted = audio.toggleMute();
    showToast(state.muted ? "Sound muted." : "Sound on.", 2);
  }
}

function handleClicks() {
  for (const click of input.consumeClicks()) {
    const button = [...state.buttons].reverse().find((item) =>
      click.x >= item.x && click.x <= item.x + item.w && click.y >= item.y && click.y <= item.y + item.h);
    if (button) {
      handleButton(button.id);
      continue;
    }
    if (state.mode === "playing" && !state.mapOpen && !state.journalOpen && !state.dialogue) {
      const world = screenToWorld(state.camera, click.x, click.y);
      state.travelMarker = {
        x: clamp(world.x, 80, 4120),
        y: clamp(world.y, 80, 2920),
      };
      state.mouseSteering = true;
      spawnParticles(state.living, state.travelMarker.x, state.travelMarker.y - 8, {
        count: 12, colors: ["#ffffff", "#7fe7ff"], speed: 55, lift: 35, life: 0.65,
      });
    } else if (state.dialogue) {
      advanceDialogue();
    }
  }
  if (!input.mouse.down) state.mouseSteering = false;
  if (state.mouseSteering && input.mouse.down && state.mode === "playing" && !state.mapOpen && !state.journalOpen) {
    const world = screenToWorld(state.camera, input.mouse.x, input.mouse.y);
    state.travelMarker = { x: clamp(world.x, 80, 4120), y: clamp(world.y, 80, 2920) };
  }
}

function handleKeys() {
  if (input.consumePressed("KeyM") && (state.mode === "playing" || state.mapOpen)) {
    state.mapOpen = !state.mapOpen;
    if (state.mapOpen) state.journalOpen = false;
    audio.click();
  }
  if ((input.consumePressed("KeyJ") || input.consumePressed("Tab")) &&
      (state.mode === "playing" || state.journalOpen)) {
    state.journalOpen = !state.journalOpen;
    if (state.journalOpen) state.mapOpen = false;
    audio.click();
  }
  if (input.consumePressed("KeyP") || input.consumePressed("Escape")) {
    if (state.mapOpen) state.mapOpen = false;
    else if (state.journalOpen) state.journalOpen = false;
    else if (state.mode === "playing") state.mode = "paused";
    else if (state.mode === "paused") state.mode = "playing";
  }
  if (input.consumePressed("KeyN")) {
    audio.unlock();
    state.muted = audio.toggleMute();
    showToast(state.muted ? "Sound muted." : "Sound on.", 2);
  }
  if (state.mode === "start" && (input.consumePressed("Enter") || input.consumePressed("Space"))) {
    beginJourney(false);
  }
  if (state.mode === "win" && input.consumePressed("KeyR")) resetGame("playing");
  if (state.mode === "paused" && input.consumePressed("KeyR")) resetGame("playing");
  if (state.mode !== "playing" || state.mapOpen || state.journalOpen) return;
  if (input.consumePressed("KeyE")) {
    if (state.dialogue) advanceDialogue();
    else interact();
  }
  if (input.consumePressed("KeyF") && !state.dialogue) toggleVehicle();
  if (input.consumePressed("Space") && !state.dialogue) lanternPulse();
}

function update(dt) {
  handleClicks();
  handleKeys();
  if (state.shotFrozen) return;

  state.time += dt;
  state.toastTimer = Math.max(0, state.toastTimer - dt);
  if (state.achievementToast) {
    state.achievementToast.timer -= dt;
    if (state.achievementToast.timer <= 0) state.achievementToast = null;
  }
  if (state.mode === "playing") {
    const turned = updateWeather(state, dt);
    if (turned) showToast(`${turned.icon} ${turned.toast}`, 4.2);
    if (state.weather.kind === "motes" && Math.random() < dt * 7) {
      spawnParticles(state.living,
        state.player.x + (Math.random() - 0.5) * 900,
        state.player.y - 260 - Math.random() * 160,
        { count: 1, colors: ["#ffe9b0", "#ffffff"], speed: 14, lift: -6, life: 2.6, size: 3.4, shape: "mote", gravity: 26 });
    }
  }
  state.lanternPulse = Math.max(0, state.lanternPulse - dt);
  state.pulseCooldown = Math.max(0, state.pulseCooldown - dt);
  state.hurtCooldown = Math.max(0, state.hurtCooldown - dt);
  const duskTarget = clamp(0.24 + state.litBeacons.length * 0.18 + Math.min(0.12, state.elapsed / 3600), 0.24, 0.88);
  state.dusk += (duskTarget - state.dusk) * Math.min(1, dt * 0.35);

  updateVillagers(state.living, dt, state.player);
  updateAnimals(state.living, dt);
  updateAmbientLife(state.living, dt, state.time);
  updateParticles(state.living, dt);
  audio.update(state.time, state.litBeacons.length);

  if (state.mode === "respawn") {
    state.respawnTimer -= dt;
    if (state.respawnTimer <= 0) finishRespawn();
  }

  if (state.mode === "playing" && !state.mapOpen && !state.journalOpen && !state.dialogue) {
    state.elapsed += dt;
    updateMovement(dt);
    collectNearbyShards();
    const discovered = discoverNearbyLandmark(state);
    if (discovered) {
      showToast(`Discovered ${discovered.name}.`, 3.4);
      spawnParticles(state.living, discovered.x, discovered.y - 90, {
        count: 28, colors: ["#ffe08a", "#ffffff"], speed: 90, lift: 80, shape: "star",
      });
      celebrateAchievements();
      saveProgress();
    }
    updateWisps(state.living, dt, state, (wisp) => {
      damagePlayer(12, wisp.x, wisp.y, "A shadow wisp dims your lantern. Space drives it back.");
    });
    saveTimer += dt;
    if (saveTimer > 6) {
      saveTimer = 0;
      saveProgress();
    }
  } else {
    state.player.moving = false;
  }

  updatePrompt();
  updateCamera(state.camera, state, dt);
}

function render() {
  const objective = currentObjective(state);
  state.buttons = [];
  drawWorld(ctx, state, terrainCanvas, objective);
  if (state.mode !== "start" && state.mode !== "win") {
    drawHud(ctx, state, objective, input);
  }
  if (state.mapOpen) drawFullMap(ctx, state, objective, input);
  if (state.journalOpen) drawJournal(ctx, state, input);
  if (state.shot === "cover") drawCoverTitle(ctx, state);
  drawDialogue(ctx, state, input);
  if (state.mode === "start") drawStartScreen(ctx, state, input);
  if (state.mode === "paused") drawPauseScreen(ctx, state, input);
  if (state.mode === "win") drawWinScreen(ctx, state, input);
  if (state.mode === "respawn") drawRespawnScreen(ctx, state);
}

function frame(timestamp) {
  const dt = Math.min(0.033, Math.max(0, (timestamp - lastTimestamp) / 1000));
  lastTimestamp = timestamp;
  update(dt);
  render();
  input.endFrame();
  window.requestAnimationFrame(frame);
}

state = createState();
resizeCanvas();
applyShotState(shotName);
window.addEventListener("resize", resizeCanvas);
window.requestAnimationFrame(frame);
